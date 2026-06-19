import React, { useState } from "react";
import { Student, AttendanceRecord, AttendanceStatus } from "../types";
import { Search, ArrowUpDown, ChevronLeft, ChevronRight, SlidersHorizontal, CheckCircle2, AlertCircle, XCircle } from "lucide-react";

interface StudentTableProps {
  students: Student[];
  logs: AttendanceRecord[];
  selectedDate: string;
  onUpdateStatus: (studentId: string, newStatus: AttendanceStatus) => void;
  onAddStudentClick: () => void;
}

type SortField = "id" | "name" | "class" | "status" | "checkInTime";
type SortOrder = "asc" | "desc";

export default function StudentTable({ 
  students, 
  logs, 
  selectedDate, 
  onUpdateStatus,
  onAddStudentClick 
}: StudentTableProps) {
  
  // States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("All Classes");
  const [selectedStatus, setSelectedStatus] = useState("All Statuses");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 1. Get student logs matching selected Date
  const activeDateLogs = logs.filter(log => log.date === selectedDate);

  // Compile combined records: For every student, check if they have a log on this date
  const combinedRecords = students.map(student => {
    const matchingLog = activeDateLogs.find(log => log.studentId === student.id);
    return {
      id: student.id,
      name: student.name,
      class: student.class,
      email: student.email,
      attendanceRate: student.attendanceRate,
      status: (matchingLog?.status || "Absent") as AttendanceStatus,
      checkInTime: matchingLog?.checkInTime || "-"
    };
  });

  // 2. Filter records
  const filteredRecords = combinedRecords.filter(row => {
    const matchesSearch = 
      row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      row.class.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass = selectedClass === "All Classes" || row.class === selectedClass;
    
    const matchesStatus = selectedStatus === "All Statuses" || row.status === selectedStatus;

    return matchesSearch && matchesClass && matchesStatus;
  });

  // 3. Sort records
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    let comparison = 0;
    
    if (sortField === "id") comparison = a.id.localeCompare(b.id);
    else if (sortField === "name") comparison = a.name.localeCompare(b.name);
    else if (sortField === "class") comparison = a.class.localeCompare(b.class);
    else if (sortField === "status") comparison = a.status.localeCompare(b.status);
    else if (sortField === "checkInTime") comparison = a.checkInTime.localeCompare(b.checkInTime);

    return sortOrder === "asc" ? comparison : -comparison;
  });

  // 4. Pagination
  const totalRecords = sortedRecords.length;
  const totalPages = Math.ceil(totalRecords / pageSize) || 1;
  const displayedRecords = sortedRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  // Status badge styling helper
  const getStatusBadge = (status: AttendanceStatus) => {
    switch (status) {
      case "Present":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Present
          </span>
        );
      case "Late":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <AlertCircle className="w-3.5 h-3.5 animate-pulse" />
            Late
          </span>
        );
      case "Absent":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/20">
            <XCircle className="w-3.5 h-3.5" />
            Absent
          </span>
        );
    }
  };

  const classesList = ["All Classes", "Class 10A", "Class 10B", "Class 11A", "Class 11B", "Class 12A", "Class 12B"];

  return (
    <div className="rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-xl overflow-hidden">
      
      {/* Table Filters/Controls header */}
      <div className="p-6 border-b dark:border-slate-800 border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
        
        <div>
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-white">Student Attendance Registry</h3>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono mt-0.5 text-left">
            MANAGING {filteredRecords.length} OF {students.length} ENROLLED STUDENTS
          </p>
        </div>

        {/* Filters Panel */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Action search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Quick search student..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-8 pr-3 py-1.5 text-xs border dark:border-slate-800 border-slate-300 rounded-xl bg-slate-100/50 dark:bg-slate-950/50 dark:text-slate-300 text-slate-700 focus:ring-1 focus:ring-indigo-500 w-44"
            />
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          </div>

          {/* Filter by Cohort Class */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Cohort</span>
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-xl border dark:border-slate-800 border-slate-300 dark:bg-slate-950 bg-white dark:text-slate-200 text-slate-700 font-medium"
            >
              {classesList.map(cl => (
                <option key={cl} value={cl}>{cl}</option>
              ))}
            </select>
          </div>

          {/* Filter by Status */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">Status</span>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 text-xs rounded-xl border dark:border-slate-800 border-slate-300 dark:bg-slate-950 bg-white dark:text-slate-200 text-slate-700 font-medium"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
            </select>
          </div>

          {/* Add Student Control Button */}
          <button
            onClick={onAddStudentClick}
            className="px-3.5 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 shadow shadow-indigo-600/25 transition-all text-left"
          >
            + Add Student
          </button>
        </div>
      </div>

      {/* Grid container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b dark:border-slate-800 border-slate-200 dark:bg-slate-950/40 bg-slate-50 text-[10px] tracking-wider text-slate-400 uppercase font-mono font-bold select-none">
              <th className="py-3 px-6 cursor-pointer hover:text-slate-200" onClick={() => handleSort("id")}>
                <div className="flex items-center gap-1">Student ID <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="py-3 px-6 cursor-pointer hover:text-slate-200" onClick={() => handleSort("name")}>
                <div className="flex items-center gap-1">Student Name <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="py-3 px-6 cursor-pointer hover:text-slate-200" onClick={() => handleSort("class")}>
                <div className="flex items-center gap-1">Class Cohort <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="py-3 px-6 cursor-pointer hover:text-slate-200" onClick={() => handleSort("status")}>
                <div className="flex items-center gap-1">Status Today <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="py-3 px-6 cursor-pointer hover:text-slate-200" onClick={() => handleSort("checkInTime")}>
                <div className="flex items-center gap-1">Check-in Time <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="py-3 px-6">Avg Attendance</th>
              <th className="py-3 px-6 text-right">Quick Attendance Adjuster</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800 divide-slate-100 text-xs text-slate-700 dark:text-slate-300">
            {displayedRecords.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <SlidersHorizontal className="w-8 h-8 text-slate-300 dark:text-slate-700 animate-pulse" />
                    <span>No matching student records found</span>
                  </div>
                </td>
              </tr>
            ) : (
              displayedRecords.map((row) => (
                <tr 
                  key={row.id} 
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 transition-colors group"
                >
                  {/* Student ID */}
                  <td className="py-4 px-6 font-mono text-xs text-slate-500 font-bold">
                    {row.id}
                  </td>
                  
                  {/* Name with elegant mini avatar initials */}
                  <td className="py-4 px-6 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-slate-200 to-indigo-100 dark:from-slate-850 dark:to-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-[10px] border border-indigo-500/10">
                        {row.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                          {row.name}
                        </div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                          {row.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Class Cohort */}
                  <td className="py-4 px-6 font-mono text-xs dark:text-slate-400 text-slate-600">
                    {row.class}
                  </td>

                  {/* Badged Attendance Status Today */}
                  <td className="py-4 px-6">
                    {getStatusBadge(row.status)}
                  </td>

                  {/* Time checkin */}
                  <td className="py-4 px-6 font-mono font-medium text-slate-500 dark:text-slate-400">
                    {row.checkInTime}
                  </td>

                  {/* Average Attendance Percentage */}
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono font-bold w-10 text-slate-800 dark:text-white">
                        {row.attendanceRate}%
                      </span>
                      {/* Dynamic tiny progress bar inside column */}
                      <div className="w-16 h-1.5 dark:bg-slate-800 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                        <div 
                          style={{ width: `${row.attendanceRate}%` }}
                          className={`h-full rounded-full ${row.attendanceRate >= 90 ? "bg-emerald-500" : row.attendanceRate >= 80 ? "bg-indigo-500" : "bg-rose-500"}`}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Quick Attendance adjuster action button group */}
                  <td className="py-3 px-6 text-right">
                    <div className="inline-flex rounded-lg border dark:border-slate-800 border-slate-300 p-0.5 dark:bg-slate-950 bg-slate-50/80 gap-0.5 shadow-sm">
                      <button
                        onClick={() => onUpdateStatus(row.id, "Present")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all
                          ${row.status === "Present"
                            ? "bg-emerald-500 text-white shadow shadow-emerald-500/25" 
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          }`}
                        title="Mark Present"
                      >
                        P
                      </button>
                      <button
                        onClick={() => onUpdateStatus(row.id, "Late")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all
                          ${row.status === "Late"
                            ? "bg-amber-500 text-white shadow shadow-amber-500/25" 
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          }`}
                        title="Mark Late"
                      >
                        L
                      </button>
                      <button
                        onClick={() => onUpdateStatus(row.id, "Absent")}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all
                          ${row.status === "Absent"
                            ? "bg-rose-500 text-white shadow shadow-rose-500/25" 
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          }`}
                        title="Mark Absent"
                      >
                        A
                      </button>
                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer Controls */}
      <div className="p-4 border-t dark:border-slate-800 border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4 dark:bg-slate-950 bg-slate-50/50">
        
        {/* Page size controller */}
        <div className="flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
          <span>Show rows:</span>
          <select 
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="px-2 py-1 rounded-lg border dark:border-slate-800 border-slate-300 dark:bg-slate-900 bg-white text-xs dark:text-slate-300 text-slate-700 font-bold"
          >
            {[5, 10, 15, 25].map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <span className="font-mono">
            (Viewing {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, totalRecords)} of {totalRecords} matching results)
          </span>
        </div>

        {/* Prev/Next buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border dark:border-slate-850/80 border-slate-300 dark:bg-slate-900 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all dark:text-slate-400"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-1 text-xs">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 font-mono font-bold rounded-lg transition-all
                  ${currentPage === pageNum 
                    ? "bg-indigo-600 text-white shadow shadow-indigo-600/20" 
                    : "border dark:border-slate-850/80 border-slate-300 hover:bg-slate-50 dark:bg-slate-900 bg-white text-slate-600 dark:text-slate-400"
                  }`}
              >
                {pageNum}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
            className="p-1.5 rounded-lg border dark:border-slate-850/80 border-slate-300 dark:bg-slate-900 bg-white text-slate-600 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all dark:text-slate-400"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
