"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { User, Mail, Phone, Briefcase, Calendar, Hash, Lock, ShieldCheck, AlertCircle, CheckCircle2, Eye, EyeOff, Camera, UploadCloud } from "lucide-react";
import { format } from "date-fns";

export default function ProfilePage() {
  const [intern, setIntern] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [isChanging, setIsChanging] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("/api/intern");
        if (res.ok) setIntern(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setStatus({ type: 'error', message: "New passwords don't match" });
      return;
    }

    setIsChanging(true);
    setStatus(null);

    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwords.current,
          newPassword: passwords.new,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({ type: 'success', message: "Password updated successfully!" });
        setPasswords({ current: "", new: "", confirm: "" });
      } else {
        setStatus({ type: 'error', message: data.error || "Failed to update password" });
      }
    } catch (err) {
      setStatus({ type: 'error', message: "An error occurred. Please try again." });
    } finally {
      setIsChanging(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
        setStatus({ type: 'error', message: "Please select an image file" });
        return;
    }
    if (file.size > 2 * 1024 * 1024) { // 2MB limit
        setStatus({ type: 'error', message: "Image size must be less than 2MB" });
        return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result as string;
      setIsUploading(true);
      setStatus(null);

      try {
        const res = await fetch("/api/intern/profile-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image }),
        });

        const data = await res.json();
        if (res.ok) {
          setIntern({ ...intern, profileImage: base64Image });
          setStatus({ type: 'success', message: "Profile picture updated!" });
        } else {
          setStatus({ type: 'error', message: data.error || "Upload failed" });
        }
      } catch (err) {
        setStatus({ type: 'error', message: "Error uploading image" });
      } finally {
        setIsUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col pb-20">
      <div className="flex-1 max-w-6xl mx-auto w-full px-6 pt-12">
        {/* Profile Header Block */}
        <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl shadow-slate-200/40 dark:shadow-none border border-white dark:border-slate-800 p-12 mb-10 overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          
          <div className="flex flex-col md:flex-row items-center gap-12 relative z-10">
            {/* Large Avatar Section */}
            <div className="relative">
              <div className="w-48 h-48 rounded-[3.5rem] bg-gradient-to-tr from-indigo-500 via-indigo-600 to-violet-600 p-1.5 shadow-2xl shadow-indigo-500/30">
                <div className="w-full h-full rounded-[3.2rem] bg-white dark:bg-slate-800 overflow-hidden flex items-center justify-center relative group/avatar">
                  {intern?.profileImage ? (
                    <img src={intern.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                       <User className="w-16 h-16 text-slate-300 dark:text-slate-600" />
                       <span className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Upload Profile</span>
                    </div>
                  )}
                  
                  {/* Persistent Photo Actions */}
                  <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-all duration-300 backdrop-blur-[2px]">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white text-slate-900 p-3 rounded-2xl shadow-xl hover:scale-110 active:scale-95 transition-all mb-2"
                      title="Upload New Photo"
                    >
                      <Camera className="w-6 h-6" />
                    </button>
                    <span className="text-white text-xs font-black uppercase tracking-widest">Update Photo</span>
                  </div>

                  {isUploading && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 flex items-center justify-center z-20">
                      <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*"
              />
            </div>

            <div className="text-center md:text-left space-y-4">
              <div className="space-y-1">
                <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter italic">
                  {intern?.name}
                </h1>
                <p className="text-base font-black text-indigo-500 uppercase tracking-[0.4em]">Official Intern Profile</p>
              </div>
              
              <div className="flex flex-wrap justify-center md:justify-start gap-3">
                <span className="px-6 py-2 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-2xl text-sm font-black uppercase tracking-widest border border-indigo-100/50 dark:border-indigo-500/20">
                  {intern?.domain || "General"}
                </span>
                <span className="px-6 py-2 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-2xl text-sm font-black uppercase tracking-widest border border-slate-100 dark:border-slate-700">
                  Code: {intern?.internCode}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Information Grid */}
          <div className="lg:col-span-12 xl:col-span-7">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl shadow-slate-200/40 dark:shadow-none border border-white dark:border-slate-800 p-10 backdrop-blur-xl">
               <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50 dark:border-slate-800">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight italic">Professional Info</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Verify your credentials</p>
                  </div>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <InfoItem icon={Mail} label="Email Address" value={intern?.email} />
                <InfoItem icon={Phone} label="Phone Number" value={intern?.phone || "Not provided"} />
                <InfoItem icon={Calendar} label="Joining Date" value={intern?.joiningDate ? format(new Date(intern.joiningDate), 'MMMM dd, yyyy') : "N/A"} />
                <InfoItem icon={ShieldCheck} label="Account Status" value={intern?.status} isBadge />
              </div>
            </div>
          </div>

          {/* Security Panel */}
          <div className="lg:col-span-12 xl:col-span-5">
            <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl shadow-slate-200/40 dark:shadow-none border border-white dark:border-slate-800 p-10 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight italic">Security</h3>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Update your password</p>
                </div>
              </div>

              {status && (
                <div className={`p-5 rounded-[2rem] flex items-start gap-4 mb-8 border animate-in fade-in slide-in-from-top-4 duration-500 ${
                  status.type === 'success' 
                    ? 'bg-emerald-50/50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400' 
                    : 'bg-rose-50/50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-500/20 text-rose-700 dark:text-rose-400'
                }`}>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{status.message}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-6">
                <PasswordField label="Current" value={passwords.current} show={showPasswords.current} toggle={() => setShowPasswords({...showPasswords, current: !showPasswords.current})} onChange={(v: string) => setPasswords({...passwords, current: v})} />
                <PasswordField label="New Password" value={passwords.new} show={showPasswords.new} toggle={() => setShowPasswords({...showPasswords, new: !showPasswords.new})} onChange={(v: string) => setPasswords({...passwords, new: v})} />
                <PasswordField label="Confirm New" value={passwords.confirm} show={showPasswords.confirm} toggle={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})} onChange={(v: string) => setPasswords({...passwords, confirm: v})} />
                
                <button type="submit" disabled={isChanging} className="w-full py-5 mt-4 bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white rounded-[1.5rem] font-bold transition-all active:scale-95 disabled:opacity-50">
                  {isChanging ? "Saving..." : "Update Password"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value, isBadge = false }: any) {
  return (
    <div className="flex flex-col gap-2 group p-4 rounded-3xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all duration-300">
      <div className="flex items-center gap-2.5 text-slate-400 dark:text-slate-500 mb-0.5">
        <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs sm:text-sm font-black uppercase tracking-[0.15em] shrink-0">{label}</span>
      </div>
      {isBadge ? (
        <div className="pl-10">
          <span className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider ${
            value === 'active' 
              ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20' 
              : 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20'
          }`}>
            {value}
          </span>
        </div>
      ) : (
        <span className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-200 break-all pl-10 leading-tight">
          {value || "Not Set"}
        </span>
      )}
    </div>
  );
}

function PasswordField({ label, value, show, toggle, onChange }: any) {
  return (
    <div className="group space-y-2">
      <label className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] pl-1 group-focus-within:text-indigo-500 transition-colors">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
          <Lock className="w-4 h-4" />
        </div>
        <input 
          type={show ? "text" : "password"}
          required
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-12 pr-12 py-4.5 bg-slate-50 dark:bg-slate-800/50 border-2 border-transparent rounded-2xl text-slate-900 dark:text-white font-bold text-sm focus:bg-white dark:focus:bg-slate-800 focus:ring-0 focus:border-indigo-500/50 transition-all placeholder:text-slate-400 tracking-wider"
          placeholder="••••••••••••"
        />
        <button 
          type="button"
          onClick={toggle}
          className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-indigo-500 transition-colors active:scale-90"
        >
          {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
