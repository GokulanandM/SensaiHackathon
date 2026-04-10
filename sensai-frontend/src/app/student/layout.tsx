import { ReactNode } from "react";
import { StudentProvider } from "@/context/StudentContext";
import StudentLayoutClient from "./StudentLayoutClient";

export const metadata = {
  title: "Student Dashboard · SensAI",
};

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <StudentProvider>
      <StudentLayoutClient>{children}</StudentLayoutClient>
    </StudentProvider>
  );
}
