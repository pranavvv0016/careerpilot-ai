"use client";

import React from "react";
import { Gauge, Info } from "lucide-react";
import { CareerReadinessIndex } from "@/lib/types";

interface ReadinessGaugeProps {
  readiness: CareerReadinessIndex;
}

export function ReadinessGauge({ readiness }: ReadinessGaugeProps) {
  return (
    <section
      aria-label="Career Readiness Index"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-800 dark:text-[#2DD4BF]">
            <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            Career Readiness Index
          </span>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">
            {readiness.totalScore}
            <span className="text-base font-semibold text-slate-600 dark:text-slate-400">
              /100
            </span>
          </p>
        </div>
      </div>

      <p className="mt-1 text-[11px] font-medium text-slate-600 dark:text-[#94A3B8]">
        Formula: {readiness.formulaText}
      </p>

      <div className="mt-4 space-y-2.5">
        {[
          {
            label: "Skill Development (50%)",
            value: readiness.skillScore,
            color: "bg-violet-600 dark:bg-[#8B5CF6]",
          },
          {
            label: "Roadmap Milestones (30%)",
            value: readiness.roadmapScore,
            color: "bg-teal-600 dark:bg-[#14B8A6]",
          },
          {
            label: "Practical Project (20%)",
            value: readiness.projectScore,
            color: "bg-emerald-600 dark:bg-[#22C55E]",
          },
        ].map((item) => (
          <div key={item.label}>
            <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-600 dark:text-[#94A3B8]">
                {item.label}
              </span>
              <span>{item.value}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={item.value}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={item.label}
              className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1E293B]"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                style={{ width: `${item.value}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-[#090E1A]/60 dark:text-[#94A3B8]">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-700 dark:text-[#8B5CF6]"
          aria-hidden="true"
        />
        <span>{readiness.disclaimer}</span>
      </div>
    </section>
  );
}
