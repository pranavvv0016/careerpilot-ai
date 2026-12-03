"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Columns,
  Compass,
  GraduationCap,
  Info,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CareerDnaChart } from "@/components/CareerDnaChart";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { SourceBadge } from "@/components/SourceBadge";
import { useToast } from "@/components/ToastProvider";
import { computeCareerDNA } from "@/lib/career-dna";
import {
  buildDeterministicCareers,
  isRaviDemoProfile,
} from "@/lib/planning-engine";
import { DEMO_RAVI_PROFILE } from "@/lib/sample-data";
import {
  getStateEpoch,
  saveDiscoveredCareers,
  saveProfileAndResetFlow,
  selectCareerPath,
} from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { CareerPath, DataSourceKind, StudentProfile } from "@/lib/types";

export default function DiscoverPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { state, mounted } = useCareerState();
  const [refreshing, setRefreshing] = useState(false);
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const [showCompare, setShowCompare] = useState(false);
  const [openMethodologyId, setOpenMethodologyId] = useState<string | null>(
    null
  );
  const activeRequestRef = useRef(0);
  const autoRequestedRef = useRef<string | null>(null);

  const profile = state.profile;
  const careers = state.careers;
  const selectedId = state.selectedCareer?.id ?? null;
  const source: DataSourceKind | null =
    state.careersSource === "gemini" ? "saved-ai" : state.careersSource;

  const fetchCareers = useCallback(
    async (studentProfile: StudentProfile, isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
        setFallbackReason(null);
      }
      const requestEpoch = getStateEpoch();
      const callId = ++activeRequestRef.current;

      try {
        const res = await fetch("/api/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile: studentProfile }),
        });
        if (!res.ok) throw new Error("Discovery API failed");
        const data = (await res.json()) as {
          careers?: CareerPath[];
          source?: DataSourceKind;
          fallbackReason?: string;
        };
        if (
          callId !== activeRequestRef.current ||
          requestEpoch !== getStateEpoch()
        ) {
          return;
        }
        const resolved =
          Array.isArray(data.careers) && data.careers.length === 3
            ? data.careers
            : buildDeterministicCareers(studentProfile);
        const resolvedSource: DataSourceKind =
          data.source ??
          (isRaviDemoProfile(studentProfile) ? "demo-ravi" : "local-fallback");

        setFallbackReason(data.fallbackReason ?? null);
        saveDiscoveredCareers(resolved, resolvedSource);
      } catch {
        if (callId !== activeRequestRef.current) return;
        const fallback = buildDeterministicCareers(studentProfile);
        const fallbackSource: DataSourceKind = isRaviDemoProfile(studentProfile)
          ? "demo-ravi"
          : "local-fallback";
        setFallbackReason(
          "Offline or API unreachable — generated deterministic profile matches."
        );
        saveDiscoveredCareers(fallback, fallbackSource);
      } finally {
        if (callId === activeRequestRef.current) {
          setRefreshing(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (!mounted || !profile) return;
    if (careers.length === 3) return;
    const key = `${profile.name}:${profile.interests}:${profile.weeklyHours}`;
    if (autoRequestedRef.current === key) return;
    autoRequestedRef.current = key;
    void fetchCareers(profile, false);
  }, [mounted, profile, careers.length, fetchCareers]);

  const loading =
    !mounted ||
    refreshing ||
    (Boolean(profile) && careers.length !== 3);

  const dna = useMemo(
    () => (profile ? computeCareerDNA(profile) : null),
    [profile]
  );

  const handleSelectCareer = (career: CareerPath) => {
    selectCareerPath(career);
    showToast(
      `Selected "${career.title}". Generating your adaptive roadmap...`,
      "success"
    );
    router.push("/roadmap");
  };

  const handleLoadDemo = () => {
    autoRequestedRef.current = null;
    saveProfileAndResetFlow(DEMO_RAVI_PROFILE);
    void fetchCareers(DEMO_RAVI_PROFILE, true);
  };

  return (
    <AppShell
      title="Career DNA & Explainable Discovery"
      subtitle="Transparent career matches tailored to your subjects, strengths, and budget"
      actions={
        profile && (
          <div className="flex items-center gap-2">
            <SourceBadge source={source} />
            <button
              type="button"
              disabled={loading}
              onClick={() => void fetchCareers(profile, true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:bg-[#111827] dark:hover:bg-[#1E293B]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Matches
            </button>
          </div>
        )
      }
    >
      {!profile && !loading ? (
        <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#111827]">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-[#8B5CF6]">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-extrabold">
            Complete your Student Profile first
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
            Answer 4 quick steps or try Ravi&apos;s demo profile to unlock your
            Career DNA visualization and 3 explainable career paths.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white hover:bg-violet-600"
            >
              Start Profile Setup
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLoadDemo}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-xs font-bold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-[#1E293B]"
            >
              <Sparkles className="h-4 w-4 text-[#14B8A6]" />
              Try Demo Student (Ravi)
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Career DNA Visualization */}
          {dna && <CareerDnaChart dna={dna} />}

          {/* Fallback notice if applicable */}
          {fallbackReason && !loading && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Showing profile-matched fallback results ({fallbackReason}).
                Your profile and inputs were still used—never replaced with
                another student&apos;s data.
              </span>
            </div>
          )}

          {/* Action bar above career cards */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">
                3 Recommended Career Directions for {profile?.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                Based on {profile?.favouriteSubjects} · {profile?.weeklyHours}{" "}
                hrs/week ·{" "}
                <Link
                  href="/onboarding"
                  className="font-semibold text-[#8B5CF6] hover:underline dark:text-[#14B8A6]"
                >
                  Edit Profile
                </Link>
              </p>
            </div>

            {careers.length === 3 && !loading && (
              <button
                type="button"
                onClick={() => setShowCompare((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/10 px-3.5 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-500/20 dark:text-[#14B8A6]"
              >
                <Columns className="h-3.5 w-3.5" />
                {showCompare ? "Hide Comparison Matrix" : "Compare All 3 Side-by-Side"}
              </button>
            )}
          </div>

          {loading ? (
            <LoadingSkeleton
              title={`Analyzing ${profile?.name}'s Career DNA and Indian educational pathways...`}
              subtitle="Evaluating Class 11–12 streams, degree tracks, skills, and challenges."
              cards={3}
            />
          ) : (
            <>
              {/* Comparison Table */}
              {showCompare && (
                <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
                  <h3 className="mb-3 text-sm font-bold">
                    Explainable Side-by-Side Career Comparison
                  </h3>
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800">
                        <th className="py-2 pr-3 font-bold text-slate-500 dark:text-[#94A3B8]">
                          Dimension
                        </th>
                        {careers.map((c) => (
                          <th key={c.id} className="px-3 py-2 font-extrabold">
                            {c.title}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Documented Fit Score
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5 font-bold text-[#14B8A6]">
                            {c.fitScore}%
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Primary Stream & Degree
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5">
                            {c.recommendedStreamDegree}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Alternative Pathway
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5">
                            {c.alternativePathways[0]}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Foundational Skills
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5">
                            {c.keySkills.join(", ")}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Key Challenge
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5">
                            {c.potentialChallenges[0]}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td className="py-2.5 pr-3 font-semibold text-slate-500 dark:text-[#94A3B8]">
                          Immediate Next Action
                        </td>
                        {careers.map((c) => (
                          <td key={c.id} className="px-3 py-2.5">
                            {c.immediateNextAction}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </section>
              )}

              {/* 3 Career Cards */}
              <div className="grid gap-5 lg:grid-cols-3">
                {careers.map((career, index) => {
                  const isSelected = selectedId === career.id;
                  const showBreakdown = openMethodologyId === career.id;
                  return (
                    <article
                      key={career.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition dark:bg-[#111827] ${
                        isSelected
                          ? "border-[#8B5CF6] ring-2 ring-[#8B5CF6]/20"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:text-violet-300">
                            <Award className="h-3 w-3" />
                            Option #{index + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMethodologyId(showBreakdown ? null : career.id)
                            }
                            className="inline-flex items-center gap-1 rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 text-[11px] font-bold text-teal-700 dark:text-[#14B8A6]"
                            title="Click to see how this match score is calculated"
                          >
                            Fit {career.fitScore}%
                            <Info className="h-3 w-3" />
                          </button>
                        </div>

                        {showBreakdown && career.fitBreakdown && (
                          <div className="rounded-xl border border-teal-500/30 bg-teal-500/5 p-3 text-[11px] space-y-1">
                            <p className="font-bold text-[#14B8A6]">
                              Match Score Methodology
                            </p>
                            <p>Subjects (30%): {career.fitBreakdown.subjectAlignment}%</p>
                            <p>Interests (30%): {career.fitBreakdown.interestAlignment}%</p>
                            <p>Strengths (25%): {career.fitBreakdown.strengthAlignment}%</p>
                            <p>Feasibility (15%): {career.fitBreakdown.feasibilityAndBudget}%</p>
                            <p className="text-slate-500 dark:text-[#94A3B8]">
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
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />
                            )}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                            {career.description}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                            Why It Fits {profile?.name}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed">
                            {career.whyItFits}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {career.matchedSignals.map((sig) => (
                              <span
                                key={sig}
                                className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300"
                              >
                                {sig}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090E1A]/60">
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
                            <GraduationCap className="h-3.5 w-3.5 text-[#14B8A6]" />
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
                          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#94A3B8]">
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
                          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-[#F59E0B]">
                            <AlertCircle className="h-3 w-3" />
                            Potential Challenges & Next Action
                          </p>
                          <p className="mt-1 text-[11px] text-slate-600 dark:text-[#94A3B8]">
                            {career.potentialChallenges[0]}
                          </p>
                          <p className="mt-1.5 text-[11px] font-semibold">
                            Try this week: {career.immediateNextAction}
                          </p>
                        </div>

                        <p className="text-[10px] leading-relaxed text-slate-500 dark:text-[#94A3B8]">
                          {career.marketContextNote}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCareer(career)}
                        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                          isSelected
                            ? "bg-[#22C55E] text-slate-950 hover:brightness-105"
                            : "bg-[#8B5CF6] text-white hover:bg-violet-600"
                        }`}
                      >
                        {isSelected ? "Open Selected Roadmap" : "Select Career & Build Roadmap"}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
