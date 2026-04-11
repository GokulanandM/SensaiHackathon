"use client";

import { useState, useEffect, useRef, use } from "react";
import { useRouter } from "next/navigation";
import { useCourseStore } from "@/context/CourseContext";
import { getYouTubeEmbedUrl } from "@/lib/courseStore";
import type { Lesson, Quiz, Assessment } from "@/lib/courseStore";
import {
  ChevronRight, Search, Calendar, Trophy, Star, ClipboardList,
  BookOpen, HelpCircle, Play, Volume2, Maximize2, Settings,
  Monitor, ArrowLeft, BookMarked, CheckCircle2, Clock, Target,
  Captions, PictureInPicture2, Youtube, X, ChevronDown,
} from "lucide-react";

const STUDENT_ID = "current_student";
const TITLE_H    = 52;
const META_H     = 48;
const HEADER_H   = TITLE_H + META_H;

// ── Active item discriminated union ─────────────────────────────
type ActiveItem =
  | { kind: "lesson";     lesson: Lesson     }
  | { kind: "quiz";       quiz: Quiz         }
  | { kind: "assessment"; assessment: Assessment }
  | null;

// ── Left panel chapter accordion ───────────────────────────────
function ChapterRow({
  title, progress, open, onClick, children,
}: {
  title: string; progress: number; open: boolean;
  onClick: () => void; children: React.ReactNode;
}) {
  return (
    <div style={{ borderBottom: "1px solid #eeeeee" }}>
      <div
        onClick={onClick}
        style={{
          padding: "14px 16px", display: "flex", alignItems: "center",
          justifyContent: "space-between", cursor: "pointer", background: "#ffffff",
          userSelect: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ChevronRight
            size={16}
            style={{
              color: "#424242", flexShrink: 0,
              transform: open ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 200ms ease",
            }}
          />
          <span style={{ fontSize: 14, fontWeight: 600, color: "#212121" }}>{title}</span>
        </div>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          border: `2px solid ${progress === 100 ? "#43a047" : "#e0e0e0"}`,
          background: "#ffffff", fontSize: 11, fontWeight: 600,
          color: progress === 100 ? "#43a047" : "#757575",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          {progress}%
        </div>
      </div>
      <div style={{
        maxHeight: open ? 2000 : 0, overflow: "hidden",
        transition: "max-height 300ms ease",
      }}>
        {children}
      </div>
    </div>
  );
}

// ── Sub-section label row ───────────────────────────────────────
function SectionRow({
  title, open, onClick, children,
}: {
  title: string; open: boolean; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <>
      <div
        onClick={onClick}
        style={{
          padding: "8px 16px 8px 32px", display: "flex", alignItems: "center",
          justifyContent: "space-between", cursor: "pointer",
          fontSize: 13, fontWeight: 500, color: "#424242", background: "#fafafa",
          borderBottom: "1px solid #f0f0f0",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <ChevronDown
            size={13}
            style={{
              color: "#757575", flexShrink: 0,
              transform: open ? "rotate(0deg)" : "rotate(-90deg)",
              transition: "transform 200ms ease",
            }}
          />
          {title}
        </div>
      </div>
      <div style={{
        maxHeight: open ? 2000 : 0, overflow: "hidden",
        transition: "max-height 300ms ease",
      }}>
        {children}
      </div>
    </>
  );
}

// ── Lesson item in left panel ───────────────────────────────────
function LessonRow({
  label, isActive, isCompleted, isInProgress,
  duration, startDate, onClick,
}: {
  label: string; isActive: boolean; isCompleted: boolean; isInProgress: boolean;
  duration?: string; startDate?: string; onClick: () => void;
}) {
  const dotColor = isCompleted ? "#43a047" : isInProgress ? "#1565c0" : "#bdbdbd";
  return (
    <div
      onClick={onClick}
      style={{
        padding: "10px 16px 10px 48px", cursor: "pointer",
        borderLeft: isActive ? "3px solid #1565c0" : "3px solid transparent",
        background: isActive ? "#e3f2fd" : "#ffffff",
        transition: "background 0.15s ease",
      }}
      onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "#f5f5f5"; }}
      onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = "#ffffff"; }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{
          width: 10, height: 10, borderRadius: "50%", background: dotColor,
          flexShrink: 0, marginRight: 10,
        }} />
        <span style={{
          fontSize: 13, fontWeight: 500,
          color: isActive ? "#1565c0" : "#212121",
        }}>
          {label}
        </span>
      </div>
      {(duration || startDate) && (
        <div style={{ marginTop: 4, marginLeft: 20, fontSize: 11, color: "#9e9e9e" }}>
          {duration && <>Video : {duration}</>}
          {duration && startDate && <>&nbsp;&nbsp;&nbsp;</>}
          {startDate && <>Start : {startDate}</>}
        </div>
      )}
    </div>
  );
}

