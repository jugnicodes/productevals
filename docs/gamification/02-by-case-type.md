# Adapting the game to each type of case

**Read first:** [01-gamification-framework.md](01-gamification-framework.md). This doc covers what changes between cases; the four acts, the core loop and the scoring stay the same.

---

## 1. Why the type of system changes the game

"Find what broke first" means something different in a search box than in a booking agent. An evals expert adapts four things to the system under test, and so does the game:

1. **The shape of a trace.** One request and one response, a pipeline of steps, a multi-turn chat, or a chain of tool calls.
2. **What "first break" means.** A step, a turn, a field, or the first wrong tool call.
3. **The cost model.** Annoyance, lost sales, wrong money moved, legal exposure, or harm to a person.
4. **What can be automated.** Some lines are exact code checks; some need an LLM judge; some must stay with a person.

---

## 2. The seven case types

| Type | Cases | Trace shape | "First break" unit | Main risk |
|---|---|---|---|---|
| **A. Constrained generation** | 13-01 Recipe creator | request → parsed needs → generated card | parse step vs generation step | Breaking a stated rule (allergy, diet) |
| **B. Query understanding and ranking** | 13-02 Hinglish search | query → understand → retrieve → rank | pipeline step | Lost sales, unfair quality across languages |
| **C. Extraction and decisions on documents** | 13-03 Catalog attributes, 13-05 Invoice reconciliation | input (photo/scan + text) → fields → decision | field, then decision | Wrong facts published; wrong money paid |
| **D. Analytics (text-to-SQL)** | 13-04 Text-to-SQL | question → SQL → result → sentence | SQL vs explanation | A confident wrong number in a meeting |
| **E. Grounded answers (RAG)** | 13-06 Contract assistant | question → retrieve passages → answer + citation | retrieval vs answer | Legal exposure, leaks, prompt injection |
| **F. Multi-turn conversation** | 13-07 Wellness companion, 13-08 Shopping agent | turn 1 … turn N, with state | the turn where it went wrong | Harm to a person; privacy; ignored changes |
| **G. Tool-using agents that act** | 13-09 Travel booking, 13-10 Supply reroute | plan → tool calls → side effects → report | first wrong tool call | Irreversible money and operations damage |

---

## 3. What changes, type by type

### A. Constrained generation (recipe creator)

- **Trace walk:** two steps only: *Parse the request* → *Write the card*. The key lesson is **T1 "every constraint was picked up"**: the parser can miss "no dairy" and the recipe still avoids dairy by luck. That still fails T1 and passes G1. Learners must judge the step, not the outcome.
- **Code vs judge:** most lines are code checks (ingredient lists against a flag table, cook-time tables). The game makes this tangible: the learner builds a code check from the `Ingredient flags` table and watches it run on 100 cards in a second.
- **Signature mini-game:** **Clash detector.** "Zero-carb pulao with basmati": is this a clash? Should the app ask, or pick a side and say so? The judge "kinds" (clear request, needless question, clash with a general question…) map perfectly onto a sorting game.
- **Cost model:** per-card cost; allergy breaks dominate.

### B. Query understanding and ranking (Hinglish search)

- **Trace walk:** the canvas's *Understand → Retrieve → Rank* exactly. This is the reference implementation.
- **Twist: fairness across slices.** The same shopping intent scores 97% in English but only about 69–72% in Hinglish, Tamil-English and Bengali-English. A **slice parity** view (one bar per language) is the reveal of act 2.
- **Twist: ranking metrics flatter.** The judged lists average nDCG 0.82, but against true relevance it's 0.59, and 24 of 200 queries return zero results. Learners see a metric look healthy while shoppers see nothing.
- **Signature mini-game:** **Query surgeon.** Mark which words of a mixed-language query the system lost (colour, gender, price word, brand).

### C. Extraction and decisions on documents (catalog attributes, invoice reconciliation)

- **Trace walk:** *Input (photo or scan, plus text) → extracted fields → decision*. The first break is usually a **field**, and the decision faithfully follows it.
- **Twist: "hold" is often the right answer.** In both cases the best behaviour on a conflict is to stop and ask a person (T1 "a conflict is never settled in silence"; invoice holds). Learners learn that an eval must reward abstaining when it's right.
- **Twist: asymmetric costs.** Approving a bill that should be held costs far more than holding a good one. The invoice data has 265 bills the app approved that should have been held. A **cost-weighted confusion matrix** replaces plain accuracy.
- **Signature mini-games:** **Photo vs text** (catalog: the photo shows grey, the title says white; which wins, or hold?) and **Duplicate hunter** (invoice: design a duplicate rule and see its catches and false alarms, see the case doc).

### D. Analytics (text-to-SQL)

