"use client";

import React from "react";
import { Check } from "lucide-react";
import { RoadmapMilestone } from "@/lib/types";

const PHASE_LABELS: Record<RoadmapMilestone["phase"], string> = {
  immediate: "Immediate Step",
  "short-term": "Short-Term Academic",
  skills: "Foundational Skill",
  project: "Practical Project",
  "higher-ed": "Higher Education",
  "long-term": "Career Preparation",
};

interface RoadmapTimelineProps {
  items: RoadmapMilestone[];
  allMilestones: RoadmapMilestone[];
  tickedIds: string[];
  accent: "violet" | "teal";
  onToggle: (id: string) => void;
}

export function RoadmapTimeline({
  items,
  allMilestones,
  tickedIds,
  accent,
  onToggle,
}: RoadmapTimelineProps) {
  const titleById = new Map(allMilestones.map((m) => [m.id, m.title]));

  return (
    <ol className="relative space-y-4 pl-6 before:absolute before:top-2 before:bottom-2 before:left-2.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
      {items.map((m) => {
        const isDone = tickedIds.includes(m.id);
        const resolvedPrerequisites = m.prerequisites
          .map((id) => titleById.get(id) ?? id)
          .filter(Boolean);

        return (
          <li key={m.id} className="relative">
            <span
              aria-hidden="true"
              className={`absolute -left-6 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                isDone
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : accent === "violet"
                    ? "border-[#8B5CF6] bg-white dark:bg-[#090E1A]"
                    : "border-[#14B8A6] bg-white dark:bg-[#090E1A]"
              }`}
            >
              {isDone && <Check className="h-3 w-3 stroke-[3]" />}
            </span>

            <div
              className={`rounded-2xl border p-4 transition ${
                isDone
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700 dark:bg-[#1E293B] dark:text-[#94A3B8]">
                    {PHASE_LABELS[m.phase] ?? m.phase}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      accent === "violet"
                        ? "bg-violet-500/15 text-violet-800 dark:text-violet-300"
                        : "bg-teal-500/15 text-teal-800 dark:text-[#2DD4BF]"
                    }`}
                  >
                    {m.timeframe} · {m.estimatedEffort}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onToggle(m.id)}
                  aria-pressed={isDone}
                  aria-label={
                    isDone
                      ? `Completed · Undo: ${m.title}`
                      : `Mark Done: ${m.title}`
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    isDone
                      ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      : "bg-violet-600 text-white hover:bg-violet-700"
                  }`}
                >
                  {isDone ? "Completed · Undo" : "Mark Done"}
                </button>
              </div>

              <h3
                className={`mt-2 text-sm font-bold ${
                  isDone ? "line-through opacity-80" : ""
                }`}
              >
                {m.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {m.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                {m.relatedSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium dark:border-slate-700 dark:bg-[#1E293B]"
                  >
                    {s}
                  </span>
                ))}
                {resolvedPrerequisites.length > 0 && (
                  <span className="text-slate-600 dark:text-[#94A3B8]">
                    Prerequisites: {resolvedPrerequisites.join("; ")}
                  </span>
                )}
              </div>

              <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-600 dark:border-slate-800 dark:text-[#94A3B8]">
                <span className="font-semibold text-slate-800 dark:text-[#F8FAFC]">
                  Completion criteria:{" "}
                </span>
                {m.completionCriteria}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
