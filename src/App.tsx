import React, { useState, useEffect } from "react";
import { 
  getRelativeDateString, 
  INITIAL_STUDENTS, 
  INITIAL_TEACHERS, 
  INITIAL_NOTIFICATIONS, 
  generateHistoryData 
} from "./data/mockData";
import { Student, AttendanceRecord, Teacher, NotificationItem, AttendanceStatus } from "./types";

// Import custom sections
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatCard from "./components/StatCard";
import AnalyticsCharts from "./components/AnalyticsCharts";
import StudentTable from "./components/StudentTable";
import AddStudentModal from "./components/AddStudentModal";
import TeachersPanel from "./components/TeachersPanel";
import ReportsPanel from "./components/ReportsPanel";
import SettingsPanel from "./components/SettingsPanel";

// Import standard icons
import { 
  Users, 
  CheckCircle2, 
  XSquare, 
  Percent, 
  Clock, 
  FolderGit2, 
  Sparkles, 
  Database, 
  ArrowRight,
  Info,
  CalendarDays,
  Menu,
  FileSpreadsheet,
  AlertOctagon,
  BellRing
} from "lucide-react";

interface Toast {
  id: string;
  text: string;
  type: "success" | "info" | "warning";
}

export default function App() {
  // ----------------------------------------------------
  // A. CORE PERSISTENCE AND STATE INITIALIZATION
  // ----------------------------------------------------
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("chronos_dark_mode");
    return saved !== null ? saved === "true" : true; // default is modern dark mode style
  });

  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(() => getRelativeDateString(0));
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // Load datasets with fallbacks
  const [students, setStudents] = useState<Student[]>(() => {
    const cached = localStorage.getItem("chronos_students");
    return cached ? JSON.parse(cached) : INITIAL_STUDENTS;
  });

  const [logs, setLogs] = useState<AttendanceRecord[]>(() => {
    const cached = localStorage.getItem("chronos_logs");
    return cached ? JSON.parse(cached) : generateHistoryData();
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const cached = localStorage.getItem("chronos_notifications");
    return cached ? JSON.parse(cached) : INITIAL_NOTIFICATIONS;
  });

  const [teachers] = useState<Teacher[]>(INITIAL_TEACHERS);
  
  // Simulation switches
  const [autoSimulate, setAutoSimulate] = useState<boolean>(false);
  const [refreshRate, setRefreshRate] = useState<number>(5); // 5 seconds default
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Current logged supervisor user
  const [currentUser, setCurrentUser] = useState({
    name: "Dr. Robert Langdon",
    role: "Dean of Department",
    avatar: "RL"
  });

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem("chronos_students", JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem("chronos_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("chronos_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("chronos_dark_mode", String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // ----------------------------------------------------
  // B. LIVE FEEDBACK TOAST SYSTEM
  // ----------------------------------------------------
  const addToast = (text: string, type: "success" | "info" | "warning") => {
    const id = `TOAST-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, text, type }]);
    
    // Auto-remove toasts after 3.2 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  // ----------------------------------------------------
  // C. SMART REAL-TIME RFID HARDWARE EMULATOR
  // ----------------------------------------------------
  useEffect(() => {
    if (!autoSimulate) return;

    const interval = setInterval(() => {
      // 1. Find raw students who are currently absent for 'selectedDate' in local records
      const todayLogs = logs.filter(l => l.date === selectedDate);
      const absentStudents = students.filter(student => {
        const studentTodayLog = todayLogs.find(l => l.studentId === student.id);
        return !studentTodayLog || studentTodayLog.status === "Absent";
      });

      if (absentStudents.length === 0) {
        setAutoSimulate(false);
        addToast("Emulator Notice: Attendance sheet fully complete for today!", "info");
        return;
      }

      // 2. Pick a random registered student to sign in
      const targetStudent = absentStudents[Math.floor(Math.random() * absentStudents.length)];
      
      // 3. Status selection: 82% Present, 18% Late
      const status: AttendanceStatus = Math.random() > 0.18 ? "Present" : "Late";
      
      const hh = 8;
      const mm = status === "Present" ? Math.floor(Math.random() * 20) : 31 + Math.floor(Math.random() * 20);
      const ampm = "AM";
      const formatTime = `0${hh}:${mm < 10 ? '0' + mm : mm} ${ampm}`;

      // 4. Update or append log entry
      updateStudentAttendanceOnDate(targetStudent.id, status, selectedDate, formatTime);

      // Create a visual toast and push notification item
      const logText = `${targetStudent.name} synced via Smart NFC scanner (${status} at ${formatTime})`;
      addToast(logText, status === "Present" ? "success" : "warning");

      const newNotif: NotificationItem = {
        id: `NOT-${Date.now()}`,
        text: logText,
        timestamp: "Just Now",
        type: status === "Present" ? "success" : "warning",
        read: false
      };
      setNotifications(prev => [newNotif, ...prev.slice(0, 15)]);

    }, refreshRate * 1000);

    return () => clearInterval(interval);
  }, [autoSimulate, logs, students, selectedDate, refreshRate]);


  // Helper: Core status updater that recalculates historical student attendance rates.
  const updateStudentAttendanceOnDate = (
    studentId: string, 
    newStatus: AttendanceStatus, 
    dateStr: string = selectedDate,
    customTime?: string
  ) => {
    setLogs((prevLogs) => {
      const activeLogs = [...prevLogs];
      const matchIndex = activeLogs.findIndex(l => l.studentId === studentId && l.date === dateStr);

      let checkInTime = "-";
      if (newStatus === "Present") {
        checkInTime = customTime || "08:15 AM";
      } else if (newStatus === "Late") {
        checkInTime = customTime || "08:45 AM";
      }

      const stud = students.find(s => s.id === studentId);
      const studentName = stud ? stud.name : "Student Unknown";
      const classCohort = stud ? stud.class : "Class Unknown";

      if (matchIndex !== -1) {
        // Edit log
        activeLogs[matchIndex] = {
          ...activeLogs[matchIndex],
          status: newStatus,
          checkInTime
        };
      } else {
        // Add log
        activeLogs.push({
          id: `LOG-${Date.now()}-${Math.random()}`,
          studentId,
          studentName,
          class: classCohort,
          status: newStatus,
          date: dateStr,
          checkInTime
        });
      }

      // Re-calculate the global attendance rate for this student in real-time
      setTimeout(() => {
        setStudents((prevStudents) => {
          return prevStudents.map((s) => {
            if (s.id !== studentId) return s;

            // Find all logs of this specific student across all history
            const studentHistory = activeLogs.filter(l => l.studentId === s.id);
            const loggedDays = studentHistory.length || 1;
            const presentLateCount = studentHistory.filter(l => l.status === "Present" || l.status === "Late").length;
            const computedRate = Math.round((presentLateCount / loggedDays) * 100);

            return {
              ...s,
              totalPresent: presentLateCount,
              totalDays: loggedDays,
              attendanceRate: computedRate
            };
          });
        });
      }, 0);

      return activeLogs;
    });
  };

  // ----------------------------------------------------
  // D. ENROLL A NEW STUDENT
  // ----------------------------------------------------
  const handleEnrollStudent = (newS: {
    id: string;
    name: string;
    class: string;
    email: string;
    attendanceRate: number;
  }) => {
    const studentObj: Student = {
      ...newS,
      avatar: newS.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(),
      totalPresent: Math.round(20 * (newS.attendanceRate / 100)),
      totalDays: 20
    };

    setStudents(prev => [...prev, studentObj]);
    
    // Seed initial Present log on current selected date so they aren't blank
    setLogs(prev => [
      ...prev,
      {
        id: `LOG-${Date.now()}`,
        studentId: studentObj.id,
        studentName: studentObj.name,
        class: studentObj.class,
        status: "Present",
        date: selectedDate,
        checkInTime: "08:10 AM"
      }
    ]);

    addToast(`Successfully enrolled ${studentObj.name} to ${studentObj.class}!`, "success");
    setNotifications(prev => [
      {
        id: `NOT-${Date.now()}`,
        text: `Student ${studentObj.name} has been enrolled in ${studentObj.class}.`,
        timestamp: "Just Now",
        type: "success",
        read: false
      },
      ...prev
    ]);
    setShowAddModal(false);
  };

  // ----------------------------------------------------
  // E. STATS AGGREGATORS (TODAY / CURRENT SELECTED DATE)
  // ----------------------------------------------------
  const selectedLogs = logs.filter(log => log.date === selectedDate);
  
  const totalStudentsCount = students.length;
  const presentCount = selectedLogs.filter(l => l.status === "Present").length;
  const lateCount = selectedLogs.filter(l => l.status === "Late").length;
  const absentCount = totalStudentsCount - (presentCount + lateCount);

  const activeCheckinCount = presentCount + lateCount;
  const attendancePct = totalStudentsCount > 0 
    ? Math.round((activeCheckinCount / totalStudentsCount) * 100) 
    : 100;

  const totalClasses = new Set(students.map(s => s.class)).size || 6;

  // ----------------------------------------------------
  // F. DATABASE RESTORATION UTILITY
  // ----------------------------------------------------
  const handleResetToDefaults = () => {
    localStorage.removeItem("chronos_students");
    localStorage.removeItem("chronos_logs");
    localStorage.removeItem("chronos_notifications");
    setStudents(INITIAL_STUDENTS);
    setLogs(generateHistoryData());
    setNotifications(INITIAL_NOTIFICATIONS);
    setSelectedDate(getRelativeDateString(0));
    setAutoSimulate(false);
  };

  const handleLogout = () => {
    if (window.confirm("Do you wish to disconnect the present Terminal Supervisor station?")) {
      addToast("Supervisor station logged out safely.", "info");
    }
  };

  return (
    <div className="min-h-screen flex text-slate-800 dark:text-zinc-150 bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-200">
      
      {/* 1. COLLAPSIBLE NAV SIDEBAR */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={mobileSidebarOpen} 
        setIsOpen={setMobileSidebarOpen}
        onLogout={handleLogout}
      />

      {/* 2. DYNAMIC WORKSPACE BODY CONTAINER */}
      <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
        
        {/* Dynamic header navigation */}
        <Header 
          onMenuToggle={() => setMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          notifications={notifications}
          setNotifications={setNotifications}
          currentUser={currentUser}
        />

        {/* Master central scroll-pane workspace */}
        <main className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Welcome status header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b dark:border-slate-800 pb-6 border-slate-200">
            <div className="text-left">
              <span className="text-[10px] text-indigo-500 font-mono tracking-widest block font-extrabold uppercase">
                Active Terminal Station
              </span>
              <h2 className="text-2xl font-black tracking-tight dark:text-white text-zinc-900 mt-0.5">
                RFID Scanning Control Suite
              </h2>
              <p className="text-slate-400 dark:text-slate-500 text-xs mt-1 font-medium">
                Connected Room: <strong className="font-semibold text-indigo-400">Chronos Hub Gateway 4</strong> | Supervising: <strong className="font-semibold text-emerald-400">{currentUser.name}</strong>
              </p>
            </div>

            {/* Quick date calendar widget on dashboard header */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-white">
              <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
              <label className="text-xs font-mono font-bold dark:text-slate-400 text-slate-500 block">DATESET TARGET:</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  addToast(`Loaded attendance records for ${e.target.value}`, "info");
                }}
                className="text-xs font-mono font-bold uppercase select-none dark:text-slate-200 text-slate-700 bg-transparent focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          {/* 3. DYNAMIC VIEWS MATRIX SWITCHER */}
          
          {/* VIEW A: OVERVIEW DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-8 animate-fade-in">
              
              {/* Stats Counters layout */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
                <StatCard 
                  title="Enrolled Students" 
                  value={totalStudentsCount} 
                  subtext="Registered accounts"
                  icon={Users}
                  colorTheme="blue"
                  trend={{ value: "+1 enrolled", isPositive: true }}
                />
                <StatCard 
                  title="Present Today" 
                  value={presentCount} 
                  subtext={`Date: ${selectedDate}`}
                  icon={CheckCircle2}
                  colorTheme="emerald"
                />
                <StatCard 
                  title="Absent Today" 
                  value={absentCount} 
                  subtext={`Date: ${selectedDate}`}
                  icon={XSquare}
                  colorTheme="rose"
                />
                <StatCard 
                  title="Attendance Rate" 
                  value={`${attendancePct}%`} 
                  subtext="Daily checklist ratio"
                  icon={Percent}
                  colorTheme="indigo"
                  trend={{ value: `${attendancePct >= 90 ? 'Excellent' : 'Low alert'}`, isPositive: attendancePct >= 90 }}
                />
                <StatCard 
                  title="Late Arrivals" 
                  value={lateCount} 
                  subtext="Checked post-08:30"
                  icon={Clock}
                  colorTheme="amber"
                />
                <StatCard 
                  title="Active Cohorts" 
                  value={totalClasses} 
                  subtext="Academic room ports"
                  icon={FolderGit2}
                  colorTheme="purple"
                />
              </div>

              {/* Attendance Analytics Graphical Panels */}
              <AnalyticsCharts logs={logs} />

              {/* Student registry summary list */}
              <StudentTable 
                students={students}
                logs={logs}
                selectedDate={selectedDate}
                onUpdateStatus={updateStudentAttendanceOnDate}
                onAddStudentClick={() => setShowAddModal(true)}
              />

            </div>
          )}

          {/* VIEW B: FULL ATTENDANCE LOG GRID */}
          {activeTab === "attendance" && (
            <div className="space-y-6 animate-fade-in">
              {/* Inline alerts list banner */}
              <div className="p-4 rounded-xl border dark:border-indigo-950 border-indigo-100 bg-indigo-50/20 text-indigo-600 dark:text-indigo-400 text-xs text-left leading-normal flex items-start gap-3">
                <Info className="w-5 h-5 shrink-0" />
                <p>
                  <strong>RFID Synced Registry:</strong> Adjust status registers manually by clicking P (Present), L (Late), or A (Absent) in the checklist table column below. All computations stream live inside storage.
                </p>
              </div>

              <StudentTable 
                students={students}
                logs={logs}
                selectedDate={selectedDate}
                onUpdateStatus={updateStudentAttendanceOnDate}
                onAddStudentClick={() => setShowAddModal(true)}
              />
            </div>
          )}

          {/* VIEW C: STUDENTS REGISTRY LIST */}
          {activeTab === "students" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="font-extrabold text-sm dark:text-white text-slate-800">Total Registered Student Records</h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-mono mt-0.5 uppercase tracking-wide">COMPREHENSIVE STUDENT PORTFOLIOS</p>
                  </div>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-4 py-2 font-extrabold bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 text-xs flex items-center gap-2 shadow"
                  >
                    + Enroll New Student
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {students.map(s => {
                    // search logs count for rate
                    const stHistory = logs.filter(l => l.studentId === s.id);
                    const absCount = stHistory.filter(l => l.status === "Absent").length;
                    const lCount = stHistory.filter(l => l.status === "Late").length;
                    const pCount = stHistory.filter(l => l.status === "Present").length;

                    return (
                      <div key={s.id} className="p-5 rounded-xl border dark:border-slate-800/80 border-slate-200 bg-slate-50/50 dark:bg-slate-950/40 relative overflow-hidden group hover:border-slate-700 hover:scale-[1.01] transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-zinc-800 text-white font-extrabold flex items-center justify-center text-xs">
                              {s.avatar}
                            </div>
                            <div>
                              <span className="text-[10px] text-indigo-400 font-mono font-bold block">{s.id}</span>
                              <h4 className="font-bold text-sm dark:text-zinc-100 text-slate-800 mt-0.5 group-hover:text-indigo-400 transition-colors">{s.name}</h4>
                            </div>
                          </div>
                          
                          <span className="font-mono font-bold text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-500 px-2 py-0.5 rounded-lg border border-indigo-500/10">
                            {s.class}
                          </span>
                        </div>

                        {/* Email address info inside container */}
                        <div className="mt-4 pt-3 border-t dark:border-slate-800/80 border-slate-100 space-y-1.5 text-xs">
                          <p className="text-slate-400 dark:text-slate-500 font-medium">Email: <span className="text-slate-700 dark:text-slate-350">{s.email}</span></p>
                          <div className="flex justify-between font-mono text-[10px] pt-1">
                            <span>Logged Present: <strong className="text-emerald-500">{pCount}</strong></span>
                            <span>Late: <strong className="text-amber-500">{lCount}</strong></span>
                            <span>Absent: <strong className="text-rose-500">{absCount}</strong></span>
                          </div>
                        </div>

                        {/* Dynamic rating widget on bottoms */}
                        <div className="mt-4 pt-3 border-t dark:border-slate-800/80 border-slate-100 flex items-center justify-between text-xs">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">Cumulative rate:</span>
                          <span className={`font-mono font-extrabold ${s.attendanceRate >= 90 ? 'text-emerald-400' : s.attendanceRate >= 80 ? 'text-amber-400' : 'text-rose-400'}`}>
                            {s.attendanceRate}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VIEW D: TEACHERS */}
          {activeTab === "teachers" && (
            <div className="space-y-6 animate-fade-in text-left">
              <TeachersPanel teachers={teachers} />
            </div>
          )}

          {/* VIEW E: REPORTS GENERATION */}
          {activeTab === "reports" && (
            <div className="space-y-6 animate-fade-in text-left">
              <ReportsPanel 
                students={students} 
                logs={logs} 
                onAddToast={addToast} 
              />
            </div>
          )}

          {/* VIEW F: DEEP ANALYTICS */}
          {activeTab === "analytics" && (
            <div className="space-y-8 animate-fade-in text-left">
              <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200">
                <h3 className="font-extrabold text-sm dark:text-white text-slate-800">Advanced Analytics Hub</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono uppercase mt-0.5 tracking-wider">HISTOGRAM MATRIX AND RATE TRENDS</p>
              </div>

              <AnalyticsCharts logs={logs} />
            </div>
          )}

          {/* VIEW G: SYSTEM SETTINGS */}
          {activeTab === "settings" && (
            <div className="space-y-6 animate-fade-in text-left">
              <SettingsPanel 
                autoSimulate={autoSimulate}
                setAutoSimulate={setAutoSimulate}
                refreshRate={refreshRate}
                setRefreshRate={setRefreshRate}
                onResetDatabase={handleResetToDefaults}
                onAddToast={addToast}
                currentUser={currentUser}
                setCurrentUser={setCurrentUser}
              />
            </div>
          )}

        </main>

        {/* 4. VISUAL FLOATING ACTION ALERTS TOAST LAYOUT */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
          {toasts.map((toast) => (
            <div 
              key={toast.id}
              className={`p-4 rounded-xl border flex items-start gap-3 shadow-2xl backdrop-blur-md text-xs font-semibold hover:opacity-90 transform translate-y-0 transition-all duration-300 pointer-events-auto leading-normal select-none relative overflow-hidden dark:bg-slate-900 bg-white
                ${toast.type === "success" 
                  ? "dark:border-emerald-500/20 border-emerald-100 shadow-emerald-500/5 text-emerald-600 dark:text-emerald-400" 
                  : toast.type === "warning"
                  ? "dark:border-amber-500/20 border-amber-100 shadow-amber-500/5 text-amber-600 dark:text-amber-400 animate-pulse"
                  : "dark:border-indigo-500/20 border-indigo-100 shadow-indigo-500/5 text-indigo-600 dark:text-indigo-400"
                }`}
            >
              <div className="shrink-0 mt-0.5">
                {toast.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : toast.type === "warning" ? (
                  <AlertOctagon className="w-4 h-4 text-amber-500" />
                ) : (
                  <Info className="w-4 h-4 text-indigo-400" />
                )}
              </div>
              
              <p className="flex-1 text-left">{toast.text}</p>
            </div>
          ))}
        </div>

      </div>

      {/* 5. FLOATING QUICK ACTION BUTTON (FAB) FOR ENROLLMENT */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 z-40 lg:bottom-8 lg:right-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full p-4 hover:scale-110 shadow-lg shadow-indigo-600/30 font-bold transition-all flex items-center justify-center cursor-pointer"
        title="Quick enroll new student"
      >
        <Sparkles className="w-5.5 h-5.5 text-white" />
      </button>

      {/* 6. CONROLLING MODAL POPUP DIALOG */}
      {showAddModal && (
        <AddStudentModal 
          onClose={() => setShowAddModal(false)}
          onSave={handleEnrollStudent}
          existingStudentCount={students.length}
        />
      )}

    </div>
  );
}
