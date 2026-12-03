import {
  CAREER_CATALOG,
  adaptStreamForEducationStage,
} from "./career-catalog";
import {
  analyzeSkillGaps,
  buildInitialSkillAssessments,
  computeCareerMatchScore,
} from "./career-dna";
import {
  DEMO_RAVI_PROFILE,
  SAMPLE_CAREERS,
  SAMPLE_ROADMAPS,
  SAMPLE_WEEKLY_PLAN,
} from "./sample-data";
import {
  AgentTraceStep,
  CareerPath,
  CareerRoadmap,
  MissedReason,
  RoadmapMilestone,
  SkillAssessment,
  StudentProfile,
  WeeklyActionItem,
  WeeklyPlan,
} from "./types";

export {
  buildAdaptiveReplanProposal,
  buildReplanAgentTrace,
  computeWeeklyEffortSummary,
  deriveNextBestAction,
  simulateFutureScenario,
} from "./replan-engine";

/** Deduplicates an array of items by their `id` field, preserving first occurrence order. */
export function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      unique.push(item);
    }
  }
  return unique;
}

/** Returns true only when the active profile is the built-in Ravi demonstration profile. */
export function isRaviDemoProfile(profile: StudentProfile | null): boolean {
  if (!profile) return false;
  return Boolean(
    profile.isDemo &&
      profile.name.trim().toLowerCase() === DEMO_RAVI_PROFILE.name.toLowerCase()
  );
}

/**
 * Deterministically ranks and builds 3 distinct career matches tailored to
 * any student profile's interests, subjects, strengths, education stage, and budget.
 */
export function buildDeterministicCareers(
  profile: StudentProfile
): CareerPath[] {
  if (isRaviDemoProfile(profile)) {
    return SAMPLE_CAREERS.map((c) => {
      const adaptedStream = adaptStreamForEducationStage(
        c.recommendedStreamDegree,
        profile.grade
      );
      const { fitScore, fitBreakdown } = computeCareerMatchScore(profile, {
        ...c,
        recommendedStreamDegree: adaptedStream,
      });
      return {
        ...c,
        recommendedStreamDegree: adaptedStream,
        fitScore,
        fitBreakdown,
      };
    });
  }

  const profileText = [
    profile.interests,
    profile.favouriteSubjects,
    profile.strengths,
    profile.existingSkills,
    profile.goals,
    profile.workStyle,
  ]
    .join(" ")
    .toLowerCase();

  const scored = CAREER_CATALOG.map((tmpl) => {
    const matchedKeywords = tmpl.keywords.filter((kw) =>
      profileText.includes(kw)
    );
    const adaptedStream = adaptStreamForEducationStage(
      tmpl.recommendedStreamDegree,
      profile.grade
    );
    const { fitScore, fitBreakdown } = computeCareerMatchScore(profile, {
      title: tmpl.title,
      description: tmpl.description,
      whyItFits: `${tmpl.description} ${adaptedStream}`,
      recommendedStreamDegree: adaptedStream,
      keySkills: tmpl.keySkills,
      matchedSignals: matchedKeywords,
    });

    const signalList =
      matchedKeywords.length >= 2
        ? matchedKeywords.slice(0, 4)
        : [
            profile.favouriteSubjects.split(",")[0]?.trim() || "Core Subjects",
            profile.strengths.split(",")[0]?.trim() || "Problem Solving",
          ];

    const budgetNote =
      profile.budgetConstraint === "free-only"
        ? " Tailored with 100% free starter tools to fit your zero-cost learning preference."
        : profile.budgetConstraint === "low-cost"
          ? " Starts entirely with free public platforms so you avoid expensive coaching."
          : "";

    const career: CareerPath = {
      id: tmpl.id,
      title: tmpl.title,
      description: tmpl.description,
      whyItFits: `Aligned with ${profile.name}'s interest in ${profile.interests} and strength in ${profile.strengths} (${profile.city}).${budgetNote}`,
      matchedSignals: signalList,
      recommendedStreamDegree: adaptedStream,
      alternativePathways: tmpl.alternativePathways,
      keySkills: tmpl.keySkills,
      potentialChallenges: tmpl.potentialChallenges,
      immediateNextAction: tmpl.immediateNextAction,
      fitScore,
      fitBreakdown,
      marketContextNote: tmpl.marketContextNote,
    };

    return {
      career,
      rankScore: matchedKeywords.length * 10 + fitScore,
    };
  });

  scored.sort((a, b) => b.rankScore - a.rankScore);
  return scored.slice(0, 3).map((item) => item.career);
}

