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
  SkillAssessment,
  StudentProfile,
  WeeklyActionItem,
  WeeklyPlan,
} from "./types";

interface CareerTemplate {
  id: string;
  title: string;
  keywords: string[];
  description: string;
  recommendedStreamDegree: string;
  alternativePathways: string[];
  keySkills: string[];
  potentialChallenges: string[];
  immediateNextAction: string;
  marketContextNote: string;
  projectTemplate: {
    title: string;
    problem: string;
    tools: string[];
    steps: string[];
    checklist: string[];
    outcomes: string[];
  };
  certifications: string[];
}

const CAREER_CATALOG: CareerTemplate[] = [
  {
    id: "software-ai-engineer",
    title: "Software & AI Product Engineer",
    keywords: [
      "math",
      "computer",
      "coding",
      "app",
      "software",
      "ai",
      "python",
      "logic",
      "tech",
      "puzzle",
      "startup",
    ],
    description:
      "Build web applications, mobile tools, and AI-assisted software solving everyday problems for millions of users.",
    recommendedStreamDegree:
      "Class 11–12: Science (PCM + CS) → B.Tech in Computer Science (CSE) or AI & Data Science",
    alternativePathways: [
      "Class 11–12 (Any stream with Maths) → BCA + MCA or B.Sc. Computer Science",
      "IIT Madras BS in Data Science & Applications (flexible online pathway)",
    ],
    keySkills: [
      "Python & Problem Solving",
      "Web Development (HTML/CSS/JS)",
      "Data Structures & Logic",
      "Git & Linear Algebra Basics",
    ],
    potentialChallenges: [
      "High competition; consistent hands-on projects matter more than rote certificates.",
      "Requires balancing board exam preparation with steady weekly coding practice.",
    ],
    immediateNextAction:
      "Write and run 3 tiny Python programs in a free browser editor this week.",
    marketContextNote:
      "General Indian context: Software & AI engineering has broad demand across tech hubs, though hiring outcomes depend on verified skills and degrees—nothing is guaranteed.",
    projectTemplate: {
      title: "Student Study Planner & Quiz Web Helper",
      problem:
        "Students struggle to organize revision topics and quick self-quizzes without distracting paid apps.",
      tools: [
        "Python or HTML/CSS/JavaScript",
        "freeCodeCamp / Browser Sandbox (Free)",
        "GitHub Free Account",
      ],
      steps: [
        "Define 3 core features: subject list, timer, and 5-question topic quiz.",
        "Build the interactive script or static web page using free browser tools.",
        "Test it with 2 classmates or family members and fix usability bugs.",
        "Write a clear README explaining what problem it solves and what you learned.",
      ],
      checklist: [
        "Sketch inputs and outputs on paper",
        "Implement core logic and test 5 sample inputs",
        "Add simple progress summary output",
        "Publish code or write up 1-page project reflection",
      ],
      outcomes: [
        "Turn programming syntax into a usable tool",
        "Practice breaking a real problem into small logical functions",
      ],
    },
    certifications: [
      "CS50x: Introduction to Computer Science (Free Audit)",
      "NPTEL / SWAYAM: Programming, Data Structures and Algorithms using Python",
      "freeCodeCamp Responsive Web Design / Python Foundations",
    ],
  },
  {
    id: "embedded-iot-engineer",
    title: "Embedded Systems & Robotics Engineer",
    keywords: [
      "gadget",
      "robotics",
      "electronics",
      "hardware",
      "physics",
      "arduino",
      "smartphones",
      "tinker",
      "hands-on",
      "math",
    ],
    description:
      "Combine electronics, physics, and C/Python programming to design smart hardware devices, sensors, and robotics.",
    recommendedStreamDegree:
      "Class 11–12: Science (PCM) → B.Tech in Electronics & Communication (ECE) or Mechatronics",
    alternativePathways: [
      "Polytechnic Diploma in Electronics / Robotics → Lateral-entry B.Tech",
      "B.Sc. Electronics / Physics → M.Sc. Embedded Systems",
    ],
    keySkills: [
      "C / Embedded C & Python",
      "Microcontrollers (Arduino / ESP32)",
      "Circuit Simulation & Sensors",
      "Applied Mathematics & Physics",
    ],
    potentialChallenges: [
      "Requires comfort with both Physics circuits and low-level C syntax.",
      "Physical components cost money—start with 100% free virtual circuit simulators.",
    ],
    immediateNextAction:
      "Simulate your first virtual Arduino LED circuit for free in Tinkercad Circuits.",
    marketContextNote:
      "General Indian context: Electronics, EV, and semiconductor ecosystems are growing in cities like Hyderabad and Bengaluru; outcomes depend on hands-on capability and education.",
    projectTemplate: {
      title: "Smart Study Desk Pomodoro & Light Monitor (Virtual-First)",
      problem:
        "Students studying late often strain their eyes in dim lighting and lose track of break intervals.",
      tools: [
        "Autodesk Tinkercad Circuits (Free Browser Simulator)",
        "Arduino Uno Virtual Board",
        "LDR Light Sensor + LEDs + C Sketch",
      ],
      steps: [
        "Wire a virtual Arduino Uno with an LDR sensor and 2 indicator LEDs in Tinkercad.",
        "Read analog light sensor values and print them to the Serial Monitor.",
        "Trigger a low-light alert LED when room brightness drops below threshold.",
        "Add a 25-minute Pomodoro timer loop and document your circuit.",
      ],
      checklist: [
        "Set up Tinkercad virtual circuit with Arduino & LDR",
        "Read and print light sensor values to Serial Monitor",
        "Implement low-light warning threshold logic",
        "Add Pomodoro study timer + demo test notes",
      ],
      outcomes: [
        "Understand analog sensors and digital output pins",
        "Build a zero-cost virtual hardware prototype",
      ],
    },
    certifications: [
      "NPTEL: Introduction to Embedded Systems",
      "CS50x: Introduction to Computer Science (Free Audit)",
      "SWAYAM Basic Electronics & Digital Logic",
    ],
  },
  {
    id: "data-science-analyst",
    title: "Data Analyst & Quantitative Problem Solver",
    keywords: [
      "math",
      "numbers",
      "data",
      "economics",
      "analytics",
      "statistics",
      "research",
      "finance",
      "business",
      "logic",
    ],
    description:
      "Analyze real-world datasets, uncover patterns with statistics and Python, and help teams make evidence-based decisions.",
    recommendedStreamDegree:
      "Class 11–12: PCM or Commerce with Mathematics → B.Tech (Data Science) / B.Sc. Statistics / B.A. Economics (Hons)",
    alternativePathways: [
      "B.Com (Hons) / BBA + Python & SQL Data Analytics Foundations",
      "IIT Madras BS in Data Science & Applications",
    ],
    keySkills: [
      "Statistics & Probability",
      "Python & Spreadsheets",
      "Data Visualization & Storytelling",
      "Structured Critical Thinking",
    ],
    potentialChallenges: [
      "Requires strong comfort with Mathematics and explaining insights clearly to non-technical people.",
      "Avoid rushing into complex ML before mastering basic averages, charts, and SQL/CSV handling.",
    ],
    immediateNextAction:
      "Analyze a small cricket, weather, or school study dataset in Google Sheets and create 2 charts.",
    marketContextNote:
      "General Indian context: Data literacy is valued across tech, finance, healthcare, and public policy, with entry roles relying on demonstrable analytical projects.",
    projectTemplate: {
      title: "Local Weather & Study Habit Insights Notebook",
      problem:
        "Raw numbers in spreadsheets rarely help students see how sleep, study hours, and mock test scores relate.",
      tools: [
        "Google Sheets or LibreOffice Calc (Free)",
        "Python + CSV Module (Free)",
        "Khan Academy Statistics Reference",
      ],
      steps: [
        "Create a clean 14-day anonymized study & mood log table.",
        "Calculate weekly averages, trends, and category totals using formulas or Python.",
        "Generate 2 clear bar/line charts highlighting your strongest focus days.",
        "Summarize 3 actionable takeaways in plain language.",
      ],
      checklist: [
        "Collect or create clean 14-row structured CSV/sheet",
        "Compute summary metrics (mean, min, max, total)",
        "Build 2 clear visual charts with labels",
        "Write a 3-bullet insight summary",
      ],
      outcomes: [
        "Learn spreadsheet/Python data cleaning and visual storytelling",
        "Practice turning numbers into clear decisions",
      ],
    },
    certifications: [
      "NPTEL: Introduction to Data Analytics / Statistics",
      "Khan Academy Statistics & Probability (Free)",
      "freeCodeCamp Data Analysis with Python",
    ],
  },
  {
    id: "biotech-healthcare-research",
    title: "Biotechnology & Health-Tech Researcher",
    keywords: [
      "biology",
      "chemistry",
      "medicine",
      "human body",
      "health",
      "helping people",
      "research",
      "science",
      "environment",
      "doctor",
    ],
    description:
      "Apply biology, chemistry, and modern computing to improve diagnostics, medicines, genetics, and public health.",
    recommendedStreamDegree:
      "Class 11–12: Science (PCB or PCMB) → B.Tech Biotechnology / B.Sc. Life Sciences / MBBS (via NEET)",
    alternativePathways: [
      "Class 11–12 PCB → B.Pharm / Allied Health Sciences + Bioinformatics",
      "B.Sc. Biotechnology → M.Sc. Bioinformatics or Public Health",
    ],
    keySkills: [
      "Biology & Chemistry Foundations",
      "Scientific Inquiry & Lab Reading",
      "Basic Data & Python Literacy",
      "Clear Scientific Communication",
    ],
    potentialChallenges: [
      "Medical & biotech tracks require sustained memory + conceptual mastery over multiple years.",
      "Keeping Maths alongside Biology (PCMB) increases options for computational biology.",
    ],
    immediateNextAction:
      "Explore one NCERT Class 11 Biology cell-biology topic and map how computers assist modern lab diagnostics.",
    marketContextNote:
      "General Indian context: Life sciences, pharma, and clinical research centers (including Hyderabad's Genome Valley) offer diverse paths after relevant degrees.",
    projectTemplate: {
      title: "Community Nutrition & Hydration Awareness Micro-Guide",
      problem:
        "Teenagers often lack simple, science-backed daily nutrition and hydration tracking habits during exam season.",
      tools: [
        "NCERT Biology / ICMR-NIN Public Reference",
        "Google Docs / Sheets (Free)",
        "Canva Free or Slides",
      ],
      steps: [
        "Research basic daily hydration and balanced-plate principles from trusted public science sources.",
        "Build a simple 7-day habit tracker template for Class 10–12 students.",
        "Create a 1-page visual explainer linking biological reasons to each habit.",
        "Review clarity with a science teacher or parent.",
      ],
      checklist: [
        "Summarize 4 verified biological principles on nutrition & sleep",
        "Design a 7-day student habit checklist sheet",
        "Draft a clear 1-page science explainer",
        "Collect feedback from 2 peers or teachers",
      ],
      outcomes: [
        "Translate biology concepts into practical health communication",
        "Practice structured scientific note-taking",
      ],
    },
    certifications: [
      "NPTEL: Introductory Biotechnology & Bioinformatics",
      "Khan Academy Biology & Organic Chemistry Foundations (Free)",
      "SWAYAM Cell Biology & Genetics Modules",
    ],
  },
  {
    id: "ux-product-designer",
    title: "UI/UX & Digital Product Designer",
    keywords: [
      "design",
      "visual",
      "art",
      "arts",
      "drawing",
      "creative",
      "ux",
      "ui",
      "app",
      "english",
      "story",
      "people",
    ],
    description:
      "Research how people think and design intuitive, accessible mobile apps, websites, and digital learning tools.",
    recommendedStreamDegree:
      "Class 11–12: Any Stream (Humanities / Commerce / Science) → B.Des (NID / IIT UCEED) or B.Sc. Multimedia & Design",
    alternativePathways: [
      "B.Tech / BCA + UI/UX Portfolio & Human-Computer Interaction courses",
      "Visual Communication / Fine Arts degree → Digital Product Design",
    ],
    keySkills: [
      "User Research & Empathy",
      "Wireframing & Visual Hierarchy",
      "Prototyping (Figma Free Tier)",
      "Communication & Storytelling",
    ],
    potentialChallenges: [
      "Design admissions (UCEED/NID) test observation, sketching, and lateral thinking rather than rote memorization.",
      "Building a real problem-solving portfolio is critical alongside formal education.",
    ],
    immediateNextAction:
      "Pick one app you use daily, sketch 2 screens on paper, and note 3 ways to make it easier for a beginner.",
    marketContextNote:
      "General Indian context: Product design roles combine visual craft and user empathy across startups and tech companies, evaluated heavily on portfolio quality.",
    projectTemplate: {
      title: "Accessible Bus / Metro Helper Screen Prototype",
      problem:
        "First-time student commuters often find public transit route apps cluttered and hard to read quickly.",
      tools: [
        "Pen & Paper Wireframes (Free)",
        "Figma Free Education/Starter Plan",
        "2 Peer Usability Interviews",
      ],
      steps: [
        "Interview 2 classmates or family members on what confuses them in map/transit apps.",
        "Sketch 3 simple mobile screens on paper (Home, Route Step, Saved Stops).",
        "Turn the sketches into a clean interactive prototype in Figma's free tier.",
        "Test the prototype and write down 3 improvements based on feedback.",
      ],
      checklist: [
        "Complete 2 short user interviews with written notes",
        "Draw paper wireframes for 3 core screens",
        "Create clean digital frames in Figma",
        "Document 1 before-and-after usability fix",
      ],
      outcomes: [
        "Learn user-centered design thinking from scratch",
        "Create your first documented UI/UX case study",
      ],
    },
    certifications: [
      "NPTEL: Design Thinking — A Primer",
      "SWAYAM Visual Communication & Ergonomics Basics",
      "UCEED / NID Past Paper Self-Practice Portfolio",
    ],
  },
  {
    id: "fintech-business-analyst",
    title: "FinTech, Economics & Business Strategist",
    keywords: [
      "money",
      "finance",
      "business",
      "startup",
      "economics",
      "commerce",
      "lead",
      "leading",
      "communicat",
      "math",
    ],
    description:
      "Blend economics, financial literacy, and digital tools to evaluate business models, budgets, and startup products.",
    recommendedStreamDegree:
      "Class 11–12: Commerce with Mathematics (or Humanities + Maths / PCM) → B.Com (Hons) / BBA / B.A. Economics (CUET)",
    alternativePathways: [
      "B.A. Economics / BBA + Data Analytics & Financial Modeling",
      "B.Tech / Engineering + Product Management or MBA later",
    ],
    keySkills: [
      "Financial & Business Literacy",
      "Applied Maths & Spreadsheets",
      "Structured Communication",
      "Market & User Research",
    ],
    potentialChallenges: [
      "Keeping Mathematics in Class 11–12 is strongly recommended to keep top Economics & FinTech degrees open.",
      "Requires combining quantitative accuracy with persuasive communication.",
    ],
    immediateNextAction:
      "Build a simple monthly student budget spreadsheet and learn how compound interest works.",
    marketContextNote:
      "General Indian context: Financial analysis, fintech product roles, and business operations span banks, startups, and consulting firms, requiring strong quantitative and communication foundations.",
    projectTemplate: {
      title: "Teen Financial Literacy & Pocket-Budget Calculator",
      problem:
        "School students rarely learn how to budget small allowances, track savings goals, or compare costs transparently.",
      tools: [
        "Google Sheets / Excel Online (Free)",
        "NCERT Economics Concepts",
        "Presentation Slides",
      ],
      steps: [
        "Design a 3-bucket student budget model (Essentials, Savings Goal, Learning).",
        "Add automatic formulas for monthly totals and goal timelines.",
        "Test 3 realistic student scenarios and check edge cases.",
        "Write a 5-slide summary explaining your logic clearly.",
      ],
      checklist: [
        "Define 5 expense/savings categories",
        "Build automated spreadsheet formulas",
        "Test 3 sample monthly scenarios",
        "Draft a 5-bullet explanation of financial takeaways",
      ],
      outcomes: [
        "Master practical spreadsheet modeling",
        "Connect school Mathematics to real-world personal finance",
      ],
    },
    certifications: [
      "NPTEL: Financial Accounting / Economics Basics",
      "Khan Academy Personal Finance & Macroeconomics (Free)",
      "SWAYAM Entrepreneurship Essentials",
    ],
  },
];

