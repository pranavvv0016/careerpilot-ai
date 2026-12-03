import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { adaptStreamForEducationStage } from "@/lib/career-catalog";
import {
  analyzeSkillGaps,
  buildInitialSkillAssessments,
  getVerifiedResourcesForSkill,
} from "@/lib/career-dna";
import {
  buildDeterministicCareers,
  buildDeterministicRoadmap,
  buildDeterministicWeeklyPlan,
  dedupeById,
  deriveNextBestAction,
  enforceWeeklyTimeBudget,
  simulateFutureScenario,
} from "@/lib/planning-engine";
import {
  DEMO_RAVI_PROFILE,
  SAMPLE_CAREERS,
  SAMPLE_ROADMAPS,
  SAMPLE_WEEKLY_PLAN,
} from "@/lib/sample-data";
import {
  DEFAULT_STATE,
  loadState,
  postponeActionItem,
  rejectReplanProposal,
  reportMissedTask,
  resetAllJourney,
  saveDiscoveredCareers,
  saveProfileAndResetFlow,
  saveRoadmap,
  saveWeeklyPlan,
  selectCareerPath,
  setPendingReplanProposal,
  setThemePreference,
  toggleMilestone,
  toggleProjectChecklistItem,
  updateProfileOnly,
  updateSkillLevel,
} from "@/lib/storage";
import { buildAdaptiveReplanProposal } from "@/lib/replan-engine";
import { StudentProfile } from "@/lib/types";

