"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { 
  Search, 
  Filter, 
  Download, 
  Calendar,
  User,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  ChevronDown,
  ArrowUpDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface AttendanceLog {
  id: string;
  internId: number;
  internName: string;
  internCode: string;
  domain: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  tasks: string | null;
  status: string;
}

interface ActiveIntern {
  id: number;
  name: string;
  internCode: string;
  domain: string;
}

export default function AdminAttendanceLogs() {
  const [logs, setLogs] = useState<AttendanceLog[]>([]);
  const [totalInterns, setTotalInterns] = useState<ActiveIntern[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDomain, setFilterDomain] = useState("All Domains");
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));

  useEffect(() => {
    async function fetchLogs() {
      try {
        const res = await fetch("/api/admin/attendance");
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs || []);
          setTotalInterns(data.totalActiveInterns || []);
          setLeaves(data.leaves || []);
        }
      } catch (err) {
        console.error("Failed to fetch logs", err);
      } finally {
        setLoading(false);
      }
    }
    fetchLogs();
  }, []);

  const getSummary = () => {
    const dayLogs = logs.filter(l => l.date === selectedDate);
    const presentCount = dayLogs.length;
    const overlateCount = dayLogs.filter(l => l.status === "Overlate").length;
    
    // Check approved leaves for selected date
    const onLeaveCount = leaves.filter(l => {
        const start = new Date(l.startDate);
        const end = new Date(l.endDate);
        const current = new Date(selectedDate);
        return current >= start && current <= end;
    }).length;

    const absentCount = Math.max(0, totalInterns.length - presentCount - onLeaveCount);

    return { presentCount, overlateCount, absentCount, onLeaveCount, total: totalInterns.length };
  };

  const summary = getSummary();

  const combinedItems = [
    ...logs.filter(l => !selectedDate || l.date === selectedDate),
    ...leaves.filter(l => {
        const start = new Date(l.startDate);
        const end = new Date(l.endDate);
        const current = new Date(selectedDate);
        return current >= start && current <= end;
    }).map(l => ({
        id: `leave-${l.id}`,
        internId: l.intern.id,
        internName: l.intern.name,
        internCode: l.intern.internCode,
        domain: l.intern.domain,
        date: selectedDate,
        checkIn: null,
        checkOut: null,
        tasks: `On Leave: ${l.reason}`,
        status: "On Leave"
    }))
  ].filter(item => {
    const matchesSearch = 
      item.internName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.internCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDomain = filterDomain === "All Domains" || item.domain === filterDomain;
    const matchesStatus = filterStatus === "All Status" || (item.status && item.status.toLowerCase() === filterStatus.toLowerCase());

    return matchesSearch && matchesDomain && matchesStatus;
  });

  const domains = ["All Domains", ...Array.from(new Set(totalInterns.map(l => l.domain).filter(Boolean)))];
  const statuses = ["All Status", "Present", "Absent", "Overlate", "On Leave"];

  const formatDisplayTime = (timeStr: string | null) => {
    if (!timeStr) return "--:--";
    try {
      return format(new Date(timeStr), "hh:mm a");
    } catch {
      return "--:--";
    }
  };
  const handleExport = () => {
    if (combinedItems.length === 0) return;

    const headers = ["Intern Name", "Intern Code", "Domain", "Date", "Check In", "Check Out", "Status", "Notes"];
    const csvData = combinedItems.map(item => [
      `"${item.internName}"`,
      item.internCode,
      `"${item.domain || ""}"`,
      item.date,
      item.checkIn ? format(new Date(item.checkIn), "hh:mm a") : "--",
      item.checkOut ? format(new Date(item.checkOut), "hh:mm a") : "--",
      item.status,
      `"${(item as any).tasks || ""}"`
    ].join(","));

    const csvContent = [headers.join(","), ...csvData].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `attendance_report_${selectedDate || "all"}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col bg-mesh">
      <Header />
      
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-10 animate-slide-up">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 dark:border-slate-800/60 pb-8">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-bold uppercase tracking-[0.2em] mb-2 shadow-sm">
              <Clock className="w-3 h-3" />
              Live Status
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Attendance <span className="text-indigo-600">Logs</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium tracking-tight">Track when interns check in and out.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="group flex items-center gap-2.5 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-xl shadow-sm transition-all focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/30">
              <Calendar className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent border-none outline-none text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              />
            </div>
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-indigo-600 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" />
              Generate Report
            </button>
          </div>
        </header>

        {/* Summary Statistics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm relative overflow-hidden group">
            <User className="absolute -right-2 -bottom-2 w-24 h-24 text-slate-100 dark:text-slate-800/30 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Total Interns</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tighter">{summary.total}</h3>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Interns</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm relative overflow-hidden group">
            <CheckCircle2 className="absolute -right-2 -bottom-2 w-24 h-24 text-emerald-50 dark:text-emerald-900/10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Present</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tracking-tighter">{summary.presentCount}</h3>
              <span className="text-xs font-bold text-emerald-500/60 uppercase tracking-wider">Checked In</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm relative overflow-hidden group">
            <XCircle className="absolute -right-2 -bottom-2 w-24 h-24 text-rose-50 dark:text-rose-900/10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Absent</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-rose-600 dark:text-rose-400 tracking-tighter">{summary.absentCount}</h3>
              <span className="text-xs font-bold text-rose-500/60 uppercase tracking-wider">Not Present</span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-7 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm relative overflow-hidden group">
            <Calendar className="absolute -right-2 -bottom-2 w-24 h-24 text-amber-50 dark:text-amber-900/10 -rotate-12 group-hover:scale-110 transition-transform duration-700" />
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">On Leave</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-extrabold text-amber-600 dark:text-amber-400 tracking-tighter">{summary.onLeaveCount}</h3>
              <span className="text-xs font-bold text-amber-500/60 uppercase tracking-wider">Approved</span>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name or code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-indigo-500/30 rounded-2xl text-sm font-medium transition-all outline-none text-slate-900 dark:text-slate-100 shadow-sm"
            />
          </div>

          <div className="flex gap-4">
            <div className="relative min-w-[180px]">
              <select 
                value={filterDomain}
                onChange={(e) => setFilterDomain(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 transition-all outline-none appearance-none cursor-pointer shadow-sm"
              >
                {domains.map(d => <option key={d} value={d!}>{d}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>

            <div className="relative min-w-[180px]">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-sm font-bold text-slate-600 dark:text-slate-300 transition-all outline-none appearance-none cursor-pointer shadow-sm"
              >
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </section>

        {/* Table Content */}
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                    <div className="flex items-center gap-2">
                      Intern <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Date</th>
                  <th className="px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Time</th>
                  <th className="px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">Work Notes</th>
                  <th className="px-8 py-5 text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-8 py-8 h-20 bg-slate-50/20 dark:bg-slate-800/10"></td>
                    </tr>
                  ))
                ) : combinedItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-24 text-center">
                      <div className="max-w-xs mx-auto space-y-4">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-300">
                          <Filter className="w-8 h-8" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">No results found</h3>
                          <p className="text-xs text-slate-500 font-medium tracking-tight">Try changing your filters.</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  combinedItems.map((log) => (
                    <tr key={log.id} className="group hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-all duration-300">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold text-sm shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700/50">
                            {log.internName.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight mb-0.5 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{log.internName}</p>
                            <div className="flex items-center gap-2 font-bold uppercase tracking-widest text-xs">
                              <span className="text-slate-400">{log.internCode}</span>
                              <span className="w-0.5 h-0.5 rounded-full bg-slate-300"></span>
                              <span className="text-indigo-500/80">{log.domain || 'Unassigned'}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                            {format(new Date(log.date), "MMM d, yyyy")}
                          </span>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{format(new Date(log.date), "EEEE")}</span>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold text-emerald-500 uppercase tracking-[0.15em] mb-1">Entry</span>
                            <span className="text-xs font-bold bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-100/50 dark:border-emerald-800/30">
                              {formatDisplayTime(log.checkIn)}
                            </span>
                          </div>
                          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mt-4"></div>
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold text-rose-500 uppercase tracking-[0.15em] mb-1">Exit</span>
                            <span className="text-xs font-bold bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 px-2.5 py-1 rounded-lg border border-rose-100/50 dark:border-rose-800/30">
                              {formatDisplayTime(log.checkOut)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5 max-w-xs">
                        <div className="flex items-start gap-2.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0 animate-pulse"></div>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed tracking-tight">
                            {log.tasks || "No notes provided."}
                          </p>
                        </div>
                      </td>
                      <td className="px-8 py-5 text-center">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-widest ring-1 ring-inset",
                          log.status === "present" && "bg-emerald-50/50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 ring-emerald-600/20 animate-in fade-in duration-700",
                          log.status === "Overlate" && "bg-amber-50/50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 ring-amber-600/20 animate-in fade-in duration-700",
                          log.status === "absent" && "bg-rose-50/50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400 ring-rose-600/20",
                          log.status === "On Leave" && "bg-indigo-50/50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 ring-indigo-600/20"
                        )}>
                          {log.status === "present" && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {log.status === "Overlate" && <Clock className="w-3.5 h-3.5" />}
                          {log.status === "absent" && <XCircle className="w-3.5 h-3.5" />}
                          {log.status === "On Leave" && <Calendar className="w-3.5 h-3.5" />}
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="bg-slate-50/40 dark:bg-slate-900 px-8 py-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Showing {combinedItems.length} of {logs.length + leaves.length} results
            </p>
            <div className="flex items-center gap-2">
              <button disabled className="p-2 text-slate-300 dark:text-slate-600 cursor-not-allowed"><ChevronDown className="w-5 h-5 rotate-90" /></button>
              <span className="w-8 h-8 flex items-center justify-center bg-indigo-600 text-white rounded-lg text-xs font-bold shadow-lg shadow-indigo-500/20">1</span>
              <button disabled className="p-2 text-slate-300 dark:text-slate-600 cursor-not-allowed"><ChevronDown className="w-5 h-5 -rotate-90" /></button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
