import {
  CareerDNA,
  CareerDNADimension,
  CareerFitBreakdown,
  CareerPath,
  CareerReadinessIndex,
  CareerRoadmap,
  SkillAssessment,
  SkillGapItem,
  StudentProfile,
  VerifiedResource,
} from "./types";

const KEYWORD_GROUPS: Record<
  CareerDNADimension["key"],
  { label: string; meaning: string; keywords: string[] }
> = {
  analytical: {
    label: "Analytical",
    meaning:
      "Interest in patterns, numbers, logical reasoning, structured puzzles, and quantitative subjects.",
    keywords: [
      "math",
      "mathematics",
      "logic",
      "logical",
      "puzzle",
      "number",
      "physics",
      "data",
      "analytics",
      "economics",
      "finance",
      "research",
      "olympiad",
      "science",
      "problem",
    ],
  },
  technical: {
    label: "Technical",
    meaning:
      "Affinity for computers, coding, electronics, gadgets, robotics, and understanding how systems work.",
    keywords: [
      "code",
      "coding",
      "computer",
      "programming",
      "python",
      "c++",
      "app",
      "apps",
      "software",
      "ai",
      "gadget",
      "gadgets",
      "robotics",
      "electronics",
      "hardware",
      "smartphone",
      "tech",
      "engineering",
    ],
  },
  creativity: {
    label: "Creative",
    meaning:
      "Drive to design visual experiences, tell stories, invent original concepts, or craft user products.",
    keywords: [
      "design",
      "art",
      "arts",
      "visual",
      "creative",
      "drawing",
      "ui",
      "ux",
      "video",
      "story",
      "writing",
      "music",
      "media",
      "product",
      "architecture",
      "english",
    ],
  },
  social: {
    label: "Social & Leadership",
    meaning:
      "Energy gained from helping people, communicating ideas, collaborating in teams, or leading initiatives.",
    keywords: [
      "help",
      "helping",
      "people",
      "team",
      "teams",
      "collaborat",
      "lead",
      "leading",
      "communicat",
      "present",
      "teach",
      "medicine",
      "doctor",
      "health",
      "biology",
      "community",
      "business",
    ],
  },
  practical: {
    label: "Practical Builder",
    meaning:
      "Preference for hands-on experimentation, tinkering, building prototypes, and solving real-world problems.",
    keywords: [
      "hands-on",
      "tinker",
      "build",
      "building",
      "experiment",
      "project",
      "arduino",
      "fix",
      "gadget",
      "robot",
      "prototype",
      "lab",
      "real-world",
      "startup",
      "maker",
    ],
  },
  structuredLearning: {
    label: "Learning Readiness",
    meaning:
      "Consistency and self-directed momentum reflected by study time availability, habits, and learning preferences.",
    keywords: [
      "step-by-step",
      "structured",
      "focus",
      "deep",
      "practice",
      "video",
      "reading",
      "course",
      "quiz",
      "consistent",
      "curious",
      "self-paced",
    ],
  },
};

export function computeCareerDNA(profile: StudentProfile): CareerDNA {
  const combinedText = [
    profile.interests,
    profile.favouriteSubjects,
    profile.strengths,
    profile.existingSkills,
    profile.goals,
    profile.workStyle,
    profile.learningPreferences,
  ]
    .join(" ")
    .toLowerCase();

  const dimensions: CareerDNADimension[] = (
    Object.keys(KEYWORD_GROUPS) as CareerDNADimension["key"][]
  ).map((key) => {
    const config = KEYWORD_GROUPS[key];
    const matched = config.keywords.filter((kw) => combinedText.includes(kw));
    // Transparent deterministic formula: base 32 + 12 per matched keyword signal (capped at 96)
    let score = Math.min(96, 32 + matched.length * 11);

    if (key === "structuredLearning") {
      const hoursBonus = Math.min(25, Math.round((profile.weeklyHours || 5) * 2.5));
      score = Math.min(96, 40 + matched.length * 9 + hoursBonus);
    }

    return {
      key,
      label: config.label,
      score,
      meaning: config.meaning,
      signalsMatched: matched.slice(0, 4),
    };
  });

  const sorted = [...dimensions].sort((a, b) => b.score - a.score);
  const topTwo = sorted.slice(0, 2).map((d) => d.label);

  return {
    dimensions,
    summary: `Your responses highlight strongest alignment in ${topTwo.join(" and ")} dimensions, with ${profile.weeklyHours} hrs/week available for steady learning.`,
    disclaimer:
      "Career DNA is a transparent reflection of the interests, subjects, and habits you entered—not a scientifically validated aptitude or psychometric test.",
  };
}

