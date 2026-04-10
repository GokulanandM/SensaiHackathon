import LeaderboardTable from "@/components/shared/LeaderboardTable";
import "@/styles/mentor.css";

export default function StudentLeaderboardPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-sm font-semibold text-gray-700">Leaderboard</h2>
          <p className="text-xs text-gray-400 mt-0.5">60 learners across all cohorts</p>
        </div>
      </div>
      {/* Dark-themed leaderboard shared with Mentor view */}
      <div className="rounded-xl overflow-hidden">
        <LeaderboardTable highlightId="L003" />
      </div>
    </div>
  );
}
