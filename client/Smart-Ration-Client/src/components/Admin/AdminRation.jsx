
import React, { useEffect, useState } from "react";
import {
  Search, Plus, Edit2, Trash2, X, Loader2,
  LayoutGrid, UserPlus, Package, AlertCircle, ChevronRight, UserCheck, Check, Users,
  CreditCard,
  Loader
} from "lucide-react";
import { toast } from "react-toastify";
import { 
  AddCategory, GetCategory, GetProduct, AddCategoryProducts, 
  DeleteCategoryProducts, DeleteCategory, GetUserNotinCard, 
  AddRationCard, GetCards, EditCard, DeleteCard 
} from "../../AllApis/api";

const AdminRation = () => {
  const [activeTab, setActiveTab] = useState("ration");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setcategory] = useState({ name: '' })

  // Loading States
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteCatProduct, setIsDeleteCatProduct] = useState(null);
  const [isCategorySaving, setIsCategorySaving] = useState(false);

  // Modals & Sidebars
  const [showCatModal, setShowCatModal] = useState(false);
  const [showRationModal, setShowRationModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showMemberSidebar, setShowMemberSidebar] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Selection States
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCategorySaved, setIsCategorySaved] = useState(false);
  const [savedCategoryId, setSavedCategoryId] = useState(null);

  // Data States
  const [categories, setCategories] = useState([]);
  const [rationCards, setRationCards] = useState([]);
  const [stockDropdown, setstockDropdown] = useState([]);
  const [allUsers, setallUsers] = useState([]);

  // Temporary Form States
  const [formMembers, setFormMembers] = useState([]);
  const [formProducts, setFormProducts] = useState([]);

  // --- Handlers ---
  const fetchCategory = () => {
    GetUserNotinCard().then(res => setallUsers(res.data.data));
    GetCategory().then((res) => setCategories(res.data));
  };

  const fetchProducts = () => {
    GetProduct().then((res) => setstockDropdown(res.data.data || res.data));
    GetCards().then(res => setRationCards(res.data));
  };

  useEffect(() => {
    fetchProducts();
    fetchCategory();
  }, []);

  const handleOpenAdd = () => {
    setIsEditing(false);
    setSelectedItem(null);
    setIsCategorySaved(false);
    setSavedCategoryId(null);
    setcategory({ name: '' });
    if (activeTab === 'category') {
      setFormProducts([]);
      setShowCatModal(true);
    } else {
      setFormMembers([]);
      setShowRationModal(true);
    }
  };

  const handleView = (item) => {
    setSelectedItem(item);
    setShowViewModal(true);
  };

  const startEdit = () => {
    setIsEditing(true);
    setShowViewModal(false);
    if (activeTab === 'ration') {
      const memberIds = (selectedItem.members || []).map(m => m.user.id);
      setFormMembers(memberIds);
      setSelectedItem({ ...selectedItem, owner_id: selectedItem.owner?.id || "" });
      setShowRationModal(true);
    } else {
      const mappedProducts = (selectedItem.products || []).map(p => ({
        ...p,
        product_id: p.product?.id || p.product_id,
        quantity: p.quantity,
        price: p.price
      }));
      setFormProducts(mappedProducts);
      setIsCategorySaved(true);
      setSavedCategoryId(selectedItem.id);
      setcategory({ name: selectedItem.name });
      setShowCatModal(true);
    }
  };

  const saveRationCard = (e) => {
    e.preventDefault();
    setIsSaving(true);
    const formData = new FormData(e.target);
    const currentForm = {
      rfid: formData.get("rfid"),
      category: formData.get("category"),
      owner: formData.get("owner"),
      users: formMembers 
    };

    if (isEditing && selectedItem) {
      const changedData = {};
      if (currentForm.rfid !== selectedItem.rfid) changedData.rfid = currentForm.rfid;
      if (Number(currentForm.category) !== selectedItem.category?.id) changedData.category = currentForm.category;
      if (Number(currentForm.owner) !== selectedItem.owner?.id) changedData.owner = currentForm.owner;

      const originalMemberIds = selectedItem.members.map(m => m.user?.id);
      const hasMembersChanged = JSON.stringify(currentForm.users.sort()) !== JSON.stringify(originalMemberIds.sort());
      
      if (hasMembersChanged) {
        changedData.members = currentForm.users.map(id => ({ user_id: Number(id) }));
      }

      if (Object.keys(changedData).length === 0) {
        setIsSaving(false);
        setShowRationModal(false);
        return;
      }

      EditCard(selectedItem.id, changedData).then(res => {
        toast.success('Card Updated');
        fetchCategory();
        fetchProducts();
        setShowRationModal(false);
      }).catch(() => toast.error('Error Editing card'))
      .finally(() => setIsSaving(false));
    } else {
      AddRationCard(currentForm).then(res => {
        toast.success("New Ration Card Registered");
        fetchProducts();
        fetchCategory();
        setShowRationModal(false);
      }).catch(() => toast.error('Error Adding Card'))
      .finally(() => setIsSaving(false));
    }
  };

  const saveCategory = (e) => {
    e.preventDefault();
    setIsSaving(true);
    const productData = {
      product: formProducts.map(p => ({
        product: p.product_id,
        quantity: parseInt(p.quantity),
        price: parseFloat(p.price)
      }))
    };

    AddCategoryProducts(savedCategoryId, productData)
      .then(() => {
        toast.success("Category Products Saved Successfully");
        fetchCategory();
        fetchProducts();
        setShowCatModal(false);
        setIsCategorySaved(false);
      }).catch(() => toast.error("Failed to add products"))
      .finally(() => setIsSaving(false));
  };

  const handleDelete = () => {
    setIsDeleting(true);
    const deletePromise = activeTab === 'category' 
      ? DeleteCategory(selectedItem.id) 
      : DeleteCard(selectedItem.id);

    deletePromise.then(() => {
      toast.warning(`${activeTab} deleted`);
      fetchCategory();
      fetchProducts();
      setShowDeleteConfirm(false);
      setShowViewModal(false);
    }).catch(() => toast.error(`Error deleting ${activeTab}`))
    .finally(() => setIsDeleting(false));
  };

  const handleCategory = () => {
    setIsCategorySaving(true);
    AddCategory(category).then((res) => {
      setIsCategorySaved(true);
      setSavedCategoryId(res.data.data.id);
      toast.success("Category Name Saved. Now add products.");
    }).finally(() => setIsCategorySaving(false));
  }

  const handleProductDelete = (prod) => {
    setIsDeleteCatProduct(prod.id);
    DeleteCategoryProducts(prod.id).then(() => {
      toast.warning('Product deleted');
      setFormProducts(formProducts.filter(p => p.id !== prod.id));
      fetchCategory()
    }).catch(() => toast.error('Error deleting Product'))
    .finally(() => setIsDeleteCatProduct(null));
  }

  const filteredCategories = categories.filter(cat => cat.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredRations = rationCards.filter(rc => rc.id.toString().toLowerCase().includes(searchTerm.toLowerCase()) || rc.owner?.first_name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="p-3 sm:p-6 md:p-8 bg-slate-50/50 min-h-screen md:rounded-[2.5rem] relative overflow-x-hidden pb-24 font-sans">
      
      {/* 1. Navigation Header */}
      <div className="flex flex-col lg:flex-row justify-between items-center mb-8 gap-4">
        <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-100 flex w-full lg:w-auto">
          <button onClick={() => setActiveTab("ration")} className={`flex-1 px-4 sm:px-8 py-3 rounded-xl font-bold text-xs transition-all ${activeTab === 'ration' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>Ration Cards</button>
          <button onClick={() => setActiveTab("category")} className={`flex-1 px-4 sm:px-8 py-3 rounded-xl font-bold text-xs transition-all ${activeTab === 'category' ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}>Categories</button>
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input placeholder={`Search ${activeTab === 'ration' ? 'ID or Owner' : 'Category'}...`} className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-xl font-semibold text-sm shadow-sm outline-none" onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
      </div>

      {/* 2. Main Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        <button onClick={handleOpenAdd} className="h-full min-h-[160px] border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 hover:border-orange-300 hover:text-orange-500 hover:bg-orange-50/30 transition-all group">
          <Plus size={32} className="mb-2 group-hover:rotate-90 transition-transform duration-300" />
          <span className="font-bold text-xs uppercase tracking-widest">Add {activeTab}</span>
        </button>

        {activeTab === 'category' && filteredCategories.map((cat) => (
          <div key={cat.id} onClick={() => handleView(cat)} className="cursor-pointer bg-white rounded-[2.5rem] p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all relative group">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center"><LayoutGrid size={20} /></div>
                <h3 className="text-xl font-black text-slate-800 tracking-tight">{cat.name}</h3>
              </div>
              <ChevronRight className="text-slate-200 group-hover:text-orange-500 transition-colors" />
            </div>
            <div className="space-y-2">
              {cat.products && cat.products.length !== 0 && <p className="text-[9px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Entitlements</p>}
              {!cat.products || cat.products.length === 0 ? <p className="text-center text-sm text-slate-400">No product is added</p> : cat.products.slice(0, 2).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl">
                  <span className="font-bold text-slate-700 text-sm">{item.product?.name || 'Product'}</span>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-bold text-orange-500 bg-orange-100/50 px-2 py-0.5 rounded-lg">{item.quantity} {item.product?.measurement}</span>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 px-2 py-0.5 rounded-lg">₹{item.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {activeTab === 'ration' && filteredRations.map((rc) => (
          <div key={rc.id} onClick={() => handleView(rc)} className="cursor-pointer bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="flex justify-between items-center mb-6">
              <span className="px-4 py-1.5 bg-slate-800 text-white text-[10px] font-black rounded-full uppercase tracking-widest">{rc.category?.name || 'no category assigned'}</span>
              <ChevronRight className="text-slate-200 group-hover:text-orange-500 transition-colors" />
            </div>
            <div className="space-y-1 mb-6">
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">{rc.id}</h3>
              <p className="text-sm font-bold text-slate-400 flex items-center gap-2"><UserCheck size={14} className="text-orange-500" /> Owner: <span className="text-slate-700">{rc.owner?.first_name}</span></p>
            </div>
            <div className="flex items-center justify-between pt-6 border-t border-slate-200">
              <div className="flex items-center gap-2 text-slate-400"><Users size={16} /><span className="text-xs font-bold">{rc.members.length} Members</span></div>
              <div className="text-right"><p className="text-[9px] font-black text-slate-300 uppercase">RFID Tag</p><p className="text-xs font-bold text-slate-600">{rc.rfid}</p></div>
            </div>
          </div>
        ))}
      </div>

      {/* CATEGORY MODAL */}
      {showCatModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <form onSubmit={saveCategory} className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl flex flex-col border border-slate-100 overflow-hidden">
            <div className="px-8 py-5 border-b border-slate-50 flex justify-between items-center">
              <h2 className="text-lg font-medium text-slate-800">{isEditing ? 'Modify' : 'New'} Category</h2>
              <button type="button" onClick={() => setShowCatModal(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] text-slate-400 uppercase font-bold tracking-widest ml-1">Category Name</label>
                <div className="flex gap-2">
                  <input value={category.name} onChange={(e) => setcategory({ ...category, name: e.target.value })} disabled={isCategorySaved || isCategorySaving} className={`flex-1 px-5 py-3.5 rounded-xl text-sm outline-none border ${isCategorySaved ? 'bg-slate-50 border-transparent text-slate-400' : 'bg-white border-slate-100 font-bold'}`} required />
                  <button type="button" onClick={handleCategory} disabled={isCategorySaved || isCategorySaving} className="px-6 py-3.5 bg-orange-500 text-white rounded-xl text-xs font-bold hover:bg-orange-600 disabled:bg-slate-100 disabled:text-slate-300 transition-all flex items-center justify-center min-w-[80px]">
                    {isCategorySaving ? <Loader2 size={16} className="animate-spin" /> : (isCategorySaved ? 'Locked' : 'Save')}
                  </button>
                </div>
              </div>
              <div className={`space-y-4 transition-all duration-300 ${!isCategorySaved ? 'opacity-20 pointer-events-none grayscale' : 'opacity-100'}`}>
                <div className="flex justify-between items-center px-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product List</label>
                  <button type="button" onClick={() => setFormProducts([...formProducts, { id: Date.now(), product_id: stockDropdown[0]?.id, quantity: "", price: "" }])} className="text-[11px] font-bold text-orange-600">+ Add Item</button>
                </div>
                <div className="max-h-[175px] overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
                  {formProducts.map((prod, idx) => (
                    <div key={prod.id} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-50 bg-slate-50/50">
                      <select className="flex-1 bg-transparent text-sm font-bold text-slate-600 outline-none" value={prod.product_id} onChange={(e) => { const newP = [...formProducts]; newP[idx].product_id = e.target.value; setFormProducts(newP); }}>
                        {stockDropdown.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <input placeholder="Qty" className="w-16 px-2 py-2 bg-white border border-slate-100 rounded-lg text-xs font-bold outline-none" value={prod.quantity} onChange={(e) => { const newP = [...formProducts]; newP[idx].quantity = e.target.value; setFormProducts(newP); }} />
                      <input placeholder="Price" className="w-16 px-2 py-2 bg-white border border-slate-100 rounded-lg text-xs font-bold outline-none" value={prod.price} onChange={(e) => { const newP = [...formProducts]; newP[idx].price = e.target.value; setFormProducts(newP); }} />
                      <button type="button" onClick={() => handleProductDelete(prod)} className="p-1 text-slate-300 hover:text-red-400">
                        {isDeleteCatProduct === prod.id ? <Loader size={16} className="animate-spin" /> : <X size={16} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-8 border-t border-slate-200 bg-slate-50/20 flex gap-3">
              <button type="button" disabled={isSaving} onClick={() => setShowCatModal(false)} className="flex-1 py-3 text-sm font-bold text-slate-400">Cancel</button>
              <button type="submit" disabled={!isCategorySaved || formProducts.length === 0 || isSaving} className="flex-[2] py-3 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg disabled:bg-slate-200 flex items-center justify-center">
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : "Save Category Items"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RATION MODAL */}
      {showRationModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <form onSubmit={saveRationCard} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-900">{isEditing ? 'Edit' : 'Register'} Ration Card</h2>
              <button type="button" onClick={() => setShowRationModal(false)}><X className="text-slate-400" /></button>
            </div>
            <div className="p-8 overflow-y-auto space-y-5">
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Category</label>
                <select name="category" defaultValue={selectedItem?.category?.id} className="w-full mt-2 px-5 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none">
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Family Members</label>
                <div onClick={() => setShowMemberSidebar(true)} className="mt-2 p-4 bg-slate-50 rounded-2xl flex flex-wrap gap-2 min-h-[60px] cursor-pointer hover:bg-slate-100 transition-all border-2 border-transparent hover:border-orange-200">
                  {formMembers.map(id => {
                    let u = allUsers.find(x => x.id === id) || (isEditing && selectedItem.members.find(m => m.user.id === id)?.user);
                    return <span key={id} className="bg-white px-3 py-1.5 rounded-xl border border-slate-100 text-xs font-bold text-slate-600 flex items-center gap-2 shadow-sm">{u ? u.first_name : "Loading..."} <X size={12} className="text-slate-300" onClick={(e) => { e.stopPropagation(); setFormMembers(prev => prev.filter(m => m !== id)); }} /></span>
                  })}
                  <button type="button" className="w-8 h-8 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400"><UserPlus size={16} /></button>
                </div>
              </div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Card Owner</label>
                <select name="owner" defaultValue={selectedItem?.owner?.id || ""} className="w-full mt-2 px-5 py-4 rounded-2xl bg-orange-50 border-2 border-orange-100 font-bold text-sm outline-none">
                  <option value="">Select an owner</option>
                  {formMembers.map(id => {
                    let u = allUsers.find(x => x.id === id) || (isEditing && selectedItem.members.find(m => m.user.id === id)?.user);
                    return <option key={id} value={id}>{u?.first_name || `User ${id}`}</option>
                  })}
                </select>
              </div>
              <div><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">RFID ID</label>
                <input name="rfid" defaultValue={selectedItem?.rfid} placeholder="Scan Tag..." className="w-full mt-2 px-5 py-4 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none" required />
              </div>
            </div>
            <div className="p-8 bg-slate-50/50 border-t border-slate-100">
              <button type="submit" disabled={isSaving} className="w-full py-4 bg-orange-500 text-white rounded-2xl font-semibold text-sm uppercase tracking-widest shadow-lg flex items-center justify-center">
                {isSaving ? <Loader2 size={20} className="animate-spin" /> : (isEditing ? 'Update Details' : 'Register Ration Card')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW MODAL */}
      {showViewModal && selectedItem && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <div className="relative bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl text-center">
            <button onClick={() => { setShowViewModal(false); setSelectedItem(null); }} className="absolute right-10 top-10 text-orange-500 hover:text-orange-700"><X /></button>
            <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-3xl flex items-center justify-center mx-auto mb-6">{activeTab === 'ration' ? <CreditCard size={32} /> : <LayoutGrid size={32} />}</div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-1 uppercase">{activeTab === 'ration' ? selectedItem.id : selectedItem.name}</h2>
            <div className="text-left bg-slate-50 rounded-[2rem] p-6 space-y-4 mb-8 max-h-[250px] overflow-y-auto">
              {activeTab === 'ration' ? (
                <>
                  <div className="flex justify-between"><span className="text-xs font-black text-slate-300 uppercase">Owner</span><span className="font-bold text-slate-700">{selectedItem.owner?.first_name}</span></div>
                  <div className="flex justify-between"><span className="text-xs font-black text-slate-300 uppercase">Category</span><span className="font-bold text-orange-600">{selectedItem.category?.name || 'No category'}</span></div>
                  <div className="pt-4 border-t border-slate-200"><p className="text-[10px] font-black text-slate-300 uppercase mb-3">Members</p>
                    <div className="flex flex-wrap gap-2">{selectedItem.members.map(m => <span key={m.id} className="bg-white px-3 py-1 rounded-lg text-xs font-bold text-slate-600 border border-slate-100">{m.user?.first_name}</span>)}</div>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  {selectedItem.products?.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-slate-100">
                      <span className="font-bold text-slate-700 text-sm">{item.product?.name}</span>
                      <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">Qty: {item.quantity}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(true)} className="flex-1 py-4 bg-red-50 text-red-500 rounded-2xl font-black text-xs uppercase hover:bg-red-500 hover:text-white transition-all">Delete</button>
              <button onClick={startEdit} className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-black text-xs uppercase shadow-lg">Edit Details</button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-xs rounded-[2.5rem] p-8 shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mx-auto mb-4 animate-bounce">
              {isDeleting ? <Loader2 size={32} className="animate-spin" /> : <AlertCircle size={32} />}
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Are you sure?</h3>
            <div className="flex flex-col gap-2 mt-8">
              <button onClick={handleDelete} disabled={isDeleting} className="w-full py-4 bg-red-500 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg flex items-center justify-center">
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : "Yes, Delete"}
              </button>
              <button onClick={() => setShowDeleteConfirm(false)} disabled={isDeleting} className="w-full py-4 text-slate-400 font-bold text-[10px] uppercase">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* MEMBER SIDEBAR */}
      <div className={`fixed inset-y-0 right-0 w-full sm:max-w-xs bg-white shadow-2xl z-[300] transition-transform duration-500 transform ${showMemberSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Select Members</h2>
            <button onClick={() => setShowMemberSidebar(false)}><X className="text-slate-400" /></button>
          </div>
          <div className="p-4 overflow-y-auto flex-1 space-y-2">
            {allUsers.map(user => {
              const isSelected = formMembers.includes(user.id);
              return (
                <div key={user.id} onClick={() => setFormMembers(prev => isSelected ? prev.filter(m => m !== user.id) : [...prev, user.id])} className={`p-4 rounded-2xl flex items-center justify-between cursor-pointer border-2 transition-all ${isSelected ? 'bg-orange-50 border-orange-200' : 'bg-white border-slate-50'}`}>
                  <div className="flex flex-col"><span className={`text-sm font-bold ${isSelected ? 'text-orange-600' : 'text-slate-600'}`}>{user.first_name}</span><span className="text-[10px] text-slate-400">ID: {user.id}</span></div>
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all ${isSelected ? 'bg-orange-500 border-orange-500 text-white' : 'border-slate-100 bg-slate-50'}`}><Check size={14} /></div>
                </div>
              );
            })}
          </div>
          <div className="p-6 bg-slate-50 border-t border-slate-200">
            <button onClick={() => setShowMemberSidebar(false)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest">Done Selecting</button>
          </div>
        </div>
      </div>

      {(showMemberSidebar || showCatModal || showRationModal || showViewModal) && <div className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[150]" onClick={() => { setShowMemberSidebar(false); setShowCatModal(false); setShowRationModal(false); setShowViewModal(false); }} />}
    </div>
  );
};

export default AdminRation;