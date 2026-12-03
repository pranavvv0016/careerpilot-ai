"use client";

import React from "react";
import { AgentTraceStep } from "@/lib/types";

interface AgentTraceGridProps {
  steps: AgentTraceStep[];
}

export function AgentTraceGrid({ steps }: AgentTraceGridProps) {
  if (!steps || steps.length === 0) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
      <h2 className="text-sm font-extrabold">
        AI Career Agent Workflow Trace (Observe → Confirm)
      </h2>
      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#94A3B8]">
        Every planning cycle validates study-time limits and milestone
        dependencies transparently against your live state.
      </p>
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.stage}
            className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60"
          >
            <span className="text-[10px] font-extrabold tracking-wider text-violet-700 dark:text-violet-300">
              {step.stage}
            </span>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#94A3B8]">
              {step.summary}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