export function isRaviDemoProfile(profile: StudentProfile | null): boolean {
  if (!profile) return false;
  return Boolean(
    profile.isDemo &&
      profile.name.trim().toLowerCase() === DEMO_RAVI_PROFILE.name.toLowerCase()
  );
}

export function buildDeterministicCareers(profile: StudentProfile): CareerPath[] {
  if (isRaviDemoProfile(profile)) {
    return SAMPLE_CAREERS.map((c) => {
      const { fitScore, fitBreakdown } = computeCareerMatchScore(profile, c);
      return { ...c, fitScore, fitBreakdown };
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
    const { fitScore, fitBreakdown } = computeCareerMatchScore(profile, {
      title: tmpl.title,
      description: tmpl.description,
      whyItFits: `${tmpl.description} ${tmpl.recommendedStreamDegree}`,
      recommendedStreamDegree: tmpl.recommendedStreamDegree,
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
      recommendedStreamDegree: tmpl.recommendedStreamDegree,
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

export function buildDeterministicRoadmap(
  profile: StudentProfile | null,
  career: Pick<CareerPath, "id" | "title" | "recommendedStreamDegree" | "keySkills">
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
  const weeklyHours = profile?.weeklyHours ?? 6;
  const studentLabel = profile?.name ? `for ${profile.name}` : "";
  const primarySkill = career.keySkills?.[0] ?? template.keySkills[0];
  const secondarySkill = career.keySkills?.[1] ?? template.keySkills[1];

  const shortTermMilestones: RoadmapMilestone[] = [
    {
      id: "st-1",
      phase: "immediate",
      title: `Confirm Education Pathway for ${career.title}`,
      timeframe: "Next 2–4 weeks",
      description: `Review subject/stream requirements (${career.recommendedStreamDegree || template.recommendedStreamDegree}) and compare 2 affordable local or online options.`,
      estimatedEffort: "2–3 hours",
      relatedSkills: [primarySkill],
      prerequisites: [],
      completionCriteria:
        "Shortlisted preferred stream/degree path and verified subject eligibility.",
    },
    {
      id: "st-2",
      phase: "skills",
      title: `Build Foundation in ${primarySkill}`,
      timeframe: "Months 1–3",
      description: `Spend ~${Math.max(2, Math.round(weeklyHours * 0.5))} hrs/week practicing core fundamentals using ${isFreeFirst ? "free NCERT, NPTEL, or open tutorials" : "structured beginner modules"}.`,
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
      title: "Establish Academic & Entrance Exam Preparation Rhythm",
      timeframe: "Next 6–18 months",
      description:
        "Keep board/school fundamentals strong with steady weekly revision and timed practice checks.",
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
      title: `Enroll in Target Degree / Diploma for ${career.title}`,
      timeframe: "Post-Class 12",
      description: `Apply across primary and backup pathways (${template.alternativePathways[0]}).`,
      estimatedEffort: "3–4 year program",
      relatedSkills: template.keySkills.slice(0, 3),
      prerequisites: ["st-4"],
      completionCriteria:
        "Secured admission into a relevant undergraduate or diploma track.",
    },
    {
      id: "lt-2",
      phase: "long-term",
      title: "Complete 1–2 Real Internships or Applied Campus Projects",
      timeframe: "College Years 2–3",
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
      timeframe: "Final Year",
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
 * Validates and enforces weekly time budget constraints in application code.
 * Ensures sum(actionItems.estimatedMinutes) <= budgetMinutes.
 * Caps at 5 tasks when sufficient time is available; reduces task count when budget is tight.
 */
export function enforceWeeklyTimeBudget(
  items: WeeklyActionItem[],
  weeklyHours: number
): { items: WeeklyActionItem[]; budgetMinutes: number; totalPlannedMinutes: number } {
  const safeHours = Math.max(1, Math.min(40, weeklyHours));
  const budgetMinutes = Math.round(safeHours * 60);

  const priorityRank: Record<WeeklyActionItem["priority"], number> = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  // Preserve relative order within same priority, prioritize High > Medium > Low
  const sorted = [...items].sort(
    (a, b) => priorityRank[b.priority] - priorityRank[a.priority]
  );

  // Target count: 5 tasks if >= 4.5 hrs (270m), 4 tasks if >= 3 hrs (180m), 3 tasks if >= 2 hrs, 2 tasks if 1 hr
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
    const est = Math.max(15, Math.min(120, Math.round(item.estimatedMinutes)));
    if (usedMinutes + est <= budgetMinutes) {
      selected.push({ ...item, estimatedMinutes: est });
      usedMinutes += est;
    } else if (selected.length === 0 && budgetMinutes >= 20) {
      // Scale first top-priority item to fit a very tight single-hour budget
      const scaled = Math.max(20, Math.min(est, budgetMinutes));
      selected.push({ ...item, estimatedMinutes: scaled });
      usedMinutes += scaled;
    }
  }

  // If tight budget still has room for a quick 25-30 min micro-task from remaining items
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

export function buildDeterministicWeeklyPlan(params: {
  profile: StudentProfile;
  career: Pick<CareerPath, "id" | "title">;
  roadmap: CareerRoadmap;
  tickedMilestones: string[];
  skillAssessments?: SkillAssessment[];
  missedReasons?: Array<{ taskTitle: string; reason: MissedReason; note?: string }>;
}): WeeklyPlan {
  const { profile, career, roadmap, tickedMilestones, missedReasons = [] } = params;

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
  const completedMilestones = allMilestones.filter((m) =>
    tickedMilestones.includes(m.id)
  );
  const pendingMilestones = allMilestones.filter(
    (m) => !tickedMilestones.includes(m.id)
  );

  const assessments =
    params.skillAssessments && params.skillAssessments.length > 0
      ? params.skillAssessments
      : buildInitialSkillAssessments(profile, roadmap);
  const skillGaps = analyzeSkillGaps(assessments, roadmap);
  const topSkill = skillGaps[0]?.skillName ?? roadmap.skills[0] ?? "Core Foundations";
  const secondSkill = skillGaps[1]?.skillName ?? roadmap.skills[1] ?? topSkill;

  const nextMilestone = pendingMilestones[0] ?? allMilestones[0];
  const secondMilestone = pendingMilestones[1] ?? nextMilestone;

  const hasExamConstraint = missedReasons.some((m) => m.reason === "examinations");
  const hasDifficultyConstraint = missedReasons.some((m) => m.reason === "difficulty");
  const budgetMinutes = Math.round(Math.max(1, profile.weeklyHours) * 60);
  const isTightBudget = budgetMinutes <= 210;

  const candidateTasks: WeeklyActionItem[] = [
    {
      id: "wk-1",
      title: `Advance Milestone: ${nextMilestone.title}`,
      description: hasDifficultyConstraint
        ? `Break "${nextMilestone.title}" into one beginner-friendly 30-minute starter step without rushing.`
        : `Take the primary concrete step toward "${nextMilestone.title}" using ${profile.budgetConstraint === "free-only" ? "100% free" : "free/low-cost"} tools.`,
      estimatedMinutes: isTightBudget ? 40 : 55,
      priority: "High",
      category: nextMilestone.phase === "project" ? "Build" : "Explore",
      relatedSkill: nextMilestone.relatedSkills[0] ?? topSkill,
      relatedMilestone: nextMilestone.title,
      suggestedDay: "Monday",
      completionCriteria: nextMilestone.completionCriteria,
      reason: `Highest-priority uncompleted milestone (${completedMilestones.length}/${allMilestones.length} done so far).`,
    },
    {
      id: "wk-2",
      title: `Focused Skill Block: ${topSkill}`,
      description: `Practice one foundational concept in ${topSkill} (${skillGaps[0]?.learningTopics[0] ?? "core principles"}) and write 3 summary notes.`,
      estimatedMinutes: isTightBudget ? 45 : 60,
      priority: "High",
      category: "Learn",
      relatedSkill: topSkill,
      relatedMilestone: nextMilestone.title,
      suggestedDay: "Wednesday",
      completionCriteria: `Completed 1 guided module + 3 self-check questions in ${topSkill}.`,
      reason: `Addresses your largest skill gap (${skillGaps[0]?.currentLevel ?? 1}/${skillGaps[0]?.targetLevel ?? 4}).`,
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
      relatedMilestone: secondMilestone.title,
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
      relatedMilestone: secondMilestone.title,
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
      summary: `Top skill gap: ${topSkill}; next pending milestone: "${nextMilestone.title}".${hasExamConstraint ? " Exam load reported." : ""}`,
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
      summary:
        "Attached completion criteria and clear rationale to every task.",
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

  const coachingNote = `${profile.name}, you've completed ${completedMilestones.length} of ${allMilestones.length} roadmap milestones for ${career.title}. With ${profile.weeklyHours} hrs/week${hasExamConstraint ? " and upcoming exams in mind" : ""}, focus first on "${nextMilestone.title}" and ${topSkill} (${enforced.totalPlannedMinutes} mins planned total).`;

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

/**
 * Signature Adaptive Replanning Engine:
 * Preserves completed tasks & milestones, retains high-priority pending tasks,
 * postpones lower-priority tasks with reasons, adds/adjusts focused tasks if helpful,
 * and strictly satisfies the new weekly hours budget.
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
  const newBudgetMinutes = Math.round(Math.max(1, newWeeklyHours) * 60);

  const completedSet = new Set(completedWeeklyTaskIds);
  const completedTasksPreserved = previousPlan.actionItems.filter((item) =>
    completedSet.has(item.id)
  );

  const allMilestones = [
    ...roadmap.shortTermMilestones,
    ...roadmap.longTermMilestones,
  ];
  const completedMilestonesPreserved = allMilestones
    .filter((m) => tickedMilestones.includes(m.id))
    .map((m) => m.title);
  const nextPendingMilestone =
    allMilestones.find((m) => !tickedMilestones.includes(m.id)) ?? allMilestones[0];

  const pendingPrevTasks = previousPlan.actionItems.filter(
    (item) => !completedSet.has(item.id)
  );

  const priorityRank: Record<WeeklyActionItem["priority"], number> = {
    High: 3,
    Medium: 2,
    Low: 1,
  };
  const sortedPending = [...pendingPrevTasks].sort(
    (a, b) => priorityRank[b.priority] - priorityRank[a.priority]
  );

  const tasksRetained: WeeklyActionItem[] = [];
  const tasksPostponed: PostponedTaskInfo[] = [];
  const newlyRecommendedTasks: WeeklyActionItem[] = [];

  // Reserve small space if a newly adapted recovery/exam task is warranted
  const maxRetainedBudget =
    reason === "examinations" || reason === "difficulty"
      ? Math.max(60, newBudgetMinutes - 35)
      : newBudgetMinutes;

  let usedMinutes = 0;

  for (const task of sortedPending) {
    // Filter out tasks tied directly to already-completed milestones so we don't repeat finished work
    const refersCompletedMilestone = completedMilestonesPreserved.some(
      (title) =>
        task.relatedMilestone.toLowerCase() === title.toLowerCase() &&
        task.priority !== "High"
    );
    if (refersCompletedMilestone) {
      tasksPostponed.push({
        task,
        why: `Milestone "${task.relatedMilestone}" is already completed—shifting focus to "${nextPendingMilestone.title}".`,
      });
      continue;
    }

    // In reduced hours / exam mode, keep High-priority tasks (or compact versions) within budget
    const adjustedMinutes =
      newWeeklyHours < previousHours && task.estimatedMinutes > 45
        ? 40
        : task.estimatedMinutes;

    if (
      usedMinutes + adjustedMinutes <= maxRetainedBudget &&
      tasksRetained.length < (newBudgetMinutes <= 180 ? 3 : 4)
    ) {
      const retainedTask: WeeklyActionItem =
        adjustedMinutes !== task.estimatedMinutes
          ? {
              ...task,
              estimatedMinutes: adjustedMinutes,
              reason: `${task.reason} (Trimmed from ${task.estimatedMinutes}m to ${adjustedMinutes}m to protect your ${newWeeklyHours} hr budget.)`,
            }
          : task;
      tasksRetained.push(retainedTask);
      usedMinutes += adjustedMinutes;
    } else {
      tasksPostponed.push({
        task,
        why:
          reason === "examinations"
            ? `Postponed to protect exam revision time while keeping "${nextPendingMilestone.title}" moving.`
            : `Deferred to next week so total workload fits comfortably inside ${newWeeklyHours} hrs (${newBudgetMinutes} mins).`,
      });
    }
  }

  // Add one newly adapted task tailored to the new state if budget allows
  const remainingMinutes = newBudgetMinutes - usedMinutes;
  if (remainingMinutes >= 25) {
    const adaptedDuration = Math.min(40, remainingMinutes);
    const newTask: WeeklyActionItem =
      reason === "examinations"
        ? {
            id: `wk-adapt-${Date.now().toString().slice(-4)}`,
            title: `Exam-Week Micro-Step: ${nextPendingMilestone.title}`,
            description: `Spend one focused ${adaptedDuration}-minute block advancing "${nextPendingMilestone.title}" without cutting into school exam revision.`,
            estimatedMinutes: adaptedDuration,
            priority: "High",
            category: "Learn",
            relatedSkill: nextPendingMilestone.relatedSkills[0] ?? roadmap.skills[0],
            relatedMilestone: nextPendingMilestone.title,
            suggestedDay: "Saturday",
            completionCriteria:
              "Completed 1 light checkpoint and noted where to resume after exams.",
            reason:
              "Newly recommended to keep momentum alive safely during reduced exam-week hours.",
          }
        : reason === "difficulty"
          ? {
              id: `wk-adapt-${Date.now().toString().slice(-4)}`,
              title: `Guided Step-by-Step Recap on ${nextPendingMilestone.relatedSkills[0] ?? roadmap.skills[0]}`,
              description:
                "Revisit the core concept with a simpler visual tutorial and solve 2 starter examples.",
              estimatedMinutes: adaptedDuration,
              priority: "High",
              category: "Practice",
              relatedSkill: nextPendingMilestone.relatedSkills[0] ?? roadmap.skills[0],
              relatedMilestone: nextPendingMilestone.title,
              suggestedDay: "Thursday",
              completionCriteria: "Understood 2 worked examples independently.",
              reason:
                "Newly added in response to reported difficulty—lowers friction before advancing.",
            }
          : {
              id: `wk-adapt-${Date.now().toString().slice(-4)}`,
              title: `Focused Checkpoint: ${nextPendingMilestone.title}`,
              description: `Advance "${nextPendingMilestone.title}" with one concrete deliverable suited to your updated ${newWeeklyHours} hrs/week.`,
              estimatedMinutes: adaptedDuration,
              priority: "High",
              category: "Build",
              relatedSkill: nextPendingMilestone.relatedSkills[0] ?? roadmap.skills[0],
              relatedMilestone: nextPendingMilestone.title,
              suggestedDay: "Friday",
              completionCriteria: nextPendingMilestone.completionCriteria,
              reason: `Newly aligned to your next uncompleted milestone (${nextPendingMilestone.title}).`,
            };

    newlyRecommendedTasks.push(newTask);
    usedMinutes += adaptedDuration;
  }

  const combinedActionItems = [...tasksRetained, ...newlyRecommendedTasks];
  const reasonLabelMap: Record<MissedReason, string> = {
    examinations: "upcoming school examinations",
    lack_of_time: "reduced weekly availability",
    difficulty: "topic difficulty feedback",
    unavailable_resources: "resource constraints",
    custom: reasonNote || "updated student priorities",
  };

  const explanationSummary: string[] = [
    `Adjusted weekly study budget from ${previousHours} hrs (${previousHours * 60} mins) to ${newWeeklyHours} hrs (${newBudgetMinutes} mins) due to ${reasonLabelMap[reason]}.`,
    completedMilestonesPreserved.length > 0
      ? `Preserved ${completedMilestonesPreserved.length} completed milestone(s) (${completedMilestonesPreserved.join(", ")}) and ${completedTasksPreserved.length} completed weekly task(s).`
      : `Preserved ${completedTasksPreserved.length} completed weekly task(s) without resetting progress.`,
    tasksPostponed.length > 0
      ? `Postponed ${tasksPostponed.length} lower-priority/deferred task(s) so remaining workload (${usedMinutes} mins) stays realistic and stress-free.`
      : `Kept ${tasksRetained.length} essential task(s) aligned with "${nextPendingMilestone.title}".`,
  ];

  const agentTrace: AgentTraceStep[] = [
    {
      stage: "OBSERVE",
      summary: `Observed ${completedMilestonesPreserved.length} completed milestone(s), ${completedTasksPreserved.length} completed task(s), and availability shift ${previousHours}h → ${newWeeklyHours}h.`,
    },
    {
      stage: "ANALYZE",
      summary: `Identified "${nextPendingMilestone.title}" as next critical goal while flagging ${tasksPostponed.length} deferrable items.`,
    },
    {
      stage: "PRIORITIZE",
      summary: `Protected high-priority tasks and milestone momentum; prevented burnout during ${reasonLabelMap[reason]}.`,
    },
    {
      stage: "PLAN",
      summary: `Constructed ${combinedActionItems.length} focused tasks totaling ${usedMinutes} mins.`,
    },
    {
      stage: "VALIDATE",
      summary: `Verified ${usedMinutes} mins <= ${newBudgetMinutes} mins budget and 100% preservation of completed milestones & tasks.`,
    },
    {
      stage: "EXPLAIN",
      summary: explanationSummary[2],
    },
    {
      stage: "ADAPT",
      summary: `Replaced heavy blocks with compact ${newWeeklyHours} hr-compatible steps.`,
    },
    {
      stage: "CONFIRM",
      summary:
        "Waiting for student approval before replacing active weekly plan.",
    },
  ];

  const proposedPlan: WeeklyPlan = {
    id: `week-replan-${Date.now()}`,
    weekLabel:
      reason === "examinations"
        ? `Exam-Safe Plan · ${newWeeklyHours} hrs/week`
        : `Adapted Plan · ${newWeeklyHours} hrs/week`,
    weeklyBudgetMinutes: newBudgetMinutes,
    totalPlannedMinutes: usedMinutes,
    coachingNote: `${profile.name}, I've adapted your plan from ${previousHours} hrs to ${newWeeklyHours} hrs because of ${reasonLabelMap[reason]}. Your ${completedMilestonesPreserved.length} completed milestone(s) and ${completedTasksPreserved.length} finished task(s) stay locked in, while ${tasksPostponed.length} lower-priority task(s) are safely postponed.`,
    agentTrace,
    actionItems: combinedActionItems,
  };

  return {
    id: `replan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    previousHours,
    updatedHours: newWeeklyHours,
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
 * Deterministic Next Best Action Engine:
 * Recommends ONE concrete next action based on live student state,
 * strictly avoiding already completed tasks/milestones and postponed actions.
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

  // 1. Uncompleted, un-postponed weekly tasks (High priority first)
  if (state.weeklyPlan) {
    const priorityWeight: Record<WeeklyActionItem["priority"], number> = {
      High: 3,
      Medium: 2,
      Low: 1,
    };
    const pendingTasks = state.weeklyPlan.actionItems
      .filter((t) => !tickedTasks.has(t.id) && !postponed.has(t.id))
      .sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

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

  // 2. Uncompleted milestones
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
      relatedSkill: ms.relatedSkills[0] ?? state.roadmap.skills[0] ?? "Core Skill",
      relatedMilestone: ms.title,
      expectedOutcome: ms.completionCriteria,
      sourceMilestoneId: ms.id,
    });
  }

  // 3. Uncompleted project checklist item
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
        "You've cleared your active items! Ask your AI Career Agent to plan the next milestone sprint.",
      estimatedMinutes: 15,
      relatedSkill: state.roadmap.skills[0] ?? "Planning",
      relatedMilestone: pendingMilestones[0]?.title ?? "Continuous Growth",
      expectedOutcome: "Fresh weekly plan synced to your latest achievements.",
    };
  }

  return candidates[skipAlternativeOffset % candidates.length];
}

/**
 * Explore Your Possible Futures (Non-destructive Future Simulator)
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
      recommendedNextAction: `Keep one High-priority 35-minute step per week and revisit your hours after exams.`,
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
        `Your profile, Career DNA, and transferable foundations (like Maths/logical thinking) carry over.`,
        "Any overlapping completed milestones (such as stream selection) are preserved by title/ID where relevant.",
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
        currentCareer?.recommendedStreamDegree ?? "Standard Class 11–12 → Undergraduate Degree",
      proposedAlternativeSummary: altPathway,
      whatChanges: [
        "Entrance exam focus shifts from high-pressure single-exam coaching to applied/diploma or flexible entry criteria.",
        "Earlier practical lab/skill exposure compared to purely theoretical Class 11–12 tracks.",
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

  // low_cost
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
