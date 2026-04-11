"use client";

import { useMemo } from "react";
import SolvedQuestionsCard from "@/components/student/dashboard/SolvedQuestionsCard";
import CodingCard from "@/components/student/dashboard/CodingCard";
import ProjectsCard from "@/components/student/dashboard/ProjectsCard";
import MCQCard from "@/components/student/dashboard/MCQCard";
import ContributionsCalendar from "@/components/student/dashboard/ContributionsCalendar";
import AIIntelligenceHub from "@/components/shared/AIIntelligenceHub";
import { buildStudentContext } from "@/lib/aiInsights";
import { useCourseStore } from "@/context/CourseContext";
import { useStudent } from "@/context/StudentContext";

export default function StudentDashboardPage() {
  const { courses, enrollments, assessments, attempts, assignments, submissions } = useCourseStore();
  const student = useStudent();

  const studentAIContext = useMemo(() => buildStudentContext({
    studentName: student.name,
    degree:      student.degree,
    batch:       student.batch,
    courses,
    enrollments,
    assessments,
    attempts,
    assignments,
    submissions,
    studentId:   "current_student",
  }), [student, courses, enrollments, assessments, attempts, assignments, submissions]);

  return (
    <div className="space-y-3">
      {/* Row 1 — 3 stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <SolvedQuestionsCard />
        <CodingCard />
        <MCQCard />
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-3 gap-3">
        <ProjectsCard />
      </div>

      {/* Row 3 */}
      <ContributionsCalendar />

      {/* AI Learning Coach */}
      <AIIntelligenceHub
        persona="student"
        contextData={studentAIContext}
        variant="light"
      />
    </div>
  );
}
