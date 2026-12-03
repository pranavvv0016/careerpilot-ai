"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  Compass,
  GitBranch,
  LayoutDashboard,
  Map,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import { DEMO_RAVI_PROFILE } from "@/lib/sample-data";
import { resetAllJourney, saveProfileAndResetFlow } from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { ModalDialog } from "./ModalDialog";
import { useTheme } from "./ThemeProvider";
import { useToast } from "./ToastProvider";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/onboarding", label: "Student DNA", icon: UserCheck },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/roadmap", label: "Roadmap & Skills", icon: Map },
  { href: "/weekly-plan", label: "AI Career Agent", icon: Bot },
  { href: "/simulator", label: "Future Simulator", icon: GitBranch },
];

export function AppShell({
  children,
  title,
  subtitle,
  actions,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const { state } = useCareerState();
  const profile = state.profile;
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleLoadRavi = () => {
    saveProfileAndResetFlow(DEMO_RAVI_PROFILE);
    showToast(
      "Loaded demo student Ravi (Class 10, Hyderabad, 7 hrs/week).",
      "info"
    );
    router.push("/discover");
  };

  const handleResetConfirm = () => {
    resetAllJourney();
    setConfirmResetOpen(false);
    showToast("All browser journey progress has been reset.", "info");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#090E1A] dark:text-[#F8FAFC]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside
          aria-label="Workspace sidebar"
          className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-200 bg-white px-4 py-5 dark:border-slate-800 dark:bg-[#111827] lg:flex"
        >
          <div>
            <Link href="/" className="flex items-center gap-2.5 px-2">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-sm font-bold tracking-tight">
                  CareerPilot AI
                </span>
                <span className="block text-[11px] font-medium text-slate-600 dark:text-[#94A3B8]">
                  Your Future, Engineered.
                </span>
              </div>
            </Link>

            <nav aria-label="Primary Sidebar" className="mt-7 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-violet-50 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-[#94A3B8] dark:hover:bg-[#1E293B] dark:hover:text-[#F8FAFC]"
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`h-4 w-4 ${
                        active
                          ? "text-violet-700 dark:text-[#8B5CF6]"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            {profile ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#1E293B]/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{profile.name}</span>
                  <span className="rounded-full bg-teal-500/15 px-2 py-0.5 text-[10px] font-semibold text-teal-800 dark:text-[#2DD4BF]">
                    {profile.weeklyHours}h/wk
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-[#94A3B8]">
                  {profile.grade} · {profile.city}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleLoadRavi}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-800 transition hover:bg-violet-500/20 dark:text-violet-300"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Try Demo Student (Ravi)
              </button>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-[#94A3B8]">
              <ShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-teal-700 dark:text-[#14B8A6]"
                aria-hidden="true"
              />
              <span>Progress saved in this browser only.</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark"
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:bg-slate-700"
              >
                {theme === "dark" ? (
                  <>
                    <Sun
                      className="h-3.5 w-3.5 text-[#F59E0B]"
                      aria-hidden="true"
                    />
                    Light
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    Dark
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-400/50 hover:text-red-600 dark:border-slate-700 dark:text-[#94A3B8] dark:hover:text-red-400"
                aria-label="Reset all journey progress"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
          {/* Compact Top Bar */}
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-[#090E1A]/95 sm:px-6 lg:hidden">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <Link
                href="/"
                className="flex items-center gap-2"
                aria-label="CareerPilot AI Home"
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white"
                >
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="text-sm font-bold">CareerPilot AI</span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={
                    theme === "dark"
                      ? "Switch to light mode"
                      : "Switch to dark mode"
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-[#F8FAFC]"
                >
                  {theme === "dark" ? (
                    <Sun
                      className="h-4 w-4 text-[#F59E0B]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Moon className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(true)}
                  aria-label="Reset journey"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-[#111827] dark:text-[#94A3B8]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 outline-none sm:px-6"
          >
            {(title || actions) && (
              <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {title && (
                    <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                      {title}
                    </h1>
                  )}
                  {subtitle && (
                    <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                      {subtitle}
                    </p>
                  )}
                </div>
                {actions && (
                  <div className="flex flex-wrap items-center gap-2">
                    {actions}
                  </div>
                )}
              </div>
            )}
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur-md dark:border-slate-800 dark:bg-[#111827]/95 lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] font-semibold transition ${
                active
                  ? "text-violet-700 dark:text-violet-300"
                  : "text-slate-600 dark:text-[#94A3B8]"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[58px] truncate">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Accessible Reset Confirmation Dialog */}
      <ModalDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Reset your CareerPilot AI journey?"
        titleId="reset-dialog-title"
        descriptionId="reset-dialog-desc"
      >
        <p
          id="reset-dialog-desc"
          className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#94A3B8]"
        >
          This clears your profile, discovered careers, milestones, skill
          assessments, project progress, and weekly plans stored in this
          browser. This action cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(false)}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleResetConfirm}
            className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Yes, Reset Journey
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
