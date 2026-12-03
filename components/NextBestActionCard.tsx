"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  SkipForward,
  Sparkles,
  Target,
} from "lucide-react";
import { NextBestAction } from "@/lib/types";

interface NextBestActionCardProps {
  action: NextBestAction | null;
  onComplete: (action: NextBestAction) => void;
  onPostpone: (action: NextBestAction) => void;
  onReportDifficulty: (action: NextBestAction) => void;
  onRequestAlternative: () => void;
}

export function NextBestActionCard({
  action,
  onComplete,
  onPostpone,
  onReportDifficulty,
  onRequestAlternative,
}: NextBestActionCardProps) {
  if (!action) return null;

  return (
    <section
      aria-label="Your Next Best Action"
      className="rounded-2xl border border-violet-500/40 bg-gradient-to-br from-violet-500/10 via-white to-teal-500/5 p-5 shadow-sm dark:from-[#8B5CF6]/15 dark:via-[#111827] dark:to-[#14B8A6]/10 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-[11px] font-bold text-white">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Your Next Best Action
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-[#1E293B] dark:text-[#F8FAFC]">
          <Clock
            className="h-3.5 w-3.5 text-teal-700 dark:text-[#2DD4BF]"
            aria-hidden="true"
          />
          ~{action.estimatedMinutes} mins
        </span>
      </div>

      <h2 className="mt-3 text-lg font-extrabold tracking-tight sm:text-xl">
        {action.title}
      </h2>

      <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#94A3B8]">
        <span className="font-semibold text-slate-900 dark:text-[#F8FAFC]">
          Why it matters:{" "}
        </span>
        {action.whyItMatters}
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
            Related Skill
          </p>
          <p className="mt-0.5 text-xs font-semibold">{action.relatedSkill}</p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
            Roadmap Milestone
          </p>
          <p className="mt-0.5 text-xs font-semibold">
            {action.relatedMilestone}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white/80 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
            Expected Outcome
          </p>
          <p className="mt-0.5 flex items-start gap-1 text-xs font-semibold">
            <Target
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            <span>{action.expectedOutcome}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onComplete(action)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Mark Complete
        </button>

        <button
          type="button"
          onClick={() => onPostpone(action)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          Postpone
        </button>

        <button
          type="button"
          onClick={() => onReportDifficulty(action)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/20 dark:text-[#F59E0B]"
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          Too Hard / Blocked
        </button>

        <button
          type="button"
          onClick={onRequestAlternative}
          className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-800 transition hover:bg-violet-500/20 dark:text-violet-300"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Try Another Action
        </button>
      </div>
    </section>
  );
}
