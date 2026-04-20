"use client";

import React, { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { 
  CheckCircle2, 
  Clock, 
  Briefcase, 
  Calendar, 
  ChevronRight, 
  BadgeAlert, 
  Loader2, 
  RotateCcw, 
  ThumbsUp, 
  Image as ImageIcon, 
  Send, 
  Upload, 
  Plus, 
  X, 
  BookOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface Task {
  id: number;
  title: string;
  description: string;
  status: string;
  deadline: string | null;
  createdAt: string;
  admin: {
    name: string;
  };
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [showFinishModal, setShowFinishModal] = useState<Task | null>(null);
  const [outputFiles, setOutputFiles] = useState<File[]>([]);
  const [learningSummary, setLearningSummary] = useState("");
  const [isFinishing, setIsFinishing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks");
      if (res.ok) {
        setTasks(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });

      if (res.ok) {
        setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const finalizeTask = async () => {
    if (!showFinishModal || outputFiles.length === 0) return;
    setIsFinishing(true);
    try {
      // 1. Upload Files
      const formData = new FormData();
      outputFiles.forEach(file => formData.append("files", file));
      
      const uploadRes = await fetch("/api/tasks/upload", {
          method: "POST",
          body: formData
      });
      
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error || "Upload failed");

      const urls = uploadData.urls;

      // 2. Patch Task
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            id: showFinishModal.id, 
            status: "completed",
            description: `${showFinishModal.description}\n\n--- LEARNING SUMMARY ---\n${learningSummary}\n\n--- OUTPUT IMAGES ---\n${urls.join('\n')}`
        })
      });

      if (res.ok) {
        setTasks(prev => prev.map(t => t.id === showFinishModal.id ? { ...t, status: "completed", description: `${showFinishModal.description}\n\n--- LEARNING SUMMARY ---\n${learningSummary}\n\n--- OUTPUT IMAGES ---\n${urls.join('\n')}` } : t));
        setShowFinishModal(null);
        setOutputFiles([]);
        setLearningSummary("");
      }
    } catch (err: any) {
      console.error(err);
      alert("Error: " + err.message);
    } finally {
      setIsFinishing(false);
    }
  };

  const totalPages = Math.ceil(tasks.length / itemsPerPage);
  const paginatedTasks = tasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col bg-mesh">
      <Header />
      
      <main className="flex-1 p-8 max-w-5xl mx-auto w-full space-y-10 animate-slide-up">
        {/* Page Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800/60">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-[10px] font-bold uppercase tracking-[0.2em] mb-2 shadow-sm">
              <Briefcase className="w-3.5 h-3.5" />
              My Tasks
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight italic">
              Tasks
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium tracking-tight pr-6 italic">Complete the tasks assigned to you.</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-right">
              <p className="text-sm font-black text-slate-400 uppercase tracking-widest leading-none">Total Tasks</p>
              <p className="text-xl font-black text-slate-900 dark:text-white">{tasks.length}</p>
            </div>
          </div>
        </header>

        {/* Task List */}
        <div className="space-y-6">
          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 bg-white dark:bg-slate-900 rounded-[3.5rem] animate-pulse border border-slate-200/60 dark:border-slate-800/60"></div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-24 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200/60 dark:border-slate-800/60 shadow-inner">
              <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-300">
                <BadgeAlert className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter italic">No tasks yet</h3>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">You don't have any tasks assigned.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 pb-12">
              {paginatedTasks.map((task) => (
                <div 
                  key={task.id} 
                  className={cn(
                    "group bg-white dark:bg-slate-900 p-8 rounded-[3rem] border border-slate-200/40 dark:border-slate-800/40 shadow-sm transition-all duration-500 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden",
                    task.status === "completed" ? "bg-emerald-50/5 dark:bg-emerald-900/[0.02]" : "hover:border-indigo-500/20 hover:shadow-xl hover:shadow-slate-200 flex flex-col md:flex-row h-full"
                  )}
                >
                  <div className="flex-1 space-y-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <div className={cn(
                          "px-4 py-1 rounded-full text-xs font-black uppercase tracking-[0.2em] border shadow-sm flex items-center gap-1.5",
                          task.status === "completed" 
                          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-100" 
                          : task.status === "approved"
                          ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-100"
                          : task.status === "reworking"
                          ? "bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-100"
                          : task.status === "in-progress"
                          ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-100"
                          : "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-100"
                        )}>
                          {task.status === "completed" || task.status === "approved" ? <CheckCircle2 size={10} /> : 
                           task.status === "reworking" ? <RotateCcw size={10} /> : <Clock size={10} />}
                          {task.status}
                        </div>
                        <span className="text-xs font-black text-slate-300 uppercase tracking-widest">Task #{task.id}</span>
                      </div>
                      
                      <h3 className={cn(
                        "text-xl font-black tracking-tighter uppercase italic leading-tight",
                        task.status === "completed" ? "text-slate-400 line-through decoration-emerald-500/50" : "text-slate-900 dark:text-white"
                      )}>
                        {task.title}
                      </h3>
                      
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl pr-8 italic">
                        "{task.description.split('--- REWORK FEEDBACK ---')[0].trim()}"
                      </p>

                      {task.description.includes('--- REWORK FEEDBACK ---') && (
                        <div className="p-5 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50 rounded-2xl space-y-2 animate-in slide-in-from-left-4 duration-700">
                          <p className="text-xs font-black text-rose-500 uppercase tracking-widest flex items-center gap-2">
                             <RotateCcw size={12} /> Admin Feedback
                          </p>
                          <p className="text-xs font-bold text-rose-700 dark:text-rose-300 leading-relaxed italic">
                             {task.description.split('--- REWORK FEEDBACK ---')[1].trim()}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-8 pt-6 border-t border-slate-50 dark:border-slate-800">
                      <div className="space-y-1">
                        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Assigned By</p>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 tracking-tight">{task.admin.name}</span>
                          <span className="text-xs font-black text-indigo-500/50 tracking-widest uppercase">Admin</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Deadline</p>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-slate-300" />
                          <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200 tracking-tight">
                            {task.deadline ? format(new Date(task.deadline), "EEEE, MMMM d") : "No Constraint"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 w-full md:w-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-white/5">
                    <div className="flex md:flex-col gap-2">
                      {(task.status === "pending" || task.status === "in-progress") && (
                        <>
                          <button 
                            onClick={() => updateStatus(task.id, task.status === "in-progress" ? "pending" : "in-progress")}
                            disabled={updatingId === task.id}
                            className={cn(
                              "flex-1 flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.15em] transition-all active:scale-[0.98]",
                              task.status === "in-progress" 
                              ? "bg-amber-500 text-white shadow-xl shadow-amber-500/20" 
                              : "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800 shadow-sm"
                            )}
                          >
                            {updatingId === task.id ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                             task.status === "in-progress" ? "Pause" : "Start Task"}
                          </button>
                          
                          <button 
                            onClick={() => setShowFinishModal(task)}
                            disabled={updatingId === task.id}
                            className="flex-1 flex items-center justify-center gap-2.5 px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-black uppercase tracking-[0.15em] shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all"
                          >
                            {updatingId === task.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Finish Task"}
                            <ChevronRight size={14} />
                          </button>
                        </>
                      )}
                      
                      {task.status === "completed" && (
                        <div className="flex flex-col items-center gap-2.5 px-8 py-4 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl border border-emerald-100 font-black uppercase tracking-widest text-xs">
                           <div className="flex items-center gap-2">
                            <CheckCircle2 size={16} />
                            Submitted
                           </div>
                           <p className="text-xs opacity-40">Awaiting Admin Review</p>
                        </div>
                      )}

                      {task.status === "approved" && (
                        <div className="flex flex-col items-center gap-2.5 px-8 py-4 bg-indigo-600 text-white rounded-2xl shadow-xl shadow-indigo-500/20 font-black uppercase tracking-widest text-xs">
                           <div className="flex items-center gap-2 text-white">
                            <ThumbsUp size={16} />
                            Approved
                           </div>
                           <p className="text-xs text-white/50">Mission Accomplished</p>
                        </div>
                      )}

                      {task.status === "reworking" && (
                        <button 
                          onClick={() => updateStatus(task.id, "in-progress")}
                          disabled={updatingId === task.id}
                          className="flex-1 flex items-center justify-center gap-2.5 px-6 py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-sm font-black uppercase tracking-[0.15em] shadow-xl shadow-rose-500/20 active:scale-[0.98] transition-all"
                        >
                          {updatingId === task.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Restart Task <RotateCcw size={14} /></>}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {!loading && totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-10">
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
                      "w-10 h-10 rounded-xl text-xs font-black transition-all",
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
      </main>

      {/* Modal: Final Submission Protocol */}
      {showFinishModal && (
        <div className="fixed inset-0 z-[100] grid place-items-center p-4 md:p-8 bg-slate-900/60 backdrop-blur-3xl animate-in fade-in duration-300">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl w-full max-w-lg max-h-[85vh] rounded-[2.5rem] shadow-[0_32px_128px_-16px_rgba(0,0,0,0.4)] border border-white dark:border-white/5 overflow-hidden animate-in zoom-in-95 duration-500 flex flex-col">
            
            {/* Clean Header */}
            <div className="p-6 md:p-8 flex items-center justify-between border-b border-slate-100/50 dark:border-white/5">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                  <Upload size={18} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight italic">Finish Task</h3>
                  <p className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Submit work for review</p>
                </div>
              </div>
              <button 
                onClick={() => { setShowFinishModal(null); setOutputFiles([]); }}
                className="p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-rose-500 rounded-xl transition-all"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-10 scrollbar-hide">
              {/* Learning Summary */}
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <label className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <BookOpen size={12} className="text-emerald-500" /> Learning Summary
                  </label>
                </div>
                <textarea 
                  required
                  value={learningSummary}
                  onChange={(e) => setLearningSummary(e.target.value)}
                  placeholder="Briefly describe what you achieved and learned..."
                  className="w-full h-32 p-5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-white/5 focus:border-emerald-500/20 rounded-[1.5rem] text-sm font-medium text-slate-900 dark:text-white outline-none transition-all resize-none shadow-inner leading-relaxed"
                />
              </div>

              {/* Evidence */}
              <div className="space-y-4">
                <label className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] px-1 flex items-center gap-2">
                  <ImageIcon size={12} className="text-emerald-500" /> Evidence Upload
                </label>
                
                <div className="space-y-4">
                  <div className="relative group border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[1.5rem] p-8 hover:border-emerald-500/30 transition-all cursor-pointer bg-slate-50/20 flex flex-col items-center justify-center gap-2">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*"
                      onChange={(e) => setOutputFiles(prev => [...prev, ...Array.from(e.target.files || [])])}
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-10 h-10 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                      <Plus size={18} className="text-emerald-500" />
                    </div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-tight">Drop photos or tap to browse</p>
                  </div>

                  {outputFiles.length > 0 && (
                    <div className="grid grid-cols-2 gap-2">
                      {outputFiles.map((file, i) => (
                        <div key={i} className="flex items-center justify-between pl-3 pr-1.5 py-2 bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-xl font-bold text-[10px] group shadow-sm">
                          <span className="truncate max-w-[80px] text-slate-600 dark:text-slate-400">{file.name}</span>
                          <button 
                            onClick={() => setOutputFiles(prev => prev.filter((_, idx) => idx !== i))}
                            className="p-1 hover:bg-rose-50 hover:text-rose-500 rounded-lg transition-all"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Fixed Footer Actions */}
            <div className="p-6 md:p-8 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-white/5 flex gap-3">
              <button 
                onClick={() => { setShowFinishModal(null); setOutputFiles([]); }}
                className="flex-1 py-3.5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-rose-100 dark:hover:bg-rose-900/30 border border-rose-100 dark:border-rose-900/50 transition-all active:scale-[0.98] shadow-sm"
              >
                Discard Submission
              </button>
              <button 
                disabled={isFinishing || outputFiles.length === 0}
                onClick={finalizeTask}
                className="flex-[2] py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black uppercase tracking-widest text-xs shadow-lg shadow-emerald-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-30"
              >
                {isFinishing ? <Loader2 size={14} className="animate-spin" /> : <>Complete Submission <ChevronRight size={14} /></>}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="text-center pb-12">
        <p className="text-sm font-black uppercase tracking-[0.4em] text-slate-400 dark:text-slate-600 italic animate-pulse">Intern Portal</p>
      </div>
    </div>
  );
}
