"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { 
  MessageSquare, 
  Send, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  User,
  History,
  FileText,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Admin {
  id: number;
  name: string;
  role: string;
}

interface SupportRequest {
  id: number;
  subject: string;
  message: string;
  status: string;
  adminResponse?: string | null;
  createdAt: string;
  admin: {
    name: string;
    role: string;
  };
}

export default function SupportPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [activeTab, setActiveTab] = useState<"support" | "leave">("support");
  const [success, setSuccess] = useState(false);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [leafLoading, setLeafLoading] = useState(false);
  
  // Support Form state
  const [selectedAdminId, setSelectedAdminId] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  
  // Leave Form state
  const [leaveStartDate, setLeaveStartDate] = useState("");
  const [leaveEndDate, setLeaveEndDate] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  
  // Pagination state
  const [supportPage, setSupportPage] = useState(1);
  const [leavePage, setLeavePage] = useState(1);
  const pageSize = 2;

  useEffect(() => {
    async function fetchData() {
      try {
        const [adminRes, reqRes] = await Promise.all([
          fetch("/api/admin/list"),
          fetch("/api/intern/request")
        ]);
        
        if (adminRes.ok) setAdmins(await adminRes.json());
        if (reqRes.ok) setRequests(await reqRes.json());
        
        const leafRes = await fetch("/api/intern/leave");
        if (leafRes.ok) setLeaves(await leafRes.json());
      } catch (err) {
        console.error("Failed to fetch support data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdminId || !subject || !message) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/intern/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminId: selectedAdminId, subject, message }),
      });

      if (res.ok) {
        const data = await res.json();
        setRequests([data.request, ...requests]);
        setSuccess(true);
        setSubject("");
        setMessage("");
        setSelectedAdminId("");
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      console.error("Submission failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveStartDate || !leaveEndDate || !leaveReason) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/intern/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate: leaveStartDate, endDate: leaveEndDate, reason: leaveReason }),
      });

      if (res.ok) {
        const data = await res.json();
        setLeaves([data.leaveRequest, ...leaves]);
        setSuccess(true);
        setLeaveStartDate("");
        setLeaveEndDate("");
        setLeaveReason("");
        setTimeout(() => setSuccess(false), 5000);
      }
    } catch (err) {
      console.error("Leave submission failed", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col bg-mesh">
      <Header />
      
      <main className="flex-1 p-8 max-w-5xl mx-auto w-full space-y-10 animate-slide-up">
        <header className="space-y-4 border-b border-slate-200/60 dark:border-slate-800/60 pb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-bold uppercase tracking-[0.2em] mb-2 shadow-sm">
                <MessageSquare className="w-3 h-3" />
                Support Center
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {activeTab === "support" ? "Raise a " : "Request "} 
                <span className="text-indigo-600">{activeTab === "support" ? "Request" : "Leave"}</span>
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                {activeTab === "support" ? "Communicate directly with administrative personnel." : "Apply for pre-approved leave or emergency time off."}
              </p>
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit h-fit">
              <button 
                onClick={() => setActiveTab("support")}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === "support" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                Support Hub
              </button>
              <button 
                onClick={() => setActiveTab("leave")}
                className={cn(
                  "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeTab === "leave" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                )}
              >
                Leave Request
              </button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
          
          {/* Request Form */}
          <section className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
              {activeTab === "support" ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* ... existing form fields ... */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                      Select Recipient
                    </label>
                    <div className="relative">
                      <select
                        value={selectedAdminId}
                        onChange={(e) => setSelectedAdminId(e.target.value)}
                        className="w-full pl-4 pr-10 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-bold transition-all outline-none appearance-none cursor-pointer text-slate-900 dark:text-slate-100"
                        required
                      >
                        <option value="">Choose an Administrator</option>
                        {admins.map(admin => (
                          <option key={admin.id} value={admin.id}>
                            {admin.name} ({admin.role})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                      Subject Line
                    </label>
                    <input
                      type="text"
                      placeholder="Briefly describe your request..."
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-bold transition-all outline-none text-slate-900 dark:text-slate-100"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                      Detailed Message
                    </label>
                    <textarea
                      placeholder="Provide full context for your communication..."
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-medium transition-all outline-none text-slate-900 dark:text-slate-100 resize-none"
                      required
                    />
                  </div>

                  {success && (
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Your request has been successfully transmitted to the administrator.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !selectedAdminId || !subject || !message}
                    className="w-full py-4 bg-slate-900 dark:bg-indigo-600 text-white rounded-2xl text-sm font-bold hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <Clock className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Request
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLeaveSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={leaveStartDate}
                        onChange={(e) => setLeaveStartDate(e.target.value)}
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-bold transition-all outline-none text-slate-900 dark:text-slate-100"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                        End Date
                      </label>
                      <input
                        type="date"
                        value={leaveEndDate}
                        onChange={(e) => setLeaveEndDate(e.target.value)}
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-bold transition-all outline-none text-slate-900 dark:text-slate-100"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">
                      Reason for Leave
                    </label>
                    <textarea
                      placeholder="Give a valid reason for your leave request..."
                      rows={5}
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/30 focus:bg-white dark:focus:bg-slate-800 rounded-2xl text-sm font-medium transition-all outline-none text-slate-900 dark:text-slate-100 resize-none"
                      required
                    />
                  </div>

                  {success && (
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/50 rounded-2xl flex items-center gap-3 text-emerald-700 dark:text-emerald-400 text-xs font-bold animate-in fade-in slide-in-from-top-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Leave request submitted successfully for approval.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !leaveStartDate || !leaveEndDate || !leaveReason}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-sm font-bold hover:shadow-lg hover:shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <Clock className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        Apply for Leave
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </section>

          {/* Request History */}
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 flex items-center gap-2">
                <History className="w-4 h-4" />
                {activeTab === "support" ? "Request History" : "Leave History"}
              </h2>
            </div>
            
            <div className="space-y-4 h-[600px] overflow-y-auto pr-2 scrollbar-hide">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-32 bg-slate-100 dark:bg-slate-900 rounded-3xl animate-pulse" />
                ))
              ) : activeTab === "support" ? (
                requests.length === 0 ? (
                  <div className="text-center py-20 px-8 bg-white dark:bg-slate-900/50 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800">
                    <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4" />
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No previous requests found</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      {requests.slice((supportPage - 1) * pageSize, supportPage * pageSize).map((req) => (
                        <div 
                          key={req.id} 
                          className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm group hover:ring-2 hover:ring-indigo-500/10 transition-all"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="space-y-1">
                              <span className={cn(
                                "inline-flex font-bold uppercase tracking-widest text-xs px-2 py-0.5 rounded-full ring-1 ring-inset",
                                req.status === "pending" && "bg-amber-50 text-amber-600 ring-amber-600/20",
                                req.status === "resolved" && "bg-emerald-50 text-emerald-600 ring-emerald-600/20",
                                req.status === "ignored" && "bg-rose-50 text-rose-600 ring-rose-600/20"
                              )}>
                                {req.status}
                              </span>
                              <h4 className="text-base font-bold text-slate-900 dark:text-white truncate">{req.subject}</h4>
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{format(new Date(req.createdAt), "MMM d")}</span>
                          </div>
                          
                          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-4 line-clamp-2 leading-relaxed">
                            {req.message}
                          </p>

                          {req.adminResponse && (
                            <div className="mb-4 p-3 bg-indigo-50/50 dark:bg-indigo-900/10 border-l-2 border-indigo-500 rounded-r-xl">
                              <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3" />
                                Official Response
                              </p>
                              <p className="text-sm text-slate-700 dark:text-slate-300 font-bold italic leading-relaxed">
                                "{req.adminResponse}"
                              </p>
                            </div>
                          )}
                          
                          <div className="flex items-center gap-2 pt-4 border-t border-slate-50 dark:border-slate-800">
                            <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 text-xs font-bold">
                              {req.admin?.name?.charAt(0) || "A"}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-900 dark:text-white leading-none mb-1 uppercase tracking-tight">{req.admin?.name || "Admin"}</span>
                              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{req.admin?.role || "Recipient"}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {requests.length > pageSize && (
                      <div className="flex items-center justify-center gap-2 pt-6">
                        <button
                          disabled={supportPage === 1}
                          onClick={() => setSupportPage(p => Math.max(1, p - 1))}
                          className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 disabled:opacity-30 transition-all hover:text-indigo-600 shadow-sm"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        
                        {Array.from({ length: Math.ceil(requests.length / pageSize) }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setSupportPage(page)}
                            className={cn(
                              "w-10 h-10 rounded-xl text-xs font-black transition-all",
                              supportPage === page
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-110"
                                : "bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-600 border border-slate-200 dark:border-slate-800"
                            )}
                          >
                            {page}
                          </button>
                        ))}

                        <button
                          disabled={supportPage >= Math.ceil(requests.length / pageSize)}
                          onClick={() => setSupportPage(p => p + 1)}
                          className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 disabled:opacity-30 transition-all hover:text-indigo-600 shadow-sm"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                )
              ) : leaves.length === 0 ? (
                <div className="text-center py-20 px-8 bg-white dark:bg-slate-900/50 rounded-[2rem] border border-dashed border-slate-200 dark:border-slate-800">
                  <Calendar className="w-10 h-10 text-slate-200 mx-auto mb-4" />
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No leave history found</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {leaves.slice((leavePage - 1) * pageSize, leavePage * pageSize).map((leaf) => (
                      <div 
                        key={leaf.id} 
                        className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm group hover:ring-2 hover:ring-indigo-500/10 transition-all"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="space-y-1">
                            <span className={cn(
                              "inline-flex font-bold uppercase tracking-widest text-xs px-2 py-0.5 rounded-full ring-1 ring-inset",
                              leaf.status === "pending" && "bg-amber-50 text-amber-600 ring-amber-600/20",
                              leaf.status === "approved" && "bg-emerald-50 text-emerald-600 ring-emerald-600/20",
                              leaf.status === "rejected" && "bg-rose-50 text-rose-600 ring-rose-600/20"
                            )}>
                              {leaf.status}
                            </span>
                            <h4 className="text-base font-bold text-slate-900 dark:text-white">Leave Request</h4>
                          </div>
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{format(new Date(leaf.createdAt), "MMM d")}</span>
                        </div>
                        
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 mb-4">
                           <div className="flex items-center justify-between">
                              <div className="text-center flex-1">
                                 <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">From</p>
                                 <p className="text-xs font-bold text-slate-900 dark:text-white">{format(new Date(leaf.startDate), "MMM d")}</p>
                              </div>
                              <div className="w-px h-6 bg-slate-200 dark:bg-slate-700"></div>
                              <div className="text-center flex-1">
                                 <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">To</p>
                                 <p className="text-xs font-bold text-slate-900 dark:text-white">{format(new Date(leaf.endDate), "MMM d")}</p>
                              </div>
                           </div>
                        </div>

                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed italic">
                          "{leaf.reason}"
                        </p>
                      </div>
                    ))}
                  </div>

                  {leaves.length > pageSize && (
                    <div className="flex items-center justify-center gap-2 pt-6">
                      <button
                        disabled={leavePage === 1}
                        onClick={() => setLeavePage(p => Math.max(1, p - 1))}
                        className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 disabled:opacity-30 transition-all hover:text-indigo-600 shadow-sm"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      
                      {Array.from({ length: Math.ceil(leaves.length / pageSize) }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => setLeavePage(page)}
                          className={cn(
                            "w-10 h-10 rounded-xl text-xs font-black transition-all",
                            leavePage === page
                              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 scale-110"
                              : "bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-600 border border-slate-200 dark:border-slate-800"
                          )}
                        >
                          {page}
                        </button>
                      ))}

                      <button
                        disabled={leavePage >= Math.ceil(leaves.length / pageSize)}
                        onClick={() => setLeavePage(p => p + 1)}
                        className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 disabled:opacity-30 transition-all hover:text-indigo-600 shadow-sm"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
