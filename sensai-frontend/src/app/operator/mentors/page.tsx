"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { LEARNERS, MODULE_ANALYTICS, PRIORITY_LEARNERS } from "@/data/mentorData";
import {
  UserCheck, AlertTriangle, TrendingDown, TrendingUp, Minus,
  BarChart2, Users, BookOpen, ExternalLink, Search, ChevronRight,
} from "lucide-react";

type CohortFilter = "All" | "Cohort-A" | "Cohort-B" | "Cohort-C";

const MENTORS = [
  { id: "mentor_101", name: "Dr. Arjun Sharma",   cohort: "Cohort-A", specialty: "Algorithms & DP",     avatar: "AS" },
  { id: "mentor_102", name: "Prof. Priya Nair",   cohort: "Cohort-B", specialty: "Python & Data Structures", avatar: "PN" },
  { id: "mentor_103", name: "Dr. Ravi Menon",     cohort: "Cohort-C", specialty: "System Design & Graphs",   avatar: "RM" },
];

const AVATAR_COLORS = [
  { bg: "#0a2018", text: "#38a68a" },
  { bg: "#0a1e2a", text: "#4a9ec4" },
  { bg: "#1e1a2a", text: "#9a6ac4" },
];

export default function OperatorMentorsPage() {
  const [cohort, setCohort] = useState<CohortFilter>("All");
  const [search, setSearch] = useState("");

  const filteredModules = useMemo(() =>
    MODULE_ANALYTICS.filter(m => cohort === "All" || m.cohort === cohort), [cohort]);

  const worstModules = [...filteredModules].sort((a,b) => b.fail_rate_pct - a.fail_rate_pct).slice(0, 5);

  const cohortStats = useMemo(() => ["Cohort-A","Cohort-B","Cohort-C"].map(c => {
    const learners = LEARNERS.filter(l => l.cohort === c);
    const mentor   = MENTORS.find(m => m.cohort === c)!;
    const atRisk   = learners.filter(l => l.risk_level === "high").length;
    const declining= learners.filter(l => l.trend_label === "declining").length;
    const avgScore = learners.length ? (learners.reduce((s,l) => s + l.avg_score, 0) / learners.length).toFixed(1) : "0";
    return { cohort: c, mentor, learners: learners.length, atRisk, declining, avgScore };
  }), []);

  const filteredPriority = useMemo(() => PRIORITY_LEARNERS.filter(l => {
    if (cohort !== "All" && l.cohort !== cohort) return false;
    if (search && !l.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [cohort, search]);

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#0a2018", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <UserCheck size={18} style={{ color: "#38a68a" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Mentor Management</h1>
            <p style={{ margin: 0 }}>3 mentors · {LEARNERS.length} learners · {MODULE_ANALYTICS.length} module records</p>
          </div>
        </div>
        <Link href="/mentor" style={{ textDecoration: "none" }}>
          <button className="m-btn secondary sm">
            <ExternalLink size={13} /> Open Mentor Dashboard
          </button>
        </Link>
      </div>

      {/* Cohort overview cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
        {cohortStats.map((s, i) => {
          const ac = AVATAR_COLORS[i % AVATAR_COLORS.length];
          return (
            <div key={s.cohort} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: ac.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: ac.text, flexShrink: 0 }}>
                  {s.mentor.avatar}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb" }}>{s.mentor.name}</div>
                  <div style={{ fontSize: 10, color: "#6b7280" }}>{s.cohort} · {s.mentor.specialty}</div>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { label: "Learners",    value: s.learners,  color: "#6678c4" },
                  { label: "Avg Score",   value: s.avgScore + "%", color: "#38a68a" },
                  { label: "At-Risk",     value: s.atRisk,    color: "#d63460" },
                  { label: "Declining",   value: s.declining, color: "#f5a623" },
                ].map(stat => (
                  <div key={stat.label} style={{ background: "#14161D", borderRadius: 8, padding: "8px 10px" }}>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 800, color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: 10, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em" }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div className="m-tab-group">
          {(["All","Cohort-A","Cohort-B","Cohort-C"] as CohortFilter[]).map(c => (
            <button key={c} className={`m-tab${cohort===c?" active":""}`} onClick={() => setCohort(c)}>{c}</button>
          ))}
        </div>
      </div>

      {/* Two-column: Module analytics + Priority queue */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Module analytics */}
        <div className="m-card">
          <div className="m-card-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BarChart2 size={14} style={{ color: "#38a68a" }} />
              <span className="m-card-title">Module Performance</span>
            </div>
            <span className="m-badge muted">{filteredModules.length} modules</span>
          </div>
          <div style={{ padding: "0 8px 8px" }}>
            {filteredModules.map(m => (
              <div key={`${m.cohort}-${m.module_id}`} style={{ display: "flex", flexDirection: "column", gap: 4, padding: "10px 8px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{m.module_name}</span>
                    <span className="m-badge muted" style={{ marginLeft: 6, fontSize: 9 }}>{m.cohort}</span>
                    {m.fail_rate_pct > 0 && <AlertTriangle size={11} style={{ color: "#d63460", marginLeft: 6, display: "inline" }} />}
                  </div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 700, color: m.avg_score >= 70 ? "#38a68a" : m.avg_score >= 60 ? "#f5a623" : "#d63460" }}>
                    {m.avg_score.toFixed(1)}%
                  </span>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1, height: 4, background: "#1c1f2a", borderRadius: 99, overflow: "hidden" }}>
                    <div style={{ width: `${m.avg_score}%`, height: "100%", background: m.avg_score >= 70 ? "#38a68a" : m.avg_score >= 60 ? "#f5a623" : "#d63460", borderRadius: 99 }} />
                  </div>
                </div>
                {m.fail_rate_pct > 0 && (
                  <div style={{ fontSize: 10, color: "#d63460" }}>
                    {m.fail_rate_pct}% fail · {m.avg_retries} retries · {m.dropout_rate_pct}% dropout · {m.common_error_tag}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Priority Learner Queue */}
        <div className="m-card">
          <div className="m-card-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={14} style={{ color: "#d63460" }} />
              <span className="m-card-title">Priority Learner Queue</span>
            </div>
            <span className="m-badge rose">{filteredPriority.length} flagged</span>
          </div>
          <div style={{ padding: "8px 12px 12px" }}>
            <div style={{ position: "relative", marginBottom: 10 }}>
              <Search size={12} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search learner…"
                style={{ width: "100%", background: "#14161D", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "7px 10px 7px 30px", color: "#e5e7eb", fontSize: 11, outline: "none", boxSizing: "border-box", fontFamily: "var(--font-body)" }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredPriority.map(p => (
                <div key={p.learner_id} style={{ background: "#14161D", border: "1px solid rgba(214,52,96,0.2)", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1e0812", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 800, color: "#d63460", flexShrink: 0 }}>
                      {p.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb" }}>{p.name}</div>
                      <div style={{ fontSize: 10, color: "#6b7280" }}>{p.cohort} · {p.mentor_id}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 800, color: "#d63460" }}>{p.avg_score.toFixed(1)}</div>
                      <div style={{ fontSize: 9, color: "#6b7280" }}>score</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: "#e0a0b0", lineHeight: 1.5, marginBottom: 6 }}>{p.insight_summary}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="m-badge rose" style={{ fontSize: 9 }}>{p.issue_type}</span>
                    <span style={{ fontSize: 10, color: "#6b7280", flex: 1 }}>{p.recommended_action}</span>
                    <Link href={`/mentor/sessions/1on1?id=${p.learner_id}`} style={{ textDecoration: "none" }}>
                      <button style={{ fontSize: 10, color: "#38a68a", background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, padding: 0 }}>
                        1:1 <ChevronRight size={10} />
                      </button>
                    </Link>
                  </div>
                </div>
              ))}
              {filteredPriority.length === 0 && (
                <div style={{ textAlign: "center", padding: 24, color: "var(--text-muted)", fontSize: 12 }}>No priority learners match the filter</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* All learners table under this mentor view */}
      <div className="m-card">
        <div className="m-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={14} style={{ color: "#6678c4" }} />
            <span className="m-card-title">Learner Roster by Mentor</span>
          </div>
        </div>
        <div style={{ padding: 0 }}>
          <table className="m-table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Cohort</th>
                <th>Mentor</th>
                <th>Avg Score</th>
                <th>Sessions</th>
                <th>Risk</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {LEARNERS.filter(l => cohort === "All" || l.cohort === cohort).map(l => {
                const mentor = MENTORS.find(m => m.id === l.mentor_id);
                return (
                  <tr key={l.learner_id}>
                    <td>
                      <div style={{ fontWeight: 500, color: "var(--text-primary)", fontSize: 12 }}>{l.name}</div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>{l.learner_id}</div>
                    </td>
                    <td><span className="m-badge muted">{l.cohort}</span></td>
                    <td style={{ fontSize: 11, color: "var(--text-secondary)" }}>{mentor?.name ?? l.mentor_id}</td>
                    <td>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: l.avg_score>=72?"#38a68a":l.avg_score>=60?"#f5a623":"#d63460" }}>
                        {l.avg_score.toFixed(1)}%
                      </span>
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>{l.total_sessions}</td>
                    <td>
                      <span className={`m-badge ${l.risk_level==="high"?"rose":l.risk_level==="medium"?"amber":"sage"}`} style={{ fontSize: 10 }}>{l.risk_level}</span>
                    </td>
                    <td>
                      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: l.trend_label==="improving"?"#38a68a":l.trend_label==="declining"?"#d63460":"#9ca3af" }}>
                        {l.trend_label==="improving"?<TrendingUp size={11}/>:l.trend_label==="declining"?<TrendingDown size={11}/>:<Minus size={11}/>}
                        {l.trend_label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
