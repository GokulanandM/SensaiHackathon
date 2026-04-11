"use client";

import { useMemo } from "react";
import { useCourseStore } from "@/context/CourseContext";
import { BookOpen, MessageSquare, Star, TrendingUp } from "lucide-react";
import Link from "next/link";
import AIIntelligenceHub from "@/components/shared/AIIntelligenceHub";
import FeedbackClassificationPanel from "@/components/shared/FeedbackClassificationPanel";
import { buildCreatorContext } from "@/lib/aiInsights";
import { MODULE_ANALYTICS } from "@/data/mentorData";

export default function ContentCreatorDashboard() {
  const { courses, lessons, quizzes, assessments, feedback, enrollments } = useCourseStore();

  const creatorAIContext = useMemo(() => buildCreatorContext({
    courses, lessons, quizzes, assessments, feedback, enrollments,
    moduleAnalytics: MODULE_ANALYTICS,
  }), [courses, lessons, quizzes, assessments, feedback, enrollments]);

  const activeCourses  = courses.filter(c => c.status === "active");
  const totalLessons   = lessons.length;
  const totalFeedback  = feedback.length;
  const avgRating      = feedback.length
    ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
    : "—";

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Content Studio</h1>
          <p>Build lessons and monitor learning outcomes</p>
        </div>
      </div>

      <div className="m-metric-grid">
        <div className="m-metric-card violet">
          <div className="m-metric-label">Active Courses</div>
          <div className="m-metric-value">{activeCourses.length}</div>
          <span className="m-metric-delta flat">Need lessons</span>
        </div>
        <div className="m-metric-card sage">
          <div className="m-metric-label">Lessons Created</div>
          <div className="m-metric-value">{totalLessons}</div>
          <span className="m-metric-delta up">Across all courses</span>
        </div>
        <div className="m-metric-card amber">
          <div className="m-metric-label">Feedback Received</div>
          <div className="m-metric-value">{totalFeedback}</div>
          <span className="m-metric-delta flat">Student responses</span>
        </div>
        <div className="m-metric-card rose">
          <div className="m-metric-label">Avg Rating</div>
          <div className="m-metric-value">{avgRating}</div>
          <span className="m-metric-delta up">Out of 5.0</span>
        </div>
      </div>

      {/* Course cards overview */}
      <div className="m-card">
        <div className="m-card-header">
          <span className="m-card-title">Courses Overview</span>
          <Link href="/content-creator/courses" className="m-btn secondary sm">View All</Link>
        </div>
        <div style={{ padding: 0 }}>
          {activeCourses.length === 0 && (
            <div className="m-empty">
              <div className="m-empty-icon"><BookOpen size={24} /></div>
              <div className="m-empty-title">No active courses</div>
              <div className="m-empty-desc">The Operator needs to publish courses first before you can add lessons.</div>
            </div>
          )}
          <table className="m-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Enrolled</th>
                <th>Lessons</th>
                <th>Feedback</th>
                <th>Avg Rating</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {activeCourses.map(course => {
                const enrolled    = enrollments.filter(e => e.courseId === course.id).length;
                const courseFb    = feedback.filter(f => f.courseId === course.id);
                const courseRating = courseFb.length
                  ? (courseFb.reduce((s, f) => s + f.rating, 0) / courseFb.length).toFixed(1)
                  : "—";
                const courseLessons = lessons.filter(l => l.courseId === course.id).length;

                return (
                  <tr key={course.id}>
                    <td>
                      <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{course.title}</div>
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                        {course.tags.join(" · ")}
                      </div>
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{enrolled}</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{courseLessons}</td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{courseFb.length}</td>
                    <td>
                      {courseFb.length > 0 ? (
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
                          <Star size={12} style={{ color: "var(--amber-300)", fill: "var(--amber-300)" }} />
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)", color: "var(--text-primary)" }}>{courseRating}</span>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>No ratings</span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        href={`/content-creator/courses/${course.id}`}
                        className="m-btn secondary sm"
                        style={{ textDecoration: "none" }}
                      >
                        <TrendingUp size={12} /> Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Feedback Classification — Rethink Lesson vs 1:1 Mentorship ── */}
      <FeedbackClassificationPanel
        courses={courses}
        feedback={feedback}
        enrollments={enrollments}
      />

      {/* ── AI Content Performance Advisor ───────────────────── */}
      <AIIntelligenceHub
        persona="creator"
        contextData={creatorAIContext}
        variant="dark"
      />

      {/* Recent feedback */}
      {feedback.length > 0 && (
        <div className="m-card" style={{ marginTop: "var(--space-6)" }}>
          <div className="m-card-header">
            <span className="m-card-title">Recent Feedback</span>
            <Link href="/content-creator/feedback" className="m-btn secondary sm">All Feedback</Link>
          </div>
          <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
            {[...feedback].reverse().slice(0, 4).map(fb => (
              <div key={fb.id} style={{
                padding: "var(--space-4)",
                background: "var(--bg-overlay)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
                  <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)" }}>{fb.courseTitle}</span>
                  <div style={{ display: "flex", gap: 2 }}>
                    {[1,2,3,4,5].map(n => (
                      <Star key={n} size={12} style={{ color: n <= fb.rating ? "var(--amber-300)" : "var(--ink-600)", fill: n <= fb.rating ? "var(--amber-300)" : "transparent" }} />
                    ))}
                  </div>
                </div>
                {fb.comment && <p style={{ fontSize: "var(--text-sm)", margin: 0, lineHeight: 1.6 }}>{fb.comment}</p>}
                <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: "var(--space-2)" }}>
                  {new Date(fb.submittedAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
