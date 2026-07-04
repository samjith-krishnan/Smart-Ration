import React, { useState, useEffect, useRef } from 'react';
import { LayoutGrid, Users, Database, Activity, MapPin, ChevronRight, Bell, Settings, LogOut, User, ChevronDown, Menu, X, ShieldCheck, UserRoundCog, Cpu, IdCard } from 'lucide-react';
import AdminHome from './AdminHome';
import AdminUser from './AdminUser';
import AdminStock from './AdminStock';
import AdminHardWare from './AdminHardWare';
import AdminRation from './AdminRation';
import PurchaseLog from './PurchaseLog';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const menuRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setShowProfileMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { id: 'dashboard', icon: <LayoutGrid size={20} />, label: 'Dashboard' },
    { id: 'stock', icon: <Database size={20} />, label: 'Inventory' },
    { id: 'hardware', icon: <Cpu size={20} />, label: 'HardWare' },
    { id: 'ration', icon: <IdCard size={20} />, label: 'Ration card' },
    { id: 'users', icon: <Users size={20} />, label: 'User Management' },
    { id: 'logs', icon: <Activity size={20} />, label: 'Purchase Logs' },
  ];

  const navigate = useNavigate()
   const setLogOut = ()=>{
    sessionStorage.clear()
    navigate('/login')
   }
  return (
    <div className="h-screen w-full flex flex-col bg-[#F8FAFC] overflow-hidden font-sans text-slate-800">
      
      {/* --- REFINED HEADER --- */}
      <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 md:px-10 flex items-center justify-between shrink-0 z-50">
        
        {/* Left: Branding */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <ShieldCheck size={22} strokeWidth={2.5} />
            </div>
            <div className="leading-none">
              <span className="font-black text-xl tracking-tight block">SmartRation</span>
              <span className="text-[10px] text-orange-600 font-bold uppercase tracking-widest">Central Command</span>
            </div>
          </div>
        </div>

        {/* Right: Integrated Menu & Profile */}
        <div className="flex items-center gap-3 md:gap-4" ref={menuRef}>
          {/* <button className="hidden sm:flex p-2.5 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-full transition-all">
            <Bell size={20} />
          </button> */}

          <div className="relative">
            <button 
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 p-1.5 pl-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-orange-200 hover:bg-white transition-all shadow-sm"
            >
              <div className="hidden md:block text-right">
                <p className="text-xs font-bold text-slate-900 leading-none">Admin User</p>
                <p className="text-[10px] text-slate-400 font-medium">Master Account</p>
              </div>
              
              {/* Modern Professional Avatar */}
              <div className="w-9 h-9 rounded-xl flex justify-center items-center text-gray-400 overflow-hidden border border-white shadow-inner bg-slate-200">
                <UserRoundCog/>
              </div>

              {/* Hamburger Icon combined with Chevron for mobile feel */}
              <div className="lg:hidden border-l border-slate-200 pl-2 ml-1">
                {isSidebarOpen ? <X size={18} className="text-orange-600" /> : <Menu size={18} className="text-slate-600" />}
              </div>
              <ChevronDown size={14} className={`hidden lg:block text-slate-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu (Includes Navigation on Mobile) */}
            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-[1.5rem] shadow-2xl border border-slate-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-200 max-h-[70vh] overflow-y-auto scroll-smooth">
                <div className="px-5 py-3 border-b border-slate-50 mb-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Access Level</p>
                  <p className="text-sm font-semibold text-slate-900">Full System Administrator</p>
                </div>
                
                {/* Mobile-only Navigation links inside Profile Menu */}
                <div className="lg:hidden px-2 pb-2 border-b border-slate-50 mb-2">
                   {navItems.map(item => (
                     <button 
                       key={item.id}
                       onClick={() => {setActiveTab(item.id); setShowProfileMenu(false);}}
                       className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${activeTab === item.id ? 'bg-orange-50 text-orange-600 font-bold' : 'text-slate-600'}`}
                     >
                       {item.icon} {item.label}
                     </button>
                   ))}
                </div>

                <div className="px-2">
                  {/* <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
                    <User size={18} /> Profile Settings
                  </button> */}
                  {/* <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 rounded-xl transition-colors">
                    <Settings size={18} /> Global Config
                  </button> */}
                  <div className="h-[1px] bg-slate-50 my-2 mx-2" />
                  <button 
                   onClick={setLogOut}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-xl transition-colors font-bold">
         
                    <LogOut size={18} /> Sign Out of Portal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* --- DESKTOP SIDEBAR --- */}
        <aside className="hidden lg:flex w-72 bg-white border-r border-slate-200 flex-col p-8 shrink-0 overflow-y-scroll">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 px-4">Main Menu</p>
          <nav className="space-y-3">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 ${
                  activeTab === item.id 
                  ? 'bg-slate-900 text-white shadow-xl shadow-slate-200 font-bold scale-[1.02]' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className={`${activeTab === item.id ? 'text-orange-500' : 'text-slate-400'}`}>
                  {item.icon}
                </span>
                <span className="text-sm font-bold tracking-tight">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-5 bg-orange-50 rounded-3xl p-6 border border-orange-100">
             <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-orange-600 shadow-sm mb-4">
               <Activity size={20} />
             </div>
             <p className="text-xs font-bold text-orange-900 mb-1">System Status</p>
             <p className="text-[11px] text-orange-700/70 leading-relaxed">All rationing nodes are currently online and syncing.</p>
          </div>
        </aside>

        {/* --- SCROLLABLE CONTENT AREA --- */}
        <main className="flex-1 overflow-y-auto bg-[#F8FAFC] scroll-smooth ">
          <div className="min-h-full p-6 md:p-10 lg:p-12">
            {activeTab === 'dashboard' && <AdminHome />}
            {activeTab === 'stock' && <AdminStock/>}
            {activeTab === 'hardware' && <AdminHardWare/>}
            {activeTab === 'ration' && <AdminRation/>}
            {activeTab === 'users' && <AdminUser/>}
            {activeTab === 'logs' && <PurchaseLog/>}
          </div>
        </main>

      </div>
    </div>
  );
};

export default AdminDashboard;