"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck,
  Plus,
  Mail,
  User,
  Lock,
  Loader2,
  Trash2,
  AlertCircle,
  X,
  UserPlus,
  Key,
  Calendar,
  Search
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export default function ManageAdmins() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin"
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      if (data.admins) setAdmins(data.admins);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Administrator account created successfully!");
        setFormData({ name: "", email: "", password: "", role: "admin" });
        setTimeout(() => {
            setIsModalOpen(false);
            setSuccess("");
            fetchAdmins();
        }, 1500);
      } else {
        setError(data.error || "Failed to create administrator");
      }
    } catch (err) {
      setError("Network error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAdmins = admins.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">System Administrators</h1>
            </div>
            <p className="text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest pl-1">Manage privileged system access</p>
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-7 py-3.5 rounded-2xl font-black uppercase tracking-[0.15em] text-xs shadow-2xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
          >
            <Plus size={16} />
            Create Admin
          </button>
        </div>

        {/* Search & Stats Card */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
             <div className="flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Active Administrators</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{filteredAdmins.length} Profiles Found</p>
             </div>
             <div className="relative group w-full md:w-80">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-14 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all"
                />
             </div>
          </div>

          <div className="overflow-x-auto min-h-[400px]">
             <table className="w-full text-left">
                <thead>
                   <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                      <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500">Name</th>
                      <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500">Email Address</th>
                      <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500">Permissions</th>
                      <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 text-right pr-12">Created On</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                   {loading ? (
                      <tr>
                         <td colSpan={4} className="py-20 text-center">
                            <Loader2 className="w-10 h-10 animate-spin text-indigo-600 mx-auto mb-4" />
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Fetching Admins...</p>
                         </td>
                      </tr>
                   ) : filteredAdmins.length === 0 ? (
                      <tr>
                         <td colSpan={4} className="py-20 text-center">
                            <ShieldCheck className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No administrator accounts found</p>
                         </td>
                      </tr>
                   ) : filteredAdmins.map((admin) => (
                      <tr key={admin.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                         <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                  {admin.name.charAt(0).toUpperCase()}
                               </div>
                               <span className="font-bold text-slate-900 dark:text-white capitalize">{admin.name}</span>
                            </div>
                         </td>
                         <td className="px-8 py-6 text-sm font-semibold text-slate-500 dark:text-slate-400">
                            {admin.email}
                         </td>
                         <td className="px-8 py-6">
                            <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100 dark:border-emerald-800/50">
                               {admin.role}
                            </span>
                         </td>
                         <td className="px-8 py-6 text-right pr-12 text-xs font-bold text-slate-400 uppercase tracking-tighter">
                            {format(new Date(admin.createdAt), "MMM dd, yyyy")}
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
              
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <UserPlus size={24} />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">Create Administrator</h3>
                      <p className="text-sm text-slate-500">Provide credentials for the new admin.</p>
                   </div>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Display Name</label>
                   <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="e.g. Administrator"
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Connection</label>
                   <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        required
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="admin@nexus.com"
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Secure Password</label>
                   <div className="relative group">
                      <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                      <input 
                        required
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        placeholder="••••••••"
                        className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium"
                      />
                   </div>
                </div>

                {error && (
                  <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-bold">
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                {success && (
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 rounded-2xl flex items-center gap-3 text-emerald-600 text-xs font-bold animate-in zoom-in-95 duration-300">
                    <ShieldCheck size={16} />
                    {success}
                  </div>
                )}

                <button 
                   type="submit"
                   disabled={isSubmitting}
                   className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                >
                   {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Administrator account <Plus size={16} /></>}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
