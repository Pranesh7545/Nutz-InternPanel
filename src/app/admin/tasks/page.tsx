"use client";

import React, { useState, useEffect, useRef } from "react";
import { Header } from "@/components/Header";
import { 
  Plus, 
  Calendar, 
  User, 
  Briefcase, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Filter, 
  Search,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  X,
  RotateCcw,
  ThumbsUp,
  Loader2,
  ExternalLink,
  Image as ImageIcon,
  BookOpen,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Intern {
  id: number;
  name: string;
  domain: string;
  internCode: string;
}

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  deadline: string | null;
  createdAt: string;
  intern: {
    name: string;
    domain: string;
  };
}

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [interns, setInterns] = useState<Intern[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [reviewTask, setReviewTask] = useState<Task | null>(null);
  const [reworkFeedback, setReworkFeedback] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // Custom Dropdown State
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchIntern, setSearchIntern] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignedTo: "",
    deadline: ""
  });

  useEffect(() => {
    fetchData();

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tasksRes, internsRes] = await Promise.all([
        fetch("/api/admin/tasks"),
        fetch("/api/admin/interns")
      ]);

      if (tasksRes.ok) setTasks(await tasksRes.json());
      if (internsRes.ok) {
        const internData = await internsRes.json();
        setInterns(internData.interns || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectedIntern = interns.find(i => i.id.toString() === formData.assignedTo);
  const filteredInternsForSelection = interns.filter(i => 
    i.name.toLowerCase().includes(searchIntern.toLowerCase()) ||
    i.domain?.toLowerCase().includes(searchIntern.toLowerCase())
  );

  const handleAssignTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ title: "", description: "", assignedTo: "", deadline: "" });
        setSearchIntern("");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReviewTask = async (status: string) => {
    if (!reviewTask) return;
    setIsUpdating(true);
    try {
      const body = status === "reworking" 
        ? { status, description: `${reviewTask.description}\n\n--- REWORK FEEDBACK ---\n${reworkFeedback}` }
        : { status };

      const res = await fetch(`/api/admin/tasks/${reviewTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        setReviewTask(null);
        setReworkFeedback("");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };
  const handleDeleteTask = async () => {
    if (!deleteTaskId) return;
    
    try {
      const res = await fetch(`/api/admin/tasks/${deleteTaskId}`, {
        method: "DELETE"
      });

      if (res.ok) {
        setDeleteTaskId(null);
        fetchData();
      } else {
        alert("Failed to delete task");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while deleting the task");
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        t.intern.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTasks = filteredTasks.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col bg-mesh">
      <Header />
      
      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-10 animate-slide-up">
        {/* Header Section */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-black uppercase tracking-[0.2em] mb-2 shadow-sm">
              <FileText className="w-3.5 h-3.5" />
              Task Management
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight italic">
              Manage <span className="text-indigo-600">Tasks</span>
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium tracking-tight">Create and track tasks for your interns.</p>
          </div>

          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2.5 px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-[0.15em] shadow-xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Task
          </button>
        </header>

        {/* Task Tracker Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Search & Filter Rail */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-6">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Search Tasks</label>
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search by title or intern..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50/50 dark:bg-slate-800 border-none rounded-xl text-xs font-bold text-slate-900 dark:text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Status Filter</label>
                <div className="flex flex-col gap-2">
                  {["All", "pending", "in-progress", "completed", "reworking", "approved"].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={cn(
                        "flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-widest transition-all",
                        statusFilter === status 
                        ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/50" 
                        : "text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      )}
                    >
                      {status}
                      {statusFilter === status && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Task Stream */}
          <div className="lg:col-span-9 space-y-6">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1,2,3,4].map(i => (
                  <div key={i} className="h-48 bg-white dark:bg-slate-900 rounded-[2rem] animate-pulse border border-slate-200/60 dark:border-slate-800/60"></div>
                ))}
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="p-20 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200/60 dark:border-slate-800/60 shadow-inner">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-300">
                  <FileText className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">No Tasks Found</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Click 'Create Task' to get started.</p>
              </div>
            ) : (
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {paginatedTasks.map((task) => (
                  <div key={task.id} className="group bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200/40 dark:border-slate-800/40 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none transition-all duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 text-slate-50 dark:text-slate-800 group-hover:text-indigo-500/5 transition-colors">
                      <FileText size={80} strokeWidth={0.5} />
                    </div>
                    
                    <div className="relative z-10 space-y-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight uppercase italic leading-tight group-hover:text-indigo-600 transition-colors">{task.title}</h3>
                          <div className={cn(
                            "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black uppercase tracking-[0.2em] border shadow-sm",
                            task.status === "completed" ? "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100" : 
                            task.status === "approved" ? "bg-indigo-50 dark:bg-indigo-900/10 text-indigo-600 dark:text-indigo-400 border-indigo-100" :
                            task.status === "reworking" ? "bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 border-rose-100" :
                            "bg-amber-50 dark:bg-amber-900/10 text-amber-600 dark:text-amber-400 border-amber-100"
                          )}>
                            {task.status === "completed" || task.status === "approved" ? <CheckCircle2 size={10} /> : 
                             task.status === "reworking" ? <RotateCcw size={10} /> : <Clock size={10} />}
                            {task.status}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {task.status === "completed" && (
                            <button 
                              onClick={() => setReviewTask(task)}
                              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                            >
                              Review Task
                            </button>
                          )}
                          <button 
                            onClick={() => setDeleteTaskId(task.id)}
                            className="p-2.5 bg-rose-50 dark:bg-rose-900/20 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-900/30 rounded-xl transition-all shadow-sm active:scale-90 border border-rose-100 dark:border-rose-900/50"
                            title="Delete Task"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed pr-8">"{task.description}"</p>

                      <div className="pt-6 border-t border-slate-50 dark:border-slate-800 grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[8px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Intern</p>
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 text-xs font-black">
                              {task.intern.name.charAt(0)}
                            </div>
                            <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tracking-tight">{task.intern.name}</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[8px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Deadline</p>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-300" />
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 tracking-tight">
                              {task.deadline ? format(new Date(task.deadline), "MMM d") : "No Limit"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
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
          </div>
        </div>
      </main>

      {/* Modal: Task Deployment Protocol */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-3xl animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] md:rounded-[3rem] shadow-2xl border border-white/5 overflow-hidden animate-in zoom-in-95 duration-500 flex flex-col">
            
            <div className="p-6 md:p-10 flex items-center justify-between border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">New Task</h3>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Create a new assignment</p>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} className="p-3 bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-2xl transition-all shadow-sm">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignTask} className="p-6 md:p-10 space-y-8 overflow-y-auto flex-1 scrollbar-hide">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Task Title</label>
                <input 
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Enter task title..."
                  className="w-full bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-300 shadow-inner"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Select Intern</label>
                <div className="relative group" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="w-full flex items-center justify-between pl-6 pr-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl text-sm font-bold text-slate-900 dark:text-white outline-none transition-all shadow-inner"
                  >
                    <div className="flex items-center gap-3">
                      {selectedIntern ? (
                        <>
                          <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-black">
                            {selectedIntern.name.charAt(0)}
                          </div>
                          <span>{selectedIntern.name}</span>
                        </>
                      ) : (
                        <span className="text-slate-400">Choose an intern...</span>
                      )}
                    </div>
                    <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", showDropdown && "rotate-180")} />
                  </button>

                  {showDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-2xl z-[150] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                      <div className="p-4 border-b border-slate-50 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/30">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                          <input
                            autoFocus
                            type="text"
                            value={searchIntern}
                            onChange={(e) => setSearchIntern(e.target.value)}
                            placeholder="Search by name..."
                            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/10 placeholder:text-slate-400 placeholder:text-xs placeholder:uppercase placeholder:tracking-[0.15em]"
                          />
                        </div>
                      </div>
                      <div className="max-h-60 overflow-y-auto scrollbar-hide">
                        {filteredInternsForSelection.length === 0 ? (
                          <div className="p-8 text-center flex flex-col items-center gap-2">
                            <AlertCircle className="w-5 h-5 text-slate-300" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No candidates found</p>
                          </div>
                        ) : (
                          <div className="p-2 space-y-1">
                            {filteredInternsForSelection.map((intern) => (
                              <button
                                key={intern.id}
                                type="button"
                                onClick={() => {
                                  setFormData({ ...formData, assignedTo: intern.id.toString() });
                                  setShowDropdown(false);
                                  setSearchIntern("");
                                }}
                                className={cn(
                                  "w-full flex items-center justify-between p-3 rounded-2xl transition-all group",
                                  formData.assignedTo === intern.id.toString()
                                    ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400"
                                    : "hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                                )}
                              >
                                <div className="flex items-center gap-4">
                                  <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs shadow-sm transition-transform group-hover:scale-110",
                                    formData.assignedTo === intern.id.toString()
                                      ? "bg-indigo-600 text-white shadow-indigo-500/20 shadow-lg"
                                      : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                                  )}>
                                    {intern.name.charAt(0)}
                                  </div>
                                  <div className="text-left">
                                    <p className="text-xs font-black uppercase tracking-tight">{intern.name}</p>
                                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{intern.domain || "General Unit"}</p>
                                  </div>
                                </div>
                                {formData.assignedTo === intern.id.toString() && (
                                  <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Deadline</label>
                  <div className="relative group">
                    <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    <input 
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({...formData, deadline: e.target.value})}
                      className="w-full pl-14 pr-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl text-sm font-bold text-slate-900 dark:text-white outline-none transition-all cursor-pointer shadow-inner"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Description</label>
                <textarea 
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe the task details..."
                  className="w-full h-40 p-6 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-indigo-500/20 rounded-3xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-all resize-none shadow-inner leading-relaxed"
                />
              </div>

              <div className="pt-10 flex gap-4">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-white/5 rounded-3xl font-black uppercase tracking-[0.25em] text-[10px] hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-3xl font-black uppercase tracking-[0.25em] text-[10px] shadow-2xl shadow-indigo-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  Create Task
                  <ChevronRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: Task Review Protocol */}
      {reviewTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10 bg-slate-900/60 backdrop-blur-3xl animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] md:rounded-[3rem] shadow-2xl border border-white/5 overflow-hidden animate-in zoom-in-95 duration-500 flex flex-col">
            
            <div className="p-6 md:p-10 flex items-center justify-between border-b border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-emerald-600 rounded-[1.5rem] flex items-center justify-center text-white shadow-xl shadow-emerald-500/20">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">Review Task</h3>
                  <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Check intern's work</p>
                </div>
              </div>
              <button onClick={() => setReviewTask(null)} className="p-3 bg-white dark:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-2xl transition-all shadow-sm">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-10 space-y-10 overflow-y-auto flex-1 scrollbar-hide">
              <div className="space-y-3">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Task Details</label>
                 <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-white/5">
                    <p className="text-sm font-bold text-slate-900 dark:text-white italic">"{reviewTask.title}"</p>
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                      {(() => {
                        const parts = reviewTask.description.split(/--- (?:LEARNING SUMMARY|OUTPUT IMAGES) ---/);
                        return parts[0].trim();
                      })()}
                    </div>
                 </div>
              </div>

              {/* Learning Summary Section */}
              {(() => {
                 const match = reviewTask.description.match(/--- LEARNING SUMMARY ---\s*([\s\S]*?)(?=\s*--- OUTPUT IMAGES ---|$)/);
                 if (!match) return null;
                 return (
                  <div className="space-y-3 animate-in slide-in-from-left-4 duration-500">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2 text-indigo-500">
                       <BookOpen size={12} /> Intern's Learning Notes
                    </label>
                    <div className="p-8 bg-indigo-50/50 dark:bg-indigo-900/10 border-2 border-indigo-100 dark:border-indigo-900/50 rounded-[2.5rem] italic text-xs font-bold text-indigo-700 dark:text-indigo-300 leading-relaxed shadow-sm whitespace-pre-wrap">
                       "{match[1].trim()}"
                    </div>
                  </div>
                 );
              })()}

              {/* Personnel Deliverables Section */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1 flex items-center gap-2">
                   <ImageIcon size={12} /> Task Evidence (Files/Links)
                </label>
                
                {(() => {
                  const match = reviewTask.description.match(/--- OUTPUT IMAGES ---\s*([\s\S]*$)/);
                  if (match && match[1].trim().length > 0) {
                    const urls = match[1].trim().split('\n').filter(url => url.trim().length > 0);
                    return (
                      <div className="grid grid-cols-2 gap-4">
                         {urls.map((url, i) => {
                            const cleanUrl = url.trim();
                            const fullUrl = cleanUrl.startsWith('/') ? cleanUrl : (cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`);
                            const isImage = /\.(jpg|jpeg|png|gif|webp|avif)$/i.test(cleanUrl);

                            return (
                              <a 
                                key={i}
                                href={fullUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="group relative h-48 bg-slate-100 dark:bg-slate-800 rounded-[2rem] overflow-hidden border-2 border-slate-200 dark:border-white/5 flex flex-col items-center justify-center gap-2 hover:border-emerald-500/50 transition-all shadow-lg"
                              >
                                 <div className="absolute inset-0 bg-emerald-600/0 group-hover:bg-emerald-600/5 transition-all z-10"></div>
                                 {isImage ? (
                                   <img src={fullUrl} alt="Deliverable" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                 ) : (
                                   <>
                                     <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-sm">
                                        <ExternalLink className="text-slate-400 group-hover:text-emerald-600 transition-colors" size={20} />
                                     </div>
                                     <span className="text-[9px] font-black uppercase text-slate-500 tracking-tighter">View Attached Link</span>
                                   </>
                                 )}
                              </a>
                            );
                         })}
                      </div>
                    );
                  }
                  return (
                      <div className="p-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] text-center space-y-2 opacity-60">
                         <ImageIcon className="mx-auto text-slate-300" size={32} />
                         <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">No evidence attached</p>
                      </div>
                  );
                })()}
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Decision</label>
                <div className="grid grid-cols-2 gap-6">
                   <button 
                      type="button"
                      onClick={() => handleReviewTask("approved")}
                      className="flex flex-col items-center gap-4 p-8 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/10 dark:hover:bg-emerald-900/20 rounded-[2.5rem] border border-emerald-100 dark:border-emerald-800/50 transition-all group"
                   >
                      <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-110 transition-transform">
                         <ThumbsUp size={20} />
                      </div>
                      <div className="text-center">
                         <span className="text-[11px] font-black uppercase tracking-widest text-emerald-600 block">Approve</span>
                         <span className="text-[9px] font-bold text-emerald-500/60 uppercase tracking-tighter">Task Complete</span>
                      </div>
                   </button>

                   <button 
                      type="button"
                      onClick={() => {}} 
                      className="flex flex-col items-center gap-4 p-8 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/10 dark:hover:bg-rose-900/20 rounded-[2.5rem] border border-rose-100 dark:border-rose-800/50 transition-all group border-dashed"
                   >
                      <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-lg shadow-rose-500/20 group-hover:scale-110 transition-transform">
                         <RotateCcw size={20} />
                      </div>
                      <div className="text-center">
                         <span className="text-[11px] font-black uppercase tracking-widest text-rose-600 block">Request Changes</span>
                         <span className="text-[9px] font-bold text-rose-500/60 uppercase tracking-tighter">Needs Fixes</span>
                      </div>
                   </button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Feedback for Intern (Required for Changes)</label>
                <textarea 
                  value={reworkFeedback}
                  onChange={(e) => setReworkFeedback(e.target.value)}
                  placeholder="Tell the intern what needs to be changed..."
                  className="w-full h-32 p-6 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent focus:border-rose-500/20 rounded-3xl text-sm font-medium text-slate-900 dark:text-white outline-none transition-all resize-none shadow-inner leading-relaxed"
                />
              </div>

              <div className="pt-6 flex gap-4">
                <button 
                  type="button"
                  onClick={() => setReviewTask(null)}
                  className="flex-1 py-5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-white/5 rounded-3xl font-black uppercase tracking-[0.25em] text-[10px] hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
                >
                  Close
                </button>
                <button 
                  type="button"
                  disabled={isUpdating || !reworkFeedback}
                  onClick={() => handleReviewTask("reworking")}
                  className="flex-[2] py-5 bg-slate-900 hover:bg-slate-800 text-white rounded-3xl font-black uppercase tracking-[0.25em] text-[10px] shadow-2xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-30"
                >
                  {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send Feedback <RotateCcw size={16} /></>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="text-center pb-12">
        <p className="text-xs font-black uppercase tracking-[0.4em] text-slate-400 dark:text-slate-600 italic animate-pulse">Intern Management Portal</p>
      </div>
      {/* Modal: Task Deletion Confirmation */}
      {deleteTaskId && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] shadow-2xl border border-white/5 p-10 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-rose-50 dark:bg-rose-900/30 rounded-3xl flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto mb-8">
              <Trash2 size={32} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic mb-4">Delete Task?</h3>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-relaxed mb-10">
              Are you sure? This action will permanently remove this task from the system.
            </p>
            <div className="space-y-4">
              <button 
                onClick={handleDeleteTask}
                className="w-full py-4.5 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-rose-500/30 transition-all active:scale-95"
              >
                Yes, Delete Task
              </button>
              <button 
                onClick={() => setDeleteTaskId(null)}
                className="w-full py-4.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
