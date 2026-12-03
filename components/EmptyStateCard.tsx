"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, LucideIcon } from "lucide-react";

interface EmptyStateCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryHref: string;
  primaryLabel: string;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryAction,
}: EmptyStateCardProps) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-700 dark:text-violet-300">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
        {description}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href={primaryHref}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
        >
          {primaryLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        {secondaryAction && (
          <button
            type="button"
            onClick={secondaryAction.onClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            {secondaryAction.label}
          </button>
        )}
      </div>
    </section>
  );
}
