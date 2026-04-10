"use client";

import { BookMarked, BookCheck, Award, Star } from "lucide-react";
import { useStudent } from "@/context/StudentContext";

interface Props {
  enrolledCount?: number;
  completedCount?: number;
}

export default function CoursesBadgesSidebar({ enrolledCount, completedCount }: Props) {
  const { student } = useStudent();

  const items = [
    { label: "Courses Enrolled",  icon: BookMarked, value: enrolledCount ?? student.coursesEnrolled },
    { label: "Courses Completed", icon: BookCheck,  value: completedCount ?? student.coursesCompleted },
    { label: "Badges",            icon: Award,      value: student.badges },
    { label: "Super Badges",      icon: Star,       value: student.superBadges },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Courses & Badges</h3>
      <div className="divide-y divide-gray-50">
        {items.map(({ label, icon: Icon, value }) => (
          <div key={label} className="flex items-center justify-between py-2.5">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-5 h-5 bg-indigo-50 rounded flex items-center justify-center">
                <Icon size={12} className="text-indigo-400" />
              </div>
              {label}
            </div>
            <span className="text-base font-bold text-[#1a2a6c]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
