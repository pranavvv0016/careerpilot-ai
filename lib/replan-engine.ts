import { SAMPLE_CAREERS } from "./sample-data";
import {
  AgentTraceStep,
  BudgetConstraint,
  CareerOSState,
  CareerPath,
  CareerRoadmap,
  FutureSimulationResult,
  MissedReason,
  NextBestAction,
  PostponedTaskInfo,
  ReplanProposal,
  RoadmapMilestone,
  SimulationScenarioType,
  StudentProfile,
  WeeklyActionItem,
  WeeklyPlan,
} from "./types";

let uniqueSuffixCounter = 0;

function nextAdaptiveTaskId(): string {
  uniqueSuffixCounter = (uniqueSuffixCounter + 1) % 10000;
  return `wk-adapt-${Date.now()}-${uniqueSuffixCounter}`;
}

const REASON_LABELS: Record<MissedReason, string> = {
  examinations: "upcoming school examinations",
  lack_of_time: "reduced weekly availability",
  difficulty: "topic difficulty feedback",
  unavailable_resources: "resource constraints",
  custom: "updated student priorities",
};

const PRIORITY_RANK: Record<WeeklyActionItem["priority"], number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export interface WeeklyEffortSummary {
  completedTasksCount: number;
  pendingTasksCount: number;
  completedHistoricalMinutes: number;
  pendingPlannedMinutes: number;
  weeklyBudgetMinutes: number;
  remainingAvailableMinutes: number;
  totalWeeklyEffortMinutes: number;
}

/**
 * Computes consistent weekly effort metrics distinguishing:
 * - completedHistoricalMinutes: already finished tasks
 * - pendingPlannedMinutes: active remaining tasks (enforced <= weeklyBudgetMinutes)
 * - remainingAvailableMinutes: slack left in the pending weekly budget
 * - totalWeeklyEffortMinutes: completedHistoricalMinutes + pendingPlannedMinutes
 */
export function computeWeeklyEffortSummary(
  weeklyPlan: Pick<WeeklyPlan, "actionItems" | "weeklyBudgetMinutes"> | null,
  tickedWeeklyIds: string[]
): WeeklyEffortSummary {
  if (!weeklyPlan) {
    return {
      completedTasksCount: 0,
      pendingTasksCount: 0,
      completedHistoricalMinutes: 0,
      pendingPlannedMinutes: 0,
      weeklyBudgetMinutes: 0,
      remainingAvailableMinutes: 0,
      totalWeeklyEffortMinutes: 0,
    };
  }

  const tickedSet = new Set(tickedWeeklyIds);
  const completedTasks = weeklyPlan.actionItems.filter((t) =>
    tickedSet.has(t.id)
  );
  const pendingTasks = weeklyPlan.actionItems.filter(
    (t) => !tickedSet.has(t.id)
  );

  const completedHistoricalMinutes = completedTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const pendingPlannedMinutes = pendingTasks.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const weeklyBudgetMinutes = Math.max(0, weeklyPlan.weeklyBudgetMinutes);
  const remainingAvailableMinutes = Math.max(
    0,
    weeklyBudgetMinutes - pendingPlannedMinutes
  );

  return {
    completedTasksCount: completedTasks.length,
    pendingTasksCount: pendingTasks.length,
    completedHistoricalMinutes,
    pendingPlannedMinutes,
    weeklyBudgetMinutes,
    remainingAvailableMinutes,
    totalWeeklyEffortMinutes: completedHistoricalMinutes + pendingPlannedMinutes,
  };
}

/**
 * Deterministically constructs all 8 AgentTrace steps directly from the final
 * validated replan proposal so trace counts and minutes never drift from
 * reconciled Gemini or fallback outputs.
 */
