import SolvedQuestionsCard from "@/components/student/dashboard/SolvedQuestionsCard";
import CodingCard from "@/components/student/dashboard/CodingCard";
import ProjectsCard from "@/components/student/dashboard/ProjectsCard";
import MCQCard from "@/components/student/dashboard/MCQCard";
import ContributionsCalendar from "@/components/student/dashboard/ContributionsCalendar";

export default function StudentDashboardPage() {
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
    </div>
  );
}