/**
 * Builds a structured 6-phase adaptive roadmap calibrated to the student's
 * career goal, education stage, weekly availability, and budget constraint.
 */
export function buildDeterministicRoadmap(
  profile: StudentProfile | null,
  career: Pick<
    CareerPath,
    "id" | "title" | "recommendedStreamDegree" | "keySkills"
  >
): CareerRoadmap {
  if (
    (!profile || isRaviDemoProfile(profile)) &&
    SAMPLE_ROADMAPS[career.id]
  ) {
    return SAMPLE_ROADMAPS[career.id];
  }

  const template =
    CAREER_CATALOG.find(
      (c) =>
        c.id === career.id ||
        c.title.toLowerCase() === career.title.toLowerCase()
    ) ?? CAREER_CATALOG[0];

  const isFreeFirst =
    profile?.budgetConstraint === "free-only" ||
    profile?.budgetConstraint === "low-cost";
  const weeklyHours = Math.max(1, profile?.weeklyHours ?? 6);
  const studentLabel = profile?.name ? `for ${profile.name}` : "";
  const primarySkill = career.keySkills?.[0] ?? template.keySkills[0];
  const secondarySkill = career.keySkills?.[1] ?? template.keySkills[1];
  const stageStream = adaptStreamForEducationStage(
    career.recommendedStreamDegree || template.recommendedStreamDegree,
    profile?.grade || "Class 10 Completed"
  );

  const shortTermMilestones: RoadmapMilestone[] = [
    {
      id: "st-1",
      phase: "immediate",
      title: `Confirm Education Pathway for ${career.title}`,
      timeframe: "Next 2–4 weeks",
      description: `Review subject/track requirements (${stageStream}) and compare 2 affordable local or online options.`,
      estimatedEffort: "2–3 hours",
      relatedSkills: [primarySkill],
      prerequisites: [],
      completionCriteria:
        "Shortlisted preferred academic/upskilling path and verified eligibility.",
    },
    {
      id: "st-2",
      phase: "skills",
      title: `Build Foundation in ${primarySkill}`,
      timeframe: "Months 1–3",
      description: `Spend ~${Math.max(1, Math.round(weeklyHours * 0.5))} hrs/week practicing core fundamentals using ${isFreeFirst ? "free NCERT, NPTEL, or open tutorials" : "structured beginner modules"}.`,
      estimatedEffort: "12–16 hours total",
      relatedSkills: [primarySkill],
      prerequisites: ["st-1"],
      completionCriteria:
        "Completed 10 guided exercises and summarized core concepts in your own notes.",
    },
    {
      id: "st-3",
      phase: "project",
      title: `Complete Starter Project: ${template.projectTemplate.title}`,
      timeframe: "Months 3–6",
      description: `Apply ${secondarySkill} to solve a practical student problem using free tools.`,
      estimatedEffort: "8–10 hours total",
      relatedSkills: [primarySkill, secondarySkill],
      prerequisites: ["st-2"],
      completionCriteria:
        "Finished all 4 project checklist steps and documented what you learned.",
    },
    {
      id: "st-4",
      phase: "short-term",
      title: "Establish Academic & Exam Preparation Rhythm",
      timeframe: "Next 6–18 months",
      description:
        "Keep academic fundamentals strong with steady weekly revision and timed practice checks.",
      estimatedEffort: "Ongoing weekly habit",
      relatedSkills: template.keySkills.slice(0, 2),
      prerequisites: ["st-1"],
      completionCriteria:
        "Completed term syllabus targets and reviewed weak topics monthly.",
    },
  ];

  const longTermMilestones: RoadmapMilestone[] = [
    {
      id: "lt-1",
      phase: "higher-ed",
      title: `Advance Target Specialization for ${career.title}`,
      timeframe: "Next Degree / Track Phase",
      description: `Pursue primary or alternative tracks (${template.alternativePathways[0]}).`,
      estimatedEffort: "Multi-year academic phase",
      relatedSkills: template.keySkills.slice(0, 3),
      prerequisites: ["st-4"],
      completionCriteria:
        "Enrolled in or actively progressing through a relevant degree/diploma track.",
    },
    {
      id: "lt-2",
      phase: "long-term",
      title: "Complete 1–2 Real Internships or Applied Campus Projects",
      timeframe: "College / Applied Phase",
      description:
        "Participate in clubs, competitions (e.g., Smart India Hackathon), or mentored internships.",
      estimatedEffort: "8–12 weeks",
      relatedSkills: template.keySkills.slice(0, 3),
      prerequisites: ["lt-1"],
      completionCriteria:
        "Delivered a measurable team project or supervised internship output.",
    },
    {
      id: "lt-3",
      phase: "long-term",
      title: "Prepare Verified Portfolio & Entry-Level Applications",
      timeframe: "Final Readiness Phase",
      description:
        "Curate 3 documented projects explaining your problem-solving process and technical choices.",
      estimatedEffort: "6–8 weeks",
      relatedSkills: template.keySkills,
      prerequisites: ["lt-2"],
      completionCriteria:
        "Portfolio reviewed by a mentor, teacher, or career counselor.",
    },
  ];

  return {
    careerId: career.id,
    careerTitle: career.title,
    summary: `Step-by-step adaptive roadmap ${studentLabel} transitioning toward ${career.title}, calibrated for ${weeklyHours} hrs/week${isFreeFirst ? " with free-first resources" : ""}.`,
    shortTermMilestones,
    longTermMilestones,
    skills:
      career.keySkills && career.keySkills.length >= 4
        ? career.keySkills
        : template.keySkills,
    certifications: template.certifications,
    projectIdea: {
      id: `proj-${template.id}`,
      title: template.projectTemplate.title,
      realWorldProblem: template.projectTemplate.problem,
      difficulty: "Beginner",
      requiredTools: template.projectTemplate.tools,
      estimatedDuration: "6–8 hours across 2–3 weeks",
      implementationSteps: template.projectTemplate.steps,
      checklist: template.projectTemplate.checklist.map((label, idx) => ({
        id: `chk-${idx + 1}`,
        label,
      })),
      expectedOutcomes: template.projectTemplate.outcomes,
    },
  };
}

