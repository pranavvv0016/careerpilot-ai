"use client";

import React from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { ReplanProposal } from "@/lib/types";
import { SourceBadge } from "./SourceBadge";

interface WhatChangedPanelProps {
  proposal: ReplanProposal;
  onApprove: () => void;
  onReject: () => void;
}

export function WhatChangedPanel({
  proposal,
  onApprove,
  onReject,
}: WhatChangedPanelProps) {
  return (
    <section
      aria-label="What changed and why adaptive replanning proposal"
      className="rounded-2xl border-2 border-[#8B5CF6] bg-white p-5 shadow-lg dark:bg-[#111827] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-[11px] font-bold text-white">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              What Changed & Why · Approval Required
            </span>
            <SourceBadge source={proposal.source} />
          </div>
          <h2 className="mt-2 text-lg font-extrabold">
            Proposed Adaptive Replan ({proposal.previousHours}h →{" "}
            {proposal.updatedHours}h/week)
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-[#1E293B]">
          <Clock
            className="h-4 w-4 text-teal-700 dark:text-[#2DD4BF]"
            aria-hidden="true"
          />
          <span>{proposal.previousHours} hrs</span>
          <ArrowRight
            className="h-3.5 w-3.5 text-violet-700 dark:text-[#8B5CF6]"
            aria-hidden="true"
          />
          <span className="text-teal-800 dark:text-[#2DD4BF]">
            {proposal.updatedHours} hrs
          </span>
        </div>
      </div>

      {/* Explanation bullets */}
      <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
          Agent Reasoning Summary
        </p>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-800 dark:text-[#F8FAFC]">
          {proposal.explanationSummary.map((line) => (
            <li key={line}>• {line}</li>
          ))}
        </ul>
      </div>

      {/* Diff Grid */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-[#22C55E]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Completed Progress Preserved
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
            Milestones preserved:{" "}
            <span className="font-bold">
              {proposal.completedMilestonesPreserved.length}
            </span>
            {proposal.completedMilestonesPreserved.length > 0 &&
              ` (${proposal.completedMilestonesPreserved.join("; ")})`}
          </p>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
            Weekly tasks already finished:{" "}
            <span className="font-bold">
              {proposal.completedTasksPreserved.length}
            </span>
          </p>
          {proposal.completedTasksPreserved.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs">
              {proposal.completedTasksPreserved.map((t) => (
                <li key={t.id} className="flex items-center gap-1.5">
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-[#22C55E]"
                    aria-hidden="true"
                  />
                  <span>{t.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-[#F59E0B]">
            <PauseCircle className="h-4 w-4" aria-hidden="true" />
            Safely Postponed ({proposal.tasksPostponed.length})
          </div>
          {proposal.tasksPostponed.length === 0 ? (
            <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
              No pending tasks needed postponement.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {proposal.tasksPostponed.map((p) => (
                <li key={p.task.id} className="text-xs">
                  <p className="font-semibold">{p.task.title}</p>
                  <p className="text-[11px] text-slate-600 dark:text-[#94A3B8]">
                    Why: {p.why}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#1E293B]/50">
          <p className="text-xs font-bold">
            High-Priority Tasks Retained ({proposal.tasksRetained.length})
          </p>
          {proposal.tasksRetained.length === 0 ? (
            <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
              Replaced with smaller budget-safe actions.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {proposal.tasksRetained.map((t) => (
                <li key={t.id} className="text-xs">
                  <span className="font-semibold">{t.title}</span>{" "}
                  <span className="text-[11px] text-teal-800 dark:text-[#2DD4BF]">
                    ({t.estimatedMinutes}m)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-4">
          <p className="text-xs font-bold text-teal-800 dark:text-[#2DD4BF]">
            Newly Recommended Steps ({proposal.newlyRecommendedTasks.length})
          </p>
          {proposal.newlyRecommendedTasks.length === 0 ? (
            <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
              Existing retained tasks fill the updated time budget.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {proposal.newlyRecommendedTasks.map((t) => (
                <li key={t.id} className="text-xs">
                  <p className="font-semibold">
                    {t.title}{" "}
                    <span className="text-[11px] text-teal-800 dark:text-[#2DD4BF]">
                      ({t.estimatedMinutes}m)
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-[#94A3B8]">
                    {t.reason}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
        <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
          New pending workload:{" "}
          <span className="font-bold text-slate-900 dark:text-[#F8FAFC]">
            {proposal.proposedPlan.totalPlannedMinutes} mins
          </span>{" "}
          / {proposal.proposedPlan.weeklyBudgetMinutes} mins budget
        </p>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onReject}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            <XCircle className="h-4 w-4 text-slate-500" aria-hidden="true" />
            Keep Current Plan
          </button>
          <button
            type="button"
            onClick={onApprove}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-violet-700"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Approve & Apply Revised Plan
          </button>
        </div>
      </div>
    </section>
  );
}
