"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Columns, Compass, Info, RefreshCw } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CareerComparisonTable } from "@/components/CareerComparisonTable";
import { CareerDnaChart } from "@/components/CareerDnaChart";
import { CareerMatchCard } from "@/components/CareerMatchCard";
import { EmptyStateCard } from "@/components/EmptyStateCard";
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
    !mounted || refreshing || (Boolean(profile) && careers.length !== 3);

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
                aria-hidden="true"
              />
              Refresh Matches
            </button>
          </div>
        )
      }
    >
      {!profile && !loading ? (
        <EmptyStateCard
          icon={Compass}
          title="Complete your Student Profile first"
          description="Answer 4 quick steps or try Ravi's demo profile to unlock your Career DNA visualization and 3 explainable career paths."
          primaryHref="/onboarding"
          primaryLabel="Start Profile Setup"
          secondaryAction={{
            label: "Try Demo Student (Ravi)",
            onClick: handleLoadDemo,
          }}
        />
      ) : (
        <div className="space-y-6">
          {dna && <CareerDnaChart dna={dna} />}

          {fallbackReason && !loading && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Showing profile-matched fallback results ({fallbackReason}).
                Your profile and inputs were still used—never replaced with
                another student&apos;s data.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold">
                3 Recommended Career Directions for {profile?.name}
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#94A3B8]">
                Based on {profile?.favouriteSubjects} · {profile?.weeklyHours}{" "}
                hrs/week ·{" "}
                <Link
                  href="/onboarding"
                  className="font-semibold text-violet-700 hover:underline dark:text-[#2DD4BF]"
                >
                  Edit Profile
                </Link>
              </p>
            </div>

            {careers.length === 3 && !loading && (
              <button
                type="button"
                aria-expanded={showCompare}
                onClick={() => setShowCompare((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-500/40 bg-teal-500/10 px-3.5 py-2 text-xs font-bold text-teal-800 transition hover:bg-teal-500/20 dark:text-[#2DD4BF]"
              >
                <Columns className="h-3.5 w-3.5" aria-hidden="true" />
                {showCompare
                  ? "Hide Comparison Matrix"
                  : "Compare All 3 Side-by-Side"}
              </button>
            )}
          </div>

          {loading ? (
            <LoadingSkeleton
              title={`Analyzing ${profile?.name}'s Career DNA and Indian educational pathways...`}
              subtitle="Evaluating streams, degree tracks, skills, and challenges."
              cards={3}
            />
          ) : (
            <>
              {showCompare && <CareerComparisonTable careers={careers} />}

              <div className="grid gap-5 lg:grid-cols-3">
                {careers.map((career, index) => (
                  <CareerMatchCard
                    key={career.id}
                    career={career}
                    index={index}
                    studentName={profile?.name}
                    isSelected={selectedId === career.id}
                    showMethodology={openMethodologyId === career.id}
                    onToggleMethodology={() =>
                      setOpenMethodologyId(
                        openMethodologyId === career.id ? null : career.id
                      )
                    }
                    onSelect={() => handleSelectCareer(career)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
