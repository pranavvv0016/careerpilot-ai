/**
 * Curated Indian career archetypes and education-stage pathway adapter.
 * Used for deterministic profile-matched career discovery and roadmaps
 * when live Gemini is unavailable or for custom student baselines.
 */

export interface CareerTemplate {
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

/**
 * Adapts pathway phrasing to match the student's current education stage
 * (e.g., Class 10 graduate vs Class 11–12 vs Polytechnic/Diploma vs College).
 */
export function adaptStreamForEducationStage(
  baseStreamDegree: string,
  grade: string
): string {
  const lower = grade.toLowerCase();
  if (lower.includes("college") || lower.includes("undergraduate")) {
    const degreePart = baseStreamDegree.includes("→")
      ? baseStreamDegree.split("→")[1].trim()
      : baseStreamDegree;
    return `College Stage: Build applied depth alongside your degree (target specialization: ${degreePart}), electives, and internships`;
  }
  if (lower.includes("diploma") || lower.includes("polytechnic")) {
    const degreePart = baseStreamDegree.includes("→")
      ? baseStreamDegree.split("→")[1].trim()
      : baseStreamDegree;
    return `Diploma Stage: Complete hands-on Polytechnic labs → Lateral-entry ${degreePart} or direct technician/junior roles`;
  }
  if (lower.includes("11") || lower.includes("12")) {
    return baseStreamDegree.replace(/^Class 11–12:/i, "Current Class 11–12:");
  }
  return baseStreamDegree;
}

export const CAREER_CATALOG: CareerTemplate[] = [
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
      "Requires balancing academic exams with steady weekly coding practice.",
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
      "marine",
      "ocean",
      "conservation",
    ],
    description:
      "Apply biology, chemistry, and modern computing to improve diagnostics, medicines, genetics, conservation, and public health.",
    recommendedStreamDegree:
      "Class 11–12: Science (PCB or PCMB) → B.Tech Biotechnology / B.Sc. Life Sciences / MBBS (via NEET)",
    alternativePathways: [
      "Class 11–12 PCB → B.Pharm / Allied Health Sciences + Bioinformatics",
      "B.Sc. Biotechnology / Life Sciences → M.Sc. Bioinformatics or Environmental Science",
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
        "Build a simple 7-day habit tracker template for school or college students.",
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
