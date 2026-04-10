"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { COURSES_DATA } from "@/data/courses";

export default function CourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const course = COURSES_DATA.find((c) => c.id === id) || COURSES_DATA[0];

  return (
    <div>
      {/* Header banner */}
      <div className="bg-[#1a2a6c] rounded-lg px-5 py-4 flex items-center gap-4 mb-3 text-white">
        <div className="w-9 h-9 rounded-lg bg-purple-600 flex items-center justify-center text-lg">
          📘
        </div>
        <h1 className="text-base font-semibold flex-1">{course.name}</h1>
        <div className="text-right">
          <div className="w-48 h-1 bg-white/20 rounded">
            <div className="h-1 bg-white rounded" style={{ width: `${course.progress}%` }} />
          </div>
          <p className="text-[11px] text-white/60 mt-1">{course.progress}%</p>
        </div>
      </div>

      {/* Info bar */}
      <div className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 flex gap-6 mb-3 text-xs text-gray-500 flex-wrap">
        <span>🟢 Start <strong className="text-gray-700 ml-1">{course.startDate}</strong></span>
        <span>🔴 End <strong className="text-gray-700 ml-1">{course.endDate}</strong></span>
        <span>🏅 Badges <strong className="text-red-500 ml-1">0</strong></span>
        <span>⭐ Super Badges <strong className="text-red-500 ml-1">0</strong></span>
        <span>📋 Tests <strong className="text-gray-700 ml-1">{course.tests.length || 1}</strong></span>
      </div>

      {/* Body */}
      <div className="grid grid-cols-[260px_1fr] gap-3">
        {/* Left nav */}
        <div className="bg-white border border-gray-200 rounded-lg p-3">
          <input
            type="text"
            placeholder="🔍 Search"
            className="w-full h-8 border border-gray-200 rounded-md px-3 text-xs mb-3"
          />
          <div>
            <div className="flex justify-between items-center text-sm font-semibold text-gray-700 px-1 mb-1">
              <span>▲ Prelims</span>
              <span className="text-[11px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">0%</span>
            </div>
            {course.tests.length === 0 && (
              <p className="text-[11px] text-gray-400 px-2 py-4 text-center">No tests yet</p>
            )}
            {course.tests.map((test, i) => (
              <div key={i} className="flex items-start gap-2 px-2 py-2 rounded-md bg-indigo-50 mb-1">
                <div className="w-3.5 h-3.5 rounded-full border-2 border-red-500 bg-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-700">{i + 1}. {test.name}</p>
                  <p className="text-[10px] text-gray-400">
                    Start : {test.startDate} &nbsp; End : {test.endDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right content */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          {course.tests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <span className="text-3xl mb-2">📋</span>
              <p className="text-sm">No assessments in this course yet</p>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-semibold text-gray-800">{course.tests[0].name}</h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 cursor-pointer hover:text-blue-500">
                    View Instructions
                  </span>
                  <button className="bg-blue-600 text-white text-xs px-4 py-1.5 rounded-md hover:bg-blue-700">
                    Take Test
                  </button>
                </div>
              </div>

              {/* Tab */}
              <div className="border-b border-gray-200 mb-3">
                <span className="text-sm text-blue-600 border-b-2 border-blue-600 pb-2 inline-block px-1">
                  Overview
                </span>
              </div>

              <div className="flex justify-end mb-3">
                <span className="text-xs text-gray-400 bg-gray-50 border border-gray-200 px-2 py-1 rounded">
                  Attempts : 00 / 01
                </span>
              </div>

              <p className="text-xs text-red-500 text-center mb-3">
                Start Before: {course.tests[0].deadline} (GMT +05:30)
              </p>

              {/* Table */}
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    {["SNo", "Name", "Questions", "Duration (Min)", "Marks"].map((h) => (
                      <th
                        key={h}
                        className="text-left px-3 py-2 font-medium text-gray-500 border border-gray-100"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {course.tests[0].sections.map((s, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 border border-gray-100">{i + 1}</td>
                      <td className="px-3 py-2 border border-gray-100">{s.name}</td>
                      <td className="px-3 py-2 border border-gray-100">{s.questions}</td>
                      <td className="px-3 py-2 border border-gray-100">{s.duration}</td>
                      <td className="px-3 py-2 border border-gray-100">{s.marks}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td className="px-3 py-2" />
                    <td className="px-3 py-2 font-semibold text-blue-600">Total</td>
                    <td className="px-3 py-2 font-semibold">
                      {String(course.tests[0].sections.reduce((a, s) => a + s.questions, 0)).padStart(2, "0")}
                    </td>
                    <td className="px-3 py-2 font-semibold">
                      {course.tests[0].sections[0]?.duration ?? "–"}
                    </td>
                    <td className="px-3 py-2 font-semibold">
                      {course.tests[0].sections.reduce((a, s) => a + s.marks, 0)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => router.push("/student/courses")}
        className="mt-3 text-xs border border-gray-200 rounded-md px-3 py-1.5 bg-white hover:bg-gray-50"
      >
        ← Back to Courses
      </button>
    </div>
  );
}
