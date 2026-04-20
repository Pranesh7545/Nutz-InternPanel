"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Certificate } from "@/components/Certificate";
import { Loader2, ArrowLeft, Edit3, Save, RotateCcw, User, School, Briefcase, Calendar, Percent, Star, ChevronLeft, ChevronRight, Download, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { cn } from "@/lib/utils";

export default function InternCertificatePage() {
  const { id } = useParams();
  const [intern, setIntern] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Editable State
  const [certData, setCertData] = useState<any>({
    internName: "",
    gender: "Ms.",
    registerNo: "",
    collegeName: "",
    internshipDomain: "",
    startDate: "",
    endDate: "",
    issueDate: "",
    rating: 4.5,
    completionPercentage: 80,
    ceoName: "Gowtham Krishnamoorthy",
    companyName: "Nutz Technovation Pvt. Ltd",
    companyLocation: "Erode"
  });

  useEffect(() => {
    const fetchIntern = async () => {
      try {
        const res = await fetch(`/api/admin/interns/${id}`);
        const data = await res.json();
        const internData = data.intern || data;
        setIntern(internData);
        
        // Map database gender to certificate title
        let initialGender = "Ms.";
        if (internData.gender?.toLowerCase() === "male") {
          initialGender = "Mr.";
        } else if (internData.gender?.toLowerCase() === "female") {
          initialGender = "Ms.";
        } else {
          // Fallback to name heuristic for safety
          initialGender = internData.name?.toLowerCase().includes("mr") ? "Mr." : "Ms.";
        }
        
        // Initialize editable state with DB data
        setCertData({
          internName: internData.name || "Unknown",
          gender: initialGender,
          registerNo: internData.internCode || "N/A",
          collegeName: internData.college || "Kongu Engineering College",
          internshipDomain: internData.domain || "Web Design",
          startDate: internData.joiningDate ? format(new Date(internData.joiningDate), "MMMM dd, yyyy") : "November 16, 2023",
          endDate: internData.completionDate ? format(new Date(internData.completionDate), "MMMM dd, yyyy") : "November 21, 2023",
          issueDate: format(new Date(), "dd/MM/yyyy"),
          rating: 4.5,
          completionPercentage: 80,
          ceoName: "Gowtham Krishnamoorthy",
          companyName: "Nutz Technovation Pvt. Ltd",
          companyLocation: "Erode"
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIntern();
  }, [id]);

  const handleDownload = async () => {
    const element = document.getElementById("certificate-to-print");
    if (!element) return;

    try {
      setIsGenerating(true);
      
      // Wait for images to load just in case
      const images = element.getElementsByTagName('img');
      await Promise.all(Array.from(images).map(img => {
        if (img.complete) return Promise.resolve();
        return new Promise(resolve => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }));

      const canvas = await html2canvas(element, {
        scale: 2, // Higher quality
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // 1. Remove all stylesheets to prevent parsing modern CSS (oklch, lab, etc.)
          const styleTags = clonedDoc.getElementsByTagName('style');
          const linkTags = clonedDoc.getElementsByTagName('link');
          Array.from(styleTags).forEach(tag => tag.remove());
          Array.from(linkTags).forEach(tag => {
            if (tag.rel === 'stylesheet') tag.remove();
          });

          // 2. Reset global styles on the virtual document to legacy-safe values
          const root = clonedDoc.documentElement;
          root.style.setProperty('--primary', '#4f46e5'); // Hardcoded hex fallback
          root.style.color = '#000000';
          root.style.backgroundColor = '#ffffff';
          clonedDoc.body.style.color = '#000000';
          clonedDoc.body.style.backgroundColor = '#ffffff';

          // 3. Isolate the certificate element
          const clonedElement = clonedDoc.getElementById("certificate-to-print");
          if (clonedElement) {
            clonedElement.style.position = 'relative';
            clonedElement.style.top = '0';
            clonedElement.style.left = '0';
            clonedElement.style.margin = '0';
            clonedElement.style.transform = 'none';
          }
        }
      });

      const imgData = canvas.toDataURL("image/jpeg", 1.0);
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, "JPEG", 0, 0, canvas.width, canvas.height);
      pdf.save(`Certificate_${certData.internName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("PDF Generation Error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-600" />
        <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Loading Live Editor...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex overflow-hidden">
      
      {/* Main Preview Area (Now on the Left/Center) */}
      <div className="flex-1 h-screen overflow-hidden p-6 lg:p-10 flex flex-col items-center justify-center relative transition-all duration-500">
        
        {/* Floating Back Button - "One icon to showoff" */}
        <div className="absolute top-8 left-8 z-[110]">
          <Link 
            href="/admin/interns" 
            className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 hover:text-indigo-600 shadow-xl shadow-slate-200/50 dark:shadow-none border border-white dark:border-white/5 hover:scale-110 active:scale-95 transition-all group group relative"
            title="Exit Editor"
          >
            <div className="absolute inset-0 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl scale-0 group-hover:scale-100 transition-transform duration-300" />
            <ArrowLeft size={24} className="relative z-10" />
          </Link>
        </div>

        {/* Top Notification Bar - Smaller for more space */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 z-10 w-fit flex items-center gap-4 bg-white/50 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white shadow-xl shadow-slate-200/30 animate-in slide-in-from-top-10 duration-700">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">Simulation Mode</p>
            </div>
            <div className="w-px h-3 bg-slate-200"></div>
            <p className="text-[9px] font-bold text-slate-400 italic">Auto-fitted to screen</p>
        </div>

        {/* Certificate Display - Scaled to fit screen */}
        <div className="transform scale-[0.6] sm:scale-[0.7] md:scale-[0.75] lg:scale-[0.8] xl:scale-[0.9] origin-center transition-all duration-500">
           <Certificate {...certData} />
        </div>

        {/* Bottom Credits - Positioned absolutely to avoid layout shift */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-30 hover:opacity-100 transition-all duration-500 group cursor-default">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em] group-hover:text-indigo-600">Enterprise Asset Engine</p>
        </div>
      </div>

      {/* Sidebar Controls (Now on the Right) */}
      <div className={cn(
        "bg-white h-screen shadow-2xl border-l border-slate-200 flex flex-col transition-all duration-500 z-[100]",
        isSidebarOpen ? "w-96" : "w-20"
      )}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between overflow-hidden whitespace-nowrap">
           {isSidebarOpen ? (
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <Edit3 size={20} />
                </div>
                <div>
                    <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">Certificate Editor</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-time Preview</p>
                </div>
             </div>
           ) : (
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="w-full flex justify-center group"
            >
                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 group-hover:scale-110 active:scale-95 transition-all">
                    <Edit3 size={20} />
                </div>
            </button>
           )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide">
          {isSidebarOpen ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-5 duration-500">
              

              {/* Intern Name & Gender */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <User size={12} className="text-indigo-600" />
                    Recipient Identity
                </div>
                <div className="flex gap-2">
                    <select 
                      value={certData.gender}
                      onChange={(e) => setCertData({...certData, gender: e.target.value})}
                      className="w-20 bg-slate-50 border border-slate-200 rounded-xl px-2 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                    >
                        <option>Mr.</option>
                        <option>Ms.</option>
                        <option>Mx.</option>
                    </select>
                    <input 
                      value={certData.internName}
                      onChange={(e) => setCertData({...certData, internName: e.target.value})}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                      placeholder="Full Name"
                    />
                </div>
              </div>

              {/* Register & College */}
              <div className="space-y-4">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <School size={12} className="text-indigo-600" />
                    Educational Records
                </div>
                <input 
                  value={certData.registerNo}
                  onChange={(e) => setCertData({...certData, registerNo: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  placeholder="Register Number (e.g. 22BSR060)"
                />
                <input 
                  value={certData.collegeName}
                  onChange={(e) => setCertData({...certData, collegeName: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  placeholder="College Name"
                />
              </div>

              {/* Domain & Dates */}
              <div className="space-y-4">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <Briefcase size={12} className="text-indigo-600" />
                    Internship Program
                </div>
                <input 
                  value={certData.internshipDomain}
                  onChange={(e) => setCertData({...certData, internshipDomain: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all uppercase"
                  placeholder="Domain (e.g. WEB DESIGN)"
                />
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 mb-1 ml-1">Start Date</p>
                        <input 
                          value={certData.startDate}
                          onChange={(e) => setCertData({...certData, startDate: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                          placeholder="November 16, 2023"
                        />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 mb-1 ml-1">End Date</p>
                        <input 
                          value={certData.endDate}
                          onChange={(e) => setCertData({...certData, endDate: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                          placeholder="November 21, 2023"
                        />
                    </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <Star size={12} className="text-indigo-600" />
                    Performance Benchmarks
                </div>
                
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 px-1 uppercase tracking-tighter italic">
                        <span>Project Completion</span>
                        <span className="text-indigo-600">{certData.completionPercentage}%</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="100"
                      value={certData.completionPercentage}
                      onChange={(e) => setCertData({...certData, completionPercentage: parseInt(e.target.value)})}
                      className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-full cursor-pointer"
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 px-1 uppercase tracking-tighter italic">
                        <span>Quality Rating</span>
                        <span className="text-indigo-600">{certData.rating} Acorns</span>
                    </div>
                    <input 
                      type="range"
                      min="0"
                      max="5"
                      step="0.5"
                      value={certData.rating}
                      onChange={(e) => setCertData({...certData, rating: parseFloat(e.target.value)})}
                      className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-full cursor-pointer"
                    />
                </div>
              </div>

               {/* Admin Meta */}
               <div className="space-y-4 pt-4 border-t border-slate-100">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <Calendar size={12} className="text-indigo-600" />
                    Issuance Data
                </div>
                <input 
                  value={certData.issueDate}
                  onChange={(e) => setCertData({...certData, issueDate: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  placeholder="23/06/2023"
                />
                <input 
                  value={certData.ceoName}
                  onChange={(e) => setCertData({...certData, ceoName: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all uppercase"
                  placeholder="CEO NAME"
                />
              </div>

              {/* Organization Meta */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">
                    <Briefcase size={12} className="text-indigo-600" />
                    Organization Profile
                </div>
                <input 
                  value={certData.companyName}
                  onChange={(e) => setCertData({...certData, companyName: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  placeholder="Company Name"
                />
                <input 
                  value={certData.companyLocation}
                  onChange={(e) => setCertData({...certData, companyLocation: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-500/10 transition-all"
                  placeholder="City, State"
                />
              </div>

            </div>
          ) : null}
        </div>

        {isSidebarOpen && (
          <div className="p-4 border-t border-slate-100 flex flex-col gap-3">
              <button 
                onClick={handleDownload}
                disabled={isGenerating}
                title="Confirm & Generate"
                className="relative group w-full py-4 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-3 transition-all duration-500 overflow-hidden active:scale-[0.95] disabled:opacity-50"
              >
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {isGenerating ? (
                      <Loader2 size={18} className="animate-spin" />
                  ) : (
                      <>
                          <CheckCircle2 size={18} className="shrink-0 transition-transform group-hover:scale-110" />
                          <span className="font-black text-[10px] uppercase tracking-[0.2em] whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-500">
                            Confirm & Generate
                          </span>
                      </>
                  )}
              </button>

              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-indigo-600 rounded-xl flex items-center justify-center transition-all group"
              >
                  <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
          </div>
        )}
      </div>

    </div>
  );
}
