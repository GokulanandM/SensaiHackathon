"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { LEARNERS, PRIORITY_LEARNERS } from "@/data/mentorData";
import {
  ArrowLeft, Clock, Send, PhoneOff, User, Users,
  MessageSquare, FileText, ChevronRight, TrendingDown,
  TrendingUp, Minus, AlertCircle, CheckCircle2, Mic, MicOff,
} from "lucide-react";

const MENTOR_NAME = "Dr. Gokulanand";

// ── Simulated learner auto-responses ──────────────────────────
const AUTO_RESPONSES: Record<string, string[]> = {
  default: [
    "Thank you for reaching out. I'm struggling with the recursion concepts.",
    "I've been trying to practice but keep getting stack overflow errors.",
    "Could you explain when to use memoization vs tabulation?",
    "I think I need more examples. The ones in the module are confusing.",
    "I'll try to review the material again after this session.",
  ],
  high: [
    "I feel like I'm falling behind despite studying every day.",
    "The DP Module 2 is really hard — I don't understand the base cases.",
    "I get confused between top-down and bottom-up approaches.",
    "Could we go through a simple example from scratch?",
    "I'll focus on what you suggested and come back if I'm still stuck.",
  ],
};

function getAutoReply(riskLevel: string, msgIndex: number): string {
  const pool = riskLevel === "high" ? AUTO_RESPONSES.high : AUTO_RESPONSES.default;
  return pool[msgIndex % pool.length];
}

// ── Timer hook ─────────────────────────────────────────────────
function useTimer() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const fmt = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return { fmt, running, start: () => setRunning(true), stop: () => setRunning(false), reset: () => { setRunning(false); setSeconds(0); } };
}

// ── Avatar ─────────────────────────────────────────────────────
const AV_COLORS = [
  { bg: "#1e2a4a", text: "#6678c4", border: "#2a3a6a" },
  { bg: "#1e2a1e", text: "#5a9e6a", border: "#2a4a2a" },
  { bg: "#2a1e2a", text: "#9a6ac4", border: "#4a2a6a" },
  { bg: "#2a2010", text: "#c4966a", border: "#6a4a20" },
  { bg: "#2a1015", text: "#c45060", border: "#6a2030" },
];
function avStyle(id: string) { return AV_COLORS[id.charCodeAt(1) % AV_COLORS.length]; }

// ── Message types ──────────────────────────────────────────────
interface Msg { id: string; from: "mentor" | "learner"; text: string; time: string; }
function timeNow() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

