import React, { useState, useEffect } from "react";
import {
  Search, Plus, Edit2, Trash2, X,
  Cpu, Box, Check, ArrowRight, Link2Off, AlertCircle,
  Loader,
  LoaderCircle
} from "lucide-react";
import { toast } from "react-toastify";
import { AddHardwareApi, DeleteHardware, EditHardware, GetAuassignedProduct, GetHardware } from "../../AllApis/api";

const AdminHardWare = () => {
  const [activeTab, setActiveTab] = useState("hardware"); // 'hardware' or 'assign'
  const [hwFilter, setHwFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [addHardware, setaddHardware] = useState(false)
  const [editingHardware, setEditingHardware] = useState({ name: '', hardware_id: '' });
  const [selectedHardware, setSelectedHardware] = useState(null);
  const [hardwareToDelete, setHardwareToDelete] = useState(null);
  const [hardware, sethardware] = useState([])
  const [hardwareList, setHardwareList] = useState([]);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [loading, setLoading] = useState(
    {
      save: false,
      delete: false,
      assign: null
    }
  )


  const handleUnassign = (hwId) => {
   EditHardware({product:null},hwId).then(res=>{
    toast.info("Hardware released");
    fectchHardware()

   })
  };

  const handleLinkProduct =  (product) => {

    EditHardware({product:product.id},selectedHardware.id).then(res=>{
      toast.success(`Linked to ${product.name}`)
      setLoading(prev => ({ ...prev, assign: null }))
      setShowSidebar(false)
      fectchHardware()
    })

  }

  const filteredHardware = hardware.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.hardware_id.toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "hardware") {
      if (hwFilter === "assigned") return matchesSearch && h.is_assigned;
      if (hwFilter === "unassigned") return matchesSearch && !h.is_assigned;
      return matchesSearch;
    }

    // NEW: In 'Assign Hardware' tab, ONLY show unassigned hardware
    return matchesSearch && !h.is_assigned;
  });

  const fectchHardware = () => {
    GetHardware().then(res => {
      sethardware(res.data.data)


    })
    GetAuassignedProduct().then(res=>{
    setAvailableProducts(res.data.data);

    })
  }

  useEffect(() => {
    fectchHardware();

  }, [])

  const handleHardware = (e) => {
    e.preventDefault();

    if (editingHardware) {
      
      EditHardware(addHardware, addHardware.id).then(res => {
        setShowModal(false);
        toast.success("Device Saved Successfully");
        setaddHardware({ name: '', hardware_id: '' })
        fectchHardware()

      })
    }
    else {
      AddHardwareApi(addHardware).then(res => {
        setShowModal(false);
        toast.success("Device Saved Successfully");
        setaddHardware({ name: '', hardware_id: '' })
        fectchHardware()
      })
    }

  }


  const handleHardwareDelete=()=>{
    setLoading(prev=>({...prev,delete:true}))
    DeleteHardware(selectedHardware.id).then(res=>{
     toast.warning('Hardware Deleted')
     setShowDeleteConfirm(false)
     fectchHardware()
    setLoading(prev=>({...prev,delete:false}))

    }).catch((err)=>{
      toast.error('Unexpected error occured')
    setLoading(prev=>({...prev,delete:false}))
    })

  }

  return (
    <div className="p-3 sm:p-6 md:p-8 bg-slate-50/50 min-h-screen md:rounded-[2.5rem] relative overflow-x-hidden pb-24">

      {/* Tab Navigation */}
      <div className="flex flex-col lg:flex-row justify-between items-center mb-6 gap-4">
        <div className="bg-white p-1.5 rounded-2xl shadow-sm border border-slate-100 flex w-full lg:w-auto">
          <button onClick={() => setActiveTab("hardware")} className={`flex-1 lg:flex-none px-6 py-3 rounded-xl font-bold text-xs md:text-sm transition-all ${activeTab === 'hardware' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            Hardware List
          </button>
          <button onClick={() => setActiveTab("assign")} className={`flex-1 lg:flex-none px-6 py-3 rounded-xl font-bold text-xs md:text-sm transition-all ${activeTab === 'assign' ? 'bg-orange-500 text-white shadow-lg shadow-orange-200' : 'text-slate-400 hover:bg-slate-50'}`}>
            Assign Hardware
          </button>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input
            placeholder="Search devices..."
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-100 rounded-xl font-semibold text-sm shadow-sm outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Hardware List Filters */}
      {activeTab === "hardware" && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 no-scrollbar">
          {['all', 'assigned', 'unassigned'].map((f) => (
            <button
              key={f}
              onClick={() => setHwFilter(f)}
              className={`px-4 py-1.5 rounded-full text-[10px] cursor-pointer font-semibold uppercase tracking-widest transition-all border ${hwFilter === f ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-400 border-slate-100'}`}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {/* Main List */}
      <div className="grid grid-cols-1 gap-4 max-w-4xl mx-auto">
        {activeTab === "hardware" && hwFilter === "all" && (
          <button onClick={() => { setEditingHardware(null); setShowModal(true); }} className="w-full py-8 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 hover:border-orange-300 hover:text-orange-500 transition-all">
            <Plus size={28} className="mb-1" />
            <span className="font-bold text-xs uppercase tracking-tighter">Register New Hardware</span>
          </button>
        )}

        {filteredHardware.length > 0 ? (
          filteredHardware.map((hw) => (
            <div key={hw.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 group transition-all">
              <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${hw.is_assigned ? 'bg-orange-50 text-orange-500' : 'bg-slate-50 text-slate-300'}`}>
                  <Cpu size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">{hw.name}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] font-SEMIBOLD text-slate-400 uppercase bg-slate-50 px-1.5 py-0.5 rounded">ID: {hw.hardware_id}</span>
                    {hw.is_assigned && (
                      <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1">
                        <Check size={8} /> {hw?.product.name}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t sm:border-t-0 pt-3 sm:pt-0">
                {activeTab === "hardware" ? (
                  <>
                    {hw.is_assigned && (
                      <button onClick={() => handleUnassign(hw.id)} className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl cursor-pointer transition-all" title="Unassign">
                        <Link2Off size={18} />
                      </button>
                    )}
                    <button onClick={() => {
                      setEditingHardware(true), setaddHardware(hw)
                      ; setShowModal(true);
                    }} className="p-2.5 text-slate-400 hover:text-orange-500 rounded-xl cursor-pointer transition-all" title="Edit"><Edit2 size={18} /></button>
                    <button onClick={() => { setShowDeleteConfirm(true);setSelectedHardware(hw) }} className="p-2.5 text-slate-400 hover:text-red-500 rounded-xl cursor-pointer transition-all" title="Delete"><Trash2 size={18} /></button>
                  </>
                ) : (
                  <button onClick={() => { setSelectedHardware(hw); setShowSidebar(true); }} className="flex items-center gap-2 px-6 py-2.5 bg-orange-500 text-white rounded-xl font-bold text-[10px] uppercase shadow-lg shadow-orange-100">
                    Assign Product <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white/50 rounded-[2rem] border border-dashed border-slate-200">
            <AlertCircle className="mx-auto text-slate-200 mb-3" size={40} />
            <p className="text-slate-400 font-bold text-sm">No hardware found for this view</p>
          </div>
        )}
      </div>

      {/* Assignment Sidebar */}
      <div className={`fixed inset-y-0 right-0 w-full sm:max-w-md bg-white shadow-2xl z-[160] transition-transform duration-500 transform ${showSidebar ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-full flex flex-col">
          <div className="p-8 border-b border-gray-300 flex justify-between items-center bg-slate-50/50">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Link Stock Item</h2>
              <p className="text-xs text-slate-400 font-semibold mt-1">Assigning: <span className="text-orange-500">{selectedHardware?.device_name}</span></p>
            </div>
            <button onClick={() => setShowSidebar(false)} className="p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 text-slate-400"><X size={20} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-3">

            {availableProducts.map(product => (

              <button key={product.id} onClick={() => handleLinkProduct(product)} className="w-full p-5 cursor-pointer rounded-2xl border border-slate-100 hover:border-orange-200 hover:bg-orange-50/50 transition-all flex items-center justify-between group text-left">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm border border-slate-50 flex items-center justify-center text-slate-400 group-hover:text-orange-500 transition-colors"><Box size={20} /></div>
                  <div>
                    <p className="font-bold text-slate-700 text-sm">{product.name}</p>
                    <p className="text-[9px] font-black text-slate-300 uppercase">{product.category}</p>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:bg-orange-500 group-hover:text-white transition-all"> {!loading ? <LoaderCircle className=" animate-spin" /> : <Plus size={16} />}</div>
              </button>

            ))}

          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">

          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">

            {/* Header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
              <div>
                <p className="text-[10px] font-semibold tracking-widest text-orange-500 uppercase">
                  Hardware Manager
                </p>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingHardware ? "Update Device" : "Add New Device"}
                </h2>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
              >
                <X size={18} className="text-slate-600" />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={(e) => {

                handleHardware(e)
              }}
              className="px-8 py-8 space-y-5"
            >

              {/* Device Name */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">
                  Device Name
                </label>
                <input
                  required

                  placeholder="Grain Sensor 01"
                  value={addHardware.name}
                  onChange={(e) => setaddHardware({ ...addHardware, name: e.target.value })}
                  className="w-full px-5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition"
                />
              </div>

              {/* Hardware Serial */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">
                  Hardware Serial
                </label>
                <input
                  required
                  value={addHardware.hardware_id}
                  onChange={(e) => setaddHardware({ ...addHardware, hardware_id: e.target.value })}
                  placeholder="HW-XXXX"
                  className="w-full px-5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition"
                />
              </div>

              {/* Buttons */}
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={"w-full py-3  flex  items-center justify-center  rounded-xl cursor-pointer bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition"}
                >


                  {loading.save ? <Loader className=" animate-spin dura text-slate-600"
                    style={{ animationDuration: "1s" }}
                  /> : "Confirm"
                  }
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">

          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 text-center">

            {/* Icon */}
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
              <AlertCircle size={30} />
            </div>

            {/* Title */}
            <h3 className="text-lg font-bold text-slate-900">
              Delete Hardware
            </h3>

            {/* Description */}
            <p className="text-sm text-slate-500 mt-2">
              This action will permanently remove the device from the system.
            </p>

            {/* Buttons */}
            <div className="flex gap-3 mt-7">

              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition"
              >
                Cancel
              </button>

              <button
                onClick={() => handleHardwareDelete()}
                className="w-full py-3 rounded-xl flex justify-center  items-center bg-red-500 text-white font-semibold shadow-md hover:bg-red-600 transition"
              >
                {loading.delete ? <LoaderCircle className=" animate-spin dura text-slate-600 text-white"
                  style={{ animationDuration: "1s" }}
                /> : "Delete"
                }
              </button>

            </div>

          </div>
        </div>
      )}

      {showSidebar && <div onClick={() => setShowSidebar(false)} className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[155]" />}
    </div>
  );
};

export default AdminHardWare;