"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, Users, Settings, LogOut, ChevronDown,
  GraduationCap, UserCheck, PenTool, Shield, ExternalLink, Bell,
} from "lucide-react";

const PLATFORM_NAV = [
  { label: "Overview",       icon: LayoutDashboard, path: "/operator" },
  { label: "Students",       icon: GraduationCap,   path: "/operator/students" },
  { label: "Mentors",        icon: UserCheck,       path: "/operator/mentors" },
  { label: "Content",        icon: PenTool,         path: "/operator/content" },
  { label: "Courses",        icon: BookOpen,        path: "/operator/courses" },
  { label: "Members",        icon: Users,           path: "/operator/members" },
];

const ROLE_LINKS = [
  { label: "Student View",         path: "/student",         color: "#6678c4", bg: "#1e2a4a" },
  { label: "Mentor Dashboard",     path: "/mentor",          color: "#38a68a", bg: "#0a2018" },
  { label: "Content Creator",      path: "/content-creator", color: "#9a6ac4", bg: "#2a1e2a" },
];

export default function OperatorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [roleOpen, setRoleOpen] = useState(false);

  return (
    <div className="mentor-shell">
      {/* Header */}
      <header className="m-header">
        <div className="m-header-left">
          <Link href="/operator" className="m-brand">
            <div className="m-brand-mark" style={{ background: "linear-gradient(135deg, #f59e0b, #ef4444)" }}>
              <Shield size={14} style={{ color: "#fff" }} />
            </div>
            <span className="m-brand-name">SensAI</span>
          </Link>
          <span style={{
            fontSize: 10, fontWeight: 800, letterSpacing: "0.1em",
            background: "linear-gradient(90deg,#f59e0b,#ef4444)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            textTransform: "uppercase",
          }}>
            Super Admin
          </span>
        </div>

        <div className="m-header-right">
          {/* Role access quick-launch */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setRoleOpen(o => !o)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "var(--bg-overlay)", border: "1px solid var(--border-light)",
                borderRadius: "var(--radius-md)", padding: "6px 12px",
                fontSize: 12, fontWeight: 600, color: "var(--text-primary)",
                cursor: "pointer", fontFamily: "var(--font-body)",
              }}
            >
              <ExternalLink size={13} /> View As Role
              <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
            </button>
            {roleOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 6px)", right: 0,
                background: "#14161D", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 12, width: 200, overflow: "hidden",
                boxShadow: "0 8px 32px rgba(0,0,0,0.6)", zIndex: 9999,
              }}>
                {ROLE_LINKS.map(r => (
                  <Link
                    key={r.path}
                    href={r.path}
                    onClick={() => setRoleOpen(false)}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 14px", textDecoration: "none",
                      borderBottom: "1px solid rgba(255,255,255,0.06)",
                      color: r.color, fontSize: 12, fontWeight: 600,
                      fontFamily: "var(--font-body)",
                      transition: "background 150ms",
                    }}
                  >
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: r.color, flexShrink: 0 }} />
                    {r.label}
                    <ExternalLink size={11} style={{ marginLeft: "auto", opacity: 0.6 }} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <button className="m-btn ghost icon-btn" aria-label="Notifications">
            <Bell size={16} />
          </button>

          <div className="m-user-menu">
            <div className="m-avatar md" style={{ background: "linear-gradient(135deg,#f59e0b,#ef4444)", color: "#fff", fontSize: 12, fontWeight: 800 }}>OP</div>
            <div>
              <div className="m-user-name">Platform Admin</div>
              <div className="m-user-role">Operator · Full Access</div>
            </div>
            <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      </header>

      <div className="m-body">
        {/* Sidebar */}
        <nav className="m-sidebar">
          <div className="m-nav-section-label">Platform</div>
          {PLATFORM_NAV.map(({ label, icon: Icon, path }) => {
            const active = path === "/operator" ? pathname === "/operator" : pathname.startsWith(path);
            return (
              <Link
                key={path}
                href={path}
                className={`m-nav-item${active ? " active" : ""}`}
                style={active ? { color: "#f59e0b", background: "rgba(245,158,11,0.1)", borderLeft: "2px solid #f59e0b" } as React.CSSProperties : undefined}
              >
                <Icon size={17} className="m-nav-icon" style={active ? { color: "#f59e0b" } : undefined} />
                <span>{label}</span>
              </Link>
            );
          })}

          <div className="m-nav-divider" />
          <div className="m-nav-section-label">Role Access</div>
          {ROLE_LINKS.map(r => (
            <Link key={r.path} href={r.path} className="m-nav-item" style={{ gap: 8 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: r.color, flexShrink: 0 }} />
              <span style={{ fontSize: "var(--text-sm)" }}>{r.label}</span>
              <ExternalLink size={11} style={{ marginLeft: "auto", color: "var(--text-muted)", opacity: 0.6 }} />
            </Link>
          ))}

          <div className="m-nav-divider" />
          <div className="m-nav-section-label">Account</div>
          <button className="m-nav-item" style={{ width: "100%", background: "none", border: "none", textAlign: "left", cursor: "pointer" }}>
            <Settings size={17} className="m-nav-icon" />
            <span>Settings</span>
          </button>
          <Link href="/role-select" className="m-nav-item">
            <LogOut size={17} className="m-nav-icon" />
            <span>Switch role</span>
          </Link>
        </nav>

        <main className="m-content">
          <div className="m-content-inner">{children}</div>
        </main>
      </div>
    </div>
  );
}
