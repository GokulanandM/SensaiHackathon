import { ReactNode } from "react";
import { MentorProvider } from "@/context/MentorContext";
import MentorShell from "./MentorShell";
import "@/styles/mentor.css";

export const metadata = { title: "Mentor Dashboard · SensAI" };

export default function MentorLayout({ children }: { children: ReactNode }) {
  return (
    <MentorProvider>
      <MentorShell>{children}</MentorShell>
    </MentorProvider>
  );
}