/**
 * Documented, consistent methodology for career match scoring (0-100):
 * - Subject alignment (30%): overlap between career skills/pathway and student's favourite subjects
 * - Interest alignment (30%): overlap with student's stated interests & goals
 * - Strength alignment (25%): overlap with student's strengths & work style
 * - Feasibility & budget alignment (15%): suitability for budget constraint & weekly study hours
 */
export function computeCareerMatchScore(
  profile: StudentProfile,
  career: Pick<
    CareerPath,
    | "title"
    | "description"
    | "whyItFits"
    | "recommendedStreamDegree"
    | "keySkills"
    | "matchedSignals"
  >
): { fitScore: number; fitBreakdown: CareerFitBreakdown } {
  const tokenize = (s: string) =>
    s
      .toLowerCase()
      .split(/[^a-z0-9+]+/)
      .filter((w) => w.length >= 3);

  const careerTokens = new Set(
    tokenize(
      [
        career.title,
        career.description,
        career.whyItFits,
        career.recommendedStreamDegree,
        career.keySkills.join(" "),
        (career.matchedSignals || []).join(" "),
      ].join(" ")
    )
  );

  const overlapScore = (sourceText: string, base: number) => {
    const tokens = tokenize(sourceText);
    if (tokens.length === 0) return base;
    const hits = tokens.filter((t) => careerTokens.has(t)).length;
    const ratio = hits / Math.min(tokens.length, 6);
    return Math.min(98, Math.round(base + ratio * (95 - base)));
  };

  const subjectAlignment = overlapScore(profile.favouriteSubjects, 58);
  const interestAlignment = overlapScore(
    `${profile.interests} ${profile.goals}`,
    60
  );
  const strengthAlignment = overlapScore(
    `${profile.strengths} ${profile.workStyle}`,
    58
  );

  let feasibilityAndBudget = 78;
  if (profile.weeklyHours >= 6) feasibilityAndBudget += 10;
  if (profile.budgetConstraint === "free-only" || profile.budgetConstraint === "low-cost") {
    const text = `${career.recommendedStreamDegree} ${career.description}`.toLowerCase();
    if (text.includes("nptel") || text.includes("government") || text.includes("b.tech") || text.includes("b.sc") || text.includes("self")) {
      feasibilityAndBudget += 6;
    }
  }
  feasibilityAndBudget = Math.min(96, feasibilityAndBudget);

  const fitScore = Math.round(
    subjectAlignment * 0.3 +
      interestAlignment * 0.3 +
      strengthAlignment * 0.25 +
      feasibilityAndBudget * 0.15
  );

  return {
    fitScore,
    fitBreakdown: {
      subjectAlignment,
      interestAlignment,
      strengthAlignment,
      feasibilityAndBudget,
      methodologyNote:
        "Calculated transparently from your profile: Subjects (30%) + Interests & Goals (30%) + Strengths & Work Style (25%) + Study Time & Budget Feasibility (15%).",
    },
  };
}

/**
 * Curated registry of verified free/open educational platforms.
 * Never fabricates deep links to unverified pages.
 */
