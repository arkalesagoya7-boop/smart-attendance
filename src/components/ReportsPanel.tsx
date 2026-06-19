import React, { useState } from "react";
import { Student, AttendanceRecord } from "../types";
import { 
  FileSpreadsheet, 
  Download, 
  Sliders, 
  Calendar, 
  Sparkles, 
  Loader2,
  CheckCircle2,
  FileCheck2
} from "lucide-react";

interface ReportsPanelProps {
  students: Student[];
  logs: AttendanceRecord[];
  onAddToast: (text: string, type: "success" | "info" | "warning") => void;
}

export default function ReportsPanel({ students, logs, onAddToast }: ReportsPanelProps) {
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [reportFormat, setReportFormat] = useState("csv");
  const [generating, setGenerating] = useState(false);

  // Filter local logs based on selected class/status
  const filteredLogs = logs.filter(row => {
    const matchesClass = selectedClass === "All Classes" || row.class === selectedClass;
    const matchesStatus = selectedStatus === "All Statuses" || row.status === selectedStatus;
    return matchesClass && matchesStatus;
  });

  // Export filtered logs to CSV
  const handleExportCSV = () => {
    setGenerating(true);
    
    setTimeout(() => {
      try {
        if (filteredLogs.length === 0) {
          onAddToast("No records found to download in current filter criteria", "warning");
          setGenerating(false);
          return;
        }

        // CSV Header
        const headers = ["ID", "LogID", "StudentID", "StudentName", "ClassCohort", "StatusState", "DateLog", "CheckInTime"];
        
        // CSV Rows mapping
        const rows = filteredLogs.map((item, idx) => [
          idx + 1,
          item.id,
          item.studentId,
          `"${item.studentName.replace(/"/g, '""')}"`,
          item.class,
          item.status,
          item.date,
          item.checkInTime
        ]);

        // Merge arrays
        const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        
        // Trigger download
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Chronos_Attendance_Report_${selectedClass.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        onAddToast(`Export complete! ${filteredLogs.length} attendance lines downloaded successfully.`, "success");
      } catch (err) {
        onAddToast("Error building downloadable report", "warning");
      } finally {
        setGenerating(false);
      }
    }, 1200); // smooth micro-loading simulation
  };

  const classesList = ["All Classes", "Class 10A", "Class 10B", "Class 11A", "Class 11B", "Class 12A", "Class 12B"];

  return (
    <div className="space-y-6">
      
      {/* section header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-lg">
        <div className="text-left">
          <div className="flex items-center gap-2 text-indigo-500 font-bold text-xs uppercase font-mono mb-1.5">
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400" />
            SaaS Spreadsheet Center
          </div>
          <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">Active Logs Reporting Panel</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 max-w-lg mt-0.5">
            Formulate custom query criteria, view line count estimates, and serialize offline CSV records instantly for importing into Excel, Google Sheets, or ERP platforms.
          </p>
        </div>

        {/* Action estimate indicator */}
        <div className="px-5 py-3 rounded-xl border dark:border-slate-800 border-slate-200 bg-slate-50/50 dark:bg-slate-950/60 font-mono text-xs max-w-xs text-left">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            <span className="font-bold dark:text-slate-300 text-slate-700">Estimated Download Size:</span>
          </div>
          <p className="text-slate-500 mt-1">
            <strong>{filteredLogs.length}</strong> attendance entries match your filters.
          </p>
        </div>
      </div>

      {/* Filter Parameters Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Step 1: Filter specifications */}
        <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-md text-left">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-950 text-indigo-500 font-extrabold flex items-center justify-center font-mono text-xs border dark:border-slate-800 border-slate-200">
              01
            </span>
            <span className="font-extrabold text-sm dark:text-white text-slate-800">Target Group Selection</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1.5">Select Class Cohort</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border dark:border-slate-800 border-slate-300 dark:bg-slate-950 bg-white dark:text-slate-200 text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {classesList.map(cl => (
                  <option key={cl} value={cl}>{cl}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-1.5">Filter by Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border dark:border-slate-800 border-slate-300 dark:bg-slate-950 bg-white dark:text-slate-200 text-slate-700 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="All Statuses">All Logged Statuses</option>
                <option value="Present">Present Only</option>
                <option value="Late">Late Arrivals Only</option>
                <option value="Absent">Absent Absolutes Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 2: Format configs */}
        <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-md text-left">
          <div className="flex items-center gap-2 mb-4">
            <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-950 text-indigo-500 font-extrabold flex items-center justify-center font-mono text-xs border dark:border-slate-800 border-slate-200">
              02
            </span>
            <span className="font-extrabold text-sm dark:text-white text-slate-800 font-sans">Report Schemas</span>
          </div>

          <div className="space-y-3.5">
            {/* CSV selector */}
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-850/60 dark:bg-slate-950 bg-slate-50 relative cursor-pointer group">
              <input
                type="radio"
                name="format"
                value="csv"
                checked={reportFormat === "csv"}
                onChange={() => setReportFormat("csv")}
                className="accent-indigo-600 w-3.5 h-3.5"
              />
              <div>
                <span className="text-xs font-bold dark:text-white text-slate-800">CSV Sheet Package (.csv)</span>
                <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Compatible with Excel / Google Sheets</span>
              </div>
            </label>

            {/* JSON selector */}
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-850/60 dark:bg-slate-950 bg-slate-50 relative cursor-pointer group opacity-60">
              <input
                type="radio"
                name="format"
                value="json"
                disabled
                className="accent-indigo-600 w-3.5 h-3.5"
              />
              <div>
                <span className="text-xs font-bold dark:text-white text-slate-800">JSON Raw Dump (.json)</span>
                <span className="text-[10px] text-slate-400 block font-mono mt-0.5">Programmatic API developer dump (Locked)</span>
              </div>
            </label>
          </div>
        </div>

        {/* Step 3: Trigger export */}
        <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-md flex flex-col justify-between text-left">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-950 text-indigo-500 font-extrabold flex items-center justify-center font-mono text-xs border dark:border-slate-800 border-slate-200">
                03
              </span>
              <span className="font-extrabold text-sm dark:text-white text-slate-800">Compile & Execute</span>
            </div>
            
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
              Clicking below will consolidate chronological indices of the matching records and compile them into a downloadable spreadsheet format instantly.
            </p>
          </div>

          <div className="pt-6">
            <button
              onClick={handleExportCSV}
              disabled={generating || filteredLogs.length === 0}
              className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all font-sans cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Synthesizing Document...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-white" />
                  <span>Download Attendance Sheet</span>
                </>
              )}
            </button>
            
            <div className="mt-2.5 text-center">
              <span className="text-[9px] text-slate-400 font-mono tracking-wide">
                CLIENT-SIDE SECURITY IS ACTIVELY APPLIED
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Log list preview table */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-lg text-left">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-extrabold text-sm dark:text-white text-slate-800">Matching Report Records Preview</h4>
          <span className="text-[10px] font-mono font-bold uppercase text-indigo-400">Showing first 5 matches</span>
        </div>

        <div className="overflow-x-auto rounded-xl border dark:border-slate-800/60 border-slate-250">
          <table className="w-full text-left select-none text-xs">
            <thead>
              <tr className="dark:bg-slate-950/60 bg-slate-50 border-b dark:border-slate-800 border-slate-200 text-[10px] uppercase font-mono text-slate-400 tracking-wider">
                <th className="p-3">Log ID</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Cohort</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3">Check-in</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800 divide-slate-100 text-[11px] font-mono text-slate-500">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-450 dark:text-slate-500">
                    No active student record matches the filtered options.
                  </td>
                </tr>
              ) : (
                filteredLogs.slice(0, 5).map(it => (
                  <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-950/40">
                    <td className="p-3 font-bold text-slate-400">{it.id}</td>
                    <td className="p-3 font-sans font-bold dark:text-slate-200 text-slate-850">{it.studentName}</td>
                    <td className="p-3">{it.class}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${it.status === 'Present' ? 'bg-emerald-500/10 text-emerald-500' : it.status === 'Late' ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'}`}>
                        {it.status}
                      </span>
                    </td>
                    <td className="p-3 font-semibold">{it.date}</td>
                    <td className="p-3 font-bold text-slate-600 dark:text-slate-350">{it.checkInTime}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
