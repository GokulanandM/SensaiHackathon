"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useCourseStore } from "@/context/CourseContext";
import { LEARNERS, PRIORITY_LEARNERS } from "@/data/mentorData";
import {
  Users, GraduationCap, UserCheck, PenTool, Shield,
  Search, TrendingUp, TrendingDown, Minus, AlertCircle,
  BookOpen, Star, Filter, ExternalLink,
} from "lucide-react";

type RoleFilter = "all" | "student" | "mentor" | "content-creator" | "operator";

const MENTORS_LIST = [
  { id: "mentor_101", name: "Dr. Arjun Sharma",   role: "mentor" as const, cohort: "Cohort-A", specialty: "Algorithms & DP",          avatar: "AS", email: "arjun.sharma@sensai.dev"  },
  { id: "mentor_102", name: "Prof. Priya Nair",   role: "mentor" as const, cohort: "Cohort-B", specialty: "Python & Data Structures",  avatar: "PN", email: "priya.nair@sensai.dev"    },
  { id: "mentor_103", name: "Dr. Ravi Menon",     role: "mentor" as const, cohort: "Cohort-C", specialty: "System Design & Graphs",    avatar: "RM", email: "ravi.menon@sensai.dev"    },
];

const CONTENT_CREATORS = [
  { id: "cc_001", name: "Anika Reddy",   role: "content-creator" as const, specialty: "Python & DSA",      avatar: "AR", email: "anika@sensai.dev"  },
  { id: "cc_002", name: "Kiran Patel",   role: "content-creator" as const, specialty: "System Design",     avatar: "KP", email: "kiran@sensai.dev"  },
  { id: "cc_003", name: "Meera Das",     role: "content-creator" as const, specialty: "ML & Data Science", avatar: "MD", email: "meera@sensai.dev"  },
];

const OPERATORS = [
  { id: "op_001", name: "Platform Admin", role: "operator" as const, specialty: "Super Admin", avatar: "OP", email: "admin@sensai.dev" },
];

const ROLE_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  student:          { icon: GraduationCap, color: "#6678c4", bg: "#1e2a4a", label: "Student"          },
  mentor:           { icon: UserCheck,     color: "#38a68a", bg: "#0a2018", label: "Mentor"            },
  "content-creator":{ icon: PenTool,       color: "#9a6ac4", bg: "#2a1e2a", label: "Content Creator"  },
  operator:         { icon: Shield,        color: "#f59e0b", bg: "#2a1e00", label: "Operator"         },
};

const AVATAR_PALETTE = [
  "#6678c4","#38a68a","#9a6ac4","#c4966a","#d63460",
  "#4a9ec4","#8a7ac4","#6aac8a","#c4786a","#9a6aac",
];
const avColor = (id: string) => AVATAR_PALETTE[id.charCodeAt(id.length-1) % AVATAR_PALETTE.length];
const avBg    = (color: string) => color + "22";

