"use client";

import React from "react";
import { CareerPath } from "@/lib/types";

interface CareerComparisonTableProps {
  careers: CareerPath[];
}

export function CareerComparisonTable({ careers }: CareerComparisonTableProps) {
  if (careers.length === 0) return null;

  return (
    <section
      aria-label="Side-by-side career comparison"
      className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]"
    >
      <h3 className="mb-3 text-sm font-bold">
        Explainable Side-by-Side Career Comparison
      </h3>
      <table className="w-full min-w-[640px] text-left text-xs">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800">
            <th scope="col" className="py-2 pr-3 font-bold text-slate-600 dark:text-[#94A3B8]">
              Dimension
            </th>
            {careers.map((c) => (
              <th key={c.id} scope="col" className="px-3 py-2 font-extrabold">
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Documented Fit Score
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5 font-bold text-teal-700 dark:text-[#2DD4BF]">
                {c.fitScore}%
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Primary Pathway
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5">
                {c.recommendedStreamDegree}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Alternative Pathway
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5">
                {c.alternativePathways[0]}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Foundational Skills
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5">
                {c.keySkills.join(", ")}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Key Challenge
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5">
                {c.potentialChallenges[0]}
              </td>
            ))}
          </tr>
          <tr>
            <th scope="row" className="py-2.5 pr-3 font-semibold text-slate-600 dark:text-[#94A3B8]">
              Immediate Next Action
            </th>
            {careers.map((c) => (
              <td key={c.id} className="px-3 py-2.5">
                {c.immediateNextAction}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </section>
  );
}
