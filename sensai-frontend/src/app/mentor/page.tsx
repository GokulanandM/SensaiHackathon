"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMentor } from "@/context/MentorContext";
import { useCourseStore } from "@/context/CourseContext";
import { TrendingUp, TrendingDown, Minus, ChevronRight, BarChart2, BookOpen, Users } from "lucide-react";
import LearnerProfileModal from "@/components/mentor/LearnerProfileModal";
import AIIntelligenceHub from "@/components/shared/AIIntelligenceHub";
import TimeSpentPanel from "@/components/shared/TimeSpentPanel";
import { buildMentorContext } from "@/lib/aiInsights";

function avatarColor(id: string) {
  const colors = ["sage", "violet", "amber", "rose", "ink"];
  return colors[id.charCodeAt(1) % colors.length];
}

export default function MentorDashboard() {
  const { learners, priorityLearners, moduleAnalytics, selectedCohort } = useMentor();
  const { courses, enrollments, feedback } = useCourseStore();
  const router = useRouter();
  const [expandedId, setExpandedId]       = useState<string | null>(null);
  const [profileId, setProfileId]         = useState<string | null>(null);

  const activeCourses    = courses.filter(c => c.status === "active");
  const totalEnrollments = enrollments.length;
  const completedCount   = enrollments.filter(e => e.completed).length;

  const mentorAIContext = useMemo(() => buildMentorContext({
    learners, priorityLearners, moduleAnalytics, courses, enrollments, feedback, selectedCohort,
  }), [learners, priorityLearners, moduleAnalytics, courses, enrollments, feedback, selectedCohort]);

  const atRisk     = learners.filter(l => l.risk_level === "high").length;
  const declining  = learners.filter(l => l.trend_label === "declining").length;
  const improving  = learners.filter(l => l.trend_label === "improving").length;
  const avgScore   = (learners.reduce((s, l) => s + l.avg_score, 0) / learners.length || 0).toFixed(1);

  const trendIcon = (label: string) => {
    if (label === "improving") return <TrendingUp size={12} />;
    if (label === "declining") return <TrendingDown size={12} />;
    return <Minus size={12} />;
  };

  return (
    <>
    <div className="m-animate-fade-in">
      {/* Page header */}
      <div className="m-page-header">
        <div>
          <h1>Mentor Overview</h1>
          <p>{selectedCohort === "All" ? "All cohorts" : selectedCohort} · {learners.length} learners</p>
        </div>
      </div>

      {/* Metric cards */}
      <div className="m-metric-grid">
        <div className="m-metric-card sage m-animate-slide-up m-stagger-1">
          <div className="m-metric-label">Total Learners</div>
          <div className="m-metric-value">{learners.length}</div>
          <span className="m-metric-delta flat">Active cohort</span>
        </div>
        <div className="m-metric-card rose m-animate-slide-up m-stagger-2">
          <div className="m-metric-label">At Risk</div>
          <div className="m-metric-value">{atRisk}</div>
          <span className="m-metric-delta down">
            <TrendingDown size={10} /> High priority
          </span>
        </div>
        <div className="m-metric-card amber m-animate-slide-up m-stagger-3">
          <div className="m-metric-label">Avg Score</div>
          <div className="m-metric-value">{avgScore}</div>
          <span className="m-metric-delta flat">Cohort average</span>
        </div>
        <div className="m-metric-card violet m-animate-slide-up m-stagger-4">
          <div className="m-metric-label">Improving</div>
          <div className="m-metric-value">{improving}</div>
          <span className="m-metric-delta up">
            <TrendingUp size={10} /> Positive trend
          </span>
        </div>
      </div>


      {/* Two column: priority queue + module analytics */}
      <div className="m-two-col" style={{ marginBottom: "var(--space-8)" }}>
        {/* Priority Queue */}
        <div className="m-card">
          <div className="m-card-header">
            <span className="m-card-title">Priority Queue</span>
            <span className="m-badge rose">{priorityLearners.length} urgent</span>
          </div>
          <div className="m-card-body">
            <div className="m-priority-queue">
              {priorityLearners.map((l, i) => (
                <div key={l.learner_id}>
                  <div
                    className={`m-queue-item ${l.severity}`}
                    onClick={() => setExpandedId(expandedId === l.learner_id ? null : l.learner_id)}
                  >
                    <span className="m-queue-pos">#{i + 1}</span>
                    <div className={`m-avatar sm ${avatarColor(l.learner_id)}`}>
                      {l.name.split(" ")[1]?.charAt(0) ?? "L"}
                    </div>
                    <div className="m-queue-info">
                      <div className="m-queue-name">{l.name}</div>
                      <div className="m-queue-meta">{l.cohort} · Score {l.avg_score.toFixed(1)} · P{l.priority_score}</div>
                    </div>
                    <span className={`m-trend ${l.trend_label}`}>
                      {trendIcon(l.trend_label)} {l.trend_label}
                    </span>
                    <ChevronRight size={14} style={{ color: "var(--text-muted)", transform: expandedId === l.learner_id ? "rotate(90deg)" : "none", transition: "transform 220ms" }} />
                  </div>

                  {expandedId === l.learner_id && (
                    <div className="m-insight-panel m-animate-slide-up">
                      <h4>Recommended Action</h4>
                      <p style={{ color: "var(--sage-300)", marginBottom: "var(--space-2)", fontWeight: 500, fontSize: "var(--text-xs)" }}>
                        {l.recommended_action}
                      </p>
                      <p>{l.insight_summary}</p>
                      <div style={{ marginTop: "var(--space-3)", display: "flex", gap: "var(--space-2)" }}>
                        <button
                          className="m-btn primary sm"
                          onClick={() => router.push(`/mentor/sessions/1on1?id=${l.learner_id}`)}
                        >
                          Schedule 1:1
                        </button>
                        <button
                          className="m-btn secondary sm"
                          onClick={() => setProfileId(l.learner_id)}
                        >
                          View profile
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Module Performance */}
        <div className="m-card">
          <div className="m-card-header">
            <span className="m-card-title">Module Health</span>
            <span className="m-badge muted">{moduleAnalytics.length} modules</span>
          </div>
          <div className="m-card-body" style={{ padding: 0 }}>
            <table className="m-table">
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Cohort</th>
                  <th>Avg Score</th>
                  <th>Fail %</th>
                  <th>Dropout</th>
                </tr>
              </thead>
              <tbody>
                {moduleAnalytics.map((m) => (
                  <tr key={`${m.cohort}-${m.module_id}`}>
                    <td style={{ color: "var(--text-primary)", fontWeight: 500 }}>{m.module_name}</td>
                    <td>
                      <span className="m-badge muted">{m.cohort}</span>
                    </td>
                    <td>
                      <div className="m-score-bar-wrap">
                        <div className="m-score-bar">
                          <div
                            className={`m-score-bar-fill${m.avg_score < 60 ? " rose" : m.avg_score < 70 ? " amber" : ""}`}
                            style={{ width: `${m.avg_score}%` }}
                          />
                        </div>
                        <span className="m-score-value">{m.avg_score}</span>
                      </div>
                    </td>
                    <td>
                      {m.fail_rate_pct > 0
                        ? <span className="m-badge rose">{m.fail_rate_pct}%</span>
                        : <span className="m-badge sage">0%</span>}
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: m.dropout_rate_pct > 15 ? "var(--rose-400)" : "var(--text-muted)" }}>
                      {m.dropout_rate_pct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Declining learners quick view */}
      <div className="m-card m-animate-slide-up">
        <div className="m-card-header">
          <span className="m-card-title">Declining Learners</span>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <BarChart2 size={15} style={{ color: "var(--text-muted)" }} />
            <span className="m-badge amber">{declining} learners</span>
          </div>
        </div>
        <div className="m-card-body" style={{ padding: 0 }}>
          <table className="m-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Learner</th>
                <th>Cohort</th>
                <th>Score</th>
                <th>Retries</th>
                <th>Trend</th>
                <th>Risk</th>
              </tr>
            </thead>
            <tbody>
              {learners
                .filter(l => l.trend_label === "declining")
                .sort((a, b) => a.avg_score - b.avg_score)
                .slice(0, 10)
                .map((l, i) => (
                  <tr key={l.learner_id}>
                    <td><span className={`m-rank-cell${i < 3 ? " top" : ""}`}>{i + 1}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                        <div className={`m-avatar sm ${avatarColor(l.learner_id)}`}>
                          {l.name.split(" ")[1]?.charAt(0) ?? "L"}
                        </div>
                        <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{l.name}</span>
                      </div>
                    </td>
                    <td><span className="m-badge muted">{l.cohort}</span></td>
                    <td>
                      <div className="m-score-bar-wrap">
                        <div className="m-score-bar">
                          <div className={`m-score-bar-fill${l.avg_score < 65 ? " rose" : " amber"}`} style={{ width: `${l.avg_score}%` }} />
                        </div>
                        <span className="m-score-value">{l.avg_score.toFixed(1)}</span>
                      </div>
                    </td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)" }}>{l.total_retries}</td>
                    <td><span className="m-trend declining"><TrendingDown size={10} /> declining</span></td>
                    <td>
                      <span className={`m-badge ${l.risk_level === "high" ? "rose" : l.risk_level === "medium" ? "amber" : "muted"}`}>
                        {l.risk_level}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Course Enrollment Activity (live from student actions) ── */}
      <div className="m-card m-animate-slide-up" style={{ marginTop: "var(--space-6)" }}>
        <div className="m-card-header">
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <BookOpen size={16} style={{ color: "var(--accent-primary)" }} />
            <span className="m-card-title">Course Enrollments</span>
          </div>
          <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
            <span className="m-badge sage">{totalEnrollments} total</span>
            {completedCount > 0 && <span className="m-badge violet">{completedCount} completed</span>}
          </div>
        </div>

        {activeCourses.length === 0 || totalEnrollments === 0 ? (
          <div className="m-empty" style={{ padding: "var(--space-8) 0" }}>
            <div className="m-empty-icon"><Users size={20} /></div>
            <div className="m-empty-title">No enrollments yet</div>
            <div className="m-empty-desc">Student enrollments will appear here in real-time as they join courses.</div>
          </div>
        ) : (
          <div style={{ padding: 0 }}>
            <table className="m-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Tags</th>
                  <th>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
                      <Users size={11} /> Enrolled
                    </div>
                  </th>
                  <th>Completed</th>
                  <th>Completion Rate</th>
                  <th>Feedback Pending</th>
                </tr>
              </thead>
              <tbody>
                {activeCourses.map(course => {
                  const courseEnrollments = enrollments.filter(e => e.courseId === course.id);
                  const completed         = courseEnrollments.filter(e => e.completed).length;
                  const feedbackPending   = courseEnrollments.filter(e => e.completed && !e.feedbackSubmitted).length;
                  const completionRate    = courseEnrollments.length
                    ? Math.round((completed / courseEnrollments.length) * 100)
                    : 0;

                  return (
                    <tr key={course.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{course.title}</div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {course.tags.map(t => <span key={t} className="m-badge muted">{t}</span>)}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)", color: courseEnrollments.length > 0 ? "var(--sage-300)" : "var(--text-muted)", fontWeight: courseEnrollments.length > 0 ? 600 : 400 }}>
                            {courseEnrollments.length}
                          </span>
                          {courseEnrollments.length > 0 && (
                            <span className="m-badge sage" style={{ fontSize: 10 }}>+{courseEnrollments.length}</span>
                          )}
                        </div>
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)" }}>{completed}</td>
                      <td>
                        {courseEnrollments.length > 0 ? (
                          <div className="m-score-bar-wrap">
                            <div className="m-score-bar">
                              <div
                                className={`m-score-bar-fill${completionRate < 30 ? " rose" : completionRate < 70 ? " amber" : ""}`}
                                style={{ width: `${completionRate}%` }}
                              />
                            </div>
                            <span className="m-score-value" style={{ minWidth: 36 }}>{completionRate}%</span>
                          </div>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>—</span>
                        )}
                      </td>
                      <td>
                        {feedbackPending > 0
                          ? <span className="m-badge amber">{feedbackPending} pending</span>
                          : <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* Time & Engagement Analytics */}
      <div style={{ marginTop: "var(--space-6)" }}>
        <TimeSpentPanel
          learners={learners}
          mode="mentor"
          cohortFilter={selectedCohort}
        />
      </div>

      {/* AI Intelligence Panel */}
      <AIIntelligenceHub
        persona="mentor"
        contextData={mentorAIContext}
        variant="dark"
        cacheKey={selectedCohort}
      />
    </div>

    {/* Learner Profile Modal */}
    {profileId && (
      <LearnerProfileModal
        learnerId={profileId}
        onClose={() => setProfileId(null)}
      />
    )}
    </>
  );
}
