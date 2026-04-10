"use client";

import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";
import { Course } from "@/data/courses";

const ICON_COLORS: Record<string, string> = {
  green:     "bg-green-700",
  darkblue:  "bg-blue-900",
  blue:      "bg-blue-600",
  purple:    "bg-purple-700",
  darkgreen: "bg-green-800",
};

export default function CourseCard({ course }: { course: Course }) {
  const router = useRouter();

  return (
    <div
      className="bg-white border border-gray-200 rounded-lg p-3 cursor-pointer hover:shadow-sm transition-shadow"
      onClick={() => router.push(`/student/courses/${course.id}`)}
    >
      {/* Icon */}
      <div
        className={`w-10 h-10 rounded-lg ${ICON_COLORS[course.iconColor] || "bg-blue-600"} flex items-center justify-center text-white text-sm mb-2`}
      >
        {course.iconLabel}
      </div>

      {/* Name */}
      <p className="text-xs font-semibold text-gray-800 leading-tight mb-1.5">
        {course.name}
      </p>

      {/* Status */}
      {course.status === "expired" ? (
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-red-500 font-medium">Validity Expired</span>
          <span className="text-[10px] text-green-600 font-semibold">{course.progress}%</span>
        </div>
      ) : (
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-gray-400">Enrolled, Not Started</span>
          <span className="text-[10px] text-gray-400">{course.progress}%</span>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-0.5 bg-gray-100 rounded my-1">
        <div
          className={`h-0.5 rounded ${course.status === "expired" ? "bg-red-500" : "bg-gray-300"}`}
          style={{ width: `${course.progress}%` }}
        />
      </div>

      {/* Meta */}
      <div className="flex gap-3 mt-1.5 flex-wrap">
        <span className="text-[10px] text-gray-400 flex items-center gap-1">
          <ClipboardList size={10} />
          {course.assessmentCount} Assessment{course.assessmentCount !== 1 ? "s" : ""}
        </span>
        <span className="text-[10px] text-gray-400">-- Practice Test</span>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-1 mt-1.5">
        <div className="text-[10px] text-gray-400">
          📅 <span className="text-gray-600">{course.startDate}</span> Start
        </div>
        <div className="text-[10px] text-gray-400">
          📅 <span className="text-gray-600">{course.endDate}</span> End
        </div>
      </div>
    </div>
  );
}
