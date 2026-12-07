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

## 4. Hero App & Course Scope
- **v1 Hero App:** **Photo-to-Listing Agent** (messy photo → visual extraction → catalog & pricing comps → draft listing & publish/escalate). Covers 5 break-and-fix stages:
  1. Design & Break the Agent
  2. Error Analysis & Observable Quality Bars
  3. Build Evals & Calibrate AI Judges
  4. Human-in-the-Loop (HITL) Systems
  5. Iterate & Ship with Confidence
- **Post-Beta Roadmap:** Additional consumer Break-and-Fix packs (Agentic Search & Shopping, Vacation Booking Agent, Customer Support Agent) + dedicated Product Engineer harness/pipeline track.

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
