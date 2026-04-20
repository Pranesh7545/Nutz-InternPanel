"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Calendar, Plus, Trash2, Loader2, X, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Holiday {
  id: number;
  date: string;
  reason: string;
}

export function HolidayManager() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    reason: ""
  });

  useEffect(() => {
    fetchHolidays();
  }, []);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  const fetchHolidays = async () => {
    try {
      const res = await fetch("/api/admin/holidays");
      const data = await res.json();
      if (data.holidays) setHolidays(data.holidays);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const remainingHolidays = holidays.filter(h => {
    const hDate = new Date(h.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return hDate >= today;
  });

  const totalPages = Math.ceil(remainingHolidays.length / itemsPerPage);
  const paginatedHolidays = remainingHolidays.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/holidays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ date: format(new Date(), "yyyy-MM-dd"), reason: "" });
        fetchHolidays();
        setCurrentPage(1); // Reset to first page on new holiday
      } else {
        const d = await res.json();
        alert(d.error || "Failed to add holiday");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteHoliday = async (id: number) => {
    if (!confirm("Are you sure you want to remove this holiday?")) return;
    try {
      const res = await fetch(`/api/admin/holidays/${id}`, { method: "DELETE" });
      if (res.ok) {
        setHolidays(prev => prev.filter(h => h.id !== id));
        // Refresh the whole page to update the dashboard charts
        window.location.reload();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to delete holiday");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong while deleting");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-xl p-8 flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Company Holidays</h3>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Manage official non-working days</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar min-h-[150px]">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 opacity-50">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mb-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest">Fetching Holidays...</p>
          </div>
        ) : holidays.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center opacity-40">
            <Calendar className="w-12 h-12 mb-3" strokeWidth={1} />
            <p className="text-xs font-bold uppercase tracking-widest">No holidays scheduled</p>
          </div>
        ) : (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {paginatedHolidays.map((holiday) => (
              <div key={holiday.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                    <span className="text-xs font-black">{format(new Date(holiday.date), "dd")}</span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{holiday.reason}</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{format(new Date(holiday.date), "MMMM yyyy")}</p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteHoliday(holiday.id)}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all opacity-40 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-auto pt-6 border-t border-slate-100 dark:border-white/5">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-indigo-600 transition-all shadow-sm"
          >
            <ChevronLeft size={16} />
          </button>
          
          <div className="flex items-center gap-1.5 mx-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  "w-8 h-8 rounded-xl text-[10px] font-black transition-all",
                  currentPage === page 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-110" 
                    : "bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-600 border border-slate-200 dark:border-slate-800"
                )}
              >
                {page}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-indigo-600 transition-all shadow-sm"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}



      {/* Add Holiday Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 pb-0 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600">
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Mark Holiday</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Schedule a non-working day</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Holiday Date</label>
                <input 
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Reason / Name</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Independence Day"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all hover:bg-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-indigo-500/30 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : "Mark Holiday"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
