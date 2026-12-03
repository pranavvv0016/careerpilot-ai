import { buildInitialSkillAssessments } from "./career-dna";
import { dedupeById } from "./planning-engine";
import {
  CareerRoadmapSchema,
  StudentProfileSchema,
  WeeklyPlanGeminiSchema,
} from "./schemas";
import {
  CareerOSState,
  CareerPath,
  CareerRoadmap,
  DataSourceKind,
  MissedReason,
  ProgressLogEntry,
  ReplanProposal,
  SkillAssessment,
  StudentProfile,
  WeeklyPlan,
} from "./types";

export const STORAGE_KEY = "careerpilot_state_v2";
const LEGACY_STORAGE_KEY = "career_os_state_v1";
const STATE_VERSION = 2;

let stateEpoch = 0;

export function getStateEpoch(): number {
  return stateEpoch;
}

export const DEFAULT_STATE: CareerOSState = {
  version: STATE_VERSION,
  profile: null,
  careers: [],
  careersSource: null,
  selectedCareer: null,
  roadmap: null,
  roadmapSource: null,
  tickedMilestones: [],
  skillAssessments: [],
  completedProjectChecklist: [],
  weeklyPlan: null,
  weeklyPlanSource: null,
  tickedWeeklyItems: [],
  postponedActionIds: [],
  missedTaskReports: [],
  previousWeeklyPlans: [],
  pendingReplanProposal: null,
  recentProgress: [],
  theme: "dark",
};

function appendProgress(
  logs: ProgressLogEntry[],
  type: ProgressLogEntry["type"],
  summary: string
): ProgressLogEntry[] {
  const entry: ProgressLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    type,
    summary,
  };
  return [entry, ...logs].slice(0, 15);
}

function isValidCareerShape(val: unknown): val is CareerPath {
  if (!val || typeof val !== "object") return false;
  const c = val as Partial<CareerPath>;
  return (
    typeof c.id === "string" &&
    c.id.length > 0 &&
    typeof c.title === "string" &&
    c.title.length > 0 &&
    Array.isArray(c.keySkills)
  );
}

function normalizeRestoredState(rawObj: unknown): CareerOSState {
  if (!rawObj || typeof rawObj !== "object") {
    return DEFAULT_STATE;
  }
  const parsed = rawObj as Partial<CareerOSState>;

  let validProfile: StudentProfile | null = null;
  if (parsed.profile) {
    const res = StudentProfileSchema.safeParse(parsed.profile);
    if (res.success) {
      validProfile = res.data;
    }
  }

  const validCareers = Array.isArray(parsed.careers)
    ? parsed.careers.filter(isValidCareerShape)
    : [];

  const validSelectedCareer = isValidCareerShape(parsed.selectedCareer)
    ? parsed.selectedCareer
    : null;

  let validRoadmap: CareerRoadmap | null = null;
  if (parsed.roadmap) {
    const rmCheck = CareerRoadmapSchema.safeParse(parsed.roadmap);
    if (rmCheck.success) {
      validRoadmap = rmCheck.data;
    }
  }

  let validWeeklyPlan: WeeklyPlan | null = null;
  if (parsed.weeklyPlan && typeof parsed.weeklyPlan === "object") {
    const wpCheck = WeeklyPlanGeminiSchema.safeParse(parsed.weeklyPlan);
    if (wpCheck.success) {
      const wpRaw = parsed.weeklyPlan as WeeklyPlan;
      const items = dedupeById(wpCheck.data.actionItems);
      validWeeklyPlan = {
        id: typeof wpRaw.id === "string" ? wpRaw.id : "restored-week",
        weekLabel: wpCheck.data.weekLabel,
        weeklyBudgetMinutes:
          typeof wpRaw.weeklyBudgetMinutes === "number"
            ? wpRaw.weeklyBudgetMinutes
            : (validProfile?.weeklyHours ?? 7) * 60,
        totalPlannedMinutes:
          typeof wpRaw.totalPlannedMinutes === "number"
            ? wpRaw.totalPlannedMinutes
            : items.reduce((sum, item) => sum + item.estimatedMinutes, 0),
        coachingNote: wpCheck.data.coachingNote,
        agentTrace: Array.isArray(wpRaw.agentTrace) ? wpRaw.agentTrace : [],
        actionItems: items,
      };
    }
  }

  return {
    ...DEFAULT_STATE,
    version: STATE_VERSION,
    profile: validProfile,
    careers: validCareers,
    careersSource: parsed.careersSource ?? null,
    selectedCareer: validSelectedCareer,
    roadmap: validRoadmap,
    roadmapSource: parsed.roadmapSource ?? null,
    tickedMilestones: Array.isArray(parsed.tickedMilestones)
      ? parsed.tickedMilestones.filter((x): x is string => typeof x === "string")
      : [],
    skillAssessments: Array.isArray(parsed.skillAssessments)
      ? parsed.skillAssessments.filter(
          (s): s is SkillAssessment =>
            Boolean(s) &&
            typeof s.skillName === "string" &&
            typeof s.currentLevel === "number" &&
            typeof s.targetLevel === "number"
        )
      : [],
    completedProjectChecklist: Array.isArray(parsed.completedProjectChecklist)
      ? parsed.completedProjectChecklist.filter(
          (x): x is string => typeof x === "string"
        )
      : [],
    weeklyPlan: validWeeklyPlan,
    weeklyPlanSource: parsed.weeklyPlanSource ?? null,
    tickedWeeklyItems: Array.isArray(parsed.tickedWeeklyItems)
      ? parsed.tickedWeeklyItems.filter(
          (x): x is string => typeof x === "string"
        )
      : [],
    postponedActionIds: Array.isArray(parsed.postponedActionIds)
      ? parsed.postponedActionIds.filter(
          (x): x is string => typeof x === "string"
        )
      : [],
    missedTaskReports: Array.isArray(parsed.missedTaskReports)
      ? parsed.missedTaskReports.filter(
          (r) => Boolean(r) && typeof r.taskTitle === "string"
        )
      : [],
    previousWeeklyPlans: Array.isArray(parsed.previousWeeklyPlans)
      ? parsed.previousWeeklyPlans.slice(0, 5)
      : [],
    pendingReplanProposal: parsed.pendingReplanProposal ?? null,
    recentProgress: Array.isArray(parsed.recentProgress)
      ? parsed.recentProgress.slice(0, 15)
      : [],
    theme: parsed.theme === "light" ? "light" : "dark",
  };
}