export function buildReplanAgentTrace(params: {
  previousHours: number;
  updatedHours: number;
  budgetMinutes: number;
  reason: MissedReason;
  reasonNote: string;
  nextGoalLabel: string;
  completedMilestonesPreserved: string[];
  completedTasksPreserved: WeeklyActionItem[];
  tasksRetained: WeeklyActionItem[];
  tasksPostponed: PostponedTaskInfo[];
  newlyRecommendedTasks: WeeklyActionItem[];
  finalPendingTasks: WeeklyActionItem[];
  pendingPlannedMinutes: number;
}): AgentTraceStep[] {
  const {
    previousHours,
    updatedHours,
    budgetMinutes,
    reason,
    reasonNote,
    nextGoalLabel,
    completedMilestonesPreserved,
    completedTasksPreserved,
    tasksRetained,
    tasksPostponed,
    newlyRecommendedTasks,
    finalPendingTasks,
    pendingPlannedMinutes,
  } = params;

  const reasonLabel =
    reason === "custom" && reasonNote.trim()
      ? reasonNote.trim()
      : REASON_LABELS[reason];
  const completedHistoricalMinutes = completedTasksPreserved.reduce(
    (sum, t) => sum + t.estimatedMinutes,
    0
  );
  const remainingAvailableMinutes = Math.max(
    0,
    budgetMinutes - pendingPlannedMinutes
  );
  const totalWeeklyEffortMinutes =
    completedHistoricalMinutes + pendingPlannedMinutes;

  return [
    {
      stage: "OBSERVE",
      summary: `Observed ${completedMilestonesPreserved.length} completed milestone(s), ${completedTasksPreserved.length} completed task(s) (${completedHistoricalMinutes}m historical), and availability shift ${previousHours}h → ${updatedHours}h (${budgetMinutes}m pending budget).`,
    },
    {
      stage: "ANALYZE",
      summary: `Identified "${nextGoalLabel}" as next priority; retained ${tasksRetained.length}, added ${newlyRecommendedTasks.length}, and flagged ${tasksPostponed.length} postponed item(s).`,
    },
    {
      stage: "PRIORITIZE",
      summary: `Protected high-priority tasks and milestone momentum during ${reasonLabel}.`,
    },
    {
      stage: "PLAN",
      summary: `Constructed ${finalPendingTasks.length} pending task(s) totaling ${pendingPlannedMinutes} mins (${remainingAvailableMinutes} mins remaining in ${budgetMinutes}m budget; ${totalWeeklyEffortMinutes} mins total weekly effort).`,
    },
    {
      stage: "VALIDATE",
      summary: `Verified ${pendingPlannedMinutes} mins <= ${budgetMinutes} mins pending budget, ${tasksPostponed.length} postponed task(s), and 100% preservation of ${completedMilestonesPreserved.length} milestone(s) & ${completedTasksPreserved.length} completed task(s).`,
    },
    {
      stage: "EXPLAIN",
      summary: `Preserved ${completedMilestonesPreserved.length} milestone(s) & ${completedTasksPreserved.length} completed task(s); planned ${finalPendingTasks.length} pending task(s) (${pendingPlannedMinutes} mins) and postponed ${tasksPostponed.length} task(s) to fit ${updatedHours}h/week.`,
    },
    {
      stage: "ADAPT",
      summary: `Calibrated tasks to fit ${updatedHours} hr/week pending budget without burnout.`,
    },
    {
      stage: "CONFIRM",
      summary:
        "Waiting for student approval before replacing active weekly plan.",
    },
  ];
}

