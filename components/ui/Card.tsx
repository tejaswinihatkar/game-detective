// components/ui/Card.tsx - Card component with cinematic interrogation theme
"use client";

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  onClick?: () => void;
  hoverEffect?: boolean;
}

export function Card({ children, className = "", title, onClick, hoverEffect = false }: CardProps) {
  const isClickable = !!onClick;
  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden
        bg-gray-900/80 backdrop-blur-sm
        border border-gray-800 shadow-interrogation
        transition-all duration-300
        ${(hoverEffect || isClickable) ? "hover:border-gray-700 hover:shadow-interrogation-lg cursor-pointer" : ""}
        ${className}
      `}
    >
      {title && (
        <div className="absolute top-0 left-0 right-0 p-3 bg-gradient-to-b from-gray-950 to-transparent">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">{title}</h3>
        </div>
      )}
      <div className={`relative z-10 ${className.includes('flex-col') ? 'flex flex-col flex-1 min-h-0 overflow-hidden' : ''}`}>{children}</div>
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`${className}`}>{children}</div>;
}

export function CardFooter({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mt-4 pt-3 border-t border-gray-800/50 ${className}`}>{children}</div>;
}
