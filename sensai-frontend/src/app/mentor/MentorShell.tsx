"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMentor } from "@/context/MentorContext";
import {
  LayoutDashboard, Users, BookOpen, Video,
  Bell, Search, ChevronDown, Settings, LogOut,
} from "lucide-react";

const NAV = [
  { label: "Overview",   icon: LayoutDashboard, path: "/mentor" },
  { label: "Learners",   icon: Users,           path: "/mentor/learners", badge: null },
  { label: "Modules",    icon: BookOpen,         path: "/mentor/modules" },
  { label: "Sessions",   icon: Video,            path: "/mentor/sessions" },
];

const COHORTS = ["All", "Cohort-A", "Cohort-B", "Cohort-C"];

function avatarColor(name: string) {
  const colors = ["sage", "violet", "amber", "rose", "ink"];
  return colors[name.charCodeAt(0) % colors.length];
}

export default function MentorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { mentorName, selectedCohort, setSelectedCohort } = useMentor();
  const [searchVal, setSearchVal] = useState("");

  return (
    <div className="mentor-shell">
      {/* Header */}
      <header className="m-header">
        <div className="m-header-left">
          <Link href="/mentor" className="m-brand">
            <div className="m-brand-mark">S</div>
            <span className="m-brand-name">SensAI</span>
          </Link>

          <div className="m-header-search">
            <Search size={14} className="m-search-icon" />
            <input
              placeholder="Search learners…"
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
            />
          </div>
        </div>

        <div className="m-header-right">
          {/* Cohort filter in header */}
          <select
            className="m-input m-select"
            style={{ width: 140, height: 36 }}
            value={selectedCohort}
            onChange={e => setSelectedCohort(e.target.value)}
          >
            {COHORTS.map(c => <option key={c}>{c}</option>)}
          </select>

          <button className="m-btn ghost icon-btn" aria-label="Notifications">
            <Bell size={16} />
          </button>

          <div className="m-user-menu">
            <div className={`m-avatar md ${avatarColor(mentorName)}`}>
              {mentorName.charAt(0)}
            </div>
            <div>
              <div className="m-user-name">{mentorName}</div>
              <div className="m-user-role">Mentor</div>
            </div>
            <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="m-body">
        {/* Sidebar */}
        <nav className="m-sidebar">
          <div className="m-nav-section-label">Navigation</div>

          {NAV.map(({ label, icon: Icon, path }) => {
            const active = path === "/mentor" ? pathname === "/mentor" : pathname.startsWith(path);
            return (
              <Link
                key={path}
                href={path}
                className={`m-nav-item${active ? " active" : ""}`}
              >
                <Icon size={17} className="m-nav-icon" />
                <span>{label}</span>
              </Link>
            );
          })}

          <div className="m-nav-divider" />

          <div className="m-nav-section-label">Account</div>
          <button className="m-nav-item" style={{ width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
            <Settings size={17} className="m-nav-icon" />
            <span>Settings</span>
          </button>
          <Link href="/role-select" className="m-nav-item">
            <LogOut size={17} className="m-nav-icon" />
            <span>Switch role</span>
          </Link>
        </nav>

        {/* Main */}
        <main className="m-content">
          <div className="m-content-inner">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