function createAdaptedMicroTask(params: {
  reason: MissedReason;
  nextMilestone: RoadmapMilestone | null;
  fallbackSkill: string;
  adaptedDuration: number;
  newWeeklyHours: number;
}): WeeklyActionItem {
  const { reason, nextMilestone, fallbackSkill, adaptedDuration, newWeeklyHours } =
    params;
  const targetTitle = nextMilestone
    ? nextMilestone.title
    : "Portfolio Polish & Mentor Review";
  const targetSkill = nextMilestone?.relatedSkills[0] ?? fallbackSkill;
  const targetCriteria =
    nextMilestone?.completionCriteria ??
    "Reviewed 1 completed project summary with a teacher or peer.";

  if (reason === "examinations") {
    return {
      id: nextAdaptiveTaskId(),
      title: `Exam-Week Micro-Step: ${targetTitle}`,
      description: `Spend one focused ${adaptedDuration}-minute block advancing "${targetTitle}" without cutting into school exam revision.`,
      estimatedMinutes: adaptedDuration,
      priority: "High",
      category: "Learn",
      relatedSkill: targetSkill,
      relatedMilestone: targetTitle,
      suggestedDay: "Saturday",
      completionCriteria:
        "Completed 1 light checkpoint and noted where to resume after exams.",
      reason:
        "Newly recommended to keep momentum alive safely during reduced exam-week hours.",
    };
  }

  if (reason === "difficulty") {
    return {
      id: nextAdaptiveTaskId(),
      title: `Guided Step-by-Step Recap on ${targetSkill}`,
      description:
        "Revisit the core concept with a simpler visual tutorial and solve 2 starter examples.",
      estimatedMinutes: adaptedDuration,
      priority: "High",
      category: "Practice",
      relatedSkill: targetSkill,
      relatedMilestone: targetTitle,
      suggestedDay: "Thursday",
      completionCriteria: "Understood 2 worked examples independently.",
      reason:
        "Newly added in response to reported difficulty—lowers friction before advancing.",
    };
  }

  return {
    id: nextAdaptiveTaskId(),
    title: `Focused Checkpoint: ${targetTitle}`,
    description: `Advance "${targetTitle}" with one concrete deliverable suited to your updated ${newWeeklyHours} hrs/week.`,
    estimatedMinutes: adaptedDuration,
    priority: "High",
    category: "Build",
    relatedSkill: targetSkill,
    relatedMilestone: targetTitle,
    suggestedDay: "Friday",
    completionCriteria: targetCriteria,
    reason: `Newly aligned to your next priority (${targetTitle}).`,
  };
}

/**
 * Generates an adaptive weekly replan proposal that preserves completed tasks
 * and completed milestones, protects high-priority pending items, postpones
 * lower-priority items with explicit reasons, and fits strictly within the new time budget.
 */
