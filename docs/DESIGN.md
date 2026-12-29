# Evals Lab: design doc

**Status:** v6, running locally, private repo
**Scope:** the whole product as built: the learner app, the mentor and admin portal, the Claude gateway and the visual design system.

---

## 1. Problem and goal

Teams that ship AI features usually judge them by a single pass rate from an automated check. That number often hides the failures that matter. A product can score 94% and still need its launch blocked. Few people know how to read traces, name failures, calibrate an LLM judge and make a ship call they can defend. Courses teach these skills as theory, and model-eval tooling assumes you already have them.

**Goal:** teach *product* evals (not model evals) by having learners do the work on realistic, sealed cases with planted failures, so their answers can be graded and their skill measured.

**Non-goals**
- Benchmarking foundation models.
- Being a production eval platform for a learner's own company. Build Studio is a practice space, not an observability product.

## 2. Users

| User | Needs |
|---|---|
| **Learner** (PMs, designers, engineers moving into AI) | A guided path, feedback on their own judgement, proof of skill (certificate, public portfolio) |
| **Guest** | To try Station 1 of any case with no sign-up; their work moves into the account when they sign up |
| **Mentor** | An inbox of learner doubts, saved replies, call bookings, capstone reviews |
| **Admin** | Learner and billing views, token caps, content state, waitlist, audit log |

## 3. Product shape

```
Landing ─► Case labs ─► Build Studio (capstone) ─► Certificate / public portfolio
              │  ▲
   Learn ─────┘  └── Daily Trace, spaced review, Solved walkthroughs, Mentor help
```

### 3.1 Case labs: 10 cases × 10 stations
Every case is a fictional AI product built on a real open dataset (for example *SnapSell*, photo to listing, on Amazon Berkeley Objects, or *AskData*, text to SQL, on Spider). Every case uses the same ten stations, so the method is what gets learned:

| # | Station | Learner does |
|---|---|---|
| 1 | Product | Reads the brief, predicts where it breaks |
| 2 | Criteria | Writes the rubric: criteria, severity, owner |
| 3 | Inputs | Designs a test set that covers risky slices |
| 4 | Doubt | Finds why the dashboard's pass rate is wrong |
| 5 | Label | Hand-labels a 60-trace queue |
| 6 | Judge | Writes an LLM judge, calibrates it against their own labels |
| 7 | Rank | Ranks failures by rate × cost |
| 8 | Fixes | Picks fixes, re-runs, spots the regression |
| 9 | Gates | Sets release gates, drift alerts, human-review rules |
| 10 | Ship | Ship / canary / hold, and writes the memo |

Case packs are built deterministically from `data/raw/*.json` by `scripts/cases/*.mjs` (`npm run build:cases`). Failures are planted at known rates. **Answer keys never leave the server**; graded answers appear only after submit. Four cases are free, and Pro unlocks all ten.

