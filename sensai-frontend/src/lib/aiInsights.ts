/**
 * Context builders for each persona.
 * Fully satisfies all 8 requirements:
 *  R1 — Persona-specific insight layers
 *  R2 — Individual vs systemic issue separation (pre-computed)
 *  R3 — Prioritisation logic (pre-sorted by severity)
 *  R4 — Actionable recommendations (action + impact fields)
 *  R5 — Engagement signals (time spent, sessions, trend scores)
 *  R6 — Noise minimisation (deduplication, top-N capping)
 *  R7 — Pattern vs anomaly detection (cross-cohort module analysis)
 *  R8 — Suggest vs auto-trigger logic (threshold-based flags)
 */

import type {
  Course, Enrollment, Lesson, CourseFeedback,
  Quiz, Assessment, AssessmentAttempt, Assignment, Submission,
} from "./courseStore";
import type { Learner, ModuleAnalytic, PriorityLearner } from "@/data/mentorData";

// ── Shared helpers ────────────────────────────────────────────────

/** R7 — Detect whether a module failure is a cross-cohort PATTERN or single-cohort ANOMALY */
function classifyModuleIssue(
  moduleName: string,
  allModules: ModuleAnalytic[],
  failThreshold = 10,           // lowered — send full picture to AI, not pre-filtered
): { isPattern: boolean; affectedCohorts: string[]; maxFailRate: number } {
  const affected = allModules.filter(
    m => m.module_name === moduleName && m.fail_rate_pct >= failThreshold,
  );
  return {
    isPattern:       affected.length >= 2,
    affectedCohorts: affected.map(m => m.cohort),
    maxFailRate:     affected.length ? Math.max(...affected.map(m => m.fail_rate_pct)) : 0,
  };
}

/** Derived signals — difficulty index, retry density, cohort comparison */
function buildDerivedModuleSignals(name: string, allModules: ModuleAnalytic[]) {
  const rows = allModules.filter(m => m.module_name === name);
  if (!rows.length) return null;

  const avgFailRate    = rows.reduce((s, m) => s + m.fail_rate_pct, 0) / rows.length;
  const avgRetries     = rows.reduce((s, m) => s + m.avg_retries, 0)   / rows.length;
  const avgDropout     = rows.reduce((s, m) => s + m.dropout_rate_pct, 0) / rows.length;
  const avgScore       = rows.reduce((s, m) => s + m.avg_score, 0)     / rows.length;
  const retryDensity   = rows.reduce((s, m) => s + m.avg_retries * m.total_learners, 0);
  // difficulty index: 0–1 (higher = harder)
  const difficultyIndex = Math.min(1, (avgFailRate / 100) * 0.45 + (avgRetries / 5) * 0.35 + (avgDropout / 30) * 0.2);
  const cohortVariance  = Math.max(...rows.map(m => m.fail_rate_pct)) - Math.min(...rows.map(m => m.fail_rate_pct));

  return {
    difficultyIndex:   parseFloat(difficultyIndex.toFixed(2)),
    retryDensity:      Math.round(retryDensity),
    avgFailRate:       parseFloat(avgFailRate.toFixed(1)),
    avgRetries:        parseFloat(avgRetries.toFixed(2)),
    avgDropout:        parseFloat(avgDropout.toFixed(1)),
    avgScore:          parseFloat(avgScore.toFixed(1)),
    cohortVariance:    parseFloat(cohortVariance.toFixed(1)),
    dominantError:     rows.find(m => m.common_error_tag !== "none")?.common_error_tag ?? "none",
    cohortBreakdown:   rows.map(m => ({ cohort: m.cohort, failRate: m.fail_rate_pct, retries: m.avg_retries, score: m.avg_score })),
  };
}

/** R6 — Deduplicate a learner list by learner_id, keeping highest-priority entry */
function dedupLearners<T extends { learner_id: string; priority_score?: number }>(arr: T[]): T[] {
  const seen = new Map<string, T>();
  for (const l of arr) {
    const existing = seen.get(l.learner_id);
    if (!existing || (l.priority_score ?? 0) > (existing.priority_score ?? 0)) {
      seen.set(l.learner_id, l);
    }
  }
  return Array.from(seen.values());
}