export function buildAdaptiveReplanProposal(params: {
  profile: StudentProfile;
  career: Pick<CareerPath, "id" | "title">;
  roadmap: CareerRoadmap;
  tickedMilestones: string[];
  previousPlan: WeeklyPlan;
  completedWeeklyTaskIds: string[];
  newWeeklyHours: number;
  reason: MissedReason;
  reasonNote: string;
}): ReplanProposal {
  const {
    profile,
    roadmap,
    tickedMilestones,
    previousPlan,
    completedWeeklyTaskIds,
    newWeeklyHours,
    reason,
    reasonNote,
  } = params;

  const previousHours = profile.weeklyHours;
  const safeHours = Math.max(1, Math.min(40, newWeeklyHours));
  const newBudgetMinutes = Math.round(safeHours * 60);

  const completedSet = new Set(completedWeeklyTaskIds);
  const completedTasksPreserved = previousPlan.actionItems.filter((item) =>
    completedSet.has(item.id)
  );

  const allMilestones = [
    ...roadmap.shortTermMilestones,
    ...roadmap.longTermMilestones,
  ];
  const tickedSet = new Set(tickedMilestones);
  const completedMilestonesPreserved = allMilestones
    .filter((m) => tickedSet.has(m.id))
    .map((m) => m.title);
  const nextPendingMilestone =
    allMilestones.find((m) => !tickedSet.has(m.id)) ?? null;
  const nextGoalLabel =
    nextPendingMilestone?.title ?? "Portfolio Polish & Capstone Review";

  const sortedPending = previousPlan.actionItems
    .filter((item) => !completedSet.has(item.id))
    .sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);

  const tasksRetained: WeeklyActionItem[] = [];
  const tasksPostponed: PostponedTaskInfo[] = [];
  const newlyRecommendedTasks: WeeklyActionItem[] = [];

  const maxRetainedBudget =
    reason === "examinations" || reason === "difficulty"
      ? Math.max(60, newBudgetMinutes - 35)
      : newBudgetMinutes;
  const maxRetainedCount = newBudgetMinutes <= 180 ? 3 : 4;

  let usedMinutes = 0;

  for (const task of sortedPending) {
    const refersCompletedMilestone = completedMilestonesPreserved.some(
      (title) => task.relatedMilestone.toLowerCase() === title.toLowerCase()
    );
    if (refersCompletedMilestone) {
      tasksPostponed.push({
        task,
        why: `Milestone "${task.relatedMilestone}" is already completed—shifting focus to "${nextGoalLabel}".`,
      });
      continue;
    }

    const adjustedMinutes =
      safeHours < previousHours && task.estimatedMinutes > 45
        ? 40
        : task.estimatedMinutes;

    if (
      usedMinutes + adjustedMinutes <= maxRetainedBudget &&
      tasksRetained.length < maxRetainedCount
    ) {
      const retainedTask: WeeklyActionItem =
        adjustedMinutes !== task.estimatedMinutes
          ? {
              ...task,
              estimatedMinutes: adjustedMinutes,
              reason: `${task.reason} (Trimmed from ${task.estimatedMinutes}m to ${adjustedMinutes}m to fit your ${safeHours} hr budget.)`,
            }
          : task;
      tasksRetained.push(retainedTask);
      usedMinutes += adjustedMinutes;
    } else {
      tasksPostponed.push({
        task,
        why:
          reason === "examinations"
            ? `Postponed to protect exam revision time while keeping "${nextGoalLabel}" moving.`
            : `Deferred to next week so remaining workload fits comfortably inside ${safeHours} hrs (${newBudgetMinutes} mins).`,
      });
    }
  }

  const remainingMinutes = newBudgetMinutes - usedMinutes;
  if (remainingMinutes >= 25) {
    const adaptedDuration = Math.min(40, remainingMinutes);
    const newTask = createAdaptedMicroTask({
      reason,
      nextMilestone: nextPendingMilestone,
      fallbackSkill: roadmap.skills[0] ?? "Core Foundations",
      adaptedDuration,
      newWeeklyHours: safeHours,
    });
    newlyRecommendedTasks.push(newTask);
    usedMinutes += adaptedDuration;
  }

  const combinedActionItems = [...tasksRetained, ...newlyRecommendedTasks];
  const reasonLabel =
    reason === "custom" && reasonNote.trim()
      ? reasonNote.trim()
      : REASON_LABELS[reason];

  const explanationSummary: string[] = [
    `Adjusted weekly study budget from ${previousHours} hrs (${previousHours * 60} mins) to ${safeHours} hrs (${newBudgetMinutes} mins) due to ${reasonLabel}.`,
    completedMilestonesPreserved.length > 0
      ? `Preserved ${completedMilestonesPreserved.length} completed milestone(s) (${completedMilestonesPreserved.join(", ")}) and ${completedTasksPreserved.length} completed weekly task(s).`
      : `Preserved ${completedTasksPreserved.length} completed weekly task(s) without resetting progress.`,
    tasksPostponed.length > 0
      ? `Postponed ${tasksPostponed.length} lower-priority or completed-milestone task(s) so pending workload (${usedMinutes} mins) stays stress-free.`
      : `Kept ${tasksRetained.length} essential task(s) aligned with "${nextGoalLabel}".`,
  ];

  const agentTrace = buildReplanAgentTrace({
    previousHours,
    updatedHours: safeHours,
    budgetMinutes: newBudgetMinutes,
    reason,
    reasonNote,
    nextGoalLabel,
    completedMilestonesPreserved,
    completedTasksPreserved,
    tasksRetained,
    tasksPostponed,
    newlyRecommendedTasks,
    finalPendingTasks: combinedActionItems,
    pendingPlannedMinutes: usedMinutes,
  });

  const proposedPlan: WeeklyPlan = {
    id: `week-replan-${Date.now()}`,
    weekLabel:
      reason === "examinations"
        ? `Exam-Safe Plan · ${safeHours} hrs/week`
        : `Adapted Plan · ${safeHours} hrs/week`,
    weeklyBudgetMinutes: newBudgetMinutes,
    totalPlannedMinutes: usedMinutes,
    coachingNote: `${profile.name}, I adapted your plan from ${previousHours} hrs to ${safeHours} hrs because of ${reasonLabel}. Your ${completedMilestonesPreserved.length} completed milestone(s) and ${completedTasksPreserved.length} finished task(s) remain preserved, while ${tasksPostponed.length} task(s) are safely postponed.`,
    agentTrace,
    actionItems: combinedActionItems,
  };

  return {
    id: `replan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    previousHours,
    updatedHours: safeHours,
    reason,
    reasonNote,
    completedTasksPreserved,
    completedMilestonesPreserved,
    tasksRetained,
    tasksPostponed,
    newlyRecommendedTasks,
    proposedPlan,
    explanationSummary,
    agentTrace,
    source: "local-fallback",
  };
}

/**
 * Deterministic Next Best Action selector that excludes already-completed
 * weekly tasks, completed milestones, completed project steps, and postponed actions.
 */
export function deriveNextBestAction(
  state: Pick<
    CareerOSState,
    | "profile"
    | "selectedCareer"
    | "roadmap"
    | "tickedMilestones"
    | "skillAssessments"
    | "completedProjectChecklist"
    | "weeklyPlan"
    | "tickedWeeklyItems"
    | "postponedActionIds"
  >,
  skipAlternativeOffset = 0
): NextBestAction | null {
  if (!state.selectedCareer || !state.roadmap) return null;

  const postponed = new Set(state.postponedActionIds || []);
  const tickedTasks = new Set(state.tickedWeeklyItems || []);
  const tickedMilestones = new Set(state.tickedMilestones || []);

  const candidates: NextBestAction[] = [];

  if (state.weeklyPlan) {
    const pendingTasks = state.weeklyPlan.actionItems
      .filter((t) => !tickedTasks.has(t.id) && !postponed.has(t.id))
      .sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]);

    for (const task of pendingTasks) {
      candidates.push({
        id: `nba-task-${task.id}`,
        title: task.title,
        whyItMatters: task.reason,
        estimatedMinutes: task.estimatedMinutes,
        relatedSkill: task.relatedSkill,
        relatedMilestone: task.relatedMilestone,
        expectedOutcome: task.completionCriteria,
        sourceTaskId: task.id,
      });
    }
  }

  const allMilestones = [
    ...state.roadmap.shortTermMilestones,
    ...state.roadmap.longTermMilestones,
  ];
  const pendingMilestones = allMilestones.filter(
    (m) => !tickedMilestones.has(m.id) && !postponed.has(`nba-ms-${m.id}`)
  );

  for (const ms of pendingMilestones) {
    candidates.push({
      id: `nba-ms-${ms.id}`,
      title: `Work toward milestone: ${ms.title}`,
      whyItMatters: `${ms.description} (${ms.timeframe})`,
      estimatedMinutes: 45,
      relatedSkill:
        ms.relatedSkills[0] ?? state.roadmap.skills[0] ?? "Core Skill",
      relatedMilestone: ms.title,
      expectedOutcome: ms.completionCriteria,
      sourceMilestoneId: ms.id,
    });
  }

  const doneChecklist = new Set(state.completedProjectChecklist || []);
  const nextChecklist = state.roadmap.projectIdea.checklist.find(
    (c) => !doneChecklist.has(c.id) && !postponed.has(`nba-proj-${c.id}`)
  );
  if (nextChecklist) {
    candidates.push({
      id: `nba-proj-${nextChecklist.id}`,
      title: `Project step: ${nextChecklist.label}`,
      whyItMatters: `Advances your practical starter project "${state.roadmap.projectIdea.title}".`,
      estimatedMinutes: 40,
      relatedSkill: state.roadmap.skills[0] ?? "Practical Building",
      relatedMilestone: state.roadmap.projectIdea.title,
      expectedOutcome: `Checklist step "${nextChecklist.label}" verified.`,
    });
  }

  if (candidates.length === 0) {
    return {
      id: "nba-review-complete",
      title: "Generate Next Week's Adaptive Plan",
      whyItMatters:
        "You cleared your active items! Ask your AI Career Agent to plan the next sprint.",
      estimatedMinutes: 15,
      relatedSkill: state.roadmap.skills[0] ?? "Planning",
      relatedMilestone:
        pendingMilestones[0]?.title ?? "Portfolio Polish & Continuous Growth",
      expectedOutcome: "Fresh weekly plan synced to your latest achievements.",
    };
  }

  const safeOffset = Math.max(0, skipAlternativeOffset);
  return candidates[safeOffset % candidates.length];
}

/**
 * Non-destructive Future Simulator evaluating study-time shifts, career pivots,
 * alternative educational pathways, and zero-cost tracks without mutating active state.
 */
export function simulateFutureScenario(
  state: CareerOSState,
  scenarioType: SimulationScenarioType,
  options?: {
    simulatedHours?: number;
    targetCareer?: CareerPath;
  }
): FutureSimulationResult | null {
  if (!state.profile) return null;

  const currentCareer = state.selectedCareer ?? state.careers[0];
  const currentHours = state.profile.weeklyHours;
  const completedCount = state.tickedMilestones.length;
  const disclaimer =
    "Simulation preview only—your live roadmap and achievements are unchanged unless you explicitly choose Apply. Simulated timelines are planning estimates, not guaranteed admissions or job outcomes.";

  if (scenarioType === "reduce_time") {
    const newHours = Math.max(1, Math.min(20, options?.simulatedHours ?? 3));
    const ratio = newHours / Math.max(1, currentHours);
    const paceNote =
      ratio < 0.7
        ? "Short-term skill sprints stretch over roughly 1.5×–2× more weeks, prioritizing only core concepts."
        : "Weekly schedule tightens slightly while keeping your primary milestone active.";

    return {
      scenarioType,
      title: `Study-Time Shift: ${currentHours} hrs/week → ${newHours} hrs/week`,
      currentPathwaySummary: `${currentCareer?.title ?? "Current path"} at ${currentHours} hrs/week (${currentHours * 60} mins/week).`,
      proposedAlternativeSummary: `${currentCareer?.title ?? "Current path"} at ${newHours} hrs/week (${newHours * 60} mins/week) with compact micro-tasks.`,
      whatChanges: [
        `Weekly task budget shrinks from ${currentHours * 60} mins to ${newHours * 60} mins.`,
        "Lower-priority exploration tasks are postponed automatically so schoolwork/exams stay protected.",
        paceNote,
      ],
      whatRemainsUnchanged: [
        `All ${completedCount} completed roadmap milestone(s) and completed project steps remain 100% preserved.`,
        `Your selected career goal (${currentCareer?.title ?? "chosen path"}) and long-term degree eligibility stay intact.`,
      ],
      advantages: [
        "Prevents burnout during school examinations or family commitments.",
        "Keeps weekly habit alive with realistic 30–40 minute focused blocks.",
      ],
      challenges: [
        "Practical project completion takes extra weeks.",
        "Requires saying no to bonus side-topics until free hours recover.",
      ],
      recommendedNextAction:
        "Keep one High-priority 35-minute step per week and revisit your hours after exams.",
      projectedWeeklyHours: newHours,
      disclaimer,
    };
  }

  if (scenarioType === "switch_career") {
    const altCareer =
      options?.targetCareer ??
      state.careers.find((c) => c.id !== currentCareer?.id) ??
      SAMPLE_CAREERS[1];

    return {
      scenarioType,
      title: `Career Pivot: ${currentCareer?.title ?? "Current"} → ${altCareer.title}`,
      currentPathwaySummary: `${currentCareer?.title ?? "Unselected"} (${currentCareer?.recommendedStreamDegree ?? ""})`,
      proposedAlternativeSummary: `${altCareer.title} (${altCareer.recommendedStreamDegree})`,
      whatChanges: [
        `Target skills shift toward: ${altCareer.keySkills.join(", ")}.`,
        "Starter project and upcoming roadmap milestones regenerate around the new career.",
        "Weekly tasks pivot to the new immediate next action.",
      ],
      whatRemainsUnchanged: [
        "Your profile, Career DNA, and transferable foundations (like Maths/logical thinking) carry over.",
        "Transferable initial planning milestones are preserved where applicable.",
      ],
      advantages: [
        `Fit Score ${altCareer.fitScore}% — ${altCareer.whyItFits}`,
        `Immediate starting action: ${altCareer.immediateNextAction}`,
      ],
      challenges: altCareer.potentialChallenges,
      recommendedNextAction: altCareer.immediateNextAction,
      proposedCareer: altCareer,
      disclaimer,
    };
  }

  if (scenarioType === "alt_pathway") {
    const altPathway =
      currentCareer?.alternativePathways?.[0] ??
      "Polytechnic Diploma / Flexible Online Degree + Hands-on Projects";

    return {
      scenarioType,
      title: `Alternative Educational Pathway for ${currentCareer?.title ?? "Your Career"}`,
      currentPathwaySummary:
        currentCareer?.recommendedStreamDegree ??
        "Standard Class 11–12 → Undergraduate Degree",
      proposedAlternativeSummary: altPathway,
      whatChanges: [
        "Entrance exam focus shifts from high-pressure single-exam coaching to applied/diploma or flexible entry criteria.",
        "Earlier practical lab/skill exposure compared to purely theoretical tracks.",
      ],
      whatRemainsUnchanged: [
        `Destination role (${currentCareer?.title ?? "target career"}) and core foundational skills stay aligned.`,
        `All ${completedCount} completed milestone(s) and skill assessments remain saved.`,
      ],
      advantages: [
        "Reduces single-exam bottleneck anxiety and often lowers tuition/coaching costs.",
        "Builds practical portfolio skills earlier.",
      ],
      challenges: [
        "Requires checking state lateral-entry or credit-transfer rules carefully with a school counselor or parents.",
        "May offer fewer campus peer options than top national institutes depending on city.",
      ],
      recommendedNextAction:
        "Discuss this alternative pathway with a parent or school teacher and verify official eligibility rules.",
      disclaimer,
    };
  }

  const nextBudget: BudgetConstraint = "free-only";
  return {
    scenarioType: "low_cost",
    title: "Zero-Cost / Free-Tools-First Learning Track",
    currentPathwaySummary: `Budget setting: ${state.profile.budgetConstraint}`,
    proposedAlternativeSummary:
      "100% Free-only resources (NCERT, NPTEL/SWAYAM, CS50x Audit, Tinkercad/Browser tools, Public Libraries)",
    whatChanges: [
      "Replaces paid courses or physical hardware kits with free browser simulators and government/university open courses.",
      "Weekly plan filters out any task requiring paid software or hardware purchases.",
    ],
    whatRemainsUnchanged: [
      `Target career (${currentCareer?.title ?? "chosen path"}), ${completedCount} completed milestones, and weekly study hours (${currentHours} hrs/wk).`,
    ],
    advantages: [
      "Removes financial barriers—every skill foundation can start today for ₹0.",
      "Builds self-reliance using official documentation and public Indian MOOCs (NPTEL/SWAYAM).",
    ],
    challenges: [
      "Requires strong self-discipline without paid mentorship schedules.",
      "Physical hardware builds wait until school labs or college makerspaces become accessible.",
    ],
    recommendedNextAction:
      "Switch your profile budget preference to Free-Only and use Tinkercad + NPTEL for this month.",
    proposedBudgetConstraint: nextBudget,
    disclaimer,
  };
}
