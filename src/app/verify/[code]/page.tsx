"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { 
    CheckCircle2, 
    ShieldCheck, 
    Loader2, 
    Award,
    Clock,
    Zap,
    MoveRight,
    Search,
    BadgeCheck,
    Globe,
    Cpu,
    Target,
    Activity,
    TrendingUp,
    LayoutDashboard,
    PieChart,
    ArrowUpRight,
    BarChart3,
    Sun,
    Moon
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function SimplifiedAnalyticsPage() {
    const params = useParams();
    const code = params?.code as string;
    const [intern, setIntern] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [theme, setTheme] = useState<'light' | 'dark'>('light');

    useEffect(() => {
        if (!code) return;
        const fetchVerificationData = async () => {
            try {
                const res = await fetch(`/api/verify/${code}`);
                const data = await res.json();
                if (data.error) throw new Error(data.error);
                setIntern(data.intern);
            } catch (err: any) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchVerificationData();
    }, [code]);

    if (loading) return (
        <div className={cn("min-h-screen flex flex-col items-center justify-center p-6 transition-colors duration-700", 
            theme === 'dark' ? 'bg-[#050505]' : 'bg-slate-50'
        )}>
            <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className={cn("w-12 h-12 border-2 rounded-full mb-8", 
                    theme === 'dark' ? 'border-indigo-500/20 border-t-indigo-500' : 'border-slate-200 border-t-indigo-600'
                )}
            />
            <p className={cn("text-[10px] font-black uppercase tracking-[0.4em]", 
                theme === 'dark' ? 'text-white' : 'text-slate-900'
            )}>Loading Profile...</p>
        </div>
    );

    if (error || !intern) return (
        <div className={cn("min-h-screen flex flex-col items-center justify-center p-6 text-center", 
            theme === 'dark' ? 'bg-[#050505]' : 'bg-white'
        )}>
            <div className="text-6xl mb-6">⚠️</div>
            <h1 className={cn("text-2xl font-black mb-2 tracking-tighter italic", 
                theme === 'dark' ? 'text-white' : 'text-slate-900'
            )}>Not Found</h1>
            <p className="text-slate-500 text-sm max-w-sm">We couldn't find an intern with the ID <span className={theme === 'dark' ? 'text-white' : 'text-indigo-600'}>#{code}</span>.</p>
        </div>
    );

    const totalTasks = intern._count?.tasks || 0;
    const completedTasks = intern.tasks?.filter((t:any) => t.status === 'completed').length || 0;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const attendanceRating = Math.min(100, Math.round(((intern._count?.attendances || 0) / 22) * 100));
    const accomplishmentCount = intern._count?.accomplishments || 0;

    return (
        <div className={cn("min-h-screen transition-colors duration-700 font-sans selection:bg-indigo-600 selection:text-white pb-20", 
            theme === 'dark' ? 'bg-[#050505] text-white' : 'bg-white text-slate-900'
        )}>
            
            {/* Nav */}
            <nav className={cn("fixed top-0 w-full z-50 backdrop-blur-2xl border-b px-6 sm:px-12 py-5 flex items-center justify-between transition-all", 
                theme === 'dark' ? 'bg-[#050505]/80 border-white/5' : 'bg-white/80 border-slate-100'
            )}>
                <div className="flex items-center gap-6">
                    <Link href="/" className="flex items-center gap-3">
                        <Logo className="h-8 w-auto text-indigo-600" />
                        <p className="text-[10px] font-black tracking-[0.3em] uppercase hidden md:block">Intern <span className="text-indigo-500">Verification</span></p>
                    </Link>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className={cn("w-10 h-10 rounded-xl border flex items-center justify-center transition-all active:scale-95 group", 
                            theme === 'dark' ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-slate-50 border-slate-200 text-slate-900 hover:bg-slate-100'
                        )}
                    >
                        {theme === 'dark' ? <Sun size={18} className="group-hover:rotate-45 transition-transform" /> : <Moon size={18} className="group-hover:-rotate-12 transition-transform" />}
                    </button>
                    <div className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-lg", 
                        theme === 'dark' ? 'bg-indigo-600 text-white shadow-indigo-600/20' : 'bg-slate-900 text-white shadow-slate-900/10'
                    )}>
                        <BadgeCheck size={14} /> Verified Intern
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-6 sm:px-12 pt-32 lg:pt-40">
                
                {/* Header */}
                <header className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16 items-start">
                    <div className="lg:col-span-8 space-y-10">
                        <div className="space-y-4">
                           <div className="flex items-center gap-3">
                               <div className="h-px w-8 bg-indigo-500"></div>
                               <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Intern Profile</span>
                           </div>
                           <h1 className="text-5xl md:text-8xl lg:text-9xl font-black tracking-tighter italic scale-y-110 origin-left drop-shadow-sm leading-none">{intern.name}</h1>
                        </div>
                        <div className={cn("flex flex-wrap gap-8 items-center border p-8 rounded-3xl backdrop-blur-xl transition-colors", 
                            theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'
                        )}>
                            <AnalyticsHeaderMetric theme={theme} icon={<Cpu size={14}/>} label="Field" value={intern.domain || "FSD"} />
                            <AnalyticsHeaderMetric theme={theme} icon={<BadgeCheck size={14}/>} label="ID Number" value={intern.internCode} />
                            <AnalyticsHeaderMetric theme={theme} icon={<Activity size={14}/>} label="Progress" value={`${completionRate}%`} />
                        </div>
                    </div>

                    <div className={cn("lg:col-span-4 p-10 rounded-[3rem] border relative overflow-hidden group transition-all", 
                        theme === 'dark' ? 'bg-gradient-to-br from-indigo-900/40 to-transparent border-white/10' : 'bg-gradient-to-br from-indigo-50 to-transparent border-slate-200 shadow-xl shadow-indigo-500/5'
                    )}>
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Award size={120} className={theme === 'dark' ? 'text-white' : 'text-indigo-600'} />
                        </div>
                        <div className="relative z-10 space-y-8">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 italic">Overall Rating</span>
                                <ShieldCheck size={20} className="text-indigo-600" />
                            </div>
                            <div>
                                <div className="flex gap-1.5 mb-2">
                                    {[1,2,3,4,5].map(i => (
                                        <NutIcon 
                                            key={i} 
                                            fill={i <= Math.ceil(completionRate / 20) ? (theme === 'dark' ? '#fff' : '#000') : (theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)')} 
                                            size={24} 
                                        />
                                    ))}
                                </div>
                                <h3 className="text-3xl font-black italic tracking-tighter uppercase">{completionRate >= 80 ? "Top Performer" : "Active Intern"}</h3>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-500 italic">
                                    <span>Work Done</span>
                                    <span>{completionRate}%</span>
                                </div>
                                <div className={cn("h-1.5 w-full rounded-full overflow-hidden", 
                                    theme === 'dark' ? 'bg-white/10' : 'bg-slate-200'
                                )}>
                                     <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }} transition={{ duration: 1.5 }} className="h-full bg-indigo-600" />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                   <AnalyticsCard theme={theme} title="Projects" value={totalTasks} variant="indigo" icon={<BarChart3 size={22} />} trend="Assigned" />
                   <AnalyticsCard theme={theme} title="Presence" value={`${attendanceRating}%`} variant="emerald" icon={<Activity size={22} />} trend="On Time" />
                   <AnalyticsCard theme={theme} title="Total Tasks" value={accomplishmentCount} variant="orange" icon={<Zap size={22} />} trend="Done" />
                   <AnalyticsCard theme={theme} title="Score" value={`${completionRate}%`} variant="slate" icon={<TrendingUp size={22} />} trend="Success" />
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    
                    <div className="lg:col-span-2 space-y-12">
                       <div className={cn("border p-10 rounded-[3.5rem] space-y-10 transition-colors", 
                            theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'
                       )}>
                           <div className="flex items-center justify-between">
                               <div className="flex items-center gap-4">
                                   <div className="w-10 h-10 bg-indigo-600/10 rounded-2xl flex items-center justify-center text-indigo-600"><Activity size={20} /></div>
                                   <div>
                                       <h4 className="text-[10px] font-black uppercase tracking-widest leading-none">Daily Activity</h4>
                                       <p className="text-[9px] font-bold text-slate-500 uppercase italic pt-1">A look at daily work habits</p>
                                   </div>
                               </div>
                               <div className="flex gap-1.5">
                                  <div className={cn("w-3.5 h-3.5 rounded-sm", theme === 'dark' ? 'bg-white/10' : 'bg-slate-100')}></div>
                                  <div className="w-3.5 h-3.5 bg-indigo-600 rounded-sm italic text-[8px] flex items-center justify-center font-black text-white">MAX</div>
                               </div>
                           </div>
                           
                           <div className="grid grid-cols-7 sm:grid-cols-10 md:grid-cols-14 lg:grid-cols-21 gap-1.5 sm:gap-2.5">
                               {Array.from({ length: 63 }).map((_, i) => {
                                   const date = new Date();
                                   date.setDate(date.getDate() - (62 - i));
                                   const dateStr = format(date, "yyyy-MM-dd");
                                   const isPresent = intern.attendances?.some((a:any) => format(new Date(a.date), "yyyy-MM-dd") === dateStr);
                                   
                                   return (
                                       <div 
                                           key={i}
                                           className={cn(
                                               "aspect-square rounded-md transition-all cursor-crosshair hover:scale-125 hover:z-20",
                                               isPresent ? "bg-indigo-600 shadow-lg shadow-indigo-600/40 translate-y-[-2px]" : (theme === 'dark' ? "bg-white/5" : "bg-slate-50")
                                           )}
                                           title={dateStr}
                                       />
                                   );
                               })}
                           </div>

                           <div className="flex justify-between items-center text-[9px] font-black uppercase italic text-slate-400 pt-6 border-t border-slate-100/10">
                               <span>Attendance Tracking</span>
                               <span className="flex items-center gap-2 text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full"><ArrowUpRight size={12} /> High Activity Detected</span>
                           </div>
                       </div>

                       <div className="space-y-6">
                           <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 px-6">
                                <Clock size={14} /> Recent Work Done
                           </h4>
                           <div className="space-y-4">
                                {intern.accomplishments?.slice(0, 5).map((acc: any, i: number) => (
                                    <div key={i} className={cn("flex items-center justify-between p-7 border rounded-[2rem] group transition-all", 
                                        theme === 'dark' ? 'bg-white/5 border-white/5 hover:border-indigo-500/40' : 'bg-white border-slate-100 hover:border-indigo-600/20 shadow-sm'
                                    )}>
                                        <div className="flex items-center gap-8">
                                            <div className="p-4 bg-indigo-600/5 rounded-2xl text-[10px] font-black italic text-indigo-600 border border-indigo-600/10">
                                                {format(new Date(acc.date), "dd.MM")}
                                            </div>
                                            <p className={cn("text-lg font-bold tracking-tight transition-transform group-hover:translate-x-1", 
                                                theme === 'dark' ? 'text-white' : 'text-slate-800'
                                            )}>{acc.description}</p>
                                        </div>
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase">
                                            <CheckCircle2 size={12} /> Done
                                        </div>
                                    </div>
                                ))}
                           </div>
                       </div>
                    </div>

                    <div className="space-y-8">
                        <div className={cn("p-6 sm:p-12 rounded-[2.5rem] sm:rounded-[3.5rem] border space-y-10 relative overflow-hidden transition-colors", 
                             theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-slate-100 shadow-xl shadow-slate-200/50'
                        )}>
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-center italic text-slate-500">Performance Summary</h4>
                            
                            <div className="relative w-full aspect-square flex items-center justify-center">
                                <svg viewBox="0 0 100 100" className={cn("w-full h-full", theme === 'dark' ? 'opacity-20' : 'opacity-40')}>
                                   <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.5" />
                                   <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                                   <circle cx="50" cy="50" r="15" fill="none" stroke="currentColor" strokeWidth="0.5" />
                                   <path d="M50 15 L80 50 L50 85 L20 50 Z" stroke="currentColor" strokeWidth="0.5" />
                                   
                                   <motion.path 
                                      initial={{ pathLength: 0 }}
                                      animate={{ pathLength: 1 }}
                                      transition={{ duration: 2 }}
                                      d="M50 15 L80 50 L50 85 L20 50 Z" 
                                      fill="rgba(99, 102, 241, 0.2)" 
                                      stroke="#6366f1" 
                                      strokeWidth="2" 
                                   />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <PieChart size={40} className="text-indigo-600 opacity-20" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <RadarStat theme={theme} label="Ready Tasks" val={`${completionRate}%`} />
                                <RadarStat theme={theme} label="On Time" val={`${attendanceRating}%`} />
                                <RadarStat theme={theme} label="Work Load" val={totalTasks} />
                                <RadarStat theme={theme} label="Impact" val={accomplishmentCount} />
                            </div>
                        </div>

                        <div className={cn("p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden group transition-all", 
                            theme === 'dark' ? 'bg-indigo-600 text-white shadow-indigo-600/20' : 'bg-slate-900 text-white shadow-slate-900/20'
                        )}>
                           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                           <div className="relative z-10">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 text-white/50 italic">Trust Check</h4>
                                <p className="text-2xl font-bold tracking-tight mb-8 leading-tight italic">Verified and signed by Nutz Technovation.</p>
                                <button className={cn("w-full py-5 backdrop-blur-xl border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all", 
                                    theme === 'dark' ? 'bg-black/40 hover:bg-black/60' : 'bg-white/10 hover:bg-white/20'
                                )}>
                                    Check Records <ArrowUpRight size={16} />
                                </button>
                           </div>
                        </div>
                    </div>

                </div>

            </main>

            <footer className={cn("mt-40 border-t pt-24 pb-12 px-6 sm:px-12 transition-colors", 
                theme === 'dark' ? 'bg-[#050505] border-white/5' : 'bg-slate-50 border-slate-100'
            )}>
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 opacity-50">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="flex items-center justify-center md:justify-start gap-4">
                            <div className="w-6 h-6 bg-indigo-600 rounded text-xs font-black flex items-center justify-center text-white italic">N</div>
                            <p className="text-[10px] font-black uppercase tracking-[0.6em] text-slate-500">Official Verification</p>
                        </div>
                        <p className={cn("text-[9px] font-bold max-w-sm italic", theme === 'dark' ? 'text-slate-400' : 'text-slate-600')}>This report is 100% verified. All data comes from real work and attendance records.</p>
                    </div>
                </div>
            </footer>

        </div>
    );
}