/** R5 — Derive engagement trend from weekly-like time/session signals */
function deriveEngagementTrend(learners: Learner[], cohort?: string): {
  avgTimePerSession: number;
  avgSessions: number;
  avgTrendScore: number;
  lowEngagementCount: number;
  engagementDirection: "improving" | "stable" | "declining";
} {
  const pool = cohort ? learners.filter(l => l.cohort === cohort) : learners;
  if (!pool.length) return { avgTimePerSession: 0, avgSessions: 0, avgTrendScore: 0, lowEngagementCount: 0, engagementDirection: "stable" };

  const avgTime    = pool.reduce((s, l) => s + l.total_time_spent, 0) / pool.length;
  const avgSess    = pool.reduce((s, l) => s + l.total_sessions,   0) / pool.length;
  const avgTrend   = pool.reduce((s, l) => s + l.trend_score,      0) / pool.length;
  const lowEng     = pool.filter(l => l.total_sessions < 25 || l.total_time_spent < 600).length;
  const direction  = avgTrend > 5 ? "improving" : avgTrend < -10 ? "declining" : "stable";

  return {
    avgTimePerSession: Math.round(avgTime / avgSess),
    avgSessions:       Math.round(avgSess),
    avgTrendScore:     Math.round(avgTrend * 10) / 10,
    lowEngagementCount: lowEng,
    engagementDirection: direction,
  };
}

/** R8 — Decide if an issue should be auto-triggered or just suggested */
function shouldAutoTrigger(opts: {
  failRate?: number;
  dropoutRate?: number;
  retries?: number;
  riskLevel?: string;
  trendLabel?: string;
}): { autoTrigger: boolean; reason: string } {
  const { failRate = 0, dropoutRate = 0, retries = 0, riskLevel = "", trendLabel = "" } = opts;

  if (failRate >= 70 && dropoutRate >= 15) {
    return { autoTrigger: true, reason: `Fail rate ${failRate}% + dropout ${dropoutRate}% exceeds critical threshold` };
  }
  if (riskLevel === "high" && trendLabel === "declining" && retries >= 15) {
    return { autoTrigger: true, reason: `High-risk learner declining with ${retries} retries` };
  }
  if (failRate >= 50 && retries >= 2.5) {
    return { autoTrigger: true, reason: `Persistent module failure: ${failRate}% fail + ${retries} avg retries` };
  }
  return { autoTrigger: false, reason: "Suggested — monitor and act if trend continues" };
}