export default function OperatorMembersPage() {
  const { enrollments, courses } = useCourseStore();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [search, setSearch]         = useState("");

  // Build unified member list
  const allMembers = useMemo(() => {
    const students = LEARNERS.map(l => ({
      id: l.learner_id, name: l.name, role: "student" as const,
      sub: `${l.cohort} · ${l.risk_level} risk`, avatar: l.name.split(" ").map(w=>w[0]).join("").slice(0,2),
      email: `${l.learner_id.toLowerCase()}@sensai.dev`,
      meta: {
        avgScore: l.avg_score, trend: l.trend_label, risk: l.risk_level,
        sessions: l.total_sessions, retries: l.total_retries,
      },
    }));
    const mentors = MENTORS_LIST.map(m => ({
      id: m.id, name: m.name, role: "mentor" as const,
      sub: `${m.cohort} · ${m.specialty}`, avatar: m.avatar, email: m.email,
      meta: null,
    }));
    const creators = CONTENT_CREATORS.map(c => ({
      id: c.id, name: c.name, role: "content-creator" as const,
      sub: c.specialty, avatar: c.avatar, email: c.email,
      meta: null,
    }));
    const ops = OPERATORS.map(o => ({
      id: o.id, name: o.name, role: "operator" as const,
      sub: o.specialty, avatar: o.avatar, email: o.email,
      meta: null,
    }));
    return [...ops, ...mentors, ...creators, ...students];
  }, []);

  const filtered = useMemo(() => allMembers.filter(m => {
    if (roleFilter !== "all" && m.role !== roleFilter) return false;
    if (search && !m.name.toLowerCase().includes(search.toLowerCase()) && !m.email.toLowerCase().includes(search.toLowerCase()) && !m.id.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [allMembers, roleFilter, search]);

  const counts = useMemo(() => ({
    all:              allMembers.length,
    student:          allMembers.filter(m=>m.role==="student").length,
    mentor:           allMembers.filter(m=>m.role==="mentor").length,
    "content-creator":allMembers.filter(m=>m.role==="content-creator").length,
    operator:         allMembers.filter(m=>m.role==="operator").length,
  }), [allMembers]);

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#1e2a4a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Users size={18} style={{ color: "#6678c4" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Members</h1>
            <p style={{ margin: 0 }}>{allMembers.length} users across all roles on the platform</p>
          </div>
        </div>
      </div>

      {/* Role stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {(["student","mentor","content-creator","operator"] as RoleFilter[]).map(r => {
          const cfg = ROLE_CONFIG[r];
          const Icon = cfg.icon;
          return (
            <button
              key={r}
              onClick={() => setRoleFilter(roleFilter === r ? "all" : r)}
              style={{
                background: roleFilter === r ? cfg.bg : "#1C1F2A",
                border: `1px solid ${roleFilter === r ? cfg.color + "44" : "rgba(255,255,255,0.07)"}`,
                borderRadius: 12, padding: "14px 16px", cursor: "pointer", textAlign: "left",
                transition: "all 200ms",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: cfg.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={14} style={{ color: cfg.color }} />
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color, textTransform: "uppercase", letterSpacing: "0.07em" }}>{cfg.label}</span>
              </div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 26, fontWeight: 800, color: cfg.color, lineHeight: 1 }}>{counts[r]}</div>
            </button>
          );
        })}
      </div>

      {/* Search + filters */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ flex: 1, maxWidth: 320, position: "relative" }}>
          <Search size={12} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, or ID…"
            style={{ width: "100%", background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px 8px 32px", color: "#e5e7eb", fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "var(--font-body)" }}
          />
        </div>
        <Filter size={13} style={{ color: "#6b7280" }} />
        <div className="m-tab-group">
          <button className={`m-tab${roleFilter==="all"?" active":""}`} onClick={() => setRoleFilter("all")}>All ({counts.all})</button>
          {(["student","mentor","content-creator","operator"] as RoleFilter[]).map(r => {
            const cfg = ROLE_CONFIG[r];
            return (
              <button key={r} className={`m-tab${roleFilter===r?" active":""}`} onClick={() => setRoleFilter(r)}>
                {cfg.label} ({counts[r]})
              </button>
            );
          })}
        </div>
        <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: "auto" }}>{filtered.length} shown</span>
      </div>

      {/* Members table */}
      <div className="m-card">
        <div style={{ padding: 0 }}>
          <table className="m-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Role</th>
                <th>Details</th>
                <th>Email</th>
                <th>Enrollment / Score</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(member => {
                const cfg   = ROLE_CONFIG[member.role];
                const RIcon = cfg.icon;
                const col   = avColor(member.id);
                const enr   = enrollments.filter(e => e.studentId === member.id);
                const isPriority = PRIORITY_LEARNERS.some(p => p.learner_id === member.id);

                return (
                  <tr key={member.id}>
                    {/* Avatar + name */}
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: avBg(col), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 800, color: col, flexShrink: 0, border: `1.5px solid ${col}33` }}>
                          {member.avatar}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 12, color: "var(--text-primary)" }}>{member.name}</div>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>{member.id}</div>
                        </div>
                      </div>
                    </td>

                    {/* Role badge */}
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}33`, borderRadius: 6, padding: "2px 8px" }}>
                        <RIcon size={10}/> {cfg.label}
                      </span>
                    </td>

                    {/* Sub-info */}
                    <td style={{ fontSize: 11, color: "var(--text-muted)", maxWidth: 180 }}>{member.sub}</td>

                    {/* Email */}
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}>{member.email}</td>

                    {/* Score / enrollment */}
                    <td>
                      {member.meta ? (
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                            <div style={{ width: 44, height: 4, background: "#1c1f2a", borderRadius: 99, overflow: "hidden" }}>
                              <div style={{ width: `${member.meta.avgScore}%`, height: "100%", background: member.meta.avgScore>=72?"#38a68a":member.meta.avgScore>=60?"#f5a623":"#d63460", borderRadius: 99 }} />
                            </div>
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, color: member.meta.avgScore>=72?"#38a68a":member.meta.avgScore>=60?"#f5a623":"#d63460" }}>
                              {member.meta.avgScore.toFixed(1)}%
                            </span>
                          </div>
                          <div style={{ display: "flex", gap: 4 }}>
                            {enr.length > 0 && enr.map(e => {
                              const c = courses.find(x=>x.id===e.courseId);
                              return <span key={e.id} className={`m-badge ${e.completed?"sage":"amber"}`} style={{ fontSize: 9 }}>{c?.title.split(" ")[0] ?? "Course"}</span>;
                            })}
                            {enr.length === 0 && <span style={{ fontSize: 10, color: "var(--text-muted)" }}>Not enrolled</span>}
                          </div>
                        </div>
                      ) : (
                        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td>
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {member.meta ? (
                          <>
                            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: member.meta.trend==="improving"?"#38a68a":member.meta.trend==="declining"?"#d63460":"#9ca3af" }}>
                              {member.meta.trend==="improving"?<TrendingUp size={10}/>:member.meta.trend==="declining"?<TrendingDown size={10}/>:<Minus size={10}/>}
                              {member.meta.trend}
                            </span>
                            {isPriority && (
                              <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "#d63460" }}>
                                <AlertCircle size={9}/> Priority
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="m-badge sage" style={{ fontSize: 10 }}>Active</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="m-empty">
              <div className="m-empty-icon"><Users size={24}/></div>
              <div className="m-empty-title">No members match</div>
              <div className="m-empty-desc">Try adjusting the role filter or search term</div>
            </div>
          )}
        </div>
      </div>

      {/* Role breakdown footer */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {[
          { role: "Students",          count: counts.student,            detail: `${LEARNERS.filter(l=>l.risk_level==="high").length} at risk`,                     color: "#6678c4" },
          { role: "Mentors",           count: counts.mentor,             detail: "3 cohorts covered",                                                               color: "#38a68a" },
          { role: "Content Creators",  count: counts["content-creator"], detail: "Platform-wide content",                                                           color: "#9a6ac4" },
          { role: "Operators",         count: counts.operator,           detail: "Full admin access",                                                               color: "#f59e0b" },
        ].map(s => (
          <div key={s.role} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 24, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.count}</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#e5e7eb" }}>{s.role}</div>
              <div style={{ fontSize: 11, color: "#6b7280" }}>{s.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
