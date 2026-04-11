import LeaderboardTable from "@/components/shared/LeaderboardTable";

export default function StudentLeaderboardPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-800">Leaderboard</h2>
          <p className="text-xs text-gray-400 mt-0.5">60 learners across all cohorts — ranked by performance</p>
        </div>
      </div>
      <LeaderboardTable highlightId="L003" />
    </div>
  );
}
