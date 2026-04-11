"use client";

import { useState, useMemo } from "react";
import { LEARNERS } from "@/data/mentorData";
import { TrendingUp, TrendingDown, Minus, Medal, Users, BarChart2, RefreshCw } from "lucide-react";

type SortKey = "avg_score" | "total_sessions" | "total_retries";

const COHORTS = ["All", "Cohort-A", "Cohort-B", "Cohort-C"];

const SORT_OPTS: { key: SortKey; label: string; icon: typeof BarChart2 }[] = [
  { key: "avg_score",      label: "Score",    icon: BarChart2 },
  { key: "total_sessions", label: "Sessions", icon: Users },
  { key: "total_retries",  label: "Retries",  icon: RefreshCw },
];

function avatarInitial(name: string) {
  const parts = name.split(" ");
  return parts.length > 1
    ? (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

const AVATAR_COLORS = [
  "bg-indigo-100 text-indigo-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
];

function avatarColor(id: string) {
  return AVATAR_COLORS[id.charCodeAt(1) % AVATAR_COLORS.length];
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return (
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 border border-amber-300 text-amber-600 text-xs font-bold shadow-sm">
      🥇
    </div>
  );
  if (rank === 2) return (
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 border border-gray-300 text-gray-500 text-xs font-bold shadow-sm">
      🥈
    </div>
  );
  if (rank === 3) return (
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 border border-orange-300 text-orange-600 text-xs font-bold shadow-sm">
      🥉
    </div>
  );
  return (
    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-50 border border-gray-200 text-gray-500 text-xs font-semibold">
      {rank}
    </div>
  );
}

function TrendChip({ trend }: { trend: string }) {
  if (trend === "improving") return (
    <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
      <TrendingUp size={11} /> Up
    </span>
  );
  if (trend === "declining") return (
    <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
      <TrendingDown size={11} /> Down
    </span>
  );
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded-full">
      <Minus size={11} /> Stable
    </span>
  );
}

function RiskBadge({ level }: { level: string }) {
  if (level === "high") return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">High</span>
  );
  if (level === "medium") return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">Med</span>
  );
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Low</span>
  );
}

export default function LeaderboardTable({ highlightId }: { highlightId?: string }) {
  const [sortKey, setSortKey]         = useState<SortKey>("avg_score");
  const [cohortFilter, setCohortFilter] = useState("All");

  const sorted = useMemo(() =>
    LEARNERS
      .filter(l => cohortFilter === "All" || l.cohort === cohortFilter)
      .sort((a, b) => b[sortKey] - a[sortKey]),
    [sortKey, cohortFilter]
  );

  const myRank = sorted.findIndex(l => l.learner_id === highlightId) + 1;

  return (
    <div className="space-y-4">
      {/* Highlighted "You" banner */}
      {highlightId && myRank > 0 && (
        <div className="flex items-center justify-between bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Medal size={18} className="text-indigo-500" />
            <div>
              <p className="text-sm font-bold text-indigo-800">Your Rank</p>
              <p className="text-xs text-indigo-500">Among {sorted.length} learners in {cohortFilter === "All" ? "all cohorts" : cohortFilter}</p>
            </div>
          </div>
          <div className="text-3xl font-black text-indigo-700 font-mono">#{myRank}</div>
        </div>
      )}

      {/* Filter + sort controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {/* Cohort filter */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {COHORTS.map(c => (
            <button
              key={c}
              onClick={() => setCohortFilter(c)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                cohortFilter === c
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-gray-400 mr-1">Sort by</span>
          {SORT_OPTS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                sortKey === key
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              <Icon size={11} /> {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-14">Rank</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Learner</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cohort</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide w-40">Score</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Sessions</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Retries</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Trend</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.map((l, i) => {
              const isMe = l.learner_id === highlightId;
              return (
                <tr
                  key={l.learner_id}
                  className={`transition-colors ${
                    isMe
                      ? "bg-emerald-50/60 hover:bg-emerald-50"
                      : i % 2 === 0
                        ? "bg-white hover:bg-gray-50/70"
                        : "bg-gray-50/30 hover:bg-gray-50/70"
                  }`}
                >
                  {/* Rank */}
                  <td className="px-4 py-3">
                    <RankBadge rank={i + 1} />
                  </td>

                  {/* Learner */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor(l.learner_id)}`}>
                        {avatarInitial(l.name)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`font-semibold ${isMe ? "text-emerald-800" : "text-gray-800"}`}>
                            {l.name}
                          </span>
                          {isMe && (
                            <span className="text-[10px] font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded-full">YOU</span>
                          )}
                          {i === 0 && (
                            <span className="text-[10px] font-bold bg-amber-500 text-white px-1.5 py-0.5 rounded-full">TOP</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400">{l.learner_id}</div>
                      </div>
                    </div>
                  </td>

                  {/* Cohort */}
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-full">
                      {l.cohort}
                    </span>
                  </td>

                  {/* Score with bar */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            l.avg_score >= 72
                              ? "bg-emerald-500"
                              : l.avg_score >= 65
                                ? "bg-amber-400"
                                : "bg-red-400"
                          }`}
                          style={{ width: `${l.avg_score}%` }}
                        />
                      </div>
                      <span className={`text-xs font-bold font-mono w-10 text-right ${
                        l.avg_score >= 72 ? "text-emerald-700"
                        : l.avg_score >= 65 ? "text-amber-700"
                        : "text-red-600"
                      }`}>
                        {l.avg_score.toFixed(1)}
                      </span>
                    </div>
                  </td>

                  {/* Sessions */}
                  <td className="px-4 py-3 text-center">
                    <span className="text-xs font-mono font-semibold text-gray-700">{l.total_sessions}</span>
                  </td>

                  {/* Retries */}
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-mono font-semibold ${l.total_retries > 10 ? "text-red-600" : "text-gray-600"}`}>
                      {l.total_retries}
                    </span>
                  </td>

                  {/* Trend */}
                  <td className="px-4 py-3">
                    <TrendChip trend={l.trend_label} />
                  </td>

                  {/* Risk */}
                  <td className="px-4 py-3">
                    <RiskBadge level={l.risk_level} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Footer */}
        <div className="border-t border-gray-100 px-4 py-2.5 flex items-center justify-between bg-gray-50/50">
          <span className="text-xs text-gray-400">{sorted.length} learner{sorted.length !== 1 ? "s" : ""} shown</span>
          <span className="text-xs text-gray-400">Sorted by <span className="font-medium text-gray-600">{SORT_OPTS.find(s => s.key === sortKey)?.label}</span> · highest first</span>
        </div>
      </div>
    </div>
  );
}