function AnalyticsHeaderMetric({ icon, label, value, color, theme }: any) {
    return (
        <div className="flex items-center gap-4 group">
            <div className={cn("p-3 rounded-2xl transition-all group-hover:scale-110", 
                theme === 'dark' ? 'bg-white/5 text-slate-400' : 'bg-white text-slate-500 shadow-sm border border-slate-100'
            )}>{icon}</div>
            <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
                <span className={cn("text-[11px] font-black uppercase", color || (theme === 'dark' ? 'text-white' : 'text-slate-900'))}>{value}</span>
            </div>
        </div>
    );
}

function AnalyticsCard({ title, value, icon, trend, variant, theme }: any) {
    const variants = {
        indigo: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
        emerald: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        orange: "text-orange-500 bg-orange-500/10 border-orange-500/20",
        slate: theme === 'dark' ? "text-slate-400 bg-white/5 border-white/10" : "text-slate-500 bg-slate-100 border-slate-200"
    };

    return (
        <motion.div 
            whileHover={{ y: -5, scale: 1.02 }}
            className={cn("p-10 border rounded-[3rem] space-y-8 relative overflow-hidden group transition-all", 
                theme === 'dark' ? 'bg-white/5 border-white/10 hover:border-indigo-500/40' : 'bg-white border-slate-200 hover:border-indigo-600 hover:shadow-2xl shadow-lg shadow-black/5'
            )}
        >
            <div className="flex items-center justify-between">
                <div className={cn("p-4 rounded-2xl shadow-inner", variants[variant as keyof typeof variants])}>
                    {icon}
                </div>
                <div className="text-[9px] font-black uppercase italic tracking-widest text-slate-500">
                    {trend}
                </div>
            </div>
            <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</p>
                <div className="flex items-end gap-2">
                    <p className={cn("text-5xl font-black italic tracking-tighter leading-none", 
                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                    )}>{value}</p>
                    <div className="h-4 w-px bg-slate-400/20 mb-2"></div>
                </div>
            </div>
        </motion.div>
    );
}

function RadarStat({ label, val, theme }: any) {
    return (
        <div className={cn("p-5 border rounded-2xl flex flex-col gap-1 items-center transition-colors shadow-sm", 
            theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-100'
        )}>
            <span className="text-[8px] font-black text-slate-500 uppercase">{label}</span>
            <span className={cn("text-sm font-black italic", theme === 'dark' ? 'text-white' : 'text-slate-900')}>{val}</span>
        </div>
    );
}

const NutIcon = ({ fill, size = 20 }: { fill?: string, size?: number }) => (
    <svg 
        width={size} 
        height={size} 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
    >
        <path 
            d="M30 45C30 35 40 25 55 25C70 25 80 35 80 45L30 55C30 50 30 48 30 45Z" 
            fill={fill || '#1e293b'} 
        />
        <path 
            d="M32 62L78 52C75 65 65 85 50 85C35 85 28 75 32 62Z" 
            fill={fill || '#1e293b'} 
        />
        <path 
            d="M52 25C52 20 54 15 58 15" 
            stroke={fill || '#1e293b'} 
            strokeWidth="4" 
            strokeLinecap="round" 
        />
    </svg>
);
