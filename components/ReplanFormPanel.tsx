"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { MissedReason } from "@/lib/types";

interface ReplanFormPanelProps {
  previousHours: number;
  completedMilestonesCount: number;
  completedTasksCount: number;
  newHours: number;
  replanReason: MissedReason;
  reasonNote: string;
  replanning: boolean;
  onChangeHours: (hours: number) => void;
  onChangeReason: (reason: MissedReason) => void;
  onChangeNote: (note: string) => void;
  onApplyPresetExams: () => void;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ReplanFormPanel({
  previousHours,
  completedMilestonesCount,
  completedTasksCount,
  newHours,
  replanReason,
  reasonNote,
  replanning,
  onChangeHours,
  onChangeReason,
  onChangeNote,
  onApplyPresetExams,
  onCancel,
  onSubmit,
}: ReplanFormPanelProps) {
  return (
    <section
      aria-label="Adaptive replanning controls"
      className="rounded-2xl border border-teal-500/40 bg-white p-5 shadow-md dark:bg-[#111827] sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold">
            Adaptive Replanning · Update Your Availability or Constraints
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">
            Your {completedMilestonesCount} completed milestone(s) and{" "}
            {completedTasksCount} completed weekly task(s) will remain
            preserved.
          </p>
        </div>
        <button
          type="button"
          onClick={onApplyPresetExams}
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-800 hover:bg-amber-500/20 dark:text-[#F59E0B]"
        >
          Preset: School Exams (3 hrs/wk)
        </button>
      </div>

      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090E1A]/60">
            <div className="flex items-center justify-between text-xs font-bold">
              <label htmlFor="replan-hours">Updated Weekly Study Budget</label>
              <span className="text-teal-700 dark:text-[#2DD4BF]">
                {newHours} hrs ({newHours * 60} mins)
              </span>
            </div>
            <input
              id="replan-hours"
              type="range"
              min={1}
              max={20}
              value={newHours}
              aria-valuemin={1}
              aria-valuemax={20}
              aria-valuenow={newHours}
              onChange={(e) => onChangeHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#14B8A6]"
            />
            <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
              Previous availability: {previousHours} hrs/week
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090E1A]/60">
            <label
              htmlFor="replan-reason"
              className="mb-1.5 block text-xs font-bold"
            >
              Why are you replanning?
            </label>
            <select
              id="replan-reason"
              value={replanReason}
              onChange={(e) => onChangeReason(e.target.value as MissedReason)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#111827]"
            >
              <option value="examinations">Upcoming school examinations</option>
              <option value="lack_of_time">Less free time this week</option>
              <option value="difficulty">Current tasks felt too difficult</option>
              <option value="unavailable_resources">
                Tools / resources unavailable
              </option>
              <option value="custom">
                Completed milestone / other priority shift
              </option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="replan-note"
            className="mb-1 block text-xs font-semibold"
          >
            Optional Note for the AI Agent
          </label>
          <input
            id="replan-note"
            type="text"
            maxLength={200}
            value={reasonNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="e.g., Unit tests next week, want to keep coding momentum lightly..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#090E1A]"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-[#F8FAFC]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={replanning}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${replanning ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {replanning ? "Analyzing & Rebalancing..." : "Generate Proposed Plan"}
          </button>
        </div>
      </form>
    </section>
  );
}
