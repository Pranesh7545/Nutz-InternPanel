"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  Settings,
  LogOut,
  Users,
  Briefcase,
  FileText,
  ShieldCheck,
  ClipboardList,
  MessageSquare,
  UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/context/SidebarContext";
import { Logo } from "./Logo";
import { X } from "lucide-react";

// Menu configuration based on role
const internMenu = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: CalendarCheck, label: "Attendance", href: "/attendance" },
  { icon: FileText, label: "Tasks", href: "/tasks" },
  { icon: MessageSquare, label: "Support Requests", href: "/support" },
];

const adminMenu = [
  { icon: ShieldCheck, label: "Dashboard", href: "/admin/dashboard" },
  { icon: Users, label: "Interns", href: "/admin/interns" },
  { icon: UserPlus, label: "Admins", href: "/admin/admins" },
  { icon: ClipboardList, label: "Attendance", href: "/admin/logs" },
  { icon: MessageSquare, label: "Support", href: "/admin/requests" },
  { icon: FileText, label: "Tasks", href: "/admin/tasks" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [showConfirm, setShowConfirm] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isOpen, setIsOpen } = useSidebar();

  useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me")
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setUser(data.user);
          if (data.user.role === "admin") {
            fetch("/api/admin/requests/count")
              .then(r => r.json())
              .then(c => setUnreadCount(c.count || 0))
              .catch(() => { });
          }
        }
      })
      .catch(err => console.error("Session fetch failed", err));
  }, []);

  const handleLogout = () => {
    setShowConfirm(true);
  };

  const finalLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        localStorage.removeItem("authToken");
        window.location.href = "/login";
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!mounted) return null;

  const currentMenu = user?.role === "admin" ? adminMenu : internMenu;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[45] lg:hidden animate-in fade-in duration-300" 
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "w-72 flex flex-col bg-white dark:bg-slate-950 border-r border-slate-200/60 dark:border-slate-800/60 h-screen fixed left-0 top-0 overflow-y-auto z-[50] transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="p-8 pb-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group px-2">
            <Logo className="h-12 w-auto text-slate-900 dark:text-white transition-transform group-hover:scale-105" />
          </Link>

          <button 
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <p className="px-4 py-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em]">
            {user?.role === "admin" ? "Navigation" : "Applications"}
          </p>
          {currentMenu.map((item) => {
            const isActive = pathname === item.href;
            const isSupport = item.href === "/admin/requests";

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-base font-semibold rounded-2xl transition-all duration-300 relative group",
                  isActive
                    ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-600/10 dark:text-indigo-400 shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900/50 dark:hover:text-slate-200"
                )}
              >
                {isActive && (
                  <span className="absolute left-0 w-1 h-5 bg-indigo-600 dark:bg-indigo-400 rounded-r-full -translate-x-1" />
                )}
                <item.icon className={cn("w-[18px] h-[18px] transition-transform duration-500", isActive ? "scale-110" : "group-hover:scale-110")} />
                {item.label}

                {isSupport && unreadCount > 0 && (
                  <span className="absolute right-4 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 mt-auto">
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-sm font-bold uppercase tracking-[0.15em] text-rose-500 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 rounded-2xl transition-all border border-transparent hover:border-rose-100 group shadow-sm active:scale-95"
          >
            <span>Logout</span>
            <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </aside>

      {/* Confirmation Modal Card */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2.5rem] shadow-2xl border border-white/5 p-10 text-center animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-40 h-40 bg-red-500/5 rounded-full blur-3xl"></div>

            <div className="w-20 h-20 bg-red-50 dark:bg-red-900/30 rounded-3xl flex items-center justify-center text-red-600 dark:text-red-400 mx-auto mb-8 shadow-inner">
              <LogOut className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-3 uppercase tracking-tighter italic">Log Out?</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-10 text-sm font-semibold uppercase tracking-widest leading-relaxed">
              Are you sure you want to log out of your account?
            </p>

            <div className="space-y-3">
              <button
                onClick={finalLogout}
                className="w-full py-4.5 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-red-500/30 transition-all active:scale-[0.98]"
              >
                Log Out
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="w-full py-4.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