const VERIFIED_RESOURCE_CATALOG: Array<{
  keywords: string[];
  resource: VerifiedResource;
  topics: string[];
}> = [
  {
    keywords: ["python", "programming", "coding", "c /", "c++", "software", "dsa", "data structures"],
    resource: {
      title: "CS50x: Introduction to Computer Science (Free Audit)",
      provider: "Harvard / edX",
      url: "https://cs50.harvard.edu/x/",
      cost: "Free",
    },
    topics: ["Variables & control flow", "Functions & arrays", "Problem decomposition"],
  },
  {
    keywords: ["python"],
    resource: {
      title: "The Official Python Tutorial",
      provider: "Python Software Foundation",
      url: "https://docs.python.org/3/tutorial/",
      cost: "Free",
    },
    topics: ["Lists, dictionaries & loops", "File I/O", "Writing small CLI scripts"],
  },
  {
    keywords: ["arduino", "esp32", "microcontroller", "embedded", "circuit", "hardware", "iot", "robotics"],
    resource: {
      title: "Tinkercad Circuits (Free Browser Simulator)",
      provider: "Autodesk Tinkercad",
      url: "https://www.tinkercad.com/",
      cost: "Free",
    },
    topics: ["Virtual breadboarding", "Digital I/O & sensors", "PWM & servo simulation"],
  },
  {
    keywords: ["arduino", "esp32", "embedded", "firmware", "microcontroller"],
    resource: {
      title: "Arduino Official Documentation & Built-in Guides",
      provider: "Arduino",
      url: "https://docs.arduino.cc/",
      cost: "Free",
    },
    topics: ["Pin modes & serial monitor", "Reading analog sensors", "Basic C++ sketch structure"],
  },
  {
    keywords: ["math", "maths", "calculus", "algebra", "statistics", "probability", "physics", "biology", "chemistry"],
    resource: {
      title: "Khan Academy Maths & Science Foundations",
      provider: "Khan Academy",
      url: "https://www.khanacademy.org/",
      cost: "Free",
    },
    topics: ["Core Class 11–12 problem sets", "Visual intuition", "Timed concept checks"],
  },
  {
    keywords: ["ncert", "pcm", "pcb", "board", "entrance", "jee", "neet", "cuet"],
    resource: {
      title: "NCERT Official Textbooks (Free Digital Access)",
      provider: "NCERT India",
      url: "https://ncert.nic.in/textbook.php",
      cost: "Free",
    },
    topics: ["Chapter fundamentals", "End-of-chapter exercises", "Concept clarity"],
  },
  {
    keywords: ["nptel", "electronics", "embedded", "ai", "machine learning", "economics", "finance", "engineering"],
    resource: {
      title: "NPTEL / SWAYAM Free Indian University Courses",
      provider: "IITs & Ministry of Education",
      url: "https://nptel.ac.in/",
      cost: "Free",
    },
    topics: ["Introductory lecture modules", "Weekly practice assignments", "Domain vocabulary"],
  },
  {
    keywords: ["web", "html", "css", "javascript", "typescript", "react", "frontend"],
    resource: {
      title: "MDN Web Docs — Learn Web Development",
      provider: "Mozilla MDN",
      url: "https://developer.mozilla.org/",
      cost: "Free",
    },
    topics: ["Semantic HTML & CSS layout", "JavaScript DOM basics", "Accessibility fundamentals"],
  },
  {
    keywords: ["web", "javascript", "python", "data", "sql", "git"],
    resource: {
      title: "freeCodeCamp Self-Paced Curriculum",
      provider: "freeCodeCamp",
      url: "https://www.freecodecamp.org/",
      cost: "Free",
    },
    topics: ["Interactive coding exercises", "Hands-on mini projects", "Version control habits"],
  },
];

