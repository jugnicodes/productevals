# Gamifying the case labs: the framework

**Status:** proposal, December 2026
**Applies to:** all ten case studies in `Case Studies/` (13-01 to 13-10)
**Builds on:** the "Eval case files" design canvas (the *Query understanding* flow), plus the current 10-station case lab

---

## 1. What we are actually trying to teach

Gamification only helps if it rewards the right skill. So we start with the skill.

A good product-evals practitioner can do six things. Every mechanic in this doc exists to train one of them:

| # | Skill | What "good" looks like | Where it shows up in the data |
|---|---|---|---|
| S1 | **Read a trace and find what broke first** | Stops at the first failing step, doesn't blame the step that faithfully followed bad input | Expert labels + evidence column |
| S2 | **Turn observations into failure modes** | Groups notes into a small set of named, countable failure modes; knows when to stop reading (saturation) | Rubric lines, judge "kinds" |
| S3 | **Write criteria that hold up on edge cases** | Binary pass/fail lines with clear rulings on the hard cases; accepts that criteria change after reading outputs | Final rubric: `rule`, `edge_case_and_ruling`, `version_1` vs `added_in` |
| S4 | **Agree with other experts** | Labels consistently, resolves disagreement with evidence, not seniority | All human labels: 3 rounds, 3 reviewers, adjudicated verdicts |
| S5 | **Automate grading without fooling yourself** | Routes each line to code, an LLM judge or a person; measures the judge against human labels on held-out data | `graded_by`; Judge J1/J2 kinds with v1/v2/v3 and dev/validation/test splits |
| S6 | **Decide with evidence** | Ranks failures by rate × cost with uncertainty; picks fixes; makes a ship, canary or hold call and defends it | Impact sheet: rate, cost, weekly cost, CI, `top3` probability |

**Design rule:** points, stars and ranks are awarded only for these six skills, measured against the expert answer key. Never for clicks, time on page or streak length.

---

## 2. What the research says, and what we take from it

We checked how evals are taught by practitioners and what learning research says about gamification. The short version:

