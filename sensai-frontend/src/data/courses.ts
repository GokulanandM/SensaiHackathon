export interface CourseSection {
  name: string;
  questions: number;
  duration: number;
  marks: number;
}

export interface CourseTest {
  name: string;
  startDate: string;
  endDate: string;
  deadline: string;
  sections: CourseSection[];
}

export interface Course {
  id: string;
  name: string;
  iconLabel: string;
  iconColor: string;
  status: "expired" | "not_started" | "in_progress" | "completed";
  progress: number;
  assessmentCount: number;
  startDate: string;
  endDate: string;
  tests: CourseTest[];
}

export const COURSES_DATA: Course[] = [
  {
    id: "eval-assessment-2027",
    name: "2027_CIT_M.Sc_Evaluation Assessment",
    iconLabel: ">_",
    iconColor: "green",
    status: "expired",
    progress: 100,
    assessmentCount: 1,
    startDate: "9 Apr, 26",
    endDate: "9 Apr, 26",
    tests: [
      {
        name: "2027_CIT_Evaluation",
        startDate: "9 Apr 26",
        endDate: "9 Apr 26",
        deadline: "9 Apr 26 | 11:59 PM",
        sections: [{ name: "Coding", questions: 4, duration: 120, marks: 39 }],
      },
    ],
  },
  {
    id: "dbms-prep-2027",
    name: "2027_DBMS Preparatory Course_Level 1",
    iconLabel: "📘",
    iconColor: "darkblue",
    status: "not_started",
    progress: 0,
    assessmentCount: 24,
    startDate: "16 Mar, 26",
    endDate: "31 Mar, 27",
    tests: [],
  },
  {
    id: "neocodeathon-prelims-2026",
    name: "2026_March_NeoCodeathon_Prelims",
    iconLabel: ">_",
    iconColor: "blue",
    status: "expired",
    progress: 0,
    assessmentCount: 1,
    startDate: "23 Mar, 26",
    endDate: "28 Mar, 26",
    tests: [
      {
        name: "2026_March_Prelims",
        startDate: "23 Mar 26",
        endDate: "27 Mar 26",
        deadline: "27 Mar 26 | 11:59 PM",
        sections: [{ name: "Coding", questions: 4, duration: 120, marks: 39 }],
      },
    ],
  },
  {
    id: "python-prep-2027",
    name: "2027_Python Preparatory Course_Level 1",
    iconLabel: ">_",
    iconColor: "blue",
    status: "not_started",
    progress: 0,
    assessmentCount: 36,
    startDate: "16 Mar, 26",
    endDate: "31 Mar, 27",
    tests: [],
  },
  {
    id: "java-prep-2027",
    name: "2027_Java Programming Preparatory Course_Level 1",
    iconLabel: "📘",
    iconColor: "purple",
    status: "not_started",
    progress: 0,
    assessmentCount: 44,
    startDate: "16 Mar, 26",
    endDate: "31 Mar, 27",
    tests: [],
  },
];
