"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useCourseStore } from "@/context/CourseContext";
import { LEARNERS, MODULE_ANALYTICS, PRIORITY_LEARNERS } from "@/data/mentorData";
import AIIntelligenceHub from "@/components/shared/AIIntelligenceHub";
import TimeSpentPanel from "@/components/shared/TimeSpentPanel";
import { buildOperatorContext } from "@/lib/aiInsights";
import {
  Plus, BookOpen, Users, Pencil, Trash2, X, Eye, EyeOff,
  GraduationCap, UserCheck, PenTool, TrendingDown, AlertTriangle,
  CheckCircle2, Shield, BarChart2, Star, Clock, ExternalLink, TrendingUp,
} from "lucide-react";

interface CourseForm { title: string; description: string; tags: string; status: "draft" | "active"; }
const EMPTY_FORM: CourseForm = { title: "", description: "", tags: "", status: "active" };

const SECTION_CARD = {
  padding: "20px 22px",
  background: "#1C1F2A",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: 16,
  display: "flex", flexDirection: "column" as const, gap: 14,
};

export default function OperatorDashboard() {
  const { courses, enrollments, lessons, feedback, quizzes, assessments,
    createCourse, updateCourse, removeCourse } = useCourseStore();

  const [showForm, setShowForm]           = useState(false);
  const [editId, setEditId]               = useState<string | null>(null);
  const [form, setForm]                   = useState<CourseForm>(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  // ── Derived metrics ───────────────────────────────────────────
  const activeCourses   = courses.filter(c => c.status === "active");
  const draftCourses    = courses.filter(c => c.status === "draft");
  const totalEnrolled   = enrollments.length;
  const completedEnroll = enrollments.filter(e => e.completed).length;
  const totalFeedback   = feedback.length;
  const avgRating       = totalFeedback
    ? (feedback.reduce((s, f) => s + f.rating, 0) / totalFeedback).toFixed(1) : "—";

  const operatorAIContext = useMemo(() => buildOperatorContext({
    learners: LEARNERS,
    priorityLearners: PRIORITY_LEARNERS,
    moduleAnalytics: MODULE_ANALYTICS,
    courses, enrollments, lessons, feedback, assessments,
  }), [courses, enrollments, lessons, feedback, assessments]);

  const atRisk      = LEARNERS.filter(l => l.risk_level === "high").length;
  const declining   = LEARNERS.filter(l => l.trend_label === "declining").length;
  const improving   = LEARNERS.filter(l => l.trend_label === "improving").length;
  const worstModule = [...MODULE_ANALYTICS].sort((a, b) => b.fail_rate_pct - a.fail_rate_pct)[0];
  const totalLessons = lessons.length;
  const totalQuizQs  = quizzes.reduce((s, q) => s + q.questions.length, 0);
  const totalAssessments = assessments.length;

  // ── Course CRUD ───────────────────────────────────────────────
  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit   = (id: string) => {
    const c = courses.find(x => x.id === id)!;
    setForm({ title: c.title, description: c.description, tags: c.tags.join(", "), status: c.status });
    setEditId(id); setShowForm(true);
  };
  const handleSave = () => {
    if (!form.title.trim()) return;
    const tags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
    if (editId) updateCourse(editId, { title: form.title, description: form.description, tags, status: form.status });
    else createCourse({ title: form.title, description: form.description, tags, status: form.status });
    setShowForm(false); setEditId(null); setForm(EMPTY_FORM);
  };
  const handleDelete = (id: string) => { removeCourse(id); setDeleteConfirm(null); };
  const toggleStatus = (id: string, cur: "draft"|"active") =>
    updateCourse(id, { status: cur === "active" ? "draft" : "active" });

  const labelStyle: React.CSSProperties = {
    fontSize: 11, fontWeight: 700, color: "var(--text-muted)",
    textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 8,
  };

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      {/* ── Page header ────────────────────────────────────────── */}
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#f59e0b,#ef4444)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={20} style={{ color: "#fff" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Platform Overview</h1>
            <p style={{ margin: 0 }}>Full access across Student · Mentor · Content Creator</p>
          </div>
        </div>
        <div className="m-page-actions">
          <button className="m-btn primary" onClick={openCreate}
            style={{ background: "#f59e0b", borderColor: "#f59e0b" }}>
            <Plus size={14} /> New Course
          </button>
        </div>
      </div>

      {/* ── Top metrics ────────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14 }}>
        {[
          { label: "Total Students",    value: LEARNERS.length,     icon: GraduationCap, color: "#6678c4", bg: "#1e2a4a", sub: `${atRisk} at risk` },
          { label: "Active Courses",    value: activeCourses.length, icon: BookOpen,      color: "#f59e0b", bg: "#2a1e00", sub: `${draftCourses.length} drafts` },
          { label: "Total Enrollments", value: totalEnrolled,        icon: Users,         color: "#38a68a", bg: "#0a2018", sub: `${completedEnroll} completed` },
          { label: "Avg Feedback",      value: avgRating,            icon: Star,          color: "#c4966a", bg: "#2a1a0a", sub: `${totalFeedback} responses` },
        ].map(({ label, value, icon: Icon, color, bg, sub }) => (
          <div key={label} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={16} style={{ color }} />
              </div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</span>
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* ── Role Access Cards ───────────────────────────────────── */}
      <div>
        <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 14 }}>
          Role Dashboards — Full Access
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
          {/* Student */}
          <Link href="/student" style={{ textDecoration: "none" }}>
            <div style={{ ...SECTION_CARD, borderColor: "rgba(102,120,196,0.3)", cursor: "pointer", transition: "border-color 200ms" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#1e2a4a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <GraduationCap size={18} style={{ color: "#6678c4" }} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>Student Dashboard</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Courses · Leaderboard · Assessments</div>
                </div>
                <ExternalLink size={13} style={{ color: "#6678c4", marginLeft: "auto" }} />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  { label: `${totalEnrolled} enrolled`, color: "#6678c4" },
                  { label: `${completedEnroll} completed`, color: "#38a68a" },
                  { label: `${LEARNERS.length} learners`, color: "#9ca3af" },
                ].map(b => (
                  <span key={b.label} style={{ fontSize: 11, color: b.color, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "2px 8px" }}>{b.label}</span>
                ))}
              </div>
            </div>
          </Link>

          {/* Mentor */}
          <Link href="/mentor" style={{ textDecoration: "none" }}>
            <div style={{ ...SECTION_CARD, borderColor: "rgba(56,166,138,0.3)", cursor: "pointer", transition: "border-color 200ms" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#0a2018", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <UserCheck size={18} style={{ color: "#38a68a" }} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>Mentor Dashboard</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Learners · Modules · Sessions · 1:1</div>
                </div>
                <ExternalLink size={13} style={{ color: "#38a68a", marginLeft: "auto" }} />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  { label: `${atRisk} at-risk`, color: "#d63460" },
                  { label: `${declining} declining`, color: "#f5a623" },
                  { label: `${improving} improving`, color: "#38a68a" },
                ].map(b => (
                  <span key={b.label} style={{ fontSize: 11, color: b.color, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "2px 8px" }}>{b.label}</span>
                ))}
              </div>
            </div>
          </Link>

          {/* Content Creator */}
          <Link href="/content-creator" style={{ textDecoration: "none" }}>
            <div style={{ ...SECTION_CARD, borderColor: "rgba(154,106,196,0.3)", cursor: "pointer", transition: "border-color 200ms" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "#2a1e2a", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <PenTool size={18} style={{ color: "#9a6ac4" }} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>Content Creator</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Lessons · Quiz · Assessments · Feedback</div>
                </div>
                <ExternalLink size={13} style={{ color: "#9a6ac4", marginLeft: "auto" }} />
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[
                  { label: `${totalLessons} lessons`, color: "#9a6ac4" },
                  { label: `${totalQuizQs} quiz Qs`, color: "#6678c4" },
                  { label: `${totalFeedback} feedback`, color: "#c4966a" },
                ].map(b => (
                  <span key={b.label} style={{ fontSize: 11, color: b.color, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "2px 8px" }}>{b.label}</span>
                ))}
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* ── Two-column: Platform health + Courses ──────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Platform health */}
        <div style={SECTION_CARD}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <BarChart2 size={15} style={{ color: "#f59e0b" }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>Platform Health</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "Avg Learner Score",  value: (LEARNERS.reduce((s,l)=>s+l.avg_score,0)/LEARNERS.length).toFixed(1) + "%", icon: BarChart2, color: "#6678c4" },
              { label: "At-Risk Learners",   value: String(atRisk),    icon: AlertTriangle, color: "#d63460" },
              { label: "Declining Trend",    value: String(declining), icon: TrendingDown,  color: "#f5a623" },
              { label: "Improving Trend",    value: String(improving), icon: TrendingUp,    color: "#38a68a" },
              { label: "Completion Rate",    value: totalEnrolled ? `${Math.round((completedEnroll/totalEnrolled)*100)}%` : "0%", icon: CheckCircle2, color: "#38a68a" },
              { label: "Priority Queue",     value: String(PRIORITY_LEARNERS.length), icon: Users, color: "#f5a623" },
            ].map(row => {
              const Icon = row.icon;
              return (
                <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#14161D", borderRadius: 8 }}>
                  <Icon size={14} style={{ color: row.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 12, color: "#9ca3af" }}>{row.label}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: row.color }}>{row.value}</span>
                </div>
              );
            })}
          </div>

          {/* Worst module alert */}
          {worstModule && worstModule.fail_rate_pct > 0 && (
            <div style={{ background: "#1e0812", border: "1px solid #5a1a2a", borderRadius: 10, padding: "10px 14px", display: "flex", gap: 10 }}>
              <AlertTriangle size={15} style={{ color: "#d63460", flexShrink: 0, marginTop: 1 }} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#f87098", marginBottom: 3 }}>Module Alert — {worstModule.module_name}</div>
                <div style={{ fontSize: 11, color: "#e0a0b0", lineHeight: 1.5 }}>
                  {worstModule.fail_rate_pct}% fail rate · {worstModule.cohort} · Error: {worstModule.common_error_tag}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content stats */}
        <div style={SECTION_CARD}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <PenTool size={15} style={{ color: "#9a6ac4" }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb" }}>Content Overview</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[
              { label: "Total Courses",    value: courses.length,       color: "#f59e0b" },
              { label: "Active Courses",   value: activeCourses.length, color: "#38a68a" },
              { label: "Draft Courses",    value: draftCourses.length,  color: "#f5a623" },
              { label: "Total Lessons",    value: totalLessons,         color: "#9a6ac4" },
              { label: "Quiz Questions",   value: totalQuizQs,          color: "#6678c4" },
              { label: "Assessments",      value: totalAssessments,     color: "#c4966a" },
              { label: "Feedback Received",value: totalFeedback,        color: "#38a68a" },
              { label: "Avg Rating",       value: `${avgRating} / 5`,   color: "#f5a623" },
            ].map(row => (
              <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#14161D", borderRadius: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: row.color, flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 12, color: "#9ca3af" }}>{row.label}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: row.color }}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Course Management Table ─────────────────────────────── */}
      <div className="m-card">
        <div className="m-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BookOpen size={15} style={{ color: "#f59e0b" }} />
            <span className="m-card-title">Course Management</span>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span className="m-badge amber">{activeCourses.length} active</span>
            <span className="m-badge muted">{draftCourses.length} draft</span>
            <button className="m-btn primary sm" onClick={openCreate} style={{ background: "#f59e0b", borderColor: "#f59e0b" }}>
              <Plus size={12} /> New
            </button>
          </div>
        </div>
        <div style={{ padding: 0 }}>
          {courses.length === 0 ? (
            <div className="m-empty">
              <div className="m-empty-icon"><BookOpen size={24} /></div>
              <div className="m-empty-title">No courses yet</div>
              <button className="m-btn primary" style={{ marginTop: 16, background: "#f59e0b", borderColor: "#f59e0b" }} onClick={openCreate}>
                <Plus size={14} /> Create Course
              </button>
            </div>
          ) : (
            <table className="m-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Tags</th>
                  <th>Enrolled</th>
                  <th>Lessons</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(course => {
                  const enrolled = enrollments.filter(e => e.courseId === course.id).length;
                  return (
                    <tr key={course.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{course.title}</div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>{course.description.slice(0, 55)}…</div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {course.tags.map(t => <span key={t} className="m-badge muted">{t}</span>)}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <Users size={12} style={{ color: "var(--text-muted)" }} />
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{enrolled}</span>
                        </div>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{course.lessonCount}</td>
                      <td>
                        <button
                          className={`m-badge ${course.status === "active" ? "sage" : "muted"}`}
                          style={{ cursor: "pointer" }}
                          onClick={() => toggleStatus(course.id, course.status)}
                          title="Click to toggle"
                        >
                          {course.status === "active" ? <><Eye size={10} /> Active</> : <><EyeOff size={10} /> Draft</>}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
                          <button className="m-btn ghost sm icon-btn" onClick={() => openEdit(course.id)}><Pencil size={13} /></button>
                          <button className="m-btn ghost sm icon-btn" style={{ color: "var(--rose-400)" }} onClick={() => setDeleteConfirm(course.id)}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Recent Enrollments ──────────────────────────────────── */}
      {enrollments.length > 0 && (
        <div className="m-card">
          <div className="m-card-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Clock size={15} style={{ color: "#38a68a" }} />
              <span className="m-card-title">Recent Enrollments</span>
            </div>
            <span className="m-badge sage">{enrollments.length} total</span>
          </div>
          <div style={{ padding: 0 }}>
            <table className="m-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Enrolled At</th>
                  <th>Status</th>
                  <th>Feedback</th>
                </tr>
              </thead>
              <tbody>
                {[...enrollments].reverse().slice(0, 8).map(e => {
                  const course = courses.find(c => c.id === e.courseId);
                  return (
                    <tr key={e.id}>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>{e.studentId}</td>
                      <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{course?.title ?? e.courseId}</td>
                      <td style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                        {new Date(e.enrolledAt).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" })}
                      </td>
                      <td>
                        <span className={`m-badge ${e.completed ? "sage" : "amber"}`}>
                          {e.completed ? <><CheckCircle2 size={9} /> Done</> : "In progress"}
                        </span>
                      </td>
                      <td>
                        <span className={`m-badge ${e.feedbackSubmitted ? "sage" : "muted"}`}>
                          {e.feedbackSubmitted ? "Submitted" : "Pending"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Create / Edit modal ─────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 520, border: "1px solid rgba(255,255,255,0.1)", background: "#14161D" }}>
            <div className="m-card-header">
              <span className="m-card-title">{editId ? "Edit Course" : "Create Course"}</span>
              <button className="m-btn ghost sm icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button>
            </div>
            <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              {[
                { key: "title",       label: "Title *",                placeholder: "e.g. Advanced Python" },
                { key: "tags",        label: "Tags (comma-separated)", placeholder: "Python, Beginner" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <input className="m-input" value={(form as Record<string,string>)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={placeholder} />
                </div>
              ))}
              <div>
                <label style={labelStyle}>Description</label>
                <textarea className="m-input" style={{ height: 72, paddingTop: 10, resize: "vertical" }}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What will learners get from this course?" />
              </div>
              <div>
                <label style={labelStyle}>Status</label>
                <div className="m-tab-group" style={{ display: "inline-flex" }}>
                  <button className={`m-tab${form.status === "active" ? " active" : ""}`} onClick={() => setForm(f => ({ ...f, status: "active" }))}>Active</button>
                  <button className={`m-tab${form.status === "draft" ? " active" : ""}`} onClick={() => setForm(f => ({ ...f, status: "draft" }))}>Draft</button>
                </div>
              </div>
            </div>
            <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <button className="m-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="m-btn primary" style={{ background: "#f59e0b", borderColor: "#f59e0b" }}
                onClick={handleSave} disabled={!form.title.trim()}>
                {editId ? "Save Changes" : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Time & Engagement Analytics ─────────────────────────── */}
      <TimeSpentPanel
        learners={LEARNERS}
        mode="operator"
      />

      {/* AI Platform Intelligence */}
      <AIIntelligenceHub
        persona="operator"
        contextData={operatorAIContext}
        variant="dark"
      />

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 380, border: "1px solid rgba(255,255,255,0.1)", background: "#14161D" }}>
            <div className="m-card-header"><span className="m-card-title">Delete Course?</span></div>
            <div className="m-card-body">
              <p>This will permanently remove the course and all associated data.</p>
            </div>
            <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
              <button className="m-btn secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="m-btn primary" style={{ background: "var(--rose-400)", borderColor: "var(--rose-400)" }}
                onClick={() => handleDelete(deleteConfirm)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
