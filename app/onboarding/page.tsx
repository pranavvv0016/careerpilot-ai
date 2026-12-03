"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CareerDnaChart } from "@/components/CareerDnaChart";
import { useToast } from "@/components/ToastProvider";
import { computeCareerDNA } from "@/lib/career-dna";
import { saveProfileAndResetFlow } from "@/lib/storage";
import { useCareerState } from "@/lib/use-career-state";
import { BudgetConstraint, StudentProfile } from "@/lib/types";

const EDUCATION_LEVELS = [
  "Class 10 Completed",
  "Class 11–12 Student",
  "Polytechnic / Diploma",
  "Undergraduate / College",
];

const INTEREST_CHIPS = [
  "Gadgets & robotics",
  "Computers, apps & AI",
  "Mathematics & logic puzzles",
  "Design & visual arts",
  "Biology, medicine & health",
  "Finance, business & startups",
];

const SUBJECT_CHIPS = [
  "Mathematics",
  "Physics",
  "Computer Applications",
  "Chemistry & Biology",
  "Economics & Commerce",
  "English & Humanities",
];

const STRENGTH_CHIPS = [
  "Logical thinking",
  "Analytical problem-solving",
  "Creative & visual design",
  "Communication & teamwork",
  "Hands-on tinkering",
  "Consistent focus & research",
];

const WORK_STYLE_CHIPS = [
  "Hands-on building & experiments",
  "Solving puzzles independently",
  "Collaborating in small teams",
  "Helping & communicating with people",
];

const LEARNING_PREF_CHIPS = [
  "Short practical projects",
  "Visual diagrams & videos",
  "Step-by-step free courses",
  "Practice problems & quizzes",
];

export default function OnboardingPage() {
  const { state, mounted } = useCareerState();
  const profileKey = mounted ? state.profile?.name || "loaded" : "ssr";
  return <OnboardingForm key={profileKey} initialProfile={state.profile} />;
}

