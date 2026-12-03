"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Bot,
  CalendarCheck,
  Compass,
  GitBranch,
  Lightbulb,
  Map,
  RefreshCw,
  Sparkles,
  Wrench,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { NextBestActionCard } from "@/components/NextBestActionCard";
import { ProgressRing } from "@/components/ProgressRing";
import { ReadinessGauge } from "@/components/ReadinessGauge";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/components/ToastProvider";
import {
  analyzeSkillGaps,
  computeCareerReadiness,
} from "@/lib/career-dna";
import {
  buildDeterministicRoadmap,
  buildDeterministicWeeklyPlan,
  deriveNextBestAction,
} from "@/lib/planning-engine";
import { DEMO_RAVI_PROFILE } from "@/lib/sample-data";
import {
  postponeActionItem,
  reportMissedTask,
  saveProfileAndResetFlow,
  saveRoadmap,
  saveWeeklyPlan,
  toggleMilestone,
  toggleProjectChecklistItem,
  toggleWeeklyItem,
} from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { NextBestAction } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();
  const [altOffset, setAltOffset] = useState(0);

  useEffect(() => {
    if (!mounted) return;
    if (state.profile && state.selectedCareer && !state.roadmap) {
      const rm = buildDeterministicRoadmap(
        state.profile,
        state.selectedCareer
      );
      const afterRm = saveRoadmap(rm, "local-fallback", true);
      if (!afterRm.weeklyPlan) {
        const wp = buildDeterministicWeeklyPlan({
          profile: state.profile,
          career: state.selectedCareer,
          roadmap: rm,
          tickedMilestones: afterRm.tickedMilestones,
          skillAssessments: afterRm.skillAssessments,
        });
        saveWeeklyPlan(wp, "local-fallback");
      }
    }
  }, [mounted, state.profile, state.selectedCareer, state.roadmap]);

  const readiness = useMemo(() => {
    if (!state) return null;
    return computeCareerReadiness({
      skillAssessments: state.skillAssessments,
      roadmap: state.roadmap,
      tickedMilestones: state.tickedMilestones,
      completedProjectChecklist: state.completedProjectChecklist,
    });
  }, [state]);

  const skillGaps = useMemo(() => {
    if (!state) return [];
    return analyzeSkillGaps(state.skillAssessments, state.roadmap);
  }, [state]);

  const nextBestAction = useMemo(() => {
    if (!state) return null;
    return deriveNextBestAction(state, altOffset);
  }, [state, altOffset]);

  const handleLoadRavi = () => {
    saveProfileAndResetFlow(DEMO_RAVI_PROFILE);
    showToast("Loaded demo student Ravi!", "info");
    router.push("/discover");
  };

  const handleCompleteNextAction = (action: NextBestAction) => {
    if (action.sourceTaskId) {
      toggleWeeklyItem(action.sourceTaskId);
    } else if (action.sourceMilestoneId) {
      toggleMilestone(action.sourceMilestoneId);
    } else if (action.id.startsWith("nba-proj-")) {
      toggleProjectChecklistItem(action.id.replace("nba-proj-", ""));
    } else {
      router.push("/weekly-plan");
      return;
    }
    setAltOffset(0);
    showToast(`Completed: ${action.title}`, "success");
  };

  const handlePostponeNextAction = (action: NextBestAction) => {
    const idToPostpone = action.sourceTaskId ?? action.id;
    postponeActionItem(idToPostpone);
    showToast("Postponed action—showing your next highest-priority step.", "info");
  };

  const handleReportDifficulty = (action: NextBestAction) => {
    reportMissedTask({
      taskId: action.sourceTaskId ?? action.id,
      taskTitle: action.title,
      reason: "difficulty",
      note: "Reported via Next Best Action card",
    });
    showToast(
      "Difficulty logged. Redirecting to AI Career Agent to adapt your plan.",
      "warning"
    );
    router.push("/weekly-plan");
  };

  if (!mounted) {
    return (
      <AppShell title="CareerPilot AI Dashboard">
        <div className="h-40 animate-pulse-soft rounded-2xl bg-slate-200 dark:bg-[#111827]" />
      </AppShell>
    );
  }

  if (!state.profile) {
    return (
      <AppShell
        title="Welcome to CareerPilot AI"
        subtitle="Your Adaptive AI Career Operating System"
      >
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <Sparkles className="mx-auto mb-3 h-10 w-10 text-[#8B5CF6]" />
          <h2 className="text-xl font-extrabold">
            Start Your Connected Career Journey
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            Create a student profile in 4 quick steps or load Ravi&apos;s demo
            profile to explore Career DNA, adaptive roadmaps, skill gaps, and
            live weekly replanning.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white"
            >
              Create Student Profile
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLoadRavi}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold dark:border-slate-700"
            >
              Try Demo Student (Ravi)
            </button>
          </div>
        </section>
      </AppShell>
    );
  }

  if (!state.selectedCareer) {
    return (
      <AppShell
        title={`Hello, ${state.profile.name}`}
        subtitle="Select one of your 3 career recommendations to unlock your full dashboard"
      >
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <Compass className="mx-auto mb-3 h-10 w-10 text-[#14B8A6]" />
          <h2 className="text-xl font-extrabold">
            Next Step: Choose a Career Direction
          </h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
            Your profile and Career DNA are ready. Compare your 3 matched
            career pathways and pick one to generate your roadmap & weekly plan.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white"
          >
            Open Career Discovery
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      </AppShell>
    );
  }

  const allMilestones = state.roadmap
    ? [
        ...state.roadmap.shortTermMilestones,
        ...state.roadmap.longTermMilestones,
      ]
    : [];
  const upcomingMilestones = allMilestones
    .filter((m) => !state.tickedMilestones.includes(m.id))
    .slice(0, 3);

  const weeklyTasks = state.weeklyPlan?.actionItems ?? [];
  const weeklyDoneCount = weeklyTasks.filter((t) =>
    state.tickedWeeklyItems.includes(t.id)
  ).length;
  const weeklyPct =
    weeklyTasks.length > 0 ? (weeklyDoneCount / weeklyTasks.length) * 100 : 0;

  const projectChecklist = state.roadmap?.projectIdea.checklist ?? [];
  const projectDone = projectChecklist.filter((c) =>
    state.completedProjectChecklist.includes(c.id)
  ).length;

  return (
    <AppShell
      title={`Welcome back, ${state.profile.name}`}
      subtitle={`${state.selectedCareer.title} · ${state.profile.weeklyHours} hrs/week`}
      actions={
        <div className="flex items-center gap-2">
          <SourceBadge source={state.weeklyPlanSource ?? state.roadmapSource} />
          <Link
            href="/weekly-plan"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Replan Week
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Next Best Action Engine */}
        <NextBestActionCard
          action={nextBestAction}
          onComplete={handleCompleteNextAction}
          onPostpone={handlePostponeNextAction}
          onReportDifficulty={handleReportDifficulty}
          onRequestAlternative={() => setAltOffset((o) => o + 1)}
        />

        {/* Core KPI Grid */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {readiness && <ReadinessGauge readiness={readiness} />}

          {/* Weekly Progress Ring */}
          <section className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-[#111827]">
            <div className="w-full text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                <CalendarCheck className="h-3.5 w-3.5" />
                Weekly Action Plan
              </span>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-[#94A3B8]">
                {state.weeklyPlan?.weekLabel ?? "Ready to generate"}
              </p>
            </div>

            <div className="my-3">
              <ProgressRing
                percentage={weeklyPct}
                label="Weekly"
                sublabel={`${weeklyDoneCount}/${weeklyTasks.length} tasks`}
              />
            </div>

            <div className="w-full space-y-2">
              <div className="flex justify-between text-xs text-slate-600 dark:text-[#94A3B8]">
                <span>Planned Effort</span>
                <span className="font-bold text-slate-900 dark:text-[#F8FAFC]">
                  {state.weeklyPlan?.totalPlannedMinutes ?? 0} /{" "}
                  {state.profile.weeklyHours * 60} mins
                </span>
              </div>
              <Link
                href="/weekly-plan"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-bold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-[#1E293B]"
              >
                Open AI Career Agent
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          {/* AI Agent Insight & Future Simulator Shortcut */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-2.5 py-1 text-[11px] font-bold text-teal-700 dark:text-[#14B8A6]">
                <Bot className="h-3.5 w-3.5" />
                AI Career Agent Insight
              </span>
              <p className="mt-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {state.weeklyPlan?.coachingNote ??
                  "Your AI Career Agent observes your completed milestones, skill gaps, and available hours to keep your weekly workload realistic."}
              </p>
            </div>

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Link
                href="/simulator"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold hover:border-[#14B8A6] dark:border-slate-700 dark:bg-[#1E293B]/60"
              >
                <span className="flex items-center gap-1.5">
                  <GitBranch className="h-3.5 w-3.5 text-[#14B8A6]" />
                  Explore Possible Futures
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/discover"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold hover:border-[#8B5CF6] dark:border-slate-700 dark:bg-[#1E293B]/60"
              >
                <span className="flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Career DNA & Comparison
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </div>

        {/* Second Row: Upcoming Milestones, Top Skill Gaps, Practical Project */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Upcoming Milestones */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <Map className="h-4 w-4 text-[#8B5CF6]" />
                Upcoming Milestones
              </h2>
              <Link
                href="/roadmap"
                className="text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                View All
              </Link>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-[#94A3B8]">
              {state.tickedMilestones.length} of {allMilestones.length} completed
            </p>
            <div className="mt-3 space-y-2.5">
              {upcomingMilestones.length === 0 ? (
                <p className="text-xs text-[#22C55E]">
                  All current roadmap milestones completed!
                </p>
              ) : (
                upcomingMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60"
                  >
                    <p className="text-xs font-bold">{m.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
                      {m.timeframe} · {m.estimatedEffort}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Skill Development Snapshot */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-bold">
                <Wrench className="h-4 w-4 text-[#14B8A6]" />
                Skill Priorities
              </h2>
              <Link
                href="/roadmap"
                className="text-xs font-semibold text-[#14B8A6] hover:underline"
              >
                Update Levels
              </Link>
            </div>
            <div className="mt-3 space-y-3">
              {skillGaps.slice(0, 4).map((g) => (
                <div key={g.skillName}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="truncate font-semibold pr-2">
                      {g.skillName}
                    </span>
                    <span className="shrink-0 text-slate-500 dark:text-[#94A3B8]">
                      {g.currentLevel}/{g.targetLevel}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1E293B]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6]"
                      style={{
                        width: `${Math.min(100, (g.currentLevel / g.targetLevel) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recommended Practical Project */}
          <section className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-bold">
                  <Lightbulb className="h-4 w-4 text-[#F59E0B]" />
                  Practical Project
                </h2>
                <span className="text-xs font-bold text-[#14B8A6]">
                  {projectDone}/{projectChecklist.length} steps
                </span>
              </div>
              <p className="mt-2 text-sm font-extrabold">
                {state.roadmap?.projectIdea.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {state.roadmap?.projectIdea.realWorldProblem}
              </p>
            </div>
            <Link
              href="/roadmap"
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/10 py-2 text-xs font-bold text-teal-700 hover:bg-teal-500/20 dark:text-[#14B8A6]"
            >
              Open Project Checklist
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>

        {/* Recent Progress Activity */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Activity className="h-4 w-4 text-[#8B5CF6]" />
            Recent Progress Log
          </h2>
          {state.recentProgress.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500 dark:text-[#94A3B8]">
              Complete a task, milestone, or skill check-in to record real
              progress here.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
              {state.recentProgress.slice(0, 6).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2 text-xs"
                >
                  <span>{entry.summary}</span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
