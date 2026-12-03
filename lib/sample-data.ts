import {
  CareerPath,
  CareerRoadmap,
  StudentProfile,
  WeeklyPlan,
} from "./types";

export const DEMO_RAVI_PROFILE: StudentProfile = {
  name: "Ravi",
  age: 16,
  city: "Hyderabad",
  state: "Telangana",
  grade: "Class 10 Completed",
  interests: "Mathematics, computers, smartphones, robotics, and gadgets",
  favouriteSubjects: "Mathematics and Physics",
  strengths: "Logical thinking, analytical problem-solving, quick with numbers",
  existingSkills: "Basic school computer literacy, logic puzzles",
  goals: "A meaningful and financially rewarding career in technology",
  workStyle: "Hands-on building, solving puzzles, collaborating in small tech teams",
  learningPreferences: "Interactive projects, visual breakdowns, and free structured courses",
  weeklyHours: 7,
  budgetConstraint: "low-cost",
  isDemo: true,
};

export const SAMPLE_CAREERS: CareerPath[] = [
  {
    id: "embedded-iot-engineer",
    title: "Embedded Systems & Robotics Engineer",
    description:
      "Design intelligent hardware, microcontroller-powered gadgets, sensors, and autonomous systems used across consumer electronics, EVs, and robotics.",
    whyItFits:
      "Matches your curiosity about gadgets and strong interest in Mathematics and Physics, connecting directly to Hyderabad's semiconductor and hardware ecosystem.",
    matchedSignals: [
      "Gadgets & robotics",
      "Mathematics & Physics",
      "Logical problem-solving",
      "Hands-on building",
    ],
    recommendedStreamDegree:
      "Class 11–12: Science (PCM) → B.Tech in Electronics & Communication (ECE) or Mechatronics",
    alternativePathways: [
      "Polytechnic Diploma in Electronics after Class 10 → Lateral-entry B.Tech",
      "B.Sc. Electronics / Physics → M.Sc. in Embedded Systems",
    ],
    keySkills: [
      "C / Embedded C & Python",
      "Microcontrollers (Arduino / ESP32)",
      "Circuit Simulation & Sensors",
      "Applied Mathematics & Physics",
    ],
    potentialChallenges: [
      "Requires steady practice with both Physics concepts and low-level C syntax.",
      "Physical hardware kits have a small cost—start with free browser simulators first.",
    ],
    immediateNextAction:
      "Explore PCM + Computer Science options for Class 11 and simulate one LED circuit in Tinkercad.",
    fitScore: 91,
    fitBreakdown: {
      subjectAlignment: 94,
      interestAlignment: 92,
      strengthAlignment: 88,
      feasibilityAndBudget: 89,
      methodologyNote:
        "Calculated transparently from your profile: Subjects (30%) + Interests & Goals (30%) + Strengths & Work Style (25%) + Study Time & Budget Feasibility (15%).",
    },
    marketContextNote:
      "General Indian context: Electronics, EV, and semiconductor design roles exist in hubs like Hyderabad and Bengaluru. Compensation depends heavily on skill depth, internships, and degree—no income outcome is guaranteed.",
  },
  {
    id: "software-ai-engineer",
    title: "Software & AI Product Engineer",
    description:
      "Build web apps, developer tools, and intelligent software features powered by clean algorithms, cloud APIs, and applied machine learning.",
    whyItFits:
      "Turns your logical thinking, love for computers, and puzzle-solving strengths into software products you can learn and build completely with free online tools.",
    matchedSignals: [
      "Computers & smartphones",
      "Mathematics",
      "Analytical thinking",
      "Low-cost online learning",
    ],
    recommendedStreamDegree:
      "Class 11–12: Science (PCM + Computer Science) → B.Tech in Computer Science (CSE) or AI & Data Science",
    alternativePathways: [
      "Class 11–12 (Any stream with Maths) → BCA + MCA or B.Sc. Computer Science",
      "IIT Madras BS in Data Science & Applications (flexible online degree alongside college)",
    ],
    keySkills: [
      "Python & Problem Solving",
      "Data Structures & Logic",
      "Web Fundamentals (HTML/JS/TS)",
      "Git & Linear Algebra Basics",
    ],
    potentialChallenges: [
      "High competition in entry-level software roles; building real projects is essential.",
      "Balancing Class 11–12 board exams alongside coding takes disciplined time management.",
    ],
    immediateNextAction:
      "Write your first 30 lines of Python using a free browser environment and solve 3 logic exercises.",
    fitScore: 89,
    fitBreakdown: {
      subjectAlignment: 90,
      interestAlignment: 91,
      strengthAlignment: 87,
      feasibilityAndBudget: 92,
      methodologyNote:
        "Calculated transparently from your profile: Subjects (30%) + Interests & Goals (30%) + Strengths & Work Style (25%) + Study Time & Budget Feasibility (15%).",
    },
    marketContextNote:
      "General Indian context: Software and AI engineering remain active sectors in Hyderabad and major tech cities, though entry standards are competitive and require consistent hands-on practice.",
  },
  {
    id: "cybersecurity-systems-analyst",
    title: "Cybersecurity & Network Systems Engineer",
    description:
      "Protect smartphones, cloud apps, and connected devices by understanding operating systems, networks, and defensive security engineering.",
    whyItFits:
      "Leverages your logical detective mindset and curiosity about how gadgets and computers work under the hood.",
    matchedSignals: [
      "Smartphones & computers",
      "Logical thinking",
      "Problem-solving",
      "Collaborative tech teams",
    ],
    recommendedStreamDegree:
      "Class 11–12: Science (PCM + CS) → B.Tech in CSE (Cybersecurity) or Information Technology",
    alternativePathways: [
      "Diploma in Computer Engineering / Networking → B.Tech Lateral Entry",
      "B.Sc. Information Technology / BCA with Linux & Networking certifications",
    ],
    keySkills: [
      "Linux & Operating Systems",
      "Computer Networking Basics",
      "Python Scripting",
      "Security Hygiene & Logic",
    ],
    potentialChallenges: [
      "Requires patience with systems configuration and reading technical documentation.",
      "Strong networking foundations take steady step-by-step practice.",
    ],
    immediateNextAction:
      "Explore how DNS and HTTPS work and try a beginner-safe Linux command walkthrough.",
    fitScore: 83,
    fitBreakdown: {
      subjectAlignment: 84,
      interestAlignment: 85,
      strengthAlignment: 82,
      feasibilityAndBudget: 86,
      methodologyNote:
        "Calculated transparently from your profile: Subjects (30%) + Interests & Goals (30%) + Strengths & Work Style (25%) + Study Time & Budget Feasibility (15%).",
    },
    marketContextNote:
      "General Indian context: Digital infrastructure growth creates steady demand for security-aware engineers, typically requiring solid networking and OS skills built during college.",
  },
];

