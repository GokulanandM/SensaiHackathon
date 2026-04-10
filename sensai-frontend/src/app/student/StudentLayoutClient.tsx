"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import StudentSidebar from "@/components/student/layout/StudentSidebar";
import StudentTopbar from "@/components/student/layout/StudentTopbar";
import { useStudent } from "@/context/StudentContext";

export default function StudentLayoutClient({ children }: { children: ReactNode }) {
  const { student } = useStudent();
  const pathname = usePathname();
  const showSubnav = pathname === "/student";

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <StudentSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <StudentTopbar />
        {showSubnav && (
          <div className="bg-white border-b border-gray-100 px-5 py-1.5 text-xs text-gray-500">
            Register No ·{" "}
            <span className="text-gray-700">{student.registerNumber}</span>
            &nbsp;|&nbsp; Degree ·{" "}
            <span className="text-gray-700">{student.degree}</span>
            &nbsp;|&nbsp; Batch ·{" "}
            <span className="text-gray-700">{student.batch}</span>
            &nbsp;|&nbsp; College ·{" "}
            <span className="text-gray-700">{student.college}</span>
          </div>
        )}
        <main className="flex-1 overflow-y-auto p-4">{children}</main>
      </div>
    </div>
  );
}
