"use client";

/**
 * TimeSpentPanel
 * Reusable component showing how much time each learner spends in the system.
 * Used by: Mentor dashboard (per-learner focus) & Operator dashboard (cohort focus).
 */

import { useState, useMemo } from "react";
import { Clock, TrendingUp, TrendingDown, Minus, AlertCircle, Users, BarChart2, Activity } from "lucide-react";
import type { Learner } from "@/data/mentorData";

// ── Helpers ───────────────────────────────────────────────────────

function fmtTime(mins: number): string {
  if (mins >= 60) return `${(mins / 60).toFixed(1)}h`;
  return `${mins}m`;
}

function engagementLevel(time: number, sessions: number): "low" | "medium" | "high" {
  if (time < 600 || sessions < 25) return "low";
  if (time < 900 || sessions < 35) return "medium";
  return "high";
}

const ENG_COLOR = {
  low:    { bg: "rgba(214,52,96,0.12)",  border: "rgba(214,52,96,0.3)",  text: "#d63460", bar: "#d63460",  label: "Low"    },
  medium: { bg: "rgba(245,166,35,0.12)", border: "rgba(245,166,35,0.3)", text: "#f5a623", bar: "#f5a623",  label: "Medium" },
  high:   { bg: "rgba(56,166,138,0.12)", border: "rgba(56,166,138,0.3)", text: "#38a68a", bar: "#38a68a",  label: "High"   },
};

const AVATAR_COLORS = [
  { bg: "#1e2a4a", text: "#6678c4" },
  { bg: "#1e2a1e", text: "#5a9e6a" },
  { bg: "#2a1e2a", text: "#9a6ac4" },
  { bg: "#2a2010", text: "#c4966a" },
  { bg: "#2a1015", text: "#c45060" },
];
const av = (id: string) => AVATAR_COLORS[id.charCodeAt(1) % AVATAR_COLORS.length];

