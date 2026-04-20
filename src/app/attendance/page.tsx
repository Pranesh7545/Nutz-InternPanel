"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { useAttendance } from "@/context/AttendanceContext";
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  startOfDay,
  isSameMonth, 
  isSameDay, 
  isSameYear,
  eachDayOfInterval, 
  isBefore,
  isToday,
  startOfToday
} from "date-fns";
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, CalendarDays, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AttendancePage() {
  const { sessions, leaves, loading } = useAttendance();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [holidays, setHolidays] = useState<any[]>([]);

  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        const res = await fetch("/api/admin/holidays");
        const data = await res.json();
        if (data.holidays) setHolidays(data.holidays);
      } catch (err) {
        console.error(err);
      }
    };
    fetchHolidays();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getDayStatus = (day: Date) => {
    const dayStr = format(day, "yyyy-MM-dd");
    const today = new Date();
    
    // Check for holiday first (it overrides everything)
    const holiday = holidays.find(h => format(new Date(h.date), "yyyy-MM-dd") === dayStr);
    if (holiday) return { type: "holiday", reason: holiday.reason };

    const hasSession = sessions.some(s => s.date === dayStr);
    if (hasSession) return { type: "present" };

    const isOnLeave = leaves.some(l => 
      l.status === "approved" && 
      (isSameDay(day, new Date(l.startDate)) || isSameDay(day, new Date(l.endDate)) || (isBefore(new Date(l.startDate), day) && isBefore(day, new Date(l.endDate))))
    );
    if (isOnLeave) return { type: "leave" };
    
    const isPastOrToday = isBefore(startOfDay(day), startOfDay(today)) || isSameDay(day, today);
    if (isPastOrToday) return { type: "absent" };
    
    return { type: "future" };
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col">
      <Header />
      
      <div className="flex-1 p-8 space-y-8 max-w-7xl mx-auto w-full">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Attendance Calendar</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Review your track record and present days.</p>
          </div>
          
          <div className="flex items-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-1 shadow-sm">
            <button 
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-500" />
            </button>
            <span className="px-6 font-bold text-slate-700 dark:text-slate-200 min-w-[160px] text-center">
              {format(currentMonth, "MMMM yyyy")}
            </span>
            <button 
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-slate-500" />
            </button>
          </div>
        </header>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {/* Calendar Header */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {days.map((day, idx) => {
              const status = getDayStatus(day);
              const isCurrentMonth = isSameMonth(day, monthStart);
              
              return (
                <div 
                  key={day.toString()} 
                  className={cn(
                    "min-h-[120px] p-4 border-b border-r border-slate-100 dark:border-slate-800 transition-all duration-300 relative group",
                    !isCurrentMonth && "bg-slate-50/30 dark:bg-slate-900/10 opacity-40",
                    isCurrentMonth && "hover:bg-slate-50/50 dark:hover:bg-slate-800/30",
                    status.type === "present" && "bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20",
                    status.type === "leave" && "bg-amber-50/50 dark:bg-amber-900/10 hover:bg-amber-100/50 dark:hover:bg-amber-900/20",
                    status.type === "holiday" && "bg-indigo-50/50 dark:bg-indigo-900/10 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/20"
                  )}
                >
                  <span className={cn(
                    "text-sm font-bold",
                    isToday(day) ? "text-indigo-600 dark:text-indigo-400 underline decoration-2 underline-offset-4" : "text-slate-400 dark:text-slate-500"
                  )}>
                    {format(day, "d")}
                  </span>

                  <div className="mt-4">
                    {status.type === "holiday" && (
                      <div className="flex flex-col items-center gap-1 animate-in zoom-in-50 duration-500">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shadow-sm shadow-indigo-500/20">
                          <Gift className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-tighter text-indigo-600/70 dark:text-indigo-400/70 text-center line-clamp-1">{status.reason || "Holiday"}</span>
                      </div>
                    )}
                    {status.type === "present" && (
                      <div className="flex flex-col items-center gap-1 animate-in zoom-in-50 duration-500">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-sm shadow-emerald-500/20">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-tighter text-emerald-600/70 dark:text-emerald-400/70">Present</span>
                      </div>
                    )}
                    {status.type === "absent" && (
                      <div className="flex flex-col items-center gap-1 animate-in zoom-in-50 duration-500">
                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shadow-sm shadow-red-500/20">
                          <XCircle className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-tighter text-red-600/70 dark:text-red-400/70">Absent</span>
                      </div>
                    )}
                    {status.type === "leave" && (
                      <div className="flex flex-col items-center gap-1 animate-in zoom-in-50 duration-500">
                        <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-sm shadow-amber-500/20">
                          <CalendarDays className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-tighter text-amber-600/70 dark:text-amber-400/70">On Leave</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-8 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm w-full lg:w-fit">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-lg bg-indigo-100 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50"></div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Company Holiday</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-lg bg-emerald-100 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50"></div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Present (Session Logged)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-lg bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50"></div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Absent (No Session)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-lg bg-amber-100 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50"></div>
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Approved Leave</span>
          </div>
        </div>
      </div>
    </div>
  );
}
