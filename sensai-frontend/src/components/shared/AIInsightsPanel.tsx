"use client";

import { useState, useCallback, useEffect } from "react";
import {
  RefreshCw, AlertTriangle, TrendingUp, Lightbulb,
  ShieldAlert, Zap, ChevronDown, ChevronUp,
  GraduationCap, Users, BookOpen, LayoutDashboard,
  User, Layers, Cpu, Sparkles, PenLine, UserRound,
} from "lucide-react";

// ── Types ────────────────────────────────────────────────────────
export interface AIInsight {
  priority:         "critical" | "high" | "medium" | "low";
  category:         string;
  issueType:        "individual" | "systemic" | "both";
  triggerType:      "auto-trigger" | "suggested";
  interventionType?: "lesson_rethink" | "mentor_intervention" | "healthy" | "N/A";
  title:            string;
  detail:           string;
  action:           string;
  impact:           string;
}

interface AIResponse {
  summary:  string;
  insights: AIInsight[];
}

export type InsightPersona = "student" | "mentor" | "creator" | "operator";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyCommand = any;

interface Props {
  persona:              InsightPersona;
  contextData:          Record<string, unknown>;
  variant?:             "dark" | "light";
  cacheKey?:            string;
  onCommandsReceived?:  (commands: AnyCommand[], persona: string) => void;
}

// ── Persona config ────────────────────────────────────────────────
const PERSONA_CONFIG: Record<InsightPersona, {
  title:       string;
  subtitle:    string;
  Icon:        React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  gradFrom:    string;
  gradTo:      string;
}> = {
  student:  { title: "Your Study Roadmap",          subtitle: "Personalised focus areas, weak spots, and next steps", Icon: GraduationCap, gradFrom: "#3b5ede", gradTo: "#7c4dff" },
  mentor:   { title: "Learner Intervention Radar",  subtitle: "Who needs help now — individual vs systemic, pattern vs anomaly", Icon: Users,        gradFrom: "#0d9488", gradTo: "#059669" },
  creator:  { title: "Content Performance Advisor", subtitle: "Where content is failing, which are patterns vs anomalies", Icon: BookOpen,      gradFrom: "#7c3aed", gradTo: "#db2777" },
  operator: { title: "Platform Health Command",     subtitle: "Cohort health, auto-trigger alerts, engagement trends", Icon: LayoutDashboard, gradFrom: "#d97706", gradTo: "#dc2626" },
};

// ── Priority config ───────────────────────────────────────────────
const PRIORITY_CONFIG = {
  critical: { label: "CRITICAL", Icon: ShieldAlert,   darkBg: "#200a0a", darkBorder: "#6b1a1a", darkText: "#f87098", lightBg: "#fff0f0", lightBorder: "#fca5a5", lightText: "#dc2626" },
  high:     { label: "HIGH",     Icon: AlertTriangle,  darkBg: "#1e1200", darkBorder: "#6b3a00", darkText: "#f5a623", lightBg: "#fffbeb", lightBorder: "#fcd34d", lightText: "#d97706" },
  medium:   { label: "MEDIUM",   Icon: TrendingUp,     darkBg: "#071a28", darkBorder: "#1a4a6a", darkText: "#60b8e0", lightBg: "#eff6ff", lightBorder: "#93c5fd", lightText: "#2563eb" },
  low:      { label: "LOW",      Icon: Lightbulb,      darkBg: "#0a1a0e", darkBorder: "#1e4a28", darkText: "#6aac8a", lightBg: "#f0fdf4", lightBorder: "#86efac", lightText: "#16a34a" },
};

