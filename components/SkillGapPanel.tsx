"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BookOpen, ExternalLink, Layers } from "lucide-react";
import { SkillGapItem } from "@/lib/types";
import { useIsMounted } from "@/lib/use-career-state";

interface SkillGapPanelProps {
  gaps: SkillGapItem[];
  onUpdateLevel: (skillName: string, level: number) => void;
}

const LEVEL_LABELS: Record<number, string> = {
  1: "1 · Curious",
  2: "2 · Beginner",
  3: "3 · Practicing",
  4: "4 · Ready",
  5: "5 · Confident",
};

export function SkillGapPanel({ gaps, onUpdateLevel }: SkillGapPanelProps) {
  const mounted = useIsMounted();

  if (gaps.length === 0) return null;

  const chartData = gaps.map((g) => ({
    name: g.skillName.length > 18 ? `${g.skillName.slice(0, 16)}…` : g.skillName,
    Current: g.currentLevel,
    Target: g.targetLevel,
  }));

  const chartSummary = gaps
    .map((g) => `${g.skillName}: current ${g.currentLevel} of ${g.targetLevel}`)
    .join("; ");

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-800 dark:text-violet-300">
            <Layers
              className="h-3.5 w-3.5 text-violet-700 dark:text-[#8B5CF6]"
              aria-hidden="true"
            />
            Skill Gap Intelligence
          </span>
          <h2 className="mt-2 text-lg font-bold">
            Current Self-Assessed Skills vs Foundation Target
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
            Adjust your honest self-rating below. Completing a single task
            helps, but real skill growth comes from repeated practice.
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div
        role="img"
        aria-label={`Skill gap bar chart. ${chartSummary}`}
        className="mt-4 h-60 w-full rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60"
      >
        <span className="sr-only">{chartSummary}</span>
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#64748B"
                strokeOpacity={0.25}
              />
              <XAxis dataKey="name" tick={{ fill: "#64748B", fontSize: 11 }} />
              <YAxis
                domain={[0, 5]}
                ticks={[0, 1, 2, 3, 4, 5]}
                tick={{ fill: "#64748B", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "1px solid #334155",
                  borderRadius: "0.75rem",
                  color: "#F8FAFC",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Bar dataKey="Current" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Target" fill="#14B8A6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-600 dark:text-slate-400">
            Loading skill comparison chart...
          </div>
        )}
      </div>

      {/* Interactive Priority Sequence */}
      <div className="mt-5 space-y-3">
        {gaps.map((gap) => {
          const priorityStyle =
            gap.priority === "High"
              ? "bg-amber-500/15 text-amber-800 dark:text-[#F59E0B]"
              : gap.priority === "Medium"
                ? "bg-violet-500/15 text-violet-800 dark:text-violet-300"
                : "bg-emerald-500/15 text-emerald-800 dark:text-[#22C55E]";

          return (
            <div
              key={gap.skillName}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#1E293B]/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/15 text-xs font-bold text-violet-800 dark:text-violet-300">
                    {gap.sequenceOrder}
                  </span>
                  <h3 className="text-sm font-bold">{gap.skillName}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${priorityStyle}`}
                  >
                    {gap.priority} Priority · Gap {gap.gap}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-[#94A3B8]">
                    {gap.currentLevel}/{gap.targetLevel}
                  </span>
                </div>
              </div>

              {/* Self-assessment selector */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-medium text-slate-600 dark:text-[#94A3B8]">
                  Self-assessed level:{" "}
                  <span className="font-bold text-slate-900 dark:text-[#F8FAFC]">
                    {LEVEL_LABELS[gap.currentLevel] ?? `${gap.currentLevel}/5`}
                  </span>
                </span>
                <div
                  role="group"
                  aria-label={`Self-assessed level for ${gap.skillName}`}
                  className="flex items-center gap-1.5"
                >
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateLevel(gap.skillName, lvl)}
                      aria-pressed={gap.currentLevel === lvl}
                      aria-label={`Set ${gap.skillName} level to ${lvl} out of 5`}
                      className={`h-7 w-7 rounded-lg text-xs font-bold transition ${
                        gap.currentLevel === lvl
                          ? "bg-violet-600 text-white shadow-xs"
                          : "border border-slate-300 bg-white text-slate-700 hover:border-violet-600 dark:border-slate-700 dark:bg-[#111827] dark:text-[#94A3B8]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topics & Curated Verified Resources */}
              <div className="mt-3 grid gap-3 border-t border-slate-200 pt-3 dark:border-slate-700/70 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
                    Recommended Learning Topics
                  </p>
                  <ul className="mt-1 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {gap.learningTopics.map((topic) => (
                      <li key={topic}>• {topic}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
                    Verified Free Resources
                  </p>
                  <ul className="mt-1 space-y-1.5">
                    {gap.resources.map((res) => (
                      <li key={res.title} className="text-xs">
                        {res.url && res.url.startsWith("https://") ? (
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-violet-700 hover:underline dark:text-[#2DD4BF]"
                          >
                            <BookOpen
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{res.title}</span>
                            <ExternalLink
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="sr-only"> (opens in new tab)</span>
                          </a>
                        ) : (
                          <span className="text-slate-600 dark:text-[#94A3B8]">
                            {res.topicOnly || res.title}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
