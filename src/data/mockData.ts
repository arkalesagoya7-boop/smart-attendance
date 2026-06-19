import { Student, AttendanceRecord, Teacher, NotificationItem } from "../types";

// Helper to get formatted dates relative to today
export const getRelativeDateString = (offsetDays: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().split("T")[0]; // YYYY-MM-DD
};

export const INITIAL_STUDENTS: Student[] = [
  { id: "STD-1001", name: "Alexander Wright", class: "Class 12A", email: "alex.wright@academy.com", attendanceRate: 96.5, avatar: "AW", totalPresent: 19, totalDays: 20 },
  { id: "STD-1002", name: "Beatrix Vance", class: "Class 12A", email: "b.vance@academy.com", attendanceRate: 85.0, avatar: "BV", totalPresent: 17, totalDays: 20 },
  { id: "STD-1003", name: "Christian Cole", class: "Class 12B", email: "c.cole@academy.com", attendanceRate: 90.0, avatar: "CC", totalPresent: 18, totalDays: 20 },
  { id: "STD-1004", name: "Diana Prince", class: "Class 11A", email: "diana.prince@academy.com", attendanceRate: 100.0, avatar: "DP", totalPresent: 20, totalDays: 20 },
  { id: "STD-1005", name: "Ethan Hunt", class: "Class 11B", email: "e.hunt@academy.com", attendanceRate: 80.0, avatar: "EH", totalPresent: 16, totalDays: 20 },
  { id: "STD-1006", name: "Fiona Gallagher", class: "Class 11A", email: "fiona.g@academy.com", attendanceRate: 95.0, avatar: "FG", totalPresent: 19, totalDays: 20 },
  { id: "STD-1007", name: "George Cooper", class: "Class 10A", email: "g.cooper@academy.com", attendanceRate: 75.0, avatar: "GC", totalPresent: 15, totalDays: 20 },
  { id: "STD-1008", name: "Hannah Abbott", class: "Class 10B", email: "hannah.a@academy.com", attendanceRate: 92.5, avatar: "HA", totalPresent: 18, totalDays: 19 },
  { id: "STD-1009", name: "Ian Malcolm", class: "Class 12B", email: "ian.m@academy.com", attendanceRate: 88.0, avatar: "IM", totalPresent: 17, totalDays: 19 },
  { id: "STD-1010", name: "Julia Roberts", class: "Class 10A", email: "julia.r@academy.com", attendanceRate: 98.0, avatar: "JR", totalPresent: 19, totalDays: 19 },
  { id: "STD-1011", name: "Kevin Hart", class: "Class 11B", email: "kevin.hart@academy.com", attendanceRate: 68.0, avatar: "KH", totalPresent: 13, totalDays: 19 },
  { id: "STD-1012", name: "Lara Croft", class: "Class 12A", email: "lara.croft@academy.com", attendanceRate: 94.5, avatar: "LC", totalPresent: 18, totalDays: 19 },
  { id: "STD-1013", name: "Marcus Aurelius", class: "Class 10B", email: "m.aurelius@academy.com", attendanceRate: 99.0, avatar: "MA", totalPresent: 19, totalDays: 19 },
  { id: "STD-1014", name: "Nina Simone", class: "Class 11A", email: "n.simone@academy.com", attendanceRate: 91.0, avatar: "NS", totalPresent: 17, totalDays: 19 },
  { id: "STD-1015", name: "Oscar Wilde", class: "Class 12B", email: "oscar.w@academy.com", attendanceRate: 73.5, avatar: "OW", totalPresent: 14, totalDays: 19 }
];

export const INITIAL_TEACHERS: Teacher[] = [
  { id: "TCH-201", name: "Dr. Robert Langdon", class: "Class 12A", subject: "History & Symbols", email: "r.langdon@academy.com", phone: "+1 (555) 234-5678", status: "Active" },
  { id: "TCH-202", name: "Mrs. Eleanor Vance", class: "Class 12B", subject: "English Literature", email: "e.vance@academy.com", phone: "+1 (555) 345-6789", status: "Active" },
  { id: "TCH-203", name: "Prof. Charles Xavier", class: "Class 11A", subject: "Advanced Physics", email: "c.xavier@academy.com", phone: "+1 (555) 456-7890", status: "Active" },
  { id: "TCH-204", name: "Miss Minerva McGonagall", class: "Class 11B", subject: "Mathematics", email: "m.mcgon@academy.com", phone: "+1 (555) 567-8901", status: "Active" },
  { id: "TCH-205", name: "Mr. Walter White", class: "Class 10A", subject: "Organic Chemistry", email: "w.white@academy.com", phone: "+1 (555) 678-9012", status: "On Leave" },
  { id: "TCH-206", name: "Dr. Stephen Strange", class: "Class 10B", subject: "Computer Science", email: "s.strange@academy.com", phone: "+1 (555) 789-0123", status: "Active" }
];

// Generate attendance history over the last 15 days to populate analytics data models dynamically
export const generateHistoryData = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  let logIdCounter = 10001;

  // Let's seed for days 0 to 14
  for (let d = 0; d < 15; d++) {
    const curDate = getRelativeDateString(d);
    
    INITIAL_STUDENTS.forEach((student) => {
      // Create interesting deterministic random statuses
      // Alexander: high present rate, Beatrix: average, Diana: 100%, etc.
      let rate = student.attendanceRate;
      
      // Let's create some variance
      let status: "Present" | "Absent" | "Late" = "Present";
      const roll = Math.random() * 100;
      
      if (roll > rate) {
        status = "Absent";
      } else if (roll < 12) {
        status = "Late";
      }

      // Check-in times
      let checkInTime = "-";
      if (status === "Present") {
        const hour = 8;
        const minute = Math.floor(Math.random() * 20); // 08:00 to 08:20
        checkInTime = `0${hour}:${minute < 10 ? '0' + minute : minute} AM`;
      } else if (status === "Late") {
        const hour = 8;
        const minute = 30 + Math.floor(Math.random() * 25); // 08:30 to 08:55
        checkInTime = `0${hour}:${minute} AM`;
      }

      records.push({
        id: `LOG-${logIdCounter++}`,
        studentId: student.id,
        studentName: student.name,
        class: student.class,
        status,
        date: curDate,
        checkInTime
      });
    });
  }

  return records;
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: "NOT-1", text: "Automatic smart device sync complete. 12 active readers matched.", timestamp: "Just Now", type: "success", read: false },
  { id: "NOT-2", text: "Student Kevin Hart marked Late (Check-in: 08:42 AM).", timestamp: "10 mins ago", type: "warning", read: false },
  { id: "NOT-3", text: "Daily general reports generated and ready to download.", timestamp: "1 hour ago", type: "info", read: true },
  { id: "NOT-4", text: "Alert: Class 10A Attendance is currently below 80% today.", timestamp: "2 hours ago", type: "error", read: false }
];
