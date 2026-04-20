"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Bell,
  User,
  MessageSquare,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  X,
  CalendarCheck,
  Menu
} from "lucide-react";
import { useSidebar } from "@/context/SidebarContext";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  type: string;
  href: string;
}

export function Header() {
  const [user, setUser] = useState<{ id: string; name: string; role: string; profileImage?: string } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasUnseen, setHasUnseen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const lastCount = useRef(0);
  const { toggle } = useSidebar();

  // Sync hasUnseen with notifications count (only on increase)
  useEffect(() => {
    if (notifications.length > lastCount.current) {
      setHasUnseen(true);
    }
    lastCount.current = notifications.length;
    if (notifications.length === 0) setHasUnseen(false);
  }, [notifications.length]);

  useEffect(() => {
    setMounted(true);
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.user) {
            let userData = data.user;
            // If intern, fetch full profile for image
            if (data.user.role === "intern") {
                const internRes = await fetch("/api/intern");
                if (internRes.ok) {
                    const internData = await internRes.json();
                    userData = { ...userData, profileImage: internData.profileImage };
                }
            }
            setUser(userData);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    fetchUser();

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (mounted && user) {
      async function fetchNotifications() {
        try {
          const res = await fetch("/api/notifications");
          if (res.ok) {
            const data = await res.json();
            setNotifications(data.notifications || []);
          }
        } catch (err) {
          console.error(err);
        }
      }
      fetchNotifications();
      // Poll every 30 seconds for new alerts
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [mounted, user]);

  const markAsRead = async (id: number) => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleNotifications = () => {
    const newState = !showNotifications;
    setShowNotifications(newState);
    if (newState) {
      setHasUnseen(false);
    }
  };

  return (
    <header className="h-16 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md sticky top-0 z-40 px-4 md:px-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggle}
          className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        {/* Placeholder for potential breadcrumbs or page title */}
      </div>

      <div className="flex items-center gap-4">
        {/* Notification Bell Section */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleNotifications}
            className={cn(
              "p-2.5 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative transition-all duration-300 group shadow-sm ring-1 ring-inset ring-transparent hover:ring-slate-200 dark:hover:ring-slate-700",
              showNotifications && "bg-slate-100 dark:bg-slate-800 ring-slate-200 dark:ring-slate-700"
            )}
            id="notification-bell-btn"
          >
            <Bell className={cn("w-5 h-5 transition-transform duration-500", showNotifications ? "scale-90" : "group-hover:rotate-12")} />
            {notifications.length > 0 && hasUnseen && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 border border-white dark:border-slate-900"></span>
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="fixed sm:absolute right-4 sm:right-0 left-4 sm:left-auto top-20 sm:top-full mt-2 w-auto sm:w-96 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-[2rem] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300 z-50 ring-1 ring-slate-900/5">
              <div className="p-5 border-b border-slate-50 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex flex-col">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Notifications</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.15em]">{notifications.length} New</p>
                    {notifications.length > 0 && (
                      <button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            const res = await fetch("/api/notifications", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({})
                            });
                            if (res.ok) setNotifications([]);
                          } catch (err) { console.error(err); }
                        }}
                        className="text-[10px] font-bold text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-colors"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[400px] overflow-y-auto scrollbar-hide py-2">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center animate-pulse">
                    <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                      <Clock className="w-6 h-6 text-slate-300 dark:text-slate-700" />
                    </div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-600 uppercase tracking-widest">No new notifications.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-50 dark:divide-slate-800/20">
                    {notifications.map((notif) => (
                      <Link
                        key={notif.id}
                        href={notif.href}
                        onClick={() => markAsRead(notif.id)}
                        className="flex p-5 gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all group relative"
                      >
                        <div className={cn(
                          "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 shadow-sm",
                          (notif.type === "request" || notif.type === "support_update" || notif.type === "response") && "bg-orange-50 text-orange-600 dark:bg-orange-900/10 dark:text-orange-400",
                          (notif.type === "leave" || notif.type === "leave_update") && "bg-blue-50 text-blue-600 dark:bg-blue-900/10 dark:text-blue-400",
                          notif.type === "task" && "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/10 dark:text-emerald-400"
                        )}>
                          {(notif.type === "request" || notif.type === "support_update" || notif.type === "response") ? <MessageSquare className="w-5 h-5" /> : 
                           (notif.type === "leave" || notif.type === "leave_update") ? <CalendarCheck className="w-5 h-5" /> :
                           <CheckCircle2 className="w-5 h-5" />}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight leading-none">{notif.title}</h4>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight shrink-0">{formatDistanceToNow(new Date(notif.time), { addSuffix: true })}</span>
                          </div>
                          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1 italic pr-2 font-medium">"{notif.message}"</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href={user?.role === "admin" ? "/admin/requests" : "/support"}
                className="block p-5 text-center text-[10px] font-bold text-slate-400 hover:text-indigo-600 border-t border-slate-50 dark:border-slate-800 transition-colors uppercase tracking-[0.2em]"
                onClick={() => setShowNotifications(false)}
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>

        {/* User Identity Section */}
        <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
          <div className="text-right flex flex-col justify-center">
            <span className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-none">
              {mounted && user ? user.name : "Loading..."}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest mt-0.5">
              {mounted && user ? user.role : "User"}
            </span>
          </div>
          <Link href="/profile" className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-800 dark:from-indigo-600 dark:to-indigo-500 flex items-center justify-center text-white shadow-md ring-2 ring-white dark:ring-slate-900 transition-all active:scale-95 hover:shadow-indigo-500/20 hover:shadow-xl cursor-pointer group overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5 group-hover:scale-110 transition-transform duration-500" />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
