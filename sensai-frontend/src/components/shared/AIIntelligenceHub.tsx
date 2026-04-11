"use client";

/**
 * AIIntelligenceHub — Write Layer
 *
 * Wraps AIInsightsPanel and adds:
 *   1. AI-generated structured COMMANDS from the API response
 *   2. "Apply" button per command → resolves courseId → calls mutation
 *   3. Confirmation dialog before execution
 *   4. Success/error feedback → cache invalidation → AI re-analyses
 *   5. Auto-execute flag for critical auto-trigger commands
 *
 * Architecture:
 *   AI response (commands[]) → resolve payload → mutation fn → state update → re-generate
 */

import { useState, useCallback, useEffect, useRef } from "react";
import {
  Zap, CheckCircle, XCircle, AlertTriangle, ChevronDown, ChevronUp,
  PlayCircle, Loader2, RotateCcw, Terminal,
} from "lucide-react";
import { useCourseStore } from "@/context/CourseContext";
import AIInsightsPanel, { type AIInsight, type InsightPersona } from "./AIInsightsPanel";

// ── Command types matching API schema ───────────────────────────
export interface AICommand {
  id:                 string;
  linkedInsightTitle: string;
  action:             "createLesson" | "addQuizQuestion" | "createAssessment" | "createCourse" | "createAssignment" | "enrollIn";
  priority:           "critical" | "high" | "medium" | "low";
  title:              string;
  description:        string;
  autoExecute:        boolean;
  payload:            Record<string, unknown>;
}

interface ExecutionResult {
  cmdId:   string;
  status:  "success" | "error" | "pending" | "skipped";
  message: string;
}

interface Props {
  persona:     InsightPersona;
  contextData: Record<string, unknown>;
  variant?:    "dark" | "light";
  cacheKey?:   string;
}

// ── Priority colours ─────────────────────────────────────────────
const P_COLOR = {
  critical: { bg: "#1e0812", border: "#6b1a1a", text: "#f87098", badge: "rgba(248,112,152,0.15)" },
  high:     { bg: "#1e1200", border: "#6b3a00", text: "#f5a623", badge: "rgba(245,166,35,0.15)"  },
  medium:   { bg: "#071a28", border: "#1a4a6a", text: "#60b8e0", badge: "rgba(96,184,224,0.15)"  },
  low:      { bg: "#0a1a0e", border: "#1e4a28", text: "#6aac8a", badge: "rgba(106,172,138,0.15)" },
};

// ── Execution log ─────────────────────────────────────────────────
function ExecutionLog({ results, dark }: { results: ExecutionResult[]; dark: boolean }) {
  if (!results.length) return null;
  return (
    <div style={{
      background: dark ? "#0d1117" : "#f6f8fa",
      border: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#e5e7eb"}`,
      borderRadius: 10, padding: "10px 14px", marginTop: 8,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
        <Terminal size={12} style={{ color: dark ? "rgba(255,255,255,0.4)" : "#9ca3af" }} />
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: dark ? "rgba(255,255,255,0.4)" : "#9ca3af", textTransform: "uppercase" }}>
          Execution Log
        </span>
      </div>
      {results.map(r => (
        <div key={r.cmdId} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 4 }}>
          {r.status === "success"  && <CheckCircle size={13} style={{ color: "#4ade80", flexShrink: 0, marginTop: 1 }} />}
          {r.status === "error"    && <XCircle     size={13} style={{ color: "#f87098", flexShrink: 0, marginTop: 1 }} />}
          {r.status === "pending"  && <Loader2     size={13} style={{ color: "#60b8e0", flexShrink: 0, marginTop: 1, animation: "sensai-spin 1s linear infinite" }} />}
          {r.status === "skipped"  && <AlertTriangle size={13} style={{ color: "#f5a623", flexShrink: 0, marginTop: 1 }} />}
          <span style={{ fontSize: 11, color: dark ? "rgba(255,255,255,0.6)" : "#374151", lineHeight: 1.5 }}>{r.message}</span>
        </div>
      ))}
    </div>
  );
}

