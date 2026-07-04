
import React, { useState, useEffect } from "react";
import {
  Database,
  Plus,
  Search,
  Pencil,
  Trash2,
  Wheat,
  Box,
  Droplet,
  MoreHorizontal,
  X,
  RefreshCcw,
  ArrowUpCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  AddProduct,
  DeleteProduct,
  EditProduct,
  GetProduct,
  StockProductUpdate,
} from "../../AllApis/api";
import { toast } from "react-toastify";

const AdminStock = () => {
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState({
    add: false, // Start as false
    restock: false,
    edit: false,
    delete: false,
    addstock: false,
  });
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalMode, setModalMode] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "grains",
    in_stock: 0,
    total: "",
    measurement: "g",
    amount: "",
  });

  const categories = {
    grains: {
      icon: <Wheat size={18} />,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    packed_items: {
      icon: <Box size={18} />,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    oil: {
      icon: <Droplet size={18} />,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    others: {
      icon: <MoreHorizontal size={18} />,
      color: "text-slate-600",
      bg: "bg-slate-50",
    },
  };

  const unitOptions = [
    { label: "Gram (g)", value: "g" },
    { label: "Kilogram (kg)", value: "kg" },
    { label: "Milli Litre (ml)", value: "ml" },
    { label: "Litre (l)", value: "l" },
  ];

  const fetchProduct = () => {
    setPageLoading(true);

    GetProduct()
      .then((res) => {
        setItems(res.data.data);
        setModalMode(null);
      })
      .catch(() => {
        toast.error("Failed to fetch products");
      })
      .finally(() => {
        setPageLoading(false);
      });
  };

  useEffect(() => {
    fetchProduct();
  }, []);

  // Helper to convert kg/l to g/ml before sending to backend
  const normalizeValue = (val, unit) => {
    const num = parseFloat(val);
    if (unit === "kg" || unit === "l") return num * 1000;
    return num;
  };

  const handleSave = (e) => {
    e.preventDefault();

    // Prepare data with converted units
    const payload = {
      ...formData,
      total: normalizeValue(formData.total, formData.measurement),
      // Set the unit string based on category type (always store as g or ml)
      unit:
        formData.measurement === "l" || formData.measurement === "ml"
          ? "ml"
          : "g",
    };

    if (modalMode === "add") {
      setLoading(prev => ({...prev,add: true }));
      AddProduct(payload)
        .then(() => {
          fetchProduct();
          toast.success("Product added successfully");
        })
        .catch(() =>{

setLoading(prev => ({...prev,add: false }));
          toast.error("Something went wrong!")
        } 
      );
    } else if (modalMode === "edit") {
      setLoading(prev => ({...prev,edit: true }));
      EditProduct(payload, selectedItem.id).then(() => {
        toast.success("Product updated");
        fetchProduct();
      }).catch((res)=>{
        setLoading(prev => ({...prev,edit: false }));
      })
    }
  };

  const handleResetQuantity = () => {
    // 1. Start Loading
    setLoading((prev) => ({ ...prev, addstock: true }));

    const convertedAmount = normalizeValue(
      formData.amount,
      formData.measurement,
    );

    StockProductUpdate(
      { in_stock: convertedAmount, restock: true },
      selectedItem.id,
    )
      .then((res) => {
        fetchProduct();
        setModalMode(null);
        toast.success("Stock updated");
      })
      .catch((err) => {
        toast.error("Failed to update");
      })
      .finally(() => {
        // 2. IMPORTANT: Stop Loading regardless of success or failure
        setLoading((prev) => ({ ...prev, addstock: false }));
      });
  };

  const handleResetToFull = () => {
    setLoading((prev) => ({
      ...prev,
      restock: true,
    }));
    StockProductUpdate(
      { in_stock: selectedItem.total, restock: false },
      selectedItem.id,
    )
      .then(() => {
        fetchProduct();
        setLoading((prev) => ({
          ...prev,
          restock: false,
        }));
        setModalMode(null);

        toast.success("Stock refilled to maximum");
      })
      .catch((err) => {
        setLoading((prev) => ({ ...prev, restock: false }));
      });
  };

  const handleDelete = () => {
    setLoading(prev => ({...prev,delete: true }));
    DeleteProduct(selectedItem.id).then(() => {
      toast.warning("Product deleted");
      fetchProduct();
      setModalMode(null);
    }).catch((err)=>{
      setLoading(prev => ({...prev,delete: false }));
    })
  };

  if (pageLoading)
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
        <Database size={48} className="mb-4 opacity-20 animate-pulse" />
        <p className="text-lg font-semibold text-slate-600 tracking-tight">
          Inventory Management
        </p>
        <p className="text-sm font-semibold opacity-60">
          Syncing with warehouse...
        </p>
      </div>
    );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-2">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            placeholder="Search products..."
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl outline-none font-semibold text-sm focus:ring-2 ring-orange-500/10 transition-all"
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button
          onClick={() => {
            setModalMode("add");
            setFormData({
              name: "",
              category: "grains",
              in_stock: 0,
              total: "",
              measurement: "g",
            });
          }}
          className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-semibold flex items-center justify-center gap-2 shadow-lg shadow-orange-100 transition-all active:scale-95"
        >
          <Plus size={20} /> Add Product
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                <th className="px-8 py-6">Product Details</th>
                <th className="px-6 py-6 text-center">Current Stock Status</th>
                <th className="px-8 py-6 text-center">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {items
                .filter((i) =>
                  i.name.toLowerCase().includes(searchQuery.toLowerCase()),
                )
                .map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-10 h-10 rounded-xl ${categories[item.category]?.bg || "bg-slate-50"} ${categories[item.category]?.color || "text-slate-400"} flex items-center justify-center`}
                        >
                          {categories[item.category]?.icon || (
                            <MoreHorizontal size={18} />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">
                            {item.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-center">
                      <p className="text-sm font-semibold text-slate-700">
                        {item.in_stock} / {item.total}
                        <span className="text-orange-500 ml-1 text-xs  font-semibold">
                          {item.category === "oil" ? "ml" : "g"}{" "}
                          {/* Displays 'g' or 'ml' as per backend data */}
                        </span>
                      </p>
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full mx-auto mt-2 overflow-hidden">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min((item.in_stock / item.total) * 100, 100)}%`,
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setFormData({
                              ...item,
                              amount: "",
                              measurement: item.unit,
                            });
                            setModalMode("restock");
                          }}
                          className="p-2.5 text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
                        >
                          <ArrowUpCircle size={20} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setFormData({ ...item, measurement: item.unit });
                            setModalMode("edit");
                          }}
                          className="p-2.5 text-slate-400 hover:text-slate-600 rounded-xl transition-all"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedItem(item);
                            setModalMode("delete");
                          }}
                          className="p-2.5 text-slate-300 hover:text-red-500 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- ADD/EDIT MODAL --- */}
      {(modalMode === "add" || modalMode === "edit") && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="px-8 py-6 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {modalMode} Product
              </span>
              <button
                onClick={() => setModalMode(null)}
                className="text-slate-300 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-5">
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 ml-1">
                  Product Name
                </label>
                <input
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none outline-none font-semibold text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 ml-1">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      setFormData({
                        ...formData,
                        category: newCat,
                        measurement: newCat === "oil" ? "ml" : "g", // Default to base unit on category change
                      });
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 font-semibold text-sm outline-none cursor-pointer"
                  >
                    {Object.keys(categories).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Update to Category Change Handler to auto-switch units */}

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 ml-1">
                    Input Unit
                  </label>
                  <select
                    value={formData.measurement}
                    onChange={(e) =>
                      setFormData({ ...formData, measurement: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 font-semibold text-sm outline-none cursor-pointer"
                  >
                    {unitOptions
                      .filter((opt) => {
                        if (formData.category === "oil") {
                          return opt.value === "l" || opt.value === "ml";
                        }
                        return opt.value === "kg" || opt.value === "g";
                      })
                      .map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-semibold text-slate-500 ml-1">
                  Max Capacity (Total)
                </label>
                <input
                  required
                  type="number"
                  step="any"
                  value={formData.total}
                  onChange={(e) =>
                    setFormData({ ...formData, total: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 font-semibold text-sm outline-none"
                  placeholder="e.g. 50"
                />
                <p className="text-[9px] text-orange-500 italic mt-1">
                  * Values will be stored as base units (g/ml)
                </p>
              </div>
              <button
                type="submit"
                disabled={loading.add || loading.edit}
                className="w-full py-4 bg-orange-500 text-white rounded-2xl font-semibold text-xs uppercase tracking-widest mt-2 hover:bg-orange-600 transition-all shadow-lg shadow-orange-100 flex items-center justify-center gap-2"
              >
                {/* Conditionally show loader if adding or editing */}
                {(loading.add || loading.edit) && (
                  <Loader2 className="animate-spin" size={16} />
                )}

                {/* Dynamic label based on status */}
                {loading.add || loading.edit
                  ? "Processing..."
                  : modalMode === "add"
                    ? "Create Product"
                    : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- RESTOCK MODAL --- */}
      {modalMode === "restock" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 border border-white">
            <div className="h-24 bg-gradient-to-br from-orange-400 to-orange-600 p-6 flex justify-between items-start">
              <span className="text-[10px] font-black text-white uppercase tracking-widest">
                Update Stock
              </span>
              <button
                onClick={() => setModalMode(null)}
                className="text-white bg-white/20 p-1.5 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-black text-slate-900 tracking-tight capitalize">
                  {selectedItem.name}
                </h3>
                <p className="text-slate-400 text-xs font-semibold">
                  {selectedItem.in_stock} {selectedItem.unit} currently in
                  warehouse
                </p>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                  Incoming Quantity
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    autoFocus
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    className="flex-1 px-5 py-4 rounded-2xl bg-slate-50 border-none outline-none font-semibold text-lg text-orange-600"
                  />
                  <select
                    value={formData.measurement}
                    onChange={(e) =>
                      setFormData({ ...formData, measurement: e.target.value })
                    }
                    className="px-3 rounded-2xl bg-slate-100 font-bold text-xs"
                  >
                    {unitOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.value.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {/* Full Refill Button */}
                <button
                  onClick={handleResetToFull}
                  disabled={loading.restock}
                  className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-semibold text-xs uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  {/* Only show the icon, don't render the boolean 'loading.restock' as text */}
                  <RefreshCcw
                    className={
                      loading.restock
                        ? "animate-spin [animation-duration:2s]"
                        : ""
                    }
                    size={14}
                  />
                  {loading.restock ? "Processing..." : "Full Refill"}
                </button>

                {/* Add Stock Button */}
                <button
                  onClick={handleResetQuantity}
                  disabled={loading.addstock}
                  className="py-4 flex items-center gap-2 justify-center bg-orange-500 text-white rounded-2xl font-semibold text-xs uppercase tracking-widest shadow-lg shadow-orange-100 transition-all"
                >
                  {loading.addstock ? "Adding..." : "Add Stock"}
                  {loading.addstock && (
                    <Loader2
                      className="animate-spin [animation-duration:2s]"
                      size={14}
                    />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- DELETE MODAL --- */}
      {modalMode === "delete" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-xl font-black text-slate-900">Remove Item?</h3>
            <p className="text-slate-400 text-sm font-semibold mt-2">
              Delete <span className="text-slate-700">{selectedItem.name}</span>{" "}
              permanently?
            </p>
            <div className="flex flex-col gap-2 mt-8">
              <button
  onClick={handleDelete}
  disabled={loading.delete}
  className="w-full py-4 bg-red-500 text-white rounded-2xl font-semibold text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2"
>
  {loading.delete && <Loader2 className="animate-spin" size={14} />}
  {loading.delete ? "Deleting..." : "Delete Item"}
</button>
              <button
                onClick={() => setModalMode(null)}
                className="w-full py-4 text-slate-400 font-semibold text-xs uppercase tracking-widest"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStock;