export const SAMPLE_ROADMAPS: Record<string, CareerRoadmap> = {
  "embedded-iot-engineer": {
    careerId: "embedded-iot-engineer",
    careerTitle: "Embedded Systems & Robotics Engineer",
    summary:
      "A realistic, budget-conscious roadmap from Class 10 completion to embedded engineering—starting with free virtual circuit tools before buying any hardware.",
    shortTermMilestones: [
      {
        id: "st-1",
        phase: "immediate",
        title: "Select Class 11–12 PCM (+ Computer Science / Electronics)",
        timeframe: "Next 1–2 months",
        description:
          "Confirm your Class 11 stream with Physics, Chemistry, and Mathematics to keep B.Tech ECE, EEE, and CSE eligibility open.",
        estimatedEffort: "3 hours research",
        relatedSkills: ["Applied Mathematics & Physics"],
        prerequisites: [],
        completionCriteria:
          "Shortlisted 2–3 local junior colleges/schools offering PCM + CS and verified subject rules.",
      },
      {
        id: "st-2",
        phase: "skills",
        title: "Master Python & C Programming Foundations",
        timeframe: "Months 2–5",
        description:
          "Learn variables, loops, functions, and arrays using CS50x and free Python/C tutorials without paid coaching.",
        estimatedEffort: "4 hrs/week for 12 weeks",
        relatedSkills: ["C / Embedded C & Python"],
        prerequisites: ["st-1"],
        completionCriteria:
          "Completed 15 basic logic programs (loops, arrays, functions) independently.",
      },
      {
        id: "st-3",
        phase: "project",
        title: "Simulate & Build Smart Study Desk Monitor",
        timeframe: "Months 5–9",
        description:
          "Prototype your first sensor + microcontroller project for free in Tinkercad Circuits before optionally purchasing a low-cost kit.",
        estimatedEffort: "12–15 hours total",
        relatedSkills: [
          "Microcontrollers (Arduino / ESP32)",
          "Circuit Simulation & Sensors",
        ],
        prerequisites: ["st-2"],
        completionCriteria:
          "Working Tinkercad simulation (or hardware prototype) reading sensor input and displaying output.",
      },
      {
        id: "st-4",
        phase: "short-term",
        title: "Build NCERT PCM & Entrance Exam Rhythm (JEE / EAPCET)",
        timeframe: "Class 11–12",
        description:
          "Focus consistently on NCERT Mechanics, Electricity & Magnetism, and Calculus with weekly practice tests.",
        estimatedEffort: "Integrated with school study",
        relatedSkills: ["Applied Mathematics & Physics"],
        prerequisites: ["st-1"],
        completionCriteria:
          "Completed Class 11 NCERT chapters and 10 timed practice tests.",
      },
    ],
    longTermMilestones: [
      {
        id: "lt-1",
        phase: "higher-ed",
        title: "Pursue B.Tech in ECE, EEE, or Mechatronics (or Diploma → Lateral Entry)",
        timeframe: "Years 3–6",
        description:
          "Join campus robotics clubs, Smart India Hackathon teams, and electronics labs.",
        estimatedEffort: "4-year degree",
        relatedSkills: [
          "Microcontrollers (Arduino / ESP32)",
          "Circuit Simulation & Sensors",
        ],
        prerequisites: ["st-4"],
        completionCriteria:
          "Enrolled in an accredited undergraduate engineering/diploma program.",
      },
      {
        id: "lt-2",
        phase: "long-term",
        title: "Complete a Core Hardware / IoT Internship",
        timeframe: "College Year 3",
        description:
          "Target embedded systems, EV, or robotics startups (including Hyderabad's T-Hub hardware startups) for hands-on firmware experience.",
        estimatedEffort: "8–12 week internship",
        relatedSkills: ["C / Embedded C & Python"],
        prerequisites: ["lt-1"],
        completionCriteria:
          "Shipped firmware or PCB/testing documentation during a supervised internship.",
      },
      {
        id: "lt-3",
        phase: "long-term",
        title: "Publish 3 Documented Hardware + Firmware Projects",
        timeframe: "College Years 3–4",
        description:
          "Document circuit diagrams, C/C++ code on GitHub, and short demo videos for technical interviews.",
        estimatedEffort: "3 portfolio builds",
        relatedSkills: [
          "C / Embedded C & Python",
          "Microcontrollers (Arduino / ESP32)",
        ],
        prerequisites: ["lt-1"],
        completionCriteria:
          "Three public project write-ups with schematics, code, and test results.",
      },
    ],
    skills: [
      "C / Embedded C & Python",
      "Microcontrollers (Arduino / ESP32)",
      "Circuit Simulation & Sensors",
      "Applied Mathematics & Physics",
      "Git & Technical Documentation",
    ],
    certifications: [
      "NPTEL (Free): Introduction to Embedded Systems / Digital Circuits",
      "CS50x (Free Audit): Introduction to Computer Science",
      "SWAYAM Foundation Course in Basic Electronics",
    ],
    projectIdea: {
      id: "proj-desk-monitor",
      title: "Smart Study Desk Pomodoro & Light Monitor (Virtual-First)",
      realWorldProblem:
        "Students studying late often strain their eyes in poor lighting and lose focus without structured study breaks.",
      difficulty: "Beginner",
      requiredTools: [
        "Autodesk Tinkercad Circuits (100% Free Browser Tool)",
        "Arduino Uno Virtual Board",
        "Photoresistor (LDR) + Buzzer + LED",
        "C / Arduino Sketch",
      ],
      estimatedDuration: "6–8 hours across 2–3 weeks",
      implementationSteps: [
        "Create a free Tinkercad account and wire a virtual Arduino Uno with an LDR light sensor and 2 LEDs.",
        "Write C/Arduino code to read analog brightness values and warn with a yellow LED if study lighting is too dim.",
        "Add a 25-minute study / 5-minute break timer logic using millis() and a gentle buzzer alert.",
        "Test edge cases in simulation and write a 1-page explanation of how your circuit works.",
      ],
      checklist: [
        { id: "chk-1", label: "Set up Tinkercad virtual circuit with Arduino & LDR" },
        { id: "chk-2", label: "Read and print light sensor values to Serial Monitor" },
        { id: "chk-3", label: "Implement low-light warning threshold logic" },
        { id: "chk-4", label: "Add Pomodoro study timer + demo test notes" },
      ],
      expectedOutcomes: [
        "Understand analog-to-digital sensing and threshold logic",
        "Write clean C conditional and timing loops",
        "Complete a zero-cost hardware simulation ready to show teachers or peers",
      ],
    },
  },
};

