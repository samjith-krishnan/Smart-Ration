import React, { useState, useEffect } from "react";
import { 
  Plus, LogOut, CreditCard, 
  Package, CheckCircle2, Clock, 
  ShieldCheck, Smartphone, MapPin, Users,
  CreditCard as CardIcon, ListChecks, X,
  Loader2,
  LoaderCircle,
  Loader
} from "lucide-react";
import { useNavigate } from "react-router-dom";
// Ensure GetMonthlyQuota is imported from your api.js
import { AddAccount, GetUserLogged, GetUserQuota } from "../../AllApis/api";
import { toast } from "react-toastify";

const UserDashboard = () => {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [walletAmount, setWalletAmount] = useState(0);
  const [topUpValue, setTopUpValue] = useState("");
  const [activeSection, setActiveSection] = useState("ration-card");
  const [card, setcard] = useState(null); 
  const [userData, setuserData] = useState(null);
  const [monthlyQuota, setMonthlyQuota] = useState([]);
  const [loading, setLoading] = useState(false)

const handlePayment = async () => {

  const amount = parseFloat(topUpValue);

  // validation first
  if (!amount || amount <= 0) {
    toast.error("Please enter a valid amount");
    return;
  }

  setLoading(true);

  try {
    await AddAccount({ amount: amount + card.amount }, card.id);

    toast.success("Amount added to account");

    fetchUserdata();
    setWalletAmount(prev => prev + amount);
    setTopUpValue("");
    setShowPaymentModal(false);

  } catch (err) {

    toast.error("Payment failed. Try again.");
  } finally {
    setLoading(false);
  }
};

  // Scroll logic for sidebar highlights
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["ration-card", "member-list", "monthly-quota"];
      const current = sections.find(id => {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          return rect.top >= 0 && rect.top <= 400;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 100;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
  };

  const navigate = useNavigate();
  const setLogOut = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  const fetchUserdata = () => {

    GetUserLogged().then(res => {
      setuserData(res.data.user);
      
      setcard(res.data.card);
      
      
      setWalletAmount(res.data.card?.amount || 0);
    }).catch(err => console.error("User fetch error:", err));

   
    GetUserQuota().then(res => {
      setMonthlyQuota(res.data.quota);
    }).catch(err => console.error("Quota fetch error:", err));
  };

  useEffect(() => {
    fetchUserdata();
  }, []);


  const completionPercentage = monthlyQuota.length > 0 
    ? Math.round((monthlyQuota.filter(i => i.status === 'Collected').length / monthlyQuota.length) * 100)
    : 0;

  if (!userData) return null; 

  return (
    <div className="min-h-screen bg-slate-50/50 pb-24 font-sans text-slate-700">
      <header className="sticky top-0 z-[100] bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 md:px-12 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center ">
             <img src="/images/ration-logo.png" alt="" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">Smart<span className="text-orange-500">Ration</span></h1>
          </div>

          <div className="flex items-center gap-4 md:gap-6">

            {card && (
               <div className="flex items-center gap-2 md:gap-3 bg-slate-100/50 p-1.5 pl-3 md:pl-4 rounded-2xl border border-slate-200/50">
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase font-semibold text-slate-400 leading-none">Wallet</span>
                <span className="text-sm font-semibold text-slate-700">₹{walletAmount.toLocaleString()}</span>
              </div>
              <button onClick={() => setShowPaymentModal(true)} className="cursor-pointer w-8 h-8 bg-orange-500 text-white rounded-xl flex items-center justify-center hover:bg-orange-600 transition-all shadow-md">
                <Plus size={18} />
              </button>
            </div>
            )}
           
            <div className="flex items-center pl-4 border-l border-slate-200">
              <button onClick={setLogOut} className="flex items-center gap-2 px-3 md:px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-colors">
                <LogOut size={14} /> <span className="hidden sm:inline">LOGOUT</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 mt-10 flex gap-10">
        <aside className="hidden lg:block w-64 sticky top-28 h-fit space-y-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-4 mb-4">Navigation</p>
          {[
            ...(card ? [{ id: "ration-card", label: "Ration Card", icon: <CardIcon size={18} /> }] : []),
            ...(card ? [{ id: "member-list", label: "Family Members", icon: <Users size={18} /> }] : []),
            { id: "monthly-quota", label: "Monthly Quota", icon: <ListChecks size={18} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl transition-all font-semibold text-sm ${
                activeSection === item.id 
                ? "bg-orange-500 text-white shadow-xl shadow-orange-100 translate-x-2" 
                : "text-slate-400 hover:bg-white hover:text-slate-600"
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </aside>

        <main className="flex-1 space-y-10 px-2 md:px-10">
          <div className="px-2">
            <h2 className="text-3xl font-bold text-slate-900">
              Welcome, <span className="text-orange-500">{userData.first_name}</span>
            </h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">Manage your digital ration services and family details.</p>
          </div>

          {card && (
            <section id="ration-card" className="scroll-mt-32">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4 ml-2">Digital Identification</p>
              <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 text-white shadow-2xl">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-12">
                    <div>
                      <h2 className="text-2xl font-semibold tracking-tight uppercase">{card.category?.name} RATION CARD</h2>
                      <p className="text-slate-400 text-xs font-medium"> Department of Food & Supplies</p>
                    </div>
                    <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
                      <Smartphone size={24} className="text-orange-400" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-semibold">Card Holder</p>
                        <p className="text-lg font-semibold">{card?.owner?.first_name}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-semibold">Ration Card Number</p>
                        <p className="text-lg font-mono tracking-wider">RC-{card.id}</p>
                      </div>
                    </div>
                    <div className="flex flex-col justify-end md:items-end gap-4 text-left md:text-right">
                      <div className="flex items-center gap-2 md:justify-end">
                        <MapPin size={14} className="text-orange-400" />
                        <span className="text-sm text-slate-300 font-medium">{userData.address}</span>
                      </div>
       
                       <div className="flex gap-4 md:justify-end">
                      <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                        <p className="text-[9px] text-slate-400 uppercase font-semibold">Members</p>
                        <p className="text-sm text-center font-semibold">{card.members?.length || 0}</p>
                      </div>
                      <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                        <p className="text-[9px] text-slate-400 uppercase font-semibold">RFID Tag</p>
                        <p className="text-sm font-semibold">{card.rfid}</p>
                      </div>
                    </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {card && card.members && (
            <section id="member-list" className="scroll-mt-32">
              <h3 className="text-lg font-semibold text-slate-900 mb-5 px-2">Family Members</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {card.members.map((member, i) => (
                  <div key={i} className="bg-white p-5 rounded-2xl border border-slate-100 flex items-center gap-4 hover:border-orange-200 hover:shadow-sm transition-all group">
                    <div className="w-10 h-10 bg-slate-50 group-hover:bg-orange-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-orange-500 font-bold transition-colors">
                      0{i + 1}
                    </div>
                    <h4 className="font-semibold text-slate-700">{member.user.first_name}</h4>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section id="monthly-quota" className="scroll-mt-32">
            <div className="flex justify-between items-end mb-4 px-2">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Current Month Quota</h3>
                <p className="text-xs text-slate-400 font-medium">October 2026 Distribution</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-3 py-1 rounded-full border border-blue-100">
                  {completionPercentage}% Completed
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {monthlyQuota.map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-[1.5rem] border border-slate-100 flex items-center justify-between hover:shadow-md hover:border-orange-100 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${item.status === 'Collected' ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-400'}`}>
                      <Package size={22} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800">{item.name}</h4>
                      <p className="text-xs text-slate-400 font-medium tracking-wide">Standard Quota: {item.qty}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="hidden sm:block text-right">
                      <p className="text-[10px] text-slate-300 uppercase font-semibold">Status</p>
                      <div className="flex items-center gap-1.5">
                        {item.status === 'Collected' ? (
                          <><CheckCircle2 size={14} className="text-emerald-500" /><span className="text-xs font-semibold text-emerald-600">Collected</span></>
                        ) : (
                          <><Clock size={14} className="text-orange-400" /><span className="text-xs font-semibold text-orange-500">{item.status}</span></>
                        )}
                      </div>
                    </div>
                    <div className="text-right min-w-[60px]">
                      <p className="text-[10px] text-slate-300 uppercase font-semibold">Date</p>
                      <p className="text-xs font-semibold text-slate-600">{item.date}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

       {showPaymentModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-slate-900">Add Wallet Credits</h2>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 text-slate-400 hover:text-slate-900"><X /></button>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Top-up Amount</label>
                <div className="relative mt-2">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-semibold">₹</span>
                  <input 
                  required
                    type="number" 
                    value={topUpValue}
                    onChange={(e) => setTopUpValue(e.target.value)}
                    placeholder="Enter amount" 
                    className="w-full pl-10 pr-5 py-4 rounded-2xl bg-slate-50 border-none font-semibold text-lg outline-none focus:ring-2 ring-orange-500/20" 
                  />
                </div>
              </div>

              <div className="space-y-3">
                 <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Payment Method</label>
                 <div className="p-4 rounded-2xl bg-orange-50 border-2 border-orange-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CreditCard className="text-orange-500" size={20} />
                      <span className="text-sm font-semibold text-slate-700">Credit / Debit Card</span>
                    </div>
                    <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                 </div>
              </div>

              <div className="pt-2">
                {/* <button 
                  onClick={handlePayment}
                  className="w-full py-4 bg-orange-500 text-white rounded-2xl font-semibold text-sm uppercase tracking-widest shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-[0.98]"
                >
                  Confirm Payment
                </button> */}
                <button 
  onClick={handlePayment}
  disabled={loading  || !topUpValue}
  className="w-full py-4 bg-orange-500 text-white rounded-2xl font-semibold text-sm uppercase tracking-widest shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all active:scale-[0.98] flex items-center justify-center min-h-[56px] disabled:bg-orange-400 disabled:cursor-not-allowed"
>
  {loading ? (
    <div className="flex gap-1 items-center"><p className=" lowercase">Proceeding Payment</p>
     <Loader className=" animate-spin [animation-duration:2s]"/>
    </div>
  ) : (
    "Confirm Payment"
  )}
</button>
                <p className="text-[10px] text-center text-slate-400 mt-4 px-6 leading-relaxed">
                  Your payment is secured
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;