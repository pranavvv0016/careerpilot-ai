"use client";

import React from "react";
import { Sparkles } from "lucide-react";

interface LoadingSkeletonProps {
  title: string;
  subtitle: string;
  cards?: number;
}

export function LoadingSkeleton({
  title,
  subtitle,
  cards = 3,
}: LoadingSkeletonProps) {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm"
        >
          <Sparkles className="h-5 w-5 animate-spin" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
            {title}
          </p>
          <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
            {subtitle}
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse-soft rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
          >
            <div className="mb-3 h-5 w-2/3 rounded-lg bg-slate-200 dark:bg-[#1E293B]" />
            <div className="mb-2 h-3.5 w-full rounded bg-slate-100 dark:bg-[#1E293B]/70" />
            <div className="mb-4 h-3.5 w-5/6 rounded bg-slate-100 dark:bg-[#1E293B]/70" />
            <div className="mb-4 h-12 w-full rounded-xl bg-slate-100 dark:bg-[#1E293B]/60" />
            <div className="flex gap-2">
              <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-[#1E293B]" />
              <div className="h-6 w-24 rounded-full bg-slate-200 dark:bg-[#1E293B]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
