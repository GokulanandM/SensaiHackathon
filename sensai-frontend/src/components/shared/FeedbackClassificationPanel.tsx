"use client";

/**
 * FeedbackClassificationPanel
 * Shows per-course student feedback analysis with clear classification:
 *   🔴 Rethink Lesson   — content is the problem, creator must act
 *   🔵 1:1 Mentorship   — individual learner stuck, mentor should intervene
 *   🟢 Healthy          — no action needed
 */

import { useMemo, useState } from "react";
import {
  Star, PenLine, UserRound, CheckCircle2, MessageSquare,
  ChevronDown, ChevronUp, TrendingUp, AlertTriangle, Info,
} from "lucide-react";
import type { CourseFeedback, Course, Enrollment } from "@/lib/courseStore";
import { classifyFeedbackIntervention } from "@/lib/aiInsights";

type FilterType = "all" | "lesson_rethink" | "mentor_intervention" | "healthy";

// ── Star display ──────────────────────────────────────────────────
function StarRow({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={11}
          style={{
            color:       i < Math.round(rating) ? "#f5a623" : "rgba(255,255,255,0.15)",
            fill:        i < Math.round(rating) ? "#f5a623" : "transparent",
            flexShrink: 0,
          }}
        />
      ))}
    </div>
  );
}

// ── Rating distribution mini-bar ──────────────────────────────────
function RatingBar({ feedback }: { feedback: CourseFeedback[] }) {
  const total = feedback.length;
  if (!total) return <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>No ratings yet</span>;

  const dist = [5, 4, 3, 2, 1].map(n => ({
    star:  n,
    count: feedback.filter(f => f.rating === n).length,
    pct:   Math.round((feedback.filter(f => f.rating === n).length / total) * 100),
  }));
  const colors = { 5: "#38a68a", 4: "#6678c4", 3: "#f5a623", 2: "#d63460", 1: "#b91c1c" } as Record<number, string>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {dist.map(d => (
        <div key={d.star} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", width: 8, textAlign: "right" }}>{d.star}</span>
          <Star size={8} style={{ color: colors[d.star], fill: colors[d.star], flexShrink: 0 }} />
          <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.07)", borderRadius: 99, overflow: "hidden" }}>
            <div style={{ width: `${d.pct}%`, height: "100%", background: colors[d.star], borderRadius: 99, transition: "width 500ms ease" }} />
          </div>
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.35)", width: 22, textAlign: "right", fontFamily: "var(--font-mono)" }}>{d.count}</span>
        </div>
      ))}
    </div>
  );
}

// ── Intervention badge ────────────────────────────────────────────
function InterventionBadge({ type, size = "md" }: {
  type: "lesson_rethink" | "mentor_intervention" | "healthy";
  size?: "sm" | "md";
}) {
  const cfg = {
    lesson_rethink:      { label: "Rethink Lesson",  Icon: PenLine,     bg: "rgba(239,68,68,0.15)",   border: "rgba(248,113,113,0.3)", text: "#f87171"  },
    mentor_intervention: { label: "1:1 Mentorship",  Icon: UserRound,   bg: "rgba(59,130,246,0.15)",  border: "rgba(96,165,250,0.3)",  text: "#60a5fa"  },
    healthy:             { label: "Healthy",         Icon: CheckCircle2, bg: "rgba(56,166,138,0.15)", border: "rgba(56,166,138,0.3)",  text: "#38a68a"  },
  }[type];
  const px = size === "sm" ? "1px 7px" : "3px 10px";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: size === "sm" ? 9 : 11, fontWeight: 700, letterSpacing: "0.06em",
      background: cfg.bg, color: cfg.text,
      border: `1px solid ${cfg.border}`,
      padding: px, borderRadius: 20,
    }}>
      <cfg.Icon size={size === "sm" ? 9 : 11} /> {cfg.label}
    </span>
  );
}

