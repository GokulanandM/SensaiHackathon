"use client";

import { useCourseStore } from "@/context/CourseContext";
import { Star, MessageSquare, TrendingUp } from "lucide-react";

export default function ContentCreatorFeedbackPage() {
  const { feedback, courses } = useCourseStore();

  const byRating = [...feedback].sort((a, b) => b.rating - a.rating);
  const avgOverall = feedback.length
    ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
    : null;

  // Per-course stats
  const courseStats = courses.filter(c => c.status === "active").map(course => {
    const fb = feedback.filter(f => f.courseId === course.id);
    const avg = fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : null;
    return { course, fb, avg };
  });

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Feedback Monitor</h1>
          <p>Student responses after course completion — use these to improve learning outcomes</p>
        </div>
      </div>

      {/* Summary metrics */}
      <div className="m-metric-grid" style={{ marginBottom: "var(--space-8)" }}>
        <div className="m-metric-card amber">
          <div className="m-metric-label">Total Responses</div>
          <div className="m-metric-value">{feedback.length}</div>
          <span className="m-metric-delta flat">All courses</span>
        </div>
        <div className="m-metric-card sage">
          <div className="m-metric-label">Overall Avg Rating</div>
          <div className="m-metric-value">{avgOverall ?? "—"}</div>
          <span className="m-metric-delta up">Out of 5.0</span>
        </div>
        <div className="m-metric-card violet">
          <div className="m-metric-label">5-Star Reviews</div>
          <div className="m-metric-value">{feedback.filter(f => f.rating === 5).length}</div>
          <span className="m-metric-delta up">Excellent</span>
        </div>
        <div className="m-metric-card rose">
          <div className="m-metric-label">Needs Improvement</div>
          <div className="m-metric-value">{feedback.filter(f => f.rating <= 2).length}</div>
          <span className="m-metric-delta down">Rating ≤ 2</span>
        </div>
      </div>

      {/* Per-course summary */}
      {courseStats.some(s => s.fb.length > 0) && (
        <div className="m-card" style={{ marginBottom: "var(--space-6)" }}>
          <div className="m-card-header">
            <span className="m-card-title">Course-wise Summary</span>
          </div>
          <div style={{ padding: 0 }}>
            <table className="m-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Responses</th>
                  <th>Avg Rating</th>
                  <th>Outcome</th>
                </tr>
              </thead>
              <tbody>
                {courseStats.filter(s => s.fb.length > 0).map(({ course, fb, avg }) => {
                  const outcome = parseFloat(avg!) >= 4 ? "Excellent" : parseFloat(avg!) >= 3 ? "Moderate" : "Needs work";
                  const outcomeBadge = parseFloat(avg!) >= 4 ? "sage" : parseFloat(avg!) >= 3 ? "amber" : "rose";
                  return (
                    <tr key={course.id}>
                      <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{course.title}</td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{fb.length}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
                          {[1,2,3,4,5].map(n => (
                            <Star key={n} size={11} style={{ color: n <= Math.round(parseFloat(avg!)) ? "var(--amber-300)" : "var(--ink-600)", fill: n <= Math.round(parseFloat(avg!)) ? "var(--amber-300)" : "transparent" }} />
                          ))}
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", marginLeft: 4 }}>{avg}</span>
                        </div>
                      </td>
                      <td><span className={`m-badge ${outcomeBadge}`}>{outcome}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All feedback */}
      <div className="m-card">
        <div className="m-card-header">
          <span className="m-card-title">All Feedback</span>
          <span className="m-badge muted">{feedback.length} responses</span>
        </div>
        <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
          {feedback.length === 0 && (
            <div className="m-empty" style={{ padding: "var(--space-10) 0" }}>
              <div className="m-empty-icon"><MessageSquare size={22} /></div>
              <div className="m-empty-title">No feedback yet</div>
              <div className="m-empty-desc">Feedback appears here once students complete a course and submit their review.</div>
            </div>
          )}
          {byRating.map(fb => (
            <div key={fb.id} style={{
              padding: "var(--space-4)",
              background: "var(--bg-overlay)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "var(--radius-lg)",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
                  <div className="m-avatar sm violet">S</div>
                  <div>
                    <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)" }}>{fb.courseTitle}</div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                      {new Date(fb.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 2 }}>
                  {[1,2,3,4,5].map(n => (
                    <Star key={n} size={13} style={{ color: n <= fb.rating ? "var(--amber-300)" : "var(--ink-600)", fill: n <= fb.rating ? "var(--amber-300)" : "transparent" }} />
                  ))}
                </div>
              </div>
              {fb.comment ? (
                <p style={{ fontSize: "var(--text-sm)", margin: 0, lineHeight: 1.6, paddingLeft: 40 }}>{fb.comment}</p>
              ) : (
                <p style={{ fontSize: "var(--text-xs)", margin: 0, color: "var(--text-muted)", fontStyle: "italic", paddingLeft: 40 }}>No written feedback</p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Insight */}
      {feedback.length >= 3 && (
        <div className="m-insight-panel m-animate-slide-up" style={{ marginTop: "var(--space-6)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
            <TrendingUp size={16} style={{ color: "var(--violet-400)" }} />
            <h4 style={{ margin: 0 }}>Learning Outcome Summary</h4>
          </div>
          <p>
            Across {feedback.length} responses, the platform scores an average of{" "}
            <strong style={{ color: "var(--sage-300)" }}>{avgOverall}/5</strong>.{" "}
            {parseFloat(avgOverall!) >= 4
              ? "Content quality is high — learners are leaving satisfied. Keep the current depth and pacing."
              : parseFloat(avgOverall!) >= 3
                ? "Learner satisfaction is moderate. Focus on clarifying difficult modules and adding more worked examples."
                : "Significant improvement needed. Review the low-rated courses and consider restructuring the content or pacing."}
          </p>
        </div>
      )}
    </div>
  );
}