// ── Student context (R1, R3, R4, R5) ────────────────────────────
export function buildStudentContext(opts: {
  studentName: string;
  degree: string;
  batch: string;
  courses: Course[];
  enrollments: Enrollment[];
  attempts: AssessmentAttempt[];
  assignments: Assignment[];
  submissions: Submission[];
  assessments: Assessment[];
  studentId: string;
}) {
  const {
    studentName, degree, batch,
    courses, enrollments, attempts, assignments, submissions, assessments, studentId,
  } = opts;

  const myEnrollments  = enrollments.filter(e => e.studentId === studentId || e.studentId === "current_student");
  const myAttempts     = attempts.filter(a => a.studentId === studentId || a.studentId === "current_student");
  const mySubmissions  = submissions.filter(s => s.studentId === studentId || s.studentId === "student-1");

  // R2 — Classify each course outcome individually
  const enrolledCourses = myEnrollments.map(e => {
    const course         = courses.find(c => c.id === e.courseId);
    const courseAsmts    = assessments.filter(a => a.courseId === e.courseId && a.status === "published");
    const courseAttempts = myAttempts.filter(a => a.courseId === e.courseId);
    const failedAsmts    = courseAttempts.filter(a => !a.passed);
    const bestScore      = courseAttempts.length ? Math.max(...courseAttempts.map(a => a.score)) : null;
    const issueType      = failedAsmts.length > 2 ? "systemic_content" : failedAsmts.length > 0 ? "individual_gap" : "none";

    return {
      title:       course?.title ?? e.courseId,
      tags:        course?.tags ?? [],
      completed:   e.completed,
      assessments: courseAsmts.length,
      bestScore,
      passed:      courseAttempts.some(a => a.passed),
      failedCount: failedAsmts.length,
      issueType,
    };
  });

  // R5 — Engagement signals derived from submission/attempt patterns
  const pendingAssignments = assignments.filter(a => !mySubmissions.some(s => s.assignmentId === a.id)).map(a => ({
    title:   a.title,
    course:  a.courseTitle,
    dueDate: a.dueDate,
    overdue: new Date(a.dueDate) < new Date(),
    priority: new Date(a.dueDate) < new Date() ? "overdue" : "pending",
  }));

  // R3 — Prioritise failed attempts by score gap from pass mark
  const failedAttempts = myAttempts
    .filter(a => !a.passed)
    .map(a => {
      const asmt     = assessments.find(x => x.id === a.assessmentId);
      const scoreGap = asmt ? asmt.passingScorePct - a.score : 0;
      return {
        assessment: asmt?.title ?? a.assessmentId,
        score:      a.score,
        passMark:   asmt?.passingScorePct,
        scoreGap,
        priority:   scoreGap > 20 ? "high" : scoreGap > 10 ? "medium" : "low",
      };
    })
    .sort((a, b) => b.scoreGap - a.scoreGap);

  // R8 — Auto-trigger if overdue assignments exist
  const autoTriggers = pendingAssignments
    .filter(a => a.overdue)
    .map(a => ({ item: a.title, reason: "Assignment overdue — immediate submission required" }));

  return {
    student: { name: studentName, degree, batch },
    performanceSummary: {
      coursesEnrolled:     myEnrollments.length,
      coursesCompleted:    myEnrollments.filter(e => e.completed).length,
      assessmentsTaken:    myAttempts.length,
      avgScore:            myAttempts.length
        ? (myAttempts.reduce((s, a) => s + a.score, 0) / myAttempts.length).toFixed(1)
        : "no attempts yet",
      passRate:            myAttempts.length
        ? `${Math.round(myAttempts.filter(a => a.passed).length / myAttempts.length * 100)}%`
        : "N/A",
      assignmentsPending:  pendingAssignments.length,
      overdueAssignments:  pendingAssignments.filter(a => a.overdue).length,
    },
    // R2 — Individual issues clearly labelled
    enrolledCourses,
    // R3 — Sorted by score gap (worst first)
    failedAttempts,
    pendingAssignments,
    availableButNotEnrolled: courses
      .filter(c => c.status === "active" && !myEnrollments.find(e => e.courseId === c.id))
      .map(c => ({ title: c.title, tags: c.tags })),
    // R8 — Auto-trigger flags
    autoTriggers,
  };
}