// ── Single command card ───────────────────────────────────────────
function CommandCard({
  cmd, dark, result, onApply, onSkip, executing,
}: {
  cmd: AICommand; dark: boolean;
  result?: ExecutionResult;
  onApply: (cmd: AICommand) => void;
  onSkip:  (id: string)     => void;
  executing: boolean;
}) {
  const pCfg     = P_COLOR[cmd.priority] ?? P_COLOR.medium;
  const isDone   = result?.status === "success";
  const isError  = result?.status === "error";
  const isPending= result?.status === "pending";

  return (
    <div style={{
      background:   dark ? pCfg.bg    : "#ffffff",
      border:       `1px solid ${dark ? pCfg.border : "#e5e7eb"}`,
      borderRadius: 10, padding: "12px 14px",
      opacity: isDone ? 0.65 : 1,
      transition: "opacity 300ms",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        {/* Icon */}
        <div style={{
          width: 28, height: 28, borderRadius: 7, flexShrink: 0, marginTop: 1,
          background: dark ? pCfg.badge : `${pCfg.text}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {cmd.autoExecute
            ? <Zap size={13} style={{ color: pCfg.text }} />
            : <PlayCircle size={13} style={{ color: pCfg.text }} />
          }
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4, flexWrap: "wrap" }}>
            <span style={{
              fontSize: 9, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase",
              background: pCfg.badge, color: pCfg.text,
              padding: "1px 7px", borderRadius: 4,
            }}>{cmd.priority}</span>
            <span style={{
              fontSize: 9, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase",
              background: dark ? "rgba(255,255,255,0.07)" : "#f3f4f6",
              color: dark ? "rgba(255,255,255,0.45)" : "#6b7280",
              padding: "1px 7px", borderRadius: 4,
            }}>{cmd.action}</span>
            {cmd.autoExecute && (
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: "0.06em",
                background: "rgba(74,222,128,0.15)", color: "#4ade80",
                padding: "1px 7px", borderRadius: 4,
                display: "flex", alignItems: "center", gap: 3,
              }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", display: "inline-block", animation: "sensai-glow 1.4s ease-in-out infinite" }} />
                Auto-Execute
              </span>
            )}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "#e5e7eb" : "#111827", marginBottom: 3 }}>
            {cmd.title}
          </div>
          <div style={{ fontSize: 11, color: dark ? "rgba(255,255,255,0.5)" : "#6b7280", lineHeight: 1.5 }}>
            {cmd.description}
          </div>
          {cmd.linkedInsightTitle && (
            <div style={{ fontSize: 10, color: pCfg.text, marginTop: 4, fontStyle: "italic" }}>
              ↳ Fixes: {cmd.linkedInsightTitle}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
          {isDone ? (
            <span style={{ fontSize: 11, color: "#4ade80", display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
              <CheckCircle size={13} /> Applied
            </span>
          ) : isError ? (
            <span style={{ fontSize: 11, color: "#f87098", display: "flex", alignItems: "center", gap: 4, fontWeight: 600 }}>
              <XCircle size={13} /> Failed
            </span>
          ) : isPending ? (
            <span style={{ fontSize: 11, color: "#60b8e0", display: "flex", alignItems: "center", gap: 4 }}>
              <Loader2 size={13} style={{ animation: "sensai-spin 1s linear infinite" }} /> Applying…
            </span>
          ) : (
            <>
              <button
                onClick={() => onApply(cmd)}
                disabled={executing}
                style={{
                  background:   cmd.autoExecute ? "#4ade80" : `linear-gradient(135deg, ${pCfg.text}, ${pCfg.text}cc)`,
                  color:        cmd.autoExecute ? "#000" : "#fff",
                  border:       "none", borderRadius: 7, padding: "5px 12px",
                  fontSize: 11, fontWeight: 700, cursor: executing ? "not-allowed" : "pointer",
                  fontFamily: "inherit", display: "flex", alignItems: "center", gap: 5,
                  opacity: executing ? 0.6 : 1,
                  boxShadow: `0 2px 8px ${pCfg.text}44`,
                }}
              >
                <Zap size={10} /> Apply
              </button>
              <button
                onClick={() => onSkip(cmd.id)}
                disabled={executing}
                style={{
                  background: "transparent", color: dark ? "rgba(255,255,255,0.25)" : "#9ca3af",
                  border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e5e7eb"}`,
                  borderRadius: 7, padding: "4px 10px",
                  fontSize: 10, cursor: "pointer", fontFamily: "inherit",
                }}
              >
                Skip
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────
export default function AIIntelligenceHub({ persona, contextData, variant = "dark", cacheKey }: Props) {
  const dark = variant === "dark";
  const store = useCourseStore();

  const [commands,     setCommands]    = useState<AICommand[]>([]);
  const [results,      setResults]     = useState<ExecutionResult[]>([]);
  const [executing,    setExecuting]   = useState(false);
  const [showCommands, setShowCmds]    = useState(true);
  const [refreshKey,   setRefreshKey]  = useState(0);      // increments to force re-render of panel
  const [confirmCmd,   setConfirmCmd]  = useState<AICommand | null>(null);
  const autoRan = useRef(new Set<string>());

  // ── Receive commands from AIInsightsPanel via window event ──────
  useEffect(() => {
    const handler = (e: CustomEvent<{ commands: AICommand[]; persona: string }>) => {
      if (e.detail.persona !== persona) return;
      const cmds = e.detail.commands ?? [];
      setCommands(cmds);
      // Auto-execute critical flagged commands
      cmds.forEach(cmd => {
        if (cmd.autoExecute && !autoRan.current.has(cmd.id)) {
          autoRan.current.add(cmd.id);
          executeCommand(cmd, true);
        }
      });
    };
    window.addEventListener("sensai:commands" as never, handler as EventListener);
    return () => window.removeEventListener("sensai:commands" as never, handler as EventListener);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persona, store]);

  // ── Resolve courseId from title ──────────────────────────────────
  const resolveCourseId = useCallback((courseTitle: string): string | null => {
    const c = store.courses.find(x =>
      x.title.toLowerCase().includes(courseTitle.toLowerCase()) ||
      courseTitle.toLowerCase().includes(x.title.toLowerCase()),
    );
    return c?.id ?? null;
  }, [store.courses]);

  // ── Execute a single command ─────────────────────────────────────
  const executeCommand = useCallback(async (cmd: AICommand, silent = false) => {
    const p = cmd.payload;

    const log = (status: ExecutionResult["status"], message: string) => {
      setResults(prev => {
        const next = prev.filter(r => r.cmdId !== cmd.id);
        return [...next, { cmdId: cmd.id, status, message }];
      });
    };

    log("pending", `Executing: ${cmd.title}…`);
    await new Promise(r => setTimeout(r, 400));   // brief pause for UX

    try {
      switch (cmd.action) {
        case "createLesson": {
          const courseId = resolveCourseId(String(p.courseTitle ?? ""));
          if (!courseId) throw new Error(`Course not found: "${p.courseTitle}"`);
          store.addLesson({
            courseId,
            title:     String(p.lessonTitle  ?? "New AI-Generated Lesson"),
            content:   String(p.lessonContent ?? ""),
            videoUrl:  String(p.lessonVideoUrl ?? ""),
            duration:  String(p.lessonDuration ?? "30 min"),
            startDate: new Date().toISOString().split("T")[0],
            endDate:   new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0],
          });
          log("success", `✓ Lesson "${p.lessonTitle}" added to "${p.courseTitle}"`);
          break;
        }

        case "addQuizQuestion": {
          const courseId = resolveCourseId(String(p.courseTitle ?? ""));
          if (!courseId) throw new Error(`Course not found: "${p.courseTitle}"`);
          store.addQuizQuestion(courseId, {
            text:         String(p.questionText ?? ""),
            options:      (p.options as string[]) ?? ["Option A", "Option B", "Option C", "Option D"],
            correctIndex: Number(p.correctIndex ?? 0),
            explanation:  String(p.explanation ?? ""),
          });
          log("success", `✓ Quiz question added to "${p.courseTitle}"`);
          break;
        }

        case "createAssessment": {
          const courseId = resolveCourseId(String(p.courseTitle ?? ""));
          if (!courseId) throw new Error(`Course not found: "${p.courseTitle}"`);
          store.createAssessment({
            courseId,
            title:           String(p.assessmentTitle ?? "New Assessment"),
            description:     String(p.assessmentDesc  ?? ""),
            passingScorePct: Number(p.passingScore ?? 70),
            questions:       [],
            status:          "draft",
          });
          log("success", `✓ Assessment "${p.assessmentTitle}" created for "${p.courseTitle}"`);
          break;
        }

        case "createCourse": {
          store.createCourse({
            title:       String(p.courseName ?? "New Course"),
            description: String(p.lessonContent ?? ""),
            tags:        (p.courseTags as string[]) ?? [],
            status:      "draft",
          });
          log("success", `✓ Course "${p.courseName}" created as draft`);
          break;
        }

        case "createAssignment": {
          const courseId = resolveCourseId(String(p.courseTitle ?? ""));
          if (!courseId) throw new Error(`Course not found: "${p.courseTitle}"`);
          store.createAssignmentItem({
            courseId,
            courseTitle:     String(p.courseTitle ?? ""),
            title:           String(p.assignmentTitle ?? "New Assignment"),
            description:     String(p.assignmentDesc ?? ""),
            dueDate:         String(p.assignmentDue ?? new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0]),
            submissionTypes: ["text", "file"],
          });
          log("success", `✓ Assignment "${p.assignmentTitle}" created for "${p.courseTitle}"`);
          break;
        }

        case "enrollIn": {
          const courseId = resolveCourseId(String(p.courseTitle ?? ""));
          if (!courseId) throw new Error(`Course not found: "${p.courseTitle}"`);
          store.enrollIn(courseId, "current_student");
          log("success", `✓ Enrolled student in "${p.courseTitle}"`);
          break;
        }

        default:
          throw new Error(`Unknown action: ${cmd.action}`);
      }

      // After any mutation — invalidate cache and re-trigger AI
      if (!silent) {
        const storageKey = `sensai_ai_v2_${persona}_${cacheKey ?? "default"}`;
        localStorage.removeItem(storageKey);
        setRefreshKey(k => k + 1);
      }
    } catch (err) {
      log("error", `✗ ${String(err)}`);
    }
  }, [resolveCourseId, store, persona, cacheKey]);

  const handleApply = useCallback((cmd: AICommand) => {
    if (cmd.autoExecute) {
      executeCommand(cmd);
    } else {
      setConfirmCmd(cmd);
    }
  }, [executeCommand]);

  const handleConfirm = useCallback(() => {
    if (!confirmCmd) return;
    setConfirmCmd(null);
    setExecuting(true);
    executeCommand(confirmCmd).finally(() => setExecuting(false));
  }, [confirmCmd, executeCommand]);

  const handleSkip = useCallback((id: string) => {
    setResults(prev => [...prev.filter(r => r.cmdId !== id), { cmdId: id, status: "skipped", message: `Skipped command ${id}` }]);
  }, []);

  const pendingCmds  = commands.filter(c => !results.find(r => r.cmdId === c.id));
  const executedCmds = commands.filter(c =>  results.find(r => r.cmdId === c.id));

  return (
    <div>
      {/* ── AI Insights panel (read layer) ─────────────────────── */}
      <AIInsightsPanelWithCommands
        key={refreshKey}
        persona={persona}
        contextData={contextData}
        variant={variant}
        cacheKey={cacheKey}
      />

      {/* ── Commands panel (write layer) ───────────────────────── */}
      {commands.length > 0 && (
        <div style={{
          background:   dark ? "#161920" : "#ffffff",
          border:       `1px solid ${dark ? "rgba(74,222,128,0.2)" : "#d1fae5"}`,
          borderRadius: 16, overflow: "hidden", marginTop: 12,
        }}>
          {/* Header */}
          <div
            onClick={() => setShowCmds(v => !v)}
            style={{
              padding:    "12px 20px",
              background: dark
                ? "linear-gradient(135deg, rgba(74,222,128,0.08), rgba(74,222,128,0.03))"
                : "linear-gradient(135deg, #f0fdf4, #dcfce7)",
              borderBottom: showCommands ? `1px solid ${dark ? "rgba(74,222,128,0.15)" : "#bbf7d0"}` : "none",
              display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: dark ? "rgba(74,222,128,0.15)" : "#dcfce7",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Zap size={16} style={{ color: "#4ade80" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "#e5e7eb" : "#111827" }}>
                AI Action Layer — {commands.length} commands ready
              </div>
              <div style={{ fontSize: 11, color: dark ? "rgba(255,255,255,0.4)" : "#6b7280", marginTop: 1 }}>
                {pendingCmds.length} pending · {executedCmds.length} executed · Apply to mutate platform state
              </div>
            </div>
            {showCommands ? <ChevronUp size={14} style={{ color: dark ? "rgba(255,255,255,0.3)" : "#9ca3af" }} /> : <ChevronDown size={14} style={{ color: dark ? "rgba(255,255,255,0.3)" : "#9ca3af" }} />}
          </div>

          {showCommands && (
            <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
              {/* Pending commands */}
              {pendingCmds.map(cmd => (
                <CommandCard
                  key={cmd.id}
                  cmd={cmd}
                  dark={dark}
                  result={results.find(r => r.cmdId === cmd.id)}
                  onApply={handleApply}
                  onSkip={handleSkip}
                  executing={executing}
                />
              ))}

              {/* Already executed */}
              {executedCmds.map(cmd => (
                <CommandCard
                  key={cmd.id}
                  cmd={cmd}
                  dark={dark}
                  result={results.find(r => r.cmdId === cmd.id)}
                  onApply={handleApply}
                  onSkip={handleSkip}
                  executing={executing}
                />
              ))}

              {/* Execution log */}
              <ExecutionLog results={results} dark={dark} />

              {/* Re-analyse after actions */}
              {executedCmds.length > 0 && (
                <button
                  onClick={() => {
                    const storageKey = `sensai_ai_v2_${persona}_${cacheKey ?? "default"}`;
                    localStorage.removeItem(storageKey);
                    setRefreshKey(k => k + 1);
                    setCommands([]);
                    setResults([]);
                    autoRan.current.clear();
                  }}
                  style={{
                    background: "linear-gradient(135deg, #4ade80, #22c55e)",
                    color: "#000", border: "none", borderRadius: 8,
                    padding: "8px 16px", fontSize: 12, fontWeight: 700,
                    cursor: "pointer", fontFamily: "inherit",
                    display: "flex", alignItems: "center", gap: 7, alignSelf: "flex-start",
                    boxShadow: "0 2px 12px rgba(74,222,128,0.3)",
                  }}
                >
                  <RotateCcw size={13} /> Re-analyse After Actions
                </button>
              )}

              <div style={{ fontSize: 10, color: dark ? "rgba(255,255,255,0.15)" : "#d1d5db", textAlign: "center" }}>
                Actions persist to localStorage · AI re-analyses after execution · Feedback loop active
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Confirmation dialog ────────────────────────────────── */}
      {confirmCmd && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        }}>
          <div style={{
            background: dark ? "#1C1F2A" : "#ffffff",
            border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e5e7eb"}`,
            borderRadius: 16, padding: 24, maxWidth: 420, width: "100%",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
          }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: dark ? "#f1f5f9" : "#111827", marginBottom: 8 }}>
              Confirm Action
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#e5e7eb" : "#374151", marginBottom: 6 }}>
              {confirmCmd.title}
            </div>
            <div style={{ fontSize: 12, color: dark ? "rgba(255,255,255,0.5)" : "#6b7280", marginBottom: 16, lineHeight: 1.6 }}>
              {confirmCmd.description}
            </div>
            <div style={{
              background: dark ? "rgba(255,255,255,0.04)" : "#f9fafb",
              border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#e5e7eb"}`,
              borderRadius: 8, padding: "8px 12px", marginBottom: 16,
              fontSize: 11, color: dark ? "rgba(255,255,255,0.4)" : "#9ca3af",
            }}>
              Action: <strong style={{ color: dark ? "#60b8e0" : "#2563eb" }}>{confirmCmd.action}</strong>
              {confirmCmd.payload.courseTitle ? <> on <strong style={{ color: dark ? "#e5e7eb" : "#111827" }}>{String(confirmCmd.payload.courseTitle)}</strong></> : null}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                onClick={() => setConfirmCmd(null)}
                style={{ background: "transparent", color: dark ? "rgba(255,255,255,0.5)" : "#6b7280", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e5e7eb"}`, borderRadius: 8, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                style={{ background: "linear-gradient(135deg,#4ade80,#22c55e)", color: "#000", border: "none", borderRadius: 8, padding: "8px 20px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}
              >
                <Zap size={13} /> Execute Action
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes sensai-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes sensai-glow { 0%, 100% { opacity: 1; box-shadow: 0 0 4px #4ade80; } 50% { opacity: 0.5; box-shadow: none; } }
      `}</style>
    </div>
  );
}

// ── AIInsights sub-component that fires window event with commands ─
function AIInsightsPanelWithCommands({
  persona, contextData, variant, cacheKey,
}: {
  persona: InsightPersona; contextData: Record<string, unknown>;
  variant?: "dark" | "light"; cacheKey?: string;
}) {
  return (
    <AIInsightsPanel
      persona={persona}
      contextData={contextData}
      variant={variant}
      cacheKey={cacheKey}
      onCommandsReceived={(cmds: AICommand[], p: string) => {
        window.dispatchEvent(new CustomEvent("sensai:commands", { detail: { commands: cmds, persona: p } }));
      }}
    />
  );
}

// Re-export types
export type { AIInsight };
