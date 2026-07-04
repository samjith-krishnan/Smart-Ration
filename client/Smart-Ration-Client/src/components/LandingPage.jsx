import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowRight, Zap, Fingerprint, Sun, Moon, Package, Database, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';


function LandingPage() {
  const visualCard = {
    name: "ADITYA VERMA",
    cardId: "RC-2026-8801",
    category: "BPL",
  };

  const [darkMode, setDarkMode] = useState(true);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const navigate = useNavigate()
   

  // Handle Scroll for Header logic
  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseMove = (e) => {
    setIsHovering(true);
    const card = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - card.left;
    const y = e.clientY - card.top;
    const centerX = card.width / 2;
    const centerY = card.height / 2;

    const rotateX = (centerY - y) / 12;
    const rotateY = (x - centerX) / 20;

    const glareX = (x / card.width) * 100;
    const glareY = (y / card.height) * 100;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({ x: glareX, y: glareY, opacity: darkMode ? 0.4 : 0.8 });
  };

  const resetRotation = () => {
    setIsHovering(false);
    setRotate({ x: 0, y: 0 });
    setGlare(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans overflow-x-hidden ${darkMode ? 'bg-[#1d2025] text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* --- CONDITIONAL HEADER (Transparent -> Solid) --- */}
      <nav className={`left-0 right-0 z-50 transition-all duration-500 ${
        isSticky 
          ? `fixed top-0 shadow-xl py-4 ${darkMode ? 'bg-[#1d2025]' : 'bg-white '}` 
          : 'absolute top-0 py-8 border-b-0 bg-transparent'
      }`}>
        <div className="max-w-[1500px] mx-auto px-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="w-10 h-10  rounded-xl flex items-center justify-center ">
              {/* <Zap size={22} className="text-white fill-white" /> */}
              <img
                src="/images/ration-logo.png"
                class="img-fluid  rounded-top"
                alt=""
              />
              
            </div>
            <span className={`text-xl font-black tracking-tighter uppercase ${darkMode ? 'text-white' : 'text-slate-900'}`}>
              Smart<span className="text-orange-500">Ration</span>
            </span>
          </div>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-3 rounded-full border transition-all duration-300 ${
              darkMode ? 'border-white/10 bg-white/5 hover:bg-white/10' : 'border-black/10 bg-black/5 hover:bg-black/10'
            }`}
          >
            {darkMode ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-blue-600" />}
          </button>
        </div>
      </nav>

      {/* Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-[20%] left-[10%] w-72 h-72 rounded-full blur-[120px] animate-pulse transition-opacity duration-1000 ${darkMode ? 'bg-orange-600/20' : 'bg-orange-400/10'}`} />
        <div className={`absolute bottom-[10%] right-[5%] w-96 h-96 rounded-full blur-[150px] transition-opacity duration-1000 ${darkMode ? 'bg-blue-600/10' : 'bg-blue-400/5'}`} />
      </div>

      {/* --- HERO SECTION (PRESERVED) --- */}
      <header className="relative z-10 max-w-[1500px] mx-auto px-6 md:px-12 pt-20 pb-24 flex flex-col xl:flex-row items-center gap-16">
        <div className="xl:w-[45%] space-y-10 text-center xl:text-left mt-15">
          <h1 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter">
            Seamless <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-yellow-500">
              Distribution.
            </span>
          </h1>
          <p className={`text-lg md:text-xl font-medium max-w-lg mx-auto xl:mx-0 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            A razor-thin digital identity for every citizen. Secure, encrypted, and effortlessly Kerala.
          </p>
          
          <button onClick={()=>navigate("/login")} className={`group px-10 py-5 cursor-pointer rounded-full font-bold transition-all flex items-center gap-3 text-lg mx-auto xl:mx-0 shadow-xl ${darkMode ? 'bg-white text-black hover:bg-orange-500 hover:text-white' : 'bg-black text-white hover:bg-orange-600'}`}>
            Enter Portal <ArrowRight size={22} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* --- ADAPTIVE 3D SMART CARD (PRESERVED) --- */}
        <div className="hidden md:flex flex-1 w-full  justify-center items-center perspective-[2500px] h-[500px]">
          <div 
            className="relative w-full max-w-[430px] aspect-[1.58/1] transition-transform duration-200 ease-out cursor-pointer group"
            onMouseMove={handleMouseMove}
            onMouseLeave={resetRotation}
            style={{
              transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) scale3d(1.05, 1.05, 1.05)`,
              transformStyle: 'preserve-3d'
            }}
          >
            <div 
              className={`absolute inset-4 rounded-[1.5rem] blur-[40px] pointer-events-none transition-opacity duration-500
                ${isHovering ? 'opacity-100' : 'opacity-0'}
                ${darkMode ? 'bg-white/20' : 'bg-slate-400/40'}`}
              style={{
                transform: `translateZ(-60px) translateX(${-rotate.y * 1.5}px) translateY(${-rotate.x * 1.5}px)`,
              }}
            />
            <div className="absolute inset-0 rounded-[1.5rem] bg-white/10 translate-z-[-2px] border border-white/5" />
            <div className={`absolute inset-0 rounded-[1.5rem] p-8 transition-colors duration-700 border overflow-hidden backface-hidden shadow-2xl ${
              darkMode ? 'bg-[#1b1b1b] border-white/20 text-white' : 'bg-[#E2E8F0] border-black/5 text-slate-900'
            }`}>
              <div 
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{
                  background: darkMode 
                    ? `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.2) 0%, transparent 60%)`
                    : `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.8) 0%, transparent 60%)`,
                  opacity: glare.opacity
                }}
              />

              <div className="relative h-full flex flex-col justify-between">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className={`text-xs font-black tracking-[0.3em] opacity-80 ${darkMode ? 'text-white' : 'text-slate-900'}`}>SMART RATION</h2>
                    <p className="text-orange-500 text-[9px] font-bold tracking-widest uppercase">Kerala State</p>
                  </div>
                  {/* <div className="px-3 py-1 bg-orange-500/20 border border-orange-500/40 rounded-md">
                    <p className="text-orange-500 font-black text-sm uppercase">{visualCard.category}</p>
                  </div> */}
                </div>

                <div className="absolute right-0 top-1/2 -translate-y-1/2">
                   <div className="relative w-14 h-11 bg-gradient-to-br from-zinc-400 via-zinc-100 to-zinc-500 rounded-md border border-white/20 opacity-90 shadow-inner overflow-hidden">
                      <div className="absolute top-0 left-1/2 w-[1px] h-full bg-black/20" />
                      <div className="absolute top-1/2 left-0 w-full h-[1px] bg-black/20" />
                      <div className="absolute top-1/4 left-0 w-full h-[1px] bg-black/10" />
                      <div className="absolute top-3/4 left-0 w-full h-[1px] bg-black/10" />
                      <div className="absolute top-0 left-1/4 w-[1px] h-full bg-black/10" />
                      <div className="absolute top-0 left-3/4 w-[1px] h-full bg-black/10" />
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-6 bg-zinc-300/50 rounded-sm border border-black/10" />
                   </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg border flex items-center justify-center transition-colors ${
                      darkMode ? 'bg-gradient-to-br from-white/10 to-white/5 border-white/10' : 'bg-black/5 border-black/10'
                    }`}>
                      <Fingerprint className="text-orange-500/60" size={24} />
                    </div>
                    <div>
                      <p className="text-[8px] text-zinc-500 uppercase font-bold tracking-tighter">Authorized Holder</p>
                      <p className={`font-bold text-lg leading-none ${darkMode ? 'text-white' : 'text-slate-900'}`}>{visualCard.name}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[8px] text-zinc-500 uppercase font-bold">Digital ID</p>
                    <p className={`font-mono text-xs tracking-widest ${darkMode ? 'text-zinc-300' : 'text-slate-600'}`}>{visualCard.cardId}</p>
                  </div>
                </div>

                <div className={`flex justify-between items-center border-t pt-4 transition-colors ${
                  darkMode ? 'border-white/5' : 'border-black/5'
                }`}>
                  <div className="flex gap-1.5 items-center">
                    <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest">Active System</span>
                  </div>
                  <ShieldCheck size={14} className={darkMode ? 'text-zinc-600' : 'text-slate-400'} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* --- NEW SECTION: SECURELY INTEGRATED --- */}
      {/* <section className="relative z-10 max-w-[1500px] mx-auto px-6 md:px-12 py-24 flex flex-col xl:flex-row items-center justify-between gap-12">
        <div className="xl:w-[50%] space-y-8">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter">Securely <br /> Integrated.</h2>
          <p className="text-slate-400 text-lg max-w-lg leading-relaxed">
            Our system ensures that your ration card is not just a piece of plastic, but a digital powerhouse. 
            Automated terminals verify your identity and manage allocations without human intervention.
          </p>
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <Database className="text-orange-500 mb-3" size={24} />
                <h4 className="font-bold text-white uppercase text-xs tracking-widest">Encrypted Ledger</h4>
            </div>
            <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <Activity className="text-orange-500 mb-3" size={24} />
                <h4 className="font-bold text-white uppercase text-xs tracking-widest">Real-time Sync</h4>
            </div>
          </div>
        </div>
        

        <div className="hidden xl:block w-[40%] h-[300px] rounded-[3rem] border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-transparent relative overflow-hidden">
             <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <Zap size={200} className="text-orange-500 rotate-12" />
             </div>
        </div>
      </section> */}

      {/* --- WORKFLOW: SCAN - DEDUCT - DISPENSE --- */}
      {/* <section className="relative z-10 max-w-[1500px] mx-auto px-6 md:px-12 py-32">
        <div className="mb-20 text-center xl:text-left space-y-4">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter">
            Smart <span className="text-orange-500">Auto-Flow.</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto xl:mx-0 font-medium">
            Three simple steps between your Smart ID and your household essentials.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
          <div className="hidden md:block absolute top-24 left-0 w-full h-[1px] bg-gradient-to-r from-orange-500/0 via-orange-500/40 to-orange-500/0 -z-10" />

          {[
            {
              step: "01",
              icon: <Fingerprint className="text-orange-500" size={32} />,
              title: "NFC/ID Scan",
              desc: "Simply tap or scan your Smart Ration Card at the terminal. The secure system instantly identifies your household profile.",
              glow: "shadow-[0_0_50px_rgba(249,115,22,0.15)]"
            },
            {
              step: "02",
              icon: <Zap className="text-orange-500" size={32} />,
              title: "Digital Deduction",
              desc: "Choose your products. The value is automatically deducted from your digital quota. No manual errors, no fraud.",
              glow: "shadow-[0_0_50px_rgba(59,130,246,0.15)]"
            },
            {
              step: "03",
              icon: <Package className="text-orange-500" size={32} />,
              title: "Auto-Dispense",
              desc: "The automated machine releases the exact quantity. A receipt is instantly updated on your portal profile.",
              glow: "shadow-[0_0_50px_rgba(34,197,94,0.15)]"
            }
          ].map((item, i) => (
            <div key={i} className={`relative p-10 rounded-[2.5rem] border border-white/10 bg-[#0A0C10] ${item.glow} hover:border-orange-500/50 transition-all duration-500 group`}>
              <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_20px_rgba(249,115,22,0.4)]">
                <span className="text-black font-black text-xl">{item.step}</span>
              </div>
              <h3 className="text-2xl font-bold mb-4 tracking-tight">{item.title}</h3>
              <p className="text-slate-500 leading-relaxed text-sm">{item.desc}</p>
              <div className="absolute top-8 right-8 w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            </div>
          ))}
        </div>
      </section> */}

      {/* --- FOOTER SECTION --- */}
      <footer className="relative pt-32 pb-10 px-6 md:px-12 max-w-[1500px] mx-auto overflow-hidden bg-[#111]">
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-orange-500/5 rounded-full blur-[120px] -z-10" />
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 pb-20 border-b border-white/5">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center">
                <img src="/images/ration-logo.png" alt="" />
              </div>
              <span className="text-xl font-black tracking-tighter uppercase">SmartRation</span>
            </div>
            <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
              Advancing the Kerala Public Distribution System with cutting-edge digital integration and automated transparency.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12 md:gap-24">
            <div className="space-y-4">
              <p className="text-xs font-black uppercase tracking-widest text-orange-500">System</p>
              <ul className="space-y-2 text-sm text-slate-400 font-medium">
                <li className="hover:text-white cursor-pointer transition-colors">Card Verification</li>
                <li className="hover:text-white cursor-pointer transition-colors">Deduction Logic</li>
                <li className="hover:text-white cursor-pointer transition-colors">ARD Terminal</li>
              </ul>
            </div>
            <div className="space-y-4">
              <p className="text-xs font-black uppercase tracking-widest text-orange-500">Legal</p>
              <ul className="space-y-2 text-sm text-slate-400 font-medium">
                <li className="hover:text-white cursor-pointer transition-colors">Privacy Policy</li>
                <li className="hover:text-white cursor-pointer transition-colors">Terms of Use</li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row justify-center items-center pt-10 gap-4">
          <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.3em]">© 2026 SMART RATION KERALA • DIGITAL SOVEREIGNTY</p>
          <div className="flex gap-4">
            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:border-orange-500 hover:text-orange-500 cursor-pointer transition-all">
              <ShieldCheck size={16} />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;