import { ReactNode } from "react";
import OperatorShell from "./OperatorShell";
import "@/styles/mentor.css";

export const metadata = { title: "Operator · SensAI" };

export default function OperatorLayout({ children }: { children: ReactNode }) {
  return <OperatorShell>{children}</OperatorShell>;
}
