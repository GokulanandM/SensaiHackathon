"use client";

import { createContext, useContext, ReactNode } from "react";

export interface StudentData {
  name: string;
  registerNumber: string;
  degree: string;
  batch: string;
  college: string;
  stats: {
    solvedQuestions: { total: number; max: number; easy: number | null; medium: number | null; hard: number | null };
    coding:   { attended: number; solved: number; score: number; accuracy: number };
    projects: { majorAttended: number; minorAttended: number; score: number };
    mcq:      { attended: number; solved: number; score: number; accuracy: number };
    contributions: {
      totalDays: number; totalHours: number; avgHoursPerDay: number;
      year: number; data: Record<string, number>;
    };
  };
  coursesEnrolled: number;
  coursesCompleted: number;
  badges: number;
  superBadges: number;
}

export const STUDENT_DATA: StudentData = {
  name: "Gokulanand",
  registerNumber: "71762233015",
  degree: "M.Sc – Decision and Computing Sciences",
  batch: "2027",
  college: "Coimbatore Institute of Technology",
  stats: {
    solvedQuestions: { total: 0, max: 0, easy: null, medium: null, hard: null },
    coding:   { attended: 0, solved: 0, score: 0, accuracy: 0 },
    projects: { majorAttended: 0, minorAttended: 0, score: 0 },
    mcq:      { attended: 0, solved: 0, score: 0, accuracy: 0 },
    contributions: {
      totalDays: 0, totalHours: 0, avgHoursPerDay: 0,
      year: 2026, data: {},
    },
  },
  coursesEnrolled: 8,
  coursesCompleted: 1,
  badges: 48,
  superBadges: 60,
};

interface StudentContextValue {
  student: StudentData;
}

const StudentContext = createContext<StudentContextValue | null>(null);

export function StudentProvider({ children }: { children: ReactNode }) {
  return (
    <StudentContext.Provider value={{ student: STUDENT_DATA }}>
      {children}
    </StudentContext.Provider>
  );
}

export const useStudent = () => {
  const ctx = useContext(StudentContext);
  if (!ctx) throw new Error("useStudent must be used within StudentProvider");
  return ctx;
};
