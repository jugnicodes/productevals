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

### Goal 2 · Founding Beta Hero App (Photo-to-Listing Break-and-Fix Labs)
- [ ] Design real messy Photo-to-Listing dataset (real/permitted photos, subtle damage, edition mismatches, missing catalog specs, ground-truth human labels).
- [ ] Build real interactive lab runner (Next.js on Vercel + real LLM calls) where Consumer PMs write actual rubrics, judge prompts, and HITL escalation rules and get evidence-backed feedback on missed failures & false alarms.
- [ ] Pilot with first 12–20 Founding Beta Consumer PMs (self-serve + small cohort).

### Goal 3 · Post-Beta Expansion
- [ ] Additional Consumer Agent Break-and-Fix packs: Agentic Search & Shopping, Vacation Booking Agent, Customer Support Agent.
- [ ] Dedicated Product Engineer track (deterministic checks, tool/state harnesses, failure injection, CI eval pipelines) + shared PM + Engineer cohort flow.
