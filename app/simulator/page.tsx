"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  GitBranch,
  GraduationCap,
  Info,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyStateCard } from "@/components/EmptyStateCard";
import { ModalDialog } from "@/components/ModalDialog";
import { useToast } from "@/components/ToastProvider";
import { simulateFutureScenario } from "@/lib/planning-engine";
import { selectCareerPath, updateProfileOnly } from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { CareerPath, SimulationScenarioType } from "@/lib/types";

const SCENARIO_TABS: Array<{
  type: SimulationScenarioType;
  label: string;
  icon: typeof Clock;
}> = [
  { type: "reduce_time", label: "Study-Time Shift", icon: Clock },
  { type: "switch_career", label: "Different Career", icon: Compass },
  { type: "alt_pathway", label: "Alternative Pathway", icon: GraduationCap },
  { type: "low_cost", label: "Free-Only Track", icon: Wallet },
];

export default function SimulatorPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();
  const [scenario, setScenario] =
    useState<SimulationScenarioType>("reduce_time");
  const [simHoursOverride, setSimHoursOverride] = useState<number | null>(null);
  const [targetCareerIdOverride, setTargetCareerIdOverride] =
    useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const simHours =
    simHoursOverride ??
    (state.profile
      ? Math.max(1, Math.min(state.profile.weeklyHours - 2, 3))
      : 3);

  const targetCareer: CareerPath | undefined = useMemo(() => {
    return (
      state.careers.find((c) => c.id === targetCareerIdOverride) ??
      state.careers.find((c) => c.id !== state.selectedCareer?.id)
    );
  }, [state, targetCareerIdOverride]);

  const simulation = useMemo(() => {
    if (!mounted || !state.profile) return null;
    return simulateFutureScenario(state, scenario, {
      simulatedHours: simHours,
      targetCareer,
    });
  }, [mounted, state, scenario, simHours, targetCareer]);

  const handleApplyScenario = () => {
    if (!simulation || !state.profile) return;

    if (
      simulation.scenarioType === "reduce_time" &&
      simulation.projectedWeeklyHours
    ) {
      updateProfileOnly({ weeklyHours: simulation.projectedWeeklyHours });
      setConfirmOpen(false);
      showToast(
        `Applied ${simulation.projectedWeeklyHours} hrs/week availability! Visit AI Career Agent to replan tasks safely.`,
        "success"
      );
      router.push("/weekly-plan");
      return;
    }

    if (
      simulation.scenarioType === "switch_career" &&
      simulation.proposedCareer
    ) {
      selectCareerPath(simulation.proposedCareer, true);
      setConfirmOpen(false);
      showToast(
        `Switched career goal to ${simulation.proposedCareer.title} (transferable foundations preserved).`,
        "success"
      );
      router.push("/roadmap");
      return;
    }

    if (
      simulation.scenarioType === "low_cost" &&
      simulation.proposedBudgetConstraint
    ) {
      updateProfileOnly({
        budgetConstraint: simulation.proposedBudgetConstraint,
      });
      setConfirmOpen(false);
      showToast(
        "Switched preference to 100% Free-Only Learning Tools.",
        "success"
      );
      router.push("/roadmap");
      return;
    }

    setConfirmOpen(false);
    showToast(
      "Alternative pathway noted! Check your roadmap adaptation options to customize milestones.",
      "info"
    );
    router.push("/roadmap");
  };

  return (
    <AppShell
      title="Explore Your Possible Futures"
      subtitle="Preview alternative timelines, careers, or free pathways without overwriting your progress"
    >
      {!state.profile ? (
        <EmptyStateCard
          icon={GitBranch}
          title="Create or load a student profile first"
          description="Once you have a student profile and career direction, you can simulate study-time shifts, alternative pathways, and career pivots here safely."
          primaryHref="/onboarding"
          primaryLabel="Start Profile Setup"
        />
      ) : (
        <div className="space-y-6">
          <div
            role="tablist"
            aria-label="Future simulation scenarios"
            className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {SCENARIO_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = scenario === tab.type;
              return (
                <button
                  key={tab.type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setScenario(tab.type)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left text-xs font-bold transition ${
                    active
                      ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                      : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#111827]"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`h-4 w-4 ${
                      active
                        ? "text-violet-700 dark:text-[#8B5CF6]"
                        : "text-slate-500"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            {scenario === "reduce_time" && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="sim-hours" className="text-xs font-bold">
                    Simulate Weekly Learning Time (Current:{" "}
                    {state.profile.weeklyHours} hrs/week)
                  </label>
                  <span className="rounded-full bg-teal-700 px-3 py-0.5 text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-slate-950">
                    {simHours} hrs / week
                  </span>
                </div>
                <input
                  id="sim-hours"
                  type="range"
                  min={1}
                  max={15}
                  value={simHours}
                  onChange={(e) => setSimHoursOverride(Number(e.target.value))}
                  className="mt-3 w-full accent-[#14B8A6]"
                />
                <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
                  Example: Slide to 3 hrs/week to preview exam-season pacing
                  without deleting completed milestones.
                </p>
              </div>
            )}

            {scenario === "switch_career" && (
              <div>
                <p className="mb-2 text-xs font-bold">
                  Select another discovered career to preview:
                </p>
                <div className="flex flex-wrap gap-2">
                  {state.careers
                    .filter((c) => c.id !== state.selectedCareer?.id)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-pressed={targetCareer?.id === c.id}
                        onClick={() => setTargetCareerIdOverride(c.id)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                          targetCareer?.id === c.id
                            ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                            : "border-slate-200 dark:border-slate-700"
                        }`}
                      >
                        {c.title} (Fit {c.fitScore}%)
                      </button>
                    ))}
                </div>
              </div>
            )}

            {scenario === "alt_pathway" && (
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Comparing standard primary preparation against alternative Indian
                pathways (e.g., Polytechnic Diploma / flexible online degree /
                lateral entry) for{" "}
                <span className="font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {state.selectedCareer?.title ?? "your career goal"}
                </span>
                .
              </p>
            )}

            {scenario === "low_cost" && (
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Previewing how your learning plan adjusts when restricted
                strictly to 100% zero-cost tools (NCERT, NPTEL, SWAYAM, browser
                simulators).
              </p>
            )}
          </section>

          {simulation && (
            <section className="rounded-2xl border border-violet-500/30 bg-white p-6 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold">{simulation.title}</h2>
                <span className="rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-bold text-violet-800 dark:text-violet-300">
                  Preview Only · Live State Untouched
                </span>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090E1A]/60">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-[#94A3B8]">
                    Current Pathway
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed">
                    {simulation.currentPathwaySummary}
                  </p>
                </div>
                <div className="rounded-xl border border-teal-500/40 bg-teal-500/10 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-[#2DD4BF]">
                    Proposed Alternative
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed">
                    {simulation.proposedAlternativeSummary}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="text-xs font-bold">What Changes</h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                    {simulation.whatChanges.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-[#22C55E]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    What Remains Unchanged
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                    {simulation.whatRemainsUnchanged.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-[#2DD4BF]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Advantages
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                    {simulation.advantages.map((a) => (
                      <li key={a}>• {a}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                  <h3 className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-[#F59E0B]">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    Challenges & Trade-offs
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                    {simulation.challenges.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 text-xs">
                <span className="font-bold">Recommended Next Action: </span>
                {simulation.recommendedNextAction}
              </div>

              <div className="mt-4 flex items-start gap-2 text-[11px] text-slate-600 dark:text-[#94A3B8]">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-[#2DD4BF]"
                  aria-hidden="true"
                />
                <span>{simulation.disclaimer}</span>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  Apply This Scenario to My Journey
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </section>
          )}
        </div>
      )}

      <ModalDialog
        open={confirmOpen && Boolean(simulation)}
        onClose={() => setConfirmOpen(false)}
        title="Confirm Applying Simulated Scenario"
        titleId="sim-confirm-title"
        descriptionId="sim-confirm-desc"
      >
        {simulation && (
          <>
            <p
              id="sim-confirm-desc"
              className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]"
            >
              Apply <span className="font-bold">{simulation.title}</span>? Your
              completed milestones and transferable achievements will remain
              preserved.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Keep Exploring
              </button>
              <button
                type="button"
                onClick={handleApplyScenario}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-slate-950"
              >
                Confirm & Apply
              </button>
            </div>
          </>
        )}
      </ModalDialog>
    </AppShell>
  );
}
