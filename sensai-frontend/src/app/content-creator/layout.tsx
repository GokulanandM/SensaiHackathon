import { ReactNode } from "react";
import ContentCreatorShell from "./ContentCreatorShell";
import "@/styles/mentor.css";

export const metadata = { title: "Content Creator · SensAI" };

export default function ContentCreatorLayout({ children }: { children: ReactNode }) {
  return <ContentCreatorShell>{children}</ContentCreatorShell>;
}