// ── Right panel: video player ───────────────────────────────────
function VideoPanel({ lesson }: { lesson: Lesson }) {
  const embedUrl = getYouTubeEmbedUrl(lesson.videoUrl ?? "");
  const [scrub, setScrub] = useState(0);

  if (embedUrl) {
    return (
      <div style={{ margin: "20px 24px" }}>
        {/* Section title */}
        <div style={{
          background: "#ffffff", padding: "16px 24px", marginBottom: 0,
          fontSize: 16, fontWeight: 600, color: "#212121",
          borderBottom: "1px solid #e0e0e0", borderRadius: "10px 10px 0 0",
        }}>
          {lesson.title}
        </div>
        {/* Actual YouTube iframe */}
        <div style={{
          borderRadius: "0 0 10px 10px", overflow: "hidden",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          aspectRatio: "16/9", position: "relative",
        }}>
          <iframe
            src={embedUrl}
            style={{ width: "100%", height: "100%", border: 0, display: "block" }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            title={lesson.title}
            loading="lazy"
          />
        </div>
        {lesson.content && (
          <div style={{
            background: "#ffffff", borderRadius: 10, marginTop: 16,
            padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}>
            <p style={{ fontSize: 13, color: "#424242", lineHeight: 1.7 }}>{lesson.content}</p>
          </div>
        )}
      </div>
    );
  }

  // No YouTube URL — styled placeholder player
  return (
    <div style={{ margin: "20px 24px" }}>
      <div style={{
        background: "#f3f4ff", padding: "16px 24px",
        fontSize: 16, fontWeight: 600, color: "#212121",
        borderBottom: "1px solid #e0e0e0", borderRadius: "10px 10px 0 0",
      }}>
        {lesson.title}
      </div>
      <div style={{
        borderRadius: "0 0 10px 10px", overflow: "hidden",
        boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
        background: "#1a0533", aspectRatio: "16/9", position: "relative",
      }}>
        {/* Gradient background */}
        <div style={{
          background: "linear-gradient(135deg, #6a1b4d 0%, #1a0533 60%, #3b0a6b 100%)",
          width: "100%", height: "100%", display: "flex",
          flexDirection: "column", alignItems: "center", justifyContent: "center",
        }}>
          {/* Branding watermark */}
          <div style={{
            position: "absolute", top: 12, right: 16,
            fontSize: 15, color: "#ffffff", fontWeight: 700,
            letterSpacing: 1, opacity: 0.9,
          }}>
            SensAI
          </div>

          {/* Play icon */}
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12,
          }}>
            <Play size={28} style={{ color: "#fff", marginLeft: 4 }} />
          </div>
          <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>
            {lesson.videoUrl ? "Loading video…" : "No video attached"}
          </span>
        </div>

        {/* Video controls bar */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0, height: 44,
          background: "linear-gradient(to top, rgba(0,0,0,0.85), transparent)",
          display: "flex", alignItems: "center", padding: "0 12px", gap: 10,
        }}>
          <button style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 18, padding: 0 }}>
            <Play size={18} />
          </button>
          <span style={{
            background: "rgba(0,0,0,0.6)", borderRadius: 4,
            padding: "2px 6px", fontSize: 11, color: "#fff",
          }}>0:00</span>
          <input
            type="range" min={0} max={100} value={scrub}
            onChange={e => setScrub(Number(e.target.value))}
            style={{ flex: 1, height: 3, accentColor: "#ffffff", cursor: "pointer" }}
          />
          <div style={{ display: "flex", gap: 12, color: "#fff" }}>
            <Volume2 size={16} style={{ cursor: "pointer" }} />
            <Captions size={16} style={{ cursor: "pointer" }} />
            <Settings size={16} style={{ cursor: "pointer" }} />
            <PictureInPicture2 size={16} style={{ cursor: "pointer" }} />
            <Maximize2 size={16} style={{ cursor: "pointer" }} />
          </div>
        </div>
      </div>

      {lesson.content && (
        <div style={{
          background: "#ffffff", borderRadius: 10, marginTop: 16,
          padding: "16px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        }}>
          <p style={{ fontSize: 13, color: "#424242", lineHeight: 1.7 }}>{lesson.content}</p>
        </div>
      )}
    </div>
  );
}

