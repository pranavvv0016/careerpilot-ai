# CareerPilot AI — Your Future, Engineered

**Adaptive AI Career Operating System for Indian Students**  
*From Career Confusion to Career Clarity.*

> Discover your potential. Choose your direction. Build your future. Evolve with every step.

Built for **PROMPTWARS 2026 × INTHELOOP** (CareerOS Track).

---

## 1. Problem Statement

Students do not know where to start.

- After **Class 10**, students struggle to choose between Science (PCM/PCB), Commerce, Humanities, or Diploma pathways—and cannot connect those choices to real careers.
- In **college**, students struggle to identify which skills, beginner projects, and opportunities actually matter.
- Static career quizzes and generic chatbots give one-off advice, ignore time/budget constraints, and never adapt when exams or life priorities change.

**CareerPilot AI** solves this as a single connected AI Career Operating System centered on a context-aware Personal AI Career Agent.

---

## 2. Primary Student Persona

- **Name:** Ravi (16 years old)
- **Location:** Hyderabad, Telangana
- **Stage:** Recently completed Class 10
- **Interests:** Mathematics, computers, smartphones, robotics, and gadgets
- **Strengths:** Logical thinking and analytical problem-solving
- **Goal:** A meaningful and financially rewarding career in technology
- **Availability & Constraints:** **7 hours/week**, limited access to expensive coaching/paid tools
- **Challenge:** Unsure which stream, degree, and career direction to pick

Includes one-click **Try Demo Student (Ravi)** plus full **custom student onboarding** (custom profiles receive personalized recommendations and deterministic local plans tailored to their own profile—never Ravi's sample data).

---

## 3. Official Competition Building Blocks

- **Block 1 — Discover Your Career:** Career DNA radar visualization (transparent self-reflection, not a psychometric test), 3 explainable Indian-pathway career matches, documented fit-score methodology, and side-by-side comparison.
- **Block 2 — Build Your Career Roadmap:** Interactive 6-phase timeline (immediate steps, foundational skills, practical project, academic/exam prep, higher education, long-term preparation) with prerequisites, completion criteria, complete/undo, roadmap adaptation preview, and **Explore Your Possible Futures** simulator.
- **Block 3 — Learn & Upskill (with Integrated Beginner Projects):** Self-assessed skill-gap intelligence with verified free resources (NCERT, NPTEL, SWAYAM, CS50x, Khan Academy, Tinkercad, Arduino Docs, MDN, freeCodeCamp), Career Readiness Index (`50% Skills + 30% Roadmap + 20% Project`), and a free-tools-first starter project checklist.
- **Block 8 — Your Personal AI Career Agent:** Context-aware planning agent executing **OBSERVE → ANALYZE → PRIORITIZE → PLAN → VALIDATE → EXPLAIN → ADAPT → CONFIRM**, enforcing weekly study-time budgets in code, surfacing **Your Next Best Action**, and demonstrating **Adaptive Replanning** with a **What Changed & Why** approval panel.

---

## 4. System Architecture

```mermaid
flowchart LR
  U["Student Browser (Next.js App Router + Tailwind CSS)"]
  S["Versioned LocalStorage Store (careerpilot_state_v2)"]
  DNA["Career DNA, Match Scoring, Readiness Index & Skill Gap Engine"]
  ENG["Deterministic Planning, Budget Enforcer, Replan & Future Simulator"]
  API["Server API Routes (/api/discover, /roadmap, /weekly-plan, /replan, /health)"]
  ZOD["Zod Request/Response Validation & Prompt Sanitization"]
  GEM["Google Gemini API (Server-side GEMINI_API_KEY + GEMINI_MODEL)"]

  U <--> S
  U --> DNA
  U --> API
  API --> ZOD
  ZOD --> GEM
  ZOD --> ENG
  GEM -->|Valid Structured JSON| API
  GEM -->|Timeout / Missing Key / Invalid JSON| ENG
```

### AI Career Agent Workflow

1. **OBSERVE:** Reads live student profile, selected career, completed milestones, skill levels, project checklist, missed-task feedback, and available weekly hours.
2. **ANALYZE:** Identifies next pending milestones, highest skill gaps, and reported obstacles (e.g., examinations, difficulty).
3. **PRIORITIZE:** Ranks high-priority milestone and skill actions while filtering out already-completed work.
4. **PLAN:** Builds up to 5 practical weekly tasks (or fewer focused tasks when hours shrink).
5. **VALIDATE:** Enforces `sum(estimatedMinutes) <= weeklyHours * 60` and completed-milestone preservation in server/shared code.
6. **EXPLAIN:** Attaches clear rationale, completion criteria, and a **What Changed & Why** diff.
7. **ADAPT:** Adjusts workload when study hours drop (e.g., 7 hrs → 3 hrs during school exams).
8. **CONFIRM:** Requires explicit student approval before applying proposed replans or scenario simulations.

---

## 5. Technology Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Visualizations:** Recharts (`RadarChart` for Career DNA, `BarChart` for Skill Gaps) + Custom SVG Progress Ring
- **Validation & Security:** Zod schemas, 32 KB request payload limits, prompt-injection delimiter isolation (`<student_input>`), 18s timeouts, single retry on 429/5xx, in-memory per-IP rate limiting (for multi-instance serverless deployments, pair with edge/WAF limits), HTTP security response headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `CSP`), and server-only `GEMINI_API_KEY`
- **AI Integration:** Google Gemini `generateContent` REST API with structured `responseSchema` (configurable via `GEMINI_MODEL`, default `gemini-2.5-flash`, verified with `gemini-3.5-flash-lite`)
- **Testing & Accessibility:** Vitest (27 unit & integration tests with V8 coverage reporting), ESLint, `tsc --noEmit`, and WCAG 2.2 AA practices (skip-to-content, keyboard focus/Escape dialogs, ARIA progressbars & chart descriptions, light/dark contrast)