### 3.2 Learn: a 13-module course with a Socratic tutor
- Module prose lives in one Markdown file (`src/content/course/modules.md`), parsed by `src/lib/course.ts`. Interactive data (subskills, question bank, quiz, cards) is in `src/content/course/m{n}.ts`, and the animated SVG diagrams are in `src/components/learn/diagrams/D{n}.tsx`.
- Modules are grouped into stages (understand → diagnose → … → apply). Each stage has one colour, and the same colour is used in diagrams.
- **Tutor** (`src/components/learn/Tutor.tsx`), following the Socratic-tutor method:
  - **Placement:** a diagnostic first, which places the learner no higher than level 3.
  - **Questioning:** one question at a time. A miss gets a narrower nudge, not the answer. The answer is shown after 3 misses or when the learner asks ("just tell me" doesn't count as recall).
  - **Levelling:** a level rises after ≥2 checks with ≥1 unprompted. Level 5 needs an edge case plus a teach-back.
  - **Reviews:** spaced at 1, 3, 7 and 21 days. A missed review drops the level.
  - **Saving:** state is stored in `course_tutor` and can be exported as a resumable text block.
- **Grading** (`/api/learn/tutor`) uses Claude with a JSON verdict when live, and an offline key-idea grader otherwise. Keys are never sent to the client.

### 3.3 Build Studio (Pro capstone)
Describe → Build → Generate inputs → Run → Evaluate → Iterate. Claude drafts the prompt, schema and tools. The learner runs it on 50–200 inputs, labels the outputs (their labels are the ground truth), builds a judge, then compares versions to catch per-slice regressions. Outputs are a shareable demo page (`/p/[slug]`), an eval report and a capstone review by a mentor.

### 3.4 Habit loop
Daily Trace (one trace a day, with streaks and freezes), spaced review of missed concepts, and Solved walkthroughs (predict first, then reveal) keep learners coming back between cases.

## 4. Architecture

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript | Server components keep keys and grading on the server |
| Database | PGlite (embedded Postgres) in `./.data/pg`; `DATABASE_URL` switches to hosted Postgres | Runs with zero setup; same SQL in production |
| Auth | Custom sessions (`el_session` cookie, 30 days), passwords + Google/GitHub OAuth, guest sessions merged on sign-up | Guests can start without friction |
| Model calls | `src/lib/gateway.ts`, the only path to Claude | Metering, caps, simulator fallback |
| Payments | Stripe Checkout, Portal and webhooks; test-mode simulator when no keys | Full flow works offline |
| Email | Resend, or a local outbox at `/dev/mail` | Same |

**Offline by default.** With no environment variables set, every external service has a local stand-in: a labelled Claude simulator, a Stripe simulator, a local mailbox and an embedded database. Every feature can be demoed and tested without keys.

### 4.1 Claude gateway
`callClaude({ userId, feature, system, messages, maxTokens, simulate })` does the following:
1. Reserves credits for the call, checking caps per user, per plan and globally (`token_caps`).
2. Calls Claude when live; otherwise runs the feature's simulator, whose output is marked *simulated* in the UI.
3. Charges actual usage to `usage_ledger`; throws `CapError` when out of credits.

Credits: 1 credit = $0.001. Free gets 300 a month, Pro 6,000; top-ups can be bought.

### 4.2 Entitlements
`src/lib/plans.ts` defines Free and Pro. Entitlements are worked out on the server from the user's plan on every request; the browser never decides what is unlocked.

| | Free | Pro ($29/mo, $249/yr) |
|---|---|---|
| Case labs | 4 | 10 |
| Build Studio | – | ✓ |
| Doubts / month | 3 | unlimited |
| Mentor calls | – | 1 included |
| Credits / month | 300 | 6,000 |

### 4.3 Data model (main tables)
- **Identity:** `users`, `sessions`, `oauth_accounts`, `email_tokens`
- **Lab work:** `station_work`, `labels`, `positions`, `bookmarks`, `notes`, `ratings`, `problem_reports`, `certificates`
- **Learning loop:** `activity`, `freezes`, `reviews`, `daily_answers`, `solved_progress`, `tutor_messages`, `course_tutor`
- **Mentoring:** `doubts`, `doubt_messages`, `saved_replies`, `calls`, `notifications`
- **Money:** `subscriptions`, `purchases`, `top_ups`, `coupons`, `stripe_events`, `usage_ledger`, `token_caps`
- **Build Studio:** `prototypes`, `prototype_versions`, `proto_inputs`, `runs`, `run_outputs`
- **Ops:** `waitlist`, `content_state`, `audit_log`, `settings`, `outbox`

The schema is created on first boot (`src/lib/schema.ts`) and seeded with demo accounts and 9 weeks of activity (`src/lib/seed.ts`).

### 4.4 Security and integrity
- **Answers:** keys and graded answers are kept on the server; the client gets question text only.
- **API routes:** auth on every route, and rate limits (for example 150 tutor grades per user per hour).
- **Admin actions:** written to `audit_log`.
- **Build Studio:** domain safety checks in `src/lib/build/safety.ts`. Prototypes in a high-risk domain (health, money, legal, children) show a warning and need a human-review gate before they can pass the ship call.

## 5. Design system

**Direction:** a technical notebook. Paper background, ink type, a single indigo accent and a single alarm red. Mono labels in `[ brackets ]`. A blueprint grid sits behind the hero.

| Token | Value | Use |
|---|---|---|
| `--paper` / `--paper-2` | `#F6F5F1` / `#FBFAF7` | Page / quiet panels |
| `--ink` | `#15171A` | Text, primary borders |
| `--mut` | `#5B606A` | Secondary text |
| `--acc` / `--acc-ink` | `#3346D3` / `#2433A8` | Actions, highlights, progress |
| `--bad` | `#C23B16` | Failures, regressions |
| `--ok` | `#0F7B6C` | Passes, fixes |
| `--line` family | `#D9D6CB` → `#EFEDE6` | Borders and dividers |

Typography: **Inter** (body), **Inter Tight** (display), **JetBrains Mono** (labels, data, code).

**Principles we hold to**
1. **One accent.** Indigo means "act here or this is good", red means "this broke". No other colours carry meaning except the course stage colours inside diagrams.
2. **Few labels per card.** A card shows a name, one line of context and the numbers that matter. Metadata is muted text, not chips. (The Build Studio cards were reworked to follow this.)
3. **Motion explains something.** The hero canvas (`HeroStream.tsx`) shows runs passing the team's checks and then being caught by a human reader; it plays at half speed and stops under `prefers-reduced-motion`. Diagram animation is CSS-only and starts when the diagram scrolls into view.
4. **Hover reveals and doesn't jump.** Use a soft border and shadow, and show arrows only on hover; avoid layout shifts.

The design came from the v6/v7 design canvases in `design/v7/` (HTML mockups and screenshots).

## 6. Key trade-offs

| Decision | Alternative | Reasoning |
|---|---|---|
| Embedded PGlite | Docker Postgres | No setup for contributors; hosted Postgres is one env var away |
| Planted failures in recorded outputs | Live model outputs | Grading needs known answers; live outputs aren't reproducible |
| Offline key-idea grader for the tutor | Always call Claude | Works without keys and with no spend; Claude gives better grading when live |
| Same 10 stations for every case | Case-specific flows | Learners practise one method until they can repeat it |
| Course prose in one Markdown file | CMS | Easy to edit and review in PRs |

## 7. Known limits and open questions
- When a tutor subskill's question bank runs out, earlier questions are asked again.
- Amazon Reviews 2023 is research-only; it must be replaced before any commercial launch.
- Spider ships without its databases, so SQL answers are judged on meaning, not executed.
- No automated test suite yet. Checks are currently `npm run typecheck`, `scripts/dev/check-course.mts` and a headless screenshot run (`scripts/dev/shot.mjs`).
- Cohorts are in the Pro entitlement but have no UI yet.

## 8. Running it

```bash
npm install
npm run dev   # http://localhost:3100
```

Demo accounts and environment variables are listed in the [README](../README.md).