export function loadState(): CareerOSState {
  if (typeof window === "undefined") {
    return DEFAULT_STATE;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return normalizeRestoredState(JSON.parse(raw));
    }

    // Attempt safe one-way check of v1 state if user had an earlier session
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Record<string, unknown>;
      return normalizeRestoredState({
        ...DEFAULT_STATE,
        ...legacy,
        theme: legacy.theme === "light" ? "light" : "dark",
      });
    }
    return DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(next: CareerOSState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("careerpilot-state-change"));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function updateState(
  updater: (prev: CareerOSState) => CareerOSState
): CareerOSState {
  stateEpoch += 1;
  const current = loadState();
  const next = updater(current);
  saveState(next);
  return next;
}

export function resetAllJourney(): CareerOSState {
  stateEpoch += 1;
  const currentTheme = loadState().theme;
  const fresh: CareerOSState = {
    ...DEFAULT_STATE,
    theme: currentTheme,
  };
  saveState(fresh);
  return fresh;
}

export function saveProfileAndResetFlow(profile: StudentProfile): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    profile,
    careers: [],
    careersSource: null,
    selectedCareer: null,
    roadmap: null,
    roadmapSource: null,
    tickedMilestones: [],
    skillAssessments: [],
    completedProjectChecklist: [],
    weeklyPlan: null,
    weeklyPlanSource: null,
    tickedWeeklyItems: [],
    postponedActionIds: [],
    missedTaskReports: [],
    previousWeeklyPlans: [],
    pendingReplanProposal: null,
    recentProgress: appendProgress(
      [],
      "profile",
      profile.isDemo
        ? `Loaded demo student profile: ${profile.name} (${profile.city}, ${profile.weeklyHours} hrs/week).`
        : `Created student profile for ${profile.name} (${profile.weeklyHours} hrs/week).`
    ),
  }));
}

export function updateProfileOnly(
  patch: Partial<StudentProfile>
): CareerOSState {
  return updateState((prev) => {
    if (!prev.profile) return prev;
    const updated: StudentProfile = { ...prev.profile, ...patch };
    return {
      ...prev,
      profile: updated,
      recentProgress: appendProgress(
        prev.recentProgress,
        "profile",
        `Updated profile preferences (${updated.weeklyHours} hrs/week, ${updated.budgetConstraint}).`
      ),
    };
  });
}

export function saveDiscoveredCareers(
  careers: CareerPath[],
  source: DataSourceKind
): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    careers,
    careersSource: source,
    recentProgress: appendProgress(
      prev.recentProgress,
      "career",
      `Discovered 3 career paths (${source === "gemini" ? "Live Gemini AI" : source === "demo-ravi" ? "Demo Data" : "Deterministic Local"}).`
    ),
  }));
}

