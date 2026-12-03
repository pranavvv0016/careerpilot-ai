import { z } from "zod";

export const BudgetConstraintSchema = z.enum([
  "free-only",
  "low-cost",
  "flexible",
]);

export const MissedReasonSchema = z.enum([
  "examinations",
  "lack_of_time",
  "difficulty",
  "unavailable_resources",
  "custom",
]);

export const StudentProfileSchema = z.object({
  name: z.string().trim().min(1).max(80),
  age: z.number().int().min(11).max(30).optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().max(80).optional(),
  grade: z.string().trim().min(1).max(80),
  interests: z.string().trim().min(1).max(400),
  favouriteSubjects: z.string().trim().min(1).max(300),
  strengths: z.string().trim().min(1).max(300),
  existingSkills: z.string().trim().max(300).default(""),
  goals: z.string().trim().min(1).max(400),
  workStyle: z.string().trim().min(1).max(300),
  learningPreferences: z.string().trim().max(300).default("Hands-on projects and short videos"),
  weeklyHours: z.number().min(1).max(40).default(7),
  budgetConstraint: BudgetConstraintSchema.default("low-cost"),
  isDemo: z.boolean().optional(),
});

export const CareerPathGeminiSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(500),
  whyItFits: z.string().trim().min(10).max(500),
  matchedSignals: z.array(z.string().trim().min(1).max(80)).min(2).max(5),
  recommendedStreamDegree: z.string().trim().min(5).max(240),
  alternativePathways: z.array(z.string().trim().min(3).max(200)).min(1).max(4),
  keySkills: z.array(z.string().trim().min(2).max(80)).min(3).max(5),
  potentialChallenges: z.array(z.string().trim().min(4).max(200)).min(1).max(4),
  immediateNextAction: z.string().trim().min(5).max(200),
  marketContextNote: z.string().trim().min(5).max(250),
});

export const DiscoverGeminiPayloadSchema = z.object({
  careers: z.array(CareerPathGeminiSchema).length(3),
});

export const MilestonePhaseSchema = z.enum([
  "immediate",
  "short-term",
  "skills",
  "project",
  "higher-ed",
  "long-term",
]);

export const RoadmapMilestoneSchema = z.object({
  id: z.string().trim().min(1).max(60),
  phase: MilestonePhaseSchema,
  title: z.string().trim().min(2).max(160),
  timeframe: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(400),
  estimatedEffort: z.string().trim().min(2).max(60),
  relatedSkills: z.array(z.string().trim().min(1).max(80)).min(1).max(5),
  prerequisites: z.array(z.string().trim().min(1).max(120)).max(4),
  completionCriteria: z.string().trim().min(4).max(240),
});

export const PracticalProjectSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(3).max(140),
  realWorldProblem: z.string().trim().min(10).max(400),
  difficulty: z.enum(["Beginner", "Intermediate"]),
  requiredTools: z.array(z.string().trim().min(1).max(80)).min(1).max(6),
  estimatedDuration: z.string().trim().min(2).max(60),
  implementationSteps: z.array(z.string().trim().min(4).max(240)).min(3).max(6),
  checklist: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(40),
        label: z.string().trim().min(3).max(160),
      })
    )
    .min(3)
    .max(6),
  expectedOutcomes: z.array(z.string().trim().min(4).max(200)).min(2).max(5),
});

export const CareerRoadmapSchema = z.object({
  careerId: z.string().trim().min(1).max(80).default("custom-career"),
  careerTitle: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(10).max(500),
  shortTermMilestones: z.array(RoadmapMilestoneSchema).min(3).max(6),
  longTermMilestones: z.array(RoadmapMilestoneSchema).min(2).max(5),
  skills: z.array(z.string().trim().min(2).max(80)).min(4).max(8),
  certifications: z.array(z.string().trim().min(3).max(160)).min(2).max(5),
  projectIdea: PracticalProjectSchema,
});

