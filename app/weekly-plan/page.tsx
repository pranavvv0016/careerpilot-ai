"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { AgentTraceGrid } from "@/components/AgentTraceGrid";
import { AppShell } from "@/components/AppShell";
import { EmptyStateCard } from "@/components/EmptyStateCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ModalDialog } from "@/components/ModalDialog";
import { ProgressRing } from "@/components/ProgressRing";
import { ReplanFormPanel } from "@/components/ReplanFormPanel";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/components/ToastProvider";
import { WeeklyTaskCard } from "@/components/WeeklyTaskCard";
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

export default function WeeklyPlanPage() {
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();
  const [regenerating, setRegenerating] = useState(false);
  const [replanning, setReplanning] = useState(false);

  const [showReplanForm, setShowReplanForm] = useState(false);
  const [newHoursOverride, setNewHoursOverride] = useState<number | null>(null);
  const [replanReason, setReplanReason] =
    useState<MissedReason>("examinations");
  const [reasonNote, setReasonNote] = useState("");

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

  const handleSubmitReplan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !state.profile ||
      !state.selectedCareer ||
      !state.roadmap ||
      !state.weeklyPlan
    ) {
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
      "Feedback saved! Adjust your weekly hours or click Generate Proposed Plan below.",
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
  const completedMinutes = completedTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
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
            <SourceBadge source={state.weeklyPlanSource} />
            <button
              type="button"
              aria-expanded={showReplanForm}
              onClick={() => setShowReplanForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-teal-800 dark:bg-[#14B8A6] dark:text-slate-950"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Replan My Week
            </button>
          </div>
        )
      }
    >
      {(!career || !profile) && !loading ? (
        <EmptyStateCard
          icon={CalendarCheck}
          title="Select a career to activate your AI Career Agent"
          description="Discover your top 3 careers and choose one to unlock personalized weekly sprints and adaptive replanning."
          primaryHref="/discover"
          primaryLabel="Go to Discover"
        />
      ) : loading || !weeklyPlan ? (
        <LoadingSkeleton
          title="AI Career Agent is running Observe → Analyze → Prioritize → Plan..."
          subtitle={`Fitting practical tasks inside ${profile?.weeklyHours ?? 7} hrs/week while respecting completed milestones.`}
          cards={3}
        />
      ) : (
        <div className="space-y-6">
          {showReplanForm && (
            <ReplanFormPanel
              previousHours={profile?.weeklyHours ?? 7}
              completedMilestonesCount={state.tickedMilestones.length}
              completedTasksCount={completedTasks.length}
              newHours={newHours}
              replanReason={replanReason}
              reasonNote={reasonNote}
              replanning={replanning}
              onChangeHours={setNewHoursOverride}
              onChangeReason={setReplanReason}
              onChangeNote={setReasonNote}
              onApplyPresetExams={() => {
                setNewHoursOverride(3);
                setReplanReason("examinations");
                setReasonNote("Upcoming school examinations");
              }}
              onCancel={() => setShowReplanForm(false)}
              onSubmit={handleSubmitReplan}
            />
          )}

          {state.pendingReplanProposal && (
            <WhatChangedPanel
              proposal={state.pendingReplanProposal}
              onApprove={() => {
                approveReplanProposal();
                showToast(
                  "Approved revised plan! Completed milestones & tasks were preserved.",
                  "success"
                );
              }}
              onReject={() => {
                rejectReplanProposal();
                showToast("Kept your existing weekly plan.", "info");
              }}
            />
          )}

          <div className="grid gap-5 lg:grid-cols-3">
            <section className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-[#111827]">
              <div className="w-full text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-2.5 py-1 text-[11px] font-bold text-violet-800 dark:text-violet-300">
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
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
                  <span className="text-slate-600 dark:text-[#94A3B8]">
                    Study Budget
                  </span>
                  <span className="font-bold">
                    {profile?.weeklyHours} hrs ({weeklyPlan.weeklyBudgetMinutes}m)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-[#94A3B8]">
                    Pending Workload
                  </span>
                  <span className="font-bold text-teal-800 dark:text-[#2DD4BF]">
                    {remainingMinutes} mins
                  </span>
                </div>
                {completedMinutes > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-[#94A3B8]">
                      Completed Effort
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-[#22C55E]">
                      {completedMinutes} mins done
                    </span>
                  </div>
                )}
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
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Regenerate Fresh Week
                </button>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] lg:col-span-2">
              <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
                  Personal AI Career Agent Coaching Note
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">
                  {weeklyPlan.coachingNote}
                </p>
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold">
                    Action Plan ({pendingTasks.length} pending ·{" "}
                    {remainingMinutes}m remaining
                    {completedTasks.length > 0
                      ? `, ${completedTasks.length} preserved`
                      : ""}
                    )
                  </h2>
                  <Link
                    href="/roadmap"
                    className="text-xs font-semibold text-violet-700 hover:underline dark:text-[#2DD4BF]"
                  >
                    Milestones ({state.tickedMilestones.length}) →
                  </Link>
                </div>

                {tasks.map((item, idx) => (
                  <WeeklyTaskCard
                    key={item.id}
                    item={item}
                    index={idx}
                    done={tickedWeekly.includes(item.id)}
                    onToggle={toggleWeeklyItem}
                    onReportObstacle={setReportingTask}
                  />
                ))}
              </div>
            </section>
          </div>

          <AgentTraceGrid steps={weeklyPlan.agentTrace} />
        </div>
      )}

      <ModalDialog
        open={Boolean(reportingTask)}
        onClose={() => setReportingTask(null)}
        title={
          reportingTask
            ? `Report Obstacle for "${reportingTask.title}"`
            : "Report Obstacle"
        }
        titleId="missed-task-title"
        descriptionId="missed-task-desc"
      >
        <form onSubmit={handleReportMissedSubmit} className="mt-2 space-y-4">
          <p
            id="missed-task-desc"
            className="text-xs text-slate-600 dark:text-[#94A3B8]"
          >
            Tell CareerPilot AI why this task was missed or blocked so your next
            plan adapts realistically.
          </p>
          <div className="space-y-3">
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
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportingTask(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700"
            >
              Save & Replan
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </ModalDialog>
    </AppShell>
  );
}
