export type BudgetConstraint = "free-only" | "low-cost" | "flexible";

export type DataSourceKind =
  | "gemini"
  | "saved-ai"
  | "demo-ravi"
  | "local-fallback";

export type MissedReason =
  | "examinations"
  | "lack_of_time"
  | "difficulty"
  | "unavailable_resources"
  | "custom";

export interface StudentProfile {
  name: string;
  age?: number;
  city: string;
  state?: string;
  grade: string; // Education level e.g. "Class 10 Completed", "Class 11–12", "College / Diploma"
  interests: string;
  favouriteSubjects: string;
  strengths: string;
  existingSkills: string;
  goals: string; // Career aspirations
  workStyle: string;
  learningPreferences: string;
  weeklyHours: number; // e.g., 7 for Ravi
  budgetConstraint: BudgetConstraint;
  isDemo?: boolean;
}

export interface CareerDNADimension {
  key:
    | "analytical"
    | "technical"
    | "creativity"
    | "social"
    | "practical"
    | "structuredLearning";
  label: string;
  score: number; // 0-100
  meaning: string;
  signalsMatched: string[];
}

export interface CareerDNA {
  dimensions: CareerDNADimension[];
  summary: string;
  disclaimer: string;
}

export interface CareerFitBreakdown {
  subjectAlignment: number; // 0-100
  interestAlignment: number; // 0-100
  strengthAlignment: number; // 0-100
  feasibilityAndBudget: number; // 0-100
  methodologyNote: string;
}

export interface CareerPath {
  id: string;
  title: string;
  description: string;
  whyItFits: string;
  matchedSignals: string[];
  recommendedStreamDegree: string;
  alternativePathways: string[];
  keySkills: string[]; // 3-5 foundational skills
  potentialChallenges: string[];
  immediateNextAction: string;
  fitScore: number; // Transparently calculated 0-100
  fitBreakdown?: CareerFitBreakdown;
  marketContextNote: string; // Qualified general Indian market context (no guarantees)
}

export type MilestonePhase =
  | "immediate"
  | "short-term"
  | "skills"
  | "project"
  | "higher-ed"
  | "long-term";

export interface RoadmapMilestone {
  id: string;
  phase: MilestonePhase;
  title: string;
  timeframe: string;
  description: string;
  estimatedEffort: string;
  relatedSkills: string[];
  prerequisites: string[];
  completionCriteria: string;
}

export interface ProjectChecklistItem {
  id: string;
  label: string;
}

export interface PracticalProject {
  id: string;
  title: string;
  realWorldProblem: string;
  difficulty: "Beginner" | "Intermediate";
  requiredTools: string[];
  estimatedDuration: string;
  implementationSteps: string[];
  checklist: ProjectChecklistItem[];
  expectedOutcomes: string[];
}

export interface CareerRoadmap {
  careerId: string;
  careerTitle: string;
  summary: string;
  shortTermMilestones: RoadmapMilestone[];
  longTermMilestones: RoadmapMilestone[];
  skills: string[];
  certifications: string[];
  projectIdea: PracticalProject;
}

export interface SkillAssessment {
  skillName: string;
  currentLevel: number; // 1-5 self-reported
  targetLevel: number; // 1-5 target for beginner/foundation readiness
}

export interface VerifiedResource {
  title: string;
  provider: string;
  url?: string; // Verified curated URL only; omitted if topic-only
  topicOnly?: string;
  cost: "Free" | "Free Audit / Low-cost";
}

export interface SkillGapItem {
  skillName: string;
  currentLevel: number;
  targetLevel: number;
  gap: number;
  priority: "High" | "Medium" | "Low";
  sequenceOrder: number;
  relatedMilestoneIds: string[];
  learningTopics: string[];
  resources: VerifiedResource[];
}

export interface CareerReadinessIndex {
  totalScore: number; // 0-100
  skillScore: number; // 0-100 (50% weight)
  roadmapScore: number; // 0-100 (30% weight)
  projectScore: number; // 0-100 (20% weight)
  formulaText: string;
  disclaimer: string;
}

