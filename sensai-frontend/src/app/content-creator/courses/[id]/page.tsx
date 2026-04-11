"use client";

import { use, useState } from "react";
import { useCourseStore } from "@/context/CourseContext";
import { getYouTubeEmbedUrl } from "@/lib/courseStore";
import type { QuizQuestion } from "@/lib/courseStore";
import {
  Plus, Trash2, X, GripVertical, Star,
  Youtube, HelpCircle, ClipboardList,
  CheckCircle2, Clock, Target, Eye, EyeOff,
  ChevronDown, ChevronUp, Pencil, Save,
  BookMarked, PenLine, Paperclip, Calendar, FileText,
} from "lucide-react";
import Link from "next/link";

type Tab = "lessons" | "quiz" | "assessment" | "assignments";

// ── Shared Question Builder ────────────────────────────────────
function QuestionBuilder({
  onAdd,
}: {
  onAdd: (q: Omit<QuizQuestion, "id">) => void;
}) {
  const [question, setQuestion]       = useState("");
  const [options, setOptions]         = useState(["", "", "", ""]);
  const [correctIndex, setCorrect]    = useState<0|1|2|3>(0);
  const [explanation, setExplanation] = useState("");
  const [open, setOpen]               = useState(false);

  const handleAdd = () => {
    if (!question.trim() || options.some(o => !o.trim())) return;
    onAdd({
      question: question.trim(),
      options: options as [string,string,string,string],
      correctIndex,
      explanation: explanation.trim() || undefined,
    });
    setQuestion(""); setOptions(["","","",""]); setCorrect(0); setExplanation(""); setOpen(false);
  };

  return (
    <div style={{
      border: "1px dashed var(--border-light)",
      borderRadius: "var(--radius-lg)",
      overflow: "hidden",
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%", display: "flex", alignItems: "center", gap: "var(--space-2)",
          padding: "var(--space-3) var(--space-4)", background: "var(--bg-overlay)",
          border: "none", cursor: "pointer", color: "var(--violet-300)", fontFamily: "var(--font-body)",
          fontSize: "var(--text-sm)", fontWeight: 500,
        }}
      >
        <Plus size={14} /> Add Question {open ? <ChevronUp size={13} style={{ marginLeft: "auto" }} /> : <ChevronDown size={13} style={{ marginLeft: "auto" }} />}
      </button>

      {open && (
        <div style={{ padding: "var(--space-4)", display: "flex", flexDirection: "column", gap: "var(--space-3)", background: "var(--bg-base)" }}>
          {/* Question */}
          <div>
            <label style={labelStyle}>Question *</label>
            <textarea
              className="m-input" style={{ height: 72, paddingTop: "var(--space-3)", resize: "vertical" }}
              value={question} onChange={e => setQuestion(e.target.value)}
              placeholder="Type your question here…"
            />
          </div>

          {/* Options */}
          <div>
            <label style={labelStyle}>Options (select correct answer)</label>
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
              {options.map((opt, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                  <button
                    onClick={() => setCorrect(i as 0|1|2|3)}
                    style={{
                      width: 22, height: 22, borderRadius: "50%", flexShrink: 0, cursor: "pointer",
                      border: `2px solid ${i === correctIndex ? "var(--sage-400)" : "var(--border-light)"}`,
                      background: i === correctIndex ? "var(--sage-400)" : "transparent",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    {i === correctIndex && <CheckCircle2 size={12} style={{ color: "#fff" }} />}
                  </button>
                  <input
                    className="m-input" style={{ height: 36, flex: 1 }}
                    value={opt} onChange={e => setOptions(prev => prev.map((o, j) => j === i ? e.target.value : o))}
                    placeholder={`Option ${String.fromCharCode(65 + i)}`}
                  />
                </div>
              ))}
            </div>
            <div style={{ fontSize: "var(--text-xs)", color: "var(--sage-400)", marginTop: "var(--space-1)" }}>
              ● = correct answer
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label style={labelStyle}>Explanation (optional)</label>
            <input
              className="m-input" style={{ height: 36 }}
              value={explanation} onChange={e => setExplanation(e.target.value)}
              placeholder="Why is this the correct answer?"
            />
          </div>

          <div style={{ display: "flex", gap: "var(--space-2)", justifyContent: "flex-end" }}>
            <button className="m-btn secondary sm" onClick={() => setOpen(false)}>Cancel</button>
            <button
              className="m-btn primary sm"
              style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
              onClick={handleAdd}
              disabled={!question.trim() || options.some(o => !o.trim())}
            >
              <Plus size={12} /> Add Question
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)",
  textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: "var(--space-2)",
};

// ── Question Card ──────────────────────────────────────────────
function QuestionCard({ q, index, onRemove }: { q: QuizQuestion; index: number; onRemove: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div style={{
      border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)",
      background: "var(--bg-overlay)", overflow: "hidden",
    }}>
      <div
        style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", padding: "var(--space-3) var(--space-4)", cursor: "pointer" }}
        onClick={() => setExpanded(e => !e)}
      >
        <span style={{
          width: 22, height: 22, borderRadius: "50%", background: "rgba(102,85,211,0.2)",
          color: "var(--violet-300)", display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 10, fontWeight: 700, flexShrink: 0,
        }}>{index + 1}</span>
        <span style={{ flex: 1, fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {q.question}
        </span>
        {expanded ? <ChevronUp size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} /> : <ChevronDown size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />}
        <button
          className="m-btn ghost sm icon-btn"
          style={{ color: "var(--rose-400)", flexShrink: 0 }}
          onClick={e => { e.stopPropagation(); onRemove(); }}
        >
          <Trash2 size={12} />
        </button>
      </div>
      {expanded && (
        <div style={{ padding: "0 var(--space-4) var(--space-4)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
            {q.options.map((opt, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "var(--space-2)",
                padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius-md)",
                background: i === q.correctIndex ? "rgba(56,166,138,0.12)" : "transparent",
                border: `1px solid ${i === q.correctIndex ? "rgba(56,166,138,0.3)" : "var(--border-subtle)"}`,
                fontSize: "var(--text-sm)", color: i === q.correctIndex ? "var(--sage-300)" : "var(--text-secondary)",
              }}>
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: i === q.correctIndex ? "var(--sage-400)" : "var(--bg-muted)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
                {i === q.correctIndex && <CheckCircle2 size={12} style={{ marginLeft: "auto" }} />}
              </div>
            ))}
          </div>
          {q.explanation && (
            <div style={{ marginTop: "var(--space-3)", fontSize: "var(--text-xs)", color: "var(--text-muted)", fontStyle: "italic" }}>
              💡 {q.explanation}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────
export default function ContentCreatorCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const {
    courses, lessons, feedback, quizzes, assessments, attempts, enrollments,
    assignments, submissions,
    addLesson, updateLesson, removeLesson,
    addQuizQuestion, removeQuizQuestion,
    createAssessment, updateAssessment, addAssessmentQuestion, removeAssessmentQuestion, removeAssessment,
    createAssignmentItem, removeAssignmentItem,
  } = useCourseStore();

  const course            = courses.find(c => c.id === id);
  const courseLessons     = lessons.filter(l => l.courseId === id).sort((a, b) => a.order - b.order);
  const courseFeedback    = feedback.filter(f => f.courseId === id);
  const quiz              = quizzes.find(q => q.courseId === id);
  const courseAssessments = assessments.filter(a => a.courseId === id);
  const courseAssignments = assignments.filter(a => a.courseId === id);
  const enrolled          = enrollments.filter(e => e.courseId === id).length;

  const [tab, setTab]             = useState<Tab>("lessons");

  // Lesson form
  const [lessonTitle, setLessonTitle]     = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonVideo, setLessonVideo]     = useState("");
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLesson, setEditingLesson]   = useState<string | null>(null);

  // Assessment form
  const [showAssessmentForm, setShowAssessmentForm] = useState(false);
  const [assessmentTitle, setAssessmentTitle]         = useState("");
  const [assessmentDesc, setAssessmentDesc]           = useState("");
  const [assessmentTime, setAssessmentTime]           = useState(30);
  const [assessmentPass, setAssessmentPass]           = useState(60);

  // Assignment form
  const [showAssignmentForm, setShowAssignmentForm] = useState(false);
  const [asgTitle, setAsgTitle]       = useState("");
  const [asgDesc, setAsgDesc]         = useState("");
  const [asgDueDate, setAsgDueDate]   = useState("");
  const [asgTypes, setAsgTypes]       = useState<("file"|"text")[]>(["file","text"]);
  const [asgMaxWords, setAsgMaxWords] = useState("");

  if (!course) return (
    <div className="m-empty">
      <div className="m-empty-title">Course not found</div>
      <Link href="/content-creator/courses" className="m-btn secondary" style={{ marginTop: "var(--space-4)" }}>← Back</Link>
    </div>
  );

  const avgRating = courseFeedback.length
    ? (courseFeedback.reduce((s, f) => s + f.rating, 0) / courseFeedback.length).toFixed(1)
    : null;

  // ── Lesson handlers ───────────────────────────────────────────
  const handleAddLesson = () => {
    if (!lessonTitle.trim()) return;
    if (editingLesson) {
      updateLesson(editingLesson, { title: lessonTitle.trim(), content: lessonContent.trim(), videoUrl: lessonVideo.trim() || undefined });
      setEditingLesson(null);
    } else {
      addLesson({ courseId: id, title: lessonTitle.trim(), content: lessonContent.trim(), videoUrl: lessonVideo.trim() || undefined, order: courseLessons.length + 1 });
    }
    setLessonTitle(""); setLessonContent(""); setLessonVideo(""); setShowLessonForm(false);
  };

  const openEditLesson = (lessonId: string) => {
    const l = courseLessons.find(x => x.id === lessonId)!;
    setLessonTitle(l.title); setLessonContent(l.content); setLessonVideo(l.videoUrl ?? "");
    setEditingLesson(lessonId); setShowLessonForm(true);
  };

  // ── Assessment handlers ───────────────────────────────────────
  const handleCreateAssessment = () => {
    if (!assessmentTitle.trim()) return;
    createAssessment({
      courseId: id, title: assessmentTitle.trim(), description: assessmentDesc.trim(),
      timeLimitMinutes: assessmentTime, passingScorePct: assessmentPass,
      status: "draft", questions: [],
    });
    setAssessmentTitle(""); setAssessmentDesc(""); setAssessmentTime(30); setAssessmentPass(60);
    setShowAssessmentForm(false);
  };

  const handleCreateAssignment = () => {
    if (!asgTitle.trim() || !asgDueDate || asgTypes.length === 0) return;
    createAssignmentItem({
      courseId: id, courseTitle: course!.title,
      title: asgTitle.trim(), description: asgDesc.trim(),
      dueDate: asgDueDate, submissionTypes: asgTypes,
      maxWords: asgMaxWords ? Number(asgMaxWords) : undefined,
    });
    setAsgTitle(""); setAsgDesc(""); setAsgDueDate(""); setAsgTypes(["file","text"]); setAsgMaxWords("");
    setShowAssignmentForm(false);
  };

  return (
    <div className="m-animate-fade-in">
      {/* Page header */}
      <div className="m-page-header">
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginBottom: "var(--space-1)" }}>
            <Link href="/content-creator/courses" style={{ color: "var(--violet-400)" }}>Courses</Link> / {course.title}
          </div>
          <h1>{course.title}</h1>
          <div style={{ display: "flex", gap: "var(--space-3)", alignItems: "center", marginTop: "var(--space-2)", flexWrap: "wrap" }}>
            <span className="m-badge violet">{enrolled} enrolled</span>
            <span className="m-badge muted">{courseLessons.length} lessons</span>
            <span className="m-badge muted">{quiz?.questions.length ?? 0} quiz Qs</span>
            <span className="m-badge muted">{courseAssessments.length} assessments</span>
            {avgRating && <span className="m-badge amber">★ {avgRating}</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="m-tab-group" style={{ marginBottom: "var(--space-6)" }}>
        <button className={`m-tab${tab === "lessons" ? " active" : ""}`} onClick={() => setTab("lessons")}>
          <Youtube size={13} style={{ display: "inline", marginRight: 4 }} /> Lessons
        </button>
        <button className={`m-tab${tab === "quiz" ? " active" : ""}`} onClick={() => setTab("quiz")}>
          <HelpCircle size={13} style={{ display: "inline", marginRight: 4 }} /> Quiz ({quiz?.questions.length ?? 0})
        </button>
        <button className={`m-tab${tab === "assessment" ? " active" : ""}`} onClick={() => setTab("assessment")}>
          <ClipboardList size={13} style={{ display: "inline", marginRight: 4 }} /> Assessments ({courseAssessments.length})
        </button>
        <button className={`m-tab${tab === "assignments" ? " active" : ""}`} onClick={() => setTab("assignments")}>
          <BookMarked size={13} style={{ display: "inline", marginRight: 4 }} /> Assignments ({courseAssignments.length})
        </button>
      </div>

      {/* ── LESSONS TAB ─────────────────────────────────────────── */}
      {tab === "lessons" && (
        <div className="m-sidebar-layout">
          {/* Left — lesson list */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-4)" }}>
              <span className="m-card-title" style={{ fontFamily: "var(--font-display)" }}>Lesson List</span>
              <button
                className="m-btn primary sm"
                style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
                onClick={() => { setEditingLesson(null); setLessonTitle(""); setLessonContent(""); setLessonVideo(""); setShowLessonForm(s => !s); }}
              >
                <Plus size={13} /> Add Lesson
              </button>
            </div>

            {/* Inline lesson form */}
            {showLessonForm && (
              <div className="m-card m-animate-slide-up" style={{ marginBottom: "var(--space-4)" }}>
                <div className="m-card-header">
                  <span className="m-card-title">{editingLesson ? "Edit Lesson" : "New Lesson"}</span>
                  <button className="m-btn ghost sm icon-btn" onClick={() => { setShowLessonForm(false); setEditingLesson(null); }}><X size={15} /></button>
                </div>
                <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div>
                    <label style={labelStyle}>Title *</label>
                    <input className="m-input" value={lessonTitle} onChange={e => setLessonTitle(e.target.value)} placeholder="e.g. Introduction to Recursion" />
                  </div>
                  <div>
                    <label style={labelStyle}>
                      <Youtube size={11} style={{ display: "inline", marginRight: 4, color: "#FF0000" }} />
                      YouTube Video URL
                    </label>
                    <input
                      className="m-input" value={lessonVideo}
                      onChange={e => setLessonVideo(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=…"
                    />
                    {lessonVideo && getYouTubeEmbedUrl(lessonVideo) && (
                      <div style={{ marginTop: "var(--space-3)", borderRadius: "var(--radius-lg)", overflow: "hidden", aspectRatio: "16/9" }}>
                        <iframe
                          src={getYouTubeEmbedUrl(lessonVideo)!}
                          style={{ width: "100%", height: "100%", border: "none" }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Preview"
                        />
                      </div>
                    )}
                    {lessonVideo && !getYouTubeEmbedUrl(lessonVideo) && (
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--rose-400)", marginTop: "var(--space-1)" }}>
                        ⚠ Invalid YouTube URL
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <textarea
                      className="m-input" style={{ height: 72, paddingTop: "var(--space-3)", resize: "vertical" }}
                      value={lessonContent} onChange={e => setLessonContent(e.target.value)}
                      placeholder="Brief overview of what this lesson covers…"
                    />
                  </div>
                </div>
                <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-2)" }}>
                  <button className="m-btn secondary sm" onClick={() => { setShowLessonForm(false); setEditingLesson(null); }}>Cancel</button>
                  <button
                    className="m-btn primary sm"
                    style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
                    onClick={handleAddLesson}
                    disabled={!lessonTitle.trim()}
                  >
                    <Save size={12} /> {editingLesson ? "Save Changes" : "Add Lesson"}
                  </button>
                </div>
              </div>
            )}

            {courseLessons.length === 0 && !showLessonForm && (
              <div className="m-empty" style={{ padding: "var(--space-10) 0" }}>
                <div className="m-empty-icon"><Youtube size={20} /></div>
                <div className="m-empty-title">No lessons yet</div>
                <div className="m-empty-desc">Add your first lesson with or without a YouTube video</div>
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {courseLessons.map((lesson, idx) => {
                const embedUrl = getYouTubeEmbedUrl(lesson.videoUrl ?? "");
                return (
                  <div key={lesson.id} className="m-card">
                    <div className="m-card-header" style={{ gap: "var(--space-2)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flex: 1, minWidth: 0 }}>
                        <GripVertical size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                        <span style={{
                          width: 22, height: 22, borderRadius: "50%", background: "rgba(102,85,211,0.2)",
                          color: "var(--violet-300)", display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 10, fontWeight: 700, flexShrink: 0,
                        }}>{idx + 1}</span>
                        <span style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {lesson.title}
                        </span>
                        {lesson.videoUrl && <Youtube size={13} style={{ color: "#FF0000", flexShrink: 0 }} />}
                      </div>
                      <div style={{ display: "flex", gap: "var(--space-1)", flexShrink: 0 }}>
                        <button className="m-btn ghost sm icon-btn" onClick={() => openEditLesson(lesson.id)}><Pencil size={12} /></button>
                        <button className="m-btn ghost sm icon-btn" style={{ color: "var(--rose-400)" }} onClick={() => removeLesson(lesson.id)}><Trash2 size={12} /></button>
                      </div>
                    </div>
                    {embedUrl && (
                      <div style={{ borderRadius: "0 0 var(--radius-xl) var(--radius-xl)", overflow: "hidden", aspectRatio: "16/9" }}>
                        <iframe
                          src={embedUrl}
                          style={{ width: "100%", height: "100%", border: "none" }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title={lesson.title}
                          loading="lazy"
                        />
                      </div>
                    )}
                    {lesson.content && !embedUrl && (
                      <div style={{ padding: "var(--space-3) var(--space-5) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--text-secondary)" }}>
                        {lesson.content}
                      </div>
                    )}
                    {lesson.content && embedUrl && (
                      <div style={{ padding: "var(--space-3) var(--space-5)", fontSize: "var(--text-xs)", color: "var(--text-muted)", borderTop: "1px solid var(--border-subtle)" }}>
                        {lesson.content}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — feedback */}
          <div className="m-card" style={{ alignSelf: "start", position: "sticky", top: "var(--space-4)" }}>
            <div className="m-card-header">
              <span className="m-card-title">Student Feedback</span>
              {avgRating && (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
                  <Star size={13} style={{ color: "var(--amber-300)", fill: "var(--amber-300)" }} />
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-sm)", color: "var(--text-primary)" }}>{avgRating}</span>
                </div>
              )}
            </div>
            <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)", maxHeight: 420, overflowY: "auto" }}>
              {courseFeedback.length === 0 && (
                <div style={{ textAlign: "center", padding: "var(--space-6) 0", color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>
                  Feedback appears here after students complete the course.
                </div>
              )}
              {courseFeedback.map(fb => (
                <div key={fb.id} style={{ padding: "var(--space-3)", background: "var(--bg-overlay)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-lg)" }}>
                  <div style={{ display: "flex", gap: 2, marginBottom: "var(--space-1)" }}>
                    {[1,2,3,4,5].map(n => (
                      <Star key={n} size={11} style={{ color: n <= fb.rating ? "var(--amber-300)" : "var(--ink-600)", fill: n <= fb.rating ? "var(--amber-300)" : "transparent" }} />
                    ))}
                  </div>
                  {fb.comment && <p style={{ fontSize: "var(--text-xs)", margin: 0 }}>{fb.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── QUIZ TAB ─────────────────────────────────────────────── */}
      {tab === "quiz" && (
        <div style={{ maxWidth: 720 }}>
          <div className="m-card" style={{ marginBottom: "var(--space-4)" }}>
            <div className="m-card-header">
              <div>
                <span className="m-card-title">Course Quiz</span>
                <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>
                  Auto-generated MCQ bank — students can practice anytime after enrolling
                </div>
              </div>
              {quiz && <span className="m-badge violet">{quiz.questions.length} questions</span>}
            </div>
            <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
              {(!quiz || quiz.questions.length === 0) && (
                <div style={{ textAlign: "center", padding: "var(--space-6) 0", color: "var(--text-muted)", fontSize: "var(--text-sm)" }}>
                  No questions yet. Add MCQ questions below.
                </div>
              )}
              {quiz?.questions.map((q, i) => (
                <QuestionCard
                  key={q.id} q={q} index={i}
                  onRemove={() => removeQuizQuestion(id, q.id)}
                />
              ))}
              <QuestionBuilder onAdd={q => addQuizQuestion(id, q)} />
            </div>
          </div>

          {/* Quiz preview stats */}
          {quiz && quiz.questions.length > 0 && (
            <div className="m-insight-panel">
              <h4>Quiz Summary</h4>
              <p>
                {quiz.questions.length} question{quiz.questions.length !== 1 ? "s" : ""} covering {course.title}.
                {" "}Students enrolled in this course ({enrolled}) can attempt the quiz at any time.
                {" "}Last updated: {new Date(quiz.updatedAt).toLocaleDateString()}.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ── ASSIGNMENTS TAB ─────────────────────────────────────── */}
      {tab === "assignments" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-6)" }}>
            <div>
              <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)" }}>Document Assignments</div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>
                Students submit either a written document or an uploaded file (.doc, .docx, .pdf, .txt)
              </div>
            </div>
            <button
              className="m-btn primary"
              style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
              onClick={() => setShowAssignmentForm(true)}
            >
              <Plus size={14} /> New Assignment
            </button>
          </div>

          {/* Create form modal */}
          {showAssignmentForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
              <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 540, border: "1px solid var(--border-light)" }}>
                <div className="m-card-header">
                  <span className="m-card-title">Create Assignment</span>
                  <button className="m-btn ghost sm icon-btn" onClick={() => setShowAssignmentForm(false)}><X size={16} /></button>
                </div>
                <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div>
                    <label style={labelStyle}>Title *</label>
                    <input className="m-input" value={asgTitle} onChange={e => setAsgTitle(e.target.value)} placeholder="e.g. Python Memory Management Write-up" />
                  </div>
                  <div>
                    <label style={labelStyle}>Description / Instructions</label>
                    <textarea
                      className="m-input" style={{ height: 90, paddingTop: "var(--space-3)", resize: "vertical" }}
                      value={asgDesc} onChange={e => setAsgDesc(e.target.value)}
                      placeholder="Explain what students need to write about and what to include…"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}><Calendar size={10} style={{ display:"inline", marginRight:4 }} />Due Date *</label>
                    <input className="m-input" type="date" value={asgDueDate} onChange={e => setAsgDueDate(e.target.value)} />
                  </div>

                  {/* Submission type */}
                  <div>
                    <label style={labelStyle}>Allowed Submission Types *</label>
                    <div style={{ display: "flex", gap: "var(--space-3)" }}>
                      {(["file","text"] as const).map(t => (
                        <label key={t} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", cursor: "pointer", fontSize: "var(--text-sm)", color: "var(--text-primary)" }}>
                          <input
                            type="checkbox"
                            checked={asgTypes.includes(t)}
                            onChange={() => {
                              setAsgTypes(prev =>
                                prev.includes(t)
                                  ? prev.filter(x => x !== t)
                                  : [...prev, t]
                              );
                            }}
                            style={{ accentColor: "var(--violet-400)", width: 15, height: 15 }}
                          />
                          {t === "file"
                            ? <><Paperclip size={13} style={{ color: "var(--violet-300)" }} /> Upload Document (.doc, .docx, .pdf, .txt)</>
                            : <><PenLine size={13} style={{ color: "var(--violet-300)" }} /> Write Online (rich text editor)</>}
                        </label>
                      ))}
                    </div>
                    {asgTypes.length === 0 && (
                      <div style={{ fontSize: "var(--text-xs)", color: "var(--rose-400)", marginTop: "var(--space-1)" }}>
                        Select at least one submission type
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={labelStyle}>Word Limit (optional — for written submissions)</label>
                    <input
                      className="m-input" type="number" min={50} max={5000}
                      value={asgMaxWords} onChange={e => setAsgMaxWords(e.target.value)}
                      placeholder="e.g. 600  (leave blank for no limit)"
                    />
                  </div>
                </div>
                <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
                  <button className="m-btn secondary" onClick={() => setShowAssignmentForm(false)}>Cancel</button>
                  <button
                    className="m-btn primary"
                    style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
                    onClick={handleCreateAssignment}
                    disabled={!asgTitle.trim() || !asgDueDate || asgTypes.length === 0}
                  >
                    <Save size={12} /> Create Assignment
                  </button>
                </div>
              </div>
            </div>
          )}

          {courseAssignments.length === 0 && !showAssignmentForm && (
            <div className="m-empty">
              <div className="m-empty-icon"><BookMarked size={22} /></div>
              <div className="m-empty-title">No assignments yet</div>
              <div className="m-empty-desc">
                Create document-based assignments. Students can submit a file upload (.doc, .docx, .pdf) or write directly online.
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
            {courseAssignments.map(asg => {
              const subCount  = submissions.filter(s => s.assignmentId === asg.id).length;
              const due       = new Date(asg.dueDate);
              const now       = new Date();
              const diffDays  = Math.ceil((due.getTime() - now.getTime()) / 86_400_000);
              const overdue   = diffDays < 0;
              const dueSoon   = !overdue && diffDays <= 3;

              return (
                <div key={asg.id} className="m-card">
                  <div className="m-card-header">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", flexWrap: "wrap" }}>
                        <span className="m-card-title">{asg.title}</span>
                        <span className={`m-badge ${overdue ? "rose" : dueSoon ? "amber" : "muted"}`}>
                          {overdue ? "Overdue" : dueSoon ? `Due in ${diffDays}d` : due.toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" })}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "var(--space-3)", marginTop: "var(--space-1)", flexWrap: "wrap" }}>
                        {asg.submissionTypes.map(t => (
                          <span key={t} style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                            {t === "file" ? <><Paperclip size={11} /> File Upload</> : <><PenLine size={11} /> Write Online</>}
                          </span>
                        ))}
                        {asg.maxWords && (
                          <span style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                            · max {asg.maxWords} words
                          </span>
                        )}
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--violet-300)" }}>
                          <FileText size={11} style={{ display: "inline", marginRight: 3 }} />
                          {subCount} submission{subCount !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                    <button
                      className="m-btn ghost sm icon-btn"
                      style={{ color: "var(--rose-400)", flexShrink: 0 }}
                      onClick={() => removeAssignmentItem(asg.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {asg.description && (
                    <div style={{ padding: "var(--space-3) var(--space-5) var(--space-4)", fontSize: "var(--text-sm)", color: "var(--text-muted)", borderTop: "1px solid var(--border-subtle)" }}>
                      {asg.description}
                    </div>
                  )}

                  {/* Submissions from students */}
                  {subCount > 0 && (
                    <div style={{ padding: "var(--space-3) var(--space-5) var(--space-4)", borderTop: "1px solid var(--border-subtle)" }}>
                      <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: "var(--space-3)" }}>
                        Student Submissions ({subCount})
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
                        {submissions.filter(s => s.assignmentId === asg.id).map((sub, i) => (
                          <div key={sub.id} style={{
                            display: "flex", alignItems: "center", gap: "var(--space-3)",
                            padding: "var(--space-2) var(--space-3)", borderRadius: "var(--radius-md)",
                            background: "var(--bg-overlay)", border: "1px solid var(--border-subtle)",
                          }}>
                            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "rgba(102,85,211,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "var(--violet-300)", flexShrink: 0 }}>
                              {i + 1}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-primary)", fontWeight: 500 }}>
                                {sub.type === "file"
                                  ? <><Paperclip size={11} style={{ display: "inline", marginRight: 4 }} />{sub.fileName}</>
                                  : <><PenLine size={11} style={{ display: "inline", marginRight: 4 }} />{sub.wordCount} words written</>}
                              </div>
                              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                                {new Date(sub.submittedAt).toLocaleDateString()}
                              </div>
                            </div>
                            <span className={`m-badge ${sub.status === "graded" ? "sage" : sub.status === "reviewed" ? "amber" : "muted"}`} style={{ flexShrink: 0 }}>
                              {sub.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── ASSESSMENT TAB ───────────────────────────────────────── */}
      {tab === "assessment" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "var(--space-6)" }}>
            <div>
              <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--text-primary)" }}>Online Assessments</div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", marginTop: 2 }}>Timed, graded assessments with pass/fail thresholds</div>
            </div>
            <button
              className="m-btn primary"
              style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
              onClick={() => setShowAssessmentForm(true)}
            >
              <Plus size={14} /> New Assessment
            </button>
          </div>

          {/* Assessment form modal */}
          {showAssessmentForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)" }}>
              <div className="m-card m-animate-slide-up" style={{ width: "100%", maxWidth: 500, border: "1px solid var(--border-light)" }}>
                <div className="m-card-header">
                  <span className="m-card-title">Create Assessment</span>
                  <button className="m-btn ghost sm icon-btn" onClick={() => setShowAssessmentForm(false)}><X size={16} /></button>
                </div>
                <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
                  <div>
                    <label style={labelStyle}>Title *</label>
                    <input className="m-input" value={assessmentTitle} onChange={e => setAssessmentTitle(e.target.value)} placeholder="e.g. Module 1 Final Assessment" />
                  </div>
                  <div>
                    <label style={labelStyle}>Description</label>
                    <textarea className="m-input" style={{ height: 64, paddingTop: "var(--space-3)", resize: "vertical" }} value={assessmentDesc} onChange={e => setAssessmentDesc(e.target.value)} placeholder="Instructions for students…" />
                  </div>
                  <div className="m-two-col" style={{ gap: "var(--space-4)" }}>
                    <div>
                      <label style={labelStyle}><Clock size={10} style={{ display: "inline", marginRight: 4 }} />Time Limit (min)</label>
                      <input className="m-input" type="number" min={5} max={180} value={assessmentTime} onChange={e => setAssessmentTime(Number(e.target.value))} />
                    </div>
                    <div>
                      <label style={labelStyle}><Target size={10} style={{ display: "inline", marginRight: 4 }} />Passing Score (%)</label>
                      <input className="m-input" type="number" min={1} max={100} value={assessmentPass} onChange={e => setAssessmentPass(Number(e.target.value))} />
                    </div>
                  </div>
                </div>
                <div className="m-card-footer" style={{ display: "flex", justifyContent: "flex-end", gap: "var(--space-3)" }}>
                  <button className="m-btn secondary" onClick={() => setShowAssessmentForm(false)}>Cancel</button>
                  <button
                    className="m-btn primary"
                    style={{ background: "var(--violet-400)", borderColor: "var(--violet-400)" }}
                    onClick={handleCreateAssessment}
                    disabled={!assessmentTitle.trim()}
                  >
                    Create
                  </button>
                </div>
              </div>
            </div>
          )}

          {courseAssessments.length === 0 && !showAssessmentForm && (
            <div className="m-empty">
              <div className="m-empty-icon"><ClipboardList size={22} /></div>
              <div className="m-empty-title">No assessments yet</div>
              <div className="m-empty-desc">Create a timed online assessment with MCQ questions and a pass/fail threshold.</div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
            {courseAssessments.map(assessment => {
              const attemptCount   = attempts.filter(a => a.assessmentId === assessment.id).length;
              const passCount      = attempts.filter(a => a.assessmentId === assessment.id && a.passed).length;
              const avgScore       = attemptCount
                ? (attempts.filter(a => a.assessmentId === assessment.id).reduce((s, a) => s + a.score, 0) / attemptCount).toFixed(0)
                : null;

              return (
                <div key={assessment.id} className="m-card">
                  <div className="m-card-header">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-1)" }}>
                        <span className="m-card-title">{assessment.title}</span>
                        <span className={`m-badge ${assessment.status === "published" ? "sage" : "muted"}`}>
                          {assessment.status === "published" ? <><Eye size={9} /> Published</> : <><EyeOff size={9} /> Draft</>}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap" }}>
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                          <Clock size={11} /> {assessment.timeLimitMinutes} min
                        </span>
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                          <Target size={11} /> Pass: {assessment.passingScorePct}%
                        </span>
                        <span style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>
                          {assessment.questions.length} questions
                        </span>
                        {attemptCount > 0 && (
                          <span style={{ fontSize: "var(--text-xs)", color: "var(--sage-400)" }}>
                            {attemptCount} attempts · {passCount} passed · avg {avgScore}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "var(--space-2)" }}>
                      <button
                        className="m-btn secondary sm"
                        onClick={() => updateAssessment(assessment.id, { status: assessment.status === "draft" ? "published" : "draft" })}
                      >
                        {assessment.status === "draft" ? <><Eye size={12} /> Publish</> : <><EyeOff size={12} /> Unpublish</>}
                      </button>
                      <button
                        className="m-btn ghost sm icon-btn"
                        style={{ color: "var(--rose-400)" }}
                        onClick={() => removeAssessment(assessment.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {assessment.description && (
                    <div style={{ padding: "var(--space-3) var(--space-5)", fontSize: "var(--text-sm)", color: "var(--text-muted)", borderBottom: "1px solid var(--border-subtle)" }}>
                      {assessment.description}
                    </div>
                  )}

                  <div className="m-card-body" style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
                    <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em" }}>
                      Questions ({assessment.questions.length})
                    </div>
                    {assessment.questions.map((q, i) => (
                      <QuestionCard
                        key={q.id} q={q} index={i}
                        onRemove={() => removeAssessmentQuestion(assessment.id, q.id)}
                      />
                    ))}
                    <QuestionBuilder onAdd={q => addAssessmentQuestion(assessment.id, q)} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