export const WeeklyActionItemSchema = z.object({
  id: z.string().trim().min(1).max(60),
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(5).max(320),
  estimatedMinutes: z.number().int().min(10).max(180),
  priority: z.enum(["High", "Medium", "Low"]),
  category: z.enum(["Learn", "Build", "Explore", "Practice"]),
  relatedSkill: z.string().trim().min(1).max(80),
  relatedMilestone: z.string().trim().min(1).max(160),
  suggestedDay: z.string().trim().min(2).max(40),
  completionCriteria: z.string().trim().min(4).max(220),
  reason: z.string().trim().min(4).max(240),
});

export const WeeklyPlanGeminiSchema = z.object({
  weekLabel: z.string().trim().min(3).max(80),
  coachingNote: z.string().trim().min(10).max(500),
  actionItems: z.array(WeeklyActionItemSchema).min(1).max(5),
});

export const ReplanGeminiSchema = z.object({
  weekLabel: z.string().trim().min(3).max(80),
  coachingNote: z.string().trim().min(10).max(500),
  explanationSummary: z.array(z.string().trim().min(5).max(250)).min(2).max(5),
  postponedNotes: z
    .array(
      z.object({
        taskId: z.string().trim().min(1).max(60),
        why: z.string().trim().min(4).max(200),
      })
    )
    .max(6),
  actionItems: z.array(WeeklyActionItemSchema).min(1).max(5),
});

export const DiscoverRequestSchema = z.object({
  profile: StudentProfileSchema,
});

export const RoadmapRequestSchema = z.object({
  profile: StudentProfileSchema,
  career: z.object({
    id: z.string().trim().min(1).max(80),
    title: z.string().trim().min(2).max(140),
    recommendedStreamDegree: z.string().trim().max(240).default(""),
    keySkills: z.array(z.string().trim().max(80)).max(6).default([]),
  }),
  tickedMilestones: z.array(z.string().max(60)).max(30).optional(),
  adaptationReason: z.string().trim().max(300).optional(),
});

export const WeeklyPlanRequestSchema = z.object({
  profile: StudentProfileSchema,
  career: z.object({
    id: z.string().trim().min(1).max(80),
    title: z.string().trim().min(2).max(140),
    recommendedStreamDegree: z.string().trim().max(240).default(""),
  }),
  roadmap: CareerRoadmapSchema,
  tickedMilestones: z.array(z.string().max(60)).max(30).default([]),
  completedWeeklyTaskIds: z.array(z.string().max(60)).max(20).default([]),
  missedReasons: z
    .array(
      z.object({
        taskTitle: z.string().max(160),
        reason: MissedReasonSchema,
        note: z.string().max(240).optional(),
      })
    )
    .max(10)
    .default([]),
  skillAssessments: z
    .array(
      z.object({
        skillName: z.string().max(80),
        currentLevel: z.number().min(1).max(5),
        targetLevel: z.number().min(1).max(5),
      })
    )
    .max(12)
    .default([]),
  completedProjectChecklist: z.array(z.string().max(60)).max(12).default([]),
});

export const ReplanRequestSchema = z.object({
  profile: StudentProfileSchema,
  career: z.object({
    id: z.string().trim().min(1).max(80),
    title: z.string().trim().min(2).max(140),
  }),
  roadmap: CareerRoadmapSchema,
  tickedMilestones: z.array(z.string().max(60)).max(30).default([]),
  previousPlan: WeeklyPlanGeminiSchema.extend({
    id: z.string().max(60).optional(),
    weeklyBudgetMinutes: z.number().min(30).max(2400).optional(),
  }),
  completedWeeklyTaskIds: z.array(z.string().max(60)).max(20).default([]),
  newWeeklyHours: z.number().min(1).max(40),
  reason: MissedReasonSchema,
  reasonNote: z.string().trim().max(300).default(""),
});

/**
 * Strips control chars and prompt-injection delimiters from untrusted user text
 * before embedding inside `<student_input>` blocks.
 */
export function sanitizeUserText(input: string, maxLen = 350): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/<\/?student_input>/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}