export function selectCareerPath(
  career: CareerPath,
  preserveCompletedOnSwitch = true
): CareerOSState {
  return updateState((prev) => {
    const isSame =
      prev.selectedCareer?.id === career.id ||
      prev.selectedCareer?.title === career.title;
    if (isSame) {
      return { ...prev, selectedCareer: career };
    }

    return {
      ...prev,
      selectedCareer: career,
      roadmap: null,
      roadmapSource: null,
      // Preserve transferable foundation milestones like st-1 if user wants continuity
      tickedMilestones: preserveCompletedOnSwitch
        ? prev.tickedMilestones.filter((id) => id === "st-1")
        : [],
      skillAssessments: [],
      completedProjectChecklist: [],
      weeklyPlan: null,
      weeklyPlanSource: null,
      tickedWeeklyItems: [],
      postponedActionIds: [],
      missedTaskReports: [],
      previousWeeklyPlans: [],
      pendingReplanProposal: null,
      recentProgress: appendProgress(
        prev.recentProgress,
        "career",
        `Selected career goal: ${career.title}.`
      ),
    };
  });
}

export function saveRoadmap(
  roadmap: CareerRoadmap,
  source: DataSourceKind,
  preserveTicked = true
): CareerOSState {
  const cleanRoadmap: CareerRoadmap = {
    ...roadmap,
    shortTermMilestones: dedupeById(roadmap.shortTermMilestones),
    longTermMilestones: dedupeById(roadmap.longTermMilestones),
  };

  return updateState((prev) => {
    const validIds = new Set([
      ...cleanRoadmap.shortTermMilestones.map((m) => m.id),
      ...cleanRoadmap.longTermMilestones.map((m) => m.id),
    ]);
    const keptMilestones = preserveTicked
      ? prev.tickedMilestones.filter((id) => validIds.has(id))
      : [];

    const existingAssessments = prev.skillAssessments;
    const initialAssessments = buildInitialSkillAssessments(
      prev.profile,
      cleanRoadmap
    );
    const mergedSkills: SkillAssessment[] = initialAssessments.map((init) => {
      const found = existingAssessments.find(
        (e) => e.skillName.toLowerCase() === init.skillName.toLowerCase()
      );
      return found ?? init;
    });

    return {
      ...prev,
      roadmap: cleanRoadmap,
      roadmapSource: source,
      tickedMilestones: keptMilestones,
      skillAssessments: mergedSkills,
      recentProgress: appendProgress(
        prev.recentProgress,
        "milestone",
        `Built adaptive roadmap for ${cleanRoadmap.careerTitle}.`
      ),
    };
  });
}

export function toggleMilestone(milestoneId: string): CareerOSState {
  return updateState((prev) => {
    const exists = prev.tickedMilestones.includes(milestoneId);
    const nextTicked = exists
      ? prev.tickedMilestones.filter((id) => id !== milestoneId)
      : [...prev.tickedMilestones, milestoneId];

    const milestoneTitle =
      prev.roadmap?.shortTermMilestones
        .concat(prev.roadmap.longTermMilestones)
        .find((m) => m.id === milestoneId)?.title ?? milestoneId;

    return {
      ...prev,
      tickedMilestones: nextTicked,
      recentProgress: appendProgress(
        prev.recentProgress,
        "milestone",
        exists
          ? `Undid milestone: ${milestoneTitle}`
          : `Completed milestone: ${milestoneTitle}`
      ),
    };
  });
}

export function updateSkillLevel(
  skillName: string,
  currentLevel: number
): CareerOSState {
  const clamped = Math.max(1, Math.min(5, Math.round(currentLevel)));
  return updateState((prev) => {
    const exists = prev.skillAssessments.some(
      (s) => s.skillName.toLowerCase() === skillName.toLowerCase()
    );
    const nextSkills = exists
      ? prev.skillAssessments.map((s) =>
          s.skillName.toLowerCase() === skillName.toLowerCase()
            ? { ...s, currentLevel: clamped }
            : s
        )
      : [
          ...prev.skillAssessments,
          { skillName, currentLevel: clamped, targetLevel: 4 },
        ];

    return {
      ...prev,
      skillAssessments: nextSkills,
      recentProgress: appendProgress(
        prev.recentProgress,
        "skill",
        `Updated self-assessed proficiency in ${skillName} to ${clamped}/5.`
      ),
    };
  });
}

export function toggleProjectChecklistItem(itemId: string): CareerOSState {
  return updateState((prev) => {
    const exists = prev.completedProjectChecklist.includes(itemId);
    const next = exists
      ? prev.completedProjectChecklist.filter((id) => id !== itemId)
      : [...prev.completedProjectChecklist, itemId];

    const label =
      prev.roadmap?.projectIdea.checklist.find((c) => c.id === itemId)?.label ??
      itemId;

    return {
      ...prev,
      completedProjectChecklist: next,
      recentProgress: appendProgress(
        prev.recentProgress,
        "project",
        exists
          ? `Unchecked project step: ${label}`
          : `Completed project step: ${label}`
      ),
    };
  });
}

