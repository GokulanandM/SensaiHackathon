"use client";

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { applySeedData } from "@/lib/seedData";
import {
  Course, Enrollment, Lesson, CourseFeedback, Quiz, QuizQuestion, Assessment, AssessmentAttempt,
  Assignment, Submission,
  getCourses, saveCourse, deleteCourse,
  getEnrollments, saveEnrollment, updateEnrollment,
  getLessons, saveLesson, deleteLesson,
  getAllFeedback, saveFeedback,
  getQuizzes, saveQuiz, deleteQuiz,
  getAssessments, saveAssessment, deleteAssessment,
  getAttempts, saveAttempt,
  getAssignments, saveAssignmentItem, deleteAssignmentItem,
  saveSubmission, getSubmissions,
  uid,
} from "@/lib/courseStore";

interface CourseContextValue {
  courses: Course[];
  enrollments: Enrollment[];
  lessons: Lesson[];
  feedback: CourseFeedback[];
  quizzes: Quiz[];
  assessments: Assessment[];
  attempts: AssessmentAttempt[];
  refresh: () => void;

  // Operator
  createCourse: (data: Omit<Course, "id" | "enrolledCount" | "lessonCount" | "createdAt">) => void;
  updateCourse: (id: string, patch: Partial<Course>) => void;
  removeCourse: (id: string) => void;

  // Student
  enrollIn: (courseId: string, studentId: string) => void;
  completeCourse: (enrollmentId: string) => void;
  submitFeedback: (data: Omit<CourseFeedback, "id" | "submittedAt">) => void;
  getStudentEnrollment: (courseId: string, studentId: string) => Enrollment | undefined;
  submitAttempt: (data: Omit<AssessmentAttempt, "id" | "submittedAt">) => void;

  // Content Creator — Lessons
  addLesson: (data: Omit<Lesson, "id" | "createdAt">) => void;
  updateLesson: (id: string, patch: Partial<Lesson>) => void;
  removeLesson: (id: string) => void;

  // Content Creator — Quiz
  saveQuizForCourse: (quiz: Omit<Quiz, "id" | "createdAt" | "updatedAt"> & { id?: string }) => void;
  addQuizQuestion: (courseId: string, q: Omit<QuizQuestion, "id">) => void;
  removeQuizQuestion: (courseId: string, questionId: string) => void;
  removeQuiz: (id: string) => void;

  // Content Creator — Assessment
  createAssessment: (data: Omit<Assessment, "id" | "createdAt" | "updatedAt">) => void;
  updateAssessment: (id: string, patch: Partial<Assessment>) => void;
  addAssessmentQuestion: (assessmentId: string, q: Omit<QuizQuestion, "id">) => void;
  removeAssessmentQuestion: (assessmentId: string, questionId: string) => void;
  removeAssessment: (id: string) => void;

  // Assignments
  assignments: Assignment[];
  submissions: Submission[];
  submitAssignment: (data: Omit<Submission, "id" | "submittedAt" | "status">) => void;
  getStudentSubmissionFor: (assignmentId: string, studentId: string) => Submission | undefined;
  // Content Creator
  createAssignmentItem: (data: Omit<Assignment, "id" | "createdAt">) => void;
  removeAssignmentItem: (id: string) => void;
}

const CourseContext = createContext<CourseContextValue | null>(null);