/**
 * Validates and enforces weekly time-budget constraints in application code.
 * Deduplicates tasks by `id`, handles zero/invalid budgets cleanly, caps task
 * count by available time, and guarantees `totalPlannedMinutes <= budgetMinutes`.
 */
export function enforceWeeklyTimeBudget(
  items: WeeklyActionItem[],
  weeklyHours: number
): {
  items: WeeklyActionItem[];
  budgetMinutes: number;
  totalPlannedMinutes: number;
} {
  if (!Number.isFinite(weeklyHours) || weeklyHours <= 0) {
    return { items: [], budgetMinutes: 0, totalPlannedMinutes: 0 };
  }

  const safeHours = Math.min(40, weeklyHours);
  const budgetMinutes = Math.round(safeHours * 60);
  if (budgetMinutes < 15) {
    return { items: [], budgetMinutes, totalPlannedMinutes: 0 };
  }

  const priorityRank: Record<WeeklyActionItem["priority"], number> = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const uniqueItems = dedupeById(items);
  const sorted = [...uniqueItems].sort(
    (a, b) => priorityRank[b.priority] - priorityRank[a.priority]
  );

  const maxTasks =
    budgetMinutes >= 270
      ? 5
      : budgetMinutes >= 180
        ? 4
        : budgetMinutes >= 100
          ? 3
          : 2;

  const selected: WeeklyActionItem[] = [];
  let usedMinutes = 0;

  for (const item of sorted) {
    if (selected.length >= maxTasks) break;
    const est = Math.max(10, Math.min(180, Math.round(item.estimatedMinutes)));
    if (usedMinutes + est <= budgetMinutes) {
      selected.push({ ...item, estimatedMinutes: est });
      usedMinutes += est;
    } else if (selected.length === 0 && budgetMinutes >= 15) {
      const scaled = Math.max(10, Math.min(est, budgetMinutes));
      selected.push({ ...item, estimatedMinutes: scaled });
      usedMinutes += scaled;
    }
  }

  if (selected.length < maxTasks) {
    const selectedIds = new Set(selected.map((s) => s.id));
    for (const item of sorted) {
      if (selected.length >= maxTasks) break;
      if (selectedIds.has(item.id)) continue;
      const remaining = budgetMinutes - usedMinutes;
      if (remaining >= 25) {
        const fitted = Math.min(item.estimatedMinutes, remaining);
        selected.push({ ...item, estimatedMinutes: fitted });
        usedMinutes += fitted;
      }
    }
  }

  return {
    items: selected,
    budgetMinutes,
    totalPlannedMinutes: usedMinutes,
  };
}

