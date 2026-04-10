"use client";

export default function NeoPATCard() {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-700">NeoPAT</h3>
        <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium">
          Upcoming
        </span>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Registration</span>
          <span className="text-gray-700 font-medium">–</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Test Date</span>
          <span className="text-gray-700 font-medium">–</span>
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span>Status</span>
          <span className="text-gray-300">Not Registered</span>
        </div>
      </div>
      <div className="mt-4 flex justify-center">
        <button className="text-xs bg-[#1a2a6c] text-white px-4 py-1.5 rounded-md hover:bg-[#2a3f9e] transition-colors">
          Register Now
        </button>
      </div>
    </div>
  );
}
