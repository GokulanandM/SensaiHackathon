// ── Learner data (from final_dataset_with_trend.csv) ─────────
export interface Learner {
  learner_id: string;
  name: string;
  cohort: string;
  mentor_id: string;
  enrolled_date: string;
  risk_level: "low" | "medium" | "high";
  avg_score: number;
  total_retries: number;
  total_time_spent: number;
  total_sessions: number;
  avg_rating: number;
  trend_score: number;
  trend_label: "improving" | "stable" | "declining";
}

export const LEARNERS: Learner[] = [
  { learner_id:"L001",name:"Learner 1",  cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:72.5,  total_retries:4,  total_time_spent:845,  total_sessions:40,avg_rating:2.25,trend_score:-51.9,trend_label:"declining" },
  { learner_id:"L002",name:"Learner 2",  cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:77.0,  total_retries:10, total_time_spent:982,  total_sessions:33,avg_rating:3.33,trend_score:-3.3, trend_label:"stable"    },
  { learner_id:"L003",name:"Learner 3",  cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:75.5,  total_retries:6,  total_time_spent:751,  total_sessions:42,avg_rating:2.75,trend_score:13.5, trend_label:"improving" },
  { learner_id:"L004",name:"Learner 4",  cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-09",risk_level:"medium",avg_score:70.75, total_retries:2,  total_time_spent:607,  total_sessions:34,avg_rating:2.0, trend_score:-1.5, trend_label:"stable"    },
  { learner_id:"L005",name:"Learner 5",  cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-12",risk_level:"low",   avg_score:73.25, total_retries:7,  total_time_spent:923,  total_sessions:34,avg_rating:2.5, trend_score:37.3, trend_label:"improving" },
  { learner_id:"L006",name:"Learner 6",  cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-13",risk_level:"low",   avg_score:72.75, total_retries:3,  total_time_spent:933,  total_sessions:39,avg_rating:2.33,trend_score:-2.0, trend_label:"stable"    },
  { learner_id:"L007",name:"Learner 7",  cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-13",risk_level:"high",  avg_score:64.625,total_retries:22, total_time_spent:530,  total_sessions:29,avg_rating:3.8, trend_score:-23.6,trend_label:"declining" },
  { learner_id:"L008",name:"Learner 8",  cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-13",risk_level:"medium",avg_score:74.375,total_retries:6,  total_time_spent:878,  total_sessions:33,avg_rating:4.0, trend_score:17.8, trend_label:"improving" },
  { learner_id:"L009",name:"Learner 9",  cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:73.875,total_retries:5,  total_time_spent:1014, total_sessions:26,avg_rating:4.0, trend_score:-17.3,trend_label:"declining" },
  { learner_id:"L010",name:"Learner 10", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:74.25, total_retries:1,  total_time_spent:681,  total_sessions:38,avg_rating:3.75,trend_score:-3.3, trend_label:"stable"    },
  { learner_id:"L011",name:"Learner 11", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:78.875,total_retries:7,  total_time_spent:893,  total_sessions:44,avg_rating:4.5, trend_score:-5.0, trend_label:"stable"    },
  { learner_id:"L012",name:"Learner 12", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-09",risk_level:"medium",avg_score:78.875,total_retries:4,  total_time_spent:897,  total_sessions:29,avg_rating:4.2, trend_score:3.8,  trend_label:"stable"    },
  { learner_id:"L013",name:"Learner 13", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:72.875,total_retries:5,  total_time_spent:756,  total_sessions:36,avg_rating:4.5, trend_score:-19.3,trend_label:"declining" },
  { learner_id:"L014",name:"Learner 14", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-14",risk_level:"high",  avg_score:59.75, total_retries:10, total_time_spent:879,  total_sessions:17,avg_rating:3.6, trend_score:15.8, trend_label:"improving" },
  { learner_id:"L015",name:"Learner 15", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:69.375,total_retries:3,  total_time_spent:1057, total_sessions:37,avg_rating:3.8, trend_score:1.8,  trend_label:"stable"    },
  { learner_id:"L016",name:"Learner 16", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-11",risk_level:"medium",avg_score:73.0,  total_retries:1,  total_time_spent:926,  total_sessions:40,avg_rating:3.0, trend_score:-20.3,trend_label:"declining" },
  { learner_id:"L017",name:"Learner 17", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:69.125,total_retries:7,  total_time_spent:935,  total_sessions:30,avg_rating:3.0, trend_score:-25.5,trend_label:"declining" },
  { learner_id:"L018",name:"Learner 18", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:70.125,total_retries:4,  total_time_spent:792,  total_sessions:30,avg_rating:3.0, trend_score:-20.7,trend_label:"declining" },
  { learner_id:"L019",name:"Learner 19", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:73.75, total_retries:5,  total_time_spent:771,  total_sessions:43,avg_rating:2.6, trend_score:-5.0, trend_label:"stable"    },
  { learner_id:"L020",name:"Learner 20", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-13",risk_level:"medium",avg_score:71.75, total_retries:5,  total_time_spent:1082, total_sessions:33,avg_rating:3.33,trend_score:-8.6, trend_label:"stable"    },
  { learner_id:"L021",name:"Learner 21", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-13",risk_level:"high",  avg_score:65.0,  total_retries:21, total_time_spent:539,  total_sessions:25,avg_rating:3.5, trend_score:6.8,  trend_label:"stable"    },
  { learner_id:"L022",name:"Learner 22", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:69.0,  total_retries:1,  total_time_spent:838,  total_sessions:44,avg_rating:3.0, trend_score:-27.8,trend_label:"declining" },
  { learner_id:"L023",name:"Learner 23", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:73.125,total_retries:7,  total_time_spent:958,  total_sessions:37,avg_rating:4.25,trend_score:9.9,  trend_label:"stable"    },
  { learner_id:"L024",name:"Learner 24", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"medium",avg_score:84.0,  total_retries:5,  total_time_spent:903,  total_sessions:36,avg_rating:3.5, trend_score:-6.4, trend_label:"stable"    },
  { learner_id:"L025",name:"Learner 25", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:69.375,total_retries:1,  total_time_spent:926,  total_sessions:37,avg_rating:3.0, trend_score:-42.6,trend_label:"declining" },
  { learner_id:"L026",name:"Learner 26", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-13",risk_level:"low",   avg_score:74.375,total_retries:10, total_time_spent:1075, total_sessions:27,avg_rating:3.0, trend_score:7.0,  trend_label:"stable"    },
  { learner_id:"L027",name:"Learner 27", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:77.125,total_retries:7,  total_time_spent:952,  total_sessions:42,avg_rating:2.75,trend_score:-24.0,trend_label:"declining" },
  { learner_id:"L028",name:"Learner 28", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-09",risk_level:"high",  avg_score:59.625,total_retries:16, total_time_spent:506,  total_sessions:22,avg_rating:3.67,trend_score:-18.1,trend_label:"declining" },
  { learner_id:"L029",name:"Learner 29", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:70.375,total_retries:8,  total_time_spent:1131, total_sessions:48,avg_rating:3.6, trend_score:10.5, trend_label:"improving" },
  { learner_id:"L030",name:"Learner 30", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:74.875,total_retries:7,  total_time_spent:925,  total_sessions:42,avg_rating:2.0, trend_score:-8.9, trend_label:"stable"    },
  { learner_id:"L031",name:"Learner 31", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:76.625,total_retries:3,  total_time_spent:842,  total_sessions:31,avg_rating:3.5, trend_score:-20.8,trend_label:"declining" },
  { learner_id:"L032",name:"Learner 32", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-13",risk_level:"medium",avg_score:81.25, total_retries:2,  total_time_spent:720,  total_sessions:37,avg_rating:2.0, trend_score:-4.3, trend_label:"stable"    },
  { learner_id:"L033",name:"Learner 33", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:75.875,total_retries:3,  total_time_spent:938,  total_sessions:29,avg_rating:3.0, trend_score:1.9,  trend_label:"stable"    },
  { learner_id:"L034",name:"Learner 34", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:76.625,total_retries:3,  total_time_spent:803,  total_sessions:47,avg_rating:3.5, trend_score:2.6,  trend_label:"stable"    },
  { learner_id:"L035",name:"Learner 35", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-12",risk_level:"high",  avg_score:59.625,total_retries:7,  total_time_spent:888,  total_sessions:25,avg_rating:3.25,trend_score:-5.3, trend_label:"stable"    },
  { learner_id:"L036",name:"Learner 36", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"medium",avg_score:74.25, total_retries:8,  total_time_spent:804,  total_sessions:32,avg_rating:4.0, trend_score:23.3, trend_label:"improving" },
  { learner_id:"L037",name:"Learner 37", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-13",risk_level:"low",   avg_score:75.875,total_retries:1,  total_time_spent:743,  total_sessions:38,avg_rating:3.6, trend_score:-11.8,trend_label:"declining" },
  { learner_id:"L038",name:"Learner 38", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:76.625,total_retries:5,  total_time_spent:970,  total_sessions:32,avg_rating:3.6, trend_score:-16.2,trend_label:"declining" },
  { learner_id:"L039",name:"Learner 39", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:72.375,total_retries:4,  total_time_spent:888,  total_sessions:35,avg_rating:2.67,trend_score:22.2, trend_label:"improving" },
  { learner_id:"L040",name:"Learner 40", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-12",risk_level:"medium",avg_score:74.625,total_retries:6,  total_time_spent:721,  total_sessions:37,avg_rating:4.25,trend_score:-27.3,trend_label:"declining" },
  { learner_id:"L041",name:"Learner 41", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-12",risk_level:"low",   avg_score:74.5,  total_retries:1,  total_time_spent:1027, total_sessions:31,avg_rating:0.0, trend_score:-5.2, trend_label:"stable"    },
  { learner_id:"L042",name:"Learner 42", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-13",risk_level:"high",  avg_score:67.625,total_retries:13, total_time_spent:637,  total_sessions:23,avg_rating:0.0, trend_score:-22.8,trend_label:"declining" },
  { learner_id:"L043",name:"Learner 43", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-13",risk_level:"low",   avg_score:71.0,  total_retries:8,  total_time_spent:709,  total_sessions:42,avg_rating:0.0, trend_score:-29.7,trend_label:"declining" },
  { learner_id:"L044",name:"Learner 44", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-12",risk_level:"medium",avg_score:70.375,total_retries:1,  total_time_spent:1009, total_sessions:35,avg_rating:0.0, trend_score:23.9, trend_label:"improving" },
  { learner_id:"L045",name:"Learner 45", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:72.875,total_retries:2,  total_time_spent:985,  total_sessions:43,avg_rating:0.0, trend_score:11.2, trend_label:"improving" },
  { learner_id:"L046",name:"Learner 46", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:78.5,  total_retries:4,  total_time_spent:757,  total_sessions:34,avg_rating:0.0, trend_score:-13.3,trend_label:"declining" },
  { learner_id:"L047",name:"Learner 47", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:72.0,  total_retries:4,  total_time_spent:995,  total_sessions:35,avg_rating:0.0, trend_score:23.9, trend_label:"improving" },
  { learner_id:"L048",name:"Learner 48", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"medium",avg_score:74.0,  total_retries:3,  total_time_spent:1010, total_sessions:32,avg_rating:0.0, trend_score:4.6,  trend_label:"stable"    },
  { learner_id:"L049",name:"Learner 49", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-12",risk_level:"high",  avg_score:62.125,total_retries:7,  total_time_spent:499,  total_sessions:19,avg_rating:0.0, trend_score:-58.7,trend_label:"declining" },
  { learner_id:"L050",name:"Learner 50", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-12",risk_level:"low",   avg_score:73.625,total_retries:5,  total_time_spent:916,  total_sessions:43,avg_rating:0.0, trend_score:19.9, trend_label:"improving" },
  { learner_id:"L051",name:"Learner 51", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-10",risk_level:"low",   avg_score:72.5,  total_retries:9,  total_time_spent:1062, total_sessions:32,avg_rating:0.0, trend_score:-17.2,trend_label:"declining" },
  { learner_id:"L052",name:"Learner 52", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-12",risk_level:"medium",avg_score:75.5,  total_retries:6,  total_time_spent:697,  total_sessions:45,avg_rating:0.0, trend_score:-25.9,trend_label:"declining" },
  { learner_id:"L053",name:"Learner 53", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:78.625,total_retries:7,  total_time_spent:951,  total_sessions:36,avg_rating:0.0, trend_score:38.8, trend_label:"improving" },
  { learner_id:"L054",name:"Learner 54", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-09",risk_level:"low",   avg_score:69.875,total_retries:5,  total_time_spent:913,  total_sessions:33,avg_rating:0.0, trend_score:-33.9,trend_label:"declining" },
  { learner_id:"L055",name:"Learner 55", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:73.25, total_retries:7,  total_time_spent:676,  total_sessions:32,avg_rating:0.0, trend_score:-0.2, trend_label:"stable"    },
  { learner_id:"L056",name:"Learner 56", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-10",risk_level:"high",  avg_score:61.625,total_retries:10, total_time_spent:814,  total_sessions:23,avg_rating:0.0, trend_score:-3.5, trend_label:"stable"    },
  { learner_id:"L057",name:"Learner 57", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:69.25, total_retries:1,  total_time_spent:966,  total_sessions:33,avg_rating:0.0, trend_score:-3.3, trend_label:"stable"    },
  { learner_id:"L058",name:"Learner 58", cohort:"Cohort-B",mentor_id:"mentor_102",enrolled_date:"2026-02-11",risk_level:"low",   avg_score:74.0,  total_retries:9,  total_time_spent:808,  total_sessions:33,avg_rating:0.0, trend_score:-24.0,trend_label:"declining" },
  { learner_id:"L059",name:"Learner 59", cohort:"Cohort-C",mentor_id:"mentor_103",enrolled_date:"2026-02-14",risk_level:"low",   avg_score:70.0,  total_retries:3,  total_time_spent:996,  total_sessions:27,avg_rating:0.0, trend_score:13.1, trend_label:"improving" },
  { learner_id:"L060",name:"Learner 60", cohort:"Cohort-A",mentor_id:"mentor_101",enrolled_date:"2026-02-10",risk_level:"medium",avg_score:71.25, total_retries:9,  total_time_spent:960,  total_sessions:35,avg_rating:0.0, trend_score:-28.5,trend_label:"declining" },
];

// ── Priority queue (from mentor_output.csv top 10) ────────────
export interface PriorityLearner {
  learner_id: string;
  name: string;
  cohort: string;
  mentor_id: string;
  risk_level: string;
  avg_score: number;
  trend_label: string;
  severity: "high" | "medium" | "low";
  priority_score: number;
  issue_type: string;
  recommended_action: string;
  insight_summary: string;
}

export const PRIORITY_LEARNERS: PriorityLearner[] = [
  { learner_id:"L007", name:"Learner 7",  cohort:"Cohort-B", mentor_id:"mentor_102", risk_level:"high", avg_score:64.625, trend_label:"declining", severity:"high", priority_score:7.2, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 64.6 · 22 retries · declining trend. Systemic content gap identified." },
  { learner_id:"L028", name:"Learner 28", cohort:"Cohort-B", mentor_id:"mentor_102", risk_level:"high", avg_score:59.625, trend_label:"declining", severity:"high", priority_score:6.6, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 59.6 · 16 retries · structured review plan needed." },
  { learner_id:"L042", name:"Learner 42", cohort:"Cohort-A", mentor_id:"mentor_101", risk_level:"high", avg_score:67.625, trend_label:"declining", severity:"high", priority_score:6.3, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 67.6 · 13 retries · foundational concepts missing." },
  { learner_id:"L058", name:"Learner 58", cohort:"Cohort-B", mentor_id:"mentor_102", risk_level:"low",  avg_score:74.0,   trend_label:"declining", severity:"high", priority_score:5.9, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 74.0 · 9 retries · 808 min invested, no improvement." },
  { learner_id:"L051", name:"Learner 51", cohort:"Cohort-A", mentor_id:"mentor_101", risk_level:"low",  avg_score:72.5,   trend_label:"declining", severity:"high", priority_score:5.9, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 72.5 · 9 retries · 1062 min, ineffective strategy." },
  { learner_id:"L060", name:"Learner 60", cohort:"Cohort-A", mentor_id:"mentor_101", risk_level:"medium",avg_score:71.25, trend_label:"declining", severity:"high", priority_score:5.9, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 71.25 · 9 retries · declining with high study effort." },
  { learner_id:"L043", name:"Learner 43", cohort:"Cohort-B", mentor_id:"mentor_102", risk_level:"low",  avg_score:71.0,   trend_label:"declining", severity:"high", priority_score:5.8, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 71.0 · 8 retries · 42 sessions, persistent difficulty." },
  { learner_id:"L049", name:"Learner 49", cohort:"Cohort-B", mentor_id:"mentor_102", risk_level:"high", avg_score:62.125, trend_label:"declining", severity:"high", priority_score:5.7, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 62.1 · 7 retries · 499 min, not retaining content." },
  { learner_id:"L017", name:"Learner 17", cohort:"Cohort-C", mentor_id:"mentor_103", risk_level:"low",  avg_score:69.125, trend_label:"declining", severity:"high", priority_score:5.7, issue_type:"individual", recommended_action:"Immediate 1:1 mentor intervention", insight_summary:"Score 69.1 · 7 retries · individual issue, needs 1:1 session." },
  { learner_id:"L027", name:"Learner 27", cohort:"Cohort-A", mentor_id:"mentor_101", risk_level:"low",  avg_score:77.125, trend_label:"declining", severity:"high", priority_score:5.7, issue_type:"systemic",   recommended_action:"Escalate to content team",        insight_summary:"Score 77.1 · 7 retries · moderate score but declining fast." },
];

// ── Module analytics (from module_analytics.csv) ─────────────
export interface ModuleAnalytic {
  cohort: string;
  module_id: string;
  module_name: string;
  total_learners: number;
  avg_score: number;
  fail_rate_pct: number;
  avg_retries: number;
  dropout_rate_pct: number;
  common_error_tag: string;
}

export const MODULE_ANALYTICS: ModuleAnalytic[] = [
  { cohort:"Cohort-A", module_id:"MOD-01", module_name:"Python Basics",    total_learners:20, avg_score:76.1, fail_rate_pct:0.0,  avg_retries:0.25, dropout_rate_pct:4.1,  common_error_tag:"none" },
  { cohort:"Cohort-A", module_id:"MOD-02", module_name:"Arrays & Strings", total_learners:20, avg_score:72.8, fail_rate_pct:0.0,  avg_retries:0.35, dropout_rate_pct:6.3,  common_error_tag:"off_by_one" },
  { cohort:"Cohort-A", module_id:"MOD-03", module_name:"Recursion",        total_learners:20, avg_score:74.6, fail_rate_pct:0.0,  avg_retries:0.25, dropout_rate_pct:6.1,  common_error_tag:"none" },
  { cohort:"Cohort-A", module_id:"MOD-04", module_name:"DP Module 1",      total_learners:20, avg_score:79.1, fail_rate_pct:0.0,  avg_retries:1.05, dropout_rate_pct:5.8,  common_error_tag:"none" },
  { cohort:"Cohort-A", module_id:"MOD-05", module_name:"DP Module 2",      total_learners:20, avg_score:53.9, fail_rate_pct:80.0, avg_retries:3.1,  dropout_rate_pct:19.8, common_error_tag:"recursion_overflow" },
  { cohort:"Cohort-A", module_id:"MOD-06", module_name:"Graphs",           total_learners:20, avg_score:72.0, fail_rate_pct:0.0,  avg_retries:0.6,  dropout_rate_pct:7.6,  common_error_tag:"none" },
  { cohort:"Cohort-A", module_id:"MOD-07", module_name:"Trees",            total_learners:20, avg_score:76.5, fail_rate_pct:0.0,  avg_retries:0.3,  dropout_rate_pct:4.2,  common_error_tag:"none" },
  { cohort:"Cohort-A", module_id:"MOD-08", module_name:"System Design",    total_learners:20, avg_score:79.4, fail_rate_pct:0.0,  avg_retries:0.2,  dropout_rate_pct:3.8,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-01", module_name:"Python Basics",    total_learners:20, avg_score:73.0, fail_rate_pct:0.0,  avg_retries:0.0,  dropout_rate_pct:3.0,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-02", module_name:"Arrays & Strings", total_learners:20, avg_score:77.5, fail_rate_pct:0.0,  avg_retries:0.2,  dropout_rate_pct:5.9,  common_error_tag:"off_by_one" },
  { cohort:"Cohort-B", module_id:"MOD-03", module_name:"Recursion",        total_learners:20, avg_score:74.6, fail_rate_pct:10.0, avg_retries:0.5,  dropout_rate_pct:5.3,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-04", module_name:"DP Module 1",      total_learners:20, avg_score:75.0, fail_rate_pct:5.0,  avg_retries:0.95, dropout_rate_pct:3.8,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-05", module_name:"DP Module 2",      total_learners:20, avg_score:49.0, fail_rate_pct:80.0, avg_retries:2.7,  dropout_rate_pct:19.7, common_error_tag:"recursion_overflow" },
  { cohort:"Cohort-B", module_id:"MOD-06", module_name:"Graphs",           total_learners:20, avg_score:73.5, fail_rate_pct:0.0,  avg_retries:0.35, dropout_rate_pct:6.4,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-07", module_name:"Trees",            total_learners:20, avg_score:79.9, fail_rate_pct:0.0,  avg_retries:0.4,  dropout_rate_pct:6.4,  common_error_tag:"none" },
  { cohort:"Cohort-B", module_id:"MOD-08", module_name:"System Design",    total_learners:20, avg_score:72.7, fail_rate_pct:10.0, avg_retries:0.5,  dropout_rate_pct:5.4,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-01", module_name:"Python Basics",    total_learners:20, avg_score:75.7, fail_rate_pct:0.0,  avg_retries:0.15, dropout_rate_pct:7.5,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-02", module_name:"Arrays & Strings", total_learners:20, avg_score:75.2, fail_rate_pct:10.0, avg_retries:0.75, dropout_rate_pct:7.7,  common_error_tag:"off_by_one" },
  { cohort:"Cohort-C", module_id:"MOD-03", module_name:"Recursion",        total_learners:20, avg_score:76.8, fail_rate_pct:5.0,  avg_retries:0.55, dropout_rate_pct:7.4,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-04", module_name:"DP Module 1",      total_learners:20, avg_score:78.0, fail_rate_pct:0.0,  avg_retries:0.25, dropout_rate_pct:5.9,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-05", module_name:"DP Module 2",      total_learners:20, avg_score:51.3, fail_rate_pct:70.0, avg_retries:2.7,  dropout_rate_pct:17.2, common_error_tag:"recursion_overflow" },
  { cohort:"Cohort-C", module_id:"MOD-06", module_name:"Graphs",           total_learners:20, avg_score:71.9, fail_rate_pct:0.0,  avg_retries:0.6,  dropout_rate_pct:3.3,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-07", module_name:"Trees",            total_learners:20, avg_score:73.2, fail_rate_pct:0.0,  avg_retries:0.5,  dropout_rate_pct:7.2,  common_error_tag:"none" },
  { cohort:"Cohort-C", module_id:"MOD-08", module_name:"System Design",    total_learners:20, avg_score:74.1, fail_rate_pct:5.0,  avg_retries:0.6,  dropout_rate_pct:4.5,  common_error_tag:"none" },
];

// ── Derived helpers ───────────────────────────────────────────
export const atRiskCount   = LEARNERS.filter(l => l.risk_level === "high").length;
export const decliningCount = LEARNERS.filter(l => l.trend_label === "declining").length;
export const improvingCount = LEARNERS.filter(l => l.trend_label === "improving").length;
export const avgScoreAll   = Math.round(LEARNERS.reduce((s, l) => s + l.avg_score, 0) / LEARNERS.length * 10) / 10;
export const totalLearners  = LEARNERS.length;
