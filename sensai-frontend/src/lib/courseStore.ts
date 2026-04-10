// ── Shared course-ecosystem store backed by localStorage ──────
// All four roles (Student, Mentor, Operator, Content Creator) read/write
// through these helpers so state is consistent in the same browser session.

export interface Course {
  id: string;
  title: string;
  description: string;
  tags: string[];
  status: "draft" | "active";
  enrolledCount: number;
  lessonCount: number;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  courseId: string;
  studentId: string;
  enrolledAt: string;
  completed: boolean;
  feedbackSubmitted: boolean;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  videoUrl?: string;       // YouTube URL (stored as-is, converted to embed on display)
  order: number;
  createdAt: string;
}

export interface CourseFeedback {
  id: string;
  courseId: string;
  courseTitle: string;
  studentId: string;
  rating: number;
  comment: string;
  submittedAt: string;
}

// ── Quiz ───────────────────────────────────────────────────────
export interface QuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];   // always 4 options
  correctIndex: 0 | 1 | 2 | 3;
  explanation?: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

// ── Assessment ─────────────────────────────────────────────────
export interface Assessment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  timeLimitMinutes: number;
  passingScorePct: number;          // 0-100
  status: "draft" | "published";
  questions: QuizQuestion[];
  createdAt: string;
  updatedAt: string;
}

// ── Assessment Attempt (by student) ───────────────────────────
export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  courseId: string;
  studentId: string;
  answers: number[];   // answer index per question
  score: number;       // percentage 0-100
  passed: boolean;
  startedAt: string;
  submittedAt: string;
}

// ── Assignment (written or file-based homework) ────────────────
export interface Assignment {
  id: string;
  courseId: string;
  courseTitle: string;
  title: string;
  description: string;
  dueDate: string;
  submissionTypes: ("file" | "text")[];
  maxWords?: number;
  createdAt: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  type: "file" | "text";
  // file submission
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  // text submission
  textContent?: string;
  wordCount?: number;
  // meta
  submittedAt: string;
  status: "submitted" | "reviewed" | "graded";
  grade?: number;
  mentorFeedback?: string;
}

const KEYS = {
  courses:     "sensai_courses",
  enrollments: "sensai_enrollments",
  lessons:     "sensai_lessons",
  feedback:    "sensai_feedback",
  quizzes:     "sensai_quizzes",
  assessments: "sensai_assessments",
  attempts:    "sensai_attempts",
  assignments: "sensai_assignments",
  submissions: "sensai_submissions",
};

const SEED_ASSIGNMENTS: Assignment[] = [
  {
    id:"a1", courseId:"c1", courseTitle:"Python Fundamentals",
    title:"Python Memory Management Write-up",
    description:"Write a structured explanation of how Python handles memory management. Cover garbage collection, reference counting, and the GIL. Use code examples to illustrate your points.",
    dueDate:"2026-04-28", submissionTypes:["text","file"], maxWords:600, createdAt:"2026-04-01",
  },
  {
    id:"a2", courseId:"c2", courseTitle:"Data Structures & Algorithms",
    title:"Algorithm Complexity Analysis Report",
    description:"Analyse the time and space complexity of Bubble Sort, Merge Sort, and Quick Sort. Include best/average/worst case scenarios and present your findings in a well-structured document.",
    dueDate:"2026-04-22", submissionTypes:["file","text"], createdAt:"2026-04-02",
  },
  {
    id:"a3", courseId:"c3", courseTitle:"Dynamic Programming",
    title:"DP Problem Solutions Document",
    description:"Solve the Fibonacci sequence, Longest Common Subsequence, and 0/1 Knapsack problems using dynamic programming. Document your approach, recurrence relations, and tabulation tables.",
    dueDate:"2026-04-30", submissionTypes:["text","file"], maxWords:1000, createdAt:"2026-04-03",
  },
  {
    id:"a4", courseId:"c4", courseTitle:"Graphs & Trees",
    title:"Graph Traversal Implementation Report",
    description:"Implement BFS and DFS for an undirected graph. Write a detailed report explaining your implementation, the differences between both algorithms, and real-world use cases.",
    dueDate:"2026-04-12", submissionTypes:["file","text"], createdAt:"2026-04-04",
  },
  {
    id:"a5", courseId:"c1", courseTitle:"Python Fundamentals",
    title:"OOP Concepts Reflection Essay",
    description:"Reflect on the four pillars of OOP — encapsulation, inheritance, abstraction, and polymorphism — with Python code examples. Write a minimum 400-word essay.",
    dueDate:"2026-05-05", submissionTypes:["text"], maxWords:700, createdAt:"2026-04-05",
  },
];

