export type AttendanceStatus = "Present" | "Absent" | "Late";

export interface Student {
  id: string;
  name: string;
  class: string;
  email: string;
  attendanceRate: number;
  avatar: string;
  totalPresent: number;
  totalDays: number;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  class: string;
  status: AttendanceStatus;
  date: string;
  checkInTime: string;
}

export interface Teacher {
  id: string;
  name: string;
  class: string;
  subject: string;
  email: string;
  phone: string;
  status: "Active" | "On Leave";
}

export interface NotificationItem {
  id: string;
  text: string;
  timestamp: string;
  type: "success" | "info" | "warning" | "error";
  read: boolean;
}
