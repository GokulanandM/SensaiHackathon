"use client";

import { useState } from "react";
import { useCourseStore } from "@/context/CourseContext";
import { Plus, BookOpen, Users, Pencil, Trash2, X, Eye, EyeOff } from "lucide-react";

interface CourseForm {
  title: string;
  description: string;
  tags: string;
  status: "draft" | "active";
}

const EMPTY_FORM: CourseForm = { title: "", description: "", tags: "", status: "active" };

export default function OperatorDashboard() {
  const { courses, enrollments, createCourse, updateCourse, removeCourse } = useCourseStore();

  const [showForm, setShowForm]   = useState(false);
  const [editId, setEditId]       = useState<string | null>(null);
  const [form, setForm]           = useState<CourseForm>(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const activeCourses = courses.filter(c => c.status === "active");
  const draftCourses  = courses.filter(c => c.status === "draft");
  const totalEnrolled = enrollments.length;

  const openCreate = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit   = (id: string) => {
    const c = courses.find(x => x.id === id)!;
    setForm({ title: c.title, description: c.description, tags: c.tags.join(", "), status: c.status });
    setEditId(id);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.title.trim()) return;
    const tags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
    if (editId) {
      updateCourse(editId, { title: form.title, description: form.description, tags, status: form.status });
    } else {
      createCourse({ title: form.title, description: form.description, tags, status: form.status });
    }
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleDelete = (id: string) => {
    removeCourse(id);
    setDeleteConfirm(null);
  };

  const toggleStatus = (id: string, current: "draft" | "active") => {
    updateCourse(id, { status: current === "active" ? "draft" : "active" });
  };

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Course Management</h1>
          <p>Create and publish courses for your learners</p>
        </div>
        <div className="m-page-actions">
          <button className="m-btn primary" onClick={openCreate} style={{ background: "var(--amber-400)", borderColor: "var(--amber-400)" }}>
            <Plus size={14} /> New Course
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="m-metric-grid" style={{ marginBottom: "var(--space-8)" }}>
        <div className="m-metric-card sage">
          <div className="m-metric-label">Active Courses</div>
          <div className="m-metric-value">{activeCourses.length}</div>
          <span className="m-metric-delta up">Live for students</span>
        </div>
        <div className="m-metric-card amber">
          <div className="m-metric-label">Draft Courses</div>
          <div className="m-metric-value">{draftCourses.length}</div>
          <span className="m-metric-delta flat">Not published</span>
        </div>
        <div className="m-metric-card violet">
          <div className="m-metric-label">Total Enrollments</div>
          <div className="m-metric-value">{totalEnrolled}</div>
          <span className="m-metric-delta up">Across all courses</span>
        </div>
        <div className="m-metric-card rose">
          <div className="m-metric-label">Total Courses</div>
          <div className="m-metric-value">{courses.length}</div>
          <span className="m-metric-delta flat">All time</span>
        </div>
      </div>

      {/* Course list */}
      <div className="m-card">
        <div className="m-card-header">
          <span className="m-card-title">All Courses</span>
          <span className="m-badge muted">{courses.length} total</span>
        </div>
        <div style={{ padding: 0 }}>
          {courses.length === 0 && (
            <div className="m-empty">
              <div className="m-empty-icon"><BookOpen size={24} /></div>
              <div className="m-empty-title">No courses yet</div>
              <div className="m-empty-desc">Create your first course to get started</div>
              <button className="m-btn primary" style={{ marginTop: "var(--space-4)", background: "var(--amber-400)", borderColor: "var(--amber-400)" }} onClick={openCreate}>
                <Plus size={14} /> Create Course
              </button>
            </div>
          )}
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
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>{course.description.slice(0, 60)}…</div>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {course.tags.map(t => <span key={t} className="m-badge muted">{t}</span>)}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <Users size={13} style={{ color: "var(--text-muted)" }} />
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
                      <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
                        <button className="m-btn ghost sm icon-btn" onClick={() => openEdit(course.id)} title="Edit">
                          <Pencil size={13} />
                        </button>
                        <button
                          className="m-btn ghost sm icon-btn"
                          onClick={() => setDeleteConfirm(course.id)}
                          style={{ color: "var(--rose-400)" }}
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 520, border: "1px solid var(--border-light)" }}>
            <div className="m-card-header">
              <span className="m-card-title">{editId ? "Edit Course" : "Create Course"}</span>
              <button className="m-btn ghost sm icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button>
            </div>
            <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "var(--space-2)" }}>
                  Title *
                </label>
                <input
                  className="m-input"
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="e.g. Advanced Python"
                />
              </div>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "var(--space-2)" }}>
                  Description
                </label>
                <textarea
                  className="m-input"
                  style={{ height: 80, paddingTop: "var(--space-3)", resize: "vertical" }}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="What will learners get from this course?"
                />
              </div>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "var(--space-2)" }}>
                  Tags (comma-separated)
                </label>
                <input
                  className="m-input"
                  value={form.tags}
                  onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                  placeholder="Python, Beginner, Data Structures"
                />
              </div>
              <div>
                <label style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "var(--space-2)" }}>
                  Status
                </label>
                <div className="m-tab-group" style={{ display: "inline-flex" }}>
                  <button className={`m-tab${form.status === "active" ? " active" : ""}`} onClick={() => setForm(f => ({ ...f, status: "active" }))}>Active</button>
                  <button className={`m-tab${form.status === "draft" ? " active" : ""}`} onClick={() => setForm(f => ({ ...f, status: "draft" }))}>Draft</button>
                </div>
              </div>
            </div>
            <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
              <button className="m-btn secondary" onClick={() => setShowForm(false)}>Cancel</button>
              <button
                className="m-btn primary"
                style={{ background: "var(--amber-400)", borderColor: "var(--amber-400)" }}
                onClick={handleSave}
                disabled={!form.title.trim()}
              >
                {editId ? "Save Changes" : "Create Course"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
          <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 380, border: "1px solid var(--border-light)" }}>
            <div className="m-card-header">
              <span className="m-card-title">Delete Course?</span>
            </div>
            <div className="m-card-body">
              <p>This will permanently remove the course and all associated data. This action cannot be undone.</p>
            </div>
            <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
              <button className="m-btn secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button
                className="m-btn primary"
                style={{ background: "var(--rose-400)", borderColor: "var(--rose-400)" }}
                onClick={() => handleDelete(deleteConfirm)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