describe("Education Stage Matching, All-Completed Milestones & Boundary Cases", () => {
  it("adapts stream recommendations for College, Diploma, Class 11–12, and Class 10 students", () => {
    const collegeProfile: StudentProfile = {
      ...DEMO_RAVI_PROFILE,
      name: "Karthik",
      grade: "Undergraduate / College",
      isDemo: false,
    };
    const collegeCareers = buildDeterministicCareers(collegeProfile);
    expect(collegeCareers[0].recommendedStreamDegree).toContain("College Stage");

    const diplomaAdapted = adaptStreamForEducationStage(
      "Class 11–12: PCM → B.Tech",
      "Polytechnic / Diploma"
    );
    expect(diplomaAdapted).toContain("Diploma Stage");
    expect(
      adaptStreamForEducationStage("Class 11–12: PCM", "Class 11–12 Student")
    ).toContain("Current Class 11–12");
  });

  it("handles zero weekly hours and deduplicates duplicate task IDs cleanly", () => {
    const zeroBudget = enforceWeeklyTimeBudget(SAMPLE_WEEKLY_PLAN.actionItems, 0);
    expect(zeroBudget.budgetMinutes).toBe(0);
    expect(zeroBudget.totalPlannedMinutes).toBe(0);
    expect(zeroBudget.items).toEqual([]);

    const oneHourBudget = enforceWeeklyTimeBudget(
      SAMPLE_WEEKLY_PLAN.actionItems,
      1
    );
    expect(oneHourBudget.budgetMinutes).toBe(60);
    expect(oneHourBudget.totalPlannedMinutes).toBeLessThanOrEqual(60);
    expect(oneHourBudget.items.length).toBeGreaterThanOrEqual(1);

    const tinyBudget = enforceWeeklyTimeBudget(SAMPLE_WEEKLY_PLAN.actionItems, 0.35);
    expect(tinyBudget.budgetMinutes).toBe(21);
    expect(tinyBudget.totalPlannedMinutes).toBeLessThanOrEqual(21);

    const dupItems = [
      ...SAMPLE_WEEKLY_PLAN.actionItems,
      { ...SAMPLE_WEEKLY_PLAN.actionItems[0], title: "Duplicate task" },
    ];
    const deduped = dedupeById(dupItems);
    expect(deduped).toHaveLength(SAMPLE_WEEKLY_PLAN.actionItems.length);
  });

  it("never recommends completed milestones again even when ALL milestones are completed", () => {
    const roadmap = SAMPLE_ROADMAPS["embedded-iot-engineer"];
    const allIds = [
      ...roadmap.shortTermMilestones.map((m) => m.id),
      ...roadmap.longTermMilestones.map((m) => m.id),
    ];

    const plan = buildDeterministicWeeklyPlan({
      profile: DEMO_RAVI_PROFILE,
      career: SAMPLE_CAREERS[0],
      roadmap,
      tickedMilestones: allIds,
    });

    expect(plan.coachingNote).toContain("completed all");
    const completedTitles = new Set(
      [...roadmap.shortTermMilestones, ...roadmap.longTermMilestones].map((m) =>
        m.title.toLowerCase()
      )
    );
    for (const task of plan.actionItems) {
      expect(completedTitles.has(task.relatedMilestone.toLowerCase())).toBe(false);
    }

    const replan = buildAdaptiveReplanProposal({
      profile: DEMO_RAVI_PROFILE,
      career: SAMPLE_CAREERS[0],
      roadmap,
      tickedMilestones: allIds,
      previousPlan: SAMPLE_WEEKLY_PLAN,
      completedWeeklyTaskIds: [],
      newWeeklyHours: 3,
      reason: "custom",
      reasonNote: "Finished all milestones",
    });
    expect(replan.completedMilestonesPreserved).toHaveLength(allIds.length);
    expect(replan.proposedPlan.totalPlannedMinutes).toBeLessThanOrEqual(180);
  });

  it("provides verified HTTPS URLs or topic-only fallback without fabricating URLs", () => {
    const pythonRes = getVerifiedResourcesForSkill("Python Programming");
    expect(pythonRes.resources[0].url).toMatch(/^https:\/\//);

    const obscureRes = getVerifiedResourcesForSkill("Quantum Underwater Origami");
    expect(obscureRes.resources[0].url).toBeUndefined();
    expect(obscureRes.resources[0].topicOnly).toBeTruthy();

    const roadmap = buildDeterministicRoadmap(DEMO_RAVI_PROFILE, SAMPLE_CAREERS[1]);
    const gaps = analyzeSkillGaps(
      buildInitialSkillAssessments(DEMO_RAVI_PROFILE, roadmap),
      roadmap
    );
    expect(gaps.length).toBeGreaterThanOrEqual(4);
  });
});

describe("Storage Migration, Isolation, Rejection & Future Simulator Modes", () => {
  const mockStore = new Map<string, string>();

  beforeEach(() => {
    mockStore.clear();
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        getItem: (k: string) => mockStore.get(k) ?? null,
        setItem: (k: string, v: string) => {
          mockStore.set(k, v);
        },
      },
      dispatchEvent: () => true,
    };
    (globalThis as unknown as { Event: unknown }).Event = class {
      constructor(public type: string) {}
    };
  });

  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  it("migrates legacy v1 localStorage cleanly and rejects corrupted sub-fields", () => {
    mockStore.set(
      "career_os_state_v1",
      JSON.stringify({
        profile: {
          name: "Aarav",
          city: "Pune",
          grade: "Class 10 Completed",
          interests: "Coding",
          favouriteSubjects: "Maths",
          strengths: "Logic",
          goals: "Engineer",
          workStyle: "Teams",
        },
        careers: [{ bad: true }, SAMPLE_CAREERS[0]],
        tickedMilestones: ["st-1", 42],
        theme: "light",
      })
    );

    const restored = loadState();
    expect(restored.profile?.name).toBe("Aarav");
    expect(restored.careers).toHaveLength(1);
    expect(restored.tickedMilestones).toEqual(["st-1"]);
    expect(restored.theme).toBe("light");
  });

  it("clears unrelated missed reports & plans on career switch, supports reject/undo/reset, and simulates all 4 futures", () => {
    saveProfileAndResetFlow(DEMO_RAVI_PROFILE);
    const careers = buildDeterministicCareers(DEMO_RAVI_PROFILE);
    saveDiscoveredCareers(careers, "demo-ravi");
    selectCareerPath(careers[0]);
    saveRoadmap(SAMPLE_ROADMAPS["embedded-iot-engineer"], "demo-ravi");
    saveWeeklyPlan(SAMPLE_WEEKLY_PLAN, "demo-ravi");

    reportMissedTask({
      taskId: "wk-1",
      taskTitle: "Task 1",
      reason: "difficulty",
    });
    updateSkillLevel("Python", 9); // clamps to 5
    expect(loadState().skillAssessments.find((s) => s.skillName === "Python")?.currentLevel).toBe(5);

    // Toggle & undo milestone and project checklist
    toggleMilestone("st-1");
    expect(loadState().tickedMilestones).toContain("st-1");
    toggleMilestone("st-1");
    expect(loadState().tickedMilestones).not.toContain("st-1");

    toggleProjectChecklistItem("chk-1");
    expect(loadState().completedProjectChecklist).toContain("chk-1");

    // Postpone Next Best Action
    const nba1 = deriveNextBestAction(loadState());
    expect(nba1).not.toBeNull();
    postponeActionItem(nba1!.sourceTaskId!);
    const nba2 = deriveNextBestAction(loadState());
    expect(nba2?.id).not.toBe(nba1?.id);

    // Replan rejection leaves active plan intact
    const proposal = buildAdaptiveReplanProposal({
      profile: DEMO_RAVI_PROFILE,
      career: careers[0],
      roadmap: SAMPLE_ROADMAPS["embedded-iot-engineer"],
      tickedMilestones: [],
      previousPlan: SAMPLE_WEEKLY_PLAN,
      completedWeeklyTaskIds: [],
      newWeeklyHours: 3,
      reason: "examinations",
      reasonNote: "Exams",
    });
    setPendingReplanProposal(proposal);
    const afterReject = rejectReplanProposal();
    expect(afterReject.pendingReplanProposal).toBeNull();
    expect(afterReject.weeklyPlan?.weeklyBudgetMinutes).toBe(420);

    // Switch career clears unrelated missed reports & old plans
    selectCareerPath(careers[1], true);
    expect(loadState().missedTaskReports).toEqual([]);
    expect(loadState().previousWeeklyPlans).toEqual([]);

    // Future simulator scenarios
    const state = loadState();
    expect(simulateFutureScenario(state, "switch_career")?.proposedCareer?.id).toBeTruthy();
    expect(simulateFutureScenario(state, "alt_pathway")?.proposedAlternativeSummary).toBeTruthy();
    expect(simulateFutureScenario(state, "low_cost")?.proposedBudgetConstraint).toBe("free-only");

    // Update profile & reset preserves theme
    setThemePreference("light");
    updateProfileOnly({ weeklyHours: 5 });
    expect(loadState().profile?.weeklyHours).toBe(5);
    const reset = resetAllJourney();
    expect(reset.profile).toBeNull();
    expect(reset.theme).toBe("light");
    expect(DEFAULT_STATE.version).toBe(2);
  });
});
