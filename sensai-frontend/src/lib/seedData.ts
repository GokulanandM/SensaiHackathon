/**
 * Cold-start seed data.
 * Applied ONCE when localStorage is empty — ensures AI always has
 * rich, realistic data to reason about from the first load.
 * Courses mirror the MODULE_ANALYTICS dataset.
 */

import {
  getCourses, saveCourse,
  getLessons, saveLesson,
  getAssessments, saveAssessment,
  getEnrollments, saveEnrollment,
  uid,
} from "./courseStore";

// ── Seed courses (map to MODULE_ANALYTICS modules) ───────────────
const SEED_COURSES = [
  {
    id:           "course-dsa",
    title:        "Data Structures & Algorithms",
    description:  "Master arrays, strings, recursion and sorting with hands-on problem sets across Cohort-A, B and C.",
    tags:         ["DSA", "Python", "Arrays", "Strings", "Recursion"],
    status:       "active" as const,
    enrolledCount: 60,
    lessonCount:  4,
    createdAt:    "2026-02-01",
  },
  {
    id:           "course-dp",
    title:        "Dynamic Programming Mastery",
    description:  "Deep dive into DP Module 1 and 2. Currently showing 80% fail rate in Cohort-A & B — needs urgent content revision.",
    tags:         ["DP", "Memoisation", "Tabulation", "Advanced Algorithms"],
    status:       "active" as const,
    enrolledCount: 60,
    lessonCount:  3,
    createdAt:    "2026-02-05",
  },
  {
    id:           "course-adv",
    title:        "Advanced CS — Graphs, Trees & System Design",
    description:  "Graph traversal, tree algorithms and distributed system design for senior engineering roles.",
    tags:         ["Graphs", "Trees", "System Design", "BFS", "DFS"],
    status:       "active" as const,
    enrolledCount: 60,
    lessonCount:  3,
    createdAt:    "2026-02-10",
  },
  {
    id:           "course-draft",
    title:        "Sorting & Searching Algorithms",
    description:  "Binary search, quicksort, mergesort. Draft — not yet published.",
    tags:         ["Sorting", "Searching", "Intermediate"],
    status:       "draft" as const,
    enrolledCount: 0,
    lessonCount:  0,
    createdAt:    "2026-03-01",
  },
];

// ── Seed lessons ──────────────────────────────────────────────────
const SEED_LESSONS = [
  // DSA course
  { id: "l-dsa-1", courseId: "course-dsa", title: "Python Basics & Environment Setup",   content: "Variables, data types, control flow and Python-specific constructs used in algorithm problems.", videoUrl: "https://www.youtube.com/watch?v=rfscVS0vtbw", duration: "45 min", startDate: "2026-02-01", endDate: "2026-02-08", createdAt: "2026-02-01" },
  { id: "l-dsa-2", courseId: "course-dsa", title: "Arrays & Strings — Core Patterns",     content: "Sliding window, two pointers, prefix sums. Common off-by-one error patterns identified in cohort data.", videoUrl: "https://www.youtube.com/watch?v=9TlHvipP5yA", duration: "60 min", startDate: "2026-02-08", endDate: "2026-02-15", createdAt: "2026-02-08" },
  { id: "l-dsa-3", courseId: "course-dsa", title: "Recursion — Base Cases & Call Stack", content: "Understanding recursion depth, stack overflow prevention and memoisation basics.", videoUrl: "https://www.youtube.com/watch?v=ngCos392W4w", duration: "50 min", startDate: "2026-02-15", endDate: "2026-02-22", createdAt: "2026-02-15" },
  { id: "l-dsa-4", courseId: "course-dsa", title: "Sorting Algorithms Comparison",        content: "QuickSort, MergeSort, HeapSort — time/space complexity analysis and when to use which.", videoUrl: "", duration: "40 min", startDate: "2026-02-22", endDate: "2026-03-01", createdAt: "2026-02-22" },

  // DP course — NOTE: DP Module 2 has NO video, reflects content gap in analytics
  { id: "l-dp-1",  courseId: "course-dp",  title: "DP Module 1 — Introduction & Fibonacci", content: "Overlapping subproblems, optimal substructure. Fibonacci, coin change, climbing stairs.", videoUrl: "https://www.youtube.com/watch?v=oBt53YbR9Kk", duration: "55 min", startDate: "2026-02-05", endDate: "2026-02-12", createdAt: "2026-02-05" },
  { id: "l-dp-2",  courseId: "course-dp",  title: "DP Module 2 — Advanced Memoisation",     content: "THIS LESSON NEEDS REVISION. 80% fail rate, avg 3.1 retries. Common error: recursion_overflow. No visual explanation exists. Students lack understanding of stack depth management before attempting DP problems.", videoUrl: "", duration: "70 min", startDate: "2026-02-12", endDate: "2026-02-26", createdAt: "2026-02-12" },
  { id: "l-dp-3",  courseId: "course-dp",  title: "DP Module 2 — Practice Problems",        content: "Additional practice problems. Partially helpful but students still fail due to conceptual gap in the main module.", videoUrl: "", duration: "30 min", startDate: "2026-02-26", endDate: "2026-03-05", createdAt: "2026-02-26" },

  // Advanced course
  { id: "l-adv-1", courseId: "course-adv", title: "Graph Traversal — BFS & DFS",            content: "Adjacency matrix vs list, BFS for shortest path, DFS for cycle detection.", videoUrl: "https://www.youtube.com/watch?v=tWVWeAqZ0WU", duration: "60 min", startDate: "2026-02-10", endDate: "2026-02-17", createdAt: "2026-02-10" },
  { id: "l-adv-2", courseId: "course-adv", title: "Tree Algorithms — Inorder, BST",          content: "Binary trees, BST operations, balanced trees. Tree DP patterns.", videoUrl: "https://www.youtube.com/watch?v=fAAZixBzIAI", duration: "55 min", startDate: "2026-02-17", endDate: "2026-02-24", createdAt: "2026-02-17" },
  { id: "l-adv-3", courseId: "course-adv", title: "System Design Fundamentals",              content: "CAP theorem, load balancing, caching, database sharding. Horizontal vs vertical scaling.", videoUrl: "https://www.youtube.com/watch?v=i53Gi_K3o7I", duration: "80 min", startDate: "2026-02-24", endDate: "2026-03-03", createdAt: "2026-02-24" },
];

