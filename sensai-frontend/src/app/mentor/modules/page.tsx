"use client";

import { useMentor } from "@/context/MentorContext";
import { AlertTriangle } from "lucide-react";

export default function MentorModulesPage() {
  const { moduleAnalytics, selectedCohort } = useMentor();

  const cohorts = ["Cohort-A", "Cohort-B", "Cohort-C"];
  const activeCohorts = selectedCohort === "All" ? cohorts : [selectedCohort];

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Module Analytics</h1>
          <p>Performance breakdown by module and cohort</p>
        </div>
      </div>

      {activeCohorts.map(cohort => {
        const rows = moduleAnalytics.filter(m => m.cohort === cohort);
        const flagged = rows.filter(m => m.fail_rate_pct > 0);

        return (
          <div key={cohort} className="m-card" style={{ marginBottom: "var(--space-6)" }}>
            <div className="m-card-header">
              <span className="m-card-title">{cohort}</span>
              <div style={{ display: "flex", gap: "var(--space-2)", alignItems: "center" }}>
                {flagged.length > 0 && (
                  <span className="m-badge rose">
                    <AlertTriangle size={10} /> {flagged.length} flagged
                  </span>
                )}
                <span className="m-badge muted">{rows.length} modules</span>
              </div>
            </div>
            <div style={{ padding: 0 }}>
              <table className="m-table">
                <thead>
                  <tr>
                    <th>Module</th>
                    <th>Avg Score</th>
                    <th>Fail Rate</th>
                    <th>Avg Retries</th>
                    <th>Dropout %</th>
                    <th>Common Error</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(m => (
                    <tr key={m.module_id}
                      style={m.fail_rate_pct > 50 ? { background: "rgba(214,52,96,0.05)" } : undefined}
                    >
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text-primary)" }}>{m.module_name}</div>
                        <div style={{ fontSize: "var(--text-xs)", color: "var(--text-muted)" }}>{m.module_id}</div>
                      </td>
                      <td>
                        <div className="m-score-bar-wrap">
                          <div className="m-score-bar">
                            <div
                              className={`m-score-bar-fill${m.avg_score < 60 ? " rose" : m.avg_score < 70 ? " amber" : ""}`}
                              style={{ width: `${m.avg_score}%` }}
                            />
                          </div>
                          <span className="m-score-value">{m.avg_score}</span>
                        </div>
                      </td>
                      <td>
                        {m.fail_rate_pct > 0
                          ? <span className="m-badge rose">{m.fail_rate_pct}%</span>
                          : <span className="m-badge sage">Clean</span>}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: m.avg_retries > 2 ? "var(--amber-300)" : "var(--text-secondary)" }}>
                        {m.avg_retries}
                      </td>
                      <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: m.dropout_rate_pct > 15 ? "var(--rose-400)" : "var(--text-secondary)" }}>
                        {m.dropout_rate_pct}%
                      </td>
                      <td>
                        {m.common_error_tag !== "none"
                          ? <span className="m-badge amber">{m.common_error_tag}</span>
                          : <span style={{ color: "var(--text-muted)", fontSize: "var(--text-xs)" }}>—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
