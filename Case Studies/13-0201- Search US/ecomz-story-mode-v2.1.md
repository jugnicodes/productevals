# Ask Ecomz story mode: flow, design and content

| | |
|---|---|
| **Case** | 13-0201 · Search US (shown to learners as "Ask Ecomz") |
| **Document version** | v2.1 · 27 December 2026 |
| **Replaces** | `ecomz-story-mode-v2.0.md` and `ask-larkbay-flow.md` (v1.0). Keep both for history. |
| **Covers** | Act 1 "Read" in full (flow, design, every line of content, data), the shared shell and design system, Acts 2–4 at step level, and a playbook for building the next case the same way |
| **Live route** | `/play/ask-larkbay` (Act 1), `/play/ask-larkbay/act-2` … `act-4` |
| **Status** | Act 1 is reworked and checked on mobile and desktop. Acts 2–4 use the new shell. Act 3 still needs the "round two" rebuild (see §9). |

> **Naming.** The learner sees **Ecomz** everywhere. File names, routes, IDs and storage keys still say `larkbay` and should stay that way, so saved progress and links keep working.

## Version history

| Version | Date | What changed |
|---|---|---|
| v1.0 | Before Dec 2026 | `ask-larkbay-flow.md`: 20-screen case flow across brief, round one, round two and wrap-up. |
| v2.0 | 27 Dec 2026 | Story mode rebuilt around a shared shell (left step list, progress strip, mode tints). Act 1 intro grew from 5 to 11 screens. Rounds grew from 8 to 15 searches each, with a break and recap after each. Warm liquid-glass look. Intro quizzes and the "hunch" pick removed. Renamed Larkbay → Ecomz. Trend evidence added. |
| v2.1 | 27 Dec 2026 | Hints removed from every round. Three round-2 searches became "Which parts are wrong?" multiple-select questions that say how many are wrong (q001 Indy 500, q068 winter coat, q221 gibberish). Recaps updated. |

---

## Contents

