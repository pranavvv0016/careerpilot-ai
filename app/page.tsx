"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Compass,
  GitBranch,
  Map,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Wrench,
} from "lucide-react";
import { DEMO_RAVI_PROFILE } from "@/lib/sample-data";
import { saveProfileAndResetFlow } from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { useTheme } from "@/components/ThemeProvider";

export default function LandingPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { state } = useCareerState();
  const savedName = state.profile?.name ?? null;
  const hasSelectedCareer = Boolean(state.selectedCareer);

  const handleStartFresh = () => {
    router.push("/onboarding");
  };

  const handleDemoStudent = () => {
    saveProfileAndResetFlow(DEMO_RAVI_PROFILE);
    router.push("/discover");
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFC] text-slate-900 dark:bg-[#090E1A] dark:text-[#F8FAFC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Subtle top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-72 w-[42rem] rounded-full bg-gradient-to-tr from-[#8B5CF6]/20 via-[#14B8A6]/15 to-transparent" />
      </div>

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm"
          >
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight">
              CareerPilot AI
            </span>
            <span className="block text-[11px] font-medium text-slate-600 dark:text-[#94A3B8]">
              Your Future, Engineered.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {savedName && (
            <Link
              href={hasSelectedCareer ? "/dashboard" : "/discover"}
              className="hidden rounded-xl border border-violet-500/30 bg-violet-500/10 px-3.5 py-2 text-xs font-semibold text-violet-800 transition hover:bg-violet-500/20 dark:text-violet-300 sm:inline-flex"
            >
              Open {savedName}&apos;s Workspace →
            </Link>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 mx-auto max-w-6xl px-4 pt-8 pb-16 outline-none sm:px-6 sm:pt-14"
      >
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1.5 text-xs font-semibold text-teal-800 dark:text-[#2DD4BF]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Adaptive AI Career Operating System · Built for Indian Students
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
            From Career Confusion to{" "}
            <span className="bg-gradient-to-r from-[#7C3AED] to-[#0D9488] bg-clip-text text-transparent dark:from-[#8B5CF6] dark:to-[#2DD4BF]">
              Career Clarity.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#94A3B8] sm:text-lg">
            Discover your potential. Choose your direction. Build your future.
            Evolve with every step. CareerPilot AI connects Career DNA, adaptive
            roadmaps, skill gaps, and a personal AI career agent that adjusts
            when life changes.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleStartFresh}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-violet-500/20 transition hover:bg-violet-700"
            >
              Start Your Journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleDemoStudent}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 transition hover:border-teal-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              <Sparkles
                className="h-4 w-4 text-teal-700 dark:text-[#2DD4BF]"
                aria-hidden="true"
              />
              Try Demo Student (Ravi)
            </button>
          </div>

          <p className="mt-3 text-xs text-slate-600 dark:text-[#94A3B8]">
            One-click demo loads{" "}
            <span className="font-semibold text-slate-800 dark:text-[#F8FAFC]">
              Ravi (16, Hyderabad, Class 10 completed, 7 hrs/week, low-cost tools)
            </span>{" "}
            — works live with Gemini AI or resilient local planning.
          </p>

          {savedName && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-medium dark:border-slate-800 dark:bg-[#111827]">
              <span>Saved session found for {savedName}.</span>
              <Link
                href={hasSelectedCareer ? "/dashboard" : "/discover"}
                className="font-bold text-violet-700 hover:underline dark:text-[#2DD4BF]"
              >
                Resume Journey →
              </Link>
            </div>
          )}
        </div>

        {/* Connected Career OS Blocks */}
        <section
          aria-label="Core CareerPilot AI Building Blocks"
          className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[
            {
              tag: "Block 1 · Discover",
              title: "Career DNA & Matching",
              desc: "Map your subjects, strengths, and budget into transparent fit scores and side-by-side Indian stream comparisons.",
              icon: Compass,
            },
            {
              tag: "Block 2 · Roadmap",
              title: "Adaptive Career Roadmap",
              desc: "Step-by-step Class 11–12, college, and alternative pathways with prerequisites, completion criteria, and Future Simulator.",
              icon: Map,
            },
            {
              tag: "Block 3 · Upskill",
              title: "Skill Gaps & Projects",
              desc: "Track self-assessed proficiency against career targets with verified free resources and a beginner project checklist.",
              icon: Wrench,
            },
            {
              tag: "Block 8 · AI Agent",
              title: "Personal Career Agent",
              desc: "Observe-Analyze-Plan-Adapt weekly coaching that preserves completed milestones and replans around exams.",
              icon: Bot,
            },
          ].map((block) => {
            const Icon = block.icon;
            return (
              <div
                key={block.tag}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-violet-500/50 dark:border-slate-800 dark:bg-[#111827]"
              >
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-700 dark:text-[#8B5CF6]"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="text-[11px] font-bold text-teal-800 dark:text-[#2DD4BF]">
                    {block.tag}
                  </span>
                </div>
                <h2 className="mt-3 text-sm font-bold">{block.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                  {block.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Future Simulator + Privacy footer strip */}
        <section
          aria-label="Simulation and Student Privacy"
          className="mt-8 grid gap-4 lg:grid-cols-2"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <GitBranch
              className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold">
                Explore Your Possible Futures
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                Preview what happens if school exams reduce your study hours
                from 7 to 3 hours/week, or if you compare Diploma, B.Tech, or
                zero-cost pathways—without losing completed milestones.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-violet-700 dark:text-[#8B5CF6]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-bold">
                Student-Safe Privacy & Responsible AI
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]">
                No login required, no addresses or phone numbers collected, and
                your progress stays in your current browser. Recommendations guide
                learning—always discuss major stream or college choices with
                parents, teachers, or qualified counselors.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