export function saveWeeklyPlan(
  weeklyPlan: WeeklyPlan,
  source: DataSourceKind
): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    previousWeeklyPlans: prev.weeklyPlan
      ? [prev.weeklyPlan, ...prev.previousWeeklyPlans].slice(0, 5)
      : prev.previousWeeklyPlans,
    weeklyPlan,
    weeklyPlanSource: source,
    tickedWeeklyItems: [],
    postponedActionIds: [],
    pendingReplanProposal: null,
    recentProgress: appendProgress(
      prev.recentProgress,
      "task",
      `Generated weekly plan (${weeklyPlan.actionItems.length} tasks, ${weeklyPlan.totalPlannedMinutes} mins).`
    ),
  }));
}

export function toggleWeeklyItem(itemId: string): CareerOSState {
  return updateState((prev) => {
    const exists = prev.tickedWeeklyItems.includes(itemId);
    const next = exists
      ? prev.tickedWeeklyItems.filter((id) => id !== itemId)
      : [...prev.tickedWeeklyItems, itemId];

    const taskTitle =
      prev.weeklyPlan?.actionItems.find((a) => a.id === itemId)?.title ?? itemId;

    return {
      ...prev,
      tickedWeeklyItems: next,
      recentProgress: appendProgress(
        prev.recentProgress,
        "task",
        exists
          ? `Reopened weekly task: ${taskTitle}`
          : `Completed weekly task: ${taskTitle}`
      ),
    };
  });
}

export function postponeActionItem(actionId: string): CareerOSState {
  return updateState((prev) => {
    if (prev.postponedActionIds.includes(actionId)) return prev;
    return {
      ...prev,
      postponedActionIds: [...prev.postponedActionIds, actionId],
      recentProgress: appendProgress(
        prev.recentProgress,
        "task",
        `Postponed Next Best Action for later review.`
      ),
    };
  });
}

export function reportMissedTask(params: {
  taskId: string;
  taskTitle: string;
  reason: MissedReason;
  note?: string;
}): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    missedTaskReports: [
      {
        ...params,
        reportedAt: new Date().toISOString(),
      },
      ...prev.missedTaskReports,
    ].slice(0, 10),
    recentProgress: appendProgress(
      prev.recentProgress,
      "replan",
      `Reported constraint (${params.reason.replace("_", " ")}) on "${params.taskTitle}".`
    ),
  }));
}

export function setPendingReplanProposal(
  proposal: ReplanProposal | null
): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    pendingReplanProposal: proposal,
  }));
}

export function approveReplanProposal(): CareerOSState {
  return updateState((prev) => {
    const proposal = prev.pendingReplanProposal;
    if (!proposal) return prev;

    const updatedProfile: StudentProfile | null = prev.profile
      ? {
          ...prev.profile,
          weeklyHours: proposal.updatedHours,
        }
      : null;

    // Keep completed tasks in the new plan archive/completed list while making proposedPlan active
    const preservedDoneIds = proposal.completedTasksPreserved.map((t) => t.id);
    const mergedPlan: WeeklyPlan = {
      ...proposal.proposedPlan,
      actionItems: [
        ...proposal.completedTasksPreserved,
        ...proposal.proposedPlan.actionItems.filter(
          (i) => !preservedDoneIds.includes(i.id)
        ),
      ],
    };

    return {
      ...prev,
      profile: updatedProfile,
      previousWeeklyPlans: prev.weeklyPlan
        ? [prev.weeklyPlan, ...prev.previousWeeklyPlans].slice(0, 5)
        : prev.previousWeeklyPlans,
      weeklyPlan: mergedPlan,
      weeklyPlanSource: proposal.source,
      tickedWeeklyItems: preservedDoneIds,
      pendingReplanProposal: null,
      recentProgress: appendProgress(
        prev.recentProgress,
        "replan",
        `Approved adaptive replan: ${proposal.previousHours}h → ${proposal.updatedHours}h (${proposal.tasksPostponed.length} postponed, ${proposal.completedTasksPreserved.length} completed preserved).`
      ),
    };
  });
}

export function rejectReplanProposal(): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    pendingReplanProposal: null,
    recentProgress: appendProgress(
      prev.recentProgress,
      "replan",
      "Kept current weekly plan (rejected proposed replan)."
    ),
  }));
}

export function setThemePreference(theme: "light" | "dark"): CareerOSState {
  return updateState((prev) => ({
    ...prev,
    theme,
  }));
}
