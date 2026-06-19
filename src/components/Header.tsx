import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  Menu, 
  CheckCheck, 
  User, 
  Clock, 
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  ChevronDown
} from "lucide-react";
import { NotificationItem } from "../types";

interface HeaderProps {
  onMenuToggle: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  currentUser: { name: string; role: string; avatar: string };
}

export default function Header({ 
  onMenuToggle, 
  searchQuery, 
  setSearchQuery, 
  darkMode, 
  setDarkMode, 
  notifications, 
  setNotifications,
  currentUser
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [time, setTime] = useState(new Date());
  
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Auto time update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Click outside to close dropdowns
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Icon getter for different notification items
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success": return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case "warning": return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case "error": return <XCircle className="w-4 h-4 text-rose-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 border-b dark:border-slate-800/80 border-slate-200/80 dark:bg-slate-950/80 bg-white/80 backdrop-blur-md">
      
      {/* Left side: Hamburger and Search */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <button 
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-slate-50 dark:text-slate-300 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full group hidden md:block">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 group-focus-within:text-indigo-500 transition-colors">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search students, logs, classes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border dark:border-slate-800/80 border-slate-200/80 rounded-xl bg-slate-50 dark:bg-slate-900/50 dark:text-slate-200 text-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Right side: DateTime, Theme Toggle, Notifications, User Profile */}
      <div className="flex items-center gap-4">
        
        {/* Dynamic Date & Time Display */}
        <div className="hidden lg:flex items-center gap-4 px-4 py-1.5 rounded-xl border border-slate-100 dark:border-slate-800/40 bg-slate-50/50 dark:bg-slate-900/30 font-mono text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-indigo-400" />
            <span>
              {time.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="w-[1px] h-3 bg-slate-200 dark:bg-slate-800" />
          <div className="flex items-center gap-1.5 font-bold dark:text-slate-300 text-slate-700">
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {time.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Global Dark/Light mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2.5 rounded-xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-slate-50 dark:text-slate-300 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all hover:scale-105"
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? (
            <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600" />
          )}
        </button>

        {/* Notifications Alert Dropdown */}
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-slate-50 dark:text-slate-300 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all hover:scale-105"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-950 animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 md:w-96 rounded-2xl border dark:border-slate-800/90 border-slate-200 dark:bg-slate-900 bg-white shadow-xl dark:shadow-black/40 shadow-slate-100 z-50 overflow-hidden transform origin-top-right transition-all animate-fade-in-down">
              <div className="flex items-center justify-between p-4 border-b dark:border-slate-800/80 border-slate-100 bg-slate-50 dark:bg-slate-900/50">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-500" />
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200">System Alerts</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-600 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Read All
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y dark:divide-slate-800/40 divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 dark:text-slate-500 text-xs">
                    No notifications or updates
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id}
                      onClick={() => markAsRead(notif.id)}
                      className={`flex gap-3 p-4 hover:bg-slate-50 dark:hover:bg-slate-850/50 cursor-pointer transition-colors ${!notif.read ? "bg-indigo-50/20 dark:bg-indigo-950/10 font-medium" : ""}`}
                    >
                      <div className="mt-0.5">{getNotificationIcon(notif.type)}</div>
                      <div className="flex-1">
                        <p className="text-xs dark:text-slate-200 text-slate-700 leading-relaxed">
                          {notif.text}
                        </p>
                        <span className="text-[10px] dark:text-slate-500 text-slate-400 font-mono block mt-1">
                          {notif.timestamp}
                        </span>
                      </div>
                      <button 
                        onClick={(e) => deleteNotification(notif.id, e)}
                        className="text-slate-400 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-400"
                      >
                        &times;
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile avatar + info dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 dark:bg-slate-900 bg-slate-50 dark:text-slate-300 text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow shadow-indigo-600/30">
              {currentUser.avatar}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold leading-tight dark:text-slate-200 text-slate-800">
                {currentUser.name}
              </div>
              <div className="text-[9px] text-slate-400 dark:text-slate-500 font-mono">
                {currentUser.role}
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-48 rounded-xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-white shadow-xl z-50 overflow-hidden py-1 animate-fade-in-down">
              <div className="p-3 border-b dark:border-slate-800/80 border-slate-100 md:hidden bg-slate-50 dark:bg-slate-900/50 text-center">
                <span className="text-xs font-bold block text-slate-800 dark:text-slate-200">{currentUser.name}</span>
                <span className="text-[10px] text-slate-500 font-mono italic block">{currentUser.role}</span>
              </div>
              <div className="px-3 py-2 text-[10px] text-indigo-500 font-bold uppercase tracking-wider font-mono">
                Terminal Auth
              </div>
              <div className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2">
                <User className="w-3.5 h-3.5" />
                Profile Settings
              </div>
              <div className="px-4 py-2 text-xs text-slate-600 dark:text-slate-400 bg-emerald-500/10 text-emerald-500 font-medium flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Cloud Connected
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
