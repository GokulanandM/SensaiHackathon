"use client";

import { useState, useMemo } from "react";
import { useMentor } from "@/context/MentorContext";
import LeaderboardTable from "@/components/shared/LeaderboardTable";
import { TrendingUp, TrendingDown, Minus, Search } from "lucide-react";

type SortKey = "avg_score" | "total_retries" | "total_time_spent" | "trend_score";
type FilterTrend = "all" | "improving" | "stable" | "declining";
type FilterRisk  = "all" | "low" | "medium" | "high";

function avatarColor(id: string) {
  const colors = ["sage", "violet", "amber", "rose", "ink"];
  return colors[id.charCodeAt(1) % colors.length];
}

export default function MentorLearnersPage() {
  const { learners, selectedCohort } = useMentor();

  const [activeTab, setActiveTab]     = useState<"analytics" | "leaderboard">("analytics");
  const [search, setSearch]           = useState("");
  const [sortKey, setSortKey]         = useState<SortKey>("avg_score");
  const [sortDir, setSortDir]         = useState<"asc" | "desc">("desc");
  const [filterTrend, setFilterTrend] = useState<FilterTrend>("all");
  const [filterRisk, setFilterRisk]   = useState<FilterRisk>("all");

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("desc"); }
  };

  const sorted = useMemo(() => {
    return learners
      .filter(l => {
        const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.learner_id.toLowerCase().includes(search.toLowerCase());
        const matchTrend  = filterTrend === "all" || l.trend_label === filterTrend;
        const matchRisk   = filterRisk  === "all" || l.risk_level  === filterRisk;
        return matchSearch && matchTrend && matchRisk;
      })
      .sort((a, b) => {
        const v = (sortDir === "desc" ? -1 : 1);
        return (a[sortKey] - b[sortKey]) * v;
      });
  }, [learners, search, filterTrend, filterRisk, sortKey, sortDir]);

  const trendIcon = (t: string) => {
    if (t === "improving") return <TrendingUp size={11} />;
    if (t === "declining") return <TrendingDown size={11} />;
    return <Minus size={11} />;
  };

  const SortTh = ({ k, label }: { k: SortKey; label: string }) => (
    <th
      style={{ cursor: "pointer", userSelect: "none" }}
      onClick={() => toggleSort(k)}
    >
      {label}{" "}
      {sortKey === k ? (sortDir === "desc" ? "↓" : "↑") : ""}
    </th>
  );

  return (
    <div className="m-animate-fade-in">
      <div className="m-page-header">
        <div>
          <h1>Learners</h1>
          <p>{selectedCohort === "All" ? "All cohorts" : selectedCohort} · {sorted.length} results</p>
        </div>
      </div>

      {/* Filter bar */}
      {/* View tabs */}
      <div className="m-tab-group" style={{ marginBottom: "var(--space-6)", display: "inline-flex" }}>
        <button className={`m-tab${activeTab === "analytics" ? " active" : ""}`} onClick={() => setActiveTab("analytics")}>Analytics View</button>
        <button className={`m-tab${activeTab === "leaderboard" ? " active" : ""}`} onClick={() => setActiveTab("leaderboard")}>Leaderboard</button>
      </div>

      {activeTab === "leaderboard" && (
        <LeaderboardTable />
      )}

      {activeTab === "analytics" && (
      <>
      <div className="m-filter-bar">
        {/* Search */}
        <div style={{ position: "relative", flex: "1", maxWidth: 280 }}>
          <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
          <input
            className="m-input"
            style={{ paddingLeft: 36, height: 36 }}
            placeholder="Search learner…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Trend filter */}
        <div className="m-tab-group">
          {(["all","improving","stable","declining"] as FilterTrend[]).map(t => (
            <button
              key={t}
              className={`m-tab${filterTrend === t ? " active" : ""}`}
              onClick={() => setFilterTrend(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Risk filter */}
        <select
          className="m-input m-select"
          style={{ width: 120, height: 36 }}
          value={filterRisk}
          onChange={e => setFilterRisk(e.target.value as FilterRisk)}
        >
          <option value="all">All risk</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>

      {/* Table */}
      <div className="m-table-wrap">
        <table className="m-table">
          <thead>
            <tr>
              <th style={{ width: 48 }}>#</th>
              <th>Learner</th>
              <th>Cohort</th>
              <SortTh k="avg_score" label="Avg Score" />
              <SortTh k="total_retries" label="Retries" />
              <SortTh k="total_time_spent" label="Time (min)" />
              <th>Trend</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "var(--space-12)", color: "var(--text-muted)" }}>
                  No learners match the current filters
                </td>
              </tr>
            )}
            {sorted.map((l, i) => (
              <tr key={l.learner_id}>
                <td>
                  <span className={`m-rank-cell${i < 3 && sortKey === "avg_score" && sortDir === "desc" ? " top" : ""}`}>
                    {i + 1}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    <div className={`m-avatar sm ${avatarColor(l.learner_id)}`}>
                      {l.name.split(" ")[1]?.charAt(0) ?? "L"}
                    </div>
                    <div>
                      <div style={{ color: "var(--text-primary)", fontWeight: 500, fontSize: "var(--text-sm)" }}>{l.name}</div>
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
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: l.total_retries > 10 ? "var(--rose-400)" : "var(--text-secondary)" }}>
                  {l.total_retries}
                </td>
                <td style={{ fontFamily: "var(--font-mono)", fontSize: "var(--text-xs)", color: "var(--text-secondary)" }}>
                  {l.total_time_spent}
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
            ))}
          </tbody>
        </table>
      </div>
      </>
      )}
    </div>
  );
}