export const SAMPLE_WEEKLY_PLAN: WeeklyPlan = {
  id: "week-ravi-1",
  weekLabel: "Week 1 · Foundation Sprint (7 hrs budget)",
  weeklyBudgetMinutes: 420,
  totalPlannedMinutes: 270,
  coachingNote:
    "Welcome, Ravi! With 7 hours/week and a zero-to-low-cost focus, this week balances locking your Class 11 PCM subjects, starting free coding fundamentals, and testing your first virtual circuit.",
  agentTrace: [
    {
      stage: "OBSERVE",
      summary:
        "Read Ravi's profile (16, Hyderabad, Class 10 completed, 7 hrs/wk, low-cost tools, 0/7 milestones ticked).",
    },
    {
      stage: "ANALYZE",
      summary:
        "Top gap: C/Python programming & virtual circuit simulation; immediate blocker is confirming Class 11 PCM + CS subjects.",
    },
    {
      stage: "PRIORITIZE",
      summary:
        "Prioritized stream verification + free CS50x/Tinkercad onboarding ahead of paid hardware kits.",
    },
    {
      stage: "PLAN",
      summary:
        "Scheduled 5 tasks totaling 270 mins across the week, leaving buffer for school transitions.",
    },
    {
      stage: "VALIDATE",
      summary:
        "Verified 270 mins <= 420 mins (7 hrs) weekly budget and zero dependency violations.",
    },
    {
      stage: "EXPLAIN",
      summary:
        "Each task maps directly to your immediate stream check, coding basics, or starter project using 100% free resources.",
    },
    {
      stage: "ADAPT",
      summary:
        "Ready to scale down automatically if school exams or schedule changes reduce study hours.",
    },
    {
      stage: "CONFIRM",
      summary: "Plan active; awaiting student check-offs or schedule feedback.",
    },
  ],
  actionItems: [
    {
      id: "wk-1",
      title: "Compare Class 11 PCM + Computer Science options at 2 local colleges",
      description:
        "Check subject combinations, timings, and state/CBSE syllabus options in Hyderabad so you preserve all engineering choices.",
      estimatedMinutes: 45,
      priority: "High",
      category: "Explore",
      relatedSkill: "Applied Mathematics & Physics",
      relatedMilestone: "Select Class 11–12 PCM (+ Computer Science / Electronics)",
      suggestedDay: "Monday",
      completionCriteria:
        "Written comparison of 2 schools/junior colleges with subject combinations.",
      reason: "Directly resolves immediate Milestone st-1 before admissions close.",
    },
    {
      id: "wk-2",
      title: "Complete Variables & Loops Lesson in CS50x / Python Tutorial",
      description:
        "Watch the introductory logic module and write 3 tiny console programs using free browser tools.",
      estimatedMinutes: 60,
      priority: "High",
      category: "Learn",
      relatedSkill: "C / Embedded C & Python",
      relatedMilestone: "Master Python & C Programming Foundations",
      suggestedDay: "Tuesday",
      completionCriteria:
        "Run 3 working scripts using variables, if-else, and a for-loop.",
      reason: "Addresses your highest-priority programming skill gap.",
    },
    {
      id: "wk-3",
      title: "Create a Free Tinkercad Account & Wire Your First Virtual LED",
      description:
        "Sign in to Autodesk Tinkercad Circuits and simulate blinking an LED with a virtual Arduino Uno.",
      estimatedMinutes: 50,
      priority: "High",
      category: "Build",
      relatedSkill: "Circuit Simulation & Sensors",
      relatedMilestone: "Simulate & Build Smart Study Desk Monitor",
      suggestedDay: "Thursday",
      completionCriteria:
        "Virtual LED blinks cleanly in the Tinkercad simulator without errors.",
      reason: "Kicks off your practical project with zero hardware cost.",
    },
    {
      id: "wk-4",
      title: "Solve 8 Foundational Maths & Physics Logic Problems",
      description:
        "Pick free Khan Academy or NCERT bridge exercises on vectors, graphs, and algebra.",
      estimatedMinutes: 60,
      priority: "Medium",
      category: "Practice",
      relatedSkill: "Applied Mathematics & Physics",
      relatedMilestone: "Build NCERT PCM & Entrance Exam Rhythm (JEE / EAPCET)",
      suggestedDay: "Saturday",
      completionCriteria:
        "Solved 8 problems and noted 2 concepts to revisit next week.",
      reason: "Keeps your Class 10 Maths strength sharp ahead of Class 11 PCM.",
    },
    {
      id: "wk-5",
      title: "Inspect One Real Sensor Datasheet & Take 5-Bullet Notes",
      description:
        "Read an introductory guide on how an LDR (light sensor) changes resistance with room brightness.",
      estimatedMinutes: 55,
      priority: "Medium",
      category: "Explore",
      relatedSkill: "Microcontrollers (Arduino / ESP32)",
      relatedMilestone: "Simulate & Build Smart Study Desk Monitor",
      suggestedDay: "Sunday",
      completionCriteria:
        "5-bullet summary explaining how an LDR works in your Smart Desk Monitor.",
      reason: "Connects Physics directly to Step 1 of your starter project.",
    },
  ],
};