**From evals practice** (Hamel Husain and Shreya Shankar's course and FAQ; Shankar et al., *Who Validates the Validators?*, UIST 2024):

1. **Read traces by hand before writing criteria.** The workflow is *open coding* (free notes on anything wrong) → *axial coding* (group the notes into a failure taxonomy and count). Don't start from a predefined checklist.
2. **Criteria drift is real.** People can't fully define criteria before they've graded outputs, because grading changes the criteria. Our workbooks show exactly this: every rubric has lines `added in v2` or `v3`.
3. **Binary pass/fail, judged per failure mode**, beats 1–5 scales.
4. **Validate the judge against humans** with true-positive rate (TPR, "of real failures, how many does it catch?") and true-negative rate (TNR, "of good outputs, how many does it pass?"), on held-out data, so the judge isn't tuned to the examples it was shown.
5. **Don't outsource the first read.** Domain experts label; an LLM can help cluster notes later.
6. **Stop reading when nothing new appears** (theoretical saturation), typically 30–100 traces.

**From learning research:**

1. **Gamification has a small-to-moderate positive effect on learning** (Sailer & Homner, 2020 meta-analysis: g ≈ 0.49 cognitive). The effect gets bigger with **game fiction** (a story you're in) and **social interaction**. Points and badges alone are the weakest part.
2. **Points and progress bars raise motivation, not learning**, in retrieval practice (2025 experiment). So points must sit *on top of* real practice, never replace it.
3. **For skills (not facts), worked examples first.** Novices learn more from studying a worked example before trying alone. The canvas already does this: *watch one → try with help → on your own*.
4. **Predictions raise attention; retrieval drives learning.** A "lock in your hunch" step is great for engagement, but the learning comes from the practice that follows.

**What we take from this:**

- **Story first.** Every case is a launch under threat, told through one real failing trace. (Game fiction is the strongest moderator.)
- **Score the judgement, not the activity**, against the expert key. Points without real retrieval practice don't teach.
- **Worked → guided → solo** in every act, with support fading.
- **Social without leaderboards of speed:** you calibrate against named expert reviewers whose labels are in the data, and later against cohort peers.

---

## 3. The game in one paragraph

> *Your AI feature launches in a few days. A customer complaint has just landed, and the automated check scored it PASS. You open the case file. In four acts you read the evidence, name the failure patterns, build a check you can trust, and walk into the launch review with a decision. Each judgement you make is scored against what a panel of domain experts decided. The launch clock, the business's trust meter and your Eval Sense score all move with your calls.*

That is the frame of the canvas's *Query understanding* flow (hook → how it works → investigate → how big → CEO blocks launch → how evals catch it → path → worked → quiz → result), extended to a whole case.

---

## 4. A recommended change to the station order

**Today's lab asks learners to write criteria (station 2) before they label traces (station 5).** That's the opposite of how evals experts work, and our own data proves why: every rubric changed after people read outputs.

We recommend regrouping the same ten stations into four acts that follow the expert workflow (and the canvas's learning path: *Trace analysis → Failure taxonomy → Build judges → Ship gate*):

| Act | Canvas name | Stations (new order) | Was |
|---|---|---|---|
| **0 · Cold open** | Hook | One failing trace, the PASS score, the launch clock | new (≈ old S1 framing) |
| **1 · Read** | Trace analysis | 1. Map the product and lock in a hunch · 2. Read traces, find the first break (open coding) | S1, part of S5 |
| **2 · Name** | Failure taxonomy | 3. Group notes into failure modes (axial coding, saturation) · 4. Write the rubric and rule on edge cases · 5. Calibrate with the expert panel and label the queue · 6. Doubt the dashboard | S2, S5, S4 |
| **3 · Automate** | Build judges | 7. Route each line to code, judge or person, and build targeted inputs · 8. Build and calibrate the judge | S3, S6 |
| **4 · Decide** | Ship gate | 9. Rank by rate × cost and pick fixes, catch the regression · 10. Set gates and make the ship call | S7–S10 |

The station *content* mostly survives; the order and the framing change. This is the biggest decision in this doc, so it's listed first under open decisions (section 12).

---

## 5. The core loop (every station uses it)

Every station repeats the same five beats, so learners know the rhythm after one act:

```
  ┌─ 1. STAKES ──── a short scene: what's at risk right now (one screen, animated)
  │
  ├─ 2. HUNCH ───── predict before you look (free, never penalised, saved for later)
  │
  ├─ 3. DO ──────── the real task, on real traces from the case data
  │                 worked example → guided (hints on) → solo (hints off)
  │
  ├─ 4. REVEAL ──── compare with the expert panel, with the reason ("what happened",
  │                 "test to add"), and your hunch shown next to the truth
  │
  └─ 5. CARRY ───── one artefact goes into your case file (a note, a rubric line,
                    a judge, a ranked list), and the launch clock / trust meter move
```

The **case file** is the persistent object across all four acts: it fills up as you play, and at the end it *is* your eval report and ship memo (the app already generates `/cases/[id]/report`).

---

## 6. The scoring system

### 6.1 Eval Sense (the main score, 0–100 per case)

Every gradable judgement is compared with the expert answer key. Four components, each tied to a skill:

| Component | Weight | How it's measured | Skill |
|---|---|---|---|
| **Accuracy** | 40 | Verdicts and "first break" picks that match the expert label, per rubric line | S1, S4 |
| **Calibration** | 20 | How well your stated confidence matches how often you're right (see 6.2) | all |
| **Judgement under cost** | 25 | Weighted by the Impact sheet: missing a severity-4 "Must never" costs far more than a severity-1 "Should" | S6 |
| **Rigor** | 15 | Held-out discipline (didn't peek at the test split), stopped at saturation, cited evidence in notes | S3, S5 |

Severity weights come straight from the rubric (`severity` 1–4) and the Impact sheet's `cost` per incident. A learner who catches every cosmetic issue but misses the duplicate payment scores lower than one who does the reverse, which is exactly the instinct we want.

### 6.2 Confidence wager (calibration)

On key verdicts the learner picks **Sure / Think so / Guessing** before the reveal (from the canvas's "accuse and wager" mechanic, simplified):

| | Right | Wrong |
|---|---|---|
| Sure | +3 | −3 |
| Think so | +2 | −1 |
| Guessing | +1 | 0 |

This is a proper scoring rule in spirit: the best strategy is to say how confident you really are. At the end of each act the learner sees a **calibration strip**: "When you said *Sure* you were right 71% of the time." Calibration is the hidden skill of every good evaluator: knowing when to escalate to another reviewer.

### 6.3 Stars per station (1–3)

- ★ completed with hints
- ★★ completed solo at or above the station's bar (e.g. ≥ 80% agreement with experts)
- ★★★ solo, at or above the bar, **and** well calibrated (≤ 10-point gap between confidence and accuracy)

Stars unlock nothing that blocks learning. They are a mastery signal and feed the rank.

### 6.4 Ranks (skill titles, from the canvas)

Earned per act across all cases, never bought or ground out:

| Rank | Earned by | Act |
|---|---|---|
| Trace Reader | First break found in ≥ 4 of 5 traces, solo | 1 |
| Pattern Finder | Taxonomy with ≥ 80% overlap with the expert failure modes; stopped at saturation | 2 |
| Judge Builder | A judge with TPR and TNR ≥ 0.85 on the held-out test split | 3 |
| Ship Captain | Ship call matches the expert decision, and the memo names the top failure modes by cost | 4 |

Rank names show on the profile and certificate; the canvas's end screen ("Trace Reader · 4/4") is the template.

### 6.5 Two narrative meters (not scores)

- **Launch clock** (days to launch): advances when you finish a station; some choices cost a day ("re-label 50 traces" is right sometimes, but it costs time). Creates real trade-offs without a fail state.
- **Trust meter** (business trust): the canvas's "SHOPPER TRUST COLLAPSING ▼". Drops when a high-cost failure ships, rises when a gate catches one. Used in the consequences scene of act 4.

---

## 7. The four acts, stage by stage

For each stage: the learning goal, what the learner does, the mechanic, how it's scored, the reveal, and the animation.

### Act 0 · Cold open (1–2 minutes)

- **Goal:** care. Feel that a passing score can hide a real failure.
- **Do:** see one real failing trace from the case (taken from the evidence column), with the automated check's PASS stamped on it and the launch countdown.
- **Mechanic:** none yet; pure story. One tap: "See how it works".
- **Animation:** the result card rises, the PASS stamp lands, the countdown ticks. (Canvas screens *Hook* and *How search works*.)

### Act 1 · Read (trace analysis)

**Station 1: Map the product, lock in a hunch.**
- **Goal:** know the system's steps so you can blame the right one.
- **Do:** tap each step of the pipeline diagram (e.g. *Understand → Retrieve → Rank*); then lock in a hunch: "Which step breaks most often?"
- **Mechanic:** **Hunch lock.** Free, never penalised, revealed at the end of act 2 ("You guessed Rank; it was Understand").
- **Score:** none (attention, not assessment).

**Station 2: Find the first break.**
- **Goal:** S1.
- **Do:** worked trace (watch the words get lost) → 2 guided traces (hint available) → 4–5 solo traces. For each: tap the first step that broke, or "Nothing broke", and write one note in your own words.
- **Mechanic:** **Trace walk** from the canvas: each step lights up as you inspect it; the wire turns red from the first break onward; "don't blame" tags appear on downstream steps that faithfully followed bad input. Include at least one **passing** trace per round ("Record passes too, so you know how often it works").
- **Score:** accuracy against the expert label, with the confidence wager. The note isn't auto-graded in act 1; it feeds act 2.
- **Reveal:** "WHAT HAPPENED" and "TEST TO ADD" cards (canvas quiz verdict), built from the evidence column and the matching rubric line.
- **Animation:** scan beam down the trace, red wire propagation, verdict card rise.

### Act 2 · Name (failure taxonomy)

**Station 3: Group the notes (axial coding).**
- **Goal:** S2.
- **Do:** the learner's own notes from station 2, plus notes from more traces, appear as sticky notes. Drag them into clusters and name each cluster.
- **Mechanic:** **Sticky-note wall** + **saturation meter**: a small chart of "new failure modes found per 10 traces". When it flattens, the game says "You can stop reading here", which teaches when to stop.
- **Score:** overlap between the learner's clusters and the expert failure modes (rubric lines). Partial credit for merged or split modes, with a note on why.
- **Reveal:** the expert taxonomy slides in beside yours; matched modes snap together, missing ones glow.

**Station 4: Write the rubric and rule on edge cases.**
- **Goal:** S3.
- **Do:** for each failure mode, pick or write a binary rule and its level (**Must**, **Must never**, **Should**), then rule on edge cases.
- **Mechanic:** **Edge-case court.** Each rubric line has an expert ruling on a hard case (`edge_case_and_ruling`). The learner hears the case and rules pass/fail; the expert ruling and its reason follow. **Criteria-drift moment:** show the team's *v1* rubric (`version_1` column) next to the final one, so the learner sees which lines only appeared after reading outputs (`added_in v2/v3`).
- **Score:** edge-case rulings against experts (wagered).

**Station 5: Calibrate with the panel, then label the queue.**
- **Goal:** S4.
- **Do:** label a set of traces per rubric line. Then meet the panel: three named reviewers whose real labels and critiques are in the data (for example Nandini, Farid and Leena on the recipe case).
- **Mechanic:** **Reviewer room.** Disagreements surface as cards: "You said pass, Farid said fail: *ginger is in the steps but not in the list*." The learner resolves each with evidence. An **agreement meter** shows the panel's own improvement across three rounds (in every case it rises from about 0.93 to 0.98 agreement with the adjudicated verdict), and the learner's own agreement is plotted against it.
- **Score:** agreement with the adjudicated verdict; bonus for resolving a disagreement correctly with a cited reason.

**Station 6: Doubt the dashboard.**
- **Goal:** know why the team's number lied.
- **Do:** the dashboard shows the pass rate under the v1 rubric. The learner finds the reasons it's wrong: missing lines, lines that pass by luck (e.g. "every order had one item, so the sum happened to be right"), a test set that isn't representative.
- **Mechanic:** **Dashboard autopsy.** Tap each suspicious number to see the evidence behind it. One built-in trap per case: the labelled set has a much higher failure rate (≈ 26–45%) than production (1–15% on the Impact sheet) because it was *enriched* with hard cases, and the learner must not read one as the other.
- **Score:** finding the planted reasons (multiple choice with wager).

**End of act 2:** the hunch from station 1 is revealed next to the truth; rank **Pattern Finder** if earned.

### Act 3 · Automate (build judges)

**Station 7: Route each line, and build targeted inputs.**
- **Goal:** S5 (routing); old S3 (inputs).
- **Do:** drag each rubric line into **Code**, **LLM judge** or **Person**. Then pick the slices the test set must cover (e.g. Hinglish, low-light photos, timeouts).
- **Mechanic:** **Routing sorter** with a cost and latency budget: code is cheap and exact, a judge is flexible but must be validated, a person is the gold standard and the most expensive. Compare with the expert routing (`graded_by`). Wellness lines graded by a **Person** make the point that some lines should never be fully automated.
- **Score:** routing matches, weighted by severity.

**Station 8: Build and calibrate the judge.**
- **Goal:** S5 (validation).
- **Do:** start with the team's judge v1. See its confusion matrix on the **dev** split. Pick changes to the judge prompt (add examples of the failure kinds it misses, define the edge rulings, split one judge into two).
- **Mechanic:** **Judge tuning lab**, built on the real v1 → v2 → v3 data. Every case has the same arc, and it's the lesson:
  - **v1 is too lenient.** It catches only about 5–45% of real failures (TPR) while passing most good outputs.
  - **v2 overcorrects.** It catches more failures (roughly 40–85%), but in most cases it now flags a third or more of good outputs as failures (TNR drops to about 0.4–0.7). Learners feel the trade-off.
  - **v3 is calibrated:** TPR and TNR both about 0.90 or better.

  Then the **sealed envelope**: the test split can be opened **once**. Peeking earlier costs Rigor points. A **repeat-flip** moment runs the judge twice on the same items: about 6–8% of verdicts flip, so the learner sees why one run isn't proof.
- **Score:** final TPR and TNR on test (against the v3 bar), plus rigor.
- **Animation:** confusion-matrix cells count up; the TPR/TNR dials swing as versions change; the envelope seal breaks once.

**End of act 3:** rank **Judge Builder** if earned.

### Act 4 · Decide (ship gate)

**Station 9: Rank by rate × cost, pick fixes, catch the regression.**
- **Goal:** S6.
- **Do:** rank the failure modes for fixing. Then spend a fix budget, re-run, and spot what got worse.
- **Mechanic:** **Triage board.** Each failure mode is a card with its rate, cost per incident, weekly cost and a confidence interval bar (`lo`–`hi`). The twist in most cases: **the most frequent failure is not the most expensive one** (e.g. in the recipe case, "steps and list don't match" is most frequent, while "breaks a diet or allergy rule" costs more than four times as much a week). Cards whose `top3` probability is between 0.3 and 0.7 are marked **coin-flip**: the data can't tell yet, and the right move may be to collect more traces. Every fix menu includes one tempting trap: **"Upgrade to a bigger model"** (from the canvas), which costs budget and doesn't target the failure.
- **Score:** ranking against expected weekly cost; fix choices that target the top modes; spotting the regression.

**Station 10: Gates and the ship call.**
- **Goal:** S6.
- **Do:** set release gates (which "Must never" lines block launch, which go to canary, what's monitored), then choose **Ship**, **Canary** or **Hold**, and write a 3-line memo.
- **Mechanic:** **The launch review** (boss scene). The CEO's three "No idea" questions from the canvas (*How many fail? How bad? How will we know after launch?*) now get answered from the learner's case file. The **consequences replay** (from the canvas's Detective draft) plays out the choice over a simulated week: trust meter, complaints and money.
- **Score:** decision against the expert call; memo names the top modes by cost and the gates.
- **Reveal:** "This week at work": one concrete task to try on the learner's real product (canvas end screen).

**End of act 4:** rank **Ship Captain** if earned; the case file becomes the shareable eval report.

---

## 8. Progression across cases

- **Tiers.** Foundations (13-01 to 13-03), Intermediate (13-04 to 13-06), Advanced agents (13-07 to 13-10). See [02-by-case-type.md](02-by-case-type.md).
- **Scaffolding fades across cases**, not just within one: in tier 1 every act has a worked example; in tier 3 only new mechanics get one.
- **Unlocks are by skill, not by grind:** a case unlocks when the previous one's Act 1 is done (current free/Pro split stays).
- **Spaced replay.** Traces the learner got wrong come back as the **Daily Trace** 1, 3 and 7 days later (the app already has Daily Trace and spaced review).
- **Cross-case mastery map.** The six skills as a radar on the profile, built from Eval Sense components, so the learner sees *which* skill to practise, not just a total.

---

## 9. Social, without the bad parts

- **Expert panel as characters.** The reviewers in each workbook are recurring voices with real critiques, so disagreement and calibration feel human.
- **Cohort calibration (later).** Compare your labels with your cohort's on the same traces; the conversation is about *why*, never about who was fastest.
- **No speed leaderboards.** Speed rewards guessing, which is the opposite of the skill.
- **Mentor hooks.** "Ask a mentor about this trace" on any reveal you disagree with (uses the existing doubts system).

---

## 10. Animation guidelines (from the canvas)

The canvas got this right; we keep its rules:

1. **Motion explains cause.** Wires turn red from the first break onward; downstream steps grey out with "don't blame"; numbers count up only when the number is the point (stakes, scores).
2. **One beat at a time.** Cards rise in sequence with short stagger (≈ 80–140 ms), entrances ≈ 300–450 ms, ease-out.
3. **The waiting CTA shines.** When the learner should act next, the button gets a slow shine (the canvas's `shine 2.8s` loop), nothing louder.
4. **One celebration per act.** The rank reveal (score ring fills, title lands). No confetti on every answer.
5. **Reduced motion.** Under `prefers-reduced-motion` everything appears in its final state; count-ups show the end number.
6. **Mobile first.** The canvas is 390 × 844; every station must work one-handed on a phone, then scale up to the desktop lab layout.

---

## 11. Anti-patterns we will not ship

| Anti-pattern | Why not |
|---|---|
| XP for time spent, clicks or pages read | Rewards activity, not skill (overjustification risk) |
| Lives, game over, hard fails | Learners stop taking risks; guessing then hiding errors is the opposite of eval culture |
| Streaks that punish a missed day | Turns learning into a chore; we keep the gentle streak with freezes that already exists |
| Points for agreeing with the AI judge | The judge is the thing under test; the reference is always the human expert panel |
| Hiding the answer behind a paywall mid-station | Breaks the reveal beat, which is where the learning happens |
| Random rewards (loot boxes) | No learning value; erodes trust |
| "Correct" answers with no reason | Every reveal says *what happened* and *the test to add* |

---

## 12. Open decisions

1. **Reorder stations into the four acts** (section 4)? *Recommended: yes.* It matches the evals workflow and the canvas. Cost: content and code for station order, and a migration for in-progress learners.
2. **Do the new ten cases replace the current ten?** The new workbooks cover different products (only recipe, text-to-SQL, contracts and travel overlap in theme). *Recommended:* replace, and keep the old packs available read-only for learners mid-case.
3. **Trace text.** The workbooks hold labels, evidence, rubrics and judge results, but not the full trace text (inputs, steps and outputs) for most cases. Traces must be generated to match the labels, as the current `scripts/cases/*.mjs` pipeline already does. See [03-build-plan.md](03-build-plan.md).
4. **How much writing is graded?** Act 1 notes and the act 4 memo could be graded by an LLM judge (validated, of course) or self-assessed against the expert note. *Recommended:* self-assessment with an expert comparison first; LLM grading later behind the gateway.

---

## Sources

- Hamel Husain, [Why is error analysis so important in AI evals, and how is it performed?](https://hamel.dev/blog/posts/evals-faq/why-is-error-analysis-so-important-in-llm-evals-and-how-is-it-performed.html) and [What parts of evals can be automated with LLMs?](https://hamel.dev/blog/posts/evals-faq/what-parts-of-evals-can-be-automated-with-llms.html)
- Shankar, Zamfirescu-Pereira, Hartmann, Parameswaran, Arawjo, [Who Validates the Validators? Aligning LLM-Assisted Evaluation of LLM Outputs with Human Preferences](https://arxiv.org/abs/2404.12272) (UIST 2024)
- [Building eval systems that improve your AI product](https://www.lennysnewsletter.com/p/building-eval-systems-that-improve-your-ai-product) (Lenny's Newsletter) and [Evals](https://newsletter.pragmaticengineer.com/p/evals) (The Pragmatic Engineer)
- David Gérouville-Farrell, [LLM evals, lesson 1](https://thingsithinkithink.blog/posts/2025/06-08-llm-evals-lesson-1/) (notes on the Husain and Shankar course: Three Gulfs, analyse–measure–improve)
- Sailer & Homner (2020), [The gamification of learning: a meta-analysis](https://link.springer.com/article/10.1007/s10648-019-09498-w), *Educational Psychology Review*
- [Points and progress bars enhance motivation but not learning in adaptive retrieval practice](https://research-portal.uu.nl/ws/portalfiles/portal/277804433/1-s2.0-S0747563225003097-main.pdf) (2025)
- [Learning depends on knowledge: retrieval practice benefits differ for facts and skills](https://link.springer.com/10.3758/s13423-021-01904-1)