// ── Cohort summary card ───────────────────────────────────────────
function CohortTimeCard({ cohort, learners }: { cohort: string; learners: Learner[] }) {
  const avgTime     = learners.length ? Math.round(learners.reduce((s, l) => s + l.total_time_spent, 0) / learners.length) : 0;
  const avgSessions = learners.length ? Math.round(learners.reduce((s, l) => s + l.total_sessions,   0) / learners.length) : 0;
  const lowEng      = learners.filter(l => engagementLevel(l.total_time_spent, l.total_sessions) === "low").length;
  const highEng     = learners.filter(l => engagementLevel(l.total_time_spent, l.total_sessions) === "high").length;
  const maxAvgTime  = 1200;
  const fillPct     = Math.min(100, (avgTime / maxAvgTime) * 100);
  const health      = avgTime < 650 ? "low" : avgTime < 850 ? "medium" : "high";
  const cfg         = ENG_COLOR[health];

  return (
    <div style={{
      background:   cfg.bg,
      border:       `1px solid ${cfg.border}`,
      borderRadius: 14, padding: "16px 18px",
      display: "flex", flexDirection: "column", gap: 10,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>{cohort}</div>
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: "0.07em",
          background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}`,
          padding: "2px 8px", borderRadius: 20,
        }}>{cfg.label.toUpperCase()} ENG</span>
      </div>

      {/* Avg time bar */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.07em" }}>Avg Time Spent</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: cfg.text, fontFamily: "var(--font-mono)" }}>{fmtTime(avgTime)}</span>
        </div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ width: `${fillPct}%`, height: "100%", background: cfg.bar, borderRadius: 99, transition: "width 600ms ease" }} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 12 }}>
        <div style={{ flex: 1, background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>Avg Sessions</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#e5e7eb", fontFamily: "var(--font-mono)" }}>{avgSessions}</div>
        </div>
        <div style={{ flex: 1, background: "rgba(214,52,96,0.08)", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>Low Eng.</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#d63460", fontFamily: "var(--font-mono)" }}>{lowEng}</div>
        </div>
        <div style={{ flex: 1, background: "rgba(56,166,138,0.08)", borderRadius: 8, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>High Eng.</div>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#38a68a", fontFamily: "var(--font-mono)" }}>{highEng}</div>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────

interface Props {
  learners:    Learner[];
  /** "mentor" = per-learner list focus; "operator" = cohort-aggregate focus */
  mode:        "mentor" | "operator";
  cohortFilter?: string;
}

type EngFilter = "all" | "low" | "medium" | "high";
type SortBy    = "time" | "sessions" | "avgSession";

export default function TimeSpentPanel({ learners, mode, cohortFilter = "All" }: Props) {

  const [engFilter, setEngFilter] = useState<EngFilter>("all");
  const [sortBy,    setSortBy]    = useState<SortBy>("time");
  const [sortAsc,   setSortAsc]   = useState(true);       // ascending = lowest first (needs attention)
  const [showAll,   setShowAll]   = useState(false);

  // ── Derived data ──────────────────────────────────────────────
  const filteredByFocus = useMemo(() =>
    cohortFilter !== "All"
      ? learners.filter(l => l.cohort === cohortFilter)
      : learners,
  [learners, cohortFilter]);

  const maxTime     = Math.max(...filteredByFocus.map(l => l.total_time_spent), 1);
  const maxSessions = Math.max(...filteredByFocus.map(l => l.total_sessions),   1);

  const processed = useMemo(() => filteredByFocus.map(l => ({
    ...l,
    engLevel:      engagementLevel(l.total_time_spent, l.total_sessions),
    avgTimePerSess: l.total_sessions > 0 ? Math.round(l.total_time_spent / l.total_sessions) : 0,
    timePct:       Math.min(100, (l.total_time_spent / maxTime)     * 100),
    sessPct:       Math.min(100, (l.total_sessions   / maxSessions) * 100),
  })), [filteredByFocus, maxTime, maxSessions]);

  const displayed = useMemo(() => {
    let arr = processed.filter(l => engFilter === "all" || l.engLevel === engFilter);
    arr = arr.sort((a, b) => {
      const av = sortBy === "time" ? a.total_time_spent : sortBy === "sessions" ? a.total_sessions : a.avgTimePerSess;
      const bv = sortBy === "time" ? b.total_time_spent : sortBy === "sessions" ? b.total_sessions : b.avgTimePerSess;
      return sortAsc ? av - bv : bv - av;
    });
    return showAll ? arr : arr.slice(0, 15);
  }, [processed, engFilter, sortBy, sortAsc, showAll]);

  // ── Summary stats ─────────────────────────────────────────────
  const totalLearners   = filteredByFocus.length;
  const avgTimeAll      = totalLearners ? Math.round(filteredByFocus.reduce((s, l) => s + l.total_time_spent, 0) / totalLearners) : 0;
  const avgSessionsAll  = totalLearners ? Math.round(filteredByFocus.reduce((s, l) => s + l.total_sessions,   0) / totalLearners) : 0;
  const lowEngCount     = processed.filter(l => l.engLevel === "low").length;
  const medEngCount     = processed.filter(l => l.engLevel === "medium").length;
  const highEngCount    = processed.filter(l => l.engLevel === "high").length;
  const totalPlatformHrs = Math.round(filteredByFocus.reduce((s, l) => s + l.total_time_spent, 0) / 60);

  // ── Distribution buckets ──────────────────────────────────────
  const buckets = [
    { label: "< 600 min",    count: filteredByFocus.filter(l => l.total_time_spent < 600).length,  color: "#d63460" },
    { label: "600–800 min",  count: filteredByFocus.filter(l => l.total_time_spent >= 600 && l.total_time_spent < 800).length, color: "#f5a623" },
    { label: "800–1000 min", count: filteredByFocus.filter(l => l.total_time_spent >= 800 && l.total_time_spent < 1000).length, color: "#6678c4" },
    { label: "1000+ min",    count: filteredByFocus.filter(l => l.total_time_spent >= 1000).length, color: "#38a68a" },
  ];
  const maxBucket = Math.max(...buckets.map(b => b.count), 1);

  const sortClick = (col: SortBy) => {
    if (sortBy === col) setSortAsc(v => !v);
    else { setSortBy(col); setSortAsc(true); }
  };

  // ── Render ────────────────────────────────────────────────────
  return (
    <div style={{
      background:   "#1C1F2A",
      border:       "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, overflow: "hidden",
    }}>

      {/* ── Header ──────────────────────────────────────────── */}
      <div style={{
        padding:      "14px 20px",
        background:   "linear-gradient(135deg,#14161D,#1a1e2a)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display:      "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10, flexShrink: 0,
          background: "linear-gradient(135deg,#3b5ede,#7c4dff)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 12px rgba(59,94,222,0.35)",
        }}>
          <Clock size={18} style={{ color: "#fff" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>
            {mode === "mentor" ? "Learner Time & Engagement" : "Platform Time Analytics"}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>
            {mode === "mentor"
              ? "Who is spending time — and who isn't"
              : "How learners spend time across all cohorts"}
          </div>
        </div>
        <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.05)", padding: "4px 10px", borderRadius: 20 }}>
          {totalLearners} learners
        </div>
      </div>

      {/* ── Summary metrics ─────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 1, background: "rgba(255,255,255,0.05)" }}>
        {[
          { icon: Clock,      label: "Total Platform Hrs", value: `${totalPlatformHrs}h`,     color: "#6678c4" },
          { icon: Activity,   label: "Avg Time / Learner",  value: fmtTime(avgTimeAll),        color: "#3b5ede" },
          { icon: BarChart2,  label: "Avg Sessions",        value: String(avgSessionsAll),     color: "#7c4dff" },
          { icon: AlertCircle,label: "Low Engagement",      value: String(lowEngCount),        color: "#d63460" },
          { icon: Users,      label: "High Engagement",     value: String(highEngCount),       color: "#38a68a" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} style={{ padding: "14px 16px", background: "#1C1F2A", display: "flex", flexDirection: "column", gap: 4 }}>
            <Icon size={14} style={{ color }} />
            <div style={{ fontSize: 20, fontWeight: 800, color, fontFamily: "var(--font-mono)" }}>{value}</div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ padding: "20px" }}>

        {/* ── Operator: Cohort cards ─────────────────────────── */}
        {mode === "operator" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
            {["Cohort-A", "Cohort-B", "Cohort-C"].map(c => (
              <CohortTimeCard key={c} cohort={c} learners={learners.filter(l => l.cohort === c)} />
            ))}
          </div>
        )}

        {/* ── Time Distribution histogram ───────────────────── */}
        <div style={{
          background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 12, padding: "14px 16px", marginBottom: 16,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 12 }}>
            Time Distribution
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-end", height: 56 }}>
            {buckets.map(b => {
              const pct = Math.max(4, (b.count / maxBucket) * 100);
              return (
                <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: b.color }}>{b.count}</div>
                  <div style={{
                    width: "100%", height: `${pct * 0.36}px`,
                    background: `${b.color}33`, border: `1px solid ${b.color}66`,
                    borderRadius: "4px 4px 0 0", transition: "height 400ms ease",
                    minHeight: 4,
                  }} />
                  <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", textAlign: "center", whiteSpace: "nowrap" }}>{b.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Engagement filter + sort ──────────────────────── */}
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(255,255,255,0.08)" }}>
            {(["all", "low", "medium", "high"] as EngFilter[]).map(f => (
              <button
                key={f}
                onClick={() => setEngFilter(f)}
                style={{
                  padding: "5px 12px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                  fontFamily: "inherit", border: "none", textTransform: "capitalize",
                  background: engFilter === f ? (f === "low" ? "#d63460" : f === "medium" ? "#f5a623" : f === "high" ? "#38a68a" : "rgba(255,255,255,0.12)") : "transparent",
                  color: engFilter === f ? (f === "all" ? "#e5e7eb" : "#fff") : "rgba(255,255,255,0.4)",
                  transition: "all 180ms",
                }}
              >
                {f === "all" ? "All" : `${f} (${f === "low" ? lowEngCount : f === "medium" ? medEngCount : highEngCount})`}
              </button>
            ))}
          </div>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.25)" }}>Sort by:</span>
          {(["time", "sessions", "avgSession"] as SortBy[]).map(s => (
            <button
              key={s}
              onClick={() => sortClick(s)}
              style={{
                padding: "4px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer",
                fontFamily: "inherit", borderRadius: 6,
                background: sortBy === s ? "rgba(59,94,222,0.2)" : "rgba(255,255,255,0.04)",
                border: `1px solid ${sortBy === s ? "rgba(59,94,222,0.4)" : "rgba(255,255,255,0.08)"}`,
                color: sortBy === s ? "#6678c4" : "rgba(255,255,255,0.4)",
              }}
            >
              {s === "time" ? "Total Time" : s === "sessions" ? "Sessions" : "Avg/Session"}
              {sortBy === s && (sortAsc ? " ↑" : " ↓")}
            </button>
          ))}
          <span style={{ marginLeft: "auto", fontSize: 10, color: "rgba(255,255,255,0.25)" }}>
            {sortAsc ? "Lowest first (needs attention)" : "Highest first"}
          </span>
        </div>

        {/* ── Per-learner rows ──────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {displayed.map((l, i) => {
            const cfg = ENG_COLOR[l.engLevel];
            const a   = av(l.learner_id);
            return (
              <div
                key={l.learner_id}
                style={{
                  background:   i % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                  border:       `1px solid ${l.engLevel === "low" ? "rgba(214,52,96,0.15)" : "rgba(255,255,255,0.05)"}`,
                  borderRadius: 10, padding: "10px 14px",
                  display:      "flex", alignItems: "center", gap: 12,
                }}
              >
                {/* Rank */}
                <div style={{ width: 22, textAlign: "right", fontSize: 11, color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-mono)", flexShrink: 0 }}>
                  {i + 1}
                </div>

                {/* Avatar */}
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: a.bg, color: a.text,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 800, flexShrink: 0,
                }}>
                  {l.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                </div>

                {/* Name + cohort */}
                <div style={{ width: 140, flexShrink: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "#e5e7eb" }}>{l.name}</div>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>{l.cohort}</div>
                </div>

                {/* Engagement badge */}
                <div style={{ width: 70, flexShrink: 0 }}>
                  <span style={{
                    fontSize: 9, fontWeight: 700, letterSpacing: "0.07em",
                    background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}`,
                    padding: "2px 7px", borderRadius: 20, textTransform: "uppercase",
                    display: "flex", alignItems: "center", gap: 4, width: "fit-content",
                  }}>
                    {l.engLevel === "low" && <AlertCircle size={8} />}
                    {l.engLevel}
                  </span>
                </div>

                {/* Time bar */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>Time Spent</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: cfg.text, fontFamily: "var(--font-mono)" }}>
                      {fmtTime(l.total_time_spent)}
                    </span>
                  </div>
                  <div style={{ height: 5, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ width: `${l.timePct}%`, height: "100%", background: cfg.bar, borderRadius: 99, transition: "width 500ms ease" }} />
                  </div>
                </div>

                {/* Sessions */}
                <div style={{ width: 80, flexShrink: 0, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>Sessions</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "center" }}>
                    <div style={{ height: 4, width: `${l.sessPct * 0.4}px`, maxWidth: 40, background: "#6678c4", borderRadius: 99 }} />
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#6678c4", fontFamily: "var(--font-mono)" }}>{l.total_sessions}</span>
                  </div>
                </div>

                {/* Avg/session */}
                <div style={{ width: 80, flexShrink: 0, textAlign: "center" }}>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 2 }}>Avg/Sess</div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.6)", fontFamily: "var(--font-mono)" }}>
                    {l.avgTimePerSess}m
                  </span>
                </div>

                {/* Trend */}
                <div style={{ width: 80, flexShrink: 0, textAlign: "right" }}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 600,
                    color: l.trend_label === "improving" ? "#38a68a" : l.trend_label === "declining" ? "#d63460" : "rgba(255,255,255,0.4)",
                  }}>
                    {l.trend_label === "improving" ? <TrendingUp size={10} /> : l.trend_label === "declining" ? <TrendingDown size={10} /> : <Minus size={10} />}
                    {l.trend_label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Show more / less */}
        {processed.filter(l => engFilter === "all" || l.engLevel === engFilter).length > 15 && (
          <button
            onClick={() => setShowAll(v => !v)}
            style={{
              marginTop: 12, width: "100%", padding: "8px", fontSize: 12, fontWeight: 600,
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 8, color: "rgba(255,255,255,0.5)", cursor: "pointer", fontFamily: "inherit",
            }}
          >
            {showAll ? "Show Less" : `Show All ${processed.filter(l => engFilter === "all" || l.engLevel === engFilter).length} Learners`}
          </button>
        )}

        <div style={{ marginTop: 10, fontSize: 10, color: "rgba(255,255,255,0.15)", textAlign: "center" }}>
          Low engagement = &lt; 600 min total OR &lt; 25 sessions · Medium = 600–900 min · High = 900+ min
        </div>
      </div>
    </div>
  );
}
