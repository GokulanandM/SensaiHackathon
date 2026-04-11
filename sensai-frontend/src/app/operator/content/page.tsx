"use client";

import { useState } from "react";
import Link from "next/link";
import { useCourseStore } from "@/context/CourseContext";
import {
  PenTool, BookOpen, HelpCircle, ClipboardList, Star, MessageSquare,
  ChevronDown, ChevronUp, Eye, BookMarked, ExternalLink, BarChart2,
  CheckCircle2, XCircle, Users,
} from "lucide-react";

export default function OperatorContentPage() {
  const { courses, lessons, quizzes, assessments, feedback, enrollments } = useCourseStore();
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);

  const totalLessons   = lessons.length;
  const totalQuizQs    = quizzes.reduce((s,q) => s + q.questions.length, 0);
  const totalAsmtQs    = assessments.reduce((s,a) => s + a.questions.length, 0);
  const totalFeedback  = feedback.length;
  const avgRating      = totalFeedback ? (feedback.reduce((s,f) => s + f.rating, 0) / totalFeedback).toFixed(1) : "—";

  const getCourseStats = (courseId: string) => ({
    lessons:    lessons.filter(l => l.courseId === courseId),
    quizzes:    quizzes.filter(q => q.courseId === courseId),
    assessments:assessments.filter(a => a.courseId === courseId),
    feedbacks:  feedback.filter(f => f.courseId === courseId),
    enrolled:   enrollments.filter(e => e.courseId === courseId).length,
  });

  return (
    <div className="m-animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div className="m-page-header">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: "#2a1e2a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <PenTool size={18} style={{ color: "#9a6ac4" }} />
          </div>
          <div>
            <h1 style={{ margin: 0 }}>Content Management</h1>
            <p style={{ margin: 0 }}>Full view of all content created across the platform</p>
          </div>
        </div>
        <Link href="/content-creator" style={{ textDecoration: "none" }}>
          <button className="m-btn secondary sm">
            <ExternalLink size={13} /> Open Content Creator
          </button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 12 }}>
        {[
          { label: "Courses",    value: courses.length,   color: "#f59e0b" },
          { label: "Active",     value: courses.filter(c=>c.status==="active").length, color: "#38a68a" },
          { label: "Lessons",    value: totalLessons,     color: "#9a6ac4" },
          { label: "Quiz Qs",    value: totalQuizQs,      color: "#6678c4" },
          { label: "Assessments",value: assessments.length, color: "#c4966a" },
          { label: "Avg Rating", value: `${avgRating}★`,  color: "#f5a623" },
        ].map(s => (
          <div key={s.label} style={{ background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "12px 14px" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 4, textTransform: "uppercase", letterSpacing: "0.07em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Feedback summary */}
      {totalFeedback > 0 && (
        <div className="m-card">
          <div className="m-card-header">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <MessageSquare size={14} style={{ color: "#c4966a" }} />
              <span className="m-card-title">Student Feedback Overview</span>
            </div>
            <span className="m-badge amber">{totalFeedback} responses · avg {avgRating}/5</span>
          </div>
          <div style={{ padding: "8px 16px 14px" }}>
            {/* Rating distribution */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[5,4,3,2,1].map(star => {
                const count = feedback.filter(f => f.rating === star).length;
                const pct   = totalFeedback ? (count / totalFeedback) * 100 : 0;
                return (
                  <div key={star} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ display: "flex", gap: 2, width: 56, flexShrink: 0 }}>
                      {Array.from({length: star}).map((_,i) => <Star key={i} size={10} style={{ color: "#f59e0b", fill: "#f59e0b" }} />)}
                    </div>
                    <div style={{ flex: 1, height: 6, background: "#1c1f2a", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: star >= 4 ? "#38a68a" : star === 3 ? "#f5a623" : "#d63460", borderRadius: 99, transition: "width 300ms" }} />
                    </div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)", width: 28, textAlign: "right" }}>{count}</span>
                  </div>
                );
              })}
            </div>

            {/* Recent comments */}
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>Recent comments</div>
              {feedback.filter(f => f.comment?.trim()).slice(0, 5).map(f => {
                const course = courses.find(c => c.id === f.courseId);
                return (
                  <div key={f.id} style={{ background: "#14161D", borderRadius: 8, padding: "8px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      {Array.from({length: f.rating}).map((_,i) => <Star key={i} size={9} style={{ color: "#f59e0b", fill: "#f59e0b" }} />)}
                      <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: "auto" }}>{course?.title ?? f.courseId}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "#d1d5db", lineHeight: 1.5 }}>"{f.comment}"</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Per-course content breakdown */}
      <div className="m-card">
        <div className="m-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BookOpen size={14} style={{ color: "#9a6ac4" }} />
            <span className="m-card-title">Course Content Breakdown</span>
          </div>
        </div>
        <div style={{ padding: 0 }}>
          {courses.length === 0 ? (
            <div className="m-empty">
              <div className="m-empty-icon"><BookOpen size={24} /></div>
              <div className="m-empty-title">No courses yet</div>
            </div>
          ) : courses.map(course => {
            const stats    = getCourseStats(course.id);
            const expanded = expandedCourse === course.id;
            const rating   = stats.feedbacks.length ? (stats.feedbacks.reduce((s,f)=>s+f.rating,0)/stats.feedbacks.length).toFixed(1) : null;

            return (
              <div key={course.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                {/* Course row */}
                <div
                  style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", cursor: "pointer" }}
                  onClick={() => setExpandedCourse(expanded ? null : course.id)}
                >
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "#2a1e2a", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <BookOpen size={14} style={{ color: "#9a6ac4" }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>{course.title}</div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 1 }}>{course.description.slice(0,60)}…</div>
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <span className={`m-badge ${course.status==="active"?"sage":"muted"}`} style={{ fontSize: 10 }}>
                      {course.status==="active" ? <><Eye size={9}/> Active</> : "Draft"}
                    </span>
                    {stats.enrolled > 0 && <span className="m-badge violet" style={{ fontSize: 10 }}><Users size={9}/> {stats.enrolled}</span>}
                    {stats.lessons.length > 0 && <span className="m-badge muted" style={{ fontSize: 10 }}><BookMarked size={9}/> {stats.lessons.length} lessons</span>}
                    {stats.quizzes.length > 0 && <span className="m-badge muted" style={{ fontSize: 10 }}><HelpCircle size={9}/> {stats.quizzes.reduce((s,q)=>s+q.questions.length,0)} Qs</span>}
                    {stats.assessments.length > 0 && <span className="m-badge muted" style={{ fontSize: 10 }}><ClipboardList size={9}/> {stats.assessments.length} asmt</span>}
                    {rating && <span className="m-badge amber" style={{ fontSize: 10 }}><Star size={9}/> {rating}</span>}
                  </div>

                  <button style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 4 }}>
                    {expanded ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
                  </button>
                </div>

                {/* Expanded detail */}
                {expanded && (
                  <div style={{ padding: "0 18px 16px 62px", display: "flex", flexDirection: "column", gap: 16 }}>
                    {/* Lessons */}
                    {stats.lessons.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Lessons</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {stats.lessons.map(l => (
                            <div key={l.id} style={{ background: "#14161D", borderRadius: 8, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
                              <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#9a6ac4", flexShrink: 0 }} />
                              <span style={{ fontSize: 12, color: "#e5e7eb", flex: 1 }}>{l.title}</span>
                              {l.videoUrl && (
                                <a href={l.videoUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 10, color: "#6678c4", display: "flex", alignItems: "center", gap: 3 }}>
                                  <Eye size={10}/> Video
                                </a>
                              )}
                              <span style={{ fontSize: 10, color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{l.duration}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quizzes */}
                    {stats.quizzes.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Quiz</div>
                        {stats.quizzes.map(q => (
                          <div key={q.id} style={{ background: "#14161D", borderRadius: 8, padding: "8px 12px" }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: "#e5e7eb", marginBottom: 4 }}>{q.title}</div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                              {q.questions.map((qs, qi) => (
                                <div key={qi} style={{ fontSize: 11, color: "#9ca3af", paddingLeft: 10, borderLeft: "2px solid #2a2d3a" }}>
                                  Q{qi+1}: {qs.question.slice(0, 60)}{qs.question.length > 60 ? "…" : ""}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Assessments */}
                    {stats.assessments.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>Assessments</div>
                        {stats.assessments.map(a => (
                          <div key={a.id} style={{ background: "#14161D", borderRadius: 8, padding: "8px 12px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                              <span style={{ fontSize: 12, fontWeight: 600, color: "#e5e7eb" }}>{a.title}</span>
                              <span style={{ fontSize: 10, color: "#6b7280" }}>Pass: {a.passMark}% · {a.questions.length} Qs · {a.timeLimitMins} min</span>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              {a.questions.map((q, qi) => (
                                <div key={qi} style={{ fontSize: 11, color: "#9ca3af", paddingLeft: 10, borderLeft: "2px solid #2a2d3a" }}>
                                  Q{qi+1}: {q.question.slice(0, 60)}{q.question.length > 60 ? "…" : ""}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Feedback */}
                    {stats.feedbacks.length > 0 && (
                      <div>
                        <div style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                          Feedback ({stats.feedbacks.length}) · Avg {(stats.feedbacks.reduce((s,f)=>s+f.rating,0)/stats.feedbacks.length).toFixed(1)}/5
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                          {stats.feedbacks.map(f => (
                            <div key={f.id} style={{ background: "#14161D", borderRadius: 8, padding: "8px 12px" }}>
                              <div style={{ display: "flex", gap: 3, marginBottom: 4 }}>
                                {Array.from({length: 5}).map((_,i) => (
                                  <Star key={i} size={10} style={{ color: i < f.rating ? "#f59e0b" : "#374151", fill: i < f.rating ? "#f59e0b" : "none" }} />
                                ))}
                                <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: 4 }}>
                                  {new Date(f.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                                </span>
                              </div>
                              {f.comment && <div style={{ fontSize: 11, color: "#d1d5db" }}>"{f.comment}"</div>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {stats.lessons.length === 0 && stats.quizzes.length === 0 && stats.assessments.length === 0 && stats.feedbacks.length === 0 && (
                      <div style={{ fontSize: 12, color: "var(--text-muted)", fontStyle: "italic" }}>No content created yet for this course.</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
