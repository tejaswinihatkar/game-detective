"use client";

import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'amber' | 'purple' | 'orange';
  height?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = true,
  color = 'blue',
  height = 'sm',
  className = ''
}: ProgressBarProps) {
  const percentage = Math.min((value / max) * 100, 100);

  const colors: Record<string, string> = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    yellow: "bg-yellow-500",
    red: "bg-red-500",
    amber: "bg-amber-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500"
  };

  const heights: Record<string, string> = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4"
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-gray-400">{label}</span>
          {showValue && (
            <span className="text-xs font-semibold text-gray-300">{value}%</span>
          )}
        </div>
      )}
      <div className={`${heights[height]} w-full bg-gray-800 rounded-full overflow-hidden`}>
        <div
          className={`${colors[color] || colors.blue} ${heights[height]} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function StressProgressBar({ value }: { value: number }) {
  let color: ProgressBarProps['color'] = 'green';
  if (value >= 30 && value < 60) color = 'yellow';
  else if (value >= 60 && value < 90) color = 'orange';
  else if (value >= 90) color = 'red';

  return <ProgressBar value={value} max={100} label="Stress" color={color} height="sm" />;
}

export function SuspicionProgressBar({ value }: { value: number }) {
  let color: ProgressBarProps['color'] = 'blue';
  if (value >= 50) color = 'amber';
  if (value >= 80) color = 'red';

  return <ProgressBar value={value} max={100} label="Suspicion" color={color} height="sm" />;
}
