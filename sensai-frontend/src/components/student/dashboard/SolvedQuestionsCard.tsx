"use client";

import { useStudent } from "@/context/StudentContext";

const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

export default function SolvedQuestionsCard() {
  const { student } = useStudent();
  const { solvedQuestions } = student.stats;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Solved Questions</h3>
      <div className="flex items-center gap-5">
        {/* Circle */}
        <div className="w-20 h-20 rounded-full border-[6px] border-gray-100 flex flex-col items-center justify-center flex-shrink-0">
          <span className="text-sm font-semibold text-gray-700">
            {solvedQuestions.total}/{solvedQuestions.max}
          </span>
          <span className="text-[9px] text-gray-400">Questions</span>
        </div>

        {/* Difficulty rows */}
        <div className="flex-1 divide-y divide-gray-50">
          {DIFFICULTIES.map((d) => (
            <div key={d} className="flex justify-between items-center py-1.5">
              <span className="text-xs text-gray-500">{d}</span>
              <span className="text-xs text-gray-300">–</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