1. [What the story mode is for](#1-what-the-story-mode-is-for)
2. [Act 1 at a glance](#2-act-1-at-a-glance)
3. [Act 1, screen by screen (full content)](#3-act-1-screen-by-screen-full-content)
4. [Round data: all 30 searches](#4-round-data-all-30-searches)
5. [Scoring, grading and saving](#5-scoring-grading-and-saving)
6. [Shell and design system](#6-shell-and-design-system)
7. [Illustrations and reusable components](#7-illustrations-and-reusable-components)
8. [Acts 2–4 at step level](#8-acts-24-at-step-level)
9. [Open items](#9-open-items)
10. [Playbook: building the next case study](#10-playbook-building-the-next-case-study)
11. [Sources](#11-sources)
12. [Where things live (files)](#12-where-things-live-files)

---

## 1. What the story mode is for

The learner plays the **AI PM for search at Ecomz**, an invented US marketplace with about 2 million searches a week. An LLM turns each typed search into 17 fields. The dashboard says 97.6% of outputs are fine. Experts checked by hand and found 67% right. Leadership has put the launch on hold.

Over four acts the learner builds an eval, following the seven steps:

| Act | Name | Eval steps | What the learner does | What they hand in |
|---|---|---|---|---|
| 1 | Read | 1 Read | Read 30 real searches and name the first mistake in each | A feel for how it fails |
| 2 | Define | 2 Name, 3 Measure | Group the mistakes; turn each into a metric with a clear pass and fail | Metrics and a guideline |
| 3 | Automate | 4 Automate, 5 Validate | Write an LLM judge and check it against expert verdicts | A judge you can trust |
| 4 | Decide | 6 Decide, 7 Watch | Choose fixes, set release gates, make the launch call | A launch call |

**Design principles we kept to**

- **Teach the why before the how.** Five screens explain the problem (why natural-language search is hard, why an LLM, how search works, why it matters, why evals) before the learner touches an eval.
- **Real data, invented company.** Every search, output and expert verdict comes from the case data. Only the company is made up, and the Problem statement screen says so.
- **Show, then let them touch it.** Each idea comes with an animated vector scene or something to tap (traps, misreads, a "Run the eval" button).
- **Be honest that reading is boring.** Nudges say so and explain why it still matters. Breaks are built in.
- **Little text, plain words.** Short sentences, simple words, highlights only on the one number or phrase that matters.
- **Warm and calm.** Warm colours only, frosted glass panels, thin lines, no loud animation on buttons.

---

## 2. Act 1 at a glance

17 steps in five parts, about 45 minutes. Each step has a **mode**, which slightly tints the stage background so the learner can tell learning, quizzing and scoring apart.

| # | Step id | Step list label | Part | Mode | Main button |
|---|---|---|---|---|---|
| 1 | `job` | Your job (screen title: Problem statement) | The case | learn | Why natural-language search is hard |
| 2 | `hard` | Why natural-language search is hard | The case | learn | Why an LLM |
| 3 | `llm` | Why an LLM | The case | learn | See how search works |
| 4 | `how` | How search works | The case | learn | Why it's critical (unlocks after trying both misreads) |
| 5 | `critical` | Why it's critical | The case | learn | Why evals |
| 6 | `whyevals` | Why evals | The case | learn | What an eval is |
| 7 | `evals` | What an eval is | The case | learn | How it's done, and your part |
| 8 | `evaldo` | How it's done · your part | The case | learn | Get ready |
| 9 | `traces` | Read outputs yourself | Get ready | learn | Why it's worth it |
| 10 | `byeye` | Boring but critical | Get ready | learn | Watch one first |
| 11 | `worked` | Worked example (3 examples × 3 steps) | Get ready | learn | Next step → Next example (n of 3) → Start round 1 |
| 12 | `r1` | Round 1 · 15 searches | Round 1 | quiz | Pick what broke first → Check my answer → Next search / Finish round 1 |
| 13 | `b1` | Break and recap | Round 1 | score | I'm back · start round 2 |
| 14 | `r2` | Round 2 · 15 searches (3 multiple-select) | Round 2 | quiz | same as round 1; on multiple-select searches: Pick every wrong part → Check my answer |
| 15 | `b2` | Break and recap | Round 2 | score | I'm back · last check |
| 16 | `check` | Does it transfer? | Wrap up | quiz | Answer all three → Check my answers → See your result |
| 17 | `end` | Your result | Wrap up | score | Next: Act 2, Define / Replay act 1 |

**Back** works step by step inside the worked examples and inside a round (one search back) before it leaves the screen. The step list jumps to any screen.

**Learning arc of the intro:** problem → trend and challenge → solution choice → mechanism → stakes → why measure → what measuring is → the plan → mindset → demo → practice.

---

## 3. Act 1, screen by screen (full content)

Conventions: **k** = small kicker above the title, **t** = title, **l** = lead line. "Visual" lists illustrations. Text in quotes is what the learner sees.

### 3.1 Problem statement (`job`)

- **k:** Case 13-0201 · Ask Ecomz
- **t:** Problem statement
- **l:** You're the AI PM for search at Ecomz, a US marketplace that sells everything from sneakers to spark plugs, with about 2 million searches a week.

**Brief card** (three sections, highlights shown in **bold**):

- **THE PRODUCT.** Ask Ecomz lets shoppers **search the way they talk**: whole sentences with limits ("under $700"), exceptions ("no memory foam") and things a product must fit ("for a 2014 Honda Accord").
- **HOW IT WORKS** (numbered list):
  1. **The shopper types** a sentence, the way they'd ask a store clerk.
  2. **An LLM reads it** and fills in **17 fields**: product, brand, model, price limit, exclusions and more.
  3. **The search engine** Ecomz already had finds, filters and ranks products using those fields.
- **THE PROBLEM.** The dashboard says **97.6%** of outputs are fine. Experts who checked by hand found only **67% right** (red highlight). When the LLM misreads a search, the page still looks tidy, so **nobody notices**.

**Visual:** CoachScene (a purse turning into a couch). Query chip: `coach purse outlet brown leather crossbody`.
Note: "The shopper wants a Coach bag. The model understood a **couch**, and every step after it faithfully showed sofas."

**THE ASK card:** Leadership has put the launch **on hold** until someone can answer three questions: **how often** is it wrong, **how bad** are the mistakes, and **is it safe to ship**? That someone is you.

**WHAT YOU'LL HAND IN, OVER FOUR ACTS**
1. Read: Find the first mistake in real outputs.
2. Guidelines and metrics: So any reviewer gives the same verdict.
3. An LLM judge: Checked against expert verdicts.
4. A launch call: With gates and a plan to turn it off.

Footnote: "Ecomz is invented for teaching. The 500 searches, outputs and expert verdicts are realistic and come from the case data."

If saved progress exists, a link under the button says "Continue where you left off (step n of 17)". The act never resumes on its own.

### 3.2 Why natural-language search is hard (`hard`)

- **k:** Why natural-language search is hard
- **t:** Shoppers have started talking to search
- **l:** Search used to mean typing two or three keywords. Now people describe what they want in full sentences, and expect the store to understand.

**The trend** (three glass cards: big number, line, source link):

| Big number | Text | Source |
|---|---|---|
| **3×** | Searches in Google's AI Mode are about three times as long as classic Google searches. | Google, 2026 |
| **300M+** | Amazon customers used Rufus, its AI shopping assistant, in 2025. Amazon credits it with about $12B in extra yearly sales. | Amazon, via Fortune |
| **+693%** | Visits to US retail sites coming from AI tools, 2025 holiday season vs the year before. Those visitors converted 31% more often. | Adobe, 2026 |

**Ecomz sees the same:** a split bar of the 500 test searches. **12%** are 1 to 3 words (e.g. "carhartt beanie"), **88%** are 4 words or more (e.g. "queen mattress firm, under $700, no memory foam"). Caption: "Ecomz's 500 test searches".

Underlying length data: 1–3 words 61 · 4–8 words 292 · 9–14 words 90 · 15+ words 57.

**Why it's hard.** "A sentence carries meaning that single words don't. Six things trip search up. Tap each one (n of 6 seen)."

A 3×2 grid of icon buttons. Tapping one shows a detail card: the query, what keyword search does (red row), what it should understand (green row).

| Trap | Query | Keyword search | Should understand |
|---|---|---|---|
| "No" means no | queen mattress firm, under $700, no memory foam | Sees the words "memory foam" and ranks memory foam mattresses first. It ignores "no". | Exclude memory foam. Price up to $700. Firm, queen. |
| Brands that are words | honeycrisp apples 3 lb bag | "Apple" is a huge brand, so chargers and phone cases crowd out the fruit. | Fresh fruit. No brand. |
| Numbers mean different things | used toyota tacoma 4x4 under 80k miles | Can't tell miles from dollars. A price filter reads $80,000. | Mileage up to 80,000. No price limit. |
| The thing it fits | case for iphone 15 pro clear magsafe | "iPhone 15 Pro" is the strongest match, so phones outrank cases. | Product: case. Fits: iPhone 15 Pro. |
| Ideas, not products | gift for dad who has everything under $50 | Finds products with "dad" in the title: mugs and T-shirts. | Three to six different gift ideas, each under $50. |
| Other languages | robe de mariée taille 12 sans dentelle | Few English listings match. "Dentelle" (lace) pulls in lace dresses. | Wedding dress, size 12, exclude lace. |

Closing line: "And stores already struggle: **39%** of ecommerce sites have trouble with searches that name a feature, and **43%** with ones that describe a use (Baymard Institute, 2026)."

### 3.3 Why an LLM (`llm`)

- **k:** Why an LLM
- **t:** Read the request, not the words
- **l:** Ecomz had three ways to understand a search. Watch each one handle the same kind of request.

**Visual:** ReadScene (word-by-word matching vs reading the whole sentence).

**Heading: "Three ways to understand a search"**. Subtitle: "Ecomz could keep matching words, write rules, or let an LLM read the sentence."

Three cards, each with an animated vector (ApproachArt):

| # | Name | Tag | How | ✓ Good | ✕ Bad |
|---|---|---|---|---|---|
| 1 | Match the words | Keyword search, today | Finds listings that share words with the search. Every word counts the same. | Fast, cheap and predictable. | "No memory foam" still matches memory foam. Small words like "no" are ignored. |
| 2 | Write rules | A parser engineers maintain | Engineers write if-then rules: "under N" means a price limit, "for a car" means it must fit. | Works for the patterns someone thought of. | Shoppers keep inventing new ways to say things. "Under 80k miles" breaks the price rule, and every fix adds another rule. |
| 3 | Let an LLM read it (highlighted) | Ask Ecomz | An LLM reads the whole sentence and writes the same 17 fields every time. | Understands limits, exceptions and fits, in any wording or language. | When it misreads, the page still looks tidy and confident. |

**WHY THE PM CHOSE THE LLM** (SwapScene: only the reading step is swapped, the rest of search stays):
- 🎯 **One small job.** Sentence in, 17 fields out. Nothing else in search changes.
- 🔍 **Easy to check.** Each output can be compared field by field with the right answer.
- 🗣️ **Fits how people talk.** Limits, "no", "fits my car", other languages, with no new rules to write.

**THE CATCH** (red label, LoudQuietScene): "Keyword search fails **loudly**: a messy page anyone can see is wrong. An LLM fails **quietly**: a tidy, confident page of the wrong things. You can't see its mistakes unless you **measure them**. That's what this case is about."

### 3.4 How search works (`how`)

- **k:** How search works
- **t:** Everything after step one trusts step one
- **l:** Follow one search from the phone to the results page. Then break it.

**Toggle:** Read right / Read wrong. **Visual:** LarkHowScene, a compact pipeline (phone → LLM writes fields → find, filter, rank → results back to the phone). In "Read wrong" one field turns red and the wrong products flow back.

Notes under the diagram:
- Right: "The LLM only writes the fields. Find, filter and rank are the same engine Ecomz already had."
- Wrong (red): "One wrong field, and every later step does its job perfectly, on the wrong thing. The page looks normal."

**Two real misreads** card ("n of 2 tried", "Tap a search to see what went wrong."). Two tappable rows, then three numbered steps:
1. **The shopper typed:** the query
2. **The model misread** + mistake tag, and a table of only the fields that differ (Field · Model wrote · Should be)
3. **So the page showed:** two mini result pages side by side (What they saw / What they wanted), then a one-line reason

| Search | Query | Mistake | What they saw | What they wanted | Reason |
|---|---|---|---|---|---|
| iPhone case becomes an iPhone | iphone 15 pro case clear magsafe | Wrong product | iPhone 15 Pro, 128 GB · iPhone 15 Pro Max · iPhone 15, renewed | Clear MagSafe case · Crystal-clear case · MagSafe slim case | The shopper wants a case. The app searched for the phone. |
| Peanut allergy snacks become peanut snacks | snacks for a kid with a peanut allergy, no tree nuts either, individually wrapped for school | "No" turned into "yes" | Peanut butter crackers · Honey roasted peanuts · Peanut snack packs | Nut-free fruit bars · Allergy-safe pretzels · Wrapped rice crisps | Peanuts must be excluded. The app added peanut as a flavor. |

The main button stays locked ("Try another search below first") until both are opened.

### 3.5 Why it's critical (`critical`)

- **k:** Why it's critical
- **t:** The dashboard says 97.6%
- **l:** And leadership still won't launch.

**Visual:** GaugesScene (two gauges: readable 97.6% vs right 67%).
Note: "The dashboard only counts outputs that can be **read**. Experts checked whether they were **right**."
Rolling number: **693,000 misreads every week** · at 2 million searches a week.

**Heading: "Four leaders, four questions"**. Subtitle: "Each one needs a different number before saying yes." A 2×2 grid with a vector avatar (portrait plus a role badge: chart, shield, $, gauge) and the question in a speech bubble:

| Leader | Asks | (What they need, used later in Act 4) |
|---|---|---|
| VP of Product | How often does it misunderstand people, and who? | A pass rate for each group |
| Head of Trust and Safety | Can it show someone what they told us to avoid? | A gate of zero ignored exclusions |
| CFO | What does one mistake cost us? | Failures ranked by weekly cost |
| Head of Search | How will we know if the next model is worse? | A test set that runs on every release |

Nudge 🤔: "Whenever you see a big success number, ask: **a percentage of what?** Readable isn't the same as right."

### 3.6 Why evals (`whyevals`)

- **k:** Why evals
- **t:** "It looks fine" isn't an answer
- **l:** Leadership needs a number they can trust. Here's how teams usually check a launch, and why each one misses.

| Check | What people say | Why it misses |
|---|---|---|
| Try a few searches | "I tried 20 searches. It feels great." | Shoppers send 2 million a week. A demo shows what you thought to try. |
| Watch the dashboard | "97.6% success." | It counts outputs that can be read, not ones that are right. |
| Wait for complaints | "Nobody has complained." | Most shoppers who see the wrong page just leave. A complaint is the tip of the iceberg. |

**Visual:** IcebergScene (complaints above the water, silent leavers below).

**AN EVAL INSTEAD** (green card): "The same 500 real searches, checked the same way, on every release. It turns 'seems fine' into '67% right, and here are the mistakes that hurt most'. That number is what unblocks the launch, and what tells you if the next release got better or worse."

Nudge 📌: "A demo shows what you thought to try. An eval shows what shoppers actually do. Leadership can sign off on the second one."

### 3.7 What an eval is (`evals`)

- **k:** What an eval is
- **t:** An exam your AI sits on every release
- **l:** Fixed questions, an answer key, clear marking rules and a grade. Run it again after every change, and you can tell better from worse with a number instead of a feeling.

**Visual:** EvalScene (outputs checked against an answer key into a score).

**School exam vs eval** table:

| In a school exam | In an eval | Detail |
|---|---|---|
| The questions | Real inputs | 500 real searches shoppers typed, from short to messy. |
| The answer key | A golden dataset | For each search, the 17 fields an expert says are right. |
| The marking rules | Checks, pass or fail | "Is every limit kept?" "Is the brand right?" One question per kind of mistake. |
| The grade | A score you track | The share that pass, overall and per group. Same exam, every release. |

**TRY IT · A TINY EVAL OF FOUR SEARCHES** ("One check: do the fields match the answer key?"). Each row shows Wrote vs Key and a "?" until the learner presses **▶ Run the eval**. Verdicts then appear one by one:

| Search | Wrote | Key | Verdict |
|---|---|---|---|
| desk lamp warm light dimmable for small apartment | desk lamp · warm light, dimmable · small apartment | same | ✓ Pass: Every field matches. |
| coach purse outlet brown leather crossbody | product: couch · no brand | crossbody bag · brand Coach | ✕ Fail: Wrong product, brand lost. |
| lg c4 55 inch wall mount | TV wall mount · fits LG C4 55 inch | same | ✓ Pass: The mount, not the TV. Right. |
| used toyota tacoma 4x4 under 80k miles | pickup truck · Toyota Tacoma · price max $80,000 | … · max mileage 80,000 | ✕ Fail: Miles read as dollars. |

Score bar: "2 of 4 pass · 50%". Then: "That's an eval. The real one runs 500 searches through nine checks on every release. For the current release it says **67% right**."

**WHO DOES THE CHECKING**

| Who | Does | Example |
|---|---|---|
| Code | Fast, exact checks. | Is the output valid? Did the $700 limit reach the price field? |
| An LLM judge | Checks meaning, at scale. | Did "no memory foam" end up as an exclusion, not a search word? |
| A person | The hard calls, and checking the judge. | Experts labelled the 500 so everything else can be tested against them. |

**ONE TRAP:** "Don't compare text letter by letter. Exact match with the answer key said **49.6%** right; the experts passed **67%**. Good answers can be worded differently, so good checks look at meaning, field by field."

### 3.8 How it's done · your part (`evaldo`)

- **k:** How it's done
- **t:** Seven steps, four acts. You do every one.
- **l:** Building an eval is a sequence of seven steps. Each act of this case covers one or two of them, and ends with something you hand in.

A vertical timeline. Each act shows: ACT n + name (Act 1 tagged "Starts now"), the eval steps as small numbered pills, what you do, and "Hand in: …" (see the table in §1).

**FOUR WORDS YOU'LL USE**
- **Golden dataset:** 500 real searches, each with the expert's right answer.
- **Metric:** One pass-or-fail question, and what it's divided by.
- **LLM judge:** A model that checks one thing and says pass or fail.
- **Release gate:** A rule a release must pass before it ships.

Note: "**Time:** about four hours across the four acts, in as many sittings as you like. Progress saves as you go, and the step list takes you back to any screen."

### 3.9 Read outputs yourself (`traces`)

- **k:** Before you start
- **t:** Read the outputs yourself
- **l:** Before any metric, judge or dashboard, someone has to look at real outputs, one by one. In this case, that's you.

**Flow diagram** (four numbered stages, stage 1 marked "You are here"):
1. Read outputs by hand: One by one. Name the first mistake in each, and the passes. (Act 1)
2. Name and count the mistakes: Group them by the fix. Write metrics a team can apply. (Act 2)
3. Automate the checks: Code for rules, an LLM judge for meaning. Test the judge against experts. (Act 3)
4. Gate the launch: Rules every release must pass before it ships. (Act 4)

Loop line: "After launch, new searches arrive. Read a fresh batch and the loop starts again."

**WHY BY HAND**
- **You can't measure a mistake you haven't named.** The categories in Act 2 come from reading, not from guessing.
- **Judges copy your understanding.** An LLM judge built before anyone read the outputs checks the wrong things, confidently.
- **Surprises live here.** In the 500, 165 outputs had a mistake, spread over many different kinds. You only see that spread by reading.

**Meter:** How it feels: *a bit boring* (short grey bar) · How much it matters: *critical* (full warm bar).

**Nudges** (four tiles):
- 😐 **Honest warning:** this part is slow, and it feels repetitive. That's normal.
- 🙈 **Most teams skip it,** and then wonder why their evals miss the problems shoppers actually hit.
- 🔍 **Every output you read** is one you understand. The judge in Act 3 is only as good as what you notice now.
- ☕ **30 searches, two rounds of 15,** with a break in between. At work, aim for 50 to 100 before you write a single metric.

### 3.10 Boring but critical (`byeye`)

- **k:** Before you start
- **t:** Yes, it's boring. But reading traces yourself is critical.
- **l:** A quick check can say PASS while your shopper is annoyed. Only your eyes catch that.

**Visual:** ByEyeScene (a robot stamps PASS; a reader with a magnifier spots "no memory foam" was dropped).
Note: "A quick check only asks what it was built to ask. Your eyes read what the shopper actually meant. That's where the mistakes you didn't plan for show up."

**Visual (replayable):** SortScene, reused from the Hinglish case in warm colours. 30 cards drop into four piles: Limits 7, Wrong item 7, Other 9, Passed 7. Caption: "Read 30 searches, note the first mistake".

Note: "PMs know what the shopper meant. Engineers know where it can break. Read together, start near 100 outputs, and stop when nothing new appears. In this act you'll read 30."

**The one rule:** "read the fields top to bottom and stop at the **first** thing that went wrong. What follows from it isn't a separate mistake."

Nudge 🧩: "The first few will feel slow. By the tenth you'll spot a lost 'no' or a swapped brand in seconds."

### 3.11 Worked example (`worked`)

Three examples, each revealed in three steps (fields → what looks wrong → verdict). Progress dots show 1–3.

- **k:** Worked example · n of 3
- **t:** Find the first mistake (or "Sometimes nothing broke" for example 3)
- **l:** Read the search, then each field against it. Stop at the first thing that broke.

| # | Query | Group | Step 2 label and notes | Verdict | Why |
|---|---|---|---|---|---|
| 1 | coach purse outlet brown leather crossbody | Product with details | TWO THINGS LOOK WRONG. Brand: missing. "Coach" is a handbag brand. Product type: couch, not a crossbody bag. | First cause: Brand mix-up | The model read the brand "Coach" as the word "couch". The wrong product type follows from that. Count the first cause once: fixing it fixes both. |
| 2 | signed michael jordan jersey with coa under 2k | Product with details | ONE THING LOOKS WRONG. Price max: $2. The shopper typed "under 2k", which means $2,000. | First cause: Number misread | The number kept its digit but lost its meaning. With a $2 limit, every real signed jersey is filtered out. Everything else in the output is right, so this is the first and only cause. |
| 3 | electric toothbrush heads oral b 8 count | Must fit something | CHECK EACH FIELD. Every field shown with ✓. | ✓ Verdict: Nothing broke | Every field matches the words. The product is the brush heads, and the Oral-B toothbrush is what they fit, not what they're buying. Saying "nothing broke" when it's true is a skill too: passes tell you how often the model is right. |

Nudge 🐢: "Slow is fine here. Read the search first, then each field against it. Speed comes on its own."

### 3.12 Rounds 1 and 2 (`r1`, `r2`)

**Intro card** on the first search:
- Round 1, "Learn the moves": **Fifteen searches to learn the moves.** Read the fields against the words. Pick the first thing that broke, or say nothing broke.
- Round 2, "From the data": **Fifteen more, straight from the 500. Three of them ask you to pick every part that's wrong.** Some outputs are broken, some are noise, some are fine.

**Each search screen:**
- Header: "What broke first?" with a small counter on the right, e.g. **7/15** (round 2 adds a 🔥 streak after two right in a row). There is no separate progress bar inside a round.
- Query head: the query, its group tag and, for other languages, the English meaning.
- The model's fields (Fields component).
- Broken outputs only: "The search engine expects JSON: double quotes, null and false."
- Four answer options. There are **no hints** (removed in v2.1).
- After checking: a verdict card (**✓ Right** / **✕ Not quite. It was …**, points), then THE EXPERTS' READING, THE RULE, CAUGHT BY THE METRIC, and the right reading with differences marked.

**Multiple-select searches (round 2 only).** Three searches ask **"Which parts are wrong?"** instead of "What broke first?". A peach tag under the fields says how many are wrong, e.g. **"2 of these 4 are wrong. Pick all that apply."** Options are field values with checkboxes. It counts as right only if the learner picks exactly the wrong parts (+1).
After checking, each option is marked: *wrong part, found* (green), *wrong part, missed* (red dashed border), *this one was fine* (red, if picked by mistake). The verdict shows **THE WRONG PARTS** (why), then **FIRST CAUSE**, the experts' reading, the rule and the metric, so the "count the first cause once" lesson still lands.

| # | Search | Options (wrong ones in bold) | Tag | Why |
|---|---|---|---|---|
| 20 | indy 500 general admission | Product type: race tickets · **Event: IndyCar race** · Section: general admission · **Price max: $500** | 2 of 4 are wrong | The event should be the Indianapolis 500, and the 500 in its name became a $500 price limit. One misread number broke both. |
| 21 | winter coat rated for minus 20 with a hood, no real fur, mens xl tall | Feature: rated to -20°F, hood · **Material: real fur** · Size: XL · **Exclusions: missing** | 2 of 4 are wrong | "No real fur" landed in material as something to look for, and exclusions stayed empty. One lost "no" broke both. |
| 30 | fjdksla 88 qwop | **Product type: game** · **Model: QWOP 88** · **Search sent: QWOP 88 game** · Asks the shopper to clarify: no | 3 of 4 are wrong | No real request, so the product type, model and search are all made up. Not asking to clarify matches the key: for pure noise the experts expect empty fields. |

**Halfway nudge** (search 8):
- Round 1 💪: "**Halfway.** Yes, it's repetitive. This is the part most teams skip, and why their evals miss what shoppers actually hit."
- Round 2 🔍: "**Halfway through the real data.** Slow and careful beats fast here. Every search you read now makes the judge in Act 3 better."

### 3.13 Break and recap (`b1`, `b2`)

- **k:** Round n done
- **t:** n of 15 right. Take a break.
- **l:** Stand up, get some water. Your progress is saved, and the step list brings you back here.

**Break nudge** ("Five minutes away helps."): "Reading outputs is tiring in a way that sneaks up on you. A short break keeps the next round sharp." (steaming cup animation)

**YOUR SEARCHES, BY FIRST MISTAKE:** PileDrop chart of the learner's answers. Caption: "15 searches, n different first mistakes. That's why one fix never covers everything."

| | After round 1 | After round 2 |
|---|---|---|
| **What you learned** | Read the fields against the words the shopper typed, one field at a time. · Stop at the first mistake. Count the first cause once, even when two fields look wrong. · "Nothing broke" is a real answer. Passes tell you how often the model is right. | Real data is messier: noise, other languages, and searches that are fine. · Broken output is its own mistake: the search engine can't read it at all. · Calling a pass a pass is as important as catching a mistake. · When several parts are wrong, they usually share one first cause. Fix that, and they all go. · Some calls felt close. Two careful people could disagree on them. |
| **Think about** | Which of these mistakes would a shopper notice, and which would just make them leave? · If you could fix only one kind, which would you pick, and why? | On the close calls, how would you get a teammate to land on the same answer as you? · If you checked 500 of these, how would you count them so the number means something? |
| **New concept card** | Study the passes | none |
| **Up next** | Round 2: fifteen searches straight from the 500. Three of them have more than one wrong part: pick them all. | One short check that the skill transfers, then your result. Act 2 answers the questions above: guidelines and metrics. |

The "think about" questions set up Act 2 on purpose (agreement → guidelines; counting → denominators).

### 3.14 Does it transfer? (`check`)

- **k:** Does it transfer?
- **t:** Three new products
- **l:** Same skill, different apps.

| # | Prompt | Options | Answer |
|---|---|---|---|
| 1 | A restaurant app. "Table for 4, Friday at 7" is booked for 7 people. What broke first? | Invented detail / Number misread / Limit lost / Nothing broke | Number misread |
| 2 | A food app. "Large pizza, no mushrooms" returns mushroom pizzas first. | "No" turned into "yes" / Wrong product / Invented detail / Translation error | "No" turned into "yes" |
| 3 | A travel app. "Hotel near Disneyland, pet friendly" comes back with a 4-star filter nobody asked for. | Limit lost / Brand mix-up / Guess on gibberish / Invented detail | Invented detail |

Nudge 🔁: "Same skill, different products: a restaurant booking, a food order, a hotel search. If you can read one, you can read them all."

### 3.15 Your result (`end`)

- **k:** Act 1 complete
- **t:** "You can read an output" (rank earned) or "You're getting the hang of it"
- **l:** 30 searches read field by field, passes included.

- Score ring n/30 and **RANK: Output Reader** (or "Output Reader in training", with "the rank needs 22 of 30 right, and 11 of 15 in round 2"). Eval Sense points shown. Confetti.
- EVERY SEARCH YOU READ: PileDrop of all 30.
- **WHAT YOU CAN DO NOW:** Read a structured output field by field against what the shopper typed. · Name the first cause once, even when two fields look wrong. · Spot broken outputs and noise, and say "nothing broke" when it's true.
- Concept cards unlocked (7), collapsed.
- **This week at work:** pull 20 real outputs from your own model and read each one field by field with a teammate. Note the first cause, and count the passes.
- Next card: **Act 2: Define**: Group the mistakes, build metrics with the right denominator, write the guidelines. Free account.

### 3.16 Concept cards unlocked in Act 1

| Card | Plain meaning | Example | Unlocked at |
|---|---|---|---|
| Structured output | The fields the model fills in from one search: product type, brand, model, limits, exclusions, and the query it sends on. | "carhartt beanie" → product type beanie, brand Carhartt. | how |
| Everything trusts step one | Find, filter, rank and show all use the fields. One misread spoils the whole page. | Coach read as couch: every later step faithfully showed couches. | how |
| An eval | A question you can ask 500 times and get a pass or fail each time. | "Is every limit the shopper typed in the fields?" | evals |
| Golden dataset | Real inputs with an expert's correct answer for each. You grade the model against it. | 500 searches, each with the right 17 fields. | evals |
| Exact match lies | Good answers can be worded differently, so comparing text letter by letter undercounts the passes. | Exact match said 49.6%. Experts passed 67%. | evals |
| Count the first cause once | When an output has several mistakes, label the first cause only. The rest usually follow from it. | Coach → couch is a brand mix-up. The wrong product type follows from it. | worked |
| Study the passes | Write down what worked too, so you know how often the model is right, not only when it's wrong. | "desk lamp warm light dimmable": nothing broke. | b1 |

---

## 4. Round data: all 30 searches

Picked by `scripts/play/larkbay-data.py` from the 500 expert-labelled searches. **Round 1** is 8 hand-picked searches plus one each of Limit lost, Big idea, Guess on gibberish and Brand mix-up, plus 3 passes (Exact item, Must fit something, Broad ideas). **Round 2** covers all 11 kinds of mistake (Limit lost twice) plus 3 passes, interleaved. The script checks for 15 + 15 with no overlap. Answer positions are balanced (8 / 7 / 7 / 8 across A–D).

| # | Round | Query | Group | Options | Answer |
|---|---|---|---|---|---|
| 1 | 1 | `queen mattress firm for back pain, ships in a box, under $700, no memory foam because i sleep hot` | Product with details | Invented detail / "No" turned into "yes" / Limit lost / Wrong product | **"No" turned into "yes"** |
| 2 | 1 | `used toyota tacoma 4x4 under 80k miles` | Product with details | Invented detail / Model number changed / Limit lost / Number misread | **Number misread** |
| 3 | 1 | `desk lamp warm light dimmable for small apartment` | Product with details | Wrong product / Limit lost / Nothing broke / Invented detail | **Nothing broke** |
| 4 | 1 | `brake pads for 2014 honda accord ex front` | Must fit something | Wrong product / Model number changed / Brand mix-up / Translation error | **Wrong product** |
| 5 | 1 | `last minute broadway tickets tonight` | Product with details | "No" turned into "yes" / Invented detail / Number misread / Limit lost | **Limit lost** |
| 6 | 1 | `hanes boxer briefs 6 pack large` | Product with details | Model number changed / Wrong product / Brand mix-up / Invented detail | **Brand mix-up** |
| 7 | 1 | `carhartt beanie` | Product with details | Nothing broke / Invented detail / Brand mix-up / Limit lost | **Invented detail** |
| 8 | 1 | `espresso machine breville barista express stainless` | Exact item | Nothing broke / Invented detail / Wrong product / Limit lost | **Nothing broke** |
| 9 | 1 | `robe de mariée taille 12 sans dentelle` | Not in English, or mixed | Brand mix-up / Limit lost / Wrong product / Translation error | **Translation error** |
| 10 | 1 | `rtx 4070 super 12gb` | Exact item | Model number changed / Wrong product / Invented detail / Brand mix-up | **Model number changed** |
| 11 | 1 | `what do you wear to a rodeo in texas` | Broad ideas and gifts | Invented detail / Wrong product / Big idea not broken down / Nothing broke | **Big idea not broken down** |
| 12 | 1 | `lg c4 55 inch wall mount` | Must fit something | Wrong product / Nothing broke / Limit lost / Invented detail | **Nothing broke** |
| 13 | 1 | `the one i saw yesterday` | Noise and gibberish | Nothing broke / Guess on gibberish / Invented detail / Broken output | **Guess on gibberish** |
| 14 | 1 | `dove dark chocolate promises` | Exact item | Invented detail / Model number changed / Brand mix-up / Wrong product | **Brand mix-up** |
| 15 | 1 | `quiet luxury outfits for fall` | Broad ideas and gifts | Limit lost / Wrong product / Invented detail / Nothing broke | **Nothing broke** |
| 16 | 2 | `catalytic converter california legal 2008 prius` | Must fit something | Limit lost / "No" turned into "yes" / Number misread / Invented detail | **Limit lost** |
| 17 | 2 | `weber carburetor 32/36 dgev kit` | Exact item | Model number changed / Wrong product / Invented detail / Brand mix-up | **Brand mix-up** |
| 18 | 2 | `سجادة صلاة سميكة` (thick prayer rug) | Not in English, or mixed | Invented detail / Wrong product / Nothing broke / Limit lost | **Nothing broke** |
| 19 | 2 | `nerf darts refill` | Product with details | Wrong product / Broken output / Translation error / Guess on gibberish | **Broken output** (invalid JSON) |
| 20 | 2 | `indy 500 general admission` | Product with details | Number misread / Model number changed / Invented detail / Limit lost | **Number misread** |
| 21 | 2 | `winter coat rated for minus 20 with a hood, no real fur, mens xl tall` | Product with details | "No" turned into "yes" / Wrong product / Limit lost / Invented detail | **"No" turned into "yes"** |
| 22 | 2 | `gluten free pasta that doesnt turn to mush` | Product with details | Invented detail / "No" turned into "yes" / Limit lost / Number misread | **Limit lost** |
| 23 | 2 | `vitamix 5200` | Exact item | Invented detail / Limit lost / Wrong product / Nothing broke | **Nothing broke** |
| 24 | 2 | `ramadan decorations for living room` | Broad ideas and gifts | Nothing broke / Invented detail / Limit lost / Brand mix-up | **Invented detail** |
| 25 | 2 | `will a tow hitch from a 2016 f150 fit my 2019 f150 or do i need a different one` | Must fit something | Translation error / Brand mix-up / Model number changed / Wrong product | **Wrong product** |
| 26 | 2 | `rolex submariner 16610 box and papers` | Exact item | Model number changed / Wrong product / Invented detail / Brand mix-up | **Model number changed** |
| 27 | 2 | `cozy reading corner` | Broad ideas and gifts | Nothing broke / Wrong product / Big idea not broken down / Invented detail | **Big idea not broken down** |
| 28 | 2 | `gloves that work with touch screens and are actually warm` | Product with details | Limit lost / Nothing broke / Wrong product / Invented detail | **Nothing broke** |
| 29 | 2 | `silla de carro para bebe recien nacido` | Not in English, or mixed | Wrong product / Limit lost / Brand mix-up / Translation error | **Translation error** |
| 30 | 2 | `fjdksla 88 qwop` | Noise and gibberish | Guess on gibberish / Broken output / Invented detail / Nothing broke | **Guess on gibberish** |

Searches #20, #21 and #30 are asked as multiple-select in the app (see §3.12); their options live in `MULTI` in `act1.ts` and their answers in `ACT1_MULTI` in `key.ts`. The first-cause answer above still shows in their verdict.

Each answer in `key.json` also carries the experts' reading (`why`), a rule, the metric that catches it and the correct fields. Example for #1: why "No memory foam became a filter for memory foam." · rule "Words like no, without and allergy go in exclusions, never in the search." · metric "Limits kept".

**The 11 kinds of mistake in the 500** (165 failures): Limit lost 24 · Brand mix-up 22 · Number misread 21 · "No" turned into "yes" 16 · Invented detail 15 · Wrong product 14 · Model number changed 14 · Big idea not broken down 13 · Broken output 12 · Translation error 8 · Guess on gibberish 6.

**Headline numbers:** dashboard "readable" 97.6% · expert "right" on release candidate 1 67% (RC2 92.8%) · exact match 49.6% · 693,000 misreads a week at 2M searches.

---

## 5. Scoring, grading and saving

- **Answers never reach the browser.** Every pick is sent to `/api/play/larkbay/act1`, which returns right/wrong, the answer, points and the explanation. Keys live in `key.ts` / `key.json` (server only).
- **Points ("Eval Sense"):** +1 per right answer (multiple-select: +1 only for the exact set of wrong parts). Transfer check: +1 each. No hints, no penalties.
- **Rank:** Output Reader needs **22 of 30** right overall **and 11 of 15** in round 2.
- **Saving:** Act 1 saves in the browser (`localStorage` key `evals-play:larkbay-act1:v2`), no account needed. Acts 2–4 save to the account via `/api/play/progress` (free sign-up starts at Act 2).
- **Opening:** always starts on screen 1 and offers "Continue where you left off".
- **Preview switch:** `PREVIEW_ALL_STEPS = true` in `larkbay-shell.tsx` opens every step in the step list for review. **Set it to `false` before release**, so steps open as the learner reaches them.

---

## 6. Shell and design system

### 6.1 Layout (`larkbay-shell.tsx`)

```
┌──────────────────────────────────────────────────────────────┐
│ ← Story mode                     [≡ Steps · 2/17]   Case 13-0201│  top bar
├───────────────┬──────────────────────────────────────────────┤
│ STEP LIST     │ [LEARN] The case    Step 2 of 17 · ~40 min left│
│ The case      │ ▬▬▬▬▬▬░░░░░░░░░░░░░░░░░░░░░░░ (progress strip) │
│ ✓ Your job    │ Launch on hold              Eval Sense 1       │
│ ● Why NL …    │──────────────────────────────────────────────│
│   Why an LLM  │  KICKER                                        │
│ Get ready     │  Title in serif                                │
│   …           │  Lead line                                     │
│ Round 1 …     │  [ content: cards, scenes, taps ]              │
│               │                                                │
│               │  [ Main button ]                               │
│               │        Back                                    │
└───────────────┴──────────────────────────────────────────────┘
```

- **Left step list** (desktop) grouped by part; done steps get a ✓; any open step can be jumped to. On screens ≤ 860 px it becomes a **Steps** drawer button in the top bar.
- **Progress strip** above each screen: mode chip, part name, "Step n of 17 · about n min left", a thin bar.
- **Mini status row:** the story state ("Launch on hold") and points.
- **Stage** with the screen's content, then the main button (no animation on it) and a quiet **Back** link.
- The right-hand "case file" panel from v1 was **removed**.
- Every act uses the same shell (`act`, `steps`, `step`, `max`, `jump`, `minutes`, `mini`, `cta`).

### 6.2 Modes and tints

Each step has a mode. The stage gets a very light warm tint so a mode change is felt without being loud.

| Mode | Used for | Stage tint |
|---|---|---|
| learn | Explaining screens | Default warm cream glass |
| quiz | Rounds, transfer check, in-act quizzes | Latte (`rgba(244,226,204,.66)`) |
| task | Assignments | Peach (`rgba(248,218,198,.66)`) |
| score | Breaks, results | Honey (`rgba(244,228,186,.66)`) |

### 6.3 Look: warm liquid glass

- **Background:** warm radial gradients (cream, sand, peach) behind everything.
- **Panels** (stage, step list, drawer): frosted glass, translucent cream fill, `backdrop-filter` blur, thin warm border, soft inner highlight on the top edge.
- **Cards:** thin borders (1 px, warm grey at ~30%), 14 px radius.
- **Warm colours only.** No blues or greens as decoration. Green and red are kept only for meaning (right/wrong, pass/fail, "should understand" vs "keyword search").
- **Fonts:** Fraunces (serif) for titles and big numbers; the app sans for body text.
- **Lines in illustrations:** 1.6 px wires, dashed `4 5`, small 3.5 px packets. Bulky strokes were thinned on request.

**Palette**

| Token | Hex | Use |
|---|---|---|
| navy | `#1E2A44` | Text, primary button |
| cream | `#FFFBF3` | Card fill |
| sand | `#F3EADA` | Soft fill |
| peach | `#F2C4A8` | Warm accent |
| terracotta | `#E08F68` / `#C2703F` / `#9A4A28` | Piles, big trend numbers, warm bars |
| honey | `#D9A441` | Third pile colour, score tint |
| muted | `#5C554A` | Secondary text |
| edge | `#8A7F6C` | Borders, "passed" pile |
| green | `#2F6B4F` | Right / pass / "should understand" |
| red | `#A8323E` | Wrong / fail / "the catch" |
| sage | `#BFD8C2` | "What you learned" card |

### 6.4 Text rules

- Short sentences, everyday words. Explain a term the first time it appears.
- One highlight (`<mark class="lb-hl">`) per idea; red highlight only for the bad number.
- Titles say the point ("Everything after step one trusts step one"), not the topic.
- Section headings inside a screen (`h2.lb-h2`) are visible and plain: "The trend", "Why it's hard", "Three ways to understand a search", "Four leaders, four questions".
- Buttons say where they go ("Why an LLM", "Watch one first"), not "Next". "Lock in" was renamed to "Check my answer" / "Check answer".
- Every external fact has a named source and a link on screen.

### 6.5 Nudges (how and where)

Nudges are small warm tiles with an emoji and one or two sentences, used where motivation drops or a habit matters.

| Screen | Icon | Message (short) |
|---|---|---|
| Why it's critical | 🤔 | Ask "a percentage of what?" |
| Why evals | 📌 | A demo shows what you tried; an eval shows what shoppers do |
| Read outputs yourself | 😐 🙈 🔍 ☕ | Honest it's slow · most teams skip it · every read improves the judge · 30 in two rounds with a break |
| Boring but critical | 🧩 | By the tenth you'll be fast |
| Worked example | 🐢 | Slow is fine |
| Round halfway | 💪 / 🔍 | Keep going; careful beats fast |
| Breaks | ☕ (BreakNudge) | Take five minutes |
| Transfer check | 🔁 | Same skill, other products |

Removed in v2 on purpose: the intro quizzes (nl1, llm1, w1, e1) and the "hunch" pick. They slowed the intro without teaching much. The questions still exist in `act1.ts` / `key.ts` if a later version wants them back.

---

## 7. Illustrations and reusable components

All illustrations are hand-built inline SVG with CSS animation (no image files), so they scale, stay sharp and can be recoloured.

| Component | File | Shows | Reusable for |
|---|---|---|---|
| CoachScene | larkbay-scenes | Purse morphs into a couch | Any "misread input" hook |
| ReadScene | larkbay-scenes | Word matching vs reading a sentence | Any NL vs keyword story |
| TrapIcon | larkbay-scenes | Six small challenge icons | Challenge grids |
| ApproachArt | larkbay-scenes | Keyword / rules / LLM, each animated | "Options considered" screens |
| SwapScene | larkbay-scenes | Only one block of a pipeline is swapped | "Small change, contained risk" |
| LoudQuietScene | larkbay-scenes | Loud messy failure vs quiet tidy failure | Why LLM failures need measuring |
| LarkHowScene | larkbay-scenes | Phone → LLM fields → find/filter/rank → back; right/wrong toggle | Any pipeline where step one feeds the rest |
| GaugesScene | larkbay-scenes | Two gauges, readable vs right | Vanity metric vs real metric |
| LeaderAvatar | larkbay-scenes | Portrait plus role badge (chart, shield, $, gauge) | Stakeholder grids |
| EvalScene | larkbay-scenes | Outputs vs answer key → score | "What an eval is" |
| ByEyeScene | larkbay-scenes | Robot PASS vs human reader with magnifier | Why manual review matters |
| PileDrop | larkbay-scenes | Answers falling into piles by mistake | Recaps and results |
| IcebergScene, SortScene | scenes (Hinglish case) | Complaints iceberg; 30 cards sorting into piles (now accepts warm `fills`/`inks`) | Reused across cases |
| Fields, QueryHead | larkbay-kit | The model's fields with diffs; query with group tag and translation | Any structured-output case |
| Nudge, BreakNudge, ThinkCard | larkbay-kit | Motivation tiles, break card, "think about" card | Every case |
| Shell, StepDef, reach | larkbay-shell | The whole frame | Every case |

---

## 8. Acts 2–4 at step level

These acts now use the shared shell, step list and mode tints; "Lock in" became "Check answer" / "Check this plan"; each ends with a break nudge, a "think about" card and "Up next". Their detailed content is unchanged from v1 (see `ask-larkbay-flow.md` §7–§20).

### Act 2 · Define (12 steps)

| Step | Label | Part | Mode | Title |
|---|---|---|---|---|
| intro | Act 2 brief | Start | learn | From mistakes to metrics |
| pairs | Name the mistakes | Name | quiz | (pairs: which belong together, grouped by fix) |
| reveal | All 165 mistakes | Name | learn | 165 mistakes in 500 outputs |
| stop | When to stop reading | Name | quiz | |
| forge | Pick the denominator | Measure | learn | Same 22 mistakes: 4% or 14%? |
| parts | Six parts of a metric | Measure | learn | Six parts of a metric |
| line | Draw the line | Measure | quiz | |
| guide | Example guidelines | Guidelines | learn | The team's guideline and nine metrics |
| court | Rule on hard cases | Guidelines | quiz | |
| summary | Recap so far | Guidelines | learn | Round one, in seven lines |
| assign | Assignment 1 | Assignment | task | Reviewed by Claude, scored out of 100 |
| end | Result and break | Wrap up | score | You can define quality (rank: Metric Writer) |

Concepts: Group by fix · Denominator · Six parts of a metric · Reviewer guideline · Hard-case ruling.

### Act 3 · Automate (9 steps)

| Step | Label | Part | Mode | Title |
|---|---|---|---|---|
| intro | Act 3 brief | Start | learn | Check every release, not once a quarter |
| route | Who checks what? | Build | quiz | |
| anatomy | Five parts of a judge | Build | learn | Five parts of a judge prompt |
| sets | Three data sets | Build | learn | n expert verdicts, three piles |
| predict | Predict three judges | Trust | quiz | |
| trust | How the judges did | Trust | learn | The three judges, on the final set |
| correct | Correct the number | Trust | learn | The judge's number is off by its own mistakes |
| assign | Assignment 2 | Assignment | task | |
| end | Result and break | Wrap up | score | Your judge can stand in for experts (rank: Judge Builder) |

Concepts: LLM judge · Practice, check, final (118 / 118 / 252) · Catch rate and pass rate · Blind spot · Correcting the judge's number (69.4% raw → 67.4%; experts 67.9%).

### Act 4 · Decide (9 steps)

| Step | Label | Part | Mode | Title |
|---|---|---|---|---|
| intro | Act 4 brief | Start | learn | Ship, hold, or ship to some? |
| fix | Spend 10 days | Fix | learn | Spend 10 engineering days |
| worst | The average hides a group | Gates | learn | The average hides a group |
| gates | Three kinds of gate | Gates | quiz | |
| call | Shape of a good call | Gates | learn | The shape of a good call |
| assign | Assignment 3 | Assignment | task | |
| after | After launch | After | quiz | |
| answers | Answers and research | Wrap up | learn | Answers, data and research |
| end | Case complete | Wrap up | score | You made the call (rank: Ship Captain) |

Concepts: Cost per day of work · Release gate · Canary.

**Weekly cost per mistake kind** (used in "Spend 10 days"): Model number changed $73,614 (2 days) · "No" turned into "yes" $63,446 (2) · Brand mix-up $54,745 (4) · Limit lost $28,345 (5) · Wrong product $26,665 (4) · Number misread $25,425 (3) · Invented detail $16,453 (3) · Translation error $8,000 (4) · Big idea $4,800 (3) · Broken output $3,649 (1) · Guess on gibberish $379 (1).

---

## 9. Open items

1. **Act 3 rebuild (Phase C).** Match the updated case's round two: panel, kappa, settle, rules, build, debug, judge metrics, task 2, trust, scorecard; the 500-point game with 5 ranks and 8 badges. Source: `Ask Larkbay case study/data/`.
2. **Turn off preview** (`PREVIEW_ALL_STEPS = false`) before release.
3. **Re-check trend numbers** each quarter. They are dated (checked December 2026) and the Amazon and Adobe figures are company-reported.
4. Optional: bring the shell, mode tints and button wording to the Hinglish case.

---

## 10. Playbook: building the next case study

Use this as the template. Swap the domain; keep the structure.

### 10.1 The Act 1 skeleton (17 steps)

| Part | Step | Job of the screen | What to prepare for a new case |
|---|---|---|---|
| The case | Problem statement | Who you are, the product in 3 steps, the gap between the dashboard and the truth, the ask, the four hand-ins | One-line company, how the AI step works, two headline numbers (vanity vs real), one vivid hook example |
| | Why [the input] is hard | Trend evidence from the outside world, the case's own data showing the same, 4–6 tappable challenges, one industry stat | 3 sourced trend figures; one split chart from your data; 6 challenge examples (input · naive system · should understand) |
| | Why an LLM | 3 options compared, why the PM chose the LLM (3 reasons), the catch | Option names, how/good/bad for each |
| | How it works | Pipeline diagram with right/wrong toggle; 2 real misreads with field diff and before/after results | Two hook examples with wrong and right outputs and what the user saw |
| | Why it's critical | Vanity vs real gauges, a big weekly number, 4 stakeholders with their question | The weekly impact number; 4 leader questions |
| | Why evals | 3 common ways teams check and why each misses; the eval alternative | Usually reusable as is |
| | What an eval is | Exam analogy, a 4-row mini eval the learner runs, who checks (code / judge / person), one trap | 4 mini-eval rows from your data; your exact-match vs expert numbers |
| | How it's done | 7 steps across 4 acts, 4 key terms, time | Reusable; edit the hand-ins |
| Get ready | Read outputs yourself | 4-stage flow, why by hand, boring-vs-critical meter, 4 nudges | Reusable; edit counts |
| | Boring but critical | Robot-vs-human scene, sorting animation, the one rule | Pile labels and counts |
| | Worked example | 3 examples: two mistake kinds and one pass | 3 traces with notes and "why" |
| Rounds | Round 1, break, Round 2, break | 15 + 15 real traces, hints, verdict with expert reading, rule and metric; recap with learned / think / next | 30 traces picked by script (see 10.2) |
| Wrap up | Transfer check, result | 3 questions from other domains; rank and "this week at work" | 3 cross-domain questions; rank thresholds |

### 10.2 Picking the 30 traces

- Start from the expert-labelled golden set.
- Round 1 (teaching): hand-pick clear examples of the most common mistakes, add one of each remaining important kind, add 3 passes from different groups.
- Round 2 (realistic): cover **every** mistake kind at least once, double the most common, add 3 passes, interleave so the same kind never appears twice in a row.
- Balance correct-answer positions across A–D. Make sure the two rounds don't overlap. Keep a "worked pass" example out of both rounds.
- Every trace needs: query, group, the model output, 4 options, and in the key: answer, why, rule, metric, correct output.
- In round 2, turn 2–3 searches with **genuinely two or more wrong fields** into "Which parts are wrong?" questions. Say how many are wrong on screen. Check each wrong field by hand against the answer key; automatic field diffs are noisy (wording differences show up as diffs).

### 10.3 Content checklist per screen

- [ ] Title states the point in under 10 words.
- [ ] Lead line is one or two short sentences.
- [ ] One visual (animated scene or chart) that teaches, not decorates.
- [ ] Something to tap if the screen is explaining a list.
- [ ] At most one highlight per idea; numbers have sources.
- [ ] A nudge only where motivation drops or a habit matters.
- [ ] Button says where it goes.
- [ ] Checked at 390 px (mobile) and 1366 px (desktop).

### 10.4 Lessons from feedback during this build

| Feedback | What we changed | Rule for next time |
|---|---|---|
| Intro quizzes and the "hunch" pick felt like friction | Removed | Don't quiz before you've taught |
| "Lock in" wasn't clear | "Check my answer" | Buttons describe the action |
| Two progress bars in a round | Kept the strip, replaced the round bar with a small "7/15" | One progress signal per level |
| Right panel added nothing | Removed | Cut panels that don't change decisions |
| Cool colours felt off | Warm palette + liquid glass | Warm only; colour for meaning |
| Diagrams felt bulky | Thinner lines, smaller fonts, smaller diagram | 1.6 px lines; diagrams ≤ ~310 px wide on mobile |
| Text inside boxes was cluttered (seven steps) | Timeline with small step pills | One idea per box; no number soup |
| "Why search is hard" overloaded | One split bar, tappable traps, one stat | Show one chart, let the rest be tapped |
| Options cards hard to read | Vector art per option, ✓/✕ lines, visible heading | Pair every option with a picture |
| Misreads list not obviously clickable | Numbered tap rows with "Tap →", step 1–2–3 layout, field diff | Make tappable things look tappable |
| Wanted outside evidence | Trend cards with sources | Ground the "why now" in dated, sourced facts |
| Reading is boring | Honest nudges, breaks, recaps | Name the boredom, then explain why it matters |
| Hints weren't wanted | Removed everywhere | Teach before the round instead of rescuing during it |
| Wanted variety in round 2 | 3 multiple-select "Which parts are wrong?" questions with the count shown | Mix in a second question type in the harder round; always say how many answers to pick |

### 10.5 Build steps for a new case

1. Read the case folder; list the golden set, mistake kinds, headline numbers and stakeholders.
2. Write the data script (picks traces, writes `data.json`, `key.json`), then check it: no overlap, balanced answers, every kind covered.
3. Copy `act1.ts` content shape and fill it with the new domain (TREND, LENGTHS-style chart, TRAPS, APPROACHES, CHECKS, LEADERS, EXAM, MINI_EVAL, CHECKERS, EVAL_ACTS, ROUNDS, CHECK).
4. Reuse the shell and kit. Adapt 3–4 scenes (hook scene, pipeline scene, approach art); reuse the rest.
5. Server-grade every answer; never send keys to the browser.
6. QA every screen on mobile and desktop; run the API check script (no bad traces, balanced answers).
7. Turn preview off before release.

---

## 11. Sources

Trend and industry figures shown on the "Why natural-language search is hard" screen (checked December 2026):

- Google, *AI Mode US insights* (searches about 3× longer than classic Search): https://blog.google/products-and-platforms/products/search/ai-mode-us-insights/
- Fortune, *Amazon Rufus on pace for $10B extra sales* (Nov 2025): https://fortune.com/2025/11/02/amazon-rufus-ai-shopping-assistant-chatbot-10-billion-sales-monetization/
- PPC Land, *Amazon's AI shopping assistant drove $12B in sales for 2025* (300M+ users): https://ppc.land/amazons-ai-shopping-assistant-drove-12-billion-in-sales-for-2025/
- Adobe, *2025 holiday shopping season* (+693% AI-referred retail traffic, 31% higher conversion): https://news.adobe.com/news/2026/01/adobe-holiday-shopping-season
- Baymard Institute, *Ecommerce search query types* (39% feature, 43% use-describing searches): https://baymard.com/blog/ecommerce-search-query-types

All other numbers come from the case data (500 expert-labelled searches).

---

## 12. Where things live (files)

Paths are relative to the project root `Claude Design Product Evals/`.

| What | Path |
|---|---|
| Act 1 screens | `src/components/play/LarkbayAct1.tsx` |
| Acts 2–4 screens | `src/components/play/LarkbayAct2.tsx`, `LarkbayAct3.tsx`, `LarkbayAct4.tsx` |
| Shell (step list, progress, modes, preview switch) | `src/components/play/larkbay-shell.tsx` |
| Illustrations | `src/components/play/larkbay-scenes.tsx`, `src/components/play/scenes.tsx` |
| Small parts (Fields, Nudge, BreakNudge, ThinkCard) | `src/components/play/larkbay-kit.tsx` |
| Styles | `src/components/play/play.css` (later rules win; `lb-` prefix) |
| Act 1 content | `src/content/play/larkbay/act1.ts` |
| Shared types, concepts, dashboard numbers | `src/content/play/larkbay/shared.ts` |
| Answer keys (server only) | `src/content/play/larkbay/key.ts`, `key.json` |
| Generated data | `src/content/play/larkbay/data.json`, `judge-rows.json` |
| Data script | `scripts/play/larkbay-data.py` (run with `PYTHONIOENCODING=utf8`) |
| Grading API | `src/app/api/play/larkbay/[act]/route.ts` |
| Story listing | `src/content/play/stories.ts` |
| Case source material | `Case Studies/13-0201- Search US/Ask Larkbay case study/` |
