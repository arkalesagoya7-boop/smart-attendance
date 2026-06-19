import React from "react";
import { Sliders, RefreshCw, Smartphone, Play, Square, Database, SlidersHorizontal, AlertOctagon, HelpCircle, HardDrive, BellRing } from "lucide-react";

interface SettingsPanelProps {
  autoSimulate: boolean;
  setAutoSimulate: (simulate: boolean) => void;
  refreshRate: number;
  setRefreshRate: (rate: number) => void;
  onResetDatabase: () => void;
  onAddToast: (text: string, type: "success" | "info" | "warning") => void;
  currentUser: { name: string; role: string; avatar: string };
  setCurrentUser: React.Dispatch<React.SetStateAction<{ name: string; role: string; avatar: string }>>;
}

export default function SettingsPanel({
  autoSimulate,
  setAutoSimulate,
  refreshRate,
  setRefreshRate,
  onResetDatabase,
  onAddToast,
  currentUser,
  setCurrentUser
}: SettingsPanelProps) {

  const handleToggleSimulator = () => {
    const newState = !autoSimulate;
    setAutoSimulate(newState);
    if (newState) {
      onAddToast("Smart RFID device simulation is now ACTIVE. Students will randomly check in.", "success");
    } else {
      onAddToast("Smart RFID device simulation is now PAUSED.", "info");
    }
  };

  const handleResetDB = () => {
    if (window.confirm("Are you sure you want to restore the entire database back to default sample records? Current custom changes will be deleted.")) {
      onResetDatabase();
      onAddToast("Database restored to default fresh records successfully.", "success");
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      
      {/* Column 1: Simulator */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-lg text-left flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 dark:bg-emerald-500/10 bg-emerald-50 text-emerald-500 rounded-xl">
              <Smartphone className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm dark:text-white text-slate-800">Smart Attendance Simulator</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">REAL-TIME HARDWARE EMULATION</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed font-medium">
            Simulate a physical RFID room door-scanner device. When turned on, students without registered present logs will randomly check-in every few seconds, generating live status changes, stats updates, and alert sounds!
          </p>

          <div className="p-4 rounded-xl border dark:border-slate-800/80 border-slate-100 bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-300 font-medium text-xs space-y-3">
            <div className="flex items-center justify-between font-mono">
              <span className="text-[10px] text-slate-400">EMULATOR PROTOCOL:</span>
              <span className={`text-[10px] font-bold ${autoSimulate ? 'text-emerald-400' : 'text-rose-400 animate-pulse'}`}>
                {autoSimulate ? "📡 ONLINE" : "🛑 DISCONNECTED"}
              </span>
            </div>
            <div className="flex items-center justify-between font-mono">
              <span className="text-[10px] text-slate-400">STATUS TRIGGER:</span>
              <span>Random Present/Late</span>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t dark:border-slate-800 border-slate-100">
          <button
            onClick={handleToggleSimulator}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              autoSimulate 
                ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20" 
                : "bg-emerald-500 text-white hover:bg-emerald-400 shadow-lg shadow-emerald-500/20"
            }`}
          >
            {autoSimulate ? (
              <>
                <Square className="w-3.5 h-3.5" />
                <span>Pause RFID Device Emulator</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Activate RFID Device Emulator</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Column 2: Dashboard Refresh and Facilitator settings */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-lg text-left flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 dark:bg-indigo-500/10 bg-indigo-50 text-indigo-500 rounded-xl">
              <SlidersHorizontal className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm dark:text-white text-slate-800">Operational Preferences</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">SYSTEM BEHAVIOR METRICS</p>
            </div>
          </div>

          {/* Refresh Intervals */}
          <div className="space-y-2">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono block">Stats Sync Frequency</label>
            <div className="grid grid-cols-3 gap-2">
              {[5, 15, 30].map(sec => (
                <button
                  key={sec}
                  onClick={() => {
                    setRefreshRate(sec);
                    onAddToast(`Operational refresh frequency calibrated to ${sec}s.`, "info");
                  }}
                  className={`py-1.5 rounded-lg border text-xs font-mono font-bold transition-all ${
                    refreshRate === sec 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/15" 
                      : "dark:bg-slate-950 bg-slate-50 dark:border-slate-800 border-slate-300 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                  }`}
                >
                  {sec} Seconds
                </button>
              ))}
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
              Auto refresh rates update general statistics boards relative to simulated checks.
            </span>
          </div>

          {/* User profile details config */}
          <div className="space-y-2 pt-2 border-t dark:border-slate-800 border-slate-100">
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest font-mono block">Terminal Facilitator Name</label>
            <input
              type="text"
              value={currentUser.name}
              onChange={(e) => setCurrentUser(prev => ({ ...prev, name: e.target.value }))}
              placeholder="E.g., Prof. Sarah"
              className="w-full px-3 py-1.5 border dark:border-slate-800 border-slate-300 dark:bg-slate-950 bg-white dark:text-slate-100 text-slate-800 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="text-[10px] text-slate-400 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-lg border dark:border-slate-800/40 border-slate-100 mt-4 leading-relaxed font-mono flex items-center gap-2">
          <BellRing className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>Device matches are processed locally secure from network interferences.</span>
        </div>
      </div>

      {/* Column 3: DB Recovery */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-lg text-left flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 dark:bg-rose-500/10 bg-rose-50 text-rose-500 rounded-xl">
              <Database className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm dark:text-white text-slate-800">Clear Cache & Reset</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase tracking-wider">DATABASE MAINTENANCE</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed font-semibold">
            Warning: Performing a database restoration will erase all live changes saved in localStorage, and re-populate the registry with initial standard records.
          </p>

          <div className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 text-rose-600 dark:text-rose-400 text-xs flex items-start gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-500 shrink-0" />
            <div className="leading-normal">
              <strong>Erase Actions:</strong> Custom students, check-in markers, and simulated student checklogs since seeding will be cleared permanently.
            </div>
          </div>
        </div>

        <div className="pt-6 border-t dark:border-slate-800 border-slate-100">
          <button
            onClick={handleResetDB}
            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-rose-600/10 transition-all font-sans cursor-pointer"
          >
            <HardDrive className="w-3.5 h-3.5 text-white" />
            <span>Restore Default Database</span>
          </button>
        </div>
      </div>

    </div>
  );
}
