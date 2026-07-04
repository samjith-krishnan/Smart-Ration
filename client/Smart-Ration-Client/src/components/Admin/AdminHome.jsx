import React, { useState, useMemo, useEffect } from 'react';
import { Users, Cpu, IdCard, Loader2 } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell 
} from 'recharts';
import { GetDashBoard } from '../../AllApis/api';
import { toast } from 'react-toastify';

function AdminHome() {
  const [timeFilter, setTimeFilter] = useState('7days');
  const [loading, setLoading] = useState(true);
  const [count, setcount] = useState([])
  const [data, setData] = useState({
    barDataOptions: { "7days": [], "month": [] },
    lineData: []
  });

  // Fetch data from your Django API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Replace with your actual API endpoint
        GetDashBoard().then(res=>{
        setData(res.data);
        setcount(res.data.count)
        
        })
      } catch (error) {
        toast.error("Error fetching dashboard data:");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Use the data from state
const currentBarData = data?.barDataOptions?.[timeFilter] ?? [];
const lineData = data?.lineData ?? [];

  
  const isExpanded = currentBarData.length > 5;

  const totalDistribution = useMemo(() => {
    return currentBarData.reduce((acc, item) => acc + item.value, 0);
  }, [currentBarData]);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-orange-600" />
        <p className="text-slate-500 font-medium animate-pulse">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in duration-500 bg-slate-50/50">
      <section>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">General Overview</h2>
        <p className="text-slate-500 font-medium">Monitoring ration distribution</p>
      </section>

      <div className="grid grid-cols-12 gap-6 pb-8">
        
        {/* 1. DISTRIBUTION TRENDS */}
        <div className={`${isExpanded ? 'col-span-12' : 'col-span-12 lg:col-span-6'} bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col transition-all duration-500`}>
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-2xl font-bold text-slate-800">Distribution Trends</h3>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[10px] font-bold">
              {['7days', 'month'].map((opt) => (
                <button 
                  key={opt}
                  onClick={() => setTimeFilter(opt)}
                  className={`px-3 py-1.5 rounded-lg transition-all capitalize ${timeFilter === opt ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400'}`}
                >
                  {opt === '7days' ? 'Last 7 days' : 'Last Month'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-5xl font-black tracking-tighter text-slate-900">
              {totalDistribution.toLocaleString()}
            </span>
            <span className="text-xl font-bold text-slate-300">kg</span>
          </div>

          <div className="h-72 w-full">
            {currentBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={isExpanded ? 60 : 40}>
                    {currentBarData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value > (timeFilter === '7days' ? 85 : 350) ? '#f97316' : '#cbd5e1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full flex items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl text-slate-300 font-medium">
                No distribution data for this period
              </div>
            )}
          </div>
        </div>

        {/* 2. PURCHASE GRAPH */}
        <div className={`${isExpanded ? 'col-span-12 lg:col-span-8' : 'col-span-12 lg:col-span-6'} bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col transition-all duration-500`}>
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-xl font-bold text-slate-800">Purchase Graph</h3>
            <div className="px-3 py-1.5 bg-slate-50 rounded-xl text-[10px] font-bold text-slate-400 border border-slate-100 uppercase tracking-widest">
              Last 7 days
            </div>
          </div>

          <div className="h-full w-full min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#f97316" 
                  strokeWidth={4} 
                  dot={{ r: 4, fill: '#f97316', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. METRICS CARDS */}
        <div className={`${isExpanded ? 'col-span-12 lg:col-span-4' : 'col-span-12'} grid ${isExpanded ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'} gap-6`}>
           {/* ... (Metrics cards remain the same as your code) ... */}
           <MetricCard icon={Users} color="blue" label="Total Users" value={count?.user} />
           <MetricCard icon={Cpu} color="emerald" label="Total Hardware" value={count?.hardware}  />
           <MetricCard icon={IdCard} color="orange" label="Total Ration Cards" value={count?.card}  />
        </div>
      </div>
    </div>
  );
}

// Sub-component for cleaner metrics
const MetricCard = ({ icon: Icon, color, label, value }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 group-hover:bg-blue-600",
    emerald: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600",
    orange: "bg-orange-50 text-orange-600 group-hover:bg-orange-600"
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-200 flex items-center gap-5 hover:shadow-md transition-all group cursor-default">
      <div className={`w-14 h-14 ${colors[color]} transition-colors rounded-2xl flex items-center justify-center group-hover:text-white`}>
        <Icon size={28}/>
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-black">{value}</p>
      </div>
    </div>
  );
};

export default AdminHome;