export type ActionCategory = "Learn" | "Build" | "Explore" | "Practice";
export type ActionPriority = "High" | "Medium" | "Low";

export interface WeeklyActionItem {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  priority: ActionPriority;
  category: ActionCategory;
  relatedSkill: string;
  relatedMilestone: string;
  suggestedDay: string;
  completionCriteria: string;
  reason: string;
}

export interface AgentTraceStep {
  stage:
    | "OBSERVE"
    | "ANALYZE"
    | "PRIORITIZE"
    | "PLAN"
    | "VALIDATE"
    | "EXPLAIN"
    | "ADAPT"
    | "CONFIRM";
  summary: string;
}

export interface WeeklyPlan {
  id: string;
  weekLabel: string;
  weeklyBudgetMinutes: number;
  totalPlannedMinutes: number;
  coachingNote: string;
  agentTrace: AgentTraceStep[];
  actionItems: WeeklyActionItem[];
}

export interface NextBestAction {
  id: string;
  title: string;
  whyItMatters: string;
  estimatedMinutes: number;
  relatedSkill: string;
  relatedMilestone: string;
  expectedOutcome: string;
  sourceTaskId?: string;
  sourceMilestoneId?: string;
}

export interface PostponedTaskInfo {
  task: WeeklyActionItem;
  why: string;
}

export interface ReplanProposal {
  id: string;
  createdAt: string;
  previousHours: number;
  updatedHours: number;
  reason: MissedReason;
  reasonNote: string;
  completedTasksPreserved: WeeklyActionItem[];
  completedMilestonesPreserved: string[];
  tasksRetained: WeeklyActionItem[];
  tasksPostponed: PostponedTaskInfo[];
  newlyRecommendedTasks: WeeklyActionItem[];
  proposedPlan: WeeklyPlan;
  explanationSummary: string[];
  agentTrace: AgentTraceStep[];
  source: DataSourceKind;
}

export interface RoadmapAdaptationProposal {
  id: string;
  reason: string;
  preservedCompletedMilestones: string[];
  addedMilestones: RoadmapMilestone[];
  updatedMilestones: RoadmapMilestone[];
  proposedRoadmap: CareerRoadmap;
  explanation: string;
}

export type SimulationScenarioType =
  | "reduce_time"
  | "switch_career"
  | "alt_pathway"
  | "low_cost";

export interface FutureSimulationResult {
  scenarioType: SimulationScenarioType;
  title: string;
  currentPathwaySummary: string;
  proposedAlternativeSummary: string;
  whatChanges: string[];
  whatRemainsUnchanged: string[];
  advantages: string[];
  challenges: string[];
  recommendedNextAction: string;
  projectedWeeklyHours?: number;
  proposedBudgetConstraint?: BudgetConstraint;
  proposedCareer?: CareerPath;
  disclaimer: string;
}

export interface ProgressLogEntry {
  id: string;
  timestamp: string;
  type:
    | "profile"
    | "career"
    | "milestone"
    | "skill"
    | "project"
    | "task"
    | "replan"
    | "simulator";
  summary: string;
}

export interface MissedTaskReport {
  taskId: string;
  taskTitle: string;
  reason: MissedReason;
  note?: string;
  reportedAt: string;
}

export interface CareerOSState {
  version: number;
  profile: StudentProfile | null;
  careers: CareerPath[];
  careersSource: DataSourceKind | null;
  selectedCareer: CareerPath | null;
  roadmap: CareerRoadmap | null;
  roadmapSource: DataSourceKind | null;
  tickedMilestones: string[];
  skillAssessments: SkillAssessment[];
  completedProjectChecklist: string[];
  weeklyPlan: WeeklyPlan | null;
  weeklyPlanSource: DataSourceKind | null;
  tickedWeeklyItems: string[];
  postponedActionIds: string[];
  missedTaskReports: MissedTaskReport[];
  previousWeeklyPlans: WeeklyPlan[];
  pendingReplanProposal: ReplanProposal | null;
  recentProgress: ProgressLogEntry[];
  theme: "light" | "dark";
}
