"use client";

import React from "react";
import { Check, Clock, Lightbulb, Wrench } from "lucide-react";
import { PracticalProject } from "@/lib/types";

interface ProjectChecklistCardProps {
  project: PracticalProject;
  completedChecklistIds: string[];
  onToggleChecklist: (itemId: string) => void;
}

export function ProjectChecklistCard({
  project,
  completedChecklistIds,
  onToggleChecklist,
}: ProjectChecklistCardProps) {
  const doneCount = project.checklist.filter((c) =>
    completedChecklistIds.includes(c.id)
  ).length;
  const pct =
    project.checklist.length > 0
      ? Math.round((doneCount / project.checklist.length) * 100)
      : 0;

  return (
    <section className="rounded-2xl border border-teal-500/30 bg-gradient-to-br from-teal-500/5 via-white to-violet-500/5 p-5 shadow-xs dark:from-[#14B8A6]/10 dark:via-[#111827] dark:to-[#8B5CF6]/10 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-2.5 py-1 text-[11px] font-bold text-white dark:bg-[#14B8A6] dark:text-slate-950">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            Practical Learning Project
          </span>
          <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-[11px] font-semibold dark:border-slate-700">
            {project.difficulty}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-[#94A3B8]">
          <Clock
            className="h-3.5 w-3.5 text-teal-700 dark:text-[#2DD4BF]"
            aria-hidden="true"
          />
          {project.estimatedDuration}
        </span>
      </div>

      <h2 className="mt-3 text-lg font-extrabold">{project.title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
        <span className="font-semibold text-slate-800 dark:text-[#F8FAFC]">
          Real-world problem:{" "}
        </span>
        {project.realWorldProblem}
      </p>

      {/* Free tools */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Wrench
          className="h-3.5 w-3.5 text-violet-700 dark:text-[#8B5CF6]"
          aria-hidden="true"
        />
        {project.requiredTools.map((tool) => (
          <span
            key={tool}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-[#1E293B]"
          >
            {tool}
          </span>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {/* Steps & Outcomes */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
              Implementation Steps
            </h3>
            <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {project.implementationSteps.map((step, idx) => (
                <li key={step} className="flex gap-2">
                  <span className="font-bold text-violet-700 dark:text-violet-300">
                    {idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
              Expected Learning Outcomes
            </h3>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
              {project.expectedOutcomes.map((out) => (
                <li key={out}>• {out}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Checklist */}
        <div className="rounded-xl border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
              Completion Checklist
            </h3>
            <span className="text-xs font-bold text-teal-800 dark:text-[#2DD4BF]">
              {doneCount}/{project.checklist.length} ({pct}%)
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Project checklist completion: ${pct}%`}
            className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1E293B]"
          >
            <div
              className="h-full rounded-full bg-teal-600 transition-all duration-300 dark:bg-[#14B8A6]"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="space-y-2">
            {project.checklist.map((item) => {
              const checked = completedChecklistIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => onToggleChecklist(item.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                    checked
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-slate-200 bg-slate-50/70 hover:border-violet-600 dark:border-slate-800 dark:bg-[#1E293B]/60"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-400 dark:border-slate-600"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <span
                    className={
                      checked ? "line-through opacity-80" : "font-medium"
                    }
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
