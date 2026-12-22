---
description: Core product strategy, positioning, design standards, stack, and living context for Product Evals (productevals.co).
---

# Product Evals (`productevals.co`) — Project Context & Agent Rules

## 1. Mission & Positioning
- **Brand & Domain:** `Product Evals` — `https://www.productevals.co/`
- **Core Thesis:** *"Model evals test prompts. Product evals ship AI consumers actually trust."*
- **Creator & Unfair Advantage:** **Sarabdeep Singh** (`https://www.linkedin.com/in/sarabdeepsingh/`) — Product Lead behind eBay's **Magical Listing**, **Card Scan**, and agentic consumer products. Lean into battle-tested marketplace/consumer-scale multimodal AI scar tissue—never generic chatbot tutorials.
- **Target Audience (Founding Beta v1):** **100% Consumer PMs** transitioning into GenAI & agentic products (and AI PMs who want real hands-on reps). Do **NOT** dilute v1 messaging by pitching Product Engineers simultaneously; a dedicated Product Engineer track comes *after* Consumer PM Beta stabilizes.

## 2. Core Differentiation vs. Existing Evals Courses
- **Versus academic/engineering-heavy courses (e.g., Hamel Husain & Shreya Shankar):** Keep the rigor (error analysis, judge calibration, protected splits) without statistical/coding friction.
- **Versus PM framework/template courses (e.g., Reforge):** No slide-deck lectures or passive PRD templates—learners build, break, evaluate, calibrate judges, design Human-in-the-Loop (HITL) workflows, and receive sharp concrete feedback.
- **5 Hands-On Skills Every Consumer PM Must Master:**
  1. Role of evals as living product spec & steering wheel
  2. Error analysis on real multi-step consumer traces (data/catalog vs. model vs. UX)
  3. Building & calibrating AI judges (spotting the 88%-agreement / 40%-missed-failure trap)
  4. Designing Human-in-the-Loop (HITL) escalation gates, reviewer guidelines, and golden-set flywheels
  5. Turning eval insights into Ship / Canary / Hold launch decisions

## 3. Non-Negotiable Quality & Anti-"AI Slop" Rules
- **Visual Aesthetic:** Editorial Operator Light Mode (`#f9f8f5` archival paper, `#ffffff` crisp cards, `#111318` charcoal ink, `#c2410c` signal vermilion accent, `Instrument Serif` + `Inter` + `IBM Plex Mono`). Never use dark-neon purple gradients, fake XP/badge bars, or generic AI SaaS templates.
- **Hands-On Lab Rule (Goal 2+):** Never build fake checkbox simulators that bump hardcoded numbers. Real exercises must stress-test the learner's *actual written* failure taxonomy, rubric, judge prompt, or HITL rule against messy consumer cases and return specific evidence-based coaching on what they missed.
- **SEO & AEO Standard:** Every public page must ship pre-rendered semantic HTML (readable by non-JS crawlers like `OAI-SearchBot`, `PerplexityBot`, `ClaudeBot`), clean JSON-LD schema, `sitemap.xml` entry, and updated `llms.txt`.

## 4. Core Product Architecture: The 3-App Ladder
- **Design Ethos:** Ruthlessly simple—NO 10-station mazes, 60-trace fatigue cliffs, streaks, 52-week heatmaps, XP bars, or multi-tab dashboards. One repeatable **split-screen workbench** (`Left: Quick-Assemble App Blocks` · `Right: Live Scoreboard & Golden Dataset` · `Bottom Drawer: Just-in-Time "Concept Unlocked"`) with a 4-step linear bar: **`1. Assemble → 2. Break → 3. Evaluate → 4. Ship`**.
- **The 3-App Ladder (v1):**
  1. **Level 1 · Review Summarizer (~12 min · Beginner):** 3 clean demos → Ship trap → 12 messy real reviews → fault tagging (`Hallucinated`, `Flipped Sentiment`, `Missed Safety Issue`) → observable plain-English rubric rules → fix & catch first regression.
  2. **Level 2 · Customer Support Refund Agent (~15 min · Intermediate):** 15 messy tickets → root-cause separation (`Missing Policy/Data` vs. `Model Behavior`) → deterministic checks vs. LLM-as-a-Judge → protected held-out split revealing the 88%-agreement / 60%-recall trap.
  3. **Level 3 · Photo-to-Listing Agent (~20 min · Hero Boss Level):** 15 messy item photos (including flagship Case #04 dim kitchen 2022 Prizm Silver card) → deterministic checks + calibrated judge → Human-in-the-Loop (HITL) escalation gate under 15% ops budget → slice regression (Trading Cards +14pp vs. Vintage Electronics -6pp, +400ms latency) → Canary 10% / Hold call.
- **Growth Funnel:** Level 1 playable free with zero signup (`/play`), followed by email unlock (Formspree) for Levels 2 & 3.
- **Post-Beta Roadmap:** Additional consumer Break-and-Fix packs (Product Q&A / Search, Vacation Booking Agent) + dedicated Product Engineer harness/pipeline track.

## 5. Production Stack & Infrastructure
- **GitHub Repo:** `https://github.com/jugnicodes/productevals` (branch: `main`)
- **Hosting:** Vercel (auto-deploys on push to `main`; `vercel.json` sets `cleanUrls: true` and headers)
- **Domain & DNS:** Porkbun (`productevals.co` → primary `https://www.productevals.co/`)
- **Waitlist Form:** Formspree (`https://formspree.io/f/xnpvqrlo`), configured in `config.js` + `index.html` + `app.js`
- **Search & AI Indexing:** `robots.txt`, `sitemap.xml`, `llms.txt`, `og-image.png` (`1200×630`), Google Search Console, Bing Webmaster Tools
- **Local Preview:** `python3 -m http.server 8090`

## 6. Reference Files
- See `PROJECT_ROADMAP.md` for current phase status, completed milestones, and upcoming build items.
- See `DEPLOY.md` for Porkbun DNS + Vercel deployment instructions.
