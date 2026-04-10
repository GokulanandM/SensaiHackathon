"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BookOpen, MessageSquare, Settings, LogOut, ChevronDown } from "lucide-react";

const NAV = [
  { label: "Dashboard",  icon: LayoutDashboard, path: "/content-creator" },
  { label: "Courses",    icon: BookOpen,         path: "/content-creator/courses" },
  { label: "Feedback",   icon: MessageSquare,    path: "/content-creator/feedback" },
];

export default function ContentCreatorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mentor-shell" style={{ "--accent-primary": "var(--violet-400)", "--text-accent": "var(--violet-300)" } as React.CSSProperties}>
      <header className="m-header">
        <div className="m-header-left">
          <Link href="/content-creator" className="m-brand">
            <div className="m-brand-mark" style={{ background: "linear-gradient(135deg, var(--violet-400), var(--sage-400))" }}>S</div>
            <span className="m-brand-name">SensAI</span>
          </Link>
          <span className="m-badge violet" style={{ marginLeft: 4 }}>Content Creator</span>
        </div>
        <div className="m-header-right">
          <div className="m-user-menu">
            <div className="m-avatar md violet">CC</div>
            <div>
              <div className="m-user-name">Creator</div>
              <div className="m-user-role">Content Creator</div>
            </div>
            <ChevronDown size={12} style={{ color: "var(--text-muted)" }} />
          </div>
        </div>
      </header>

      <div className="m-body">
        <nav className="m-sidebar">
          <div className="m-nav-section-label">Create</div>
          {NAV.map(({ label, icon: Icon, path }) => {
            const active = path === "/content-creator" ? pathname === "/content-creator" : pathname.startsWith(path);
            return (
              <Link key={path} href={path} className={`m-nav-item${active ? " active" : ""}`}>
                <Icon size={17} className="m-nav-icon" style={active ? { color: "var(--violet-400)" } : undefined} />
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
