"use client";

import React from 'react';

interface TabProps {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}

export function Tab({ active, onClick, label, count }: TabProps) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 text-sm font-medium transition-all duration-150 rounded-md relative
        ${active
          ? "bg-amber-900/20 text-amber-100 shadow-sm"
          : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/30"
        }
      `}
    >
      <div className="flex items-center gap-2">
        {label}
        {count !== undefined && count > 0 && (
          <span className={`px-1.5 py-0.5 text-xs rounded-full ${active ? "bg-amber-700 text-white" : "bg-gray-700 text-gray-300"}`}>
            {count}
          </span>
        )}
      </div>
      {active && (
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4/5 h-0.5 bg-amber-500 rounded-full" />
      )}
    </button>
  );
}

export function TabContainer({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-1 mb-4">
      {children}
    </div>
  );
}
