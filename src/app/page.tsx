import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Header } from "@/components/Header";
import { AttendanceCard } from "@/components/AttendanceCard";
import { RecentLogs } from "@/components/RecentLogs";
import {
  BarChart3,
  CheckCircle2,
  Hourglass,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

export default async function Home() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Enforce role-based separation
  if (session?.user?.role === "admin") {
    redirect("/admin/dashboard");
  }

  const intern = await db.intern.findUnique({
    where: { email: session.user.email },
    include: { tasks: true }
  });

  if (!intern) {
    redirect("/login");
  }

  const totalTasks = intern.tasks.length;
  const completedTasks = intern.tasks.filter(t => t.status === 'completed' || t.status === 'approved').length;
  const pendingTasks = totalTasks - completedTasks;
  const activeProject = intern.domain || "N/A";

  const KPI_DATA = [
    { label: "Total Tasks", value: totalTasks.toString(), icon: BarChart3, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-900/30" },
    { label: "Completed", value: completedTasks.toString(), icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-900/30" },
    { label: "Pending", value: pendingTasks.toString(), icon: Hourglass, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-900/30" },
    { label: "Active Project", value: activeProject, icon: AlertCircle, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-900/30" },
  ];
  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col">
      <Header />

      <div className="flex-1 p-4 sm:p-8 space-y-8 max-w-7xl mx-auto w-full">
        <header>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-whiteTracking-tight">Welcome back!</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Check in to start your work day and log your progress.</p>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {KPI_DATA.map((kpi) => (
            <div key={kpi.label} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-4 group hover:shadow-md transition-shadow">
              <div className={`p-3 rounded-2xl ${kpi.bg} ${kpi.color} group-hover:scale-110 transition-transform`}>
                <kpi.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 mb-1 leading-none">{kpi.label}</p>
                <p className={cn(
                  "font-black text-slate-900 dark:text-slate-100 tracking-tight leading-none",
                  kpi.label === "Active Project" ? "text-xl line-clamp-2" : "text-2xl"
                )}>{kpi.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Main Logic: Clocking In/Out */}
        <AttendanceCard />

        {/* List of Recent Activity */}
        <RecentLogs />
      </div>
    </div>
  );
}