// ── Per-course card ───────────────────────────────────────────────
function CourseCard({
  course, feedback, enrollment,
}: {
  course: Course;
  feedback: CourseFeedback[];
  enrollment: Enrollment[];
}) {
  const [open, setOpen] = useState(false);

  const completed      = enrollment.filter(e => e.completed).length;
  const completionRate = enrollment.length ? Math.round((completed / enrollment.length) * 100) : 0;
  const avgRating      = feedback.length ? feedback.reduce((s, f) => s + f.rating, 0) / feedback.length : null;

  const classification = useMemo(() => classifyFeedbackIntervention({
    courseFeedback: feedback,
    completionRate,
    enrolledCount:  enrollment.length,
  }), [feedback, completionRate, enrollment.length]);

  const borderColor = classification.interventionType === "lesson_rethink"
    ? "rgba(248,113,113,0.25)"
    : classification.interventionType === "mentor_intervention"
      ? "rgba(96,165,250,0.25)"
      : "rgba(56,166,138,0.15)";

  return (
    <div style={{
      background:   "#1C1F2A",
      border:       `1px solid ${borderColor}`,
      borderRadius: 14, overflow: "hidden",
      transition:   "border-color 200ms",
    }}>
      {/* Card header */}
      <div
        onClick={() => setOpen(v => !v)}
        style={{
          padding: "14px 16px", cursor: "pointer",
          display: "flex", alignItems: "flex-start", gap: 12,
        }}
      >
        {/* Colour strip */}
        <div style={{
          width: 4, alignSelf: "stretch", borderRadius: 4, flexShrink: 0,
          background: classification.interventionType === "lesson_rethink"
            ? "#f87171"
            : classification.interventionType === "mentor_intervention"
              ? "#60a5fa"
              : "#38a68a",
        }} />

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Title + badges */}
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb", marginBottom: 4 }}>
                {course.title}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                <InterventionBadge type={classification.interventionType} size="sm" />
                <span style={{ fontSize: 9, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  {classification.confidence} confidence
                </span>
              </div>
            </div>

            {/* Star + count */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3, flexShrink: 0 }}>
              {avgRating !== null
                ? <><StarRow rating={avgRating} /><span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", fontFamily: "var(--font-mono)" }}>{avgRating.toFixed(1)} · {feedback.length} responses</span></>
                : <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>No ratings yet</span>}
            </div>
          </div>

          {/* Reason */}
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", margin: "8px 0 0", lineHeight: 1.6 }}>
            {classification.reason}
          </p>

          {/* Quick stats */}
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            {[
              { label: "Enrolled",    value: String(enrollment.length) },
              { label: "Completed",   value: `${completionRate}%`      },
              { label: "Feedback",    value: String(feedback.length)   },
            ].map(s => (
              <div key={s.label}>
                <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb", fontFamily: "var(--font-mono)" }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ flexShrink: 0, color: "rgba(255,255,255,0.25)", paddingTop: 2 }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {/* Expanded detail */}
      {open && (
        <div style={{ padding: "0 16px 16px 36px", display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Action box */}
          <div style={{
            background: classification.interventionType === "lesson_rethink"
              ? "rgba(239,68,68,0.07)" : classification.interventionType === "mentor_intervention"
                ? "rgba(59,130,246,0.07)" : "rgba(56,166,138,0.07)",
            border: `1px solid ${borderColor}`,
            borderRadius: 10, padding: "10px 14px",
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6,
              color: classification.interventionType === "lesson_rethink" ? "#f87171"
                : classification.interventionType === "mentor_intervention" ? "#60a5fa" : "#38a68a",
              display: "flex", alignItems: "center", gap: 5,
            }}>
              {classification.interventionType === "lesson_rethink"
                ? <><PenLine size={10} /> Recommended Action for Creator</>
                : classification.interventionType === "mentor_intervention"
                  ? <><UserRound size={10} /> Recommended Action for Mentor</>
                  : <><CheckCircle2 size={10} /> Status</>}
            </div>
            <p style={{ fontSize: 12, margin: 0, color: "#e5e7eb", lineHeight: 1.6, fontWeight: 500 }}>
              {classification.interventionType === "lesson_rethink"
                ? "Review lesson structure and explanation quality. Consider adding alternate explanations, more examples, or prerequisite modules. Check common error tags from module analytics."
                : classification.interventionType === "mentor_intervention"
                  ? "Flag affected learners for 1:1 mentorship sessions. The content is not the issue — individual learners need guided support to progress. Do not revise the lesson."
                  : "No action needed. Continue monitoring feedback as more students complete the course."}
            </p>
          </div>

          {/* Rating distribution */}
          {feedback.length > 0 && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
                  Rating Distribution
                </div>
                <RatingBar feedback={feedback} />
              </div>

              {/* Comments */}
              <div>
                {classification.signals.negativeComments.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#f87171", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
                      Negative Feedback
                    </div>
                    {classification.signals.negativeComments.map((c, i) => (
                      <div key={i} style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", lineHeight: 1.5, marginBottom: 4, paddingLeft: 8, borderLeft: "2px solid rgba(248,113,113,0.4)" }}>
                        "{c}"
                      </div>
                    ))}
                  </div>
                )}
                {classification.signals.positiveComments.length > 0 && (
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#38a68a", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
                      Positive Feedback
                    </div>
                    {classification.signals.positiveComments.map((c, i) => (
                      <div key={i} style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", lineHeight: 1.5, marginBottom: 4, paddingLeft: 8, borderLeft: "2px solid rgba(56,166,138,0.4)" }}>
                        "{c}"
                      </div>
                    ))}
                  </div>
                )}
                {!classification.signals.negativeComments.length && !classification.signals.positiveComments.length && (
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>No written comments yet.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────

interface Props {
  courses:     Course[];
  feedback:    CourseFeedback[];
  enrollments: Enrollment[];
}

export default function FeedbackClassificationPanel({ courses, feedback, enrollments }: Props) {
  const [filter, setFilter] = useState<FilterType>("all");

  const coursesWithData = useMemo(() => courses.map(c => {
    const fb  = feedback.filter(f => f.courseId === c.id);
    const enr = enrollments.filter(e => e.courseId === c.id);
    const completed      = enr.filter(e => e.completed).length;
    const completionRate = enr.length ? Math.round((completed / enr.length) * 100) : 0;
    const cls = classifyFeedbackIntervention({ courseFeedback: fb, completionRate, enrolledCount: enr.length });
    return { course: c, feedback: fb, enrollment: enr, classification: cls };
  }), [courses, feedback, enrollments]);

  const filtered = filter === "all"
    ? coursesWithData
    : coursesWithData.filter(c => c.classification.interventionType === filter);

  const counts = {
    lesson_rethink:      coursesWithData.filter(c => c.classification.interventionType === "lesson_rethink").length,
    mentor_intervention: coursesWithData.filter(c => c.classification.interventionType === "mentor_intervention").length,
    healthy:             coursesWithData.filter(c => c.classification.interventionType === "healthy").length,
  };

  if (courses.length === 0) return null;

  return (
    <div style={{
      background:   "#1C1F2A",
      border:       "1px solid rgba(255,255,255,0.07)",
      borderRadius: 16, overflow: "hidden", marginTop: 24,
    }}>
      {/* Header */}
      <div style={{
        padding:      "14px 20px",
        background:   "linear-gradient(135deg,#14161D,#1a1e2a)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        display:      "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: "linear-gradient(135deg,#7c3aed,#db2777)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
        }}>
          <MessageSquare size={18} style={{ color: "#fff" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#f1f5f9" }}>
            Feedback Intelligence — Lesson Rethink vs 1:1 Mentorship
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 1 }}>
            AI-classified student feedback to guide content decisions vs mentor escalations
          </div>
        </div>
      </div>

      {/* Summary strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: "rgba(255,255,255,0.05)" }}>
        {[
          { key: "lesson_rethink"     as FilterType, icon: PenLine,      label: "Rethink Lesson",  count: counts.lesson_rethink,      color: "#f87171", bg: "rgba(239,68,68,0.08)"   },
          { key: "mentor_intervention"as FilterType, icon: UserRound,    label: "1:1 Mentorship",  count: counts.mentor_intervention, color: "#60a5fa", bg: "rgba(59,130,246,0.08)"  },
          { key: "healthy"            as FilterType, icon: CheckCircle2, label: "Healthy Courses", count: counts.healthy,             color: "#38a68a", bg: "rgba(56,166,138,0.08)"  },
        ].map(({ key, icon: Icon, label, count, color, bg }) => (
          <button
            key={key}
            onClick={() => setFilter(f => f === key ? "all" : key)}
            style={{
              padding: "14px 16px", background: filter === key ? bg : "#1C1F2A",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              borderBottom: filter === key ? `2px solid ${color}` : "2px solid transparent",
              transition: "all 180ms",
              display: "flex", alignItems: "center", gap: 10,
            }}
          >
            <Icon size={16} style={{ color }} />
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 20, fontWeight: 800, color, fontFamily: "var(--font-mono)", lineHeight: 1 }}>{count}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.06em", marginTop: 2 }}>{label}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Legend */}
      <div style={{
        padding: "10px 20px",
        background: "rgba(255,255,255,0.02)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        display: "flex", alignItems: "center", gap: 6,
      }}>
        <Info size={12} style={{ color: "rgba(255,255,255,0.3)", flexShrink: 0 }} />
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>
          <strong style={{ color: "#f87171" }}>Rethink Lesson</strong> = ≥30% low ratings or avg &lt;2.5 → content needs revision &nbsp;·&nbsp;
          <strong style={{ color: "#60a5fa" }}>1:1 Mentorship</strong> = low completion but OK ratings, or isolated low ratings → individual support needed
        </span>
      </div>

      {/* Course cards */}
      <div style={{ padding: "16px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: "24px 0", textAlign: "center" }}>
            <TrendingUp size={24} style={{ color: "#38a68a", marginBottom: 8 }} />
            <div style={{ fontSize: 13, fontWeight: 600, color: "#e5e7eb", marginBottom: 4 }}>
              {filter === "healthy" ? "No healthy courses yet" : `No courses flagged for ${filter.replace("_", " ")} yet`}
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>
              Collect feedback from students to unlock classification
            </div>
          </div>
        ) : (
          filtered.map(({ course, feedback: fb, enrollment: enr }) => (
            <CourseCard
              key={course.id}
              course={course}
              feedback={fb}
              enrollment={enr}
            />
          ))
        )}
        {courses.length === 0 && (
          <div style={{ padding: "24px 0", textAlign: "center" }}>
            <AlertTriangle size={20} style={{ color: "#f5a623", marginBottom: 8 }} />
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>No courses available yet.</div>
          </div>
        )}
      </div>
    </div>
  );
}
