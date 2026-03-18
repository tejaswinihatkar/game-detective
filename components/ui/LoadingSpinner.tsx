"use client";

import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'amber' | 'blue' | 'green' | 'red' | 'gray';
  text?: string;
  fullPage?: boolean;
}

export function LoadingSpinner({
  size = 'md',
  color = 'amber',
  text,
  fullPage = false
}: LoadingSpinnerProps) {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-[3px]",
    lg: "w-12 h-12 border-4"
  };

  const colors = {
    amber: "border-amber-500 border-t-transparent",
    blue: "border-blue-500 border-t-transparent",
    green: "border-green-500 border-t-transparent",
    red: "border-red-500 border-t-transparent",
    gray: "border-gray-500 border-t-transparent"
  };

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-4">
          <div className={`rounded-full animate-spin ${sizes.lg} ${colors.amber}`} />
          {text && <span className="text-gray-300 font-medium">{text}</span>}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className={`rounded-full animate-spin ${sizes[size]} ${colors[color]}`} />
      {text && <span className="text-sm text-gray-400">{text}</span>}
    </div>
  );
}
