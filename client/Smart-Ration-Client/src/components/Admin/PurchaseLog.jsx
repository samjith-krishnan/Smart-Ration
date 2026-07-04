import React, { useEffect, useState } from 'react';
import { Search, FileText, Calendar, Hash, Package, Layers, CircleDollarSign, ChevronLeft, ChevronRight } from "lucide-react";
import { GetHistory } from '../../AllApis/api';

function PurchaseLog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [purchaseData, setpurchaseData] = useState([])
  const fetchHistory = () => {
    GetHistory().then(res => {
      setpurchaseData(res.data)

    }).catch(err => {

    })
  }


  const filteredData = React.useMemo(() => {
    return purchaseData.filter(item =>
      item?.id?.toString().includes(searchTerm) ||
      item?.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item?.card?.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [purchaseData, searchTerm]);
  // Pagination Logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(prev => prev - 1);
  };
  useEffect(() => {
    fetchHistory();
  }, [])
  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">

      {/* HEADER & SEARCH */}
      <div className="p-8 border-b border-slate-50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              <FileText className="text-orange-500" size={24} />
              Purchase Log
            </h2>
            <p className="text-slate-500 text-xs font-medium mt-1 uppercase tracking-widest">
              Transaction Management & History
            </p>
          </div>

          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Search ID, Card, or Product..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="w-full md:w-80 pl-11 pr-5 py-3.5 bg-slate-50 border-none rounded-2xl text-sm font-medium outline-none focus:ring-2 ring-orange-500/20 transition-all"
            />
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider"><div className="flex items-center gap-2"><Hash size={12} /> ID</div></th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider"><div className="flex items-center gap-2"><Calendar size={12} /> Date</div></th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider"><div className="flex items-center gap-2"><Package size={12} /> Ration Card</div></th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider"><div className="flex items-center gap-2"><Layers size={12} /> Product</div></th>
              <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quantity</th>
              <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right"><div className="flex items-center gap-2 justify-end"><CircleDollarSign size={12} /> Amount</div></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {currentItems.length > 0 ? (
              currentItems.map((row, idx) => (
                <tr key={idx} className="hover:bg-orange-50/30 transition-colors group">
                  <td className="px-8 py-5 text-sm font-mono font-bold text-slate-600">{row.id}</td>
                  <td className="px-6 py-5 text-sm text-slate-500 font-medium">
                    {new Date(row.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </td>
                  <td className="px-6 py-5 text-sm text-slate-500 font-semibold">{row.card}</td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg group-hover:bg-white transition-colors">
                      {row.product?.name}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-sm font-bold text-slate-700">{row.quantity} {row.unit}</td>
                  <td className="px-8 py-5 text-sm font-bold text-slate-900 text-right">{row.amount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-8 py-20 text-center">
                  <div className="flex flex-col items-center gap-2 text-slate-400">
                    <Search size={40} strokeWidth={1.5} />
                    <p className="text-sm font-medium">No results found</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* FOOTER & PAGINATION */}
      <div className="p-6 bg-white border-t border-slate-50 flex flex-col sm:flex-row justify-between items-center px-8 gap-4">
        <p className="text-[10px] font-bold text-slate-400 uppercase">
          Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length} entries
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            disabled={currentPage === 1}
            className={`p-2 rounded-xl border transition-all ${currentPage === 1
                ? "border-slate-100 text-slate-200 cursor-not-allowed"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-orange-200"
              }`}
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex items-center gap-1 mx-2">
            <span className="text-sm font-bold text-slate-900">{currentPage}</span>
            <span className="text-sm font-medium text-slate-400">/</span>
            <span className="text-sm font-medium text-slate-400">{totalPages || 1}</span>
          </div>

          <button
            onClick={handleNext}
            disabled={currentPage === totalPages || totalPages === 0}
            className={`p-2 rounded-xl border transition-all ${currentPage === totalPages || totalPages === 0
                ? "border-slate-100 text-slate-200 cursor-not-allowed"
                : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-orange-200"
              }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PurchaseLog;