const SEED_COURSES: Course[] = [
  { id:"c1", title:"Python Fundamentals",           description:"Master Python from scratch — syntax, data structures, functions and OOP.",              tags:["Python","Beginner"],          status:"active", enrolledCount:0, lessonCount:0, createdAt:"2026-04-01" },
  { id:"c2", title:"Data Structures & Algorithms",  description:"Arrays, strings, recursion and sorting with hands-on problem sets.",                   tags:["DSA","Intermediate"],         status:"active", enrolledCount:0, lessonCount:0, createdAt:"2026-04-02" },
  { id:"c3", title:"Dynamic Programming",           description:"Tackle DP Module 1 & 2 — memoisation, tabulation and optimisation patterns.",           tags:["DP","Advanced"],              status:"active", enrolledCount:0, lessonCount:0, createdAt:"2026-04-03" },
  { id:"c4", title:"Graphs & Trees",                description:"BFS, DFS, Dijkstra, AVL trees and balanced BSTs with real interview problems.",          tags:["Graphs","Trees","Advanced"],  status:"active", enrolledCount:0, lessonCount:0, createdAt:"2026-04-04" },
  { id:"c5", title:"System Design Bootcamp",        description:"Design scalable distributed systems — CAP theorem, caching, queues and case studies.",   tags:["System Design","Senior"],     status:"draft",  enrolledCount:0, lessonCount:0, createdAt:"2026-04-05" },
];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
}

// ── Courses ────────────────────────────────────────────────────
export function getCourses(): Course[] {
  const stored = safeRead<Course[]>(KEYS.courses, []);
  if (stored.length === 0) {
    safeWrite(KEYS.courses, SEED_COURSES);
    return SEED_COURSES;
  }
  return stored;
}

export function saveCourse(course: Course) {
  const courses = getCourses().filter(c => c.id !== course.id);
  safeWrite(KEYS.courses, [...courses, course]);
}

export function deleteCourse(id: string) {
  safeWrite(KEYS.courses, getCourses().filter(c => c.id !== id));
}

// ── Enrollments ────────────────────────────────────────────────
export function getEnrollments(): Enrollment[] {
  return safeRead<Enrollment[]>(KEYS.enrollments, []);
}

export function getStudentEnrollments(studentId: string): Enrollment[] {
  return getEnrollments().filter(e => e.studentId === studentId);
}

export function saveEnrollment(e: Enrollment) {
  const all = getEnrollments().filter(x => x.id !== e.id);
  const updated = [...all, e];
  safeWrite(KEYS.enrollments, updated);
  const course = getCourses().find(c => c.id === e.courseId);
  if (course) {
    const count = updated.filter(x => x.courseId === e.courseId).length;
    saveCourse({ ...course, enrolledCount: count });
  }
}

export function updateEnrollment(id: string, patch: Partial<Enrollment>) {
  const all = getEnrollments().map(e => e.id === id ? { ...e, ...patch } : e);
  safeWrite(KEYS.enrollments, all);
}

// ── Lessons ────────────────────────────────────────────────────
export function getLessons(): Lesson[] {
  return safeRead<Lesson[]>(KEYS.lessons, []);
}

export function getLessonsForCourse(courseId: string): Lesson[] {
  return getLessons().filter(l => l.courseId === courseId).sort((a, b) => a.order - b.order);
}

export function saveLesson(lesson: Lesson) {
  const all = getLessons().filter(l => l.id !== lesson.id);
  const updated = [...all, lesson];
  safeWrite(KEYS.lessons, updated);
  const count = updated.filter(l => l.courseId === lesson.courseId).length;
  const course = getCourses().find(c => c.id === lesson.courseId);
  if (course) saveCourse({ ...course, lessonCount: count });
}

