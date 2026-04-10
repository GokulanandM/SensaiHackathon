"use client";

import { Search, Bell, ShoppingCart, ChevronDown } from "lucide-react";
import { useStudent } from "@/context/StudentContext";

export default function StudentTopbar() {
  const { student } = useStudent();

  return (
    <div className="bg-white border-b border-gray-200 h-11 flex items-center px-5 gap-3 flex-shrink-0">
      {/* Search */}
      <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-md h-8 px-3 w-72">
        <Search size={13} className="text-gray-400" />
        <span className="text-xs text-gray-400">Search</span>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-4">
        <Bell size={18} className="text-gray-500 cursor-pointer" />
        <ShoppingCart size={18} className="text-gray-500 cursor-pointer" />
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-amber-300 flex items-center justify-center text-xs font-bold text-amber-800">
            {student.name.charAt(0)}
          </div>
          <span className="text-sm font-medium text-gray-700">{student.name}</span>
          <ChevronDown size={14} className="text-gray-500" />
        </div>
      </div>
    </div>
  );
}