// ── Right panel: quiz viewer ────────────────────────────────────
function QuizPanel({ quiz, onMark }: { quiz: Quiz; onMark: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(quiz.questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);

  const score = submitted
    ? Math.round(answers.filter((a, i) => a === quiz.questions[i].correctIndex).length / quiz.questions.length * 100)
    : 0;

  return (
    <div style={{ margin: "20px 24px" }}>
      <div style={{
        background: "#f3f4ff", padding: "16px 24px",
        fontSize: 16, fontWeight: 600, color: "#212121",
        borderBottom: "1px solid #e0e0e0", borderRadius: "10px 10px 0 0",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <HelpCircle size={18} style={{ color: "#5c6bc0" }} />
        {quiz.title}
        <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 500, color: "#757575" }}>
          {quiz.questions.length} question{quiz.questions.length !== 1 ? "s" : ""} · Practice · No time limit
        </span>
      </div>
      <div style={{
        background: "#ffffff", borderRadius: "0 0 10px 10px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)", padding: "20px 24px",
        display: "flex", flexDirection: "column", gap: 20,
      }}>
        {submitted ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{score >= 70 ? "🎉" : "📚"}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: score >= 70 ? "#43a047" : "#e53935" }}>{score}%</div>
            <div style={{ fontSize: 14, color: "#757575", marginTop: 6 }}>
              {answers.filter((a, i) => a === quiz.questions[i].correctIndex).length} / {quiz.questions.length} correct
            </div>
            <button
              onClick={() => { setAnswers(Array(quiz.questions.length).fill(null)); setSubmitted(false); }}
              style={{
                marginTop: 20, background: "#1565c0", color: "#fff",
                border: "none", borderRadius: 8, padding: "10px 24px",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            {quiz.questions.map((q, qi) => (
              <div key={q.id}>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#212121", marginBottom: 10 }}>
                  Q{qi + 1}. {q.question}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => setAnswers(a => { const n = [...a]; n[qi] = oi; return n; })}
                      style={{
                        textAlign: "left", padding: "10px 14px", borderRadius: 8,
                        border: answers[qi] === oi ? "2px solid #1565c0" : "1.5px solid #e0e0e0",
                        background: answers[qi] === oi ? "#e3f2fd" : "#fafafa",
                        fontSize: 13, color: answers[qi] === oi ? "#1565c0" : "#424242",
                        cursor: "pointer", fontWeight: answers[qi] === oi ? 600 : 400,
                        transition: "all 150ms",
                      }}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={() => { setSubmitted(true); onMark(); }}
              disabled={answers.some(a => a === null)}
              style={{
                background: answers.some(a => a === null) ? "#e0e0e0" : "#1565c0",
                color: answers.some(a => a === null) ? "#9e9e9e" : "#fff",
                border: "none", borderRadius: 8, padding: "12px 28px",
                fontSize: 13, fontWeight: 600, cursor: answers.some(a => a === null) ? "not-allowed" : "pointer",
                alignSelf: "flex-start",
              }}
            >
              Submit Quiz
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Right panel: assessment viewer ─────────────────────────────
function AssessmentPanel({ assessment, onMark }: { assessment: Assessment; onMark: () => void }) {
  const { submitAttempt } = useCourseStore();
  const [answers, setAnswers] = useState<(number | null)[]>(Array(assessment.questions.length).fill(null));
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [passed, setPassed] = useState(false);

  const handleSubmit = () => {
    const correct = answers.reduce<number>((s, a, i) => s + (a === assessment.questions[i].correctIndex ? 1 : 0), 0);
    const pct = Math.round(correct / assessment.questions.length * 100);
    const pass = pct >= (assessment.passingScorePct ?? (assessment as unknown as { passMark?: number }).passMark ?? 60);
    setScore(pct); setPassed(pass); setSubmitted(true);
    submitAttempt({
      assessmentId: assessment.id, courseId: assessment.courseId,
      studentId: STUDENT_ID, answers: answers as number[],
      score: pct, passed: pass, startedAt: new Date().toISOString(),
    });
    if (pass) onMark();
  };

  const passMark = assessment.passingScorePct ?? (assessment as unknown as { passMark?: number }).passMark ?? 60;

  return (
    <div style={{ margin: "20px 24px" }}>
      <div style={{
        background: "#f3f4ff", padding: "16px 24px",
        fontSize: 16, fontWeight: 600, color: "#212121",
        borderBottom: "1px solid #e0e0e0", borderRadius: "10px 10px 0 0",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <ClipboardList size={18} style={{ color: "#5c6bc0" }} />
        {assessment.title}
        <div style={{ marginLeft: "auto", display: "flex", gap: 16, fontSize: 12, fontWeight: 500, color: "#757575" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Clock size={12} /> {assessment.timeLimitMinutes ?? (assessment as unknown as { timeLimitMins?: number }).timeLimitMins} min
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Target size={12} /> Pass: {passMark}%
          </span>
          <span>{assessment.questions.length} Qs</span>
        </div>
      </div>
      <div style={{
        background: "#ffffff", borderRadius: "0 0 10px 10px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)", padding: "20px 24px",
        display: "flex", flexDirection: "column", gap: 20,
      }}>
        {submitted ? (
          <div style={{ textAlign: "center", padding: "32px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{passed ? "🏆" : "📖"}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: passed ? "#43a047" : "#e53935" }}>{score}%</div>
            <div style={{ fontSize: 14, color: passed ? "#43a047" : "#e53935", fontWeight: 600, marginTop: 4 }}>
              {passed ? "Passed!" : `Failed — need ${passMark}%`}
            </div>
            <button
              onClick={() => { setAnswers(Array(assessment.questions.length).fill(null)); setSubmitted(false); }}
              style={{
                marginTop: 20, background: "#1565c0", color: "#fff",
                border: "none", borderRadius: 8, padding: "10px 24px",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}
            >
              Retry Assessment
            </button>
          </div>
        ) : (
          <>
            {assessment.description && (
              <p style={{ fontSize: 13, color: "#757575", padding: "12px 14px", background: "#fafafa", borderRadius: 8 }}>
                {assessment.description}
              </p>
            )}
            {assessment.questions.map((q, qi) => (
              <div key={q.id}>
                <p style={{ fontSize: 13, fontWeight: 600, color: "#212121", marginBottom: 10 }}>
                  Q{qi + 1}. {q.question}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {q.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => setAnswers(a => { const n = [...a]; n[qi] = oi; return n; })}
                      style={{
                        textAlign: "left", padding: "10px 14px", borderRadius: 8,
                        border: answers[qi] === oi ? "2px solid #1565c0" : "1.5px solid #e0e0e0",
                        background: answers[qi] === oi ? "#e3f2fd" : "#fafafa",
                        fontSize: 13, color: answers[qi] === oi ? "#1565c0" : "#424242",
                        cursor: "pointer", fontWeight: answers[qi] === oi ? 600 : 400,
                        transition: "all 150ms",
                      }}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button
              onClick={handleSubmit}
              disabled={answers.some(a => a === null)}
              style={{
                background: answers.some(a => a === null) ? "#e0e0e0" : "#1565c0",
                color: answers.some(a => a === null) ? "#9e9e9e" : "#fff",
                border: "none", borderRadius: 8, padding: "12px 28px",
                fontSize: 13, fontWeight: 600,
                cursor: answers.some(a => a === null) ? "not-allowed" : "pointer",
                alignSelf: "flex-start",
              }}
            >
              Submit Assessment
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ── Empty right panel ───────────────────────────────────────────
function EmptyPanel({ courseName }: { courseName: string }) {
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 16,
      padding: 40,
    }}>
      <div style={{
        width: 80, height: 80, borderRadius: "50%",
        background: "#e8eaf6", display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <BookOpen size={36} style={{ color: "#9fa8da" }} />
      </div>
      <p style={{ fontSize: 16, fontWeight: 600, color: "#424242" }}>{courseName}</p>
      <p style={{ fontSize: 13, color: "#9e9e9e", textAlign: "center", maxWidth: 320 }}>
        No lessons or content added to this course yet. Check back soon or ask your content creator.
      </p>
    </div>
  );
}

// ── Main Learn Page ─────────────────────────────────────────────
export default function CourseLearnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: courseId } = use(params);
  const router = useRouter();
  const {
    courses, lessons, quizzes, assessments, enrollments,
  } = useCourseStore();

  const course        = courses.find(c => c.id === courseId);
  const enrollment    = enrollments.find(e => e.courseId === courseId && e.studentId === STUDENT_ID);
  const courseLessons = lessons.filter(l => l.courseId === courseId).sort((a, b) => a.order - b.order);
  const courseQuiz    = quizzes.find(q => q.courseId === courseId);
  const courseAsmts   = assessments.filter(a => a.courseId === courseId && a.status === "published");

  const [search, setSearch] = useState("");
  const [active, setActive] = useState<ActiveItem>(null);
  const [viewed, setViewed] = useState<Set<string>>(new Set());
  const [openCh, setOpenCh] = useState<Record<string, boolean>>({
    lessons: true, quiz: true, assessments: true,
  });
  const [openSec, setOpenSec] = useState<Record<string, boolean>>({
    "video-lessons": true, "text-lessons": true, "quiz-section": true, "asmt-section": true,
  });

  // Auto-select first available content
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    if (courseLessons.length > 0) {
      setActive({ kind: "lesson", lesson: courseLessons[0] });
      setViewed(new Set([courseLessons[0].id]));
    } else if (courseQuiz) {
      setActive({ kind: "quiz", quiz: courseQuiz });
    } else if (courseAsmts.length > 0) {
      setActive({ kind: "assessment", assessment: courseAsmts[0] });
    }
  }, [courseLessons, courseQuiz, courseAsmts]);

  if (!course) {
    return (
      <div style={{
        position: "fixed", inset: 0, zIndex: 50, background: "#f0f2f5",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16,
      }}>
        <BookOpen size={48} style={{ color: "#bdbdbd" }} />
        <p style={{ fontSize: 14, color: "#616161" }}>Course not found.</p>
        <button
          onClick={() => router.push("/student/courses")}
          style={{
            background: "#1a237e", color: "#fff", border: "none", borderRadius: 8,
            padding: "10px 24px", fontSize: 13, fontWeight: 600, cursor: "pointer",
          }}
        >
          ← Back to Courses
        </button>
      </div>
    );
  }

  // Progress calculation
  const totalItems = courseLessons.length + (courseQuiz ? 1 : 0) + courseAsmts.length;
  const progressPct = totalItems ? Math.round((viewed.size / totalItems) * 100) : 0;

  const markViewed = (id: string) => setViewed(v => { const n = new Set(v); n.add(id); return n; });

  const selectLesson = (lesson: Lesson) => {
    setActive({ kind: "lesson", lesson });
    markViewed(lesson.id);
  };
  const selectQuiz = (quiz: Quiz) => {
    setActive({ kind: "quiz", quiz });
  };
  const selectAsmt = (asmt: Assessment) => {
    setActive({ kind: "assessment", assessment: asmt });
  };
  const toggleCh  = (k: string) => setOpenCh(o => ({ ...o, [k]: !o[k] }));
  const toggleSec = (k: string) => setOpenSec(o => ({ ...o, [k]: !o[k] }));

  // Filtered lessons for search
  const videoLessons = courseLessons.filter(l =>
    l.videoUrl && l.title.toLowerCase().includes(search.toLowerCase())
  );
  const textLessons = courseLessons.filter(l =>
    !l.videoUrl && l.title.toLowerCase().includes(search.toLowerCase())
  );
  const allFilteredLessons = courseLessons.filter(l =>
    l.title.toLowerCase().includes(search.toLowerCase())
  );

  // Chapter progress counters
  const lessonProg  = courseLessons.length ? Math.round(courseLessons.filter(l => viewed.has(l.id)).length / courseLessons.length * 100) : 0;
  const quizProg    = courseQuiz    ? (viewed.has("quiz-" + courseQuiz.id) ? 100 : 0)    : 0;
  const asmtProg    = courseAsmts.length ? Math.round(courseAsmts.filter(a => viewed.has("asmt-" + a.id)).length / courseAsmts.length * 100) : 0;

  // Metadata derived values
  const startDate = new Date(course.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const endDateObj = new Date(course.createdAt);
  endDateObj.setDate(endDateObj.getDate() + 90);
  const endDate = endDateObj.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const testsCount = courseAsmts.length;
  const badgesEarned = courseAsmts.filter(a => viewed.has("asmt-" + a.id)).length;
  const quizCount = courseQuiz ? courseQuiz.questions.length : 0;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 50, background: "#f0f2f5",
      display: "flex", flexDirection: "column", fontFamily: "inherit",
    }}>
      {/* ── HEADER ─────────────────────────────────────────────── */}
      <div style={{ flexShrink: 0 }}>
        {/* Title bar */}
        <div style={{
          background: "#1a237e", padding: "12px 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: TITLE_H,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
            {/* Back button */}
            <button
              onClick={() => router.push("/student/courses")}
              style={{
                background: "rgba(255,255,255,0.12)", border: "none",
                borderRadius: 6, width: 28, height: 28, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", marginRight: 12,
              }}
              title="Back to Courses"
            >
              <ArrowLeft size={14} />
            </button>
            {/* Icon */}
            <div style={{
              width: 28, height: 28, borderRadius: 6, background: "#7c4dff",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, color: "#fff", flexShrink: 0, marginRight: 12,
            }}>
              {course.title[0]}
            </div>
            <span style={{ color: "#ffffff", fontSize: 16, fontWeight: 600 }}>
              {course.title}
            </span>
          </div>

          {/* Progress bar */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, width: 300 }}>
            <div style={{
              flex: 1, height: 6, borderRadius: 3,
              background: "rgba(255,255,255,0.3)", overflow: "hidden",
            }}>
              <div style={{
                width: `${progressPct}%`, height: "100%",
                background: "#ffffff", borderRadius: 3,
                transition: "width 400ms ease",
              }} />
            </div>
            <span style={{ color: "#ffffff", fontSize: 13, minWidth: 30, textAlign: "right" }}>
              {progressPct}%
            </span>
          </div>
        </div>

        {/* Metadata bar */}
        <div style={{
          background: "#ffffff", borderBottom: "1px solid #e0e0e0",
          padding: "0 24px", height: META_H,
          display: "flex", alignItems: "center", gap: 0, overflowX: "auto",
        }}>
          {[
            {
              icon: <Calendar size={18} style={{ color: "#757575" }} />,
              label: "Start Date",
              value: startDate,
              valueStyle: { color: "#43a047", fontWeight: 600 },
            },
            {
              icon: <Calendar size={18} style={{ color: "#757575" }} />,
              label: "End Date",
              value: endDate,
              valueStyle: { color: "#e53935", fontWeight: 600 },
            },
            {
              icon: <Trophy size={18} style={{ color: "#757575" }} />,
              label: "Badges",
              value: String(badgesEarned),
              valueStyle: { color: "#1a237e", fontWeight: 700 },
            },
            {
              icon: <Star size={18} style={{ color: "#757575" }} />,
              label: "Super Badges",
              value: String(quizCount > 0 ? (viewed.has("quiz-" + (courseQuiz?.id ?? "")) ? 1 : 0) : 0),
              valueStyle: { color: "#1a237e", fontWeight: 700 },
            },
            {
              icon: <ClipboardList size={18} style={{ color: "#757575" }} />,
              label: "Tests",
              value: String(testsCount),
              valueStyle: { color: "#1a237e", fontWeight: 700 },
            },
            {
              icon: <BookMarked size={18} style={{ color: "#757575" }} />,
              label: "Lessons",
              value: String(courseLessons.length),
              valueStyle: { color: "#1a237e", fontWeight: 700 },
            },
          ].map((item, i, arr) => (
            <div key={item.label} style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "0 20px", height: "100%", flexShrink: 0,
              borderRight: i < arr.length - 1 ? "1px solid #e0e0e0" : "none",
              fontSize: 13, color: "#424242",
            }}>
              {item.icon}
              <span style={{ color: "#424242", fontWeight: 400 }}>{item.label}</span>
              <span style={item.valueStyle}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── BODY ───────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        {/* ── LEFT PANEL ─────────────────────────────────────── */}
        <div style={{
          width: "30%", minWidth: 280, background: "#ffffff",
          borderRight: "1px solid #e0e0e0", overflowY: "auto",
          display: "flex", flexDirection: "column", flexShrink: 0,
        }}>
          {/* Search bar */}
          <div style={{ padding: "12px 16px", borderBottom: "1px solid #eeeeee", position: "relative" }}>
            <div style={{ position: "relative" }}>
              <Search
                size={14}
                style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9e9e9e" }}
              />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search lessons…"
                style={{
                  width: "100%", height: 36, border: "1px solid #e0e0e0",
                  borderRadius: 20, padding: "0 12px 0 36px", fontSize: 13,
                  background: "#f5f5f5", outline: "none", boxSizing: "border-box",
                  fontFamily: "inherit",
                }}
              />
            </div>
          </div>

          {/* Chapters */}
          {courseLessons.length > 0 && (
            <ChapterRow
              title="Lessons"
              progress={lessonProg}
              open={openCh.lessons}
              onClick={() => toggleCh("lessons")}
            >
              {/* Video lessons sub-section */}
              {videoLessons.length > 0 && (
                <SectionRow
                  title={`Reference Videos (${videoLessons.length})`}
                  open={openSec["video-lessons"]}
                  onClick={() => toggleSec("video-lessons")}
                >
                  {videoLessons.map(l => (
                    <LessonRow
                      key={l.id}
                      label={l.title}
                      isActive={active?.kind === "lesson" && active.lesson.id === l.id}
                      isCompleted={viewed.has(l.id)}
                      isInProgress={active?.kind === "lesson" && active.lesson.id === l.id && !viewed.has(l.id)}
                      duration={`Lesson ${l.order}`}
                      startDate={new Date(l.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                      onClick={() => selectLesson(l)}
                    />
                  ))}
                </SectionRow>
              )}

              {/* Text lessons sub-section */}
              {textLessons.length > 0 && (
                <SectionRow
                  title={`Learning Material (${textLessons.length})`}
                  open={openSec["text-lessons"]}
                  onClick={() => toggleSec("text-lessons")}
                >
                  {textLessons.map(l => (
                    <LessonRow
                      key={l.id}
                      label={l.title}
                      isActive={active?.kind === "lesson" && active.lesson.id === l.id}
                      isCompleted={viewed.has(l.id)}
                      isInProgress={active?.kind === "lesson" && active.lesson.id === l.id}
                      startDate={new Date(l.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                      onClick={() => selectLesson(l)}
                    />
                  ))}
                </SectionRow>
              )}

              {/* If search matches but no sub-section split */}
              {videoLessons.length === 0 && textLessons.length === 0 && allFilteredLessons.length > 0 && (
                <SectionRow
                  title={`Lessons (${allFilteredLessons.length})`}
                  open={openSec["video-lessons"]}
                  onClick={() => toggleSec("video-lessons")}
                >
                  {allFilteredLessons.map(l => (
                    <LessonRow
                      key={l.id}
                      label={l.title}
                      isActive={active?.kind === "lesson" && active.lesson.id === l.id}
                      isCompleted={viewed.has(l.id)}
                      isInProgress={active?.kind === "lesson" && active.lesson.id === l.id}
                      onClick={() => selectLesson(l)}
                    />
                  ))}
                </SectionRow>
              )}
            </ChapterRow>
          )}

          {/* Quiz chapter */}
          {courseQuiz && (
            <ChapterRow
              title="Practice Quiz"
              progress={quizProg}
              open={openCh.quiz}
              onClick={() => toggleCh("quiz")}
            >
              <SectionRow
                title={`${courseQuiz.questions.length} Question${courseQuiz.questions.length !== 1 ? "s" : ""}`}
                open={openSec["quiz-section"]}
                onClick={() => toggleSec("quiz-section")}
              >
                <LessonRow
                  label={courseQuiz.title}
                  isActive={active?.kind === "quiz"}
                  isCompleted={viewed.has("quiz-" + courseQuiz.id)}
                  isInProgress={active?.kind === "quiz" && !viewed.has("quiz-" + courseQuiz.id)}
                  duration={`${courseQuiz.questions.length} Qs`}
                  onClick={() => selectQuiz(courseQuiz)}
                />
              </SectionRow>
            </ChapterRow>
          )}

          {/* Assessments chapter */}
          {courseAsmts.length > 0 && (
            <ChapterRow
              title="Assessments"
              progress={asmtProg}
              open={openCh.assessments}
              onClick={() => toggleCh("assessments")}
            >
              <SectionRow
                title={`${courseAsmts.length} Assessment${courseAsmts.length !== 1 ? "s" : ""}`}
                open={openSec["asmt-section"]}
                onClick={() => toggleSec("asmt-section")}
              >
                {courseAsmts.map(a => (
                  <LessonRow
                    key={a.id}
                    label={a.title}
                    isActive={active?.kind === "assessment" && active.assessment.id === a.id}
                    isCompleted={viewed.has("asmt-" + a.id)}
                    isInProgress={active?.kind === "assessment" && active.assessment.id === a.id}
                    duration={`${a.questions.length} Qs · ${a.timeLimitMinutes ?? (a as unknown as {timeLimitMins?: number}).timeLimitMins} min`}
                    onClick={() => selectAsmt(a)}
                  />
                ))}
              </SectionRow>
            </ChapterRow>
          )}

          {/* Empty state */}
          {courseLessons.length === 0 && !courseQuiz && courseAsmts.length === 0 && (
            <div style={{ padding: 32, textAlign: "center", color: "#9e9e9e", fontSize: 13 }}>
              <BookOpen size={32} style={{ color: "#e0e0e0", margin: "0 auto 12px" }} />
              No content yet for this course.
            </div>
          )}
        </div>

        {/* ── RIGHT PANEL ────────────────────────────────────── */}
        <div style={{ flex: 1, background: "#f0f2f5", overflowY: "auto" }}>
          {active === null && <EmptyPanel courseName={course.title} />}
          {active?.kind === "lesson" && <VideoPanel lesson={active.lesson} />}
          {active?.kind === "quiz" && courseQuiz && (
            <QuizPanel
              quiz={active.quiz}
              onMark={() => markViewed("quiz-" + active.quiz.id)}
            />
          )}
          {active?.kind === "assessment" && (
            <AssessmentPanel
              assessment={active.assessment}
              onMark={() => markViewed("asmt-" + active.assessment.id)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
