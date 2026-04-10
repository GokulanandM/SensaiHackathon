"use client";

import { useState, useMemo } from "react";
import { LEARNERS } from "@/data/mentorData";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

function avatarColor(id: string) {
  const colors = ["sage", "violet", "amber", "rose", "ink"];
  return colors[id.charCodeAt(1) % colors.length];
}

type SortKey = "avg_score" | "total_sessions" | "total_retries";

export default function LeaderboardTable({ highlightId }: { highlightId?: string }) {
  const [sortKey, setSortKey] = useState<SortKey>("avg_score");
  const [cohortFilter, setCohortFilter] = useState("All");

  const sorted = useMemo(() =>
    LEARNERS
      .filter(l => cohortFilter === "All" || l.cohort === cohortFilter)
      .sort((a, b) => b[sortKey] - a[sortKey]),
    [sortKey, cohortFilter]
  );

  const trendIcon = (t: string) => {
    if (t === "improving") return <TrendingUp size={11} />;
    if (t === "declining") return <TrendingDown size={11} />;
    return <Minus size={11} />;
  };

  return (
    <div className="mentor-shell" style={{ background: "transparent" }}>
      {/* Filter bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
        <div className="m-tab-group">
          {["All", "Cohort-A", "Cohort-B", "Cohort-C"].map(c => (
            <button
              key={c}
              className={`m-tab${cohortFilter === c ? " active" : ""}`}
              onClick={() => setCohortFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="m-tab-group" style={{ marginLeft: "auto" }}>
          {([["avg_score", "Score"], ["total_sessions", "Sessions"], ["total_retries", "Retries"]] as [SortKey, string][]).map(([k, label]) => (
            <button
              key={k}
              className={`m-tab${sortKey === k ? " active" : ""}`}
              onClick={() => setSortKey(k)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="m-table-wrap">
        <table className="m-table">
          <thead>
            <tr>
              <th style={{ width: 52 }}>Rank</th>
              <th>Learner</th>
              <th>Cohort</th>
              <th>Score</th>
              <th>Sessions</th>
              <th>Retries</th>
              <th>Trend</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((l, i) => {
              const isMe = l.learner_id === highlightId;
              return (
                <tr key={l.learner_id} style={isMe ? { background: "rgba(56,166,138,0.08)", outline: "1px solid rgba(56,166,138,0.3)" } : undefined}>
                  <td>
                    <span className={`m-rank-cell${i < 3 ? " top" : ""}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                      <div className={`m-avatar sm ${avatarColor(l.learner_id)}`}>
                        {l.name.split(" ")[1]?.charAt(0) ?? "L"}
                      </div>
                      <div>
                        <div style={{ color: "var(--text-primary)", fontWeight: 500, fontSize: "var(--text-sm)" }}>
                          {l.name}{isMe && <span className="m-badge sage" style={{ marginLeft: 6 }}>You</span>}
                        </div>
                        <div style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>{l.learner_id}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="m-badge muted">{l.cohort}</span></td>
                  <td>
                    <div className="m-score-bar-wrap">
                      <div className="m-score-bar">
                        <div
                          className={`m-score-bar-fill${l.avg_score < 65 ? " rose" : l.avg_score < 72 ? " amber" : ""}`}
                          style={{ width: `${l.avg_score}%` }}
                        />
                      </div>
                      <span className="m-score-value">{l.avg_score.toFixed(1)}</span>
                    </div>
                  </td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>
                    {l.total_sessions}
                  </td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: l.total_retries > 10 ? "var(--rose-400)" : "var(--text-secondary)" }}>
                    {l.total_retries}
                  </td>
                  <td>
                    <span className={`m-trend ${l.trend_label}`}>
                      {trendIcon(l.trend_label)} {l.trend_label}
                    </span>
                  </td>
                  <td>
                    <span className={`m-badge ${l.risk_level === "high" ? "rose" : l.risk_level === "medium" ? "amber" : "sage"}`}>
                      {l.risk_level}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
