"use client";

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  color?: 'gray' | 'red' | 'amber' | 'blue' | 'green' | 'purple' | 'yellow' | 'orange';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  animated?: boolean;
}

export function Badge({
  children,
  color = 'gray',
  className = '',
  size = 'md',
  pill = false,
  animated = false
}: BadgeProps) {
  const baseStyles = "inline-flex items-center font-medium tracking-wide transition-all duration-200 border";

  const colors: Record<string, string> = {
    gray: "bg-gray-800/50 text-gray-300 border-gray-700",
    red: "bg-red-900/30 text-red-300 border-red-800",
    amber: "bg-amber-900/30 text-amber-300 border-amber-800",
    blue: "bg-blue-900/30 text-blue-300 border-blue-800",
    green: "bg-green-900/30 text-green-300 border-green-800",
    purple: "bg-purple-900/30 text-purple-300 border-purple-800",
    yellow: "bg-yellow-900/30 text-yellow-300 border-yellow-800",
    orange: "bg-orange-900/30 text-orange-300 border-orange-800"
  };

  const sizes: Record<string, string> = {
    sm: "px-1.5 py-0.5 text-[10px] leading-3",
    md: "px-2 py-0.5 text-xs leading-4",
    lg: "px-3 py-1 text-sm leading-5"
  };

  return (
    <span
      className={`
        ${baseStyles}
        ${colors[color] || colors.gray}
        ${sizes[size]}
        ${pill ? "rounded-full" : "rounded"}
        ${animated ? "animate-pulse" : ""}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

export function EmotionBadge({ emotion }: { emotion: string }) {
  const colors: Record<string, string> = {
    calm: "gray",
    guarded: "blue",
    nervous: "yellow",
    angry: "red",
    shaken: "purple"
  };

  return (
    <Badge color={(colors[emotion] || "gray") as BadgeProps['color']} size="sm" className="uppercase tracking-wider">
      {emotion}
    </Badge>
  );
}

export function StanceBadge({ stance }: { stance: string }) {
  const colors: Record<string, string> = {
    cooperative: "green",
    evasive: "yellow",
    defensive: "orange",
    lying: "red",
    confessing: "blue"
  };

  return (
    <Badge color={(colors[stance] || "gray") as BadgeProps['color']} size="sm" className="uppercase tracking-wider">
      {stance}
    </Badge>
  );
}

export function TruthfulnessBadge({ truthfulness }: { truthfulness: string }) {
  const colors: Record<string, string> = {
    truth: "green",
    partial_truth: "yellow",
    lie: "red"
  };

  return (
    <Badge color={(colors[truthfulness] || "gray") as BadgeProps['color']} size="sm" className="uppercase tracking-wider">
      {truthfulness.replace('_', ' ')}
    </Badge>
  );
}