// ── Mentor context (R1–R8) ────────────────────────────────────────
export function buildMentorContext(opts: {
  learners: Learner[];
  priorityLearners: PriorityLearner[];
  moduleAnalytics: ModuleAnalytic[];
  courses: Course[];
  enrollments: Enrollment[];
  feedback: CourseFeedback[];
  selectedCohort: string;
}) {
  const { learners, priorityLearners, moduleAnalytics, courses, enrollments, feedback, selectedCohort } = opts;

  // R5 — Engagement signals per cohort
  const engagementAll    = deriveEngagementTrend(learners);
  const engagementCohort = selectedCohort !== "All"
    ? deriveEngagementTrend(learners, selectedCohort)
    : null;

  // R2 — Separate individual vs systemic from priority queue
  const individualIssues = priorityLearners.filter(l => l.issue_type === "individual");
  const systemicIssues   = priorityLearners.filter(l => l.issue_type === "systemic");

  // R6 — Deduplicate high-retry list vs priority queue
  const priorityIds  = new Set(priorityLearners.map(l => l.learner_id));
  const highRetryUniq = [...learners]
    .sort((a, b) => b.total_retries - a.total_retries)
    .filter(l => !priorityIds.has(l.learner_id))   // remove duplicates already in priority queue
    .slice(0, 3)
    .map(l => ({ name: l.name, cohort: l.cohort, retries: l.total_retries, score: l.avg_score, trend: l.trend_label, timeSpent: l.total_time_spent }));

  // R7 — ALL modules, full derived signals, no pre-filtering
  const uniqueModNames = [...new Set(moduleAnalytics.map(m => m.module_name))];
  const modulesWithClassification = uniqueModNames.map(name => {
    const { isPattern, affectedCohorts } = classifyModuleIssue(name, moduleAnalytics);
    const derived = buildDerivedModuleSignals(name, moduleAnalytics)!;
    const trigger  = shouldAutoTrigger({ failRate: derived.avgFailRate, dropoutRate: derived.avgDropout, retries: derived.avgRetries });
    return {
      module:              name,
      derived,
      issueClassification: isPattern ? "PATTERN" : "ANOMALY",
      affectedCohorts,
      autoTrigger:         trigger.autoTrigger,
      triggerReason:       trigger.reason,
    };
  }).sort((a, b) => b.derived.difficultyIndex - a.derived.difficultyIndex);

  // R8 — Auto-trigger decisions for top priority learners
  const priorityWithTrigger = dedupLearners(priorityLearners).slice(0, 6).map(l => {
    const learner  = learners.find(x => x.learner_id === l.learner_id);
    const trigger  = shouldAutoTrigger({
      riskLevel: l.risk_level, trendLabel: l.trend_label, retries: learner?.total_retries,
    });
    return {
      name:            l.name,
      cohort:          l.cohort,
      score:           l.avg_score,
      trend:           l.trend_label,
      // R2
      issueType:       l.issue_type,
      insight:         l.insight_summary,
      suggestedAction: l.recommended_action,
      priorityScore:   l.priority_score,
      retries:         learner?.total_retries ?? 0,
      timeSpent:       learner?.total_time_spent ?? 0,
      sessions:        learner?.total_sessions ?? 0,
      // R8
      autoTrigger:     trigger.autoTrigger,
      triggerReason:   trigger.reason,
    };
  });

  return {
    cohort: selectedCohort,
    cohortSnapshot: {
      totalLearners: learners.length,
      atRisk:        learners.filter(l => l.risk_level === "high").length,
      declining:     learners.filter(l => l.trend_label === "declining").length,
      improving:     learners.filter(l => l.trend_label === "improving").length,
      avgScore:      learners.length ? (learners.reduce((s, l) => s + l.avg_score, 0) / learners.length).toFixed(1) : 0,
    },
    // R5 — Engagement signals
    engagementSignals: {
      platform:  engagementAll,
      ...(engagementCohort ? { selectedCohort: engagementCohort } : {}),
      lowEngagementLearners: learners
        .filter(l => l.total_sessions < 25 || l.total_time_spent < 600)
        .map(l => ({ name: l.name, cohort: l.cohort, sessions: l.total_sessions, timeSpent: l.total_time_spent })),
    },
    // R2 — Explicitly separated
    individualIssues: individualIssues.slice(0, 3).map(l => ({
      name: l.name, cohort: l.cohort, score: l.avg_score, action: l.recommended_action, insight: l.insight_summary,
    })),
    systemicIssues: systemicIssues.slice(0, 3).map(l => ({
      name: l.name, cohort: l.cohort, score: l.avg_score, action: l.recommended_action, insight: l.insight_summary,
    })),
    // R3 — Priority queue (deduped)
    priorityQueue: priorityWithTrigger,
    // R6 — Non-duplicate high-retry learners
    additionalHighRetryLearners: highRetryUniq,
    // R7 — Pattern vs anomaly modules
    modulesWithClassification,
    enrollmentActivity: {
      totalEnrollments: enrollments.length,
      completed:        enrollments.filter(e => e.completed).length,
      completionRate:   enrollments.length
        ? `${Math.round(enrollments.filter(e => e.completed).length / enrollments.length * 100)}%`
        : "0%",
    },
    feedbackSentiment: {
      total:      feedback.length,
      avgRating:  feedback.length ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : "none",
      lowRatings: feedback.filter(f => f.rating <= 2).length,
    },
  };
}

// ── Feedback intervention classifier ─────────────────────────────
/**
 * Decides whether student feedback on a course signals:
 *  "lesson_rethink"      — systemic content failure → creator must revise
 *  "mentor_intervention" — individual struggle → 1:1 mentorship needed
 *  "healthy"             — no significant issues
 */