export function getVerifiedResourcesForSkill(skillName: string): {
  resources: VerifiedResource[];
  learningTopics: string[];
} {
  const lower = skillName.toLowerCase();
  const matchedEntries = VERIFIED_RESOURCE_CATALOG.filter((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );

  if (matchedEntries.length === 0) {
    return {
      resources: [
        {
          title: `Self-study topic: ${skillName} fundamentals & real-world examples`,
          provider: "Guided Learning Topic (No external link needed)",
          topicOnly: `Search SWAYAM or NCERT/open courseware for introductory ${skillName} modules and summarize 3 key takeaways.`,
          cost: "Free",
        },
      ],
      learningTopics: [
        `Core terminology and principles of ${skillName}`,
        `One guided beginner exercise in ${skillName}`,
        `Documenting what you built or learned`,
      ],
    };
  }

  const seenUrls = new Set<string>();
  const resources: VerifiedResource[] = [];
  const topicSet = new Set<string>();

  for (const entry of matchedEntries) {
    const url = entry.resource.url;
    if (url && url.startsWith("https://") && !seenUrls.has(url)) {
      seenUrls.add(url);
      resources.push(entry.resource);
    }
    entry.topics.forEach((t) => topicSet.add(t));
  }

  return {
    resources: resources.slice(0, 3),
    learningTopics: Array.from(topicSet).slice(0, 4),
  };
}

export function buildInitialSkillAssessments(
  profile: StudentProfile | null,
  roadmap: CareerRoadmap | null
): SkillAssessment[] {
  if (!roadmap) return [];
  const existingText = [
    profile?.existingSkills ?? "",
    profile?.favouriteSubjects ?? "",
    profile?.strengths ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return roadmap.skills.map((skillName) => {
    const words = skillName
      .toLowerCase()
      .split(/[^a-z0-9+]+/)
      .filter((w) => w.length >= 3);
    const hasFamiliarity = words.some((w) => existingText.includes(w));
    return {
      skillName,
      currentLevel: hasFamiliarity ? 2 : 1,
      targetLevel: 4,
    };
  });
}

export function analyzeSkillGaps(
  assessments: SkillAssessment[],
  roadmap: CareerRoadmap | null
): SkillGapItem[] {
  if (!roadmap) return [];
  const allMilestones = [
    ...roadmap.shortTermMilestones,
    ...roadmap.longTermMilestones,
  ];

  const items: SkillGapItem[] = roadmap.skills.map((skillName, index) => {
    const existing = assessments.find(
      (a) => a.skillName.toLowerCase() === skillName.toLowerCase()
    );
    const currentLevel = existing?.currentLevel ?? 1;
    const targetLevel = existing?.targetLevel ?? 4;
    const gap = Math.max(0, targetLevel - currentLevel);

    const priority: SkillGapItem["priority"] =
      gap >= 3 ? "High" : gap === 2 ? "Medium" : "Low";

    const skillWords = skillName
      .toLowerCase()
      .split(/[^a-z0-9+]+/)
      .filter((w) => w.length >= 3);
    const relatedMilestoneIds = allMilestones
      .filter((m) =>
        m.relatedSkills.some((rs) =>
          skillWords.some((sw) => rs.toLowerCase().includes(sw))
        )
      )
      .map((m) => m.id);

    const { resources, learningTopics } = getVerifiedResourcesForSkill(skillName);

    return {
      skillName,
      currentLevel,
      targetLevel,
      gap,
      priority,
      sequenceOrder: index + 1,
      relatedMilestoneIds,
      learningTopics,
      resources,
    };
  });

  // Sort by highest gap first, then roadmap order
  return items
    .sort((a, b) => b.gap - a.gap || a.sequenceOrder - b.sequenceOrder)
    .map((item, idx) => ({ ...item, sequenceOrder: idx + 1 }));
}

/**
 * Career Readiness Index (Transparent Learning-Progress Metric):
 * - Skill development: 50% (ratio of sum(currentLevel / targetLevel) across skills, normalized 0-100)
 * - Roadmap completion: 30% (completed milestones / total milestones * 100)
 * - Practical project progress: 20% (completed project checklist items / total checklist items * 100)
 */
export function computeCareerReadiness(params: {
  skillAssessments: SkillAssessment[];
  roadmap: CareerRoadmap | null;
  tickedMilestones: string[];
  completedProjectChecklist: string[];
}): CareerReadinessIndex {
  const { skillAssessments, roadmap, tickedMilestones, completedProjectChecklist } =
    params;

  let skillScore = 0;
  if (skillAssessments.length > 0) {
    const ratios = skillAssessments.map((s) => {
      const target = Math.max(1, s.targetLevel);
      return Math.min(1, Math.max(0, s.currentLevel / target));
    });
    skillScore = Math.round(
      (ratios.reduce((sum, r) => sum + r, 0) / ratios.length) * 100
    );
  }

  let roadmapScore = 0;
  if (roadmap) {
    const allMilestones = [
      ...roadmap.shortTermMilestones,
      ...roadmap.longTermMilestones,
    ];
    if (allMilestones.length > 0) {
      const doneCount = allMilestones.filter((m) =>
        tickedMilestones.includes(m.id)
      ).length;
      roadmapScore = Math.round((doneCount / allMilestones.length) * 100);
    }
  }

  let projectScore = 0;
  if (roadmap?.projectIdea?.checklist?.length) {
    const checklistIds = new Set(roadmap.projectIdea.checklist.map((c) => c.id));
    const doneProject = completedProjectChecklist.filter((id) =>
      checklistIds.has(id)
    ).length;
    projectScore = Math.round(
      (doneProject / roadmap.projectIdea.checklist.length) * 100
    );
  }

  const totalScore = Math.round(
    skillScore * 0.5 + roadmapScore * 0.3 + projectScore * 0.2
  );

  return {
    totalScore,
    skillScore,
    roadmapScore,
    projectScore,
    formulaText:
      "50% Skill Development + 30% Roadmap Milestones + 20% Practical Project Progress",
    disclaimer:
      "Learning-progress indicator only—tracks your self-assessed skills, ticked milestones, and project steps, not a prediction of admissions, jobs, or salary.",
  };
}
