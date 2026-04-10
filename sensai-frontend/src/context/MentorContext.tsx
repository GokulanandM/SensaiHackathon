"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { LEARNERS, PRIORITY_LEARNERS, MODULE_ANALYTICS, Learner, PriorityLearner, ModuleAnalytic } from "@/data/mentorData";

interface MentorContextValue {
  mentorId: string;
  mentorName: string;
  learners: Learner[];
  priorityLearners: PriorityLearner[];
  moduleAnalytics: ModuleAnalytic[];
  selectedCohort: string;
  setSelectedCohort: (c: string) => void;
}

const MentorContext = createContext<MentorContextValue | null>(null);

export function MentorProvider({ children }: { children: ReactNode }) {
  const [selectedCohort, setSelectedCohort] = useState("All");

  const filtered = selectedCohort === "All"
    ? LEARNERS
    : LEARNERS.filter(l => l.cohort === selectedCohort);

  const filteredPriority = selectedCohort === "All"
    ? PRIORITY_LEARNERS
    : PRIORITY_LEARNERS.filter(l => l.cohort === selectedCohort);

  const filteredModules = selectedCohort === "All"
    ? MODULE_ANALYTICS
    : MODULE_ANALYTICS.filter(m => m.cohort === selectedCohort);

  return (
    <MentorContext.Provider value={{
      mentorId: "mentor_101",
      mentorName: "Dr. Gokulanand",
      learners: filtered,
      priorityLearners: filteredPriority,
      moduleAnalytics: filteredModules,
      selectedCohort,
      setSelectedCohort,
    }}>
      {children}
    </MentorContext.Provider>
  );
}

export const useMentor = () => {
  const ctx = useContext(MentorContext);
  if (!ctx) throw new Error("useMentor must be used within MentorProvider");
  return ctx;
};
