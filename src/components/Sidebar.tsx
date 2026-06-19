import React from "react";
import { 
  LayoutDashboard, 
  CalendarCheck, 
  GraduationCap, 
  Users, 
  FileSpreadsheet, 
  BarChart3, 
  Sliders, 
  LogOut, 
  X,
  Sparkles
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, onLogout }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, color: "text-blue-400 group-hover:text-blue-300" },
    { id: "attendance", label: "Attendance Today", icon: CalendarCheck, color: "text-emerald-400 group-hover:text-emerald-300" },
    { id: "students", label: "Students Registry", icon: GraduationCap, color: "text-indigo-400 group-hover:text-indigo-300" },
    { id: "teachers", label: "Faculty & Classes", icon: Users, color: "text-purple-400 group-hover:text-purple-300" },
    { id: "reports", label: "Reports Generator", icon: FileSpreadsheet, color: "text-amber-400 group-hover:text-amber-300" },
    { id: "analytics", label: "Deep Analytics", icon: BarChart3, color: "text-pink-400 group-hover:text-pink-300" },
    { id: "settings", label: "System Settings", icon: Sliders, color: "text-slate-400 group-hover:text-slate-300" }
  ];

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed inset-y-0 left-0 w-64 border-r dark:border-slate-800/80 border-slate-200 
          dark:bg-slate-900/90 bg-white backdrop-blur-md p-5 flex flex-col z-50 
          transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen
          ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Header/Branding */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b dark:border-slate-800/60 border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-500 to-emerald-400 shadow-md shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider dark:text-white text-slate-800 uppercase">
                Chronos AI
              </h1>
              <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-mono tracking-widest block font-bold">
                SMART ATTENDANCE
              </span>
            </div>
          </div>
          
          <button 
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false); // Close responsive menu
                }}
                className={`group flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${isActive 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10" 
                    : "dark:text-slate-400 text-slate-600 dark:hover:bg-slate-800/50 hover:bg-slate-50 dark:hover:text-slate-100 hover:text-slate-900"
                  }`}
              >
                <Icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 
                  ${isActive ? "text-white" : item.color}`} 
                />
                <span className="flex-1 text-left">{item.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer with Logout */}
        <div className="pt-4 border-t dark:border-slate-800/80 border-slate-200">
          <button 
            onClick={onLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200"
          >
            <LogOut className="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
            <span>Logout Account</span>
          </button>
          
          <div className="mt-4 text-center">
            <span className="text-[10px] dark:text-slate-600 text-slate-400 font-mono">
              V2.4.0 • Real-Time Engine
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
