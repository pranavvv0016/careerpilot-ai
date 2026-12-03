"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  CheckCircle2,
  Flag,
  Map,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyStateCard } from "@/components/EmptyStateCard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ProjectChecklistCard } from "@/components/ProjectChecklistCard";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { SkillGapPanel } from "@/components/SkillGapPanel";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/components/ToastProvider";
import {
  analyzeSkillGaps,
  buildInitialSkillAssessments,
} from "@/lib/career-dna";
import {
  buildDeterministicRoadmap,
  isRaviDemoProfile,
} from "@/lib/planning-engine";
import {
  getStateEpoch,
  saveRoadmap,
  toggleMilestone,
  toggleProjectChecklistItem,
  updateSkillLevel,
} from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import {
  CareerPath,
  CareerRoadmap,
  DataSourceKind,
  StudentProfile,
} from "@/lib/types";

export default function RoadmapPage() {
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();

  const [adaptReason, setAdaptReason] = useState("");
  const [adapting, setAdapting] = useState(false);
  const [proposedRoadmap, setProposedRoadmap] = useState<{
    roadmap: CareerRoadmap;
    source: DataSourceKind;
    reason: string;
  } | null>(null);

  const reqCounter = useRef(0);
  const autoFetchedKey = useRef<string | null>(null);

  const profile = state.profile;
  const career = state.selectedCareer;
  const roadmap =
    state.roadmap && career && state.roadmap.careerTitle === career.title
      ? state.roadmap
      : null;
  const source: DataSourceKind | null =
    state.roadmapSource === "gemini" ? "saved-ai" : state.roadmapSource;
  const ticked = state.tickedMilestones;
  const skills = useMemo(
    () =>
      state.skillAssessments.length > 0
        ? state.skillAssessments
        : buildInitialSkillAssessments(profile, roadmap),
    [state.skillAssessments, profile, roadmap]
  );
  const projectChecklist = state.completedProjectChecklist;

  const fetchRoadmap = useCallback(
    async (
      studentProfile: StudentProfile,
      chosen: CareerPath,
      tickedIds: string[],
      adaptationReason?: string,
      previewOnly = false
    ) => {
      if (previewOnly) {
        setAdapting(true);
      }
      const epoch = getStateEpoch();
      const callId = ++reqCounter.current;

      try {
        const res = await fetch("/api/roadmap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: studentProfile,
            career: chosen,
            tickedMilestones: tickedIds,
            adaptationReason,
          }),
        });
        if (!res.ok) throw new Error("Roadmap API failed");
        const data = (await res.json()) as {
          roadmap?: CareerRoadmap;
          source?: DataSourceKind;
        };
        if (callId !== reqCounter.current || epoch !== getStateEpoch()) return;

        const resolved =
          data.roadmap ?? buildDeterministicRoadmap(studentProfile, chosen);
        const resolvedSource: DataSourceKind =
          data.source ??
          (isRaviDemoProfile(studentProfile) ? "demo-ravi" : "local-fallback");

        if (previewOnly) {
          setProposedRoadmap({
            roadmap: resolved,
            source: resolvedSource,
            reason: adaptationReason || "Profile-aligned roadmap refinement",
          });
        } else {
          saveRoadmap(resolved, resolvedSource, true);
        }
      } catch {
        const fallback = buildDeterministicRoadmap(studentProfile, chosen);
        const fallbackSource: DataSourceKind = isRaviDemoProfile(studentProfile)
          ? "demo-ravi"
          : "local-fallback";
        if (previewOnly) {
          setProposedRoadmap({
            roadmap: fallback,
            source: fallbackSource,
            reason: adaptationReason || "Local deterministic refinement",
          });
        } else {
          saveRoadmap(fallback, fallbackSource, true);
        }
      } finally {
        if (callId === reqCounter.current) {
          setAdapting(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!mounted || !profile || !career || roadmap) return;
    const key = `${profile.name}:${career.id}`;
    if (autoFetchedKey.current === key) return;
    autoFetchedKey.current = key;
    void fetchRoadmap(profile, career, ticked);
  }, [mounted, profile, career, roadmap, ticked, fetchRoadmap]);

  const loading = !mounted || (Boolean(profile && career) && !roadmap);

  const handlePreviewAdapt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !career) return;
    void fetchRoadmap(
      profile,
      career,
      ticked,
      adaptReason.trim() || "Align with free tools & current progress",
      true
    );
  };

  const handleApproveRoadmapAdapt = () => {
    if (!proposedRoadmap) return;
    saveRoadmap(proposedRoadmap.roadmap, proposedRoadmap.source, true);
    setProposedRoadmap(null);
    setAdaptReason("");
    showToast(
      "Updated roadmap applied while preserving all completed milestones!",
      "success"
    );
  };

  const allMilestones = useMemo(
    () =>
      roadmap
        ? [...roadmap.shortTermMilestones, ...roadmap.longTermMilestones]
        : [],
    [roadmap]
  );

  const completedCount = useMemo(
    () => allMilestones.filter((m) => ticked.includes(m.id)).length,
    [allMilestones, ticked]
  );

  const skillGaps = useMemo(
    () => analyzeSkillGaps(skills, roadmap),
    [skills, roadmap]
  );

  return (
    <AppShell
      title="Adaptive Roadmap, Skill Gaps & Project"
      subtitle="Track milestones, assess skills, and build your practical starter project"
      actions={
        roadmap && (
          <div className="flex items-center gap-2">
            <SourceBadge source={source} />
            <Link
              href="/weekly-plan"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              AI Weekly Plan
            </Link>
          </div>
        )
      }
    >
      {!career && !loading ? (
        <EmptyStateCard
          icon={Map}
          title="Choose a career path first"
          description="Select one of your 3 matched careers on Discover to generate your adaptive timeline, skill gaps, and starter project."
          primaryHref="/discover"
          primaryLabel="Go to Discover"
        />
      ) : loading || !roadmap ? (
        <LoadingSkeleton
          title={`Constructing your adaptive roadmap for ${career?.title ?? "your career"}...`}
          subtitle="Mapping prerequisites, completion criteria, skill targets, and free project tools."
          cards={3}
        />
      ) : (
        <div className="space-y-7">
          {/* Header summary */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#111827]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-extrabold sm:text-2xl">
                  {roadmap.careerTitle}
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {roadmap.summary}
                </p>
              </div>
              <div className="shrink-0 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-left sm:text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-violet-800 dark:text-violet-300">
                  Milestones Completed
                </p>
                <p className="text-2xl font-extrabold">
                  {completedCount}{" "}
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    / {allMilestones.length}
                  </span>
                </p>
              </div>
            </div>

            {/* Roadmap Adaptation Bar */}
            <form
              onSubmit={handlePreviewAdapt}
              className="mt-5 flex flex-col gap-2 border-t border-slate-200 pt-4 dark:border-slate-800 sm:flex-row"
            >
              <label htmlFor="roadmap-adapt-reason" className="sr-only">
                Roadmap adaptation goal
              </label>
              <input
                id="roadmap-adapt-reason"
                type="text"
                maxLength={200}
                value={adaptReason}
                onChange={(e) => setAdaptReason(e.target.value)}
                placeholder="Want to adapt roadmap? e.g., Focus on zero-cost tools or Polytechnic pathway..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-[#090E1A]"
              />
              <button
                type="submit"
                disabled={adapting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-500/20 disabled:opacity-50 dark:text-[#2DD4BF]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${adapting ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                Preview Roadmap Adaptation
              </button>
            </form>
          </section>

          {/* Proposed Roadmap Adaptation Confirmation */}
          {proposedRoadmap && (
            <section
              aria-label="Proposed roadmap adaptation review"
              className="rounded-2xl border-2 border-[#14B8A6] bg-white p-5 dark:bg-[#111827]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3 py-1 text-[11px] font-bold text-white dark:bg-[#14B8A6] dark:text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Proposed Roadmap Adaptation · Review Before Applying
                </span>
                <SourceBadge source={proposedRoadmap.source} />
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
                Adaptation reason:{" "}
                <span className="font-semibold">{proposedRoadmap.reason}</span>
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-900 dark:text-[#22C55E]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  All {completedCount} completed milestone(s) will be preserved
                  when applying this update.
                </span>
              </div>
              <p className="mt-3 text-xs font-semibold">
                Proposed summary: {proposedRoadmap.roadmap.summary}
              </p>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProposedRoadmap(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApproveRoadmapAdapt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-bold text-white dark:bg-[#14B8A6] dark:text-slate-950"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Approve & Apply Update
                </button>
              </div>
            </section>
          )}

          {/* Visual Timelines */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Flag
                  className="h-4 w-4 text-violet-700 dark:text-[#8B5CF6]"
                  aria-hidden="true"
                />
                <h2 className="text-base font-extrabold">
                  Immediate & Short-Term Timeline
                </h2>
              </div>
              <RoadmapTimeline
                items={roadmap.shortTermMilestones}
                allMilestones={allMilestones}
                tickedIds={ticked}
                accent="violet"
                onToggle={toggleMilestone}
              />
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <Rocket
                  className="h-4 w-4 text-teal-700 dark:text-[#2DD4BF]"
                  aria-hidden="true"
                />
                <h2 className="text-base font-extrabold">
                  Higher Education & Long-Term Timeline
                </h2>
              </div>
              <RoadmapTimeline
                items={roadmap.longTermMilestones}
                allMilestones={allMilestones}
                tickedIds={ticked}
                accent="teal"
                onToggle={toggleMilestone}
              />
            </section>
          </div>

          <SkillGapPanel gaps={skillGaps} onUpdateLevel={updateSkillLevel} />

          <ProjectChecklistCard
            project={roadmap.projectIdea}
            completedChecklistIds={projectChecklist}
            onToggleChecklist={toggleProjectChecklistItem}
          />

          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-[#F59E0B]">
                <Award className="h-4 w-4" aria-hidden="true" />
                Recommended Free / Accessible Courses
              </h2>
              <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                {roadmap.certifications.map((cert) => (
                  <li key={cert}>• {cert}</li>
                ))}
              </ul>
            </div>

            <Link
              href="/weekly-plan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-xs font-bold text-white hover:bg-violet-700"
            >
              Open Personal AI Career Agent
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </div>
      )}
    </AppShell>
  );
}
