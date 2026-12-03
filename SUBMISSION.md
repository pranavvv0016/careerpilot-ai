# CareerPilot AI — Competition Submission Guide

**Competition:** PROMPTWARS 2026 × INTHELOOP  
**Problem Statement:** CareerOS (Blocks 1, 2, 3 + Block 8)  
**Deadline:** Thursday, 3 December 2026, 10:00 PM  
**Platform:** Hack2skill  

---

## Concise Project Description (For Submission Form)

**CareerPilot AI** (*Your Future, Engineered.*) is an Adaptive AI Career Operating System built for Indian students navigating critical transitions after Class 10 and in college. Instead of offering one-off career quizzes or generic chat replies, CareerPilot AI connects four core modules into one shared student state:

1. **Career DNA & Explainable Discovery (Block 1):** Transparently maps student subjects, strengths, learning style, weekly hours, and budget constraints into a 6-axis Career DNA radar, 3 Indian-pathway recommendations, documented match scoring, and a side-by-side comparison matrix.
2. **Adaptive Roadmap & Future Simulator (Block 2):** Generates a 6-phase interactive timeline with prerequisites and completion criteria, alongside **Explore Your Possible Futures** to preview reduced study hours, alternative pathways (e.g., Diploma/online degrees), or zero-cost tracks without overwriting progress.
3. **Skill Gap Intelligence & Practical Projects (Block 3):** Pairs self-assessed skill levels against career targets with verified free resources (NCERT, NPTEL, SWAYAM, CS50x, Tinkercad) and an interactive beginner project checklist rolled into a transparent **Career Readiness Index** (`50% Skills + 30% Roadmap + 20% Project`).
4. **Personal AI Career Agent (Block 8):** Runs an explicit **Observe → Analyze → Prioritize → Plan → Validate → Explain → Adapt → Confirm** workflow—surfacing **Your Next Best Action**, enforcing weekly study-minute budgets in code, and adapting smoothly when exams cut study time (e.g., 7 hrs → 3 hrs) via a **What Changed & Why** approval diff that preserves every completed milestone.

---

## Final Submission Checklist

- [x] Code built inside `career-os` using Google Antigravity
- [x] Single branch named `main` in GitHub repository
- [x] Repository size under 10 MB (no `node_modules/`, `.next/`, `.env`, `coverage/`, or large media committed)
- [x] `.env.example` included; no real `GEMINI_API_KEY` or secrets committed
- [x] `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, and `npm run build` all pass
- [x] Live Gemini API verified server-side (`gemini-3.5-flash-lite`) alongside deterministic fallback
- [x] **Try Demo Student (Ravi)** & 7h → 3h adaptive replanning verified end-to-end in browser
- [x] Custom student onboarding verified to produce custom profile results (never Ravi's data)
- [x] Mobile (390px), tablet (768px), and desktop (1440px) layouts verified in dark & light themes
- [ ] Push approved upgrades to GitHub `main` and deploy publicly on Vercel with `GEMINI_API_KEY`
- [ ] Verify live deployed URL in Incognito without login
- [ ] Publish LinkedIn post and submit Hack2skill form
