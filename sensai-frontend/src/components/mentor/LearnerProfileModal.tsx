"use client";

import { X, TrendingUp, TrendingDown, Minus, Star, Clock, BookOpen, RotateCcw, Users, Calendar, AlertCircle, Zap, ExternalLink } from "lucide-react";
import { LEARNERS, PRIORITY_LEARNERS, MODULE_ANALYTICS } from "@/data/mentorData";
import type { Learner } from "@/data/mentorData";
import Link from "next/link";

// Derive a plausible per-module score for a learner deterministically
function moduleScore(learner: Learner, moduleIdx: number): number {
  const cohortModules = MODULE_ANALYTICS.filter(m => m.cohort === learner.cohort);
  const mod = cohortModules[moduleIdx];
  if (!mod) return learner.avg_score;
  const cohortAvg = cohortModules.reduce((s, m) => s + m.avg_score, 0) / cohortModules.length;
  const deviation = mod.avg_score - cohortAvg;
  // Deterministic jitter based on learner ID + module index
  const seed = learner.learner_id.charCodeAt(learner.learner_id.length - 1) + moduleIdx * 7;
  const jitter = ((seed % 11) - 5) * 0.8;
  return Math.max(10, Math.min(100, learner.avg_score + deviation * 0.7 + jitter));
}

const AVATAR_COLORS = [
  { bg: "#1e2a4a", text: "#6678c4", border: "#2a3a6a" },
  { bg: "#1e2a1e", text: "#5a9e6a", border: "#2a4a2a" },
  { bg: "#2a1e2a", text: "#9a6ac4", border: "#4a2a6a" },
  { bg: "#2a2010", text: "#c4966a", border: "#6a4a20" },
  { bg: "#2a1015", text: "#c45060", border: "#6a2030" },
];
function avatarStyle(id: string) {
  return AVATAR_COLORS[id.charCodeAt(1) % AVATAR_COLORS.length];
}

function ScoreBar({ score, max = 100 }: { score: number; max?: number }) {
  const pct = (score / max) * 100;
  const color = score >= 72 ? "#38a68a" : score >= 60 ? "#f5a623" : "#d63460";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 6, background: "#1c1f2a", borderRadius: 99, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 99, transition: "width 600ms ease" }} />
      </div>
      <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color, fontWeight: 700, minWidth: 32, textAlign: "right" }}>
        {score.toFixed(1)}
      </span>
    </div>
  );
}

