import React, { useState } from "react";
import { X, User2, Mail, Users, Sparkles, Award } from "lucide-react";
import { Student } from "../types";

interface AddStudentModalProps {
  onClose: () => void;
  onSave: (newStudent: {
    id: string;
    name: string;
    class: string;
    email: string;
    attendanceRate: number;
  }) => void;
  existingStudentCount: number;
}

export default function AddStudentModal({ onClose, onSave, existingStudentCount }: AddStudentModalProps) {
  // auto-generated sequential standard Student ID
  const defaultId = `STD-${1001 + existingStudentCount}`;
  
  const [name, setName] = useState("");
  const [studentClass, setStudentClass] = useState("Class 12A");
  const [email, setEmail] = useState("");
  const [rate, setRate] = useState(100);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const classesList = ["Class 10A", "Class 10B", "Class 11A", "Class 11B", "Class 12A", "Class 12B"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tempErrors: { name?: string; email?: string } = {};

    if (!name.trim()) tempErrors.name = "Full name is required";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      tempErrors.email = "Please input a valid email address";
    }

    if (Object.keys(tempErrors).length > 0) {
      setErrors(tempErrors);
      return;
    }

    onSave({
      id: defaultId,
      name,
      class: studentClass,
      email,
      attendanceRate: rate
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md transition-opacity animate-fade-in">
      <div 
        className="w-full max-w-lg rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-2xl overflow-hidden animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header banner gradient bg */}
        <div className="p-6 bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-white/10 backdrop-blur-md">
              <Sparkles className="w-5 h-5 text-indigo-200 animate-pulse" />
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight text-white">Enroll New Student</h3>
              <p className="text-[10px] text-indigo-200 font-mono tracking-widest mt-0.5 uppercase">SMART REGISTRY SYSTEM</p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-indigo-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Static Student ID Info */}
          <div className="p-3.5 rounded-xl border dark:border-slate-800 border-slate-100 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between font-mono text-[11px]">
            <span className="text-slate-400">Assigned Student ID:</span>
            <span className="font-bold text-indigo-500 dark:text-indigo-400 tracking-wider">
              {defaultId}
            </span>
          </div>

          {/* Full Name field */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Full Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="E.g., Charlotte Bronte"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-2 border rounded-xl dark:bg-slate-950/40 bg-slate-50 dark:text-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 transition-all ${errors.name ? "border-rose-500" : "dark:border-slate-800 border-slate-300"}`}
              />
              <User2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
            {errors.name && <span className="text-[10px] font-bold text-rose-500 block">{errors.name}</span>}
          </div>

          {/* Email Address */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Institutional Email</label>
            <div className="relative">
              <input
                type="email"
                placeholder="E.g., charlotte@academy.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
                }}
                className={`w-full pl-10 pr-4 py-2 border rounded-xl dark:bg-slate-950/40 bg-slate-50 dark:text-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 transition-all ${errors.email ? "border-rose-500" : "dark:border-slate-800 border-slate-300"}`}
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
            {errors.email && <span className="text-[10px] font-bold text-rose-500 block">{errors.email}</span>}
          </div>

          {/* Class Cohort Dropdown */}
          <div className="space-y-1.5 text-left">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Class Room Assignment</label>
            <div className="relative">
              <select
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border dark:border-slate-800 border-slate-300 rounded-xl dark:bg-slate-950 bg-slate-50 dark:text-slate-200 text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 transition-all font-medium"
              >
                {classesList.map(cl => (
                  <option key={cl} value={cl}>{cl}</option>
                ))}
              </select>
              <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          {/* Preset Attendance Rate */}
          <div className="space-y-2 text-left">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-indigo-400" />
                Baseline Attendance ({rate}%)
              </label>
              <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Pre-Calculated rate</span>
            </div>
            <input
              type="range"
              min="50"
              max="100"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full accent-indigo-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>50% Probationary</span>
              <span>100% Perfect</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t dark:border-slate-800 border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border dark:border-slate-800 border-slate-300 dark:text-slate-300 text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold font-mono transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 font-bold text-xs shadow-md shadow-indigo-600/20 transition-all"
            >
              Enroll Student
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
