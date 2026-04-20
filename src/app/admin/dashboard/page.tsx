import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Header } from "@/components/Header";
import { format } from "date-fns";
import { Users, ClipboardList, Calendar, Bell, TrendingUp } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { HolidayManager } from "@/components/HolidayManager";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getSession();
  
  if (!session || session.user.role !== "admin") {
    redirect("/login");
  }

  // Fetch some stats for the admin
  const internCount = await db.intern.count();
  const activeAttendances = await db.attendance.count({
    where: { 
      date: new Date(format(new Date(), "yyyy-MM-dd")),
    }
  });

  // Fetch stats for tasks and notifications
  const openTasks = await db.task.count({ where: { status: "pending" } });
  const pendingRequests = await db.supportRequest.count({ where: { status: "pending" } });

  // Fetch holidays for the current week
  const holidays = await db.holiday.findMany();

  // Calculation for the current week (Monday to Friday)
  const today = new Date();
  const todayStr = format(today, "yyyy-MM-dd");
  const dayOfWeek = today.getDay(); // 0 (Sun) to 6 (Sat)
  const diffToMonday = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
  const monday = new Date(today);
  monday.setDate(diffToMonday);
  monday.setHours(0,0,0,0);

  const weekDays = [];
  for(let i=0; i<5; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    weekDays.push(day);
  }

  const weeklyStats = await Promise.all(weekDays.map(async (day) => {
    const dateStr = format(day, "yyyy-MM-dd");
    const holiday = holidays.find(h => format(new Date(h.date), "yyyy-MM-dd") === dateStr);
    
    if (holiday) {
      return {
        label: day.toLocaleDateString('en-US', { weekday: 'long' }),
        date: dateStr,
        isToday: dateStr === todayStr,
        isHoliday: true,
        reason: holiday.reason
      };
    }

    const count = await db.attendance.count({
      where: {
        date: new Date(dateStr)
      }
    });

    return {
      label: day.toLocaleDateString('en-US', { weekday: 'long' }),
      date: dateStr,
      count,
      isToday: dateStr === todayStr,
      isHoliday: false
    };
  }));

  const totalPossible = internCount * 5;
  const totalActual = weeklyStats.reduce((acc, curr) => acc + (curr.isHoliday ? 0 : (curr.count || 0)), 0);
  const holidayCount = weeklyStats.filter(s => s.isHoliday).length;
  // Adjusted possible to exclude holidays
  const adjustedPossible = internCount * (5 - holidayCount);
  const avgAttendance = adjustedPossible > 0 ? Math.round((totalActual / adjustedPossible) * 100) : 0;
  const targetAttendance = 80;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header />
      
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">Welcome back, {session.user.name}.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-white/5 shadow-sm">
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Total Interns</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{internCount}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-white/5 shadow-sm">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Present Today</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{activeAttendances}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-white/5 shadow-sm">
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-4">
              <ClipboardList className="w-6 h-6" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Open Tasks</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{openTasks}</h3>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-200 dark:border-white/5 shadow-sm">
            <div className="w-12 h-12 bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mb-4">
              <Bell className="w-6 h-6" />
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider">Support</p>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">{pendingRequests}</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Hero Card */}
          <div className="lg:col-span-2 order-1">
            <div className="bg-indigo-600 p-8 sm:p-12 rounded-[2rem] sm:rounded-[3.5rem] text-white overflow-hidden relative shadow-2xl shadow-indigo-500/20 h-full flex flex-col justify-center">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-xs font-bold uppercase tracking-widest border border-white/10">
                  Overview
                </div>
                <h2 className="text-4xl font-bold tracking-tight leading-none">
                  Portal <span className="text-indigo-200">Management</span>
                </h2>
                <p className="text-indigo-100/90 text-sm font-medium leading-relaxed max-w-lg">
                  Manage your intern workforce efficiently. Monitor attendance, track daily progress, and assign new tasks to team members.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Link 
                    href="/admin/interns" 
                    className="bg-white text-indigo-600 px-10 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-indigo-900/30 hover:scale-[1.03] active:scale-[0.98] transition-all"
                  >
                    Manage Interns
                  </Link>
                  <Link 
                    href="/admin/tasks" 
                    className="bg-indigo-500/40 hover:bg-indigo-500/60 backdrop-blur-md text-white px-10 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest active:scale-[0.98] transition-all border border-indigo-400/20"
                  >
                    Assign Tasks
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Holiday Management Integration */}
          <div className="lg:col-span-2 order-3">
             <HolidayManager />
          </div>

          {/* Attendance Progress Card */}
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-[2rem] sm:rounded-[3.5rem] border border-slate-200 dark:border-white/5 shadow-xl flex flex-col order-2">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Attendance this week
              </h3>
            </div>

            <div className="space-y-6 flex-1">
              {weeklyStats.map((stat) => (
                <div key={stat.date} className="flex items-center gap-4">
                  <span className={cn(
                    "w-24 text-sm font-semibold",
                    stat.isToday ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"
                  )}>
                    {stat.isToday ? "Today" : stat.label}
                  </span>
                  
                  {stat.isHoliday ? (
                    <div className="flex-1 flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800/50">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-widest truncate">
                        Holiday: {stat.reason}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1 h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-1000",
                            stat.isToday ? "bg-indigo-600" : "bg-indigo-400/60"
                          )}
                          style={{ width: `${internCount > 0 ? ((stat.count || 0) / internCount) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="w-10 text-right text-xs font-bold text-slate-600 dark:text-slate-300">
                        {stat.count}/{internCount}
                      </span>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-8 pt-8 border-t border-slate-100 dark:border-white/5">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Weekly avg attendance</p>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-5xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">
                  {avgAttendance}%
                </span>
                <span className={cn(
                  "text-xs font-bold flex items-center gap-1",
                  avgAttendance >= targetAttendance ? "text-emerald-500" : "text-rose-500"
                )}>
                  <TrendingUp size={12} className={avgAttendance >= targetAttendance ? "" : "rotate-180"} />
                  {avgAttendance >= targetAttendance ? "Above" : "Below"} target ({targetAttendance}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