export default function LearnerProfileModal({
  learnerId,
  onClose,
}: {
  learnerId: string;
  onClose: () => void;
}) {
  const learner = LEARNERS.find(l => l.learner_id === learnerId);
  if (!learner) return null;

  const priority = PRIORITY_LEARNERS.find(p => p.learner_id === learnerId);
  const cohortModules = MODULE_ANALYTICS.filter(m => m.cohort === learner.cohort);
  const av = avatarStyle(learner.learner_id);

  const riskColor  = learner.risk_level === "high" ? "#d63460" : learner.risk_level === "medium" ? "#f5a623" : "#38a68a";
  const riskBg     = learner.risk_level === "high" ? "#2a0a14" : learner.risk_level === "medium" ? "#2a1a00" : "#0a2018";
  const trendColor = learner.trend_label === "improving" ? "#38a68a" : learner.trend_label === "declining" ? "#d63460" : "#f5a623";

  const hoursSpent = (learner.total_time_spent / 60).toFixed(1);
  const enrolledDate = new Date(learner.enrolled_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  const moduleScores = cohortModules.map((mod, i) => ({
    name: mod.module_name,
    score: moduleScore(learner, i),
    failRate: mod.fail_rate_pct,
    errorTag: mod.common_error_tag,
  }));

  const weeklyHours = Array.from({ length: 8 }, (_, i) => {
    const seed = learner.learner_id.charCodeAt(learner.learner_id.length - 1) + i * 13;
    const base = learner.total_time_spent / 8;
    return Math.max(10, base + ((seed % 20) - 10));
  });
  const maxWeekly = Math.max(...weeklyHours);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9998,
      background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
    }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: "#14161D", border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 20, width: "100%", maxWidth: 760,
        maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 24px 80px rgba(0,0,0,0.8)",
      }}>
        {/* ── Header ────────────────────────────── */}
        <div style={{
          background: "#1C1F2A", borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "20px 24px", display: "flex", alignItems: "flex-start", gap: 16,
          borderRadius: "20px 20px 0 0",
        }}>
          {/* Avatar */}
          <div style={{
            width: 64, height: 64, borderRadius: "50%", flexShrink: 0,
            background: av.bg, border: `2px solid ${av.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 800, color: av.text, fontFamily: "var(--font-display)",
          }}>
            {learner.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 6 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#f0f0f5", fontFamily: "var(--font-display)" }}>
                {learner.name}
              </h2>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "#6b7280", background: "#0d0e12", padding: "2px 8px", borderRadius: 6 }}>
                {learner.learner_id}
              </span>
              {priority && (
                <span style={{ fontSize: 11, fontWeight: 700, background: "#2a0a14", color: "#f87098", border: "1px solid #5a1a2a", padding: "2px 8px", borderRadius: 6 }}>
                  Priority #{PRIORITY_LEARNERS.findIndex(p => p.learner_id === learnerId) + 1}
                </span>
              )}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: "#9ca3af" }}>{learner.cohort}</span>
              <span style={{ color: "#374151" }}>·</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: riskColor, background: riskBg, padding: "1px 8px", borderRadius: 99, border: `1px solid ${riskColor}40` }}>
                {learner.risk_level} risk
              </span>
              <span style={{ color: "#374151" }}>·</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: trendColor }}>
                {learner.trend_label === "improving" ? "↑" : learner.trend_label === "declining" ? "↓" : "→"} {learner.trend_label}
              </span>
              <span style={{ color: "#374151" }}>·</span>
              <span style={{ fontSize: 12, color: "#6b7280", display: "flex", alignItems: "center", gap: 4 }}>
                <Calendar size={11} /> Enrolled {enrolledDate}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <Link
              href={`/mentor/sessions/1on1?id=${learnerId}`}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                background: "var(--sage-400)", color: "#fff",
                border: "none", borderRadius: 10, padding: "8px 14px",
                fontSize: 12, fontWeight: 700, cursor: "pointer",
                textDecoration: "none", fontFamily: "var(--font-body)",
              }}
            >
              <ExternalLink size={13} /> Start 1:1
            </Link>
            <button
              onClick={onClose}
              style={{
                width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                background: "none", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 8, cursor: "pointer", color: "#6b7280",
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 24 }}>
          {/* ── Stats grid ──────────────────────── */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10 }}>
            {[
              { label: "Avg Score",    value: learner.avg_score.toFixed(1), icon: Zap,        color: learner.avg_score >= 72 ? "#38a68a" : "#d63460" },
              { label: "Sessions",     value: learner.total_sessions,       icon: BookOpen,    color: "#6678c4" },
              { label: "Retries",      value: learner.total_retries,        icon: RotateCcw,   color: learner.total_retries > 10 ? "#d63460" : "#f5a623" },
              { label: "Hours Spent",  value: hoursSpent + "h",             icon: Clock,       color: "#9a6ac4" },
              { label: "Avg Rating",   value: learner.avg_rating > 0 ? learner.avg_rating.toFixed(1) + " ★" : "N/A", icon: Star, color: "#f5a623" },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} style={{
                background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 12, padding: "14px 12px", textAlign: "center",
              }}>
                <Icon size={16} style={{ color, margin: "0 auto 6px" }} />
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 10, color: "#6b7280", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
              </div>
            ))}
          </div>

          {/* ── Priority insight ─────────────────── */}
          {priority && (
            <div style={{
              background: "#1e0a12", border: "1px solid #5a1a2a",
              borderRadius: 12, padding: "14px 18px",
              display: "flex", gap: 12, alignItems: "flex-start",
            }}>
              <AlertCircle size={18} style={{ color: "#d63460", flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#f87098", marginBottom: 4 }}>
                  Priority Alert — {priority.issue_type} issue · Score P{priority.priority_score}
                </div>
                <div style={{ fontSize: 12, color: "#e5a0b0", lineHeight: 1.55 }}>{priority.insight_summary}</div>
                <div style={{ fontSize: 11, color: "#c46070", marginTop: 6, fontWeight: 600 }}>
                  Recommended: {priority.recommended_action}
                </div>
              </div>
            </div>
          )}

          {/* ── Two-column layout ─────────────────── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Module performance */}
            <div style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
                Module Performance
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {moduleScores.map(m => (
                  <div key={m.name}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 11, color: "#d1d5db", fontWeight: 500 }}>{m.name}</span>
                      {m.failRate > 0 && (
                        <span style={{ fontSize: 10, color: "#f87098", background: "#2a0a14", padding: "1px 6px", borderRadius: 4 }}>
                          {m.failRate}% fail
                        </span>
                      )}
                    </div>
                    <ScoreBar score={m.score} />
                    {m.errorTag !== "none" && (
                      <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>⚠ {m.errorTag}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly engagement + session details */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Weekly engagement bar chart */}
              <div style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18, flex: 1 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
                  Weekly Engagement (min)
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 72 }}>
                  {weeklyHours.map((h, i) => (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <div style={{
                        width: "100%", borderRadius: "4px 4px 0 0",
                        height: `${(h / maxWeekly) * 72}px`,
                        background: i === weeklyHours.length - 1 ? "#38a68a" : "#2a3a5a",
                        transition: "height 400ms ease",
                      }} />
                      <span style={{ fontSize: 9, color: "#6b7280" }}>W{i + 1}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 11, color: "#9ca3af" }}>
                  <span>Total: {learner.total_time_spent} min</span>
                  <span>Avg: {Math.round(learner.total_time_spent / 8)} min/wk</span>
                </div>
              </div>

              {/* Session summary */}
              <div style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
                  Session Summary
                </div>
                {[
                  { label: "Total sessions",  value: learner.total_sessions },
                  { label: "Total retries",   value: learner.total_retries },
                  { label: "Trend score",     value: learner.trend_score.toFixed(1), color: learner.trend_score > 0 ? "#38a68a" : "#d63460" },
                  { label: "Avg rating",      value: learner.avg_rating > 0 ? `${learner.avg_rating.toFixed(1)} / 5.0` : "Not rated" },
                ].map(row => (
                  <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <span style={{ fontSize: 12, color: "#9ca3af" }}>{row.label}</span>
                    <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", fontWeight: 600, color: (row as { color?: string }).color ?? "#e5e7eb" }}>
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Trend indicator ─────────────────── */}
          <div style={{
            background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 12, padding: "14px 18px",
            display: "flex", alignItems: "center", gap: 16,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {learner.trend_label === "improving" ? <TrendingUp size={20} style={{ color: "#38a68a" }} /> :
               learner.trend_label === "declining" ? <TrendingDown size={20} style={{ color: "#d63460" }} /> :
               <Minus size={20} style={{ color: "#f5a623" }} />}
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: trendColor }}>
                  {learner.trend_label.charAt(0).toUpperCase() + learner.trend_label.slice(1)} Trend
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  Trend score: {learner.trend_score > 0 ? "+" : ""}{learner.trend_score.toFixed(1)}
                </div>
              </div>
            </div>
            <div style={{ flex: 1, height: 6, background: "#0d0e12", borderRadius: 99, overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: 99,
                width: `${Math.min(100, Math.abs(learner.trend_score) * 2)}%`,
                background: trendColor,
              }} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Users size={14} style={{ color: "#6b7280" }} />
              <span style={{ fontSize: 12, color: "#9ca3af" }}>{learner.cohort}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
