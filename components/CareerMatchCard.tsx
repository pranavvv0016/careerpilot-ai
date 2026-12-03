"use client";

import React from "react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  GraduationCap,
  Info,
} from "lucide-react";
import { CareerPath } from "@/lib/types";

interface CareerMatchCardProps {
  career: CareerPath;
  index: number;
  studentName?: string;
  isSelected: boolean;
  showMethodology: boolean;
  onToggleMethodology: () => void;
  onSelect: () => void;
}

export function CareerMatchCard({
  career,
  index,
  studentName,
  isSelected,
  showMethodology,
  onToggleMethodology,
  onSelect,
}: CareerMatchCardProps) {
  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-[#111827] ${
        isSelected
          ? "border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
            <Award className="h-3 w-3" aria-hidden="true" />
            Option #{index + 1}
          </span>
          <button
            type="button"
            onClick={onToggleMethodology}
            aria-expanded={showMethodology}
            aria-label={`Fit ${career.fitScore}% — explain ${career.title} match score`}
            className="inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-bold text-teal-800 dark:text-[#2DD4BF]"
          >
            Fit {career.fitScore}%
            <Info className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>

        {showMethodology && career.fitBreakdown && (
          <div className="space-y-1 rounded-xl border border-teal-500/30 bg-teal-500/5 p-3 text-[11px]">
            <p className="font-bold text-teal-800 dark:text-[#2DD4BF]">
              Match Score Methodology
            </p>
            <p>Subjects (30%): {career.fitBreakdown.subjectAlignment}%</p>
            <p>Interests (30%): {career.fitBreakdown.interestAlignment}%</p>
            <p>Strengths (25%): {career.fitBreakdown.strengthAlignment}%</p>
            <p>Feasibility (15%): {career.fitBreakdown.feasibilityAndBudget}%</p>
            <p className="text-slate-600 dark:text-[#94A3B8]">
              {career.fitBreakdown.methodologyNote}
            </p>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold leading-snug">
              {career.title}
            </h3>
            {isSelected && (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600 dark:text-[#22C55E]"
                aria-label="Selected career"
              />
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            {career.description}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            Why It Fits {studentName}
          </p>
          <p className="mt-1 text-xs leading-relaxed">{career.whyItFits}</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {career.matchedSignals.map((sig) => (
              <span
                key={sig}
                className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-800 dark:text-violet-300"
              >
                {sig}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
            <GraduationCap
              className="h-3.5 w-3.5 text-teal-700 dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            Primary & Alternative Pathways
          </div>
          <p className="mt-1 text-xs font-semibold">
            {career.recommendedStreamDegree}
          </p>
          {career.alternativePathways.length > 0 && (
            <p className="mt-1.5 text-[11px] text-slate-600 dark:text-[#94A3B8]">
              <span className="font-semibold">Alternative: </span>
              {career.alternativePathways[0]}
            </p>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
            Key Foundational Skills
          </p>
          <div className="flex flex-wrap gap-1.5">
            {career.keySkills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium dark:border-slate-700 dark:bg-[#1E293B]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-3">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-[#F59E0B]">
            <AlertCircle className="h-3 w-3" aria-hidden="true" />
            Potential Challenges & Next Action
          </p>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
            {career.potentialChallenges[0]}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold">
            Try this week: {career.immediateNextAction}
          </p>
        </div>

        <p className="text-[10px] leading-relaxed text-slate-600 dark:text-[#94A3B8]">
          {career.marketContextNote}
        </p>
      </div>

      <button
        type="button"
        onClick={onSelect}
        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
          isSelected
            ? "bg-emerald-700 text-white hover:bg-emerald-800"
            : "bg-violet-600 text-white hover:bg-violet-700"
        }`}
      >
        {isSelected ? "Open Selected Roadmap" : "Select Career & Build Roadmap"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </article>
  );
}
