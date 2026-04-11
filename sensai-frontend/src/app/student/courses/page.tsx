"use client";

import { useState } from "react";
import { useCourseStore } from "@/context/CourseContext";
import { getYouTubeEmbedUrl } from "@/lib/courseStore";
import type { Assessment } from "@/lib/courseStore";
import CoursesBadgesSidebar from "@/components/student/courses/CoursesBadgesSidebar";
import Link from "next/link";
import {
  BookOpen, CheckCircle2, Star, X, ChevronRight, Tag, Loader2,
  Youtube, ChevronDown, ChevronUp, Clock, Target, Trophy, HelpCircle,
  Play,
} from "lucide-react";
import type { Quiz } from "@/lib/courseStore";

const STUDENT_ID = "current_student";

interface FeedbackModal { courseId: string; courseTitle: string; enrollmentId: string; }

// ── Assessment Taker Modal ─────────────────────────────────────
function AssessmentModal({
  assessment, courseId, onClose,
}: {
  assessment: Assessment; courseId: string; onClose: () => void;
}) {
  const { submitAttempt, attempts } = useCourseStore();
  const prev = attempts.filter(a => a.assessmentId === assessment.id && a.studentId === STUDENT_ID);

  const [answers, setAnswers]   = useState<(number | null)[]>(Array(assessment.questions.length).fill(null));
  const [submitted, setSubmit]  = useState(false);
  const [score, setScore]       = useState(0);
  const [passed, setPassed]     = useState(false);

  const allAnswered = answers.every(a => a !== null);

  const handleSubmit = () => {
    const correct = answers.reduce<number>((acc, a, i) => acc + (a === assessment.questions[i].correctIndex ? 1 : 0), 0);
    const pct = Math.round((correct / assessment.questions.length) * 100);
    const pass = pct >= assessment.passingScorePct;
    setScore(pct); setPassed(pass); setSubmit(true);
    submitAttempt({
      assessmentId: assessment.id,
      courseId,
      studentId: STUDENT_ID,
      answers: answers as number[],
      score: pct,
      passed: pass,
      startedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#14161D] border border-white/10 rounded-2xl w-full max-w-2xl my-4 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          <div>
            <h3 className="text-white font-semibold text-base">{assessment.title}</h3>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1 text-xs text-gray-400"><Clock size={11} />{assessment.timeLimitMinutes} min</span>
              <span className="flex items-center gap-1 text-xs text-gray-400"><Target size={11} />Pass: {assessment.passingScorePct}%</span>
              <span className="text-xs text-gray-400">{assessment.questions.length} questions</span>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1"><X size={18} /></button>
        </div>

        {/* Previous attempts notice */}
        {prev.length > 0 && !submitted && (
          <div className="px-5 pt-4 pb-0">
            <div className="bg-blue-900/30 border border-blue-500/30 rounded-lg px-4 py-2 text-xs text-blue-300">
              You have {prev.length} previous attempt{prev.length > 1 ? "s" : ""}.
              Best score: {Math.max(...prev.map(a => a.score))}%
            </div>
          </div>
        )}

        {!submitted ? (
          <>
            {assessment.description && (
              <div className="px-5 pt-4 text-sm text-gray-400">{assessment.description}</div>
            )}

            {/* Questions */}
            <div className="p-5 flex flex-col gap-6">
              {assessment.questions.map((q, qi) => (
                <div key={q.id}>
                  <div className="flex items-start gap-2 mb-3">
                    <span className="w-6 h-6 rounded-full bg-violet-900/50 text-violet-300 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">{qi + 1}</span>
                    <p className="text-sm text-white font-medium leading-relaxed">{q.question}</p>
                  </div>
                  <div className="flex flex-col gap-2 pl-8">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => setAnswers(prev => prev.map((a, i) => i === qi ? oi : a))}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm text-left transition-all ${
                          answers[qi] === oi
                            ? "border-violet-500 bg-violet-900/30 text-violet-200"
                            : "border-white/10 bg-white/5 text-gray-300 hover:border-white/20"
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${answers[qi] === oi ? "border-violet-400 bg-violet-400 text-white" : "border-white/20 text-gray-500"}`}>
                          {String.fromCharCode(65 + oi)}
                        </span>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 border-t border-white/10 flex justify-end gap-3">
              <button onClick={onClose} className="text-sm text-gray-400 hover:text-white px-4 py-2 rounded-lg border border-white/10">Cancel</button>
              <button
                onClick={handleSubmit}
                disabled={!allAnswered}
                className="text-sm bg-violet-600 hover:bg-violet-500 text-white font-medium px-6 py-2 rounded-lg transition-all disabled:opacity-40"
              >
                Submit Assessment
              </button>
            </div>
          </>
        ) : (
          /* Result screen */
          <div className="p-8 flex flex-col items-center text-center">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${passed ? "bg-green-900/40" : "bg-rose-900/40"}`}>
              {passed ? <Trophy size={36} className="text-green-400" /> : <X size={36} className="text-rose-400" />}
            </div>
            <h3 className={`text-2xl font-bold mb-1 ${passed ? "text-green-400" : "text-rose-400"}`}>{score}%</h3>
            <p className={`text-base font-semibold mb-1 ${passed ? "text-green-300" : "text-rose-300"}`}>
              {passed ? "🎉 Passed!" : "Not passed"}
            </p>
            <p className="text-sm text-gray-400 mb-2">
              Passing score: {assessment.passingScorePct}% · Your score: {score}%
            </p>
            {/* Per-question review */}
            <div className="w-full mt-6 flex flex-col gap-2 text-left">
              {assessment.questions.map((q, qi) => {
                const chosen  = answers[qi] as number;
                const correct = q.correctIndex;
                const isRight = chosen === correct;
                return (
                  <div key={q.id} className={`rounded-xl p-3 border text-sm ${isRight ? "border-green-500/30 bg-green-900/20" : "border-rose-500/30 bg-rose-900/20"}`}>
                    <div className="flex items-start gap-2 mb-1">
                      <span className={`text-xs font-bold ${isRight ? "text-green-400" : "text-rose-400"}`}>{isRight ? "✓" : "✗"}</span>
                      <span className="text-gray-200 text-xs">{q.question}</span>
                    </div>
                    {!isRight && (
                      <div className="pl-4 text-xs text-gray-400">
                        Your answer: <span className="text-rose-300">{q.options[chosen]}</span> · Correct: <span className="text-green-300">{q.options[correct]}</span>
                      </div>
                    )}
                    {q.explanation && isRight && (
                      <div className="pl-4 text-xs text-gray-500 italic">{q.explanation}</div>
                    )}
                  </div>
                );
              })}
            </div>
            <button onClick={onClose} className="mt-6 text-sm bg-violet-600 hover:bg-violet-500 text-white font-medium px-6 py-2 rounded-lg">
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Quiz Modal ─────────────────────────────────────────────────
function QuizModal({ quiz, onClose }: { quiz: Quiz; onClose: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    Array(quiz.questions.length).fill(null)
  );
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore]         = useState(0);

  const allAnswered = answers.every(a => a !== null);

  const handleSubmit = () => {
    const correct = answers.reduce<number>(
      (acc, a, i) => acc + (a === quiz.questions[i].correctIndex ? 1 : 0), 0
    );
    setScore(Math.round((correct / quiz.questions.length) * 100));
    setSubmitted(true);
  };

  const handleRetry = () => {
    setAnswers(Array(quiz.questions.length).fill(null));
    setSubmitted(false);
    setScore(0);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl my-4 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-indigo-50">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
                <HelpCircle size={15} className="text-white" />
              </div>
              <h3 className="text-base font-bold text-gray-800">{quiz.title}</h3>
            </div>
            <p className="text-xs text-indigo-500 mt-0.5 pl-9">
              {quiz.questions.length} questions · Practice quiz — no time limit
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
            <X size={16} />
          </button>
        </div>

        {!submitted ? (
          <>
            <div className="p-5 flex flex-col gap-6 max-h-[65vh] overflow-y-auto">
              {quiz.questions.map((q, qi) => (
                <div key={q.id}>
                  {/* Question */}
                  <div className="flex items-start gap-2.5 mb-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                      {qi + 1}
                    </span>
                    <p className="text-sm font-semibold text-gray-800 leading-relaxed">{q.question}</p>
                  </div>
                  {/* Options */}
                  <div className="flex flex-col gap-2 pl-8">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => setAnswers(prev => prev.map((a, i) => i === qi ? oi : a))}
                        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-sm text-left transition-all ${
                          answers[qi] === oi
                            ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                            : "border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/40"
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0 transition-colors ${
                          answers[qi] === oi
                            ? "border-indigo-500 bg-indigo-500 text-white"
                            : "border-gray-300 text-gray-400"
                        }`}>
                          {String.fromCharCode(65 + oi)}
                        </span>
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
              <span className="text-xs text-gray-400">
                {answers.filter(a => a !== null).length} of {quiz.questions.length} answered
              </span>
              <div className="flex gap-2">
                <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg border border-gray-200 bg-white transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!allAnswered}
                  className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2 rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} /> Submit Quiz
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Result screen */
          <div className="p-6 flex flex-col items-center">
            {/* Score ring */}
            <div className={`w-24 h-24 rounded-full flex flex-col items-center justify-center mb-4 shadow-inner ${
              score >= 70 ? "bg-emerald-50 border-4 border-emerald-400" : score >= 50 ? "bg-amber-50 border-4 border-amber-400" : "bg-red-50 border-4 border-red-400"
            }`}>
              <span className={`text-2xl font-black ${score >= 70 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-red-600"}`}>
                {score}%
              </span>
              <span className="text-[10px] text-gray-500 font-medium">Score</span>
            </div>
            <p className="text-base font-bold text-gray-800 mb-1">
              {score >= 70 ? "🎉 Great job!" : score >= 50 ? "👍 Good effort!" : "📚 Keep practising!"}
            </p>
            <p className="text-xs text-gray-400 mb-5">
              {answers.filter((a, i) => a === quiz.questions[i].correctIndex).length} correct out of {quiz.questions.length}
            </p>

            {/* Per-question review */}
            <div className="w-full flex flex-col gap-2 max-h-64 overflow-y-auto mb-4">
              {quiz.questions.map((q, qi) => {
                const chosen  = answers[qi] as number;
                const isRight = chosen === q.correctIndex;
                return (
                  <div key={q.id} className={`rounded-xl p-3 border text-sm ${isRight ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
                    <div className="flex items-start gap-2 mb-1">
                      <span className={`font-bold text-xs flex-shrink-0 ${isRight ? "text-emerald-600" : "text-red-600"}`}>{isRight ? "✓" : "✗"}</span>
                      <span className="text-gray-700 text-xs font-medium">{q.question}</span>
                    </div>
                    {!isRight && (
                      <div className="pl-4 text-xs space-y-0.5">
                        <p className="text-red-600">Your answer: <span className="font-medium">{q.options[chosen]}</span></p>
                        <p className="text-emerald-700">Correct: <span className="font-medium">{q.options[q.correctIndex]}</span></p>
                      </div>
                    )}
                    {q.explanation && (
                      <p className="pl-4 text-xs text-gray-500 italic mt-1">💡 {q.explanation}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleRetry}
                className="text-sm border border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-medium px-5 py-2 rounded-lg transition-colors"
              >
                Retry Quiz
              </button>
              <button
                onClick={onClose}
                className="text-sm bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function StudentCoursesPage() {
  const {
    courses, enrollments, lessons, feedback, quizzes, assessments,
    enrollIn, completeCourse, submitFeedback,
  } = useCourseStore();

  const [tab, setTab]                   = useState<"browse" | "enrolled">("browse");
  const [feedbackModal, setFeedbackModal] = useState<FeedbackModal | null>(null);
  const [rating, setRating]             = useState(5);
  const [comment, setComment]           = useState("");
  const [enrolling, setEnrolling]       = useState<string | null>(null);
  const [expandedLesson, setExpLesson]  = useState<string | null>(null);
  const [expandedCourse, setExpCourse]  = useState<string | null>(null);
  const [activeAssessment, setActiveAssessment] = useState<{ assessment: Assessment; courseId: string } | null>(null);
  const [activeQuiz, setActiveQuiz]     = useState<Quiz | null>(null);

  const myEnrollments   = enrollments.filter(e => e.studentId === STUDENT_ID);
  const enrolledIds     = new Set(myEnrollments.map(e => e.courseId));
  const activeCourses   = courses.filter(c => c.status === "active");
  const browseCourses   = tab === "browse"
    ? activeCourses.filter(c => !enrolledIds.has(c.id))
    : activeCourses.filter(c => enrolledIds.has(c.id));

  const handleEnroll = (courseId: string) => {
    setEnrolling(courseId);
    setTimeout(() => { enrollIn(courseId, STUDENT_ID); setEnrolling(null); setTab("enrolled"); }, 600);
  };

  const handleMarkComplete = (enrollment: typeof myEnrollments[0]) => {
    completeCourse(enrollment.id);
    const course = courses.find(c => c.id === enrollment.courseId);
    if (course) { setFeedbackModal({ courseId: enrollment.courseId, courseTitle: course.title, enrollmentId: enrollment.id }); setRating(5); setComment(""); }
  };

  const handleSubmitFeedback = () => {
    if (!feedbackModal) return;
    submitFeedback({ courseId: feedbackModal.courseId, courseTitle: feedbackModal.courseTitle, studentId: STUDENT_ID, rating, comment });
    setFeedbackModal(null);
  };

  const courseLessonsFor = (courseId: string) =>
    lessons.filter(l => l.courseId === courseId).sort((a, b) => a.order - b.order);

  const publishedAssessments = (courseId: string) =>
    assessments.filter(a => a.courseId === courseId && a.status === "published");

  const courseQuiz = (courseId: string) => quizzes.find(q => q.courseId === courseId);

  return (
    <div className="grid grid-cols-[1fr_220px] gap-4">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-700">Courses</h2>
            <p className="text-xs text-gray-400 mt-0.5">{myEnrollments.length} enrolled · {myEnrollments.filter(e => e.completed).length} completed</p>
          </div>
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTab("browse")}
              className={`text-xs px-3 py-1 rounded-md font-medium transition-all ${tab === "browse" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Browse ({activeCourses.filter(c => !enrolledIds.has(c.id)).length})
            </button>
            <button
              onClick={() => setTab("enrolled")}
              className={`text-xs px-3 py-1 rounded-md font-medium transition-all ${tab === "enrolled" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              My Courses ({myEnrollments.length})
            </button>
          </div>
        </div>

        {/* Empty state */}
        {browseCourses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <BookOpen size={24} className="text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">{tab === "browse" ? "All courses enrolled!" : "No enrolled courses yet"}</p>
            {tab === "enrolled" && (
              <button onClick={() => setTab("browse")} className="mt-3 text-xs text-blue-500 hover:text-blue-700 font-medium">Browse courses →</button>
            )}
          </div>
        )}

        {/* Course cards */}
        <div className="flex flex-col gap-3">
          {browseCourses.map(course => {
            const enrollment    = myEnrollments.find(e => e.courseId === course.id);
            const isEnrolling   = enrolling === course.id;
            const courseLessons = courseLessonsFor(course.id);
            const quiz          = courseQuiz(course.id);
            const assessmentList = publishedAssessments(course.id);
            const expanded      = expandedCourse === course.id;

            return (
              <div key={course.id} className="bg-white border border-gray-200 rounded-xl hover:border-blue-200 hover:shadow-sm transition-all overflow-hidden">
                {/* Card header */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-semibold text-gray-800 truncate">{course.title}</h3>
                        {enrollment?.completed && (
                          <span className="flex items-center gap-1 text-[10px] font-semibold bg-green-50 text-green-600 px-2 py-0.5 rounded-full border border-green-200">
                            <CheckCircle2 size={9} /> Done
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mb-2 line-clamp-2">{course.description}</p>
                      <div className="flex flex-wrap gap-1 mb-2">
                        {course.tags.map(t => (
                          <span key={t} className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-500 px-2 py-0.5 rounded-full">
                            <Tag size={8} />{t}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-gray-400 flex-wrap">
                        <span>{course.enrolledCount} enrolled</span>
                        <span>·</span>
                        <span>{courseLessons.length} lesson{courseLessons.length !== 1 ? "s" : ""}</span>
                        {quiz && <><span>·</span><span className="text-purple-500">{quiz.questions.length} quiz Qs</span></>}
                        {assessmentList.length > 0 && <><span>·</span><span className="text-indigo-500">{assessmentList.length} assessment{assessmentList.length > 1 ? "s" : ""}</span></>}
                        {enrollment && <><span>·</span><span className="text-blue-500 font-medium">Enrolled</span></>}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2 flex-shrink-0 items-end">
                      {!enrollment ? (
                        <button
                          onClick={() => handleEnroll(course.id)}
                          disabled={isEnrolling}
                          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all disabled:opacity-60"
                        >
                          {isEnrolling ? <Loader2 size={12} className="animate-spin" /> : null}
                          {isEnrolling ? "Enrolling…" : "Enroll"}
                        </button>
                      ) : (
                        <>
                          {/* Primary: Start / Continue Learning */}
                          <Link href={`/student/courses/${course.id}/learn`}>
                            <button className="flex items-center gap-1.5 bg-[#1a237e] hover:bg-[#283593] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-all">
                              <Play size={11} />
                              {enrollment.completed ? "Review Course" : "Start Learning"}
                            </button>
                          </Link>

                          {/* Secondary actions */}
                          {!enrollment.completed ? (
                            <button
                              onClick={() => handleMarkComplete(enrollment)}
                              className="text-xs text-green-600 hover:text-green-700 font-medium border border-green-200 hover:border-green-400 px-3 py-1.5 rounded-lg transition-all"
                            >
                              Mark Complete
                            </button>
                          ) : !enrollment.feedbackSubmitted ? (
                            <button
                              onClick={() => { const c = courses.find(x => x.id === course.id); if (c) { setFeedbackModal({ courseId: c.id, courseTitle: c.title, enrollmentId: enrollment.id }); setRating(5); setComment(""); }}}
                              className="text-xs text-amber-600 hover:text-amber-700 font-medium border border-amber-200 hover:border-amber-400 px-3 py-1.5 rounded-lg transition-all"
                            >
                              ★ Leave Feedback
                            </button>
                          ) : (
                            <span className="text-[11px] text-gray-400 font-medium px-2 py-1.5">Feedback given ✓</span>
                          )}
                        </>
                      )}
                      {enrollment && (courseLessons.length > 0 || assessmentList.length > 0 || (quiz && quiz.questions.length > 0)) && (
                        <button
                          onClick={() => setExpCourse(expanded ? null : course.id)}
                          className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-600 font-medium"
                        >
                          {expanded ? "Hide" : "View content"}
                          {expanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expandable content (only when enrolled) */}
                {enrollment && expanded && (
                  <div className="border-t border-gray-100">
                    {/* Lessons */}
                    {courseLessons.length > 0 && (
                      <div className="p-4 pb-2">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Lessons</p>
                        <div className="flex flex-col gap-2">
                          {courseLessons.map((lesson, idx) => {
                            const embedUrl   = getYouTubeEmbedUrl(lesson.videoUrl ?? "");
                            const isExpanded = expandedLesson === lesson.id;
                            return (
                              <div key={lesson.id} className="border border-gray-100 rounded-xl overflow-hidden">
                                <button
                                  onClick={() => setExpLesson(isExpanded ? null : lesson.id)}
                                  className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 transition-all"
                                >
                                  <div className="w-5 h-5 rounded-full bg-blue-50 flex items-center justify-center text-[10px] font-bold text-blue-400 flex-shrink-0">
                                    {idx + 1}
                                  </div>
                                  <span className="text-xs text-gray-700 font-medium flex-1">{lesson.title}</span>
                                  {embedUrl && <Youtube size={12} className="text-red-400 flex-shrink-0" />}
                                  {isExpanded ? <ChevronUp size={11} className="text-gray-300" /> : <ChevronRight size={11} className="text-gray-300" />}
                                </button>
                                {isExpanded && (
                                  <div className="border-t border-gray-100">
                                    {embedUrl && (
                                      <div className="aspect-video">
                                        <iframe
                                          src={embedUrl}
                                          className="w-full h-full"
                                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                          allowFullScreen
                                          title={lesson.title}
                                          loading="lazy"
                                        />
                                      </div>
                                    )}
                                    {lesson.content && (
                                      <p className="px-4 py-3 text-xs text-gray-500 leading-relaxed">{lesson.content}</p>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Quiz */}
                    {quiz && quiz.questions.length > 0 && (
                      <div className="p-4 pt-2 border-t border-gray-100">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Practice Quiz</p>
                        <div className="flex items-center justify-between px-3 py-2.5 border border-indigo-200 rounded-xl bg-indigo-50/60">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                              <HelpCircle size={14} className="text-indigo-600" />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-indigo-800">{quiz.title}</p>
                              <p className="text-[10px] text-indigo-400 mt-0.5">
                                {quiz.questions.length} question{quiz.questions.length !== 1 ? "s" : ""} · Practice anytime · No time limit
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setActiveQuiz(quiz)}
                            className="flex-shrink-0 flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-3 py-1.5 rounded-lg transition-all ml-3"
                          >
                            <HelpCircle size={12} /> Start Quiz
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Assessments */}
                    {assessmentList.length > 0 && (
                      <div className="p-4 pt-2">
                        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-2">Assessments</p>
                        <div className="flex flex-col gap-2">
                          {assessmentList.map(a => {
                            const myAttempts = useCourseStore.prototype ? [] :
                              // access via hook won't work here, but we expose it from outer scope
                              [];
                            return (
                              <div key={a.id} className="flex items-center justify-between px-3 py-2.5 border border-indigo-100 rounded-xl bg-indigo-50/50">
                                <div className="min-w-0">
                                  <div className="text-xs font-semibold text-indigo-700 truncate">{a.title}</div>
                                  <div className="flex items-center gap-2 mt-0.5 text-[10px] text-indigo-400">
                                    <Clock size={9} />{a.timeLimitMinutes} min
                                    <Target size={9} />Pass: {a.passingScorePct}%
                                    <span>{a.questions.length} questions</span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => setActiveAssessment({ assessment: a, courseId: course.id })}
                                  className="flex-shrink-0 text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3 py-1.5 rounded-lg transition-all ml-3"
                                >
                                  Start
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <CoursesBadgesSidebar
        enrolledCount={myEnrollments.length}
        completedCount={myEnrollments.filter(e => e.completed).length}
      />

      {/* Feedback Modal */}
      {feedbackModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">Course Feedback</h3>
              <button onClick={() => setFeedbackModal(null)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
            </div>
            <p className="text-sm text-gray-500 mb-4">{feedbackModal.courseTitle}</p>
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-500 mb-2">Rating</p>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setRating(n)}>
                    <Star size={24} className={n <= rating ? "text-amber-400 fill-amber-400" : "text-gray-200"} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-5">
              <p className="text-xs font-semibold text-gray-500 mb-2">What did you think?</p>
              <textarea
                value={comment} onChange={e => setComment(e.target.value)} rows={3}
                placeholder="Share your experience…"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setFeedbackModal(null)} className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg border border-gray-200">Skip</button>
              <button onClick={handleSubmitFeedback} className="text-sm bg-blue-600 hover:bg-blue-500 text-white font-medium px-5 py-2 rounded-lg transition-all">Submit</button>
            </div>
          </div>
        </div>
      )}

      {/* Assessment Modal */}
      {activeAssessment && (
        <AssessmentModal
          assessment={activeAssessment.assessment}
          courseId={activeAssessment.courseId}
          onClose={() => setActiveAssessment(null)}
        />
      )}

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          quiz={activeQuiz}
          onClose={() => setActiveQuiz(null)}
        />
      )}
    </div>
  );
}