// ── Issue-type badge ──────────────────────────────────────────────
function IssueTypeBadge({ type, dark }: { type: AIInsight["issueType"]; dark: boolean }) {
  const cfg = {
    individual: { label: "Individual",  Icon: User,   bg: dark ? "rgba(96,184,224,0.15)" : "#dbeafe", text: dark ? "#60b8e0" : "#1d4ed8" },
    systemic:   { label: "Systemic",    Icon: Layers, bg: dark ? "rgba(245,166,35,0.15)"  : "#fef3c7", text: dark ? "#f5a623" : "#b45309" },
    both:       { label: "Both",        Icon: Cpu,    bg: dark ? "rgba(248,112,152,0.15)" : "#fce7f3", text: dark ? "#f87098" : "#be185d" },
  }[type] ?? { label: type, Icon: Zap, bg: "transparent", text: "#9ca3af" };

  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 700, letterSpacing: "0.06em",
      background: cfg.bg, color: cfg.text,
      padding: "2px 8px", borderRadius: 20,
    }}>
      <cfg.Icon size={9} /> {cfg.label}
    </span>
  );
}

// ── Intervention-type badge (creator only) ────────────────────────
function InterventionBadge({ type, dark }: { type: AIInsight["interventionType"]; dark: boolean }) {
  if (!type || type === "N/A" || type === "healthy") return null;
  const cfg = type === "lesson_rethink"
    ? { label: "Rethink Lesson", Icon: PenLine,    bg: dark ? "rgba(239,68,68,0.15)"  : "#fee2e2", text: dark ? "#f87171" : "#b91c1c" }
    : { label: "1:1 Mentorship", Icon: UserRound,  bg: dark ? "rgba(59,130,246,0.15)" : "#dbeafe", text: dark ? "#60a5fa" : "#1d4ed8" };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 700, letterSpacing: "0.06em",
      background: cfg.bg, color: cfg.text,
      padding: "2px 8px", borderRadius: 20,
      border: `1px solid ${cfg.text}33`,
    }}>
      <cfg.Icon size={9} /> {cfg.label}
    </span>
  );
}

// ── Trigger-type badge ────────────────────────────────────────────
function TriggerBadge({ type, dark }: { type: AIInsight["triggerType"]; dark: boolean }) {
  const isAuto = type === "auto-trigger";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 700, letterSpacing: "0.05em",
      background: isAuto
        ? dark ? "rgba(34,197,94,0.18)" : "#dcfce7"
        : dark ? "rgba(255,255,255,0.07)" : "#f3f4f6",
      color: isAuto
        ? dark ? "#4ade80" : "#15803d"
        : dark ? "rgba(255,255,255,0.35)" : "#6b7280",
      padding: "2px 8px", borderRadius: 20,
      ...(isAuto ? { boxShadow: dark ? "0 0 8px rgba(74,222,128,0.25)" : "0 0 6px rgba(21,128,61,0.2)" } : {}),
    }}>
      {isAuto ? (
        <><span style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ade80", display: "inline-block", animation: "sensai-glow 1.4s ease-in-out infinite" }} /> Auto‑Trigger</>
      ) : (
        <><Zap size={9} /> Suggested</>
      )}
    </span>
  );
}