// ── Seed assessments ──────────────────────────────────────────────
const SEED_ASSESSMENTS = [
  {
    id:              "asmt-dsa-1",
    courseId:        "course-dsa",
    title:           "DSA Module 1 Assessment — Python & Arrays",
    description:     "Tests Python fundamentals and array manipulation patterns.",
    passingScorePct: 70,
    questions:       [
      { id: "q1", text: "What is the time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n²)", "O(1)"], correctIndex: 1, explanation: "Binary search halves the search space each step — O(log n)." },
      { id: "q2", text: "Which data structure uses LIFO order?", options: ["Queue", "Stack", "Array", "Heap"], correctIndex: 1, explanation: "Stack uses Last In First Out (LIFO)." },
    ],
    status:          "published" as const,
    createdAt:       "2026-02-08",
    updatedAt:       "2026-02-08",
  },
  {
    id:              "asmt-dp-1",
    courseId:        "course-dp",
    title:           "DP Module 2 Assessment — Advanced Memoisation",
    description:     "Critical assessment — currently 80% fail rate. Tests recursion stack management and DP problem formulation.",
    passingScorePct: 65,
    questions:       [
      { id: "q1", text: "What causes recursion_overflow in DP problems?", options: ["Too many base cases", "Unbounded recursion depth without memoisation", "Wrong data type", "Missing return statement"], correctIndex: 1, explanation: "Without memoisation, exponential recursion causes stack overflow." },
      { id: "q2", text: "Which DP approach avoids stack overflow entirely?", options: ["Top-down recursion", "Bottom-up tabulation", "Divide and conquer", "Greedy"], correctIndex: 1, explanation: "Bottom-up tabulation builds solutions iteratively, never recurses." },
      { id: "q3", text: "Fibonacci with memoisation has time complexity:", options: ["O(2^n)", "O(n²)", "O(n)", "O(log n)"], correctIndex: 2, explanation: "Each subproblem is computed once — O(n)." },
    ],
    status:          "published" as const,
    createdAt:       "2026-02-20",
    updatedAt:       "2026-02-20",
  },
  {
    id:              "asmt-adv-1",
    courseId:        "course-adv",
    title:           "Graphs & Trees Final Assessment",
    description:     "Covers BFS, DFS, tree traversals and basic system design concepts.",
    passingScorePct: 70,
    questions:       [
      { id: "q1", text: "BFS uses which data structure internally?", options: ["Stack", "Queue", "Heap", "Array"], correctIndex: 1, explanation: "BFS uses a queue for level-order traversal." },
      { id: "q2", text: "In-order traversal of a BST gives elements in:", options: ["Random order", "Descending order", "Ascending order", "Level order"], correctIndex: 2, explanation: "In-order (left → root → right) traversal of BST gives sorted ascending order." },
    ],
    status:          "published" as const,
    createdAt:       "2026-02-24",
    updatedAt:       "2026-02-24",
  },
];

// ── Seed enrollments for demo student ────────────────────────────
const SEED_ENROLLMENTS = [
  { id: "enr-1", courseId: "course-dsa", studentId: "current_student", enrolledAt: "2026-02-10T10:00:00Z", completed: true,  feedbackSubmitted: true  },
  { id: "enr-2", courseId: "course-dp",  studentId: "current_student", enrolledAt: "2026-02-15T10:00:00Z", completed: false, feedbackSubmitted: false },
];

// ── Apply seed ────────────────────────────────────────────────────
export function applySeedData(): void {
  if (getCourses().length > 0) return;   // already seeded — don't overwrite

  SEED_COURSES.forEach(c => saveCourse(c));
  SEED_LESSONS.forEach(l => saveLesson(l));
  SEED_ASSESSMENTS.forEach(a => saveAssessment(a));

  if (getEnrollments().length === 0) {
    SEED_ENROLLMENTS.forEach(e => saveEnrollment(e));
  }

  console.info("[SensAI] Seed data applied — platform ready.");
}

export const SEED_COURSE_IDS = {
  dsa:      "course-dsa",
  dp:       "course-dp",
  advanced: "course-adv",
};
