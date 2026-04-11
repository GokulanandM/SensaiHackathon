"use client";

import { useState, useMemo } from "react";
import { useCourseStore } from "@/context/CourseContext";
import { LEARNERS } from "@/data/mentorData";
import {
  GraduationCap, Search, TrendingUp, TrendingDown, Minus,
  CheckCircle2, BookOpen, RotateCcw, Clock, Star, AlertCircle, Filter,
} from "lucide-react";

type RiskFilter  = "all" | "high" | "medium" | "low";
type TrendFilter = "all" | "improving" | "stable" | "declining";

const AVATAR_COLORS = [
  { bg: "#1e2a4a", text: "#6678c4" },
  { bg: "#1e2a1e", text: "#5a9e6a" },
  { bg: "#2a1e2a", text: "#9a6ac4" },
  { bg: "#2a2010", text: "#c4966a" },
  { bg: "#2a1015", text: "#c45060" },
];
const av = (id: string) => AVATAR_COLORS[id.charCodeAt(1) % AVATAR_COLORS.length];

export default function OperatorStudentsPage() {
  const { enrollments, courses } = useCourseStore();
  const [search, setSearch]       = useState("");
  const [risk, setRisk]           = useState<RiskFilter>("all");
  const [trend, setTrend]         = useState<TrendFilter>("all");
  const [cohort, setCohort]       = useState("All");

  const filtered = useMemo(() => LEARNERS.filter(l => {
    if (risk !== "all"  && l.risk_level   !== risk)  return false;
    if (trend !== "all" && l.trend_label  !== trend) return false;
    if (cohort !== "All" && l.cohort      !== cohort) return false;
    if (search && !l.name.toLowerCase().includes(search.toLowerCase()) && !l.learner_id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [risk, trend, cohort, search]);

  const getEnrollments = (id: string) => enrollments.filter(e => e.studentId === id);
  const atRisk   = LEARNERS.filter(l => l.risk_level === "high").length;
  const enrolled = new Set(enrollments.map(e => e.studentId)).size;

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#1e2a4a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <GraduationCap size={18} style={{ color: "#6678c4" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Student Management</h1>
            <p style={{ margin: 0 }}>{LEARNERS.length} learners across all cohorts</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {[
          { label: "Total Learners",    value: LEARNERS.length,  color: "#6678c4" },
          { label: "Enrolled in Course",value: enrolled,         color: "#38a68a" },
          { label: "At-Risk",           value: atRisk,           color: "#d63460" },
          { label: "Declining",         value: LEARNERS.filter(l=>l.trend_label==="declining").length, color: "#f5a623" },
        ].map(s => (
          <div key={s.label} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
          <Search size={13} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name or ID…"
            style={{ width: "100%", background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px 8px 34px", color: "#e5e7eb", fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "var(--font-body)" }}
          />
        </div>
        <Filter size={13} style={{ color: "#6b7280" }} />
        {/* Risk filter */}
        <div className="m-tab-group">
          {(["all","high","medium","low"] as RiskFilter[]).map(r => (
            <button key={r} className={`m-tab${risk===r?" active":""}`} onClick={() => setRisk(r)} style={{ textTransform: "capitalize" }}>{r === "all" ? "All Risk" : r}</button>
          ))}
        </div>
        {/* Trend filter */}
        <div className="m-tab-group">
          {(["all","improving","stable","declining"] as TrendFilter[]).map(t => (
            <button key={t} className={`m-tab${trend===t?" active":""}`} onClick={() => setTrend(t)} style={{ textTransform: "capitalize" }}>{t === "all" ? "All Trends" : t}</button>
          ))}
        </div>
        {/* Cohort filter */}
        <div className="m-tab-group">
          {["All","Cohort-A","Cohort-B","Cohort-C"].map(c => (
            <button key={c} className={`m-tab${cohort===c?" active":""}`} onClick={() => setCohort(c)}>{c}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="m-card">
        <div className="m-card-header">
          <span className="m-card-title">All Students</span>
          <span className="m-badge muted">{filtered.length} shown</span>
        </div>
        <div style={{ padding: 0 }}>
          <table className="m-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Student</th>
                <th>Cohort</th>
                <th>Avg Score</th>
                <th>Sessions</th>
                <th>Retries</th>
                <th>Time (min)</th>
                <th>Courses</th>
                <th>Risk</th>
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l, i) => {
                const enr = getEnrollments(l.learner_id);
                const a = av(l.learner_id);
                return (
                  <tr key={l.learner_id}>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>{i+1}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: "50%", background: a.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: a.text, flexShrink: 0 }}>
                          {l.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
                        </div>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{l.name}</div>
                          <div style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{l.learner_id}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className="m-badge muted">{l.cohort}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 48, height: 5, background: "#1c1f2a", borderRadius: 99, overflow: "hidden" }}>
                          <div style={{ width: `${l.avg_score}%`, height: "100%", background: l.avg_score>=72?"#38a68a":l.avg_score>=60?"#f5a623":"#d63460", borderRadius: 99 }} />
                        </div>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: l.avg_score>=72?"#38a68a":l.avg_score>=60?"#f5a623":"#d63460", fontWeight: 700 }}>{l.avg_score.toFixed(1)}</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>{l.total_sessions}</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: l.total_retries>10?"#d63460":"var(--text-secondary)" }}>{l.total_retries}</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>{l.total_time_spent}</td>
                    <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        {enr.length > 0
                          ? enr.map(e => {
                              const c = courses.find(x=>x.id===e.courseId);
                              return <span key={e.id} className={`m-badge ${e.completed?"sage":"amber"}`} style={{ fontSize: 10 }}>{c?.title.split(" ")[0] ?? "Course"}</span>;
                            })
                          : <span style={{ fontSize: 11, color: "var(--text-muted)" }}>None</span>}
                      </div>
                    </td>
                    <td>
                      <span className={`m-badge ${l.risk_level==="high"?"rose":l.risk_level==="medium"?"amber":"sage"}`}>
                        {l.risk_level==="high" && <AlertCircle size={9} />} {l.risk_level}
                      </span>
                    </td>
                    <td>
                      <span className={`m-trend ${l.trend_label}`} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        {l.trend_label==="improving" ? <TrendingUp size={11}/> : l.trend_label==="declining" ? <TrendingDown size={11}/> : <Minus size={11}/>}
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
