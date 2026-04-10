"use client";

import { useStudent } from "@/context/StudentContext";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const INTENSITY_COLORS = ["#eeeeee", "#c7d4f4", "#7f9de8", "#2563eb"];

export default function ContributionsCalendar() {
  const { student } = useStudent();
  const { contributions } = student.stats;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-gray-700">Contributions</h3>
          <button className="text-[11px] bg-indigo-50 border border-indigo-100 text-gray-500 px-2 py-0.5 rounded">
            Codings ▾
          </button>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-gray-400">
          <span>Less</span>
          {INTENSITY_COLORS.map((c, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ background: c }}
            />
          ))}
          <span>More</span>
          <span className="w-2.5 h-2.5 rounded-sm bg-gray-200 inline-block ml-1" />
          <span>None</span>
          <span className="ml-2 bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">
            {contributions.year}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div>
          <p className="text-[11px] text-gray-400">Total Contribution</p>
          <p className="text-xl font-bold text-gray-800">{contributions.totalDays} day</p>
        </div>
        <div className="text-center">
          <p className="text-[11px] text-gray-400">Total Hours Spent</p>
          <p className="text-xl font-bold text-gray-800">{contributions.totalHours} Hours</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-gray-400">Average Time</p>
          <p className="text-xl font-bold text-gray-800">
            {contributions.avgHoursPerDay} Hours per day
          </p>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-12 gap-1">
        {MONTHS.map((month) => (
          <div key={month}>
            <p className="text-[10px] text-gray-300 text-center mb-1">{month}</p>
            <div className="grid grid-cols-4 gap-0.5">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ background: "#eeeeee" }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
