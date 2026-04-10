"use client";

import { useStudent } from "@/context/StudentContext";

export default function ProjectsCard() {
  const { student } = useStudent();
  const { projects } = student.stats;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Projects</h3>
      <div className="flex gap-6 mb-2">
        <div>
          <p className="text-[11px] text-gray-400">Major Attended</p>
          <p className="text-lg font-bold text-gray-800">{projects.majorAttended}</p>
        </div>
        <div>
          <p className="text-[11px] text-gray-400">Minor Attended</p>
          <p className="text-lg font-bold text-gray-800">{projects.minorAttended}</p>
        </div>
      </div>
      <div>
        <p className="text-[11px] text-gray-400">Your Score</p>
        <p className="text-lg font-bold text-blue-600">{projects.score}</p>
      </div>
    </div>
  );
}
