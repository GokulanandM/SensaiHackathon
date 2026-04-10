"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Trophy,
} from "lucide-react";

const NAV = [
  { label: "Dashboard",   icon: LayoutDashboard, path: "/student" },
  { label: "Courses",     icon: BookOpen,         path: "/student/courses" },
  { label: "Assessments", icon: ClipboardList,    path: "/student/assessments" },
  { label: "Leaderboard", icon: Trophy,           path: "/student/leaderboard" },
];

export default function StudentSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-20 min-h-screen bg-[#1a2a6c] flex flex-col items-center py-3 gap-1 flex-shrink-0">
      {/* Logo mark */}
      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-3">
        <span className="text-white font-bold text-sm">S</span>
      </div>

      {NAV.map(({ label, icon: Icon, path }) => {
        const active =
          path === "/student"
            ? pathname === "/student"
            : pathname.startsWith(path);
        return (
          <Link
            key={path}
            href={path}
            className={`w-16 py-2 px-1 rounded-xl flex flex-col items-center gap-1 text-[10px] text-center transition-colors no-underline
              ${
                active
                  ? "bg-[#2a3f9e] text-white"
                  : "text-white/50 hover:bg-white/10 hover:text-white/80"
              }`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </aside>
  );
}
