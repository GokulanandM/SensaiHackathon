"use client";

import { ReactNode, useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMentor } from "@/context/MentorContext";
import type { Learner, ModuleAnalytic } from "@/data/mentorData";
import {
  LayoutDashboard, Users, BookOpen, Video,
  Bell, Search, ChevronDown, Settings, LogOut,
  AlertTriangle, TrendingDown, UserX, CheckCheck, X,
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

// ── Notification types ─────────────────────────────────────────
interface Notif {
  id: string;
  type: "critical" | "warning" | "info";
  icon: typeof AlertTriangle;
  title: string;
  body: string;
  time: string;
}

function buildNotifications(
  moduleAnalytics: ModuleAnalytic[],
  learners: Learner[],
): Notif[] {
  const list: Notif[] = [];

  // Module alerts — high fail rate
  const criticalModules = [...moduleAnalytics]
    .filter(m => m.fail_rate_pct >= 50)
    .sort((a, b) => b.fail_rate_pct - a.fail_rate_pct);

  criticalModules.forEach(m => {
    list.push({
      id: `mod-crit-${m.module_id}-${m.cohort}`,
      type: "critical",
      icon: AlertTriangle,
      title: `Module Alert — ${m.module_name}`,
      body: `${m.fail_rate_pct}% fail rate in ${m.cohort}. Common error: ${m.common_error_tag}. Avg retries: ${m.avg_retries}. Dropout: ${m.dropout_rate_pct}%.`,
      time: "Live",
    });
  });

  // Module alerts — moderate fail rate
  const warnModules = [...moduleAnalytics]
    .filter(m => m.fail_rate_pct >= 20 && m.fail_rate_pct < 50)
    .sort((a, b) => b.fail_rate_pct - a.fail_rate_pct);

  warnModules.forEach(m => {
    list.push({
      id: `mod-warn-${m.module_id}-${m.cohort}`,
      type: "warning",
      icon: AlertTriangle,
      title: `High Retry Rate — ${m.module_name}`,
      body: `${m.fail_rate_pct}% fail rate in ${m.cohort}. ${m.avg_retries} avg retries. Consider adding remedial content.`,
      time: "Live",
    });
  });

  // High dropout modules
  const dropoutModules = moduleAnalytics.filter(
    m => m.dropout_rate_pct >= 15 && m.fail_rate_pct < 20
  );
  dropoutModules.forEach(m => {
    list.push({
      id: `mod-drop-${m.module_id}-${m.cohort}`,
      type: "warning",
      icon: UserX,
      title: `High Dropout — ${m.module_name}`,
      body: `${m.dropout_rate_pct}% dropout rate in ${m.cohort}. Check engagement levels for this module.`,
      time: "Live",
    });
  });

  // At-risk learner count
  const atRisk = learners.filter(l => l.risk_level === "high").length;
  if (atRisk > 0) {
    list.push({
      id: "at-risk-learners",
      type: "warning",
      icon: UserX,
      title: `${atRisk} High-Risk Learner${atRisk > 1 ? "s" : ""}`,
      body: `${atRisk} learner${atRisk > 1 ? "s are" : " is"} flagged as high-risk in the current cohort. Immediate intervention recommended.`,
      time: "Live",
    });
  }

  // Declining learners
  const declining = learners.filter(l => l.trend_label === "declining").length;
  if (declining > 0) {
    list.push({
      id: "declining-learners",
      type: "info",
      icon: TrendingDown,
      title: `${declining} Declining Learner${declining > 1 ? "s" : ""}`,
      body: `Performance trend is downward for ${declining} learner${declining > 1 ? "s" : ""}. Review recent session logs.`,
      time: "Live",
    });
  }

  return list;
}

// ── Notification panel ─────────────────────────────────────────
function NotifPanel({
  notifs, onDismiss, onDismissAll, onClose,
}: {
  notifs: Notif[];
  onDismiss: (id: string) => void;
  onDismissAll: () => void;
  onClose: () => void;
}) {
  const typeStyle: Record<Notif["type"], { dot: string; rowBg: string; border: string; iconBg: string; iconColor: string }> = {
    critical: { dot: "#d63460",  rowBg: "#221220", border: "#5a1a2a", iconBg: "#2e1020", iconColor: "#f87098" },
    warning:  { dot: "#f5a623",  rowBg: "#201a10", border: "#5a4010", iconBg: "#2a2010", iconColor: "#fbbf24" },
    info:     { dot: "#38a68a",  rowBg: "#101e1a", border: "#1a4a38", iconBg: "#122820", iconColor: "#38a68a" },
  };

  return (
    <div style={{
      position: "absolute",
      top: "calc(100% + 8px)",
      right: 0,
      width: 390,
      background: "#14161D",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "16px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.75), 0 2px 8px rgba(0,0,0,0.5)",
      zIndex: 9999,
      overflow: "hidden",
      backdropFilter: "none",
    }}>
      {/* Panel header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px 12px",
        background: "#1C1F2A",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
          <Bell size={15} style={{ color: "var(--text-primary)" }} />
          <span style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--text-primary)", fontFamily: "var(--font-display)" }}>
            Notifications
          </span>
          {notifs.length > 0 && (
            <span style={{
              background: "var(--rose-400)", color: "#fff",
              borderRadius: 99, fontSize: 10, fontWeight: 700,
              padding: "1px 7px",
            }}>
              {notifs.length}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: "var(--space-1)" }}>
          {notifs.length > 0 && (
            <button
              onClick={onDismissAll}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "none", border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-md)", padding: "3px 8px",
                fontSize: 11, color: "var(--text-muted)", cursor: "pointer",
                fontFamily: "var(--font-body)",
              }}
            >
              <CheckCheck size={11} /> Clear all
            </button>
          )}
          <button
            onClick={onClose}
            style={{
              width: 26, height: 26, display: "flex", alignItems: "center", justifyContent: "center",
              background: "none", border: "none", borderRadius: "var(--radius-sm)", cursor: "pointer",
              color: "var(--text-muted)",
            }}
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Notification list */}
      <div style={{ maxHeight: 440, overflowY: "auto", background: "#14161D" }}>
        {notifs.length === 0 ? (
          <div style={{ padding: "40px 16px", textAlign: "center", background: "#14161D" }}>
            <CheckCheck size={28} style={{ color: "#38a68a", margin: "0 auto 12px" }} />
            <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>All clear — no alerts right now</p>
          </div>
        ) : (
          notifs.map((n, i) => {
            const s = typeStyle[n.type];
            const Icon = n.icon;
            return (
              <div
                key={n.id}
                style={{
                  display: "flex", gap: 12,
                  padding: "12px 16px",
                  borderBottom: i < notifs.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                  background: s.rowBg,
                }}
              >
                {/* Severity dot + icon */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, paddingTop: 2, flexShrink: 0 }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: s.iconBg, border: `1px solid ${s.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon size={14} style={{ color: s.iconColor }} />
                  </div>
                </div>

                {/* Body */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: "#e5e7eb", lineHeight: 1.3 }}>
                      {n.title}
                    </p>
                    <span style={{ fontSize: 10, color: "#6b7280", flexShrink: 0, marginLeft: 8 }}>
                      {n.time}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", lineHeight: 1.55 }}>
                    {n.body}
                  </p>
                </div>

                {/* Dismiss */}
                <button
                  onClick={() => onDismiss(n.id)}
                  style={{
                    width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center",
                    background: "none", border: "none", cursor: "pointer",
                    color: "#6b7280", borderRadius: 4,
                    flexShrink: 0, alignSelf: "flex-start", marginTop: 2,
                  }}
                >
                  <X size={11} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {notifs.length > 0 && (
        <div style={{
          padding: "8px 16px",
          background: "#1C1F2A",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          fontSize: 11, color: "#6b7280", textAlign: "center",
          fontFamily: "var(--font-body)",
        }}>
          {notifs.filter(n => n.type === "critical").length} critical · {notifs.filter(n => n.type === "warning").length} warnings · {notifs.filter(n => n.type === "info").length} info
        </div>
      )}
    </div>
  );
}

export default function MentorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { mentorName, selectedCohort, setSelectedCohort, moduleAnalytics, learners } = useMentor();
  const [searchVal, setSearchVal]   = useState("");
  const [notifOpen, setNotifOpen]   = useState(false);
  const [dismissed, setDismissed]   = useState<Set<string>>(new Set());
  const bellRef = useRef<HTMLDivElement>(null);

  const allNotifs = buildNotifications(moduleAnalytics, learners);
  const visibleNotifs = allNotifs.filter(n => !dismissed.has(n.id));
  const criticalCount = visibleNotifs.filter(n => n.type === "critical").length;
  const totalCount    = visibleNotifs.length;

  const dismiss    = useCallback((id: string) => setDismissed(prev => new Set([...prev, id])), []);
  const dismissAll = useCallback(() => setDismissed(new Set(allNotifs.map(n => n.id))), [allNotifs]);

  // Close on outside click
  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen]);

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

          {/* Notification bell */}
          <div ref={bellRef} style={{ position: "relative" }}>
            <button
              className="m-btn ghost icon-btn"
              aria-label="Notifications"
              onClick={() => setNotifOpen(o => !o)}
              style={{ position: "relative" }}
            >
              <Bell size={16} />
              {totalCount > 0 && (
                <span style={{
                  position: "absolute",
                  top: -4, right: -4,
                  minWidth: 16, height: 16,
                  background: criticalCount > 0 ? "var(--rose-400)" : "var(--amber-300)",
                  color: "#fff",
                  borderRadius: 99,
                  fontSize: 9,
                  fontWeight: 800,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: "0 4px",
                  lineHeight: 1,
                  border: "1.5px solid var(--bg-elevated)",
                  fontFamily: "var(--font-mono)",
                  pointerEvents: "none",
                }}>
                  {totalCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <NotifPanel
                notifs={visibleNotifs}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
                onClose={() => setNotifOpen(false)}
              />
            )}
          </div>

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
