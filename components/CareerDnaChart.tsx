"use client";

import React from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Dna, Info } from "lucide-react";
import { CareerDNA } from "@/lib/types";
import { useIsMounted } from "@/lib/use-career-state";

interface CareerDnaChartProps {
  dna: CareerDNA;
  compact?: boolean;
}

export function CareerDnaChart({ dna, compact = false }: CareerDnaChartProps) {
  const mounted = useIsMounted();

  const chartData = dna.dimensions.map((d) => ({
    dimension: d.label,
    score: d.score,
    fullMark: 100,
  }));

  const chartSummary = dna.dimensions
    .map((d) => `${d.label}: ${d.score} out of 100`)
    .join(", ");

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-800 dark:text-violet-300">
            <Dna
              className="h-3.5 w-3.5 text-violet-700 dark:text-[#8B5CF6]"
              aria-hidden="true"
            />
            Career DNA Profile
          </div>
          <h2 className="mt-2 text-base font-bold sm:text-lg">
            Your Self-Reported Strength & Interest Map
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            {dna.summary}
          </p>
        </div>
      </div>

      <div
        className={`mt-4 grid gap-5 ${
          compact ? "grid-cols-1" : "lg:grid-cols-5 lg:items-center"
        }`}
      >
        <div
          role="img"
          aria-label={`Career DNA radar chart. ${chartSummary}`}
          className={`${compact ? "h-60" : "h-72 lg:col-span-2"} w-full rounded-xl border border-slate-100 bg-slate-50/70 p-2 dark:border-slate-800 dark:bg-[#090E1A]/60`}
        >
          <span className="sr-only">{chartSummary}</span>
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
                <PolarGrid stroke="#64748B" strokeOpacity={0.35} />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: "#64748B", fontSize: 11, fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="Career DNA"
                  dataKey="score"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="#8B5CF6"
                  fillOpacity={0.35}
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
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-600 dark:text-slate-400">
              Loading Career DNA visualization...
            </div>
          )}
        </div>

        <div
          className={`grid gap-2.5 sm:grid-cols-2 ${
            compact ? "" : "lg:col-span-3"
          }`}
        >
          {dna.dimensions.map((dim) => (
            <div
              key={dim.key}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-[#1E293B]/60"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">{dim.label}</span>
                <span className="rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-bold text-violet-800 dark:text-violet-300">
                  {dim.score}/100
                </span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={dim.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${dim.label} score`}
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6]"
                  style={{ width: `${dim.score}%` }}
                />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {dim.meaning}
              </p>
              {dim.signalsMatched.length > 0 && (
                <p className="mt-1 text-[10px] font-medium text-teal-800 dark:text-[#2DD4BF]">
                  Signals: {dim.signalsMatched.join(", ")}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[11px] text-slate-600 dark:border-slate-800 dark:bg-[#090E1A]/70 dark:text-[#94A3B8]">
        <Info
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-[#14B8A6]"
          aria-hidden="true"
        />
        <span>{dna.disclaimer}</span>
      </div>
    </section>
  );
}
