"use client";

import { LineChart, Line, ResponsiveContainer } from "recharts";
import { useStudent } from "@/context/StudentContext";

const SPARK_DATA = [{ v: 0 }, { v: 0 }, { v: 0 }, { v: 0 }, { v: 0 }];

interface Props {
  title?: string;
}

export default function CodingCard({ title = "Coding" }: Props) {
  const { student } = useStudent();
  const stats = title === "MCQ" ? student.stats.mcq : student.stats.coding;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-medium text-gray-700 mb-2">{title}</h3>
      <div className="flex gap-6 mb-2">
        <div>
          <p className="text-[11px] text-gray-400">Questions Attended</p>
          <p className="text-lg font-bold text-gray-800">{stats.attended}</p>
        </div>
        <div>
          <p className="text-[11px] text-gray-400">Solved Correctly</p>
          <p className="text-lg font-bold text-gray-800">{stats.solved}</p>
        </div>
      </div>
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[11px] text-gray-400">Your Score</p>
          <p className="text-lg font-bold text-blue-600">{stats.score}</p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded">
            Accuracy {stats.accuracy}%
          </span>
          <div className="w-20 h-7 mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={SPARK_DATA}>
                <Line
                  type="monotone"
                  dataKey="v"
                  stroke="#fca5a5"
                  strokeWidth={1.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
