# Product Evals (`productevals.co`) — Living Roadmap & Build Log

## Completed Milestones

### Goal 1 · Positioning Landing Page Live on `productevals.co` (Done)
- [x] Defined focused v1 positioning: **Product Evals for Consumer PMs** (1 Hero App: Photo-to-Listing Agent; Product Engineer track deferred to post-Beta).
- [x] Built editorial light-mode Coming Soon & Founding Beta site (`index.html`, `styles.css`, `app.js`, `config.js`).
- [x] Wired Formspree Founding Beta waitlist (`https://formspree.io/f/xnpvqrlo`) with PM-stage segmentation, AJAX + HTML fallback, and spam honeypot.
- [x] Pushed to GitHub (`jugnicodes/productevals`) and deployed live on Vercel at `https://www.productevals.co/` via Porkbun DNS.
- [x] Shipped full SEO + AEO foundation: pre-rendered 5-stage HTML, JSON-LD `@graph` (`WebSite`, `Organization`, `Person`, `Course`, `FAQPage`), `llms.txt`, `robots.txt`, `sitemap.xml`, `1200×630` `og-image.png`.
- [x] Verified and submitted to Google Search Console & Bing Webmaster Tools.

---

## Upcoming Phases

### Phase 1.5 · Editorial Content Engine (SEO + AEO + Authority)
- [ ] **`/library` — Product Evals Field Guide:** Curated papers, blogs, and talks (Anthropic, Hamel, Shreya, Eugene Yan, etc.) annotated with Sarabdeep's *"Why it matters for Consumer PMs"* and *"Where it stops short"* operator takes.
- [ ] **`/notes` — Short Operator Essays & Teardowns:**
  - *Model Evals vs. Product Evals: Why 94%-Passing Demos Still Fail Consumers*
  - *The 88%-Agreement Trap: Why Your LLM Judge Gives You False Confidence*
  - *Human-in-the-Loop (HITL) for Consumer AI PMs: The Missing Playbook*
  - *Evaluating Multimodal & Photo-to-Listing Agents at Marketplace Scale*
- [ ] Lightweight Markdown/JSON → static HTML build script (`build.py`) that auto-updates `sitemap.xml`, `llms.txt`, and `rss.xml`.

### Goal 2 · Core Product v1 — The 3-App Ladder (`/play`)
- [ ] **Shared Split-Screen Workbench:** `1. Assemble → 2. Break → 3. Evaluate → 4. Ship`, stakeholder Slack tension card, keyboard shortcuts for tagging, just-in-time `Concept Unlocked` drawer, and `Dispute verdict` button.
- [ ] **Level 1 · Review Summarizer (~12 min):** 3 clean demos + 12 indisputable messy real reviews, 3-button fault tagging, plain-English observable rubric evaluation, regression trap.
- [ ] **Level 2 · Customer Support Refund Agent (~15 min):** 15 messy support tickets, Data/Policy vs. Model root-cause sort, deterministic vs. LLM-judge split, protected held-out judge calibration (88% agreement / 60% recall trap).
- [ ] **Level 3 · Photo-to-Listing Agent (~20 min · Boss Level):** 15 messy item photos (anchored by Case #04 trading card), HITL escalation threshold under 15% ops budget, slice regression + latency tradeoff, Ship / Canary / Hold verdict.
- [ ] **Pilot:** Test with 10–20 Founding Beta Consumer PMs; gate Levels 2 & 3 behind email unlock once Level 1 loop is validated.

### Goal 3 · Post-Beta Expansion
- [ ] Additional Consumer Agent Break-and-Fix packs: Agentic Search & Shopping, Vacation Booking Agent, Customer Support Agent.
- [ ] Dedicated Product Engineer track (deterministic checks, tool/state harnesses, failure injection, CI eval pipelines) + shared PM + Engineer cohort flow.
