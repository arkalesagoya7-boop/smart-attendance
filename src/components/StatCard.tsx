import React, { useState, useEffect } from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  colorTheme: "blue" | "emerald" | "rose" | "indigo" | "amber" | "purple";
}

export default function StatCard({ title, value, subtext, icon: Icon, trend, colorTheme }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState<number | string>(0);

  // Animated increment effect for numbers
  useEffect(() => {
    if (typeof value === "number") {
      let start = 0;
      const end = value;
      if (end === 0) {
        setDisplayValue(0);
        return;
      }
      
      const duration = 800; // ms
      const increment = Math.ceil(end / 15);
      const stepTime = Math.floor(duration / 15);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          clearInterval(timer);
          setDisplayValue(end);
        } else {
          setDisplayValue(start);
        }
      }, stepTime);
      
      return () => clearInterval(timer);
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  const themes = {
    blue: {
      bg: "dark:bg-blue-950/10 bg-blue-50/50",
      border: "dark:border-blue-500/20 border-blue-100",
      text: "text-blue-500 dark:text-blue-400",
      glow: "shadow-blue-500/5 dark:shadow-blue-500/10",
      accent: "bg-blue-500"
    },
    emerald: {
      bg: "dark:bg-emerald-950/10 bg-emerald-50/50",
      border: "dark:border-emerald-500/20 border-emerald-100",
      text: "text-emerald-500 dark:text-emerald-400",
      glow: "shadow-emerald-500/5 dark:shadow-emerald-500/10",
      accent: "bg-emerald-500"
    },
    rose: {
      bg: "dark:bg-rose-950/10 bg-rose-50/50",
      border: "dark:border-rose-500/20 border-rose-100",
      text: "text-rose-500 dark:text-rose-400",
      glow: "shadow-rose-500/5 dark:shadow-rose-500/10",
      accent: "bg-rose-500"
    },
    indigo: {
      bg: "dark:bg-indigo-950/10 bg-indigo-50/50",
      border: "dark:border-indigo-500/20 border-indigo-100",
      text: "text-indigo-500 dark:text-indigo-400",
      glow: "shadow-indigo-500/5 dark:shadow-indigo-500/10",
      accent: "bg-indigo-500"
    },
    amber: {
      bg: "dark:bg-amber-950/10 bg-amber-50/50",
      border: "dark:border-amber-500/20 border-amber-100",
      text: "text-amber-500 dark:text-amber-400",
      glow: "shadow-amber-500/5 dark:shadow-amber-500/10",
      accent: "bg-amber-500"
    },
    purple: {
      bg: "dark:bg-purple-950/10 bg-purple-50/50",
      border: "dark:border-purple-500/20 border-purple-100",
      text: "text-purple-500 dark:text-purple-400",
      glow: "shadow-purple-500/5 dark:shadow-purple-500/10",
      accent: "bg-purple-500"
    }
  };

  const selectedTheme = themes[colorTheme] || themes.blue;

  return (
    <div 
      className={`relative p-6 rounded-2xl border ${selectedTheme.border} ${selectedTheme.bg} 
        backdrop-blur-md transition-all duration-300 hover:scale-[1.03] hover:shadow-lg dark:bg-slate-900/40 bg-white
        ${selectedTheme.glow}`}
    >
      {/* Decorative vertical glowing line on left edge */}
      <span className={`absolute left-0 top-6 bottom-6 w-[3px] rounded-r-md ${selectedTheme.accent}`} />

      <div className="flex items-start justify-between">
        <div>
          <span className="text-[11px] font-bold tracking-widest text-slate-400 dark:text-slate-500 uppercase">
            {title}
          </span>
          <h3 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-1.5 font-mono">
            {typeof displayValue === "number" && value.toString().includes("%") 
              ? `${displayValue}%` 
              : displayValue}
          </h3>
        </div>

        <div className={`p-3 rounded-xl border ${selectedTheme.border} dark:bg-slate-950 bg-slate-50`}>
          <Icon className={`w-5 h-5 ${selectedTheme.text}`} />
        </div>
      </div>

      <div className="flex items-center justify-between mt-4">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          {subtext}
        </span>

        {trend && (
          <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold font-mono
            ${trend.isPositive 
              ? "text-emerald-500 bg-emerald-500/10 border border-emerald-500/20" 
              : "text-rose-500 bg-rose-500/10 border border-rose-500/20"
            }`}
          >
            {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{trend.value}</span>
          </div>
        )}
      </div>
    </div>
  );
}