export function deleteLesson(id: string) {
  safeWrite(KEYS.lessons, getLessons().filter(l => l.id !== id));
}

// ── Feedback ───────────────────────────────────────────────────
export function getAllFeedback(): CourseFeedback[] {
  return safeRead<CourseFeedback[]>(KEYS.feedback, []);
}

export function saveFeedback(fb: CourseFeedback) {
  safeWrite(KEYS.feedback, [...getAllFeedback(), fb]);
}

export function getFeedbackForCourse(courseId: string): CourseFeedback[] {
  return getAllFeedback().filter(f => f.courseId === courseId);
}

// ── Quizzes ────────────────────────────────────────────────────
export function getQuizzes(): Quiz[] {
  return safeRead<Quiz[]>(KEYS.quizzes, []);
}

export function getQuizForCourse(courseId: string): Quiz | undefined {
  return getQuizzes().find(q => q.courseId === courseId);
}

export function saveQuiz(quiz: Quiz) {
  const all = getQuizzes().filter(q => q.id !== quiz.id);
  safeWrite(KEYS.quizzes, [...all, quiz]);
}

export function deleteQuiz(id: string) {
  safeWrite(KEYS.quizzes, getQuizzes().filter(q => q.id !== id));
}

// ── Assessments ────────────────────────────────────────────────
export function getAssessments(): Assessment[] {
  return safeRead<Assessment[]>(KEYS.assessments, []);
}

export function getAssessmentsForCourse(courseId: string): Assessment[] {
  return getAssessments().filter(a => a.courseId === courseId);
}

export function saveAssessment(a: Assessment) {
  const all = getAssessments().filter(x => x.id !== a.id);
  safeWrite(KEYS.assessments, [...all, a]);
}

export function deleteAssessment(id: string) {
  safeWrite(KEYS.assessments, getAssessments().filter(a => a.id !== id));
}

// ── Assessment Attempts ────────────────────────────────────────
export function getAttempts(): AssessmentAttempt[] {
  return safeRead<AssessmentAttempt[]>(KEYS.attempts, []);
}

export function saveAttempt(attempt: AssessmentAttempt) {
  safeWrite(KEYS.attempts, [...getAttempts(), attempt]);
}

export function getAttemptsForAssessment(assessmentId: string): AssessmentAttempt[] {
  return getAttempts().filter(a => a.assessmentId === assessmentId);
}

export function getStudentAttempts(studentId: string): AssessmentAttempt[] {
  return getAttempts().filter(a => a.studentId === studentId);
}

// ── Assignments ────────────────────────────────────────────────
export function getAssignments(): Assignment[] {
  const stored = safeRead<Assignment[]>(KEYS.assignments, []);
  if (stored.length === 0) {
    safeWrite(KEYS.assignments, SEED_ASSIGNMENTS);
    return SEED_ASSIGNMENTS;
  }
  return stored;
}

export function saveAssignmentItem(a: Assignment) {
  const all = getAssignments().filter(x => x.id !== a.id);
  safeWrite(KEYS.assignments, [...all, a]);
}

export function deleteAssignmentItem(id: string) {
  safeWrite(KEYS.assignments, getAssignments().filter(a => a.id !== id));
}

// ── Submissions ────────────────────────────────────────────────
export function getSubmissions(): Submission[] {
  return safeRead<Submission[]>(KEYS.submissions, []);
}

export function getSubmissionsForAssignment(assignmentId: string): Submission[] {
  return getSubmissions().filter(s => s.assignmentId === assignmentId);
}

export function getStudentSubmission(assignmentId: string, studentId: string): Submission | undefined {
  return getSubmissions().find(s => s.assignmentId === assignmentId && s.studentId === studentId);
}

export function saveSubmission(s: Submission) {
  const all = getSubmissions().filter(x => x.id !== s.id);
  safeWrite(KEYS.submissions, [...all, s]);
}

// ── Utils ──────────────────────────────────────────────────────
export function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?v=([^&\s]+)/,
    /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([^?\s]+)/,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/embed\/([^?\s]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return null;
}
