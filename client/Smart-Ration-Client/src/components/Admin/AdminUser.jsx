
import React, { useState, useEffect } from "react";
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Eye,
  X,
  Fingerprint,
  Loader2,
} from "lucide-react";
import { AddUser, DeleteUser, EditUser, GetUser } from "../../AllApis/api";
import { toast } from "react-toastify";

const AdminUser = () => {
  // --- STATE ---
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [processingId, setProcessingId] = useState(null); // Tracks which specific row button is loading
  const [modalMode, setModalMode] = useState(null); 
  const [selectedUser, setSelectedUser] = useState(null);

  const initialFormState = {
    first_name: "",
    email: "",
    phone: "",
    gender: "Male",
    address: "",
    age: "",
    aadhar_no: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  const resetForm = () => {
    setFormData(initialFormState);
    setSelectedUser(null);
    setModalMode(null);
    setProcessingId(null);
  };

  const fetchUser = () => {
    setLoading(true);
    GetUser()
      .then((res) => {
        setUsers(res.data.data || []);
      })
      .catch((err) => {
        toast.error("Failed to load users");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // --- HANDLERS ---
  const handleOpenModal = (mode, user = null) => {
    // If it's a quick action like "view", we set processingId to show feedback
    if (user && mode === 'view') {
        setProcessingId(`view-${user.id}`);
        // Small timeout to simulate a "fetch" feel or just show the transition
        setTimeout(() => {
            setModalMode(mode);
            setSelectedUser(user);
            setProcessingId(null);
        }, 300);
    } else if (user) {
      setSelectedUser(user);
      setFormData(user);
      setModalMode(mode);
    } else {
      setFormData(initialFormState);
      setModalMode(mode);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    setActionLoading(true);

    if (modalMode === "edit") {
      EditUser(formData, selectedUser.id)
        .then(() => {
          toast.success("User updated successfully");
          fetchUser();
          resetForm();
        })
        .catch(() => {
          toast.error("Update failed");
        })
        .finally(() => setActionLoading(false));
    } else {
      const data = {
        username: formData.email,
        password: formData.phone,
        ...formData,
      };
      AddUser(data)
        .then(() => {
          toast.success("User registered successfully");
          fetchUser();
          resetForm();
        })
        .catch(() => {
          toast.error("Registration failed");
        })
        .finally(() => setActionLoading(false));
    }
  };

  const handleDelete = () => {
    setActionLoading(true);
    DeleteUser(selectedUser.id)
      .then(() => {
        toast.warning("User deleted");
        fetchUser();
        resetForm();
      })
      .catch(() => {
        toast.error("Delete operation failed");
      })
      .finally(() => setActionLoading(false));
  };

  // --- RENDER LOADING STATE ---
  if (loading && users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
        <div className="relative mb-6">
          <Users size={64} className="opacity-20 animate-pulse" />
        </div>
        <p className="text-xl font-bold text-slate-600">Users Directory</p>
        <div className="flex items-center gap-1 mt-2 text-sm opacity-60">
          <Loader2 size={14} className="animate-spin" /> Syncing records...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">User Management</h2>
          <p className="text-slate-500 text-sm">Manage ration card holders and system users.</p>
        </div>
        <button
          onClick={() => handleOpenModal("add")}
          className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-orange-200 transition-all active:scale-95"
        >
          <UserPlus size={20} /> Add New User
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">User Details</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Aadhar Number</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">Contact</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-lg">
                        {user.first_name?.[0] || "U"}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.first_name}</p>
                        <p className="text-xs text-slate-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
                      <Fingerprint size={16} className="text-slate-300" /> {user.aadhar_no}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-slate-600">{user.phone}</div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-tighter">
                      {user.gender} • Age: {user.age}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        disabled={processingId === `view-${user.id}`}
                        onClick={() => handleOpenModal("view", user)} 
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-50"
                      >
                        {processingId === `view-${user.id}` ? <Loader2 size={18} className="animate-spin" /> : <Eye size={18} />}
                      </button>
                      <button 
                        onClick={() => handleOpenModal("edit", user)} 
                        className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all"
                      >
                        <Pencil size={18} />
                      </button>
                      <button 
                        onClick={() => handleOpenModal("delete", user)} 
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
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

      {/* --- MODALS --- */}
      {(modalMode === "add" || modalMode === "edit") && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900">
                {modalMode === "add" ? "Register New Beneficiary" : "Update User Profile"}
              </h3>
              <button onClick={resetForm} className="p-2 hover:bg-white rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="p-8 grid grid-cols-2 gap-5">
              <div className="col-span-2 md:col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Full Name</label>
                <input required value={formData.first_name} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none focus:border-orange-200 transition-all" />
              </div>
              <div className="col-span-2 md:col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Email (Username)</label>
                <input required type="email" disabled={modalMode === "edit"} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none disabled:opacity-50" />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Phone </label>
                <input required type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none" />
              </div>
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Aadhar Number</label>
                <input required value={formData.aadhar_no} onChange={(e) => setFormData({ ...formData, aadhar_no: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none" />
              </div>
              {/* <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Gender</label>
                <select value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div> */}
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Age</label>
                <input required type="number" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none" />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Address</label>
                <textarea required rows={2} value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 outline-none resize-none" />
              </div>
              <div className="col-span-2 pt-4 flex gap-3">
                <button type="button" onClick={resetForm} className="flex-1 py-4 font-bold text-slate-500">Cancel</button>
                <button type="submit" disabled={actionLoading} className="flex-1 py-4 rounded-2xl font-bold bg-orange-500 text-white shadow-lg shadow-orange-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed">
                  {actionLoading ? <Loader2 className="animate-spin" size={20} /> : (modalMode === "add" ? "Create User" : "Save Changes")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DELETE CONFIRMATION --- */}
      {modalMode === "delete" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl text-center animate-in zoom-in-95">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                {actionLoading ? <Loader2 size={40} className="animate-spin" /> : <Trash2 size={40} />}
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Are you sure?</h3>
            <p className="text-slate-500 text-sm mb-6">Deleting <b>{selectedUser?.first_name}</b>. This action is permanent.</p>
            <div className="flex gap-3">
              <button disabled={actionLoading} onClick={resetForm} className="flex-1 py-4 font-bold text-slate-500 disabled:opacity-50">Cancel</button>
              <button onClick={handleDelete} disabled={actionLoading} className="flex-1 py-4 rounded-2xl font-bold bg-red-500 text-white shadow-lg shadow-red-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70">
                {actionLoading ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- VIEW MODAL --- */}
      {modalMode === "view" && selectedUser && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95">
            <div className="h-32 bg-orange-500 p-8 flex justify-end items-start">
              <button onClick={resetForm} className="bg-white/20 p-2 rounded-full text-white hover:bg-white/30 transition-colors"><X size={20} /></button>
            </div>
            <div className="px-8 pb-10 -mt-12">
              <div className="w-24 h-24 bg-white rounded-3xl p-1 shadow-xl mb-4">
                <div className="w-full h-full bg-slate-100 rounded-[1.25rem] flex items-center justify-center text-3xl font-black text-orange-600">
                  {selectedUser.first_name[0]}
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900">{selectedUser.first_name}</h3>
              <div className="grid grid-cols-2 gap-6 mt-8 text-sm">
                <div><p className="text-[10px] font-black text-slate-400 uppercase">Aadhar No</p><p className="font-bold text-slate-700">{selectedUser.aadhar_no}</p></div>
                <div><p className="text-[10px] font-black text-slate-400 uppercase">Contact</p><p className="font-bold text-slate-700">{selectedUser.phone}</p></div>
                <div className="col-span-2"><p className="text-[10px] font-black text-slate-400 uppercase">Address</p><p className="font-bold text-slate-700">{selectedUser.address}</p></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUser;