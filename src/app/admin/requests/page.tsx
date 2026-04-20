"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { 
  Inbox, 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  Search, 
  ChevronDown,
  ExternalLink,
  Loader2,
  Mail,
  MoreVertical,
  Trash2,
  ChevronRight,
  Calendar
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface SupportRequest {
  id: number;
  subject: string;
  message: string;
  adminResponse?: string | null;
  status: string;
  createdAt: string;
  intern: {
    name: string;
    internCode: string;
    domain: string;
  };
}

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<SupportRequest[]>([]);
  const [leaves, setLeaves] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"support" | "leave">("support");
  const [itemsPerPage] = useState(9);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [reqRes, leafRes] = await Promise.all([
          fetch("/api/admin/requests"),
          fetch("/api/admin/leave")
        ]);
        
        if (reqRes.ok) setRequests(await reqRes.json());
        if (leafRes.ok) setLeaves(await leafRes.json());
      } catch (err) {
        console.error("Failed to fetch data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const updateStatus = async (id: number, newStatus: string, responseText?: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus, adminResponse: responseText }),
      });

      if (res.ok) {
        setRequests(requests.map(r => r.id === id ? { ...r, status: newStatus, adminResponse: responseText || r.adminResponse } : r));
      }
    } catch (err) {
      console.error("Update failed", err);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    // Mark all as read when admin visits the page
    const markAllRead = async () => {
      const endpoint = activeTab === "support" ? "/api/admin/requests" : "/api/admin/leave";
      try {
        await fetch(endpoint, { method: "PUT" });
      } catch (err) { }
    };
    markAllRead();
  }, [activeTab]);

  const updateLeaveStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/leave", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      if (res.ok) {
        setLeaves(leaves.map(l => l.id === id ? { ...l, status } : l));
      }
    } catch (err) {
      console.error("Leave update failed", err);
    } finally {
      setUpdatingId(null);
    }
  };

  const [activeResponse, setActiveResponse] = useState<{ [key: number]: string }>({});

  const filteredItems = activeTab === "support" 
    ? requests.filter(r => 
        r.intern.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.subject.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : leaves.filter(l => 
        l.intern.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.reason.toLowerCase().includes(searchTerm.toLowerCase())
      );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col bg-mesh">
      <Header />
      
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-10 animate-slide-up">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200/60 dark:border-slate-800/60 pb-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 w-full">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-bold uppercase tracking-[0.2em] mb-2 shadow-sm">
                  <Inbox className="w-3 h-3" />
                  Admin Inbox
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {activeTab === "support" ? "Support" : "Leave"} <span className="text-indigo-600">Requests</span>
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {activeTab === "support" ? "Read and respond to messages from interns." : "Review and approve/reject leave applications."}
                </p>
              </div>

              <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 w-fit h-fit">
                <button 
                  onClick={() => { setActiveTab("support"); setCurrentPage(1); }}
                  className={cn(
                    "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all relative",
                    activeTab === "support" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {activeTab !== "support" && requests.some(r => !r.isReadAdmin && r.status === "pending") && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-white dark:border-slate-900"></span>
                  )}
                  Support
                </button>
                <button 
                  onClick={() => { setActiveTab("leave"); setCurrentPage(1); }}
                  className={cn(
                    "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all relative",
                    activeTab === "leave" ? "bg-white dark:bg-slate-800 text-indigo-600 shadow-sm" : "text-slate-400 hover:text-slate-600"
                  )}
                >
                  {activeTab !== "leave" && leaves.some(l => !l.isReadAdmin && l.status === "pending") && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-white dark:border-slate-900"></span>
                  )}
                  Leaves
                </button>
              </div>
            </div>

          <div className="flex items-center gap-3 w-full md:w-80">
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search inbox..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium transition-all outline-none shadow-sm focus:ring-2 focus:ring-indigo-500/10"
              />
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
          </div>
        ) : paginatedItems.length === 0 ? (
          <div className="text-center py-32 bg-white dark:bg-slate-900/50 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-800">
            {activeTab === "support" ? <Mail className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" /> : <Calendar className="w-12 h-12 text-slate-200 dark:text-slate-800 mx-auto mb-4" />}
            <p className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">No {activeTab} requests found</p>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {activeTab === "support" ? (
                paginatedItems.map((req: any) => (
              <div 
                key={req.id} 
                className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500"
              >
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-bold text-sm shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700/50 overflow-hidden">
                        {req.intern.profileImage ? (
                          <img src={req.intern.profileImage} alt={req.intern.name} className="w-full h-full object-cover" />
                        ) : (
                          req.intern.name.charAt(0)
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{req.intern.name}</span>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{req.intern.internCode} • {req.intern.domain}</span>
                        </div>
                      </div>
                    </div>
                    <span className={cn(
                      "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ring-1 ring-inset",
                      req.status === "pending" && "bg-amber-50 text-amber-600 ring-amber-600/20",
                      req.status === "resolved" && "bg-emerald-50 text-emerald-600 ring-emerald-600/20",
                      req.status === "ignored" && "bg-rose-50 text-rose-600 ring-rose-600/20"
                    )}>
                      {req.status}
                    </span>
                  </div>

                  <div className="space-y-3 pb-2 border-b border-slate-50 dark:border-slate-800">
                    <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-indigo-600 transition-colors">{req.subject}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium line-clamp-3 italic bg-slate-50 dark:bg-slate-800/30 p-3 rounded-xl">"{req.message}"</p>
                  </div>

                  {req.status === "pending" ? (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <MessageSquare className="w-3 h-3" />
                        Your Response
                      </div>
                      <textarea
                        placeholder="Write your reply here..."
                        className="w-full p-3 bg-slate-50 dark:bg-slate-800/50 border border-transparent focus:border-indigo-500/20 rounded-xl text-xs font-medium transition-all outline-none text-slate-900 dark:text-slate-200 resize-none"
                        rows={3}
                        value={activeResponse[req.id] || ""}
                        onChange={(e) => setActiveResponse({ ...activeResponse, [req.id]: e.target.value })}
                      />
                    </div>
                  ) : (
                    req.adminResponse && (
                      <div className="space-y-2 pt-2">
                         <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 uppercase tracking-widest">
                          <CheckCircle2 className="w-3 h-3" />
                          Replied
                        </div>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold leading-relaxed">{req.adminResponse}</p>
                      </div>
                    )
                  )}
                </div>

                <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">{format(new Date(req.createdAt), "MMM d, yyyy • hh:mm a")} (GMT{format(new Date(req.createdAt), "xxx")})</span>
                  
                  <div className="flex items-center gap-2">
                    {req.status === "pending" ? (
                      <>
                        <button 
                          onClick={() => updateStatus(req.id, "resolved", activeResponse[req.id])}
                          disabled={updatingId === req.id || !activeResponse[req.id]}
                          className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50"
                        >
                          Send Reply
                        </button>
                        <button 
                          onClick={() => updateStatus(req.id, "ignored")}
                          disabled={updatingId === req.id}
                          className="p-2 text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/30 rounded-lg transition-all"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => updateStatus(req.id, "pending")}
                        disabled={updatingId === req.id}
                        className="text-xs font-bold text-indigo-500 uppercase tracking-widest hover:underline"
                      >
                        Re-open
                      </button>
                    )}
                  </div>
                </div>
              </div>
                ))
              ) : (
                paginatedItems.map((leaf: any) => (
                  <div 
                    key={leaf.id} 
                    className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-500"
                  >
                    <div className="p-6 flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 font-bold text-sm shadow-sm ring-1 ring-slate-200/50 dark:ring-slate-700/50 overflow-hidden">
                            {leaf.intern.profileImage ? (
                              <img src={leaf.intern.profileImage} alt={leaf.intern.name} className="w-full h-full object-cover" />
                            ) : (
                              leaf.intern.name.charAt(0)
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-900 dark:text-white leading-tight uppercase tracking-tight">{leaf.intern.name}</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{leaf.intern.internCode} • {leaf.intern.domain}</span>
                          </div>
                        </div>
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ring-1 ring-inset",
                          leaf.status === "pending" && "bg-amber-50 text-amber-600 ring-amber-600/20",
                          leaf.status === "approved" && "bg-emerald-50 text-emerald-600 ring-emerald-600/20",
                          leaf.status === "rejected" && "bg-rose-50 text-rose-600 ring-rose-600/20"
                        )}>
                          {leaf.status}
                        </span>
                      </div>

                      <div className="p-4 bg-slate-50/50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                         <div className="flex items-center justify-between">
                            <div className="text-center flex-1">
                               <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Start Date</p>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">{format(new Date(leaf.startDate), "MMM d, yyyy")}</p>
                            </div>
                            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700"></div>
                            <div className="text-center flex-1">
                               <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">End Date</p>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">{format(new Date(leaf.endDate), "MMM d, yyyy")}</p>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reason</p>
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium italic leading-relaxed">"{leaf.reason}"</p>
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Requested on: {format(new Date(leaf.createdAt), "MMM d, yyyy • hh:mm a")} (GMT{format(new Date(leaf.createdAt), "xxx")})</span>
                      
                      {leaf.status === "pending" && (
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => updateLeaveStatus(leaf.id, "approved")}
                            disabled={updatingId === leaf.id}
                            className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-500/20"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => updateLeaveStatus(leaf.id, "rejected")}
                            disabled={updatingId === leaf.id}
                            className="bg-rose-50 text-rose-600 px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest hover:bg-rose-100 transition-all active:scale-95"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-indigo-600 transition-all shadow-sm"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              
              <div className="flex items-center gap-1.5 mx-4">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      "w-10 h-10 rounded-xl text-[11px] font-black transition-all",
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
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-indigo-600 transition-all shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        )}

      </main>
    </div>
  );
}