export function CourseStoreProvider({ children }: { children: ReactNode }) {
  const [courses, setCourses]         = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [lessons, setLessons]         = useState<Lesson[]>([]);
  const [feedback, setFeedback]       = useState<CourseFeedback[]>([]);
  const [quizzes, setQuizzes]         = useState<Quiz[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [attempts, setAttempts]       = useState<AssessmentAttempt[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const refresh = useCallback(() => {
    setCourses(getCourses());
    setEnrollments(getEnrollments());
    setLessons(getLessons());
    setFeedback(getAllFeedback());
    setQuizzes(getQuizzes());
    setAssessments(getAssessments());
    setAttempts(getAttempts());
    setAssignments(getAssignments());
    setSubmissions(getSubmissions());
  }, []);

  useEffect(() => {
    applySeedData();   // no-op if data already exists
    refresh();
  }, [refresh]);

  // ── Operator ──────────────────────────────────────────────────
  const createCourse = useCallback((data: Omit<Course, "id" | "enrolledCount" | "lessonCount" | "createdAt">) => {
    saveCourse({ ...data, id: uid(), enrolledCount: 0, lessonCount: 0, createdAt: new Date().toISOString().split("T")[0] });
    refresh();
  }, [refresh]);

  const updateCourse = useCallback((id: string, patch: Partial<Course>) => {
    const c = getCourses().find(x => x.id === id);
    if (c) { saveCourse({ ...c, ...patch }); refresh(); }
  }, [refresh]);

  const removeCourse = useCallback((id: string) => { deleteCourse(id); refresh(); }, [refresh]);

  // ── Student ───────────────────────────────────────────────────
  const enrollIn = useCallback((courseId: string, studentId: string) => {
    if (getEnrollments().find(e => e.courseId === courseId && e.studentId === studentId)) return;
    saveEnrollment({ id: uid(), courseId, studentId, enrolledAt: new Date().toISOString(), completed: false, feedbackSubmitted: false });
    refresh();
  }, [refresh]);

  const completeCourse = useCallback((enrollmentId: string) => {
    updateEnrollment(enrollmentId, { completed: true });
    refresh();
  }, [refresh]);

  const submitFeedback = useCallback((data: Omit<CourseFeedback, "id" | "submittedAt">) => {
    saveFeedback({ ...data, id: uid(), submittedAt: new Date().toISOString() });
    const e = getEnrollments().find(x => x.courseId === data.courseId && x.studentId === data.studentId);
    if (e) updateEnrollment(e.id, { feedbackSubmitted: true });
    refresh();
  }, [refresh]);

  const getStudentEnrollment = useCallback((courseId: string, studentId: string) => {
    return enrollments.find(e => e.courseId === courseId && e.studentId === studentId);
  }, [enrollments]);

  const submitAttempt = useCallback((data: Omit<AssessmentAttempt, "id" | "submittedAt">) => {
    saveAttempt({ ...data, id: uid(), submittedAt: new Date().toISOString() });
    refresh();
  }, [refresh]);

  // ── Content Creator — Lessons ─────────────────────────────────
  const addLesson = useCallback((data: Omit<Lesson, "id" | "createdAt">) => {
    saveLesson({ ...data, id: uid(), createdAt: new Date().toISOString() });
    refresh();
  }, [refresh]);

  const updateLesson = useCallback((id: string, patch: Partial<Lesson>) => {
    const all = getLessons();
    const l = all.find(x => x.id === id);
    if (l) { saveLesson({ ...l, ...patch }); refresh(); }
  }, [refresh]);

  const removeLesson = useCallback((id: string) => { deleteLesson(id); refresh(); }, [refresh]);

  // ── Content Creator — Quiz ────────────────────────────────────
  const saveQuizForCourse = useCallback((data: Omit<Quiz, "id" | "createdAt" | "updatedAt"> & { id?: string }) => {
    const now = new Date().toISOString();
    const existing = getQuizzes().find(q => q.courseId === data.courseId);
    saveQuiz({ ...data, id: data.id ?? existing?.id ?? uid(), createdAt: existing?.createdAt ?? now, updatedAt: now });
    refresh();
  }, [refresh]);

  const addQuizQuestion = useCallback((courseId: string, q: Omit<QuizQuestion, "id">) => {
    const quiz = getQuizzes().find(x => x.courseId === courseId);
    const newQ: QuizQuestion = { ...q, id: uid() };
    const now = new Date().toISOString();
    if (quiz) {
      saveQuiz({ ...quiz, questions: [...quiz.questions, newQ], updatedAt: now });
    } else {
      saveQuiz({ id: uid(), courseId, title: "Course Quiz", questions: [newQ], createdAt: now, updatedAt: now });
    }
    refresh();
  }, [refresh]);

  const removeQuizQuestion = useCallback((courseId: string, questionId: string) => {
    const quiz = getQuizzes().find(x => x.courseId === courseId);
    if (quiz) { saveQuiz({ ...quiz, questions: quiz.questions.filter(q => q.id !== questionId), updatedAt: new Date().toISOString() }); refresh(); }
  }, [refresh]);

  const removeQuiz = useCallback((id: string) => { deleteQuiz(id); refresh(); }, [refresh]);

  // ── Content Creator — Assessment ──────────────────────────────
  const createAssessment = useCallback((data: Omit<Assessment, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString();
    saveAssessment({ ...data, id: uid(), createdAt: now, updatedAt: now });
    refresh();
  }, [refresh]);

  const updateAssessment = useCallback((id: string, patch: Partial<Assessment>) => {
    const a = getAssessments().find(x => x.id === id);
    if (a) { saveAssessment({ ...a, ...patch, updatedAt: new Date().toISOString() }); refresh(); }
  }, [refresh]);

  const addAssessmentQuestion = useCallback((assessmentId: string, q: Omit<QuizQuestion, "id">) => {
    const a = getAssessments().find(x => x.id === assessmentId);
    if (a) {
      saveAssessment({ ...a, questions: [...a.questions, { ...q, id: uid() }], updatedAt: new Date().toISOString() });
      refresh();
    }
  }, [refresh]);

  const removeAssessmentQuestion = useCallback((assessmentId: string, questionId: string) => {
    const a = getAssessments().find(x => x.id === assessmentId);
    if (a) { saveAssessment({ ...a, questions: a.questions.filter(q => q.id !== questionId), updatedAt: new Date().toISOString() }); refresh(); }
  }, [refresh]);

  const removeAssessment = useCallback((id: string) => { deleteAssessment(id); refresh(); }, [refresh]);

  // ── Assignments ───────────────────────────────────────────────
  const submitAssignment = useCallback((data: Omit<Submission, "id" | "submittedAt" | "status">) => {
    saveSubmission({ ...data, id: uid(), submittedAt: new Date().toISOString(), status: "submitted" });
    refresh();
  }, [refresh]);

  const getStudentSubmissionFor = useCallback((assignmentId: string, studentId: string) => {
    return submissions.find(s => s.assignmentId === assignmentId && s.studentId === studentId);
  }, [submissions]);

  const createAssignmentItem = useCallback((data: Omit<Assignment, "id" | "createdAt">) => {
    saveAssignmentItem({ ...data, id: uid(), createdAt: new Date().toISOString().split("T")[0] });
    refresh();
  }, [refresh]);

  const removeAssignmentItem = useCallback((id: string) => {
    deleteAssignmentItem(id);
    refresh();
  }, [refresh]);

  return (
    <CourseContext.Provider value={{
      courses, enrollments, lessons, feedback, quizzes, assessments, attempts,
      assignments, submissions,
      refresh,
      createCourse, updateCourse, removeCourse,
      enrollIn, completeCourse, submitFeedback, getStudentEnrollment, submitAttempt,
      addLesson, updateLesson, removeLesson,
      saveQuizForCourse, addQuizQuestion, removeQuizQuestion, removeQuiz,
      createAssessment, updateAssessment, addAssessmentQuestion, removeAssessmentQuestion, removeAssessment,
      submitAssignment, getStudentSubmissionFor,
      createAssignmentItem, removeAssignmentItem,
    }}>
      {children}
    </CourseContext.Provider>
  );
}

export const useCourseStore = () => {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error("useCourseStore must be used within CourseStoreProvider");
  return ctx;
};
