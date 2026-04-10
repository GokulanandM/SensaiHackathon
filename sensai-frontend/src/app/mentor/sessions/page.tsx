"use client";

import { useState } from "react";
import { Video, Clock, Users, Calendar, Play, Eye } from "lucide-react";

interface Session {
  id: string;
  title: string;
  chapter: string;
  type: "live" | "replay" | "scheduled";
  cohort: string;
  participants: number;
  duration: string;
  date: string;
  description: string;
}

const SESSIONS: Session[] = [
  { id:"s1",  title:"DP Module 2 — Walkthrough & Common Errors", chapter:"DP Module 2",    type:"replay",    cohort:"Cohort-A", participants:18, duration:"52 min", date:"Apr 7, 2026",  description:"Full walkthrough of recursion_overflow errors seen in MOD-05. Worked through 3 student solutions live." },
  { id:"s2",  title:"Arrays & Strings — Off-by-One Deep Dive",   chapter:"Arrays & Strings",type:"replay",    cohort:"Cohort-B", participants:16, duration:"38 min", date:"Apr 6, 2026",  description:"Identified patterns in off_by_one bugs. Reviewed 5 common solutions from this cohort." },
  { id:"s3",  title:"Office Hours — Open Q&A",                   chapter:"General",         type:"replay",    cohort:"Cohort-C", participants:9,  duration:"44 min", date:"Apr 5, 2026",  description:"Open session covering recursion, DP, and system design questions from learners." },
  { id:"s4",  title:"Graphs — BFS vs DFS Intuition",             chapter:"Graphs",          type:"scheduled", cohort:"Cohort-A", participants:20, duration:"60 min", date:"Apr 12, 2026", description:"Scheduled live session to reinforce graph traversal fundamentals. All learners invited." },
  { id:"s5",  title:"Trees — Balancing & Traversal",             chapter:"Trees",           type:"scheduled", cohort:"Cohort-B", participants:20, duration:"45 min", date:"Apr 13, 2026", description:"Covering AVL/BST balancing logic and traversal order before final assessments." },
  { id:"s6",  title:"1:1 with Learner 7 — Intervention Session", chapter:"Priority Queue",  type:"scheduled", cohort:"Cohort-B", participants:1,  duration:"30 min", date:"Apr 11, 2026", description:"Individual session to address systemic gaps identified via priority queue. Focus on DP Module 2." },
  { id:"s7",  title:"System Design — Intro & Case Studies",       chapter:"System Design",   type:"live",      cohort:"Cohort-C", participants:14, duration:"—",      date:"Live now",     description:"Currently in progress. Covering CAP theorem and real-world distributed systems cases." },
];

const TYPE_LABELS: Record<string, string> = { live: "Live", replay: "Replay", scheduled: "Scheduled" };

export default function MentorSessionsPage() {
  const [activeTab, setActiveTab] = useState<"all" | "live" | "replay" | "scheduled">("all");

  const filtered = SESSIONS.filter(s => activeTab === "all" || s.type === activeTab);

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Sessions</h1>
          <p>Replay recordings, live rooms & scheduled sessions</p>
        </div>
        <div className="m-page-actions">
          <button className="m-btn primary">
            <Video size={14} /> New Session
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="m-filter-bar">
        <div className="m-tab-group">
          {(["all","live","replay","scheduled"] as const).map(t => (
            <button
              key={t}
              className={`m-tab${activeTab === t ? " active" : ""}`}
              onClick={() => setActiveTab(t)}
            >
              {t === "all" ? "All" : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      {/* Session cards */}
      <div className="m-room-grid">
        {filtered.map(s => (
          <div key={s.id} className={`m-room-card ${s.type}`}>
            <div className="m-room-chapter">{s.chapter}</div>
            <div className="m-room-title">{s.title}</div>
            <p style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)", margin: 0, lineHeight: 1.5 }}>
              {s.description}
            </p>
            <div className="m-room-footer">
              <div className="m-room-meta">
                {s.type === "live" ? (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--rose-400)", animation: "pulse-dot 1.8s ease-in-out infinite", display: "inline-block" }} />
                    Live now
                  </span>
                ) : (
                  <>
                    <Calendar size={11} /> {s.date}
                  </>
                )}
                &nbsp;·&nbsp;
                {s.type !== "scheduled"
                  ? <><Clock size={11} /> {s.duration}</>
                  : <><Users size={11} /> {s.participants} learners</>
                }
              </div>
              <div style={{ display: "flex", gap: "var(--space-2)" }}>
                {s.type === "replay" && (
                  <button className="m-btn secondary sm"><Play size={11} /> Watch</button>
                )}
                {s.type === "live" && (
                  <button className="m-btn primary sm"><Eye size={11} /> Join</button>
                )}
                {s.type === "scheduled" && (
                  <button className="m-btn secondary sm"><Calendar size={11} /> Details</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="m-empty">
          <div className="m-empty-icon"><Video size={24} /></div>
          <div className="m-empty-title">No sessions</div>
          <div className="m-empty-desc">No {activeTab} sessions found.</div>
        </div>
      )}
    </div>
  );
}
