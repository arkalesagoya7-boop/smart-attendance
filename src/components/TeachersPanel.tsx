import React from "react";
import { Teacher } from "../types";
import { Mail, Phone, BookOpen, GraduationCap, ShieldAlert, Sparkles, UserCheck } from "lucide-react";

interface TeachersPanelProps {
  teachers: Teacher[];
}

export default function TeachersPanel({ teachers }: TeachersPanelProps) {
  return (
    <div className="space-y-6">
      
      {/* department banner card */}
      <div className="p-6 rounded-2xl bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 border dark:border-slate-800 border-indigo-200/50 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-20 -translate-y-10 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-3.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-spin-slow" />
              Faculty Department
            </div>
            <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight">Active Room Class Supervisors</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Chronos academic room system pairs strict RFID scanners with designated supervising instructors for synchronized attendance reports.
            </p>
          </div>

          <div className="flex gap-4">
            <div className="px-5 py-3 rounded-2xl bg-slate-950/40 border border-slate-800/80 text-center">
              <span className="text-2xl font-black text-indigo-400 block font-mono">{teachers.length}</span>
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider font-mono">Supervisor Staff</span>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
              <span className="text-2xl font-black text-emerald-400 block font-mono">
                {teachers.filter(t => t.status === "Active").length}
              </span>
              <span className="text-[9px] text-emerald-500 font-bold uppercase tracking-wider font-mono">Present Duty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Supervisor Faculty */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((teacher) => {
          const isActive = teacher.status === "Active";
          return (
            <div 
              key={teacher.id}
              className="rounded-2xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-white/70 backdrop-blur-md p-5 flex flex-col justify-between hover:scale-[1.02] hover:shadow-xl transition-all duration-200 group relative overflow-hidden"
            >
              {/* Decorative accent dot on top-right */}
              <span className={`absolute top-4 right-4 w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />

              <div className="space-y-4">
                {/* Header info */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-black group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                    {teacher.name.split(" ").map(n => n.includes(".") ? "" : n[0]).join("").slice(0, 2)}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-sm text-slate-850 dark:text-white transition-colors group-hover:text-indigo-500 dark:group-hover:text-indigo-400">
                      {teacher.name}
                    </h4>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Supervisor Flag • {teacher.id}</span>
                  </div>
                </div>

                {/* Supervisor details */}
                <div className="space-y-2 pt-2 border-t dark:border-slate-800/80 border-slate-100 text-xs">
                  {/* Subject and Classes */}
                  <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                    <BookOpen className="w-4 h-4 text-slate-400" />
                    <span>Focus: <strong className="font-semibold">{teacher.subject}</strong></span>
                  </div>
                  
                  <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
                    <GraduationCap className="w-4 h-4 text-indigo-400" />
                    <span>Oversees Classroom: <strong className="font-mono text-indigo-500 dark:text-indigo-400">{teacher.class}</strong></span>
                  </div>
                </div>

                {/* Supervisor Contact Links */}
                <div className="space-y-1.5 pt-2 border-t dark:border-slate-800/30 border-slate-100 text-[11px] font-mono text-slate-400">
                  <div className="flex items-center gap-2 hover:text-indigo-500 transition-colors">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{teacher.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5" />
                    <span>{teacher.phone}</span>
                  </div>
                </div>
              </div>

              {/* supervisor status indicator */}
              <div className="mt-5 pt-3 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-mono uppercase font-fold">Staff Clearance</span>
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    <UserCheck className="w-3.5 h-3.5" />
                    ON DUTY
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider text-rose-500 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    ON LEAVE
                  </span>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
