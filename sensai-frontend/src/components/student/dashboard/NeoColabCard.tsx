"use client";

export default function NeoColabCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-700">NeoColab</h3>
        <span className="text-[10px] bg-purple-50 text-purple-600 px-2 py-0.5 rounded font-medium">
          Collaborative
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Team Size</span>
          <span className="text-gray-300">–</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Projects</span>
          <span className="text-gray-300">–</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Status</span>
          <span className="text-gray-300">Not Started</span>
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <button className="text-xs bg-purple-600 text-white px-4 py-1.5 rounded-md hover:bg-purple-700 transition-colors">
          Explore
        </button>
      </div>
    </div>
  );
}
