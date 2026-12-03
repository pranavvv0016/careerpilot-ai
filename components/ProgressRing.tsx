"use client";

import React from "react";

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({
  percentage,
  size = 132,
  strokeWidth = 10,
  label = "Progress",
  sublabel,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${label}: ${clamped}%${sublabel ? ` (${sublabel})` : ""}`}
      className="relative inline-flex items-center justify-center"
    >
      <svg
        width={size}
        height={size}
        aria-hidden="true"
        className="-rotate-90 transform"
      >
        <defs>
          <linearGradient id="careerRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-[#1E293B]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="url(#careerRingGrad)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
          {clamped}%
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
          {label}
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[10px] font-medium text-violet-700 dark:text-[#2DD4BF]">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