// ── Main component (wrapped in Suspense for searchParams) ──────
function OneOnOneRoom() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const learnerId    = searchParams.get("id") ?? "";

  const learner  = LEARNERS.find(l => l.learner_id === learnerId);
  const priority = PRIORITY_LEARNERS.find(p => p.learner_id === learnerId);

  // Waiting queue: priority learners excluding current
  const waitQueue = PRIORITY_LEARNERS.filter(p => p.learner_id !== learnerId);

  const timer      = useTimer();
  const [msgs, setMsgs]     = useState<Msg[]>([]);
  const [input, setInput]   = useState("");
  const [notes, setNotes]   = useState("");
  const [muted, setMuted]   = useState(false);
  const [ended, setEnded]   = useState(false);
  const [autoIdx, setAutoIdx] = useState(0);
  const [typing, setTyping]   = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const chatRef = useRef<HTMLDivElement>(null);

  // Start session immediately
  useEffect(() => {
    if (!learner) return;
    timer.start();
    setMsgs([{
      id: "sys-1", from: "mentor", time: timeNow(),
      text: `Hi ${learner.name}! Thanks for joining. I wanted to check in on your progress. How are you feeling about the recent modules?`,
    }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [learner?.learner_id]);

  // Auto-scroll chat
  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const sendMessage = useCallback(() => {
    if (!input.trim() || !learner) return;
    const mentorMsg: Msg = { id: `m-${Date.now()}`, from: "mentor", text: input.trim(), time: timeNow() };
    setMsgs(prev => [...prev, mentorMsg]);
    setInput("");

    // Simulate learner typing + reply
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const reply: Msg = {
        id: `l-${Date.now()}`, from: "learner",
        text: getAutoReply(learner.risk_level, autoIdx),
        time: timeNow(),
      };
      setMsgs(prev => [...prev, reply]);
      setAutoIdx(i => i + 1);
    }, 1400 + Math.random() * 800);
  }, [input, learner, autoIdx]);

  const endSession = () => {
    timer.stop();
    setEnded(true);
  };

  const nextLearner = () => {
    if (waitQueue.length > 0) {
      timer.reset();
      setEnded(false);
      setMsgs([]);
      setNotes("");
      setAutoIdx(0);
      router.push(`/mentor/sessions/1on1?id=${waitQueue[0].learner_id}`);
    } else {
      router.push("/mentor/sessions");
    }
  };

  if (!learner) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: 16 }}>
        <User size={40} style={{ color: "#6b7280" }} />
        <p style={{ color: "#6b7280", fontSize: 14 }}>No learner selected</p>
        <Link href="/mentor" style={{ color: "#6678c4", fontSize: 13 }}>← Back to dashboard</Link>
      </div>
    );
  }

  const av = avStyle(learner.learner_id);
  const trendColor = learner.trend_label === "improving" ? "#38a68a" : learner.trend_label === "declining" ? "#d63460" : "#f5a623";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px)", gap: 0 }}>
      {/* ── Top bar ──────────────────────────────── */}
      <div style={{
        background: "#1C1F2A", borderBottom: "1px solid rgba(255,255,255,0.08)",
        padding: "12px 20px", display: "flex", alignItems: "center", gap: 16,
        flexShrink: 0,
      }}>
        <Link href="/mentor" style={{ display: "flex", alignItems: "center", gap: 6, color: "#6b7280", fontSize: 12, textDecoration: "none" }}>
          <ArrowLeft size={14} /> Dashboard
        </Link>
        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.08)" }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: "#e5e7eb", fontFamily: "var(--font-display)" }}>
          1:1 Session Room
        </span>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          {/* Live timer */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: ended ? "#1a1a1a" : "#0d2a1a", border: `1px solid ${ended ? "#333" : "#1a5a3a"}`, borderRadius: 8, padding: "4px 12px" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: ended ? "#6b7280" : "#38a68a", animation: ended ? "none" : "pulse 1.5s infinite" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, color: ended ? "#6b7280" : "#38a68a" }}>
              {timer.fmt}
            </span>
          </div>
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
          {/* Mute */}
          <button
            onClick={() => setMuted(m => !m)}
            style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
              background: muted ? "#2a1014" : "#1c1f2a",
              border: `1px solid ${muted ? "#5a2030" : "rgba(255,255,255,0.1)"}`,
              borderRadius: 8, cursor: "pointer",
              color: muted ? "#d63460" : "#9ca3af", fontSize: 12,
            }}
          >
            {muted ? <MicOff size={13} /> : <Mic size={13} />}
            {muted ? "Unmute" : "Mute"}
          </button>
          {!ended ? (
            <button
              onClick={endSession}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
                background: "#2a0a14", border: "1px solid #5a1a2a",
                borderRadius: 8, cursor: "pointer", color: "#f87098", fontSize: 12, fontWeight: 700,
              }}
            >
              <PhoneOff size={13} /> End Session
            </button>
          ) : (
            <button
              onClick={nextLearner}
              style={{
                display: "flex", alignItems: "center", gap: 6, padding: "6px 14px",
                background: "#0a2a1a", border: "1px solid #1a5a3a",
                borderRadius: 8, cursor: "pointer", color: "#38a68a", fontSize: 12, fontWeight: 700,
              }}
            >
              {waitQueue.length > 0 ? <><ChevronRight size={13} /> Next Learner</> : <><CheckCircle2 size={13} /> Finish</>}
            </button>
          )}
        </div>
      </div>

      {/* ── Body ─────────────────────────────────── */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 320px", overflow: "hidden" }}>

        {/* Left: Chat + Notes */}
        <div style={{ display: "flex", flexDirection: "column", borderRight: "1px solid rgba(255,255,255,0.06)", overflow: "hidden" }}>
          {/* Learner card */}
          <div style={{
            padding: "14px 20px", background: "#14161d",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{
              width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
              background: av.bg, border: `2px solid ${av.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, fontWeight: 800, color: av.text,
            }}>
              {learner.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb" }}>{learner.name}</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6b7280", background: "#0d0e12", padding: "1px 6px", borderRadius: 4 }}>{learner.learner_id}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: trendColor }}>
                  {learner.trend_label === "improving" ? <TrendingUp size={12} style={{display:"inline"}} /> : learner.trend_label === "declining" ? <TrendingDown size={12} style={{display:"inline"}} /> : <Minus size={12} style={{display:"inline"}} />}
                  {" "}{learner.trend_label}
                </span>
              </div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                {learner.cohort} · Score {learner.avg_score.toFixed(1)} · {learner.total_retries} retries · {learner.total_sessions} sessions
              </div>
            </div>
            <button
              onClick={() => setShowProfile(s => !s)}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "5px 10px",
                background: "#1c1f2a", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 7, cursor: "pointer", color: "#9ca3af", fontSize: 11,
              }}
            >
              <User size={12} /> Profile
            </button>
          </div>

          {/* Priority insight strip */}
          {priority && (
            <div style={{
              padding: "8px 20px", background: "#1e0810",
              borderBottom: "1px solid rgba(214,52,96,0.2)",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <AlertCircle size={13} style={{ color: "#d63460", flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: "#e0a0b0" }}>{priority.insight_summary}</span>
            </div>
          )}

          {/* Chat messages */}
          <div ref={chatRef} style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
            {msgs.map(msg => {
              const isMe = msg.from === "mentor";
              return (
                <div key={msg.id} style={{ display: "flex", gap: 10, flexDirection: isMe ? "row-reverse" : "row" }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
                    background: isMe ? "#1e2a4a" : av.bg,
                    border: `1.5px solid ${isMe ? "#2a3a6a" : av.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 800, color: isMe ? "#6678c4" : av.text,
                  }}>
                    {isMe ? "M" : learner.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                  </div>
                  <div style={{ maxWidth: "72%", display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start", gap: 3 }}>
                    <span style={{ fontSize: 10, color: "#6b7280" }}>
                      {isMe ? MENTOR_NAME : learner.name} · {msg.time}
                    </span>
                    <div style={{
                      padding: "10px 14px", borderRadius: isMe ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
                      background: isMe ? "#1e2a4a" : "#1C1F2A",
                      border: `1px solid ${isMe ? "#2a3a6a" : "rgba(255,255,255,0.07)"}`,
                      fontSize: 13, color: "#e5e7eb", lineHeight: 1.5,
                    }}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}
            {typing && (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: av.bg, border: `1.5px solid ${av.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, color: av.text }}>
                  {learner.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                </div>
                <div style={{ padding: "10px 14px", borderRadius: "4px 14px 14px 14px", background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.07)", display: "flex", gap: 4, alignItems: "center" }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#6b7280", animation: `bounce 1s ${i * 0.2}s infinite` }} />
                  ))}
                  <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }`}</style>
                </div>
              </div>
            )}
          </div>

          {/* Message input */}
          {!ended ? (
            <div style={{ padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 10 }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
                placeholder="Type a message…"
                style={{
                  flex: 1, background: "#1C1F2A", border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 10, padding: "10px 14px", color: "#e5e7eb", fontSize: 13,
                  outline: "none", fontFamily: "var(--font-body)",
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                style={{
                  width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                  background: input.trim() ? "#38a68a" : "#1c1f2a",
                  border: `1px solid ${input.trim() ? "#38a68a" : "rgba(255,255,255,0.1)"}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: input.trim() ? "pointer" : "not-allowed", color: "#fff",
                  transition: "background 200ms",
                }}
              >
                <Send size={15} />
              </button>
            </div>
          ) : (
            <div style={{ padding: "14px 20px", borderTop: "1px solid rgba(255,255,255,0.06)", background: "#0d1a12", textAlign: "center" }}>
              <CheckCircle2 size={16} style={{ color: "#38a68a", display: "inline", marginRight: 6 }} />
              <span style={{ fontSize: 13, color: "#38a68a", fontWeight: 600 }}>Session ended · {timer.fmt} total</span>
            </div>
          )}

          {/* Notes */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "#0d0e12" }}>
            <div style={{ padding: "8px 20px 4px", display: "flex", alignItems: "center", gap: 6 }}>
              <FileText size={12} style={{ color: "#6b7280" }} />
              <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>Session Notes</span>
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add notes about this session…"
              style={{
                width: "100%", background: "transparent", border: "none", padding: "6px 20px 14px",
                color: "#9ca3af", fontSize: 12, resize: "none", outline: "none",
                fontFamily: "var(--font-body)", lineHeight: 1.6, minHeight: 72,
                boxSizing: "border-box",
              }}
            />
          </div>
        </div>

        {/* Right: Waiting Queue */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={15} style={{ color: "#6b7280" }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Waiting Queue
            </span>
            <span style={{ marginLeft: "auto", background: "#2a1a00", color: "#f5a623", border: "1px solid #5a3a00", borderRadius: 99, fontSize: 10, fontWeight: 700, padding: "1px 7px" }}>
              {waitQueue.length}
            </span>
          </div>

          {/* Queue items */}
          <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
            {waitQueue.length === 0 ? (
              <div style={{ padding: 24, textAlign: "center", color: "#6b7280", fontSize: 12 }}>
                <CheckCircle2 size={20} style={{ margin: "0 auto 8px", color: "#38a68a" }} />
                No one waiting
              </div>
            ) : waitQueue.map((p, i) => {
              const l = LEARNERS.find(x => x.learner_id === p.learner_id);
              const av2 = avStyle(p.learner_id);
              return (
                <div
                  key={p.learner_id}
                  style={{
                    padding: "10px 16px", display: "flex", gap: 10, alignItems: "center",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                    background: i === 0 ? "rgba(56,166,138,0.05)" : "transparent",
                    borderLeft: i === 0 ? "2px solid #38a68a" : "2px solid transparent",
                  }}
                >
                  <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: "#6b7280", width: 14, flexShrink: 0 }}>#{i + 1}</span>
                  <div style={{
                    width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
                    background: av2.bg, border: `1.5px solid ${av2.border}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 11, fontWeight: 800, color: av2.text,
                  }}>
                    {p.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: i === 0 ? "#e5e7eb" : "#9ca3af", display: "flex", alignItems: "center", gap: 6 }}>
                      {p.name}
                      {i === 0 && <span style={{ fontSize: 9, background: "#0d2a1a", color: "#38a68a", border: "1px solid #1a5a3a", borderRadius: 4, padding: "1px 5px" }}>NEXT</span>}
                    </div>
                    <div style={{ fontSize: 10, color: "#6b7280", marginTop: 1 }}>
                      {p.cohort} · Score {p.avg_score.toFixed(1)} · P{p.priority_score}
                    </div>
                  </div>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 4,
                    background: p.severity === "high" ? "#2a0a14" : "#2a1a00",
                    color: p.severity === "high" ? "#f87098" : "#f5a623",
                    border: `1px solid ${p.severity === "high" ? "#5a1a2a" : "#5a3a00"}`,
                    flexShrink: 0,
                  }}>
                    {p.severity}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Current session quick stats */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "14px 16px", background: "#1C1F2A" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 10 }}>
              Current Session Stats
            </div>
            {[
              { label: "Messages sent",   value: msgs.filter(m => m.from === "mentor").length },
              { label: "Learner replies",  value: msgs.filter(m => m.from === "learner").length },
              { label: "Notes length",     value: `${notes.length} chars` },
              { label: "Duration",         value: timer.fmt },
            ].map(row => (
              <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
                <span style={{ fontSize: 11, color: "#6b7280" }}>{row.label}</span>
                <span style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "#e5e7eb", fontWeight: 600 }}>{row.value}</span>
              </div>
            ))}
          </div>

          {/* Quick chat prompts */}
          <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
              <MessageSquare size={11} style={{ display: "inline", marginRight: 4 }} />
              Quick Prompts
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {[
                "Can you walk me through what you've tried so far?",
                "Let's look at this example together.",
                "That's a great question! Here's how I think about it…",
              ].map(p => (
                <button
                  key={p}
                  onClick={() => setInput(p)}
                  style={{
                    background: "#14161D", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 7, padding: "6px 10px", textAlign: "left",
                    fontSize: 11, color: "#9ca3af", cursor: "pointer",
                    lineHeight: 1.4,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Learner profile slide-in */}
      {showProfile && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9998,
          background: "rgba(0,0,0,0.6)",
          display: "flex", alignItems: "center", justifyContent: "flex-end",
        }}
          onClick={e => { if (e.target === e.currentTarget) setShowProfile(false); }}
        >
          <div style={{
            width: 460, height: "100vh", background: "#14161D",
            borderLeft: "1px solid rgba(255,255,255,0.1)",
            overflowY: "auto", padding: 24,
            boxShadow: "-8px 0 40px rgba(0,0,0,0.6)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#e5e7eb", fontFamily: "var(--font-display)" }}>Learner Profile</span>
              <button onClick={() => setShowProfile(false)} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer" }}>
                ✕
              </button>
            </div>
            {/* Inline mini profile */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: av.bg, border: `2px solid ${av.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 800, color: av.text }}>
                  {learner.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#f0f0f5", fontFamily: "var(--font-display)" }}>{learner.name}</div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{learner.learner_id} · {learner.cohort}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>Enrolled {new Date(learner.enrolled_date).toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" })}</div>
                </div>
              </div>
              {[
                { label: "Avg Score",    value: learner.avg_score.toFixed(1), color: learner.avg_score >= 72 ? "#38a68a" : "#d63460" },
                { label: "Risk Level",   value: learner.risk_level,           color: learner.risk_level === "high" ? "#d63460" : learner.risk_level === "medium" ? "#f5a623" : "#38a68a" },
                { label: "Trend",        value: learner.trend_label,          color: trendColor },
                { label: "Sessions",     value: String(learner.total_sessions) },
                { label: "Retries",      value: String(learner.total_retries), color: learner.total_retries > 10 ? "#d63460" : "#e5e7eb" },
                { label: "Time Spent",   value: `${(learner.total_time_spent/60).toFixed(1)} hrs` },
                { label: "Avg Rating",   value: learner.avg_rating > 0 ? `${learner.avg_rating.toFixed(1)} ★` : "N/A" },
                { label: "Trend Score",  value: `${learner.trend_score > 0 ? "+" : ""}${learner.trend_score.toFixed(1)}`, color: learner.trend_score > 0 ? "#38a68a" : "#d63460" },
              ].map(row => (
                <div key={row.label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "#1c1f2a", borderRadius: 8 }}>
                  <span style={{ fontSize: 12, color: "#6b7280" }}>{row.label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, fontFamily: "var(--font-mono)", color: (row as {color?:string}).color ?? "#e5e7eb" }}>{row.value}</span>
                </div>
              ))}
              {priority && (
                <div style={{ background: "#1e0812", border: "1px solid #5a1a2a", borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#f87098", marginBottom: 6 }}>Priority Insight</div>
                  <p style={{ margin: 0, fontSize: 12, color: "#e0a0b0", lineHeight: 1.55 }}>{priority.insight_summary}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OneOnOnePageWrapper() {
  return (
    <Suspense fallback={<div style={{ padding: 40, color: "#6b7280", textAlign: "center" }}>Loading session…</div>}>
      <OneOnOneRoom />
    </Suspense>
  );
}