// ── Insight card ──────────────────────────────────────────────────
function InsightCard({ insight, variant, expanded, onToggle }: {
  insight: AIInsight; variant: "dark" | "light";
  expanded: boolean; onToggle: () => void;
}) {
  const cfg  = PRIORITY_CONFIG[insight.priority] ?? PRIORITY_CONFIG.medium;
  const dark = variant === "dark";

  return (
    <div style={{
      background:   dark ? cfg.darkBg   : cfg.lightBg,
      border:       `1px solid ${dark ? cfg.darkBorder : cfg.lightBorder}`,
      borderRadius: 12, overflow: "hidden",
    }}>
      {/* Header */}
      <div onClick={onToggle} style={{ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 14px", cursor: "pointer" }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8, flexShrink: 0, marginTop: 2,
          background: dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <cfg.Icon size={14} style={{ color: dark ? cfg.darkText : cfg.lightText }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Badge row */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 5, flexWrap: "wrap" }}>
            <span style={{
              fontSize: 9, fontWeight: 800, letterSpacing: "0.1em",
              color: dark ? cfg.darkText : cfg.lightText,
              background: dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
              padding: "1px 7px", borderRadius: 4,
            }}>{cfg.label}</span>
            <span style={{ fontSize: 10, color: dark ? "rgba(255,255,255,0.3)" : "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {insight.category}
            </span>
            {/* R2 — Issue type */}
            <IssueTypeBadge type={insight.issueType ?? "systemic"} dark={dark} />
            {/* R8 — Trigger type */}
            <TriggerBadge type={insight.triggerType ?? "suggested"} dark={dark} />
            {/* Intervention type (creator only) */}
            {insight.interventionType && insight.interventionType !== "N/A" && insight.interventionType !== "healthy" && (
              <InterventionBadge type={insight.interventionType} dark={dark} />
            )}
          </div>
          {/* Title */}
          <div style={{ fontSize: 13, fontWeight: 700, color: dark ? "#e5e7eb" : "#111827", lineHeight: 1.4 }}>
            {insight.title}
          </div>
        </div>

        <div style={{ flexShrink: 0, color: dark ? "rgba(255,255,255,0.25)" : "#9ca3af", paddingTop: 6 }}>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {/* Expanded body */}
      {expanded && (
        <div style={{ padding: "0 14px 14px 56px", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Detail */}
          <p style={{ fontSize: 12, lineHeight: 1.75, margin: 0, color: dark ? "rgba(229,231,235,0.8)" : "#374151" }}>
            {insight.detail}
          </p>

          {/* Action */}
          <div style={{
            background: insight.triggerType === "auto-trigger"
              ? dark ? "rgba(34,197,94,0.08)" : "rgba(21,128,61,0.05)"
              : dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
            border: `1px solid ${insight.triggerType === "auto-trigger"
              ? dark ? "rgba(74,222,128,0.25)" : "rgba(21,128,61,0.2)"
              : dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.06)"}`,
            borderRadius: 8, padding: "9px 12px",
          }}>
            <div style={{
              fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em",
              color: insight.triggerType === "auto-trigger"
                ? dark ? "#4ade80" : "#15803d"
                : dark ? cfg.darkText : cfg.lightText,
              marginBottom: 5,
              display: "flex", alignItems: "center", gap: 5,
            }}>
              <Zap size={10} />
              {insight.triggerType === "auto-trigger" ? "Auto-Triggered Action" : "Recommended Action"}
            </div>
            <p style={{ fontSize: 12, margin: 0, fontWeight: 500, color: dark ? "#e5e7eb" : "#111827", lineHeight: 1.5 }}>
              {insight.action}
            </p>
          </div>

          {/* Impact */}
          <p style={{ fontSize: 11, margin: 0, lineHeight: 1.5, fontStyle: "italic", color: dark ? "rgba(255,255,255,0.38)" : "#6b7280" }}>
            Expected impact: {insight.impact}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Loading skeleton ──────────────────────────────────────────────
function LoadingSkeleton({ dark }: { dark: boolean }) {
  const messages = [
    "Analysing performance signals…",
    "Classifying individual vs systemic issues…",
    "Detecting patterns across cohorts…",
    "Evaluating auto-trigger thresholds…",
    "Prioritising recommendations…",
    "Almost ready…",
  ];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % messages.length), 1600);
    return () => clearInterval(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 10 }}>
      {[1, 0.75, 0.55, 0.38].map((op, i) => (
        <div key={i} style={{
          height: 62, borderRadius: 10,
          background: dark ? "rgba(255,255,255,0.04)" : "#f3f4f6",
          opacity: op,
          animation: `sensai-pulse 1.6s ease-in-out ${i * 0.18}s infinite`,
        }} />
      ))}
      <p style={{
        fontSize: 11, color: dark ? "rgba(255,255,255,0.35)" : "#9ca3af",
        textAlign: "center", margin: "4px 0 0", letterSpacing: "0.02em",
      }}>
        ✦ {messages[idx]}
      </p>
    </div>
  );
}

// ── Legend bar ────────────────────────────────────────────────────
function LegendBar({ dark, counts }: {
  dark: boolean;
  counts: { individual: number; systemic: number; both: number; autoTrigger: number };
}) {
  const items = [
    { label: "Individual",   count: counts.individual,  bg: dark ? "rgba(96,184,224,0.15)"  : "#dbeafe", text: dark ? "#60b8e0" : "#1d4ed8" },
    { label: "Systemic",     count: counts.systemic,    bg: dark ? "rgba(245,166,35,0.15)"  : "#fef3c7", text: dark ? "#f5a623" : "#b45309" },
    { label: "Both",         count: counts.both,        bg: dark ? "rgba(248,112,152,0.15)" : "#fce7f3", text: dark ? "#f87098" : "#be185d" },
    { label: "Auto-Trigger", count: counts.autoTrigger, bg: dark ? "rgba(34,197,94,0.15)"   : "#dcfce7", text: dark ? "#4ade80" : "#15803d" },
  ];
  return (
    <div style={{
      display: "flex", flexWrap: "wrap", gap: 8, padding: "10px 20px",
      borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.05)" : "#f3f4f6"}`,
      background: dark ? "rgba(255,255,255,0.02)" : "#fafafa",
    }}>
      {items.map(it => (
        <div key={it.label} style={{
          display: "flex", alignItems: "center", gap: 5,
          background: it.bg, borderRadius: 20, padding: "3px 10px",
        }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: it.text }}>{it.count}</span>
          <span style={{ fontSize: 10, color: it.text, opacity: 0.8 }}>{it.label}</span>
        </div>
      ))}
      <span style={{ fontSize: 10, color: dark ? "rgba(255,255,255,0.25)" : "#9ca3af", marginLeft: "auto", alignSelf: "center" }}>
        Click any card to expand
      </span>
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────
export default function AIInsightsPanel({ persona, contextData, variant = "dark", cacheKey, onCommandsReceived }: Props) {
  const cfg  = PERSONA_CONFIG[persona];
  const dark = variant === "dark";

  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState<AIResponse | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(0);
  const [genTs,    setGenTs]    = useState<number | null>(null);

  const generate = useCallback(async (force = false) => {
    const storageKey = `sensai_ai_v2_${persona}_${cacheKey ?? "default"}`;

    if (!force) {
      try {
        const cached = localStorage.getItem(storageKey);
        if (cached) {
          const { data, ts } = JSON.parse(cached) as { data: AIResponse; ts: number };
          if (Date.now() - ts < 10 * 60 * 1000) {
            setResult(data); setGenTs(ts);
            if (onCommandsReceived && Array.isArray((data as {commands?: unknown[]}).commands)) {
              onCommandsReceived((data as {commands: AnyCommand[]}).commands, persona);
            }
            return;
          }
        }
      } catch { /* ignore */ }
    }

    setLoading(true); setError(null); setResult(null);
    try {
      const res  = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ persona, context: contextData }),
      });
      const json = await res.json() as AIResponse & { error?: string };
      if (!res.ok || json.error) throw new Error(json.error ?? "Unknown error");

      const now = Date.now();
      localStorage.setItem(storageKey, JSON.stringify({ data: json, ts: now }));
      setResult(json); setGenTs(now); setExpanded(0);
      // Fire commands to write layer
      if (onCommandsReceived && Array.isArray(json.commands) && json.commands.length > 0) {
        onCommandsReceived(json.commands, persona);
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, [persona, cacheKey, contextData]);

  useEffect(() => { generate(false); }, [generate]);

  const timeSince = genTs ? Math.round((Date.now() - genTs) / 60000) : null;

  // Insight counts for legend
  const counts = result ? {
    individual:  result.insights.filter(i => i.issueType  === "individual").length,
    systemic:    result.insights.filter(i => i.issueType  === "systemic").length,
    both:        result.insights.filter(i => i.issueType  === "both").length,
    autoTrigger: result.insights.filter(i => i.triggerType === "auto-trigger").length,
  } : null;

  return (
    <div style={{
      background:   dark ? "#1C1F2A" : "#ffffff",
      border:       `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#e5e7eb"}`,
      borderRadius: 16, overflow: "hidden", marginTop: 24,
    }}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{
        padding:      "14px 20px",
        background:   dark
          ? `linear-gradient(135deg, #14161D 0%, #1a1e2a 100%)`
          : `linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)`,
        borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#e5e7eb"}`,
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 11, flexShrink: 0,
          background: `linear-gradient(135deg, ${cfg.gradFrom}, ${cfg.gradTo})`,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 4px 12px ${cfg.gradFrom}44`,
        }}>
          <cfg.Icon size={19} style={{ color: "#fff" }} />
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: dark ? "#f1f5f9" : "#111827" }}>
            {cfg.title}
          </div>
          <div style={{ fontSize: 11, color: dark ? "rgba(255,255,255,0.4)" : "#9ca3af", marginTop: 1 }}>
            {loading
              ? "Analysing data…"
              : result
                ? `${result.insights.length} insights · ${timeSince === 0 || timeSince === null ? "just now" : `${timeSince}m ago`}`
                : cfg.subtitle}
          </div>
        </div>

        {(result || error) && !loading && (
          <button
            onClick={() => generate(true)}
            style={{
              background:   dark ? "rgba(255,255,255,0.06)" : "#f3f4f6",
              border:       `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e5e7eb"}`,
              borderRadius: 8, padding: "6px 12px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
              fontSize: 11, fontWeight: 600,
              color: dark ? "rgba(255,255,255,0.55)" : "#6b7280",
              fontFamily: "inherit",
            }}
          >
            <RefreshCw size={12} /> Refresh
          </button>
        )}
      </div>

      {/* ── Legend bar ──────────────────────────────────────────── */}
      {counts && <LegendBar dark={dark} counts={counts} />}

      {/* ── Loading ─────────────────────────────────────────────── */}
      {loading && <LoadingSkeleton dark={dark} />}

      {/* ── Error ───────────────────────────────────────────────── */}
      {error && !loading && (
        <div style={{ padding: "20px", display: "flex", gap: 12, alignItems: "flex-start" }}>
          <AlertTriangle size={18} style={{ color: "#f87098", flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: dark ? "#f87098" : "#dc2626", marginBottom: 4 }}>
              Could not load recommendations
            </div>
            <div style={{ fontSize: 12, color: dark ? "rgba(255,255,255,0.4)" : "#9ca3af", marginBottom: 12 }}>
              {error}
            </div>
            <button
              onClick={() => generate(true)}
              style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* ── Results ─────────────────────────────────────────────── */}
      {result && !loading && (
        <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Summary banner */}
          <div style={{
            background: `linear-gradient(135deg, ${cfg.gradFrom}18, ${cfg.gradTo}0e)`,
            border:     `1px solid ${cfg.gradFrom}33`,
            borderRadius: 10, padding: "10px 14px",
            display: "flex", alignItems: "flex-start", gap: 10,
          }}>
            <Sparkles size={14} style={{ color: cfg.gradFrom, flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: 12, margin: 0, lineHeight: 1.65, fontWeight: 500, color: dark ? "rgba(229,231,235,0.9)" : "#374151" }}>
              {result.summary}
            </p>
          </div>

          {/* Insight cards */}
          {result.insights.map((insight, i) => (
            <InsightCard
              key={i}
              insight={insight}
              variant={variant}
              expanded={expanded === i}
              onToggle={() => setExpanded(expanded === i ? null : i)}
            />
          ))}

          <div style={{ fontSize: 10, color: dark ? "rgba(255,255,255,0.15)" : "#d1d5db", textAlign: "center", paddingTop: 2 }}>
            Powered by SensAI · GPT-4o-mini · Requirements R1–R8 · 10-min cache
          </div>
        </div>
      )}

      <style>{`
        @keyframes sensai-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes sensai-glow {
          0%, 100% { opacity: 1; box-shadow: 0 0 4px #4ade80; }
          50%       { opacity: 0.5; box-shadow: none; }
        }
      `}</style>
    </div>
  );
}