function OnboardingForm({
  initialProfile,
}: {
  initialProfile: StudentProfile | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [step, setStep] = useState(0);

  const [name, setName] = useState(
    initialProfile?.name && initialProfile.name !== "Student"
      ? initialProfile.name
      : ""
  );
  const [age, setAge] = useState<string>(
    initialProfile?.age ? String(initialProfile.age) : "16"
  );
  const [city, setCity] = useState(
    initialProfile?.city && initialProfile.city !== "India"
      ? initialProfile.city
      : ""
  );
  const [stateRegion, setStateRegion] = useState(initialProfile?.state || "");
  const [grade, setGrade] = useState(
    initialProfile?.grade || EDUCATION_LEVELS[0]
  );
  const [weeklyHours, setWeeklyHours] = useState<number>(
    initialProfile?.weeklyHours || 7
  );
  const [budgetConstraint, setBudgetConstraint] = useState<BudgetConstraint>(
    initialProfile?.budgetConstraint || "low-cost"
  );

  const [interests, setInterests] = useState(initialProfile?.interests || "");
  const [favouriteSubjects, setFavouriteSubjects] = useState(
    initialProfile?.favouriteSubjects || ""
  );
  const [strengths, setStrengths] = useState(initialProfile?.strengths || "");
  const [existingSkills, setExistingSkills] = useState(
    initialProfile?.existingSkills || ""
  );
  const [goals, setGoals] = useState(initialProfile?.goals || "");
  const [workStyle, setWorkStyle] = useState(initialProfile?.workStyle || "");
  const [learningPreferences, setLearningPreferences] = useState(
    initialProfile?.learningPreferences || ""
  );

  const appendChip = (
    value: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    chip: string
  ) => {
    const current = value.trim();
    if (!current) {
      setter(chip);
      return;
    }
    if (current.toLowerCase().includes(chip.toLowerCase())) return;
    setter(`${current}, ${chip}`);
  };

  const previewProfile: StudentProfile = useMemo(
    () => ({
      name: name.trim() || "Student",
      age: Number(age) >= 11 && Number(age) <= 30 ? Number(age) : 16,
      city: city.trim() || "India",
      state: stateRegion.trim() || undefined,
      grade,
      interests:
        interests.trim() || "Exploring technology and problem solving",
      favouriteSubjects: favouriteSubjects.trim() || "Mathematics",
      strengths: strengths.trim() || "Curious problem solver",
      existingSkills:
        existingSkills.trim() || "Basic school computer skills",
      goals: goals.trim() || "A meaningful and stable career",
      workStyle: workStyle.trim() || "Hands-on and collaborative",
      learningPreferences:
        learningPreferences.trim() || "Short practical projects and free courses",
      weeklyHours,
      budgetConstraint,
      isDemo: false,
    }),
    [
      name,
      age,
      city,
      stateRegion,
      grade,
      interests,
      favouriteSubjects,
      strengths,
      existingSkills,
      goals,
      workStyle,
      learningPreferences,
      weeklyHours,
      budgetConstraint,
    ]
  );

  const previewDna = useMemo(
    () => computeCareerDNA(previewProfile),
    [previewProfile]
  );

  const totalSteps = 4;
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const canAdvance = () => {
    if (step === 0) return true;
    if (step === 1)
      return Boolean(interests.trim() && favouriteSubjects.trim());
    if (step === 2) return Boolean(strengths.trim());
    if (step === 3) return Boolean(goals.trim() && workStyle.trim());
    return true;
  };

  const handleSubmit = () => {
    saveProfileAndResetFlow(previewProfile);
    showToast(
      `Profile saved for ${previewProfile.name}. Generating personalized careers!`,
      "success"
    );
    router.push("/discover");
  };

  return (
    <AppShell
      title="Student Profile & Career DNA"
      subtitle="Share your interests, constraints, and study hours to personalize CareerPilot AI"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Step Progress */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-[#94A3B8]">
            <span>
              Step {step + 1} of {totalSteps}
            </span>
            <span>{progressPct}% complete</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Onboarding progress: ${progressPct}%`}
            className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1E293B]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#14B8A6] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Minor-safe privacy note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-teal-500/30 bg-teal-500/10 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-200">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-teal-700 dark:text-[#2DD4BF]"
            aria-hidden="true"
          />
          <span>
            Privacy first: share only general subjects and interests. Do not
            enter exact home addresses, phone numbers, or school marksheets.
          </span>
        </div>

        {/* Step Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111827] sm:p-7">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  1. About Your Current Stage & Time
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  Helps CareerPilot AI pace your weekly plan and prioritize free
                  or affordable learning paths.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="onb-name"
                    className="mb-1 block text-xs font-semibold"
                  >
                    First Name (or Nickname)
                  </label>
                  <input
                    id="onb-name"
                    type="text"
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ananya or Aarav"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="onb-age"
                    className="mb-1 block text-xs font-semibold"
                  >
                    Age (optional)
                  </label>
                  <input
                    id="onb-age"
                    type="number"
                    min={11}
                    max={30}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="onb-city"
                    className="mb-1 block text-xs font-semibold"
                  >
                    City / Town
                  </label>
                  <input
                    id="onb-city"
                    type="text"
                    maxLength={60}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g., Pune, Warangal, Jaipur"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="onb-state"
                    className="mb-1 block text-xs font-semibold"
                  >
                    State (optional)
                  </label>
                  <input
                    id="onb-state"
                    type="text"
                    maxLength={60}
                    value={stateRegion}
                    onChange={(e) => setStateRegion(e.target.value)}
                    placeholder="e.g., Telangana, Maharashtra"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold">
                  Current Education Level
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {EDUCATION_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={grade === lvl}
                      onClick={() => setGrade(lvl)}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                        grade === lvl
                          ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]/50"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Weekly study hours */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090E1A]/60">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="onb-hours"
                    className="flex items-center gap-1.5 text-xs font-bold"
                  >
                    <Clock
                      className="h-4 w-4 text-teal-700 dark:text-[#2DD4BF]"
                      aria-hidden="true"
                    />
                    Available Career Learning Time per Week
                  </label>
                  <span className="rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {weeklyHours} hrs / week
                  </span>
                </div>
                <input
                  id="onb-hours"
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="mt-3 w-full accent-[#8B5CF6]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-slate-600 dark:text-[#94A3B8]">
                  <span>2 hrs (Exam week)</span>
                  <span>7 hrs (Balanced)</span>
                  <span>20 hrs (Break / Intensive)</span>
                </div>
              </div>

              {/* Budget constraint */}
              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold">
                  Learning Resource Budget Preference
                </legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {[
                    {
                      id: "free-only" as const,
                      label: "100% Free Tools Only",
                      hint: "NCERT, NPTEL, browser tools",
                    },
                    {
                      id: "low-cost" as const,
                      label: "Free-First / Low-Cost",
                      hint: "Free start, optional small kits",
                    },
                    {
                      id: "flexible" as const,
                      label: "Flexible Budget",
                      hint: "Open to structured paid courses",
                    },
                  ].map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-pressed={budgetConstraint === b.id}
                      onClick={() => setBudgetConstraint(b.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        budgetConstraint === b.id
                          ? "border-[#14B8A6] bg-teal-500/15"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]/50"
                      }`}
                    >
                      <p className="text-xs font-bold">{b.label}</p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#94A3B8]">
                        {b.hint}
                      </p>
                    </button>
                  ))}
                </div>
              </fieldset>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  2. Interests & Favourite Subjects
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  Tap suggestions or type your own words.
                </p>
              </div>

              <div>
                <label
                  htmlFor="onb-interests"
                  className="mb-2 block text-xs font-semibold"
                >
                  Topics or activities that excite you
                </label>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {INTEREST_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => appendChip(interests, setInterests, chip)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${
                        interests.toLowerCase().includes(chip.toLowerCase())
                          ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]"
                      }`}
                    >
                      {interests.toLowerCase().includes(chip.toLowerCase()) && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                      {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  id="onb-interests"
                  rows={2}
                  maxLength={350}
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g., Gadgets, coding apps, drawing, biology, startups..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-subjects"
                  className="mb-2 block text-xs font-semibold"
                >
                  Favourite school subjects
                </label>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {SUBJECT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        appendChip(
                          favouriteSubjects,
                          setFavouriteSubjects,
                          chip
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${
                        favouriteSubjects
                          .toLowerCase()
                          .includes(chip.toLowerCase())
                          ? "border-[#14B8A6] bg-teal-500/15 text-teal-800 dark:text-[#2DD4BF]"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]"
                      }`}
                    >
                      {favouriteSubjects
                        .toLowerCase()
                        .includes(chip.toLowerCase()) && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                      {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  id="onb-subjects"
                  rows={2}
                  maxLength={250}
                  value={favouriteSubjects}
                  onChange={(e) => setFavouriteSubjects(e.target.value)}
                  placeholder="e.g., Mathematics and Physics, or Biology and English..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  3. Strengths & Existing Skills
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  Helps identify what you already have vs what to build next.
                </p>
              </div>

              <div>
                <label
                  htmlFor="onb-strengths"
                  className="mb-2 block text-xs font-semibold"
                >
                  Natural strengths
                </label>
                <div className="mb-2.5 flex flex-wrap gap-2">
                  {STRENGTH_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => appendChip(strengths, setStrengths, chip)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium ${
                        strengths.toLowerCase().includes(chip.toLowerCase())
                          ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]"
                      }`}
                    >
                      {strengths.toLowerCase().includes(chip.toLowerCase()) && (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      )}
                      {chip}
                    </button>
                  ))}
                </div>
                <textarea
                  id="onb-strengths"
                  rows={2}
                  maxLength={250}
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  placeholder="e.g., Logical thinking, visual creativity, explaining ideas..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-skills"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Existing Skills (optional — even basic ones count!)
                </label>
                <input
                  id="onb-skills"
                  type="text"
                  maxLength={250}
                  value={existingSkills}
                  onChange={(e) => setExistingSkills(e.target.value)}
                  placeholder="e.g., Scratch, basic Python, sketching, Excel, public speaking..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-extrabold">
                  4. Career Aspirations & Learning Style
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-[#94A3B8]">
                  Final step—watch your Career DNA update live below!
                </p>
              </div>

              <div>
                <label
                  htmlFor="onb-goals"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  What matters most in your future career?
                </label>
                <textarea
                  id="onb-goals"
                  rows={2}
                  maxLength={350}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="e.g., Meaningful tech career with financial stability, or healthcare impact..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>

              <div>
                <label
                  htmlFor="onb-workstyle"
                  className="mb-2 block text-xs font-semibold"
                >
                  Preferred work style
                </label>
                <div className="mb-2 flex flex-wrap gap-2">
                  {WORK_STYLE_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => appendChip(workStyle, setWorkStyle, chip)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        workStyle.toLowerCase().includes(chip.toLowerCase())
                          ? "border-[#8B5CF6] bg-violet-500/15 text-violet-800 dark:text-violet-300"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
                <input
                  id="onb-workstyle"
                  type="text"
                  maxLength={250}
                  value={workStyle}
                  onChange={(e) => setWorkStyle(e.target.value)}
                  placeholder="e.g., Hands-on building in small teams"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-[#090E1A]"
                />
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold">
                  How do you learn best?
                </p>
                <div className="mb-2 flex flex-wrap gap-2">
                  {LEARNING_PREF_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        appendChip(
                          learningPreferences,
                          setLearningPreferences,
                          chip
                        )
                      }
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        learningPreferences
                          .toLowerCase()
                          .includes(chip.toLowerCase())
                          ? "border-[#14B8A6] bg-teal-500/15 text-teal-800 dark:text-[#2DD4BF]"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#1E293B]"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Nav Footer */}
          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                step === 0 ? router.push("/") : setStep((s) => s - 1)
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-[#F8FAFC] dark:hover:bg-[#1E293B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>

            {step < totalSteps - 1 ? (
              <button
                type="button"
                disabled={!canAdvance()}
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-violet-700 disabled:opacity-50"
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAdvance()}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-6 py-2.5 text-xs font-bold text-white transition hover:bg-teal-800 disabled:opacity-50 dark:bg-[#14B8A6] dark:text-slate-950"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Save Profile & Discover Careers
              </button>
            )}
          </div>
        </section>

        {/* Live Career DNA Preview on Final Step */}
        {step === 3 && <CareerDnaChart dna={previewDna} compact />}
      </div>
    </AppShell>
  );
}
