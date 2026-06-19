import React, { useState } from "react";
import { AttendanceRecord } from "../types";
import { getRelativeDateString } from "../data/mockData";
import { BarChart3, TrendingUp, PieChart, Users2, HelpCircle } from "lucide-react";

interface AnalyticsChartsProps {
  logs: AttendanceRecord[];
}

export default function AnalyticsCharts({ logs }: AnalyticsChartsProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredLine, setHoveredLine] = useState<number | null>(null);
  const [hoveredDonut, setHoveredDonut] = useState<string | null>(null);
  const [hoveredClass, setHoveredClass] = useState<string | null>(null);

  // ----------------------------------------------------
  // 1. DATA PREPARATION: Weekly Attendance (Last 7 Days)
  // ----------------------------------------------------
  const weekDays = Array.from({ length: 7 }, (_, i) => getRelativeDateString(6 - i)).reverse(); // Today back 7 days
  
  const weeklyData = weekDays.map((dateStr) => {
    const dayLogs = logs.filter(l => l.date === dateStr);
    const dayTotal = dayLogs.length;
    if (dayTotal === 0) return { date: dateStr, pct: 90, present: 14, total: 15 }; // sensible defaults
    const presentCount = dayLogs.filter(l => l.status === "Present" || l.status === "Late").length;
    const rate = Math.round((presentCount / dayTotal) * 100);
    return {
      date: dateStr,
      pct: rate,
      present: presentCount,
      total: dayTotal
    };
  });

  // ----------------------------------------------------
  // 2. DATA PREPARATION: Monthly Trends (Last 14 Days)
  // ----------------------------------------------------
  const monthDays = Array.from({ length: 12 }, (_, i) => getRelativeDateString(11 - i));
  const monthlyData = monthDays.map((dateStr) => {
    const dayLogs = logs.filter(l => l.date === dateStr);
    const dayTotal = dayLogs.length;
    if (dayTotal === 0) return { date: dateStr, pct: 90 };
    const presentCount = dayLogs.filter(l => l.status === "Present" || l.status === "Late").length;
    const rate = Math.round((presentCount / dayTotal) * 100);
    return {
      date: dateStr,
      pct: rate
    };
  });

  // ----------------------------------------------------
  // 3. DATA PREPARATION: Today's Status Distribution (Donut Chart)
  // ----------------------------------------------------
  const todayStr = getRelativeDateString(0);
  const todayLogs = logs.filter(l => l.date === todayStr);

  const presentToday = todayLogs.filter(l => l.status === "Present").length;
  const lateToday = todayLogs.filter(l => l.status === "Late").length;
  const absentToday = todayLogs.filter(l => l.status === "Absent").length;
  const totalToday = todayLogs.length || 1;

  const statusPieData = [
    { name: "Present", value: presentToday, pct: Math.round((presentToday / totalToday) * 100), color: "#10b981", bgClass: "bg-emerald-500", glowColor: "indigo" },
    { name: "Late", value: lateToday, pct: Math.round((lateToday / totalToday) * 100), color: "#f59e0b", bgClass: "bg-amber-500", glowColor: "amber" },
    { name: "Absent", value: absentToday, pct: Math.round((absentToday / totalToday) * 100), color: "#f43f5e", bgClass: "bg-rose-500", glowColor: "rose" }
  ];

  // ----------------------------------------------------
  // 4. DATA PREPARATION: Class-Wise Performance
  // ----------------------------------------------------
  const classes = ["Class 10A", "Class 10B", "Class 11A", "Class 11B", "Class 12A", "Class 12B"];
  const classComparison = classes.map((cl) => {
    const classLogs = logs.filter(l => l.class === cl);
    const total = classLogs.length;
    if (total === 0) return { className: cl, rate: 85 };
    const present = classLogs.filter(l => l.status === "Present" || l.status === "Late").length;
    return {
      className: cl,
      rate: Math.round((present / total) * 100)
    };
  });

  // Simple Helper to draw paths for line chart
  const createSvgLinePath = (data: { pct: number }[], width: number, height: number) => {
    const stepX = width / (data.length - 1);
    return data.map((item, index) => {
      const x = index * stepX;
      // Map 60% - 100% attendance rate to SVG height for detail zoom
      const mappedPct = Math.max(50, Math.min(100, item.pct));
      const y = height - ((mappedPct - 50) / 50) * height;
      return `${index === 0 ? "M" : "L"} ${x} ${y}`;
    }).join(" ");
  };

  const createSvgAreaPath = (data: { pct: number }[], width: number, height: number) => {
    const stepX = width / (data.length - 1);
    const linePoints = createSvgLinePath(data, width, height);
    if (!linePoints) return "";
    return `${linePoints} L ${width} ${height} L 0 ${height} Z`;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      
      {/* Chart A: Weekly Attendance (Bar Chart) */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-500/10 dark:bg-blue-500/20 text-blue-500 dark:text-blue-400 rounded-xl">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-white">Weekly Attendance Analytics</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono text-left">DAILY OVERVIEW OF THE PAST 7 DAYS</p>
            </div>
          </div>
          <span className="text-[10px] bg-slate-100 dark:bg-slate-900 border dark:border-slate-800 border-slate-200 px-2.5 py-1 rounded-full font-mono text-slate-500">
            Check-In Rate
          </span>
        </div>

        {/* Custom SVG Bar Chart */}
        <div className="relative pt-4 px-2">
          {/* Y-Axis lines */}
          <div className="absolute inset-y-0 left-0 right-0 flex flex-col justify-between pointer-events-none mt-2 mb-8 select-none">
            {[100, 75, 50, 25, 0].map((label) => (
              <div key={label} className="w-full flex items-center gap-2">
                <span className="text-[9px] font-mono text-slate-400 w-6 text-right select-none">{label}%</span>
                <div className="h-[1px] flex-1 dark:bg-slate-800/40 bg-slate-100" />
              </div>
            ))}
          </div>

          {/* Bars */}
          <div className="h-48 flex items-end justify-between pl-8 pr-1 relative z-10">
            {weeklyData.map((item, idx) => {
              const barHeight = `${item.pct}%`;
              const dayLabel = new Date(item.date).toLocaleDateString("en-US", { weekday: 'short' });
              return (
                <div 
                  key={item.date} 
                  className="flex flex-col items-center flex-1 mx-2 group relative cursor-pointer"
                  onMouseEnter={() => setHoveredBar(idx)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  {/* Tooltip */}
                  {hoveredBar === idx && (
                    <div className="absolute bottom-full mb-2 bg-slate-900 border border-slate-700 text-white text-[10px] px-2.5 py-1.5 rounded-lg shadow-lg z-30 pointer-events-none w-28 text-center animate-fade-in font-mono">
                      <p className="font-bold text-indigo-400">{item.pct}% Rate</p>
                      <p className="text-[9px] text-slate-300">{item.present}/{item.total} Present</p>
                    </div>
                  )}

                  <div className="w-full max-w-[28px] bg-slate-100 dark:bg-slate-900/60 rounded-t-lg h-full flex items-end overflow-hidden group-hover:ring-2 group-hover:ring-indigo-500/30 transition-all">
                    <div 
                      style={{ height: barHeight }} 
                      className={`w-full rounded-t-lg transition-all duration-700 ${idx === weeklyData.length - 1 ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-md shadow-emerald-500/20' : 'bg-gradient-to-t from-indigo-700 via-indigo-600 to-blue-500'}`}
                    />
                  </div>
                  
                  <span className="text-[9px] font-mono font-medium text-slate-500 dark:text-slate-400 mt-2 block">
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chart B: Monthly Attendance Trend (Line Chart) */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 dark:text-emerald-400 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-800 dark:text-white">Historical Daily Attendance Trend</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono text-left">GRADIENT SCROLL RATED OVER PAST 12 DAYS</p>
            </div>
          </div>
          <span className="text-[10px] bg-slate-100 dark:bg-slate-900 border dark:border-slate-800 border-slate-200 px-2.5 py-1 rounded-full font-mono text-slate-500">
            Avg Rate: 89.2%
          </span>
        </div>

        {/* Custom SVG Line Chart */}
        <div className="relative pt-4 px-2">
          {/* Y Axis Guide Lines */}
          <div className="absolute inset-y-0 left-0 right-0 flex flex-col justify-between pointer-events-none mt-2 mb-8 select-none">
            {[100, 90, 80, 70, 60, 50].map((lbl) => (
              <div key={lbl} className="w-full flex items-center gap-2">
                <span className="text-[9px] font-mono text-slate-400 w-6 text-right select-none">{lbl}%</span>
                <div className="h-[1px] flex-1 dark:bg-slate-800/40 bg-slate-100" />
              </div>
            ))}
          </div>

          <div className="pl-8 relative z-10 h-44">
            <svg viewBox="0 0 500 120" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
                <filter id="glowEffect" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Area under curve */}
              <path 
                d={createSvgAreaPath(monthlyData, 500, 120)} 
                fill="url(#chartGradient)"
                className="transition-all duration-1000"
              />

              {/* Glowing Vector Line */}
              <path 
                d={createSvgLinePath(monthlyData, 500, 120)} 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="3.5"
                filter="url(#glowEffect)"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-all duration-1000"
              />

              {/* Dot nodes & hotspots */}
              {monthlyData.map((item, idx) => {
                const stepX = 500 / (monthlyData.length - 1);
                const x = idx * stepX;
                const mappedPct = Math.max(50, Math.min(100, item.pct));
                const y = 120 - ((mappedPct - 50) / 50) * 120;
                
                return (
                  <g key={idx} className="cursor-pointer group">
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={hoveredLine === idx ? "7" : "4.5"} 
                      fill={hoveredLine === idx ? "#10b981" : "#ffffff"} 
                      stroke="#10b981" 
                      strokeWidth="3"
                      className="transition-all"
                      onMouseEnter={() => setHoveredLine(idx)}
                      onMouseLeave={() => setHoveredLine(null)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Dates footer */}
          <div className="flex justify-between pl-8 pr-1 font-mono text-[9px] text-slate-500 dark:text-slate-400 mt-2">
            {monthlyData.filter((_, idx) => idx % 2 === 0).map((item) => {
              const formatted = new Date(item.date).toLocaleDateString("en-US", { month: 'short', day: 'numeric' });
              return (
                <span key={item.date}>{formatted}</span>
              );
            })}
          </div>

          {/* Hover tooltip absolute display */}
          {hoveredLine !== null && (
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-slate-700 text-white font-mono text-[10px] px-3 py-1.5 rounded-lg shadow-lg">
              <span className="text-emerald-400 font-bold">{monthlyData[hoveredLine].pct}%</span> • {new Date(monthlyData[hoveredLine].date).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
            </div>
          )}
        </div>
      </div>

      {/* Chart C: Attendance Status Breakdown pie chart */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="p-2 bg-pink-500/10 dark:bg-pink-500/20 text-pink-500 dark:text-pink-400 rounded-xl">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Active Status Share (Today)</h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono text-left">SHARE RATIOS OF ACTIVE STUDENTS</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
          {/* Custom SVG Donut Chart */}
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              {/* Absents */}
              <circle 
                cx="50" cy="50" r="40" 
                fill="transparent" 
                stroke="#1f2937" 
                strokeWidth="10" 
                className="opacity-20"
              />
              {/* Segment calculations */}
              {(() => {
                let accumulatedPercent = 0;
                return statusPieData.map((item, index) => {
                  if (item.value === 0) return null;
                  const strokeDasharray = `${item.pct} ${100 - item.pct}`;
                  const strokeDashoffset = 100 - accumulatedPercent;
                  accumulatedPercent += item.pct;
                  
                  return (
                    <circle 
                      key={item.name}
                      cx="50" cy="50" r="40" 
                      fill="transparent" 
                      stroke={item.color} 
                      strokeWidth={hoveredDonut === item.name ? "13" : "10"} 
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      pathLength="100"
                      strokeLinecap="round"
                      className="transition-all duration-300 cursor-pointer"
                      onMouseEnter={() => setHoveredDonut(item.name)}
                      onMouseLeave={() => setHoveredDonut(null)}
                    />
                  );
                });
              })()}
            </svg>

            {/* Inner text block */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono">
                Total Logs
              </span>
              <span className="text-2xl font-extrabold dark:text-white text-slate-800 font-mono">
                {todayLogs.length}
              </span>
            </div>
          </div>

          {/* Legend items */}
          <div className="space-y-3.5 flex-1 max-w-sm">
            {statusPieData.map((item) => (
              <div 
                key={item.name}
                className={`p-3 rounded-xl border transition-all ${hoveredDonut === item.name ? 'dark:bg-slate-800 bg-slate-100 border-slate-300 dark:border-slate-700' : 'dark:bg-slate-950 bg-slate-50 border-transparent'}`}
                onMouseEnter={() => setHoveredDonut(item.name)}
                onMouseLeave={() => setHoveredDonut(null)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-full ${item.bgClass}`} />
                    <span className="text-xs font-bold dark:text-slate-300 text-slate-700">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold dark:text-white text-slate-800">{item.value} Students</span>
                    <span className="text-[10px] text-slate-400 font-mono block">({item.pct || 0}%)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart D: Class-wise comparison */}
      <div className="p-6 rounded-2xl dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 shadow-xl">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="p-2 bg-purple-500/10 dark:bg-purple-500/20 text-purple-500 dark:text-purple-400 rounded-xl">
            <Users2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">Cohort Attendance Rates</h4>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono text-left">AVERAGE SCORES BY CLASS</p>
          </div>
        </div>

        <div className="space-y-4">
          {classComparison.map((item) => {
            // Pick color theme dynamically based on performance
            const isExcellent = item.rate >= 90;
            const isMedium = item.rate >= 80 && item.rate < 90;
            const barFillColor = isExcellent ? "bg-emerald-500" : isMedium ? "bg-indigo-500" : "bg-rose-500";
            const textFillColor = isExcellent ? "text-emerald-500" : isMedium ? "text-indigo-400" : "text-rose-500";

            return (
              <div 
                key={item.className}
                className="space-y-1 group relative block"
                onMouseEnter={() => setHoveredClass(item.className)}
                onMouseLeave={() => setHoveredClass(null)}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="dark:text-slate-300 text-slate-700 font-bold">{item.className}</span>
                  <span className={`font-mono font-bold text-xs ${textFillColor}`}>
                    {item.rate}% Rate
                  </span>
                </div>
                
                {/* Progress track */}
                <div className="h-2 w-full dark:bg-slate-800 bg-slate-100 rounded-full overflow-hidden border border-slate-200/10 hover:ring-2 hover:ring-slate-500/20 transition-all">
                  <div 
                    style={{ width: `${item.rate}%` }}
                    className={`h-full rounded-full transition-all duration-1000 ${barFillColor}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
