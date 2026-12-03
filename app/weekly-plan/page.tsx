"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarCheck,
  Check,
  Clock,
  Compass,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ProgressRing } from "@/components/ProgressRing";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/components/ToastProvider";
import { WhatChangedPanel } from "@/components/WhatChangedPanel";
import {
  buildAdaptiveReplanProposal,
  buildDeterministicRoadmap,
  buildDeterministicWeeklyPlan,
  isRaviDemoProfile,
} from "@/lib/planning-engine";
import {
  approveReplanProposal,
  getStateEpoch,
  rejectReplanProposal,
  reportMissedTask,
  saveRoadmap,
  saveWeeklyPlan,
  setPendingReplanProposal,
  toggleWeeklyItem,
} from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import {
  CareerOSState,
  CareerPath,
  CareerRoadmap,
  DataSourceKind,
  MissedReason,
  ReplanProposal,
  StudentProfile,
  WeeklyActionItem,
  WeeklyPlan,
} from "@/lib/types";

const CATEGORY_STYLES: Record<WeeklyActionItem["category"], string> = {
  Learn: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  Build: "bg-emerald-500/15 text-emerald-700 dark:text-[#22C55E]",
  Explore: "bg-amber-500/15 text-amber-700 dark:text-[#F59E0B]",
  Practice: "bg-teal-500/15 text-teal-700 dark:text-[#14B8A6]",
};

