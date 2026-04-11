"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useCourseStore } from "@/context/CourseContext";
import {
  BookOpen, Plus, Pencil, Trash2, X, Eye, EyeOff,
  Users, BookMarked, HelpCircle, ClipboardList, Star,
  Search, ChevronDown, ChevronUp, ExternalLink,
} from "lucide-react";

interface CourseForm { title: string; description: string; tags: string; status: "draft" | "active"; }
const EMPTY: CourseForm = { title: "", description: "", tags: "", status: "active" };

type StatusFilter = "all" | "active" | "draft";

export default function OperatorCoursesPage() {
  const { courses, enrollments, lessons, quizzes, assessments, feedback,
    createCourse, updateCourse, removeCourse } = useCourseStore();

  const [statusFilter, setStatusFilter]   = useState<StatusFilter>("all");
  const [search, setSearch]               = useState("");
  const [showForm, setShowForm]           = useState(false);
  const [editId, setEditId]               = useState<string | null>(null);
  const [form, setForm]                   = useState<CourseForm>(EMPTY);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [expanded, setExpanded]           = useState<string | null>(null);

  const filtered = useMemo(() => courses.filter(c => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.tags.join(" ").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [courses, statusFilter, search]);

  const openCreate = () => { setForm(EMPTY); setEditId(null); setShowForm(true); };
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
    setShowForm(false); setEditId(null); setForm(EMPTY);
  };
  const handleDelete = (id: string) => { removeCourse(id); setDeleteConfirm(null); };
  const toggleStatus = (id: string, cur: "draft"|"active") =>
    updateCourse(id, { status: cur === "active" ? "draft" : "active" });

  const labelStyle: React.CSSProperties = {
    fontSize: 11, fontWeight: 700, color: "var(--text-muted)",
    textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 8,
  };

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#2a1e00", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BookOpen size={18} style={{ color: "#f59e0b" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Course Catalogue</h1>
            <p style={{ margin: 0 }}>{courses.length} courses · {enrollments.length} total enrollments</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/content-creator" style={{ textDecoration: "none" }}>
            <button className="m-btn secondary sm"><ExternalLink size={13}/> Content Creator</button>
          </Link>
          <button className="m-btn primary sm" onClick={openCreate}
            style={{ background: "#f59e0b", borderColor: "#f59e0b" }}>
            <Plus size={13}/> New Course
          </button>
        </div>
      </div>

      {/* Stat chips */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 12 }}>
        {[
          { label: "Total Courses",     value: courses.length,                                    color: "#f59e0b" },
          { label: "Active",            value: courses.filter(c=>c.status==="active").length,     color: "#38a68a" },
          { label: "Draft",             value: courses.filter(c=>c.status==="draft").length,      color: "#9ca3af" },
          { label: "Total Enrollments", value: enrollments.length,                                color: "#6678c4" },
          { label: "Completed",         value: enrollments.filter(e=>e.completed).length,         color: "#38a68a" },
        ].map(s => (
          <div key={s.label} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 16px" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <div style={{ flex: 1, maxWidth: 280, position: "relative" }}>
          <Search size={12} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search title or tags…"
            style={{ width: "100%", background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 12px 8px 32px", color: "#e5e7eb", fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "var(--font-body)" }}
          />
        </div>
        <div className="m-tab-group">
          {(["all","active","draft"] as StatusFilter[]).map(s => (
            <button key={s} className={`m-tab${statusFilter===s?" active":""}`} onClick={() => setStatusFilter(s)}
              style={{ textTransform: "capitalize" }}>{s === "all" ? "All" : s}</button>
          ))}
        </div>
        <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)" }}>{filtered.length} shown</span>
      </div>

      {/* Course list */}
      <div className="m-card">
        <div style={{ padding: 0 }}>
          {filtered.length === 0 ? (
            <div className="m-empty">
              <div className="m-empty-icon"><BookOpen size={24}/></div>
              <div className="m-empty-title">No courses match the filter</div>
              <button className="m-btn primary" style={{ marginTop: 16, background: "#f59e0b", borderColor: "#f59e0b" }} onClick={openCreate}>
                <Plus size={14}/> Create Course
              </button>
            </div>
          ) : filtered.map(course => {
            const enrolled   = enrollments.filter(e => e.courseId === course.id);
            const completed  = enrolled.filter(e => e.completed).length;
            const courseLess = lessons.filter(l => l.courseId === course.id);
            const courseQuiz = quizzes.filter(q => q.courseId === course.id);
            const courseAsmt = assessments.filter(a => a.courseId === course.id);
            const courseFb   = feedback.filter(f => f.courseId === course.id);
            const avgRating  = courseFb.length ? (courseFb.reduce((s,f)=>s+f.rating,0)/courseFb.length).toFixed(1) : null;
            const isExp      = expanded === course.id;

            return (
              <div key={course.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {/* Row */}
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px" }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: "#2a1e00", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <BookOpen size={16} style={{ color: "#f59e0b" }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }}>{course.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{course.description}</div>
                    <div style={{ display: "flex", gap: 5, marginTop: 5, flexWrap: "wrap" }}>
                      {course.tags.map(t => <span key={t} className="m-badge muted" style={{ fontSize: 9 }}>{t}</span>)}
                    </div>
                  </div>

                  {/* Stats */}
                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexShrink: 0 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 800, color: "#6678c4" }}>{enrolled.length}</div>
                      <div style={{ fontSize: 9, color: "#6b7280", textTransform: "uppercase" }}>enrolled</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 800, color: "#38a68a" }}>{completed}</div>
                      <div style={{ fontSize: 9, color: "#6b7280", textTransform: "uppercase" }}>done</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 800, color: "#9a6ac4" }}>{courseLess.length}</div>
                      <div style={{ fontSize: 9, color: "#6b7280", textTransform: "uppercase" }}>lessons</div>
                    </div>
                    {avgRating && (
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 16, fontWeight: 800, color: "#f5a623" }}>{avgRating}</div>
                        <div style={{ fontSize: 9, color: "#6b7280", textTransform: "uppercase" }}>rating</div>
                      </div>
                    )}
                  </div>

                  {/* Status badge */}
                  <button
                    className={`m-badge ${course.status === "active" ? "sage" : "muted"}`}
                    style={{ cursor: "pointer", flexShrink: 0 }}
                    onClick={() => toggleStatus(course.id, course.status)}
                    title="Click to toggle"
                  >
                    {course.status === "active" ? <><Eye size={9}/> Active</> : <><EyeOff size={9}/> Draft</>}
                  </button>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                    <button className="m-btn ghost sm icon-btn" onClick={() => openEdit(course.id)} title="Edit"><Pencil size={13}/></button>
                    <button className="m-btn ghost sm icon-btn" style={{ color: "var(--rose-400)" }} onClick={() => setDeleteConfirm(course.id)} title="Delete"><Trash2 size={13}/></button>
                    <button className="m-btn ghost sm icon-btn" onClick={() => setExpanded(isExp ? null : course.id)} title="Details">
                      {isExp ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
                    </button>
                  </div>
                </div>

                {/* Expanded details */}
                {isExp && (
                  <div style={{ padding: "4px 18px 16px 68px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                    {/* Lessons list */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                        <BookMarked size={10} style={{ display: "inline", marginRight: 4 }} />Lessons ({courseLess.length})
                      </div>
                      {courseLess.length === 0 ? <div style={{ fontSize: 11, color: "var(--text-muted)", fontStyle: "italic" }}>No lessons yet.</div>
                        : courseLess.map(l => (
                          <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 10px", background: "#14161D", borderRadius: 6, marginBottom: 4 }}>
                            <div style={{ width: 4, height: 4, borderRadius: "50%", background: "#9a6ac4", flexShrink: 0 }} />
                            <span style={{ flex: 1, fontSize: 11, color: "#d1d5db" }}>{l.title}</span>
                            <span style={{ fontSize: 10, color: "#6b7280", fontFamily: "var(--font-mono)" }}>{l.duration}</span>
                          </div>
                        ))}
                    </div>

                    {/* Quiz + Assessments */}
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                        <HelpCircle size={10} style={{ display: "inline", marginRight: 4 }} />Quiz & Assessments
                      </div>
                      {courseQuiz.length === 0 && courseAsmt.length === 0
                        ? <div style={{ fontSize: 11, color: "var(--text-muted)", fontStyle: "italic" }}>No quiz or assessments yet.</div>
                        : (
                          <>
                            {courseQuiz.map(q => (
                              <div key={q.id} style={{ padding: "5px 10px", background: "#14161D", borderRadius: 6, marginBottom: 4 }}>
                                <span className="m-badge violet" style={{ fontSize: 9, marginRight: 6 }}>Quiz</span>
                                <span style={{ fontSize: 11, color: "#d1d5db" }}>{q.title}</span>
                                <span style={{ fontSize: 10, color: "#6b7280", marginLeft: 6 }}>({q.questions.length} Qs)</span>
                              </div>
                            ))}
                            {courseAsmt.map(a => (
                              <div key={a.id} style={{ padding: "5px 10px", background: "#14161D", borderRadius: 6, marginBottom: 4 }}>
                                <span className="m-badge amber" style={{ fontSize: 9, marginRight: 6 }}>Assessment</span>
                                <span style={{ fontSize: 11, color: "#d1d5db" }}>{a.title}</span>
                                <span style={{ fontSize: 10, color: "#6b7280", marginLeft: 6 }}>({a.questions.length} Qs · {a.timeLimitMins} min · pass {a.passMark}%)</span>
                              </div>
                            ))}
                          </>
                        )}

                      {/* Enrolled students */}
                      {enrolled.length > 0 && (
                        <div style={{ marginTop: 12 }}>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                            <Users size={10} style={{ display: "inline", marginRight: 4 }} />Enrolled ({enrolled.length})
                          </div>
                          {enrolled.map(e => (
                            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px", background: "#14161D", borderRadius: 6, marginBottom: 3 }}>
                              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6b7280", flex: 1 }}>{e.studentId}</span>
                              <span className={`m-badge ${e.completed?"sage":"amber"}`} style={{ fontSize: 9 }}>{e.completed?"Done":"In progress"}</span>
                              {e.feedbackSubmitted && <Star size={9} style={{ color: "#f59e0b" }} />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 520, border: "1px solid rgba(255,255,255,0.1)", background: "#14161D" }}>
            <div className="m-card-header">
              <span className="m-card-title">{editId ? "Edit Course" : "New Course"}</span>
              <button className="m-btn ghost sm icon-btn" onClick={() => setShowForm(false)}><X size={16}/></button>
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
                  <button className={`m-tab${form.status==="active"?" active":""}`} onClick={() => setForm(f => ({ ...f, status: "active" }))}>Active</button>
                  <button className={`m-tab${form.status==="draft"?" active":""}`} onClick={() => setForm(f => ({ ...f, status: "draft" }))}>Draft</button>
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

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 380, border: "1px solid rgba(255,255,255,0.1)", background: "#14161D" }}>
            <div className="m-card-header"><span className="m-card-title">Delete Course?</span></div>
            <div className="m-card-body">
              <p>This will permanently remove the course and all data.</p>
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
