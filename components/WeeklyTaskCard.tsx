"use client";

import React from "react";
import { AlertTriangle, Check, Clock } from "lucide-react";
import { WeeklyActionItem } from "@/lib/types";

const CATEGORY_STYLES: Record<WeeklyActionItem["category"], string> = {
  Learn: "bg-violet-500/15 text-violet-800 dark:text-violet-300",
  Build: "bg-emerald-500/15 text-emerald-800 dark:text-[#22C55E]",
  Explore: "bg-amber-500/15 text-amber-800 dark:text-[#F59E0B]",
  Practice: "bg-teal-500/15 text-teal-800 dark:text-[#2DD4BF]",
};

const PRIORITY_STYLES: Record<WeeklyActionItem["priority"], string> = {
  High: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  Medium: "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-[#F59E0B]",
  Low: "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

interface WeeklyTaskCardProps {
  item: WeeklyActionItem;
  index: number;
  done: boolean;
  onToggle: (id: string) => void;
  onReportObstacle: (item: WeeklyActionItem) => void;
}

export function WeeklyTaskCard({
  item,
  index,
  done,
  onToggle,
  onReportObstacle,
}: WeeklyTaskCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 transition ${
        done
          ? "border-emerald-500/40 bg-emerald-500/5"
          : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#090E1A]/60"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggle(item.id)}
          aria-pressed={done}
          aria-label={
            done
              ? `Task ${index + 1} completed — mark "${item.title}" incomplete`
              : `${index + 1} — mark "${item.title}" complete`
          }
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
            done
              ? "border-emerald-700 bg-emerald-700 text-white"
              : "border-slate-400 bg-white text-slate-700 dark:border-slate-600 dark:bg-[#111827] dark:text-slate-300"
          }`}
        >
          <span aria-hidden="true">
            {done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : index + 1}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className={`text-sm font-bold ${
                done ? "line-through opacity-80" : ""
              }`}
            >
              {item.title}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  PRIORITY_STYLES[item.priority]
                }`}
              >
                {item.priority}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  CATEGORY_STYLES[item.category]
                }`}
              >
                {item.category}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-[#94A3B8]">
                <Clock
                  className="h-3 w-3 text-teal-700 dark:text-[#2DD4BF]"
                  aria-hidden="true"
                />
                {item.estimatedMinutes}m · {item.suggestedDay}
              </span>
            </div>
          </div>

          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            {item.description}
          </p>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                Skill:
              </strong>{" "}
              {item.relatedSkill}
            </span>
            <span>
              <strong className="text-slate-800 dark:text-slate-200">
                Done when:
              </strong>{" "}
              {item.completionCriteria}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[11px] dark:border-slate-800">
            <span className="text-teal-800 dark:text-[#2DD4BF]">
              Why now: {item.reason}
            </span>
            {!done && (
              <button
                type="button"
                onClick={() => onReportObstacle(item)}
                className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline dark:text-[#F59E0B]"
              >
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                Missed / Too Hard?
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
