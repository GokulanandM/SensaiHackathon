"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, Users, Settings, LogOut, ChevronDown } from "lucide-react";

const NAV = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/operator" },
  { label: "Courses",   icon: BookOpen,         path: "/operator/courses" },
  { label: "Members",   icon: Users,            path: "/operator/members" },
];

export default function OperatorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mentor-shell" style={{ "--accent-primary": "var(--amber-400)", "--text-accent": "var(--amber-300)" } as React.CSSProperties}>
      {/* Header */}
      <header className="m-header">
        <div className="m-header-left">
          <Link href="/operator" className="m-brand">
            <div className="m-brand-mark" style={{ background: "linear-gradient(135deg, var(--amber-400), var(--rose-400))" }}>S</div>
            <span className="m-brand-name">SensAI</span>
          </Link>
          <span className="m-badge amber" style={{ marginLeft: 4 }}>Operator</span>
        </div>
        <div className="m-header-right">
          <div className="m-user-menu">
            <div className="m-avatar md amber">OP</div>
            <div>
              <div className="m-user-name">Admin</div>
              <div className="m-user-role">Operator</div>
            </div>
            <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      </header>

      <div className="m-body">
        <nav className="m-sidebar">
          <div className="m-nav-section-label">Manage</div>
          {NAV.map(({ label, icon: Icon, path }) => {
            const active = path === "/operator" ? pathname === "/operator" : pathname.startsWith(path);
            return (
              <Link key={path} href={path} className={`m-nav-item${active ? " active" : ""}`}
                style={active ? { "--accent-primary": "var(--amber-400)" } as React.CSSProperties : undefined}
              >
                <Icon size={17} className="m-nav-icon" style={active ? { color: "var(--amber-400)" } : undefined} />
                <span>{label}</span>
              </Link>
            );
          })}
          <div className="m-nav-divider" />
          <div className="m-nav-section-label">Account</div>
          <button className="m-nav-item" style={{ width: "100%", background: "none", border: "none", textAlign: "left" }}>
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
