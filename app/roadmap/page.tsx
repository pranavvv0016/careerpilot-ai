"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  Check,
  CheckCircle2,
  Compass,
  Flag,
  Map,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ProjectChecklistCard } from "@/components/ProjectChecklistCard";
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
  RoadmapMilestone,
  StudentProfile,
} from "@/lib/types";

const PHASE_LABELS: Record<RoadmapMilestone["phase"], string> = {
  immediate: "Immediate Step",
  "short-term": "Short-Term Academic",
  skills: "Foundational Skill",
  project: "Practical Project",
  "higher-ed": "Higher Education",
  "long-term": "Career Preparation",
};

export default function RoadmapPage() {
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();

  // Roadmap adaptation preview state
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

  const handleToggleMilestone = (id: string) => {
    toggleMilestone(id);
  };

  const handleSkillLevelChange = (skillName: string, level: number) => {
    updateSkillLevel(skillName, level);
  };

  const handleToggleProject = (itemId: string) => {
    toggleProjectChecklistItem(itemId);
  };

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

  const renderTimeline = (items: RoadmapMilestone[], accent: "violet" | "teal") => (
    <div className="relative space-y-4 pl-6 before:absolute before:top-2 before:bottom-2 before:left-2.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
      {items.map((m) => {
        const isDone = ticked.includes(m.id);
        return (
          <div key={m.id} className="relative">
            <span
              className={`absolute -left-6 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                isDone
                  ? "border-[#22C55E] bg-[#22C55E] text-slate-950"
                  : accent === "violet"
                    ? "border-[#8B5CF6] bg-white dark:bg-[#090E1A]"
                    : "border-[#14B8A6] bg-white dark:bg-[#090E1A]"
              }`}
            >
              {isDone && <Check className="h-3 w-3 stroke-[3]" />}
            </span>

            <div
              className={`rounded-2xl border p-4 transition ${
                isDone
                  ? "border-emerald-500/40 bg-emerald-500/5"
                  : "border-slate-200 bg-white dark:border-slate-800 dark:bg-[#111827]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-[#1E293B] dark:text-[#94A3B8]">
                    {PHASE_LABELS[m.phase] ?? m.phase}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      accent === "violet"
                        ? "bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : "bg-teal-500/15 text-teal-700 dark:text-[#14B8A6]"
                    }`}
                  >
                    {m.timeframe} · {m.estimatedEffort}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleMilestone(m.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                    isDone
                      ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#1E293B] dark:text-[#F8FAFC]"
                      : "bg-[#8B5CF6] text-white hover:bg-violet-600"
                  }`}
                >
                  {isDone ? "Undo" : "Mark Done"}
                </button>
              </div>

              <h3
                className={`mt-2 text-sm font-bold ${
                  isDone ? "line-through opacity-80" : ""
                }`}
              >
                {m.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                {m.description}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                {m.relatedSkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-medium dark:border-slate-700 dark:bg-[#1E293B]"
                  >
                    {s}
                  </span>
                ))}
                {m.prerequisites.length > 0 && (
                  <span className="text-slate-500 dark:text-[#94A3B8]">
                    Prereq: {m.prerequisites.join(", ")}
                  </span>
                )}
              </div>

              <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-600 dark:border-slate-800 dark:text-[#94A3B8]">
                <span className="font-semibold text-slate-800 dark:text-[#F8FAFC]">
                  Completion criteria:{" "}
                </span>
                {m.completionCriteria}
              </p>
            </div>
          </div>
        );
      })}
    </div>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B5CF6] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-600"
            >
              <Bot className="h-3.5 w-3.5" />
              AI Weekly Plan
            </Link>
          </div>
        )
      }
    >
      {!career && !loading ? (
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <Map className="mx-auto mb-3 h-10 w-10 text-[#8B5CF6]" />
          <h2 className="text-xl font-extrabold">Choose a career path first</h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
            Select one of your 3 matched careers on Discover to generate your
            adaptive timeline, skill gaps, and starter project.
          </p>
          <Link
            href="/discover"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white"
          >
            <Compass className="h-4 w-4" />
            Go to Discover
          </Link>
        </section>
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
                <p className="text-[10px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  Milestones Completed
                </p>
                <p className="text-2xl font-extrabold">
                  {completedCount}{" "}
                  <span className="text-sm font-medium text-slate-400">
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
              <input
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
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/10 px-4 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-500/20 disabled:opacity-50 dark:text-[#14B8A6]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${adapting ? "animate-spin" : ""}`}
                />
                Preview Roadmap Adaptation
              </button>
            </form>
          </section>

          {/* Proposed Roadmap Adaptation Confirmation */}
          {proposedRoadmap && (
            <section className="rounded-2xl border-2 border-[#14B8A6] bg-white p-5 dark:bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#14B8A6] px-3 py-1 text-[11px] font-bold text-slate-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  Proposed Roadmap Adaptation · Review Before Applying
                </span>
                <SourceBadge source={proposedRoadmap.source} />
              </div>
              <p className="mt-2 text-xs text-slate-600 dark:text-[#94A3B8]">
                Adaptation reason: <span className="font-semibold">{proposedRoadmap.reason}</span>
              </p>
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-800 dark:text-[#22C55E]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#14B8A6] px-4 py-2 text-xs font-bold text-slate-950"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve & Apply Update
                </button>
              </div>
            </section>
          )}

          {/* Visual Timelines */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <div className="mb-3 flex items-center gap-2">
                <Flag className="h-4 w-4 text-[#8B5CF6]" />
                <h2 className="text-base font-extrabold">
                  Immediate & Short-Term Timeline
                </h2>
              </div>
              {renderTimeline(roadmap.shortTermMilestones, "violet")}
            </section>

            <section>
              <div className="mb-3 flex items-center gap-2">
                <Rocket className="h-4 w-4 text-[#14B8A6]" />
                <h2 className="text-base font-extrabold">
                  Higher Education & Long-Term Timeline
                </h2>
              </div>
              {renderTimeline(roadmap.longTermMilestones, "teal")}
            </section>
          </div>

          {/* Skill Gap Intelligence */}
          <SkillGapPanel
            gaps={skillGaps}
            onUpdateLevel={handleSkillLevelChange}
          />

          {/* Practical Project Learning */}
          <ProjectChecklistCard
            project={roadmap.projectIdea}
            completedChecklistIds={projectChecklist}
            onToggleChecklist={handleToggleProject}
          />

          {/* Certifications & Next Step */}
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827] sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-[#F59E0B]">
                <Award className="h-4 w-4" />
                Recommended Free / Accessible Courses
              </div>
              <ul className="mt-1.5 space-y-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                {roadmap.certifications.map((cert) => (
                  <li key={cert}>• {cert}</li>
                ))}
              </ul>
            </div>

            <Link
              href="/weekly-plan"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-3 text-xs font-bold text-white hover:bg-violet-600"
            >
              Open Personal AI Career Agent
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      )}
    </AppShell>
  );
}
