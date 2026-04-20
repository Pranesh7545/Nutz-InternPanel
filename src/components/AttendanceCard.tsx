"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Clock, Play, Square, FileText, ChevronRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { useAttendance } from "@/context/AttendanceContext";
import { cn } from "@/lib/utils";

export function AttendanceCard() {
  const { currentSession, checkIn, checkOut, getTodayTotal, sessions } = useAttendance();
  const [tasks, setTasks] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(new Date());
  const [holiday, setHoliday] = useState<{ reason: string } | null>(null);

  const today = getTodayTotal();

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setTime(new Date()), 1000);
    
    // Fetch today's holiday status
    const checkHoliday = async () => {
      try {
        const res = await fetch("/api/admin/holidays");
        const data = await res.json();
        if (data.holidays) {
          const todayStr = format(new Date(), "yyyy-MM-dd");
          const h = data.holidays.find((h: any) => format(new Date(h.date), "yyyy-MM-dd") === todayStr);
          if (h) setHoliday(h);
        }
      } catch (err) {
        console.error(err);
      }
    };
    checkHoliday();

    return () => clearInterval(timer);
  }, []);

  const handleCheckIn = async () => {
    if (holiday) return;
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const alreadyDone = sessions.some(s => s.date === todayStr && s.checkOut);

    if (alreadyDone) {
      setShowDisclaimer(true);
      return;
    }

    await checkIn();
  };

  const handleCheckOut = async () => {
    if (!tasks.trim()) return alert("Please mention what you did today!");
    await checkOut(tasks);
    setTasks("");
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Clock Card */}
        <div className="md:col-span-2 relative overflow-hidden bg-white dark:bg-slate-900 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
          <div className="absolute top-0 right-0 p-4 sm:p-8 text-indigo-500/10 dark:text-indigo-400/5">
            <Clock size={60} className="sm:w-[120px] sm:h-[120px]" strokeWidth={1} />
          </div>

          <div className="relative z-10 flex flex-col h-full justify-between">
            <div>
              <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">Current Time</p>
              <h2 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                {mounted ? format(time, "hh:mm:ss a") : "--:--:-- --"}
              </h2>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">
                {mounted ? format(time, "EEEE, do MMMM yyyy") : "---"}
              </p>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              {(() => {
                // Priority 0: Holiday
                if (holiday) {
                   return (
                    <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-8 py-3.5 rounded-2xl font-bold border border-amber-200 dark:border-amber-800 shadow-inner animate-pulse">
                      <Calendar className="w-5 h-5" />
                      Company Holiday: {holiday.reason}
                    </div>
                  );
                }

                // Determine the state based on context
                const todayStr = format(new Date(), "yyyy-MM-dd");
                const todaySession = sessions.find(s => s.date === todayStr);
                const isFinishedToday = todaySession && !!todaySession.checkOut;

                // Priority 1: If there is an ACTIVE session in progress, show CHECK OUT
                if (currentSession) {
                  return (
                    <button
                      onClick={() => setShowModal(true)}
                      className="group flex items-center gap-3 bg-red-500 hover:bg-red-600 text-white px-8 py-3.5 rounded-2xl font-semibold transition-all hover:shadow-lg hover:shadow-red-500/30 active:scale-95"
                    >
                      <div className="bg-white/20 p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                        <Square className="w-4 h-4 fill-current" />
                      </div>
                      Check Out
                    </button>
                  );
                }

                // Priority 2: If no active session, but they already finished today, show COMPLETED
                if (isFinishedToday) {
                  return (
                    <div className="flex items-center gap-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-8 py-3.5 rounded-2xl font-bold border border-emerald-200 dark:border-emerald-800 shadow-inner">
                      <CheckCircle2 className="w-5 h-5" />
                      Day Completed!
                    </div>
                  );
                }

                // Priority 3: Otherwise (no session, not finished), show CHECK IN
                return (
                  <button
                    onClick={handleCheckIn}
                    className="group flex items-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-2xl font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-95"
                  >
                    <div className="bg-white/20 p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                      <Play className="w-4 h-4 fill-current" />
                    </div>
                    Check In
                  </button>
                );
              })()}

              {currentSession && (
                <div className="px-6 py-3.5 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800 rounded-2xl">
                  <span className="text-indigo-600 dark:text-indigo-400 font-medium text-base">Checked in at {format(new Date(currentSession.checkIn), "hh:mm a")}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Today's Progress Card (The "Other Method") */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col items-center justify-center border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none min-h-[300px]">
          <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
            <h3 className="text-slate-900 dark:text-white font-bold text-lg">Work Hours</h3>
              <div className={cn(
                "px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider",
                currentSession ? "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 animate-pulse" : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              )}>
                {currentSession ? "Active Now" : "Inactive"}
              </div>
          </div>

          <div className="relative flex items-center justify-center mt-4">
            {/* SVG Radial Progress */}
            <svg className="w-48 h-48 transform -rotate-90">
              {/* Background Circle */}
              <circle
                cx="96"
                cy="96"
                r="88"
                stroke="currentColor"
                strokeWidth="12"
                fill="transparent"
                className="text-slate-100 dark:text-slate-800"
              />
              {/* Progress Circle (Only after mount) */}
              {mounted && (
                <motion.circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 88}
                  initial={{ strokeDashoffset: 2 * Math.PI * 88 }}
                  animate={{ 
                    strokeDashoffset: 2 * Math.PI * 88 * (1 - Math.min((today.totalSeconds / (8 * 3600)), 1)) 
                  }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  strokeLinecap="round"
                  fill="transparent"
                  className="text-indigo-600 dark:text-indigo-500"
                />
              )}
            </svg>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-black text-slate-900 dark:text-white tabular-nums tracking-tighter">
                {mounted ? Math.round(Math.min((today.totalSeconds / (8 * 3600)) * 100, 100)) : 0}%
              </span>
              <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
                8h Goal
              </span>
            </div>
          </div>

          <div className="w-full mt-8 grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-100 dark:border-slate-800">
              <p className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 text-center">Time Worked</p>
              <p className="text-xl font-black text-slate-900 dark:text-white tabular-nums text-center">
                {mounted ? today.hours.toString().padStart(2, '0') : "00"}h {mounted ? today.minutes.toString().padStart(2, '0') : "00"}m
              </p>
            </div>
            <div className="bg-indigo-50/50 dark:bg-indigo-900/20 rounded-2xl p-4 border border-indigo-100/50 dark:border-indigo-800/50">
              <p className="text-sm font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-wider mb-2 text-center">Remaining</p>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums text-center">
                {mounted ? (() => {
                  const remSeconds = Math.max(0, (8 * 3600) - today.totalSeconds);
                  const h = Math.floor(remSeconds / 3600);
                  const m = Math.floor((remSeconds % 3600) / 60);
                  return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m`;
                })() : "08h 00m"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 pb-0">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Daily Progress</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Briefly describe what you've done today.</p>
                </div>
              </div>

              <textarea
                value={tasks}
                onChange={(e) => setTasks(e.target.value)}
                placeholder="Mention tasks, bugs fixed, or features implemented..."
                className="w-full h-40 p-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-indigo-500 focus:ring-0 transition-all resize-none outline-none"
              />
            </div>

            <div className="p-8 flex items-center gap-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3.5 rounded-2xl font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCheckOut}
                className="flex-1 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-semibold shadow-lg shadow-indigo-500/30 transition-all active:scale-95"
              >
                Submit & Check Out
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Disclaimer Modal */}
      {showDisclaimer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300 p-8 text-center">
            <div className="w-16 h-16 bg-amber-50 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 mx-auto mb-6">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Session Ended</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8">
              You have already completed your session for today. You can only check in and check out once per day.
            </p>
            <button
              onClick={() => setShowDisclaimer(false)}
              className="w-full px-6 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-semibold transition-all active:scale-95 hover:opacity-90"
            >
              I Understand
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
