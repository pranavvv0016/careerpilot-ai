"use client";

import React from "react";
import { Cpu, Database, Sparkles, UserCheck } from "lucide-react";
import { DataSourceKind } from "@/lib/types";

interface SourceBadgeProps {
  source: DataSourceKind | null | undefined;
  className?: string;
}

const SOURCE_CONFIG: Record<
  DataSourceKind,
  { label: string; style: string; icon: typeof Sparkles; title: string }
> = {
  gemini: {
    label: "Live Gemini AI",
    style:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    icon: Sparkles,
    title: "Generated live via server-side Google Gemini API",
  },
  "saved-ai": {
    label: "Saved AI Session",
    style:
      "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300",
    icon: Database,
    title: "Restored from your previously saved AI response in browser storage",
  },
  "demo-ravi": {
    label: "Demo Student Data",
    style:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    icon: UserCheck,
    title: "Curated demonstration profile & sample plan for Ravi",
  },
  "local-fallback": {
    label: "Deterministic Local Plan",
    style:
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: Cpu,
    title:
      "Generated deterministically from your profile & progress because live Gemini was unavailable",
  },
};

export function SourceBadge({ source, className = "" }: SourceBadgeProps) {
  if (!source) return null;
  const cfg = SOURCE_CONFIG[source];
  const Icon = cfg.icon;
  return (
    <span
      title={cfg.title}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${cfg.style} ${className}`}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}
