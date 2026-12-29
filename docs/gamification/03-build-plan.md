# Build plan: what needs to be done

**Read first:** [01-gamification-framework.md](01-gamification-framework.md) for the design, [02-by-case-type.md](02-by-case-type.md) for type differences, and `cases/` for each case.

---

## 1. What the new data gives us, and what it doesn't

Each workbook in `Case Studies/` has the same core sheets:

| Sheet | Rows | Used for |
|---|---|---|
| Expert labels | 700–2,000 traces | Answer key per rubric line, with an evidence sentence (acts 1–2) |
| Final rubric | 7–12 lines | Rule, what counts, edge case and ruling, severity, graded_by, v1 wording, version added (act 2, routing in act 3) |
| All human labels | ~5,400–6,500 | 3 reviewers × 3 rounds with critiques and adjudicated verdicts (reviewer room) |
| Judge J1 kinds / J2 kinds | 600 each | Expert verdict vs judge v1/v2/v3, dev/validation/test split, repeat flips (judge tuning lab) |
| Impact | 6–9 failure modes | Rate, cost per incident, weekly cost, confidence interval, top-3 probability (triage board) |
| Case-specific sheets | varies | Mini-games (see each case doc) |

**The gap:** apart from the recipe requests and the text-to-SQL questions and SQL, the workbooks don't contain the trace text itself (inputs, intermediate steps, outputs, conversations, tool calls). Learners must read real-looking traces, so trace text has to be produced **to match** each trace's labels and evidence. This is the largest piece of work.

Also note: the expert-label sets are deliberately enriched (26–45% failures). The Impact sheet's rates (1–15%) are the production view. The game uses both and teaches the difference.

## 2. Workstreams

### W1 · Data pipeline (xlsx → case packs)
- [ ] Add `scripts/cases/import-xlsx.mjs`: reads each workbook and writes `src/content/cases/<id>.json` in an extended pack format (rubric v1 + final, panel labels, judge kinds, impact, case-specific tables).
- [ ] Generate trace text per trace, constrained by its labels and evidence. Use Claude offline at build time, with a validator that re-checks every generated trace against its labels (code checks where possible; a judge plus human spot-check otherwise). Output must stay deterministic: generate once and commit.
- [ ] Clinician review for 13-07 conversation text; legal-style review for 13-06 contract text.
- [ ] Media: product photos (13-03), bill and order renders (13-05), a SQL sample database (13-04).
- [ ] Keep answer keys server-side only, as today.

### W2 · Shared game components
Built once, reused by every case:
- [ ] **Case file** shell: launch clock, trust meter, act progress, Eval Sense ring (mobile first, 390 px up).
- [ ] **Trace walk** for pipelines (port of the canvas *Query understanding* flow), plus a **turn timeline** (13-07, 13-08) and a **tool-call timeline** (13-09, 13-10).
- [ ] **Hunch lock**, **confidence wager**, and the **verdict card** (what happened, test to add).
- [ ] **Sticky-note wall** with saturation meter.
- [ ] **Edge-case court** and **criteria drift** compare (v1 vs final rubric).
- [ ] **Reviewer room**: disagreement cards, agreement meter across rounds.
- [ ] **Dashboard autopsy**.
- [ ] **Routing sorter** (code / judge / person) with person-only rule.
- [ ] **Judge tuning lab**: confusion matrix, TPR/TNR dials, version switcher, sealed test split, repeat-flip demo.
- [ ] **Triage board**: cost cards with CI bars and coin-flip markers; fix budget with trap fix; regression reveal.
- [ ] **Launch review** scene with consequences replay and memo.
- [ ] **Rank reveal** and calibration strip.

### W3 · Case-specific mini-games
One per case, each listed in its case doc: Clash detector, Query surgeon, Photo vs text, Glossary court, Duplicate hunter, Amended or not?, Signal tracker, Limit tracker, Rewind the trip, Alert desk + Port load slider.

### W4 · Scoring and progression (server)
- [ ] Eval Sense calculation (accuracy 40, calibration 20, judgement under cost 25, rigor 15), computed on the server from the answer key.
- [ ] Stars per station, ranks per act, cross-case skill radar on the profile.
- [ ] Wrong traces feed Daily Trace and spaced review (existing systems).
- [ ] Schema: per-station attempts with confidence, hunch records, judge-lab state, triage choices, ship call and memo. Extends `station_work`.

### W5 · Station reorder and migration
- [ ] Regroup the ten stations into the four acts (framework section 4), if approved.
- [ ] Migrate in-progress learners: finished stations keep credit; the case resumes at the first incomplete act.
- [ ] Update Solved walkthroughs, the report generator and the Learn module links (`STATION_MODULE` in `src/lib/course.ts`) to the new order.

### W6 · Quality and measurement
- [ ] Headless runs of every case and mini-game (the existing verify skill and screenshot script).
- [ ] Reduced-motion and phone-width checks on every screen.
- [ ] Learning metrics, to know whether the game works: pre/post skill check per act, calibration gap over time, transfer task completion ("this week at work"), drop-off per station. Watch for gaming: rising stars without rising accuracy means a mechanic is rewarding the wrong thing.

## 3. Suggested phases

| Phase | Scope | Why this order |
|---|---|---|
| **1 · Vertical slice** | 13-02 Hinglish search, all four acts, shared components W2, scoring W4 | The canvas already prototypes its act 1; one complete case proves the loop |
| **2 · Foundations** | 13-01 Recipe, 13-03 Catalog + their mini-games; station reorder W5 | Completes tier 1 and settles the new order before more content |
| **3 · Intermediate** | 13-04 Text-to-SQL, 13-05 Invoice, 13-06 Contract | Adds the SQL database, document renders and retrieval race |
| **4 · Agents** | 13-08 Shopping, 13-09 Travel, 13-10 Supply | Adds turn and tool-call timelines |
| **5 · Wellness** | 13-07 with clinician review and calm mode | Last, so the sensitive case gets the most mature components and full review |

## 4. Decisions needed before phase 1

1. Approve the four-act station order (framework section 12.1).
2. Confirm the new ten cases replace the current ten.
3. Confirm the expert ship call for each case (each case doc has a proposal).
4. Decide what the `To-do errors` sheet in 13-01 is for.
5. Choose the source for product photos in 13-03 (generated or an open dataset).
