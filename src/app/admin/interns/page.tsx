"use client";

import { useState, useEffect } from "react";
import { Certificate } from "@/components/Certificate";
import {
  Users,
  Search,
  Plus,
  Download,
  Printer,
  Eye,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Loader2,
  ChevronDown,
  Trash2,
  AlertTriangle,
  X,
  UserPlus,
  Mail,
  Phone,
  Calendar,
  Briefcase,
  ExternalLink,
  ShieldCheck,
  ClipboardCheck,
  Target,
  Clock,
  IdCard,
  Hash,
  Contact,
  Activity,
  Settings,
  Award,
  Link as LinkIcon,
  Send,
  Check,
  User,
  Edit3
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { QRCodeSVG } from "qrcode.react";

const COUNTRIES = [
  { name: "India", code: "+91", length: 10, flag: "🇮🇳" },
  { name: "USA", code: "+1", length: 10, flag: "🇺🇸" },
  { name: "UK", code: "+44", length: 10, flag: "🇬🇧" },
  { name: "Australia", code: "+61", length: 9, flag: "🇦🇺" },
  { name: "Canada", code: "+1", length: 10, flag: "🇨🇦" },
  { name: "Germany", code: "+49", length: 11, flag: "🇩🇪" },
  { name: "France", code: "+33", length: 9, flag: "🇫🇷" },
  { name: "UAE", code: "+971", length: 9, flag: "🇦🇪" },
  { name: "Singapore", code: "+65", length: 8, flag: "🇸🇬" },
  { name: "Japan", code: "+81", length: 10, flag: "🇯🇵" },
];

export default function ManageInterns() {
  const [interns, setInterns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    domain: "",
    joiningDate: format(new Date(), "yyyy-MM-dd"),
    completionDate: "",
    gender: "Male"
  });
  const [errors, setErrors] = useState<{ [key: string]: boolean }>({});

  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);

  // View Modal State
  const [viewingIntern, setViewingIntern] = useState<any>(null);
  const [isViewLoading, setIsViewLoading] = useState(false);

  // Certificate Modal State
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);
  const [certData, setCertData] = useState<any>(null);
  const [isCopying, setIsCopying] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    fetchInterns();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const fetchInterns = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/interns");
      const data = await res.json();
      if (data.interns) setInterns(data.interns);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewIntern = async (id: number) => {
    setIsViewLoading(true);

    try {
      const res = await fetch(`/api/admin/interns/${id}`);
      const data = await res.json();

      // ✅ Handles both API formats safely
      const internData = data?.intern || data;

      if (internData && internData.id) {
        setViewingIntern(internData);
      } else {
        console.error("Invalid intern data:", data);
        setViewingIntern(null);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setViewingIntern(null);
    } finally {
      setIsViewLoading(false);
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    setUpdatingId(id);
    setOpenDropdownId(null);
    try {
      const res = await fetch(`/api/admin/interns/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (res.ok) {
        setInterns(prev => prev.map(i => i.id === id ? { ...i, status: newStatus } : i));
        if (viewingIntern?.id === id) {
          setViewingIntern({ ...viewingIntern, status: newStatus });
        }
      } else {
        alert("Update failed: " + (data.details || data.error));
      }
    } catch (err) {
      console.error(err);
      alert("Error updating status");
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteIntern = async () => {
    if (!deleteConfirmId) return;
    try {
      const res = await fetch(`/api/admin/interns/${deleteConfirmId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setInterns(prev => prev.filter(i => i.id !== deleteConfirmId));
        setDeleteConfirmId(null);
        if (viewingIntern?.id === deleteConfirmId) setViewingIntern(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInitiate = (intern: any) => {
    setEditingId(intern.id);
    // Determine country from phone
    let phoneStr = intern.phone || "";
    let country = COUNTRIES[0];
    for (const c of COUNTRIES) {
      if (phoneStr.startsWith(c.code)) {
        country = c;
        break;
      }
    }
    setSelectedCountry(country);

    setFormData({
      name: intern.name,
      email: intern.email,
      password: "", // Password stays empty unless admin wants to change it
      phone: intern.phone || "",
      domain: intern.domain || "",
      joiningDate: intern.joiningDate ? format(new Date(intern.joiningDate), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"),
      completionDate: intern.completionDate ? format(new Date(intern.completionDate), "yyyy-MM-dd") : "",
      gender: intern.gender || "Male"
    });
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors: { [key: string]: boolean } = {};
    if (!formData.name.trim()) newErrors.name = true;
    if (!formData.email.trim()) newErrors.email = true;
    if (!editingId && !formData.password.trim()) newErrors.password = true;
    if (!formData.phone.trim() || formData.phone === selectedCountry.code) newErrors.phone = true;
    if (!formData.domain.trim()) newErrors.domain = true;

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const url = editingId ? `/api/admin/interns/${editingId}` : "/api/admin/interns";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setIsModalOpen(false);
        setEditingId(null);
        setFormData({
          name: "",
          email: "",
          password: "",
          phone: "",
          domain: "",
          joiningDate: format(new Date(), "yyyy-MM-dd"),
          completionDate: "",
          gender: "Male"
        });
        setSelectedCountry(COUNTRIES[0]);
        setErrors({});
        fetchInterns();
      } else {
        alert(data.error || `Failed to ${editingId ? 'update' : 'create'} intern`);
      }
    } catch (err) {
      console.error(err);
      alert("Network error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredInterns = interns.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.email.toLowerCase().includes(search.toLowerCase()) ||
    i.internCode.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredInterns.length / itemsPerPage);
  const paginatedInterns = filteredInterns.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleExport = () => {
    if (filteredInterns.length === 0) return;

    const headers = ["ID", "Name", "Email", "Intern Code", "Domain", "Phone", "Joining Date", "Ending Date", "Status"];
    const csvData = filteredInterns.map(i => [
      i.id,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.email}"`,
      i.internCode,
      `"${i.domain || ""}"`,
      `"${i.phone || ""}"`,
      i.joiningDate ? new Date(i.joiningDate).toLocaleDateString() : "",
      i.completionDate ? new Date(i.completionDate).toLocaleDateString() : "",
      i.status
    ].join(","));

    const csvContent = [headers.join(","), ...csvData].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `interns_export_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header/Title Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Manage Interns</h1>
              </div>
              <p className="text-[10px] sm:text-xs font-bold text-slate-400 mt-1 uppercase tracking-widest pl-1">View and manage all your interns</p>
            </div>
          </div>

        {/* Action Header */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white/50 dark:bg-white/[0.02] backdrop-blur-md p-4 sm:p-6 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm">
          <Link
            href="/admin/dashboard"
            className="w-full lg:w-auto flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-6 py-3.5 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all active:scale-[0.98] shadow-xl shadow-slate-900/10"
          >
            <ChevronLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="w-full lg:w-auto flex items-center gap-2 sm:gap-3">
            <button
              onClick={handleExport}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 sm:px-5 py-3.5 rounded-2xl font-bold uppercase tracking-widest text-[10px] sm:text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-sm"
            >
              <Download size={14} />
              Export
            </button>
            <button
              onClick={() => {
                setEditingId(null);
                setFormData({
                  name: "",
                  email: "",
                  password: "",
                  phone: "",
                  domain: "",
                  joiningDate: format(new Date(), "yyyy-MM-dd"),
                  completionDate: ""
                });
                setErrors({});
                setIsModalOpen(true);
              }}
              className="flex-[2] lg:flex-none flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 sm:px-7 py-3.5 rounded-2xl font-black uppercase tracking-[0.15em] text-[10px] sm:text-xs shadow-2xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
            >
              <Plus size={16} />
              Add Intern
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-2xl shadow-slate-200/50 dark:shadow-none overflow-visible">

          {/* Table Header Controls */}
          <div className="p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl sticky left-0 z-10 rounded-t-[1.5rem] sm:rounded-t-[2.5rem] gap-4">
            <div className="flex flex-col">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">Intern List</h2>
              <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">{filteredInterns.length} Interns</p>
            </div>
            <div className="relative group w-full md:w-auto">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-600" size={18} />
              <input
                type="text"
                placeholder="Search interns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-14 pr-6 py-3.5 bg-slate-100 dark:bg-slate-800 border-none rounded-2xl text-sm text-slate-900 dark:text-white w-full md:w-80 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto min-h-[500px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-10 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Full Name</th>
                  <th className="px-10 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Intern Code</th>
                  <th className="px-10 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Email Address</th>
                  <th className="px-10 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Status</th>
                  <th className="px-10 py-5 text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 text-right pr-14">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-10 py-32 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <Loader2 className="w-14 h-14 animate-spin text-indigo-600" />
                        <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Loading Interns...</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedInterns.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-10 py-32 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Activity className="w-12 h-12 text-slate-200" />
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest italic">No interns found</p>
                      </div>
                    </td>
                  </tr>
                ) : paginatedInterns.map((intern) => (
                  <tr key={intern.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all group">
                    <td className="px-10 py-7">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-slate-500 dark:text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm overflow-hidden text-xs">
                          {intern.profileImage ? (
                            <img src={intern.profileImage} alt={intern.name} className="w-full h-full object-cover" />
                          ) : (
                            intern.name.charAt(0).toUpperCase()
                          )}
                        </div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white italic tracking-tight">{intern.name}</p>
                      </div>
                    </td>
                    <td className="px-10 py-7">
                      <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 tracking-widest whitespace-nowrap">
                        {intern.internCode}
                      </p>
                    </td>
                    <td className="px-10 py-7">
                      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{intern.email}</p>
                    </td>
                    <td className="px-10 py-7 relative overflow-visible">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenDropdownId(openDropdownId === intern.id ? null : intern.id);
                        }}
                        disabled={updatingId === intern.id}
                        className={cn(
                          "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all border shadow-sm group font-mono",
                          updatingId === intern.id ? "opacity-50" : "hover:shadow-lg active:scale-95",
                          intern.status === "active"
                            ? "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50 hover:bg-emerald-100"
                            : "bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800/50 hover:bg-rose-100"
                        )}
                      >
                        {updatingId === intern.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <span>{intern.status}</span>}
                        <ChevronDown size={14} className={cn("opacity-40 transition-transform", openDropdownId === intern.id ? "rotate-180" : "")} />
                      </button>

                      {openDropdownId === intern.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute left-10 top-16 w-44 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-white/10 p-2 z-[100] animate-in fade-in zoom-in-95 duration-200"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateStatus(intern.id, "active");
                            }}
                            className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold uppercase tracking-widest text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-xl transition-all"
                          >
                            Set Active
                            <ShieldCheck size={14} className={intern.status === "active" ? "opacity-100" : "opacity-0"} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateStatus(intern.id, "inactive");
                            }}
                            className="w-full flex items-center justify-between px-4 py-3 text-xs font-bold uppercase tracking-widest text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
                          >
                            Set Inactive
                            <AlertTriangle size={14} className={intern.status === "inactive" ? "opacity-100" : "opacity-0"} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-10 py-7 text-right pr-10">
                      <div className="flex items-center justify-end gap-3 opacity-60 group-hover:opacity-100 transition-all">
                        <Link
                          href={`/admin/interns/${intern.id}/certificate`}
                          className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-emerald-600 hover:text-white rounded-xl transition-all shadow-sm border border-slate-100 dark:border-white/5"
                          title="Generate Certificate"
                        >
                          <Award size={18} />
                        </Link>
                        <button
                          onClick={() => handleViewIntern(intern.id)}
                          className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleEditInitiate(intern)}
                          className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmId(intern.id);
                          }}
                          className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-500 hover:bg-rose-600 hover:text-white rounded-xl transition-all shadow-sm border border-rose-100 dark:border-rose-900/50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!loading && totalPages > 1 && (
            <div className="p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/30 flex items-center justify-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 disabled:opacity-30 disabled:cursor-not-allowed hover:text-indigo-600 transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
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

        <div className="text-center pb-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-600">Intern Management System v3.1</p>
        </div>
      </div>

      {/* Create Member Modal (Add Intern) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">

            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  {editingId ? <Pencil size={24} /> : <UserPlus size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{editingId ? 'Edit Intern Profile' : 'Add New Intern'}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{editingId ? 'Modify the credentials and details of this intern.' : 'Enter the details below to create a new intern profile.'}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingId(null);
                }}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Name Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Full Name
                  </label>
                  <div className="relative group">
                    <Contact className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      required
                      value={formData.name}
                      onChange={(e) => {
                        setFormData({ ...formData, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: false });
                      }}
                      placeholder="e.g. John Doe"
                      className={cn(
                        "w-full bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all",
                        errors.name ? "border-rose-500/50 bg-rose-50/10" : "border-transparent focus:border-indigo-500/20"
                      )}
                    />
                  </div>
                </div>

                {/* Email Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Email Address
                  </label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: false });
                      }}
                      placeholder="name@company.com"
                      className={cn(
                        "w-full bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all",
                        errors.email ? "border-rose-500/50 bg-rose-50/10" : "border-transparent focus:border-indigo-500/20"
                      )}
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    {editingId ? 'New Password (Optional)' : 'Password'}
                  </label>
                  <div className="relative group">
                    <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      required={!editingId}
                      type="password"
                      value={formData.password}
                      onChange={(e) => {
                        setFormData({ ...formData, password: e.target.value });
                        if (errors.password) setErrors({ ...errors, password: false });
                      }}
                      placeholder={editingId ? 'Leave blank to keep current' : '••••••••'}
                      className={cn(
                        "w-full bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all",
                        errors.password ? "border-rose-500/50 bg-rose-50/10" : "border-transparent focus:border-indigo-500/20"
                      )}
                    />
                  </div>
                </div>

                {/* Phone Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Phone Number
                  </label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors z-10" />
                    <div className="flex">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
                          className={cn(
                            "flex items-center gap-1 border-r h-full pl-11 pr-3 rounded-l-2xl text-xs font-bold transition-all min-w-[110px]",
                            errors.phone
                              ? "bg-rose-50/10 border-rose-500/50 text-rose-600"
                              : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                          )}
                        >
                          <span>{selectedCountry.flag}</span>
                          <span>{selectedCountry.code}</span>
                          <ChevronDown size={12} className={cn("transition-transform", isCountryDropdownOpen ? "rotate-180" : "")} />
                        </button>

                        {isCountryDropdownOpen && (
                          <div className="absolute left-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-2xl shadow-2xl z-[300] py-2 max-h-60 overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
                            {COUNTRIES.map((c) => (
                              <button
                                key={c.name}
                                type="button"
                                onClick={() => {
                                  setSelectedCountry(c);
                                  setIsCountryDropdownOpen(false);
                                  // Update phone with new prefix if already has digits
                                  const digits = formData.phone.replace(/^\+\d+/, "");
                                  setFormData({ ...formData, phone: `${c.code}${digits}` });
                                }}
                                className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors text-left"
                              >
                                <div className="flex items-center gap-3">
                                  <span>{c.flag}</span>
                                  <div className="flex flex-col">
                                    <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-none">{c.name}</span>
                                    <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">{c.code}</span>
                                  </div>
                                </div>
                                <span className="text-[9px] font-black text-slate-400">{c.length} digits</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <input
                        value={formData.phone.replace(selectedCountry.code, "")}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, selectedCountry.length);
                          setFormData({ ...formData, phone: `${selectedCountry.code}${digits}` });
                          if (errors.phone) setErrors({ ...errors, phone: false });
                        }}
                        placeholder={`e.g. ${"0".repeat(selectedCountry.length)}`}
                        className={cn(
                          "w-full border-2 rounded-r-2xl pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all",
                          errors.phone
                            ? "border-rose-500/50 bg-rose-50/10 border-l-0"
                            : "bg-slate-50 dark:bg-slate-800 border-transparent focus:border-indigo-500/20"
                        )}
                      />
                    </div>
                    {formData.phone.length > selectedCountry.code.length && formData.phone.length < selectedCountry.code.length + selectedCountry.length && (
                      <p className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 pointer-events-none">
                        {formData.phone.length - selectedCountry.code.length}/{selectedCountry.length}
                      </p>
                    )}
                  </div>
                </div>

                {/* Domain Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Domain / Department
                  </label>
                  <div className="relative group">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      value={formData.domain}
                      onChange={(e) => {
                        setFormData({ ...formData, domain: e.target.value });
                        if (errors.domain) setErrors({ ...errors, domain: false });
                      }}
                      placeholder="e.g. Web Development"
                      className={cn(
                        "w-full bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all",
                        errors.domain ? "border-rose-500/50 bg-rose-50/10" : "border-transparent focus:border-indigo-500/20"
                      )}
                    />
                  </div>
                </div>

                {/* Joining Date Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Joining Date
                  </label>
                  <div className="relative group">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      type="date"
                      value={formData.joiningDate}
                      onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Completion Date Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Ending Date
                  </label>
                  <div className="relative group">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                      type="date"
                      value={formData.completionDate}
                      onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-indigo-500/20 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-medium text-slate-900 dark:text-white outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Gender Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
                    Gender
                  </label>
                  <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl gap-1">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, gender: 'Male'})}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                        formData.gender === 'Male' ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                      )}
                    >
                      Male
                    </button>
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, gender: 'Female'})}
                      className={cn(
                        "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
                        formData.gender === 'Female' ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                      )}
                    >
                      Female
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-6 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingId(null);
                  }}
                  className="flex-1 px-6 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-white/5 rounded-2xl font-bold transition-all hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <>{editingId ? 'Update Profile' : 'Create Intern Profile'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Intern Profile View Modal - Professional Version */}
      {viewingIntern !== null && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-3xl animate-in fade-in duration-500">
          <div className="bg-white dark:bg-slate-900 w-full max-w-6xl h-[85vh] rounded-[3.5rem] shadow-2xl border border-white/5 overflow-hidden flex flex-col md:flex-row animate-in slide-in-from-bottom-10 duration-700">

            {/* Profile Sidebar */}
            <div className="w-full md:w-96 bg-slate-50 dark:bg-white/[0.02] border-r border-slate-100 dark:border-white/5 flex flex-col p-8 md:p-12 overflow-y-auto">
              <div className="flex-1 flex flex-col items-center text-center min-h-0">
                <div className="relative group mb-8">
                  <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-[3rem] blur-2xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
                  <div className="relative w-40 h-40 rounded-[2.5rem] bg-white dark:bg-slate-800 border-8 border-white dark:border-slate-900 shadow-2xl flex items-center justify-center overflow-hidden">
                    {viewingIntern.profileImage ? (
                      <img
                        src={viewingIntern.profileImage}
                        alt={viewingIntern.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-6xl font-black text-indigo-600 dark:text-indigo-400 italic">
                        {viewingIntern.name?.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-none mb-1">
                  {viewingIntern.name || "Loading..."}
                </h2>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 rounded-full text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-10">
                  {viewingIntern.internCode}
                </div>

                <div className="w-full space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-white/5">
                    <span className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">Account Status</span>
                    <span className={cn(
                      "px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest",
                      viewingIntern.status === "active" ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                    )}>{viewingIntern.status}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-800/50 rounded-2xl shadow-sm border border-slate-100 dark:border-white/5">
                    <span className="text-[12px] font-bold text-slate-400 uppercase tracking-widest">Specialization</span>
                    <span className="text-[15px] font-bold text-slate-900 dark:text-white tracking-tighter italic">{viewingIntern.domain || "Standard"}</span>
                  </div>

                </div>
              </div>

              <div className="pt-10 mt-16 flex flex-col gap-3 shrink-0">
                <button
                  onClick={() => updateStatus(viewingIntern.id, viewingIntern.status === 'active' ? 'inactive' : 'active')}
                  className={cn(
                    " w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 border shadow-sm hover:scale-[1.02] active:scale-[0.98]",
                    viewingIntern.status === 'active'
                      ? "bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 border-rose-100 dark:border-rose-800/50 hover:bg-rose-100"
                      : "bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/50 hover:bg-emerald-100"
                  )}
                >
                  {viewingIntern.status === 'active' ? <AlertTriangle size={14} /> : <ShieldCheck size={14} />}
                  {viewingIntern.status === 'active' ? 'Inactive Account' : 'Active Account'}
                </button>
                <Link
                  href={`/admin/interns/${viewingIntern.id}/certificate`}
                  className="w-full py-4 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-3 border border-indigo-100 dark:border-indigo-500/20 shadow-sm hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Award size={14} />
                  Generate Certificate
                </Link>
                <button
                  onClick={() => {
                    setDeleteConfirmId(viewingIntern.id);
                  }}
                  className="w-full py-4 bg-rose-50/10 hover:bg-rose-50 dark:bg-rose-900/5 dark:hover:bg-rose-900/20 text-rose-500 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all border border-rose-100/50 hover:border-rose-200 dark:border-rose-900/30 flex items-center justify-center gap-3 shadow-sm hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Trash2 size={14} />
                  Delete Account
                </button>
              </div>
            </div>

            {/* Main Profile Feed */}
            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 relative min-h-0">

              {/* Top Navigation */}
              <div className="p-10 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl z-10 border-b border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <IdCard size={16} className="text-indigo-600" />
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Intern Profile</span>
                  </div>
                  <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                  <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic font-mono">ID: {viewingIntern.id?.toString().padStart(6, '0')}</p>
                </div>
                <button
                  onClick={() => setViewingIntern(null)}
                  className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-2xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-14 space-y-14">
                {isViewLoading ? (
                  <div className="h-full flex flex-col items-center justify-center gap-6 opacity-30 text-indigo-600">
                    <Loader2 className="w-20 h-20 animate-spin" />
                    <p className="text-[11px] font-bold uppercase tracking-[0.5em]">Loading details...</p>
                  </div>
                ) : (
                  <div className="space-y-16 animate-in fade-in slide-in-from-bottom-5 duration-700">

                    {/* Core Metrics Bento */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-3xl rounded-full translate-x-12 -translate-y-12"></div>
                        <Activity className="w-8 h-8 text-indigo-600 mb-6" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Tasks</p>
                        <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter">{viewingIntern._count?.tasks || 0}</h3>
                        <div className="w-12 h-1 bg-indigo-600 mt-6 rounded-full group-hover:w-full transition-all duration-700"></div>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 relative overflow-hidden group">
                        <ClipboardCheck className="w-8 h-8 text-emerald-600 mb-6" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Attendance Records</p>
                        <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter">{viewingIntern._count?.attendances || 0}</h3>
                        <div className="w-12 h-1 bg-emerald-600 mt-6 rounded-full group-hover:w-full transition-all duration-700"></div>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2.5rem] border border-slate-100 dark:border-white/5 relative overflow-hidden group">
                        <Target className="w-8 h-8 text-fuchsia-600 mb-6" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Awards</p>
                        <h3 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tighter">{viewingIntern._count?.accomplishments || 0}</h3>
                        <div className="w-12 h-1 bg-fuchsia-600 mt-6 rounded-full group-hover:w-full transition-all duration-700"></div>
                      </div>
                    </div>

                    {/* Personal Detail Block */}
                    <div className="space-y-8">
                      <div className="flex items-center gap-4">
                        <User className="text-indigo-600" size={20} />
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white uppercase tracking-tight">Personal Details</h4>
                        <div className="flex-1 h-px bg-slate-100 dark:bg-white/5"></div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12 pl-4">
                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Mail size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email Address</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{viewingIntern.email}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Phone size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phone Number</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{viewingIntern.phone || "Not provided"}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Calendar size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Joining Date</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {viewingIntern.joiningDate ? new Date(viewingIntern.joiningDate).toLocaleDateString('en-US', { dateStyle: 'full' }) : "Not set"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Calendar size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Ending Date</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {viewingIntern.completionDate ? new Date(viewingIntern.completionDate).toLocaleDateString('en-US', { dateStyle: 'full' }) : "Ongoing"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Hash size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Intern Code</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white tracking-[0.2em]">{viewingIntern.internCode}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <Briefcase size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Specialization</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">{viewingIntern.domain || "Standard"}</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-5">
                          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-600 transition-all">
                            <ShieldCheck size={18} />
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Account Status</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{viewingIntern.status || "Unknown"}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Action Bar */}
                    <div className="pt-10 flex items-center justify-between border-t border-slate-100 dark:border-white/5 opacity-50 hover:opacity-100 transition-all">
                      <div className="flex items-center gap-6">
                        <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest">
                          <Printer size={16} />
                          Print Records
                        </button>
                        <button className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest">
                          <Download size={16} />
                          Export Records
                        </button>
                      </div>
                      <p className="text-[9px] font-bold text-slate-300 uppercase tracking-[0.3em]">Confidential • Manage Interns Tool v3.1</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deletion Confirmation Card */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center bg-slate-950/90 backdrop-blur-3xl p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[3rem] shadow-2xl border border-white/5 p-12 text-center animate-in zoom-in-95 duration-500 relative overflow-hidden">

            <div className="w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-3xl flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto mb-8 shadow-inner relative">
              <div className="absolute inset-0 bg-rose-500/10 rounded-3xl animate-ping opacity-20"></div>
              <AlertTriangle className="w-12 h-12 relative z-10" />
            </div>

            <div className="mb-10 text-center">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Delete Intern?</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Warning: This action will permanently remove the intern and erase all historical work records. This cannot be undone.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={deleteIntern}
                className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-rose-500/30 transition-all active:scale-[0.98]"
              >
                Delete Permanently
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-white/5 rounded-2xl font-bold uppercase tracking-widest text-[10px] hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-black"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Certificate Modal */}
      {isCertificateModalOpen && certData && (
        <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-start p-8 bg-slate-950/80 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto">
          <div className="w-full max-w-5xl space-y-12 flex flex-col items-center">

            {/* Certificate Viewer Controls */}
            <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-8 py-4 rounded-3xl shadow-2xl shrink-0">
              <button
                onClick={() => setIsCertificateModalOpen(false)}
                className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all"
              >
                <X size={14} /> Close
              </button>
              <div className="w-px h-6 bg-white/10"></div>
              <button
                onClick={() => {
                  const url = `${window.location.origin}/verify/${certData.internCode}`;
                  navigator.clipboard.writeText(url);
                  setIsCopying(true);
                  setTimeout(() => setIsCopying(false), 2000);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all"
              >
                {isCopying ? <Check size={14} className="text-emerald-400" /> : <LinkIcon size={14} />}
                {isCopying ? "Copied!" : "Copy Link"}
              </button>
              <div className="w-px h-6 bg-white/10"></div>
              
              {/* Gender Toggle */}
              <div className="flex bg-white/10 p-1 rounded-2xl gap-1">
                <button 
                  onClick={() => setCertData({...certData, gender: 'Mr.'})}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                    certData.gender === 'Mr.' ? "bg-white text-slate-900 shadow-xl" : "text-white/60 hover:text-white"
                  )}
                >
                  Male
                </button>
                <button 
                  onClick={() => setCertData({...certData, gender: 'Ms.'})}
                  className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                    certData.gender === 'Ms.' ? "bg-white text-slate-900 shadow-xl" : "text-white/60 hover:text-white"
                  )}
                >
                  Female
                </button>
              </div>
              <div className="w-px h-6 bg-white/10"></div>
              <div className="px-4 py-2 bg-indigo-500/10 rounded-xl flex flex-col items-center">
                <p className="text-[7px] font-black uppercase text-indigo-400 tracking-widest pl-0.5">Target Recipient Email Address</p>
                <p className="text-[10px] font-bold text-white tracking-tight">{certData.email}</p>
              </div>
              <button
                onClick={async () => {
                  setIsSending(true);
                  try {
                    const res = await fetch("/api/admin/certificate/send", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        internEmail: certData.email,
                        internName: certData.name,
                        internCode: certData.internCode,
                        domain: certData.domain
                      }),
                    });

                    const data = await res.json();
                    if (res.ok) {
                      setSentSuccess(true);
                      setTimeout(() => setSentSuccess(false), 3000);
                    } else {
                      alert(`Server Error: ${data.error || "Unknown response"}`);
                    }
                  } catch (err: any) {
                    console.error("SEND_ERROR:", err);
                    alert(`Network Error: ${err.message || "Failed to reach server"}`);
                  } finally {
                    setIsSending(false);
                  }
                }}
                disabled={isSending || sentSuccess}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] shadow-2xl shadow-emerald-500/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSending ? <Loader2 size={14} className="animate-spin" /> : sentSuccess ? <Check size={14} /> : <Send size={14} />}
                {isSending ? "Sending Content..." : sentSuccess ? "Delivered!" : "Send to Email"}
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all"
              >
                <Download size={16} /> Download PDF Certificate
              </button>
              <div className="w-px h-6 bg-white/10"></div>
              <Link
                href={`/admin/interns/${viewingIntern?.id}/certificate`}
                className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all"
              >
                <Edit3 size={14} /> Open in Full Editor
              </Link>
            </div>

            <div className="w-full flex justify-center pb-20">
              <div id="certificate-canvas" className="origin-top scale-[0.5] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.8] xl:scale-[0.9] 2xl:scale-100 transition-transform shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                <Certificate {...certData} />
              </div>
            </div>

            <div className="h-20"></div> {/* Bottom Spacer */}
          </div>
        </div>
      )}
    </div>
  );
}