function classifyFeedbackIntervention(opts: {
  courseFeedback: CourseFeedback[];
  completionRate: number;
  enrolledCount:  number;
}): {
  interventionType: "lesson_rethink" | "mentor_intervention" | "healthy";
  confidence:       "high" | "medium" | "low";
  reason:           string;
  signals: {
    avgRating:        number | null;
    lowRatingCount:   number;
    lowRatingPct:     number;
    highRatingCount:  number;
    totalResponses:   number;
    negativeComments: string[];
    positiveComments: string[];
  };
} {
  const { courseFeedback, completionRate, enrolledCount } = opts;
  const total = courseFeedback.length;

  const signals = {
    avgRating:        total ? parseFloat((courseFeedback.reduce((s, f) => s + f.rating, 0) / total).toFixed(2)) : null,
    lowRatingCount:   courseFeedback.filter(f => f.rating <= 2).length,
    lowRatingPct:     total ? Math.round((courseFeedback.filter(f => f.rating <= 2).length / total) * 100) : 0,
    highRatingCount:  courseFeedback.filter(f => f.rating >= 4).length,
    totalResponses:   total,
    negativeComments: courseFeedback.filter(f => f.rating <= 2).map(f => f.comment).filter(Boolean).slice(0, 3),
    positiveComments: courseFeedback.filter(f => f.rating >= 4).map(f => f.comment).filter(Boolean).slice(0, 2),
  };

  // Rule 1: ≥30% gave ≤2 stars → systemic content problem
  if (total >= 3 && signals.lowRatingPct >= 30) {
    return {
      interventionType: "lesson_rethink",
      confidence: "high",
      reason: `${signals.lowRatingPct}% of ${total} respondents rated ≤2 stars — content failing systematically`,
      signals,
    };
  }
  // Rule 2: avg < 2.5 across ≥3 responses → widespread dissatisfaction
  if (total >= 3 && signals.avgRating !== null && signals.avgRating < 2.5) {
    return {
      interventionType: "lesson_rethink",
      confidence: "high",
      reason: `Average rating ${signals.avgRating}/5 from ${total} students — lesson explanation needs fundamental revision`,
      signals,
    };
  }
  // Rule 3: Low completion but OK rating → learners stuck, not disengaged (mentor needed)
  if (completionRate < 40 && enrolledCount >= 3 && (signals.avgRating === null || signals.avgRating >= 3)) {
    return {
      interventionType: "mentor_intervention",
      confidence: "medium",
      reason: `${completionRate}% completion with acceptable rating — learners are stuck, not disengaged. 1:1 mentorship needed`,
      signals,
    };
  }
  // Rule 4: 1–2 isolated bad ratings among otherwise positive feedback → individual issue
  if (total >= 3 && signals.lowRatingCount <= 2 && signals.highRatingCount > signals.lowRatingCount) {
    return {
      interventionType: "mentor_intervention",
      confidence: "low",
      reason: `${signals.lowRatingCount} isolated low rating(s) among ${total} responses — individual learner(s) struggling, not a content problem`,
      signals,
    };
  }
  return {
    interventionType: "healthy",
    confidence: "high",
    reason: signals.avgRating !== null
      ? `Avg rating ${signals.avgRating}/5 — content performing well`
      : "No feedback yet — monitor after first cohort completes",
    signals,
  };
}

// Export so FeedbackClassificationPanel can also use this
export type FeedbackIntervention = ReturnType<typeof classifyFeedbackIntervention>;
export { classifyFeedbackIntervention };