const PRIORITY_STYLES: Record<WeeklyActionItem["priority"], string> = {
  High: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300",
  Medium: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-[#F59E0B]",
  Low: "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

export default function WeeklyPlanPage() {
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();
  const [regenerating, setRegenerating] = useState(false);
  const [replanning, setReplanning] = useState(false);

  // Replan controls
  const [showReplanForm, setShowReplanForm] = useState(false);
  const [newHoursOverride, setNewHoursOverride] = useState<number | null>(null);
  const [replanReason, setReplanReason] =
    useState<MissedReason>("examinations");
  const [reasonNote, setReasonNote] = useState("");

  // Missed task inline reporter
  const [reportingTask, setReportingTask] = useState<WeeklyActionItem | null>(
    null
  );
  const [missedReason, setMissedReason] =
    useState<MissedReason>("examinations");
  const [missedNote, setMissedNote] = useState("");

  const reqRef = useRef(0);
  const autoKeyRef = useRef<string | null>(null);

  const newHours =
    newHoursOverride ??
    (state.profile && state.profile.weeklyHours > 4
      ? 3
      : (state.profile?.weeklyHours ?? 3));
  const setNewHours = (h: number) => setNewHoursOverride(h);

  const generateWeeklyPlan = useCallback(
    async (
      studentProfile: StudentProfile,
      chosenCareer: CareerPath,
      currentRoadmap: CareerRoadmap,
      tickedIds: string[],
      currentState: CareerOSState,
      isManual = false
    ) => {
      if (isManual) setRegenerating(true);
      const epoch = getStateEpoch();
      const callId = ++reqRef.current;
      try {
        const res = await fetch("/api/weekly-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: studentProfile,
            career: chosenCareer,
            roadmap: currentRoadmap,
            tickedMilestones: tickedIds,
            completedWeeklyTaskIds: currentState.tickedWeeklyItems,
            missedReasons: currentState.missedTaskReports.map((m) => ({
              taskTitle: m.taskTitle,
              reason: m.reason,
              note: m.note,
            })),
            skillAssessments: currentState.skillAssessments,
            completedProjectChecklist: currentState.completedProjectChecklist,
          }),
        });
        if (!res.ok) throw new Error("Weekly plan API failed");
        const data = (await res.json()) as {
          weeklyPlan?: WeeklyPlan;
          source?: DataSourceKind;
        };
        if (callId !== reqRef.current || epoch !== getStateEpoch()) return;

        const fallbackPlan = buildDeterministicWeeklyPlan({
          profile: studentProfile,
          career: chosenCareer,
          roadmap: currentRoadmap,
          tickedMilestones: tickedIds,
          skillAssessments: currentState.skillAssessments,
          missedReasons: currentState.missedTaskReports,
        });
        const resolved = data.weeklyPlan ?? fallbackPlan;
        const resolvedSource: DataSourceKind =
          data.source ??
          (isRaviDemoProfile(studentProfile) ? "demo-ravi" : "local-fallback");

        saveWeeklyPlan(resolved, resolvedSource);
      } catch {
        const fallbackPlan = buildDeterministicWeeklyPlan({
          profile: studentProfile,
          career: chosenCareer,
          roadmap: currentRoadmap,
          tickedMilestones: tickedIds,
          skillAssessments: currentState.skillAssessments,
          missedReasons: currentState.missedTaskReports,
        });
        const fallbackSource: DataSourceKind = isRaviDemoProfile(studentProfile)
          ? "demo-ravi"
          : "local-fallback";
        saveWeeklyPlan(fallbackPlan, fallbackSource);
      } finally {
        if (callId === reqRef.current) setRegenerating(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!mounted || !state.profile || !state.selectedCareer) return;
    if (state.weeklyPlan) return;

    const activeRoadmap =
      state.roadmap ??
      buildDeterministicRoadmap(state.profile, state.selectedCareer);
    if (!state.roadmap) {
      saveRoadmap(activeRoadmap, "local-fallback", true);
    }

    const key = `${state.profile.name}:${state.selectedCareer.id}`;
    if (autoKeyRef.current === key) return;
    autoKeyRef.current = key;
    void generateWeeklyPlan(
      state.profile,
      state.selectedCareer,
      activeRoadmap,
      state.tickedMilestones,
      state,
      false
    );
  }, [mounted, state, generateWeeklyPlan]);

  const loading =
    !mounted ||
    regenerating ||
    (Boolean(state.profile && state.selectedCareer) && !state.weeklyPlan);

  const handleToggleWeekly = (id: string) => {
    toggleWeeklyItem(id);
  };

  const handleSubmitReplan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.profile || !state.selectedCareer || !state.roadmap || !state.weeklyPlan) {
      return;
    }
    setReplanning(true);
    try {
      const res = await fetch("/api/replan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          career: state.selectedCareer,
          roadmap: state.roadmap,
          tickedMilestones: state.tickedMilestones,
          previousPlan: state.weeklyPlan,
          completedWeeklyTaskIds: state.tickedWeeklyItems,
          newWeeklyHours: newHours,
          reason: replanReason,
          reasonNote,
        }),
      });
      if (!res.ok) throw new Error("Replan API failed");
      const data = (await res.json()) as { proposal?: ReplanProposal };
      if (!data.proposal) throw new Error("Missing proposal");
      setPendingReplanProposal(data.proposal);
      setShowReplanForm(false);
      showToast(
        "Adaptive replan ready! Review What Changed & Why before approving.",
        "info"
      );
    } catch {
      const localProposal = buildAdaptiveReplanProposal({
        profile: state.profile,
        career: state.selectedCareer,
        roadmap: state.roadmap,
        tickedMilestones: state.tickedMilestones,
        previousPlan: state.weeklyPlan,
        completedWeeklyTaskIds: state.tickedWeeklyItems,
        newWeeklyHours: newHours,
        reason: replanReason,
        reasonNote,
      });
      setPendingReplanProposal(localProposal);
      setShowReplanForm(false);
      showToast(
        "Generated adaptive replan locally. Review What Changed & Why below.",
        "info"
      );
    } finally {
      setReplanning(false);
    }
  };

  const handleApproveProposal = () => {
    approveReplanProposal();
    showToast(
      "Approved revised plan! Completed milestones & tasks were preserved.",
      "success"
    );
  };

  const handleRejectProposal = () => {
    rejectReplanProposal();
    showToast("Kept your existing weekly plan.", "info");
  };

  const handleReportMissedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingTask) return;
    reportMissedTask({
      taskId: reportingTask.id,
      taskTitle: reportingTask.title,
      reason: missedReason,
      note: missedNote.trim() || undefined,
    });
    setReplanReason(missedReason);
    setReasonNote(missedNote.trim());
    setReportingTask(null);
    setMissedNote("");
    setShowReplanForm(true);
    showToast(
      "Feedback saved! Adjust your weekly hours or click Generate Revised Plan below.",
      "warning"
    );
  };

  const profile = state.profile;
  const career = state.selectedCareer;
  const roadmap = state.roadmap;
  const weeklyPlan = state.weeklyPlan;
  const tickedWeekly = state.tickedWeeklyItems;

  const tasks = weeklyPlan?.actionItems ?? [];
  const completedTasks = tasks.filter((t) => tickedWeekly.includes(t.id));
  const pendingTasks = tasks.filter((t) => !tickedWeekly.includes(t.id));
  const remainingMinutes = pendingTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const weeklyPct =
    tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;

  return (
    <AppShell
      title="Personal AI Career Agent & Weekly Plan"
      subtitle="Context-aware planning that observes progress, enforces study-time budgets, and adapts cleanly"
      actions={
        weeklyPlan && (
          <div className="flex items-center gap-2">
            <SourceBadge source={state?.weeklyPlanSource} />
            <button
              type="button"
              onClick={() => setShowReplanForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#14B8A6] px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Replan My Week
            </button>
          </div>
        )
      }
    >
      {(!career || !profile) && !loading ? (
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <CalendarCheck className="mx-auto mb-3 h-10 w-10 text-[#8B5CF6]" />
          <h2 className="text-xl font-extrabold">
            Select a career to activate your AI Career Agent
          </h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
            Discover your top 3 careers and choose one to unlock personalized
            weekly sprints and adaptive replanning.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Compass className="h-4 w-4" />
            Go to Discover
          </Link>
        </section>
      ) : loading || !weeklyPlan ? (
        <LoadingSkeleton
          title="AI Career Agent is running Observe → Analyze → Prioritize → Plan..."
          subtitle={`Fitting practical tasks inside ${profile?.weeklyHours ?? 7} hrs/week while respecting completed milestones.`}
          cards={3}
        />
      ) : (
        <div className="space-y-6">
          {/* Adaptive Replanning Control Panel */}
          {showReplanForm && (
            <section className="rounded-2xl border border-teal-500/40 bg-white p-5 shadow-md dark:bg-[#111827] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-extrabold">
                    Adaptive Replanning · Update Your Availability or Constraints
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                    Your {state?.tickedMilestones.length ?? 0} completed
                    milestone(s) and {completedTasks.length} completed weekly
                    task(s) will remain preserved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewHours(3);
                    setReplanReason("examinations");
                    setReasonNote("Upcoming school examinations");
                  }}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-[11px] font-bold text-amber-700 dark:text-[#F59E0B]"
                >
                  Preset: School Exams (3 hrs/wk)
                </button>
              </div>

              <form onSubmit={handleSubmitReplan} className="mt-4 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090E1A]/60">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <label htmlFor="replan-hours">
                        Updated Weekly Study Budget
                      </label>
                      <span className="text-[#14B8A6]">
                        {newHours} hrs ({newHours * 60} mins)
                      </span>
                    </div>
                    <input
                      id="replan-hours"
                      type="range"
                      min={1}
                      max={20}
                      value={newHours}
                      onChange={(e) => setNewHours(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[#14B8A6]"
                    />
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                      Previous availability: {profile?.weeklyHours} hrs/week
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090E1A]/60">
                    <label
                      htmlFor="replan-reason"
                      className="mb-1.5 block text-xs font-bold"
                    >
                      Why are you replanning?
                    </label>
                    <select
                      id="replan-reason"
                      value={replanReason}
                      onChange={(e) =>
                        setReplanReason(e.target.value as MissedReason)
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-[#111827]"
                    >
                      <option value="examinations">
                        Upcoming school examinations
                      </option>
                      <option value="lack_of_time">
                        Less free time this week
                      </option>
                      <option value="difficulty">
                        Current tasks felt too difficult
                      </option>
                      <option value="unavailable_resources">
                        Tools / resources unavailable
                      </option>
                      <option value="custom">
                        Completed milestone / other priority shift
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="replan-note"
                    className="mb-1 block text-xs font-semibold"
                  >
                    Optional Note for the AI Agent
                  </label>
                  <input
                    id="replan-note"
                    type="text"
                    maxLength={200}
                    value={reasonNote}
                    onChange={(e) => setReasonNote(e.target.value)}
                    placeholder="e.g., Unit tests next week, want to keep coding momentum lightly..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#090E1A]"
                  />
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReplanForm(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={replanning}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-5 py-2 text-xs font-bold text-white hover:bg-violet-600 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        replanning ? "animate-spin" : ""
                      }`}
                    />
                    {replanning
                      ? "Analyzing & Rebalancing..."
                      : "Generate Proposed Plan"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Pending Approval Diff Panel: What Changed and Why */}
          {state?.pendingReplanProposal && (
            <WhatChangedPanel
              proposal={state.pendingReplanProposal}
              onApprove={handleApproveProposal}
              onReject={handleRejectProposal}
            />
          )}

          {/* Top Grid: Weekly Progress Ring + Agent Coaching Note */}
          <div className="grid gap-5 lg:grid-cols-3">
            <section className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-[#111827]">
              <div className="w-full text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                  <Bot className="h-3.5 w-3.5" />
                  {weeklyPlan.weekLabel}
                </span>
                <p className="mt-2 text-sm font-extrabold">{career?.title}</p>
              </div>

              <div className="my-4">
                <ProgressRing
                  percentage={weeklyPct}
                  label="Completed"
                  sublabel={`${completedTasks.length}/${tasks.length} tasks`}
                />
              </div>

              <div className="w-full space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-[#94A3B8]">
                    Study Budget
                  </span>
                  <span className="font-bold">
                    {profile?.weeklyHours} hrs ({weeklyPlan.weeklyBudgetMinutes}m)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-[#94A3B8]">
                    Remaining Workload
                  </span>
                  <span className="font-bold text-[#14B8A6]">
                    {remainingMinutes} mins
                  </span>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    if (profile && career && roadmap) {
                      void generateWeeklyPlan(
                        profile,
                        career,
                        roadmap,
                        state.tickedMilestones,
                        state,
                        true
                      );
                    }
                  }}
                  className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-[#1E293B]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Regenerate Fresh Week
                </button>
              </div>
            </section>

            {/* Agent Coaching & Task List */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] lg:col-span-2">
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  Personal AI Career Agent Coaching Note
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">
                  {weeklyPlan.coachingNote}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold">
                    Action Plan ({tasks.length} tasks ·{" "}
                    {weeklyPlan.totalPlannedMinutes}m planned)
                  </h2>
                  <Link
                    href="/roadmap"
                    className="text-xs font-semibold text-[#8B5CF6] hover:underline"
                  >
                    Milestones ({state?.tickedMilestones.length ?? 0}) →
                  </Link>
                </div>

                {tasks.map((item, idx) => {
                  const done = tickedWeekly.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-4 transition ${
                        done
                          ? "border-emerald-500/40 bg-emerald-500/5"
                          : "border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-[#090E1A]/60"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleWeekly(item.id)}
                          aria-label={
                            done
                              ? `Mark "${item.title}" incomplete`
                              : `Mark "${item.title}" complete`
                          }
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold ${
                            done
                              ? "border-[#22C55E] bg-[#22C55E] text-slate-950"
                              : "border-slate-400 bg-white text-slate-500 dark:border-slate-600 dark:bg-[#111827]"
                          }`}
                        >
                          {done ? (
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          ) : (
                            idx + 1
                          )}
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
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-[#94A3B8]">
                                <Clock className="h-3 w-3 text-[#14B8A6]" />
                                {item.estimatedMinutes}m · {item.suggestedDay}
                              </span>
                            </div>
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                            {item.description}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                            <span>
                              <strong className="text-slate-700 dark:text-slate-300">
                                Skill:
                              </strong>{" "}
                              {item.relatedSkill}
                            </span>
                            <span>
                              <strong className="text-slate-700 dark:text-slate-300">
                                Done when:
                              </strong>{" "}
                              {item.completionCriteria}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[11px] dark:border-slate-800">
                            <span className="text-teal-700 dark:text-[#14B8A6]">
                              Why now: {item.reason}
                            </span>
                            {!done && (
                              <button
                                type="button"
                                onClick={() => setReportingTask(item)}
                                className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:underline dark:text-[#F59E0B]"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Missed / Too Hard?
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* 8-Step Agent Reasoning Trace */}
          {weeklyPlan.agentTrace && weeklyPlan.agentTrace.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
              <h2 className="text-sm font-extrabold">
                AI Career Agent Workflow Trace (Observe → Confirm)
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                Every planning cycle validates study-time limits and milestone
                dependencies transparently against your live state.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {weeklyPlan.agentTrace.map((step) => (
                  <div
                    key={step.stage}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60"
                  >
                    <span className="text-[10px] font-extrabold tracking-wider text-[#8B5CF6]">
                      {step.stage}
                    </span>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                      {step.summary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Missed Task / Obstacle Reporting Modal */}
      {reportingTask && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleReportMissedSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]"
          >
            <h3 className="text-base font-extrabold">
              Report Obstacle for &ldquo;{reportingTask.title}&rdquo;
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
              Tell CareerPilot AI why this task was missed or blocked so your
              next plan adapts realistically.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="missed-reason"
                  className="mb-1 block text-xs font-semibold"
                >
                  Reason
                </label>
                <select
                  id="missed-reason"
                  value={missedReason}
                  onChange={(e) =>
                    setMissedReason(e.target.value as MissedReason)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#090E1A]"
                >
                  <option value="examinations">Upcoming examinations</option>
                  <option value="lack_of_time">Lack of time</option>
                  <option value="difficulty">Topic felt too difficult</option>
                  <option value="unavailable_resources">
                    Resource or device unavailable
                  </option>
                  <option value="custom">Other</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="missed-note"
                  className="mb-1 block text-xs font-semibold"
                >
                  Details (optional)
                </label>
                <input
                  id="missed-note"
                  type="text"
                  maxLength={180}
                  value={missedNote}
                  onChange={(e) => setMissedNote(e.target.value)}
                  placeholder="e.g., Math test on Friday"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingTask(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-4 py-2 text-xs font-bold text-white"
              >
                Save & Replan
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
