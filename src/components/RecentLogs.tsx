"use client";

import { useAttendance } from "@/context/AttendanceContext";
import { format, differenceInSeconds } from "date-fns";
import {
  History,
  CheckCircle2,
  Clock,
  ArrowRight,
  MoreVertical
} from "lucide-react";
import { cn } from "@/lib/utils";

export function RecentLogs() {
  const { sessions } = useAttendance();

  const sortedSessions = [...sessions].sort((a, b) =>
    new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime()
  ).slice(0, 5);

  const formatDuration = (start: string, end: string | null) => {
    if (!end) return "Active...";
    const seconds = differenceInSeconds(new Date(end), new Date(start));
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8 px-2 sm:px-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl">
            <History className="w-5 h-5" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Activity</h3>
        </div>
        <button className="text-xs sm:text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0">View All</button>
      </div>

      <div className="space-y-4">
        {sortedSessions.length === 0 ? (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500 italic">
            No activity logs found yet.
          </div>
        ) : (
          sortedSessions.map((session) => (
            <div
              key={session.id}
              className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700 gap-4 sm:gap-0"
            >
              <div className="flex items-center gap-4 sm:gap-5">
                <div className={cn(
                  "w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-2xl transition-colors",
                  session.checkOut
                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400"
                    : "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400 animate-pulse"
                )}>
                  {session.checkOut ? <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" /> : <Clock className="w-5 h-5 sm:w-6 sm:h-6" />}
                </div>

                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm sm:text-base">
                    {format(new Date(session.date), "MMM do, yyyy")}
                  </h4>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                      {format(new Date(session.checkIn), "hh:mm a")}
                    </span>
                    <ArrowRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
                    <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                      {session.checkOut ? format(new Date(session.checkOut), "hh:mm a") : "Active"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-700/50">
                <div className="sm:text-right">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">Duration</span>
                  <span className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatDuration(session.checkIn, session.checkOut)}
                  </span>
                </div>
                <button className="p-2 text-slate-400 hover:bg-white dark:hover:bg-slate-700 rounded-xl transition-all sm:opacity-0 sm:group-hover:opacity-100 shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-600">
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
