# CareerX — Your Personal Career Intelligence

**PromptWars 2026 · Chosen Vertical: CareerOS (Personal Career Intelligence & Co-Pilot)**

CareerX is a full-stack, AI-powered career companion built with **React 19, TypeScript, Tailwind CSS, Express, and the Google Gemini API (`@google/genai`)**. It maps each student's educational stage, skills, interests, goals, and daily study budget into tailored career paths, skill-gap audits, an actionable 30-day roadmap, portfolio project blueprints, verified opportunities, mock interview practice, and an adaptive AI Career Agent.

---

## 1. Chosen Vertical

**Vertical:** **CareerOS — Personal Career Intelligence**

Most career portals act like static job boards or generic chatbots that assume every user is already a graduating software engineer. **CareerX** solves the real end-to-end journey for students across stages—from **Class 10 & Class 11–12 students** deciding academic streams and foundational skills to **undergraduate and graduate students** targeting internships and engineering roles.

---

## 2. Approach and Logic

CareerX combines **structured Google Gemini intelligence** on the server with **deterministic client/server analytics** so recommendations stay dynamic while progress, pacing, and readiness math remain transparent and consistent:

1. **Stage-Calibrated Context (`Student DNA`)**:
   Every AI prompt receives the student's academic stage (`Class 10`, `Class 11–12`, `1st Year` through `Graduate`), institution/branch, existing skills, domain interests, goals, and daily hour budget (`1–4+ hrs/day`). High-school profiles receive stream, foundation, and beginner hackathon guidance; university profiles receive production engineering, system design, and internship preparation.
2. **Deterministic Career Readiness Index**:
   Progress Intelligence computes a weighted score directly from real completed actions:
   $$\text{Readiness Index} = 0.40 \times (\text{Skill Coverage \%}) + 0.35 \times (\text{30-Day Roadmap \%}) + 0.25 \times (\text{Project Milestone \%})$$
3. **Realistic 30-Day Study Pacing Check**:
   Remaining Skill Gap hours are compared automatically against `dailyHours × 30`. When total missing-skill hours exceed the 30-day budget, CareerX surfaces a pacing alert advising the student to prioritize `Critical` gaps first.
4. **Honest Opportunity Verification & Stage Matching**:
   Opportunity Radar strictly separates **Verified External Portals** (canonical links such as Hack Club, Google Summer of Code, MLH, Kaggle, Smart India Hackathon, and GitHub Education) from **Sample Demonstration Data** (marked clearly with zero fabricated external URLs) and provides a 1-click stage-eligibility filter matched to Student DNA.
5. **Closed-Loop Memory Across Modules**:
   Selecting a career path propagates across Skill Gap, 30-Day Roadmap, Project Architect, Identity & Mock Interviews, and AI Career Agent. Saved mock interview evaluations, acquired skills, completed roadmap days, project milestones, and tracked applications feed directly into adaptive recommendations and Markdown plan exports.

---

## 3. How the Solution Works

### Nine Integrated Modules

| Module | Capability |
| :--- | :--- |
| **01. Student DNA** | Accessible onboarding form with validation, removable skill/interest tags, daily study budget selector, and instant **Class 10** & **B.Tech** demo presets. |
| **02. AI Career Intelligence** | Calls Gemini (`gemini-4-hydrogen` via server-side JSON schema) to recommend **3 tailored career trajectories** with match percentages, role titles, and personalized reasoning. |
| **03. Skill Gap Analyser** | Audits existing transferable skills vs. `Critical` / `High` / `Moderate` gaps with interactive **Mark Learned** tracking and 30-day pacing warnings. |
| **04. Dynamic 30-Day Roadmap** | Generates 4 weekly milestones and 30 daily learning + practical assignment tasks scaled to `dailyHours`, with week/keyword/incomplete filters, URL-sanitized resources, and `.md` export. |
| **05. Project Architect** | Designs 3 progressive portfolio projects (**Foundation**, **Intermediate**, **Capstone**) with tech stacks, objectives, and interactive implementation milestones. |
| **06. Opportunity Radar** | Tracks **Saved / Applied / Interviewing** status across hackathons, internships, scholarships, and competitions with stage-eligibility filtering and zero invented URLs. |
| **07. Identity & Interviews** | Generates LinkedIn headlines, bio statements, and resume bullets plus interactive mock interview practice with saved Gemini feedback. |
| **08. AI Career Agent** | Multi-turn context-aware career mentor referencing live DNA, skill gaps, roadmap days, project milestones, interview practice, and tracked opportunities. |
| **09. Progress Intelligence** | Aggregates Readiness Index, weekly velocity bars, adaptive next-best-action guidance, and full **Career Plan (`.md`)** export. |

### Architecture & Security

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, lazy-loaded route splitting (`React.lazy` + `Suspense`), `ErrorBoundary` fault isolation, debounced workspace syncing with `AbortController` timeouts, and WCAG AA accessibility (skip link, `aria-live` announcements, `Escape`/focus-managed mobile drawer, `tablist`/`radiogroup`/`progressbar` semantics, `focus-visible` outlines, and `prefers-reduced-motion` support).
- **Backend**: Express server (`server.ts` + testable `server/app.ts`) keeping `GEMINI_API_KEY` strictly server-side, enforcing per-IP sliding-window rate limiting on `/api/ai/*`, runtime payload validation, `https:`/`http:` URL sanitization, safe browser headers, and path-confined atomic per-session persistence in `data/sessions/` (git-ignored).

### Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env` and add your Gemini key:
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```
3. **Start development server (port 3000)**:
   ```bash
   npm run dev
   ```
4. **Run automated tests, type-check, and production build**:
   ```bash
   npm test
   npm run lint
   npm run build
   ```
5. **Run in production mode**:
   ```bash
   NODE_ENV=production npm start
   ```

---

## 4. Assumptions Made

- **First-Visit Frictionless Persistence**: Students can begin immediately without creating passwords; workspace progress persists locally in browser storage and per validated session ID on the Express server (`data/sessions/`) rather than requiring external OAuth setup.
- **API Key Availability**: Google Gemini calls run strictly through the backend Express proxy and assume `GEMINI_API_KEY` is provided in server environment secrets (never exposed in client bundles).
- **External Opportunity Links**: To avoid broken or fabricated links, only canonical root URLs for established programs are marked as Verified Portals, while illustrative programs are explicitly labeled as Sample Demonstration Data with no fake application URLs.
- **Self-Reported Telemetry**: Skill mastery, roadmap day completion, and project milestone checkboxes rely on honest student self-reporting; readiness analytics reflect completed workspace milestones rather than claiming external LMS/GitHub verification.
- **Offline Plan Portability**: Students can export their complete personalized plan (`Export Plan (.md)`) locally without third-party cloud storage integrations.