// ── Content Creator context (R1–R8 + feedback intervention) ──────
export function buildCreatorContext(opts: {
  courses: Course[];
  lessons: Lesson[];
  quizzes: Quiz[];
  assessments: Assessment[];
  feedback: CourseFeedback[];
  enrollments: Enrollment[];
  moduleAnalytics: ModuleAnalytic[];
}) {
  const { courses, lessons, quizzes, assessments, feedback, enrollments, moduleAnalytics } = opts;

  // R7 — ALL modules with full derived signals (no pre-filtering — let AI decide)
  const uniqueModuleNames = [...new Set(moduleAnalytics.map(m => m.module_name))];
  const modulePatterns = uniqueModuleNames.map(name => {
    const { isPattern, affectedCohorts } = classifyModuleIssue(name, moduleAnalytics);
    const derived = buildDerivedModuleSignals(name, moduleAnalytics)!;
    const trigger  = shouldAutoTrigger({ failRate: derived.avgFailRate, dropoutRate: derived.avgDropout, retries: derived.avgRetries });
    return {
      module:              name,
      derived,
      issueClassification: isPattern ? "PATTERN" : "ANOMALY",
      affectedCohorts,
      autoTrigger:         trigger.autoTrigger,
      triggerReason:       trigger.reason,
    };
  }).sort((a, b) => b.derived.difficultyIndex - a.derived.difficultyIndex);

  // R6 — Deduplicate feedback: keep highest-severity comment per course
  const feedbackByCourse = new Map<string, { rating: number; comment: string; course: string }>();
  for (const f of feedback) {
    const existing = feedbackByCourse.get(f.courseId);
    if (!existing || f.rating < existing.rating) {
      feedbackByCourse.set(f.courseId, { rating: f.rating, comment: f.comment, course: f.courseTitle });
    }
  }
  const worstFeedback = Array.from(feedbackByCourse.values())
    .sort((a, b) => a.rating - b.rating)
    .slice(0, 5);

  // R2 + Feedback intervention — classify each course
  const courseBreakdown = courses.map(c => {
    const courseLessons     = lessons.filter(l => l.courseId === c.id);
    const courseQuiz        = quizzes.find(q => q.courseId === c.id);
    const courseAsmts       = assessments.filter(a => a.courseId === c.id);
    const courseFeedback    = feedback.filter(f => f.courseId === c.id);
    const courseEnrollments = enrollments.filter(e => e.courseId === c.id);
    const completed         = courseEnrollments.filter(e => e.completed).length;
    const avgRating         = courseFeedback.length
      ? (courseFeedback.reduce((s, f) => s + f.rating, 0) / courseFeedback.length).toFixed(1) : null;
    const completionRate    = courseEnrollments.length
      ? Math.round(completed / courseEnrollments.length * 100) : 0;

    // R2 — Content issue classification
    const issueType = completionRate < 30 && courseLessons.length < 3
      ? "systemic_content_gap"
      : completionRate < 40
        ? "engagement_issue"
        : "healthy";

    // Feedback-driven intervention classification
    const intervention = classifyFeedbackIntervention({
      courseFeedback,
      completionRate,
      enrolledCount: courseEnrollments.length,
    });

    // R8 — Auto-trigger content revision if systemic + low completion
    const avgRatingNum = avgRating ? parseFloat(avgRating) : 5;
    const autoTrigger  = completionRate < 30 && avgRatingNum < 3;

    return {
      title:          c.title,
      status:         c.status,
      tags:           c.tags,
      enrolled:       courseEnrollments.length,
      completionRate: `${completionRate}%`,
      lessons:        courseLessons.length,
      videoLessons:   courseLessons.filter(l => l.videoUrl).length,
      quizQuestions:  courseQuiz?.questions.length ?? 0,
      assessments:    courseAsmts.length,
      avgRating,
      // R2 — content issue type
      issueType,
      // Feedback intervention decision
      interventionType:       intervention.interventionType,
      interventionConfidence: intervention.confidence,
      interventionReason:     intervention.reason,
      feedbackSignals:        intervention.signals,
      // R8
      autoTriggerRevision: autoTrigger,
    };
  });

  // R5 — Platform-level engagement + pre-aggregated intervention summary for AI
  const overallEngagement = {
    totalFeedbackResponses: feedback.length,
    avgRating:              feedback.length ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : "none",
    ratingsDistribution: {
      stars5: feedback.filter(f => f.rating === 5).length,
      stars4: feedback.filter(f => f.rating === 4).length,
      stars3: feedback.filter(f => f.rating === 3).length,
      stars2: feedback.filter(f => f.rating === 2).length,
      stars1: feedback.filter(f => f.rating === 1).length,
    },
    interventionSummary: {
      lessonRethinkNeeded:      courseBreakdown.filter(c => c.interventionType === "lesson_rethink").length,
      mentorInterventionNeeded: courseBreakdown.filter(c => c.interventionType === "mentor_intervention").length,
      healthyCourses:           courseBreakdown.filter(c => c.interventionType === "healthy").length,
    },
  };

  // Always include full module analytics summary so GPT has rich data
  // even when no courses have been created in localStorage yet
  const moduleHealthSummary = {
    totalModulesAnalysed: moduleAnalytics.length,
    cohortsWithData:      [...new Set(moduleAnalytics.map(m => m.cohort))],
    criticalModules:      moduleAnalytics
      .filter(m => m.fail_rate_pct >= 50)
      .map(m => ({
        module:      m.module_name,
        cohort:      m.cohort,
        failRate:    `${m.fail_rate_pct}%`,
        avgRetries:  m.avg_retries,
        dropout:     `${m.dropout_rate_pct}%`,
        commonError: m.common_error_tag,
      })),
    highRetryModules: moduleAnalytics
      .filter(m => m.avg_retries >= 1)
      .sort((a, b) => b.avg_retries - a.avg_retries)
      .slice(0, 5)
      .map(m => ({ module: m.module_name, cohort: m.cohort, retries: m.avg_retries, failRate: `${m.fail_rate_pct}%`, error: m.common_error_tag })),
    wellPerformingModules: moduleAnalytics
      .filter(m => m.fail_rate_pct === 0 && m.avg_retries < 0.5)
      .map(m => ({ module: m.module_name, cohort: m.cohort, avgScore: m.avg_score }))
      .slice(0, 3),
  };

  return {
    platformContent: {
      totalCourses:     courses.length,
      activeCourses:    courses.filter(c => c.status === "active").length,
      totalLessons:     lessons.length,
      totalQuizQs:      quizzes.reduce((s, q) => s + q.questions.length, 0),
      totalAssessments: assessments.length,
    },
    // R5 — Engagement overview
    overallEngagement,
    // R7 — Always-available module health from dataset
    moduleHealthSummary,
    // R2 — Courses with classified issues
    courseBreakdown,
    // R7 — Pattern vs anomaly for modules
    modulePatterns,
    // R6 — Deduplicated worst feedback
    worstFeedback,
  };
}