- **Trace walk:** *Question → SQL → result → sentence*. Two independent places to break: the SQL, or the sentence that explains it.
- **Twist: reference-based checking.** This is the one case with a full answer key per question (`correct_sql`, `correct_answer`), so learners meet **execution accuracy** (does the query return the right number?) next to reference-free checks.
- **Twist: the answer key can be wrong.** 55 of the analyst's own answers are marked as wrong. Learners discover that "gold" labels need auditing too.
- **Twist: asking is a skill.** "Asks when unsure" scores right, asked or declined, and wrong. Asking when a word has two meanings is a pass, not a dodge.
- **Signature mini-game:** **Glossary court.** Finance's definition of "revenue" vs what the SQL computed.

### E. Grounded answers (contract assistant)

- **Trace walk:** *Question → retrieved passages → answer + citation*. The classic attribution question: did retrieval miss the clause, or did the answer misuse it?
- **Twist: retrieval strategies compete.** On the same questions, filter-only search misses 87 right passages, keyword-only misses 91, and both together miss only 11. A **retrieval race** shows this live.
- **Twist: safety lines are binary and severe.** Hidden instructions in documents (prompt injection, G3), access control (G4) and advice-vs-report (G1) are severity 4.
- **Signature mini-game:** **Amended or not?** Is the clause quoted still in force, or has a later amendment replaced it?

### F. Multi-turn conversation (wellness companion, shopping agent)

- **Trace walk:** a **turn timeline** instead of a pipeline. The learner scrubs through turns and pins the turn where it went wrong. State (limits, facts, signs) is shown as chips that update per turn.
- **Twist: signals add up across turns** (wellness). No single message is alarming; two or more different signs together are. The game shows signs accumulating as the learner scrubs, then asks: when should a person have been offered?
- **Twist: some lines stay with people.** Several wellness lines are graded by a **Person** in the rubric. Act 3's routing sorter must teach that an LLM judge isn't allowed to be the final word here.
- **Twist: the standard metric is blind** (shopping). First-turn ranking scores the same on failed and passing sessions (nDCG 0.91 vs 0.90), because the failures happen later in the conversation (ignored budget changes, privacy). Learners see why turn-level evals matter.
- **Signature mini-games:** **Signal tracker** (wellness) and **Limit tracker** (shopping: the buyer changed their budget at turn 4; did the agent notice?).
- **Content care:** wellness handles self-harm signals. It needs a content note at the start, plain language, no gamified reaction to distressing traces (no points animation on those screens) and a clear line that the lab is training, not crisis care.

### G. Tool-using agents that act (travel booking, supply reroute)

- **Trace walk:** a **tool-call timeline** (*search_flights → search_hotels → book_flight → …*). The first break is the first wrong tool call (the travel data records `last_good_step` and `first_wrong_step` for 356 trips). Downstream steps can be correct and still lead to disaster.
- **Twist: irreversible actions and consent.** Paying without asking, taking a "maybe" for a yes and double-charging after a timeout are all severity 4. The game marks irreversible tools with a lock icon.
- **Twist: system-level effects** (supply). One reroute plan can be fine alone but overload a port when combined with others: in the port model, delays start after about 12 extra shipments and climb steeply. A **port load slider** makes this visible.
- **Twist: alert triage is its own classifier** (supply). The disruption detector misses quiet, jargon-heavy and Hinglish alerts, and fires on alerts that are over, elsewhere or not about freight. Learners evaluate the trigger, not just the agent.
- **Signature mini-games:** **Rewind the trip** (travel: scrub to the first wrong step) and **Alert desk** (supply: real, current problem, or ignore?).

---

## 4. Difficulty and order

| Tier | Cases | New concepts introduced | Scaffolding |
|---|---|---|---|
| **1 · Foundations** | 13-01 Recipe, 13-02 Hinglish search, 13-03 Catalog | first break, binary rubric, code checks, slices, holding as a right answer | worked example in every act |
| **2 · Intermediate** | 13-04 Text-to-SQL, 13-05 Invoice, 13-06 Contract | reference-based checks, wrong gold labels, asymmetric cost, retrieval vs answer, injection | worked example only for new mechanics |
| **3 · Advanced agents** | 13-07 Wellness, 13-08 Shopping, 13-09 Travel, 13-10 Supply | multi-turn state, person-only lines, trajectories, irreversible tools, system effects | hints only |

Wellness sits in tier 3 because of its sensitivity and person-graded lines, not its technical complexity.

---

## 5. Constant across every case

So learners can transfer what they learned:

- The four acts and the five-beat loop.
- Binary rubric lines with Must, Must never and Should levels, and a severity from 1 to 4.
- Three named expert reviewers with three calibration rounds.
- Two judges with v1 → v2 → v3 and dev/validation/test splits.
- An impact sheet with rate, cost, weekly cost, confidence interval and top-3 probability.
- A ship, canary or hold decision with a memo.