/**
 * Generates a progress-aware deterministic weekly plan.
 * Excludes already completed milestones and explicitly handles fully completed roadmaps.
 */
export function buildDeterministicWeeklyPlan(params: {
  profile: StudentProfile;
  career: Pick<CareerPath, "id" | "title">;
  roadmap: CareerRoadmap;
  tickedMilestones: string[];
  skillAssessments?: SkillAssessment[];
  missedReasons?: Array<{ taskTitle: string; reason: MissedReason; note?: string }>;
}): WeeklyPlan {
  const {
    profile,
    career,
    roadmap,
    tickedMilestones,
    missedReasons = [],
  } = params;

  const isDefaultRaviWeek1 =
    isRaviDemoProfile(profile) &&
    career.id === "embedded-iot-engineer" &&
    tickedMilestones.length === 0 &&
    profile.weeklyHours === 7 &&
    missedReasons.length === 0;

  if (isDefaultRaviWeek1) {
    return SAMPLE_WEEKLY_PLAN;
  }

  const allMilestones = [
    ...roadmap.shortTermMilestones,
    ...roadmap.longTermMilestones,
  ];
  const tickedSet = new Set(tickedMilestones);
  const completedMilestones = allMilestones.filter((m) => tickedSet.has(m.id));
  const pendingMilestones = allMilestones.filter((m) => !tickedSet.has(m.id));

  const assessments =
    params.skillAssessments && params.skillAssessments.length > 0
      ? params.skillAssessments
      : buildInitialSkillAssessments(profile, roadmap);
  const skillGaps = analyzeSkillGaps(assessments, roadmap);
  const topSkill =
    skillGaps[0]?.skillName ?? roadmap.skills[0] ?? "Core Foundations";
  const secondSkill = skillGaps[1]?.skillName ?? roadmap.skills[1] ?? topSkill;

  const allCompleted = pendingMilestones.length === 0;
  const nextMilestone = pendingMilestones[0] ?? null;
  const secondMilestone = pendingMilestones[1] ?? nextMilestone;

  const hasExamConstraint = missedReasons.some(
    (m) => m.reason === "examinations"
  );
  const hasDifficultyConstraint = missedReasons.some(
    (m) => m.reason === "difficulty"
  );
  const budgetMinutes = Math.round(Math.max(0, profile.weeklyHours) * 60);
  const isTightBudget = budgetMinutes <= 210;

  const nextMilestoneTitle =
    nextMilestone?.title ?? "Capstone Portfolio Review & Extension";
  const secondMilestoneTitle =
    secondMilestone?.title ?? "Peer / Mentor Portfolio Feedback";

  const candidateTasks: WeeklyActionItem[] = [
    {
      id: "wk-1",
      title: allCompleted
        ? `Capstone Polish: ${roadmap.projectIdea.title}`
        : `Advance Milestone: ${nextMilestoneTitle}`,
      description: allCompleted
        ? "All roadmap milestones are complete! Refine your starter project write-up and prepare a 3-minute walkthrough."
        : hasDifficultyConstraint
          ? `Break "${nextMilestoneTitle}" into one beginner-friendly 30-minute starter step without rushing.`
          : `Take the primary concrete step toward "${nextMilestoneTitle}" using ${profile.budgetConstraint === "free-only" ? "100% free" : "free/low-cost"} tools.`,
      estimatedMinutes: isTightBudget ? 40 : 55,
      priority: "High",
      category: nextMilestone?.phase === "project" || allCompleted ? "Build" : "Explore",
      relatedSkill: nextMilestone?.relatedSkills[0] ?? topSkill,
      relatedMilestone: nextMilestoneTitle,
      suggestedDay: "Monday",
      completionCriteria:
        nextMilestone?.completionCriteria ??
        "Shared 1-page project summary with a teacher or peer.",
      reason: allCompleted
        ? "All roadmap milestones are complete—shifting to portfolio polish."
        : `Highest-priority uncompleted milestone (${completedMilestones.length}/${allMilestones.length} done so far).`,
    },
    {
      id: "wk-2",
      title: `Focused Skill Block: ${topSkill}`,
      description: `Practice one foundational concept in ${topSkill} (${skillGaps[0]?.learningTopics[0] ?? "core principles"}) and write 3 summary notes.`,
      estimatedMinutes: isTightBudget ? 45 : 60,
      priority: "High",
      category: "Learn",
      relatedSkill: topSkill,
      relatedMilestone: nextMilestoneTitle,
      suggestedDay: "Wednesday",
      completionCriteria: `Completed 1 guided module + 3 self-check questions in ${topSkill}.`,
      reason: `Addresses your highest-priority skill gap (${skillGaps[0]?.currentLevel ?? 1}/${skillGaps[0]?.targetLevel ?? 4}).`,
    },
    {
      id: "wk-3",
      title: `Starter Project Step: ${roadmap.projectIdea.title}`,
      description: `Complete one small checklist step of "${roadmap.projectIdea.title}" using ${roadmap.projectIdea.requiredTools[0] ?? "free tools"}.`,
      estimatedMinutes: isTightBudget ? 40 : 55,
      priority: "High",
      category: "Build",
      relatedSkill: secondSkill,
      relatedMilestone: roadmap.projectIdea.title,
      suggestedDay: "Friday",
      completionCriteria: "Completed 1 checklist item and tested it once.",
      reason: "Keeps practical hands-on building active alongside theory.",
    },
    {
      id: "wk-4",
      title: hasExamConstraint
        ? `Light Exam-Safe Practice in ${secondSkill}`
        : `Guided Practice Set: ${secondSkill}`,
      description: hasExamConstraint
        ? "Do a short 30-minute review connecting your school subjects to your career goal—keep energy for exams."
        : `Solve 5–8 beginner practice exercises in ${secondSkill} and note anything unclear.`,
      estimatedMinutes: isTightBudget ? 30 : 45,
      priority: "Medium",
      category: "Practice",
      relatedSkill: secondSkill,
      relatedMilestone: secondMilestoneTitle,
      suggestedDay: "Saturday",
      completionCriteria: "Completed short practice set and logged 1 takeaway.",
      reason: hasExamConstraint
        ? "Scaled down so school exam preparation stays stress-free."
        : "Reinforces secondary skill gap without overload.",
    },
    {
      id: "wk-5",
      title: "Weekly Reflection & Next Milestone Check",
      description:
        "Review what felt easy vs confusing this week, update your skill levels, and prep next week's focus.",
      estimatedMinutes: 25,
      priority: "Low",
      category: "Explore",
      relatedSkill: topSkill,
      relatedMilestone: secondMilestoneTitle,
      suggestedDay: "Sunday",
      completionCriteria:
        "Updated skill proficiency sliders and ticked completed tasks.",
      reason: "Builds consistent reflection so CareerPilot AI adapts accurately.",
    },
  ];

  const enforced = enforceWeeklyTimeBudget(candidateTasks, profile.weeklyHours);

  const agentTrace: AgentTraceStep[] = [
    {
      stage: "OBSERVE",
      summary: `Read ${profile.name}'s state: ${profile.weeklyHours} hrs/week, ${completedMilestones.length}/${allMilestones.length} milestones completed, ${career.title}.`,
    },
    {
      stage: "ANALYZE",
      summary: allCompleted
        ? `All ${allMilestones.length} roadmap milestones completed; focusing on portfolio polish & ${topSkill}.`
        : `Top skill gap: ${topSkill}; next pending milestone: "${nextMilestoneTitle}".${hasExamConstraint ? " Exam load reported." : ""}`,
    },
    {
      stage: "PRIORITIZE",
      summary: `Ranked tasks by milestone urgency and skill-gap severity within ${enforced.budgetMinutes} mins/week.`,
    },
    {
      stage: "PLAN",
      summary: `Generated ${enforced.items.length} actionable tasks (${enforced.totalPlannedMinutes} mins total).`,
    },
    {
      stage: "VALIDATE",
      summary: `Confirmed ${enforced.totalPlannedMinutes} mins <= ${enforced.budgetMinutes} mins budget and excluded ${completedMilestones.length} already completed milestones.`,
    },
    {
      stage: "EXPLAIN",
      summary: "Attached completion criteria and why-now rationale to every task.",
    },
    {
      stage: "ADAPT",
      summary:
        missedReasons.length > 0
          ? `Adjusted tone and load for reported constraint (${missedReasons[0].reason.replace("_", " ")}).`
          : "Ready to replan immediately if study hours or priorities shift.",
    },
    {
      stage: "CONFIRM",
      summary: "Plan active and synced across Dashboard, Roadmap, and Skills.",
    },
  ];

  const coachingNote = allCompleted
    ? `${profile.name}, you've completed all ${allMilestones.length} milestones on your ${career.title} roadmap! With ${profile.weeklyHours} hrs/week, use this week (${enforced.totalPlannedMinutes} mins planned) to polish your project portfolio and get mentor feedback.`
    : `${profile.name}, you've completed ${completedMilestones.length} of ${allMilestones.length} roadmap milestones for ${career.title}. With ${profile.weeklyHours} hrs/week${hasExamConstraint ? " and upcoming exams in mind" : ""}, focus first on "${nextMilestoneTitle}" and ${topSkill} (${enforced.totalPlannedMinutes} mins planned total).`;

  return {
    id: `week-${Date.now()}`,
    weekLabel: hasExamConstraint
      ? `Exam-Adjusted Week (${profile.weeklyHours} hrs budget)`
      : `Adaptive Week · ${profile.weeklyHours} hrs budget`,
    weeklyBudgetMinutes: enforced.budgetMinutes,
    totalPlannedMinutes: enforced.totalPlannedMinutes,
    coachingNote,
    agentTrace,
    actionItems: enforced.items,
  };
}