// ── Operator context (R1–R8) ─────────────────────────────────────
export function buildOperatorContext(opts: {
  learners: Learner[];
  priorityLearners: PriorityLearner[];
  moduleAnalytics: ModuleAnalytic[];
  courses: Course[];
  enrollments: Enrollment[];
  lessons: Lesson[];
  feedback: CourseFeedback[];
  assessments: Assessment[];
}) {
  const { learners, priorityLearners, moduleAnalytics, courses, enrollments, lessons, feedback, assessments } = opts;

  // R5 — Per-cohort engagement signals
  const cohortEngagement = ["Cohort-A", "Cohort-B", "Cohort-C"].map(c => {
    const eng = deriveEngagementTrend(learners, c);
    return { cohort: c, ...eng };
  });

  // R7 — Cross-cohort pattern detection
  const uniqueModuleNames = [...new Set(moduleAnalytics.map(m => m.module_name))];
  const modulePatternSummary = uniqueModuleNames
    .map(name => {
      const { isPattern, affectedCohorts, maxFailRate } = classifyModuleIssue(name, moduleAnalytics, 30);
      if (maxFailRate === 0) return null;
      const allRows  = moduleAnalytics.filter(m => m.module_name === name && m.fail_rate_pct >= 30);
      const avgRetry = allRows.length ? allRows.reduce((s, m) => s + m.avg_retries, 0) / allRows.length : 0;
      const trigger  = shouldAutoTrigger({ failRate: maxFailRate, dropoutRate: Math.max(...allRows.map(m => m.dropout_rate_pct)), retries: avgRetry });
      return {
        module:              name,
        // R7
        issueClassification: isPattern ? "PATTERN" : "ANOMALY",
        affectedCohorts,
        maxFailRate:         `${maxFailRate}%`,
        commonError:         allRows[0]?.common_error_tag ?? "unknown",
        // R8
        autoTrigger:         trigger.autoTrigger,
        triggerReason:       trigger.reason,
      };
    })
    .filter(Boolean)
    .sort((a, b) => parseFloat(b!.maxFailRate) - parseFloat(a!.maxFailRate));

  // R2 — Platform-level individual vs systemic breakdown
  const individualCount = priorityLearners.filter(l => l.issue_type === "individual").length;
  const systemicCount   = priorityLearners.filter(l => l.issue_type === "systemic").length;

  // R3 — Cohort health scores (prioritised)
  const cohortHealth = ["Cohort-A", "Cohort-B", "Cohort-C"].map(c => {
    const cLearners = learners.filter(l => l.cohort === c);
    const atRisk    = cLearners.filter(l => l.risk_level === "high").length;
    const declining = cLearners.filter(l => l.trend_label === "declining").length;
    const avgScore  = cLearners.length
      ? (cLearners.reduce((s, l) => s + l.avg_score, 0) / cLearners.length).toFixed(1) : 0;
    // Health score: 0–100 (lower = worse)
    const healthScore = Math.max(0, 100 - (atRisk * 10) - (declining * 5) - (cLearners.length > 0 ? Math.max(0, 70 - parseFloat(String(avgScore))) : 0));
    const trigger = shouldAutoTrigger({ failRate: (atRisk / cLearners.length) * 100, dropoutRate: (declining / cLearners.length) * 100 });

    return {
      cohort: c, learners: cLearners.length, atRisk, declining,
      improving: cLearners.filter(l => l.trend_label === "improving").length,
      avgScore,
      healthScore: Math.round(healthScore),
      healthLabel: healthScore < 50 ? "CRITICAL" : healthScore < 70 ? "AT RISK" : "HEALTHY",
      // R8
      autoTrigger:  trigger.autoTrigger,
      triggerReason: trigger.reason,
    };
  }).sort((a, b) => a.healthScore - b.healthScore);

  // R6 — Deduplicated priority learners
  const topPriorityDeduped = dedupLearners(priorityLearners).slice(0, 5).map(l => ({
    name: l.name, cohort: l.cohort, score: l.avg_score,
    issueType: l.issue_type,   // R2
    action: l.recommended_action,
  }));

  return {
    platformSnapshot: {
      totalLearners:    learners.length,
      atRisk:           learners.filter(l => l.risk_level === "high").length,
      declining:        learners.filter(l => l.trend_label === "declining").length,
      improving:        learners.filter(l => l.trend_label === "improving").length,
      avgScore:         learners.length ? (learners.reduce((s, l) => s + l.avg_score, 0) / learners.length).toFixed(1) : 0,
      activeCourses:    courses.filter(c => c.status === "active").length,
      totalEnrollments: enrollments.length,
      completionRate:   enrollments.length
        ? `${Math.round(enrollments.filter(e => e.completed).length / enrollments.length * 100)}%`
        : "0%",
      feedbackAvgRating: feedback.length
        ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1)
        : "none",
    },
    // R2 — Individual vs systemic breakdown
    issueBreakdown: {
      individualIssues: individualCount,
      systemicIssues:   systemicCount,
      note: "Systemic issues require content/curriculum intervention; individual issues require 1:1 mentor action",
    },
    // R3 + R8 — Cohort health (sorted by health score ascending = worst first)
    cohortHealth,
    // R5 — Engagement per cohort
    cohortEngagement,
    // R7 — Cross-cohort pattern vs anomaly
    modulePatternSummary,
    // R6 — Deduplicated top priority learners
    topPriorityLearners: topPriorityDeduped,
    // R8 — Auto-trigger summary
    autoTriggerAlerts: [
      ...cohortHealth.filter(c => c.autoTrigger).map(c => ({ type: "cohort", target: c.cohort, reason: c.triggerReason })),
      ...modulePatternSummary.filter((m): m is NonNullable<typeof m> => m !== null && m.autoTrigger).map(m => ({ type: "module", target: m.module, reason: m.triggerReason })),
    ],
    contentGaps: courses
      .filter(c => c.status === "active")
      .map(c => ({
        course:        c.title,
        lessons:       lessons.filter(l => l.courseId === c.id).length,
        enrolled:      enrollments.filter(e => e.courseId === c.id).length,
        hasAssessment: assessments.some(a => a.courseId === c.id && a.status === "published"),
      }))
      .filter(c => c.enrolled > 0 && c.lessons === 0),
  };
}