---

## 6. Local Setup & Gemini Configuration

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment (optional — full deterministic fallback works without a key):**
   ```bash
   cp .env.example .env
   ```
   Edit `.env`:
   ```env
   GEMINI_API_KEY=your_actual_server_side_gemini_key
   GEMINI_MODEL=gemini-2.5-flash
   ```
   > Never use `NEXT_PUBLIC_GEMINI_API_KEY`. The API key is read strictly inside server-side API routes.
3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

### Demo Mode & Data Provenance
CareerPilot AI always labels the origin of every plan using an explicit badge:
- **Live Gemini AI** (generated via server-side Gemini API)
- **Saved AI Session** (restored from browser storage)
- **Demo Student Data** (curated Ravi demonstration scenario)
- **Deterministic Local Plan** (profile- and progress-aware fallback when Gemini is unavailable)

---

## 7. Testing & Quality Checks

```bash
npm run lint           # ESLint check
npm run typecheck      # TypeScript strict check
npm test               # Vitest suite (27 unit & integration tests)
npm run test:coverage  # Vitest V8 coverage report across lib/ and app/api/
npm run build          # Next.js production build
```

---

## 8. Deployment (Vercel)

1. Push the single `main` branch to a public GitHub repository (kept well under 10 MB; `.gitignore` excludes `node_modules/`, `.next/`, `.env`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Add `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-2.5-flash`) in **Project Settings → Environment Variables**.
4. Deploy with default Next.js build settings (`npm run build`). No login is required to open the deployed app in incognito mode.

---

## 9. Privacy, Responsible AI & Known Limitations

- **Minor-Safe Design:** Collects only general educational interests and study preferences—never exact addresses, phone numbers, or school records.
- **Browser-Only Persistence:** All student state is saved in the current browser's `localStorage` (`careerpilot_state_v2`). A confirmed **Reset** option is always available.
- **No Guarantees:** CareerPilot AI never promises admissions, exam ranks, jobs, or salaries. Career DNA and Career Readiness Index are transparent self-reflection and learning-progress indicators—not validated psychometric tests or employability predictions. Students are encouraged to discuss major stream and college decisions with parents, teachers, and qualified counselors.
- **Known Limitations:** Without cloud accounts, progress stays on the device/browser where it was created; in-memory API rate limiting protects single-instance servers (production multi-region deployments should complement it with edge rate limiting); curated external resource links point to verified top-level open platforms rather than deep-linking third-party syllabi that can move over time.

---

## 10. Real-World Adoption & Future Scalability

CareerPilot AI is designed to scale across:
- **Schools & Junior Colleges:** Class 10 stream-selection workshops where teachers guide batches of students without expensive private counselors.
- **Colleges & Career Counseling Centers:** Structured semester skill-gap and starter-project check-ins.
- **Underserved & Rural Communities:** Low-cost/free-only resource prioritization (`NCERT`, `NPTEL`, `SWAYAM`, browser simulators) and resilient deterministic operation when AI quotas or connectivity are limited.

Potential future extensions (not yet implemented): verified scholarship/internship feeds, mentor review workflows, opt-in cloud sync, regional Indian languages (e.g., Telugu, Hindi), and optional n8n reminder automations.
