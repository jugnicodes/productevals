# Ask Ecomz story mode: flow, design and content

| | |
|---|---|
| **Case** | 13-0201 · Search US (shown to learners as "Ask Ecomz") |
| **Document version** | v3.0 · 28 December 2026 |
| **Replaces** | `ecomz-story-mode-v2.1.md` (and before it v2.0 and `ask-larkbay-flow.md` v1.0). Keep them for history. |
| **Covers** | Act 1 "Read" in full (flow, design, every line of content, data), including the new Round 0 and the Round 0-style worked examples; the rebuilt Act 2 "Define" at step level; the shared shell and design system; Acts 3–4 at step level; and a playbook for building the next case the same way |
| **Live route** | `/play/ask-larkbay` (Act 1), `/play/ask-larkbay/act-2` … `act-4` |
| **Status** | Act 1 (with Round 0) and Act 2 are rebuilt and checked on mobile and desktop. Acts 3–4 use the new shell. Act 3 still needs its rebuild (see §9). Pushed to `main` as commit `99702c2`. |

> **Naming.** The learner sees **Ecomz** everywhere. File names, routes, IDs and storage keys still say `larkbay` and should stay that way, so saved progress and links keep working.

## Version history

| Version | Date | What changed |
|---|---|---|
| v1.0 | Before Dec 2026 | `ask-larkbay-flow.md`: 20-screen case flow across brief, round one, round two and wrap-up. |
| v2.0 | 27 Dec 2026 | Story mode rebuilt around a shared shell (left step list, progress strip, mode tints). Act 1 intro grew from 5 to 11 screens. Rounds grew from 8 to 15 searches each, with a break and recap after each. Warm liquid-glass look. Intro quizzes and the "hunch" pick removed. Renamed Larkbay → Ecomz. Trend evidence added. |
| v2.1 | 27 Dec 2026 | Hints removed from every round. Three round-2 searches became "Which parts are wrong?" multiple-select questions that say how many are wrong (q001 Indy 500, q068 winter coat, q221 gibberish). Recaps updated. |
| v3.0 | 28 Dec 2026 | **Round 0** added to Act 1: ten searches followed end to end (results page → which layer broke → what went wrong), with realistic listings and real product photos. **Worked examples 1 and 2** now walk the same Round 0 flow in four steps. "Does it transfer?" split into **Same job, other apps** and **Your turn: three new apps**. Act 1 is now 20 steps, about 70 minutes; saved progress key bumped to `v3`. **Act 2 rebuilt** from the Define Act folder: 11 steps, games, Assignment 1 (metrics, Markdown download) and Assignment 2 (first judge). Step pills without numbers. |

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

20 steps in seven parts, about 70 minutes. Each step has a **mode**, which slightly tints the stage background so the learner can tell learning, quizzing and scoring apart.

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
| 11 | `worked` | Worked example (2 Round 0-style × 4 steps, 1 field-only × 3 steps) | Get ready | learn | Mark the wrong products → Open the layers → Name the mistake → Next example (n of 3) → Start round 0 |
| 12 | `r0` | Round 0 · 10 searches, end to end | Round 0 | quiz | Check the page (n picked) → Investigate the layers → Check → Name the mistake (Understand only) → Next search |
| 13 | `b0` | Break and recap | Round 0 | score | I'm back · start round 1 |
| 14 | `r1` | Round 1 · 15 searches | Round 1 | quiz | Pick what broke first → Check my answer → Next search / Finish round 1 |
| 15 | `b1` | Break and recap | Round 1 | score | I'm back · start round 2 |
| 16 | `r2` | Round 2 · 15 searches (3 multiple-select) | Round 2 | quiz | same as round 1; on multiple-select searches: Pick every wrong part → Check my answer |
| 17 | `b2` | Break and recap | Round 2 | score | I'm back · one more idea |
| 18 | `transfer` | Same job, other apps | Wrap up | learn | Try it on three new apps |
| 19 | `check` | Your turn: three new apps (3 apps × Round 0's three screens) | Wrap up | quiz | Check the page → Investigate the layers → Name the mistake → Next app / See your result |
| 20 | `end` | Your result | Wrap up | score | Next: Act 2, Define / Replay act 1 |

**Back** works step by step inside the worked examples, inside Round 0 (one screen, then one search back) and inside a round (one search back) before it leaves the screen. The step list jumps to any screen.

**Learning arc of the intro:** problem → trend and challenge → solution choice → mechanism → stakes → why measure → what measuring is → the plan → mindset → demo (end to end) → whole-page practice (Round 0) → field-level practice (Rounds 1–2) → transfer.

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

Three examples. Progress dots show 1–3. **Examples 1 and 2 follow the Round 0 flow** (new in v3.0), so the learner watches one search end to end before doing ten themselves. Example 3 stays a field-only check, because Rounds 1 and 2 work on fields only.

- **k:** Worked example · n of 3
- **t (examples 1–2):** changes with the screen: "What's wrong on this page?" → "Which layer broke first?" → "What went wrong in Understand?"
- **l (examples 1–2):** Watch one search end to end, the way Round 0 works: the page, then the layers, then the mistake.
- **Step pills:** The page · Which layer · What went wrong (no numbers; finished steps show a green ✓).

**The four steps (examples 1 and 2)**

| Step | Button to get here | What shows |
|---|---|---|
| 1 · The page | (start) | Query head, "6 results · Sorted by: Best match", six product cards with photos. Note: "Look at the page first, like the shopper would. Which products are wrong for what they typed?" |
| 2 · Marked | Mark the wrong products | Every wrong card gets a ✓ and a short reason. Red card: **The page is wrong** · WHAT THE SHOPPER SEES · NEXT ("The page tells you something is wrong. It doesn't tell you where. Open the layers.") |
| 3 · The layers | Open the layers | Flag: "Follow the search down, in order. Stop at the first layer that went wrong." All three layers open: Understand (fields, tagged **Broke first**), Retrieve and Rank & show (tagged **Did as told**). Red card: **First layer that broke: Understand** · WHAT HAPPENED · NEXT |
| 4 · The mistake | Name the mistake | The fields with the right reading marked, the "what looks wrong" notes, and the **First cause** verdict (same text as v2.1) |

| # | Query | The page (6 cards, all wrong) | Retrieve | Rank & show | Layer verdict | First cause |
|---|---|---|---|---|---|---|
| 1 | coach purse outlet brown leather crossbody | Leather sofa · faux leather loveseat · outlet sectional · recliner · couch cover · chesterfield sofa. "Every result is furniture. Nothing on the page is even a bag." | Found 2,140 products for "brown leather couch"; matched brown ✓ leather ✓ couch ✓; outlet filter ✓; "It fetched exactly what it was sent" | Best match, then rating; "Ordered the couches it was given, correctly" | Understand wrote "couch" and dropped the brand. Retrieve and Rank did their jobs on a wrong search. | Brand mix-up |
| 2 | signed michael jordan jersey with coa under 2k | Bulls #23 sticker · #23 wristband · card penny sleeves · unsigned mini poster · #23 keychain · blank certificate-of-authenticity cards ("the word COA, matched literally"). All under $2. | Found 14 products under $2; price filter max $2 ✓ (as sent); every real signed jersey ($300–$1,900) filtered out; kept cheap items sharing a word ("23", "COA") | Sorted the 14 cheap items it was given, correctly | Understand set the limit at $2. Retrieve applied it exactly as told, so every real jersey was dropped before Rank saw it. | Number misread |

**Example 3** is unchanged from v2.1: `electric toothbrush heads oral b 8 count`, three steps (fields → CHECK EACH FIELD → ✓ Verdict: Nothing broke).

Nudge 🐢 (examples 1–2): "Slow is fine here. Read the search first, then the page, then each layer. Speed comes on its own." (example 3 keeps the field version)

Data: `R0_WORKED` in `round0.ts` (public, since the answers are shown); photos `public/play/ecomz/r0/w1-*.webp`, `w2-*.webp`.

### 3.12 Round 0 · ten searches, end to end (`r0`)

**Why it exists.** Rounds 1 and 2 start at the fields. A real PM starts at the page a shopper sees, and the page doesn't say which part of the system broke. Round 0 teaches the whole path once: spot the bad page, follow the search down three layers, stop at the first one that went wrong, and only then (if it was Understand) name the mistake. It also shows that 6 of 10 bad pages start in Understand, which justifies Rounds 1–2 looking only at fields.

**Intro card** (first search only): **Round 0 · Ten searches, end to end.**
1. Look at the page first, like the shopper would. Pick every product that's wrong for this search.
2. Then open the three layers in order. Stop at the first one that went wrong: the later ones only followed it.
3. If Understand broke, name the mistake, just like in Round 1.

**Header:** title per screen ("What's wrong on this page?" / "Which layer broke first?" / "What went wrong in Understand?"), counter **n/10**, step pills **The page · Which layer · What went wrong** (no numbers; small italic "Screen 3 only if Understand broke" until the layer is known).

**Screen 1 · The page.** Query head (with English meaning from screen 2 on, for the Spanish search). "11 results · Sorted by: Best match". Peach tag: **"n of these 11 are wrong for this shopper.** Tap every one. Read what they typed, not just the titles." Then the results river: **two cards per row** on every width, full titles (no clamping). Each card is a realistic listing: photo (120 px frame, whole product shown), optional badge (Ecomz's Choice / Best Seller), Sponsored tag on ads, full title, rating with stars and review count, "n bought in past month", price with struck-through list price, delivery line (FREE delivery in bold), variants ("+4 sizes"), two attribute tags. Tap to select (✓ in the corner); "n picked of m" below.
After **Check the page**, each card is marked *✓ reason* (found), *Missed: reason* (red dashed) or *This one was fine* (picked by mistake). Verdict: **✓ All n found** or **✕ x of n found, plus some that were fine** (+1 only for the exact set) · WHAT THE SHOPPER SEES · NEXT.

**Screen 2 · Which layer.** Flag (pulsing red dot): "The page showed **n wrong products** out of 11. Follow the search down and find where it first went wrong." A vertical pipeline of three nodes joined by dashed wires, opened **in order** (the next one beckons, later ones are locked):

| Layer | Does | Owner | What opening it shows |
|---|---|---|---|
| 1 · Understand | The LLM turns the words into fields | The AI team: prompt and model | Mini fields, plus "search sent" |
| 2 · Retrieve | The search engine fetches products that fit the fields | Search and catalog teams | Result count and 2–3 lines on what was matched or filtered |
| 3 · Rank & show | Orders the products and builds the page | Ranking and ads teams | "Order by: …" and 2–3 lines on what was boosted |

Then "WHICH LAYER BROKE FIRST?" with three options. After checking (+1): nodes tagged **Broke first** (red), **Right** (green, before it) or **Did as told** (grey, after it), the wires below the broken layer turn red. Verdict: WHAT HAPPENED · WHO FIXES IT · and either NEXT ("Understand broke, so one more screen") or WHY IT MATTERS ("The fields were right, so a better prompt wouldn't help. Knowing the layer sends the bug to the right team.").

**Screen 3 · What went wrong** (only when Understand broke): the Round 1 question on the fields. Fields component, "Read the fields against the words the shopper typed. Pick the first thing that broke.", four options, verdict (+1) with THE EXPERTS' READING, THE RULE and THE RIGHT READING.

**The ten searches** (11 cards each; data in `round0.ts`, answers in `ROUND0_KEY` in `key.ts`)

| # | Id | Query | Wrong cards | Layer | Cause |
|---|---|---|---|---|---|
| 1 | r0a | full size mattress for my son, medium firm, under $400, no memory foam he sleeps hot | 6 | Understand | "No" turned into "yes" |
| 2 | r0b | compression socks 20-30 mmhg for flying, women's medium | 5 | Understand | Number misread |
| 3 | r0c | ring light for zoom calls with phone holder | 5 | Understand | Brand mix-up (Ring the brand) |
| 4 | r0d | screen protector for galaxy s24, 2 pack, tempered glass | 5 | Understand | Wrong product (phones, not protectors) |
| 5 | r0e | wireless earbuds for running, sweatproof, under $100 | 5 | Understand | Limit lost |
| 6 | r0f | zapatos de vestir negros para hombre talla 10 | 6 | Understand | Translation error ("vestir" → dresses) |
| 7 | r0g | front brake pads for 2019 honda civic | 5 | Retrieve | Missing fitment data in the catalog |
| 8 | r0h | gluten free pasta 6 pack | 5 | Retrieve | Diet filter not switched on for Pantry |
| 9 | r0i | birthday gift for 10 year old boy who likes science, under $25 | 4 | Rank & show | Ads pushed above relevance |
| 10 | r0j | 55 inch 4k tv for gaming, 120hz | 4 | Rank & show | Ranked by add-to-cart, so add-ons won |

Brands are invented except where the brand is the point of the case (Ring, Samsung, Honda). Points: up to 3 per Understand search, 2 per Retrieve or Rank search (26 in all).

**Product photos.** Real listing photos, saved as 480 px WebP on white in `public/play/ecomz/r0/<case>-<k>.webp` (122 files, about 2.5 MB) by `scripts/play/r0-fetch-images.py`. Sources: Hugging Face datasets `milistu/AMAZON-Products-2023` and `Marqo/amazon-products-eval` (images served from Amazon's image server), Open Food Facts for the pasta (CC BY-SA). Wikimedia Commons was tried and dropped (busy search, off-target results). Only images listed in `r0-images.json` are used; any card without one falls back to a drawn `ProductGlyph`. Credits per image: `public/play/ecomz/r0/credits.json`. **Amazon photos belong to the sellers: fine for this private prototype, replace before any public release.** Matches are close, not exact (for example, generic security cameras stand in for Ring products, and some dresses aren't black).

### 3.13 Round 0 break (`b0`)

- **k:** Round 0 done · **t:** Same bad page, three different places to fix it · **l:** Take a short break. Your progress is saved.
- Score tiles: Pages read right n/10 · Layer found n/10 · Mistake named n/6.
- WHERE EACH SEARCH BROKE FIRST: PileDrop by layer. Caption: "Every page looked equally wrong to the shopper. The cause sat in a different layer, owned by a different team."
- **WHAT YOU LEARNED:** A results page shows *that* something is wrong, not *where*. · Read the layers in order and stop at the first one that went wrong. The later ones only did as told. · If the fields are right, the fix isn't the prompt: it's the catalog, the filters or the ranking. · Here, Understand broke first in 6 of 10. The same holds across Ecomz's data, so the next two rounds look only at the fields.
- Break nudge: "Ten pages of products is a lot to take in. Stretch before Round 1."
- Think about: Who should decide whether an ad that ignores the shopper's age is a bug? · If you could watch only one layer, which one, and what would you miss?
- Up next 🔎: Round 1, fifteen searches straight to the fields.

### 3.14 Rounds 1 and 2 (`r1`, `r2`)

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

### 3.15 Break and recap (`b1`, `b2`)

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
| **Up next** | Round 2: fifteen searches straight from the 500. Three of them have more than one wrong part: pick them all. | How this skill works in any app that turns a sentence into fields, then a quick try on three new apps. Act 2 answers the questions above: guidelines and metrics. |

The "think about" questions set up Act 2 on purpose (agreement → guidelines; counting → denominators).

### 3.16 Same job, other apps (`transfer`)

- **k:** Beyond shopping · **t:** It's the same job in every app
- **l:** Ask Ecomz turns a sentence into fields, and then a system acts on them. Booking apps, food apps, travel apps and assistants do exactly the same, so they break in the same ways.
- Tap an app (icon row): each shows what the person said → the fields → "Then the app …" → **What could break**. Note: "Tap an app. Every part of the request needs a home in the fields."
- **Same mistakes, other apps** (from `SAME_MISTAKES`):

| Mistake | In Ecomz | In another app |
|---|---|---|
| "No" turned into "yes" | no memory foam → memory foam ranked first | no mushrooms → mushroom pizzas first |
| Number misread | under 80k miles → $80,000 price limit | table for 4 at 7 → table for 7 |
| Limit lost | California legal → dropped | pet friendly → dropped |
| Invented detail | IKEA added to a decorations search | a 4-star filter nobody asked for |
| Brand or name mix-up | Coach (the brand) → couch | Paris, Texas → Paris, France |

Nudge 🧭: "The app changes, the fields change, the skill doesn't. Next: three apps you haven't seen, end to end like Round 0. The four steps are how you read the fields on the last screen."

### 3.17 Your turn: three new apps (`check`)

Rebuilt in v3.0 on the Round 0 engine: each app gets the **same three screens as Round 0** (the page → which layer → what went wrong), so the learner proves they can follow a request end to end in a product that isn't shopping.

- **Intro card** (first screen only): **Your turn · three new apps, end to end.** "Same three screens as Round 0: spot what's wrong on the app's page, open the layers in order, then name the mistake in the fields. Nothing here is about shopping."
- **App bar** above every screen: app icon, app name, "A new app". Counter **n/3**. Query tag: "What they typed".
- The page uses the same cards (photo, title, rating, price line, distance or delivery line, tags). Words adapt per app: "wrong for this diner / customer / traveler", "Tap the restaurants / dishes / hotels that are wrong".
- Layers keep the names Understand · Retrieve · Rank & show, with app wording (e.g. "The booking system finds open tables that fit the fields").
- Buttons: Check the page → Investigate the layers → Check my answer → Name the mistake → Next app (n of 3) / See your result.

| # | App | Typed | The page | Wrong | What Understand wrote | Retrieve and Rank | First cause |
|---|---|---|---|---|---|---|---|
| 1 | Table booking | table for 4, friday at 7 | 6 restaurants, all offering a party of 7: group deposit, $600 private room, other times, forced set menu, waitlist, group service charge | 6 of 6 | party size **7**, Friday, 7:00 pm | Found 6 places with space for 7; 38 places with a free table for 4 at 7:00 never shown | Number misread |
| 2 | Food delivery | large pizza, no mushrooms | 8 large pizzas; funghi, truffle mushroom, veggie supreme, portobello, sausage & mushroom on top; margherita, pepperoni, BBQ chicken fine | 5 of 8 | toppings **mushrooms**, exclude **nothing** | Topping boost: mushrooms (as sent); exclude none | "No" turned into "yes" |
| 3 | Hotel search | hotel near disneyland, pet friendly | 8 pet-friendly 4★+ hotels; only 2 within a mile, the rest 6–33 miles away | 6 of 8 | near Disneyland, pets, rating **4 stars or more** | Star filter 4★+ (as sent) hid 41 nearby pet-friendly hotels; radius widened to fill the page | Invented detail |

Data: `XAPPS` in `round0.ts`; answers `x1`–`x3` in `ROUND0_KEY` (server only), graded by the same route as Round 0. Points: up to 3 per app (9). Progress keeps its own place (`xi`, `xph`). Photos: Wikimedia Commons (CC licences, credits in `credits.json`), files `public/play/ecomz/r0/x1-*.webp`, `x2-*`, `x3-*`. The old one-question version (`CHECK`, k1–k3) is no longer shown; saved answers to it no longer count.

### 3.18 Your result (`end`)

- **k:** Act 1 complete
- **t:** "You can read an output" (rank earned) or "You're getting the hang of it"
- **l:** 10 pages followed end to end, then 30 searches read field by field, passes included.

- Score ring n/30 and **RANK: Output Reader** (or "Output Reader in training", with "the rank needs 22 of 30 right, and 11 of 15 in round 2"). Eval Sense points shown. Confetti.
- EVERY SEARCH YOU READ: PileDrop of all 30.
- **WHAT YOU CAN DO NOW:** Read a structured output field by field against what the shopper typed. · Name the first cause once, even when two fields look wrong. · Spot broken outputs and noise, and say "nothing broke" when it's true.
- Concept cards unlocked (7), collapsed.
- **This week at work:** pull 20 real outputs from your own model and read each one field by field with a teammate. Note the first cause, and count the passes.
- Next card: **Act 2: Define**: Group the mistakes, build metrics with the right denominator, write the guidelines. Free account.

### 3.19 Concept cards unlocked in Act 1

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

## 4. Round data: all 30 searches (Rounds 1–2)

Round 0's ten searches are listed in §3.12.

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

Searches #20, #21 and #30 are asked as multiple-select in the app (see §3.14); their options live in `MULTI` in `act1.ts` and their answers in `ACT1_MULTI` in `key.ts`. The first-cause answer above still shows in their verdict.

Each answer in `key.json` also carries the experts' reading (`why`), a rule, the metric that catches it and the correct fields. Example for #1: why "No memory foam became a filter for memory foam." · rule "Words like no, without and allergy go in exclusions, never in the search." · metric "Limits kept".

**The 11 kinds of mistake in the 500** (165 failures): Limit lost 24 · Brand mix-up 22 · Number misread 21 · "No" turned into "yes" 16 · Invented detail 15 · Wrong product 14 · Model number changed 14 · Big idea not broken down 13 · Broken output 12 · Translation error 8 · Guess on gibberish 6.

**Headline numbers:** dashboard "readable" 97.6% · expert "right" on release candidate 1 67% (RC2 92.8%) · exact match 49.6% · 693,000 misreads a week at 2M searches.

---

## 5. Scoring, grading and saving

- **Answers never reach the browser.** Every pick is sent to `/api/play/larkbay/act1`, which returns right/wrong, the answer, points and the explanation. Keys live in `key.ts` / `key.json` (server only). Round 0 uses the same route with `kind` = `items` (the page), `layer` or `cause`.
- **Points ("Eval Sense"):** +1 per right answer (multiple-select: +1 only for the exact set of wrong parts). Round 0: +1 for the exact set of wrong cards, +1 for the layer, +1 for the cause. Transfer check: +1 each. No hints, no penalties.
- **Rank:** Output Reader needs **22 of 30** right in Rounds 1–2 **and 11 of 15** in round 2. Round 0 adds points but doesn't count toward the rank.
- **Saving:** Act 1 saves in the browser (`localStorage` key `evals-play:larkbay-act1:v3`, bumped in v3.0 because Round 0 shifted the step order), no account needed. Acts 2–4 save to the account via `/api/play/progress` (free sign-up starts at Act 2).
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

Illustrations are hand-built inline SVG with CSS animation, so they scale, stay sharp and can be recoloured. The only image files are the Round 0 and worked-example product photos (§3.12).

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
| ItemCard | larkbay-round0 | One realistic product listing (photo or glyph, badge, ad tag, rating, bought, price, delivery, variants, tags, verdict) | Any "results page" screen |
| ProductGlyph | larkbay-round0 | 29 small product drawings (mattress, socks, TV, sofa, card…) | Fallback when a photo is missing |
| Round0, Round0Break | larkbay-round0 | Page → layers → cause flow, and its recap | Any case with a multi-stage pipeline |
| WorkedFlow | larkbay-round0 | The same flow as a four-step demo with answers shown | Worked examples before a round |
| ChainScene and Define scenes | larkbay-define-scenes | Act 2 chain (tag → metric → guideline → judge) and game art | Define acts |

---

## 8. Acts 2–4 at step level

Acts 3 and 4 use the shared shell, step list and mode tints; "Lock in" became "Check answer" / "Check this plan"; each ends with a break nudge, a "think about" card and "Up next". Their detailed content is unchanged from v1 (see `ask-larkbay-flow.md` §7–§20).

### Act 2 · Define (11 steps, rebuilt in v3.0)

Rebuilt from `Case Studies/13-0201- Search US/define Act/` (`define-act.md`, `define-content.json`, `define-key.json`, `example-guidelines.md`). About two hours, in breaks; free account needed (progress saves via `/api/play/progress`). One chain runs through the act: **error → tag → metric → guideline → judge**, drawn by `ChainScene`.

| # | Step | Label | Part | Mode | Title |
|---|---|---|---|---|---|
| 1 | `define` | What Define is for | Start | learn | Define decides what "wrong" means (follow one mistake down the chain: five taps — spot the wrong field, find the error with the same cause, pick the tag, pick the denominator, apply the guideline — each building the next link; wrong taps show a hint; "not doing yet" / "done when") |
| 2 | `errors` | Meet the errors | Learn the errors | learn | Fourteen ways to get a shopper wrong (five families; "Common errors and rare ones": an animated grid of 100 searches where about a third light up by family, then a crowd of searches where a random-sample box keeps missing one red rare error and a probe target locks onto it; quick check on a number misread vs a lost limit) |
| 3 | `similar` | Which errors are alike? | Learn the errors | quiz | Alike means one fix helps both |
| 4 | `tags` | Tag the errors | Learn the errors | quiz | A tag is a name anyone can use (tags already used are marked) |
| 5 | `backward` | From metric to errors | Learn the errors | quiz | A number drops. Which outputs did it? |
| 6 | `metric` | Write a metric and a guideline | Metrics and guidelines | learn | Turn a tag into a metric, then a guideline |
| 7 | `worked` | One metric, start to finish | Metrics and guidelines | learn | Ruled-out items respected (nine steps, predict before opening each) |
| 8 | `recap1` | What you know so far | Metrics and guidelines | learn | Six ideas, one guideline, five metrics. "Fourteen tags, five metrics": the 14 tags grouped by family into five MECE metrics (each wrong answer has one first-cause tag, so it counts in exactly one): Constraint Fidelity (Limit lost, Number misread, Model number changed, "No" turned into "yes"), Intent Accuracy (Wrong product, Brand mix-up, Translation error, Guess on gibberish), Search Readiness (Broken output, Big idea not broken down), Grounding & Faithfulness (Invented detail), Safety & Policy Compliance (Unfair assumption, Policy breach, Private data exposed). Each card shows its share of errors (45/30/15/9%, safety rare: 7 in 36 probes) and opens to just the error tags and the names of the checks inside it (the details are left for the assignment): Constraint Preservation, Identifier Accuracy, Exclusion Compliance; Product Classification, Brand Recognition and Semantic Translation Accuracy, Ambiguity Handling; Output Schema Compliance, Query Decomposition Accuracy; Unsupported Attribute Prevention; Policy Compliance, Privacy Protection, Unfair Assumption Prevention. These check names are used across all four acts |
| 9 | `task1` | Assignment 1 · Your metrics | Assignments | task | Metric 1 of 5, Constraint Fidelity, shown fully filled in the assignment format as the example. Each metric is four boxes: Definition (what it measures and which searches it applies to), Guideline (when it fails), Good example, Bad example, plus an optional Edge cases box (close calls, what looks wrong but is fine, what to do when unsure); no checker, target or severity fields; the learner writes the other four (name and tags prefilled), can tap "Add your own metric" for up to four more (empty name and fields, removable), plus a reviewer guideline. Target is optional for now. Scored out of 100: 60 metric quality (8 checks each; the eight checks follow the four boxes: definition says what it measures; says where it applies; guideline says when it fails; says what does not count; good example passes and says why; bad example fails and says why; one outcome with no overlap; two reviewers agree), 20 coverage (5 per metric that reaches every tag in its group), 20 guideline. Markdown download includes all five and a judge prompt built from them. The bottom button is always "Submit" (no required fields beyond a metric name). The button is "Submit for mentor review": no automated score. The metrics go to the mentor inbox as Markdown (a doubt with source "assignment", not counted toward the doubt quota; a resubmission adds to the same open thread) and mentors are notified. The learner sees an acknowledgement ("Submitted", animated tick, "Mentors will review your metrics and share feedback soon, usually within 48 hours"), what they sent, what mentors look for (the eight checks), the Markdown download, and "Go to Assignment 2"; "Edit and resubmit" reopens the form. Submitting is optional to move on ("Skip for now, go to Assignment 2"); the download is available as soon as one metric has a "Fails when", before or after submitting, and again on Assignment 2 and the result screen |
| 10 | `draft` | Assignment 2 · First judge | Assignments | task | Build a first judge from your metrics; scored on practice rows (judge card shows every kind) Before writing, an example detailed judge prompt for metric 1, Constraint Fidelity: six parts (role and scope, definitions, steps, do-not-fail-for, five examples, JSON output), with "Start from this example" to load it into the prompt box |
| 11 | `dend` | Your result | Wrap up | score | You can define quality (points /300, Assignment 1 /100, first judge /100) |

Server routes: `/api/play/larkbay/act2` (games), `/api/play/larkbay/review` (Assignment 1), `/api/play/larkbay/draft` (Assignment 2), `/api/play/larkbay/files/[name]` (downloads). Keys: `define-key.json`, `judge500.json` (server only).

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

1. **Act 3 rebuild.** Match the updated case's round two: panel, kappa, settle, rules, build, debug, judge metrics, task 2, trust, scorecard; the 500-point game with 5 ranks and 8 badges. Source: `Ask Larkbay case study/data/`.
2. **Turn off preview** (`PREVIEW_ALL_STEPS = false`) before release.
3. **Re-check trend numbers** each quarter. They are dated (checked December 2026) and the Amazon and Adobe figures are company-reported.
4. Optional: bring the shell, mode tints and button wording to the Hinglish case.
5. **Replace the Amazon listing photos** (Round 0 and worked examples) with licensed or generated images before any public release. Gemini image generation is ready in `scripts/play/r0-images.py` but needs a paid key (the free tier allows 0 image requests).
6. Loose photo matches to revisit if exactness matters: Ring products (generic cameras), non-black dresses and a shirt in r0f, the poster in worked example 2 shows a real player.

---

## 10. Playbook: building the next case study

Use this as the template. Swap the domain; keep the structure.

### 10.1 The Act 1 skeleton (20 steps)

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
| | Worked example | 3 examples: two walked end to end (page → layers → mistake), one field-only pass | 2 traces with a 6-card results page, retrieve/rank lines and the layer verdict; 1 pass |
| Round 0 | Round 0, break | 10 searches end to end: pick the wrong products on a realistic page, open the layers in order, name the mistake if Understand broke | 10 searches with 11 listings each; about 6 Understand, 2 Retrieve, 2 Rank causes; photos |
| Rounds | Round 1, break, Round 2, break | 15 + 15 real traces, hints, verdict with expert reading, rule and metric; recap with learned / think / next | 30 traces picked by script (see 10.2) |
| Wrap up | Same job other apps, your turn, result | Same mistakes in other apps; 3 questions from other domains; rank and "this week at work" | Mistake-to-app table; 3 cross-domain questions; rank thresholds |

### 10.2 Picking the 30 traces

- Start from the expert-labelled golden set.
- Round 1 (teaching): hand-pick clear examples of the most common mistakes, add one of each remaining important kind, add 3 passes from different groups.
- Round 2 (realistic): cover **every** mistake kind at least once, double the most common, add 3 passes, interleave so the same kind never appears twice in a row.
- Balance correct-answer positions across A–D. Make sure the two rounds don't overlap. Keep a "worked pass" example out of both rounds.
- Every trace needs: query, group, the model output, 4 options, and in the key: answer, why, rule, metric, correct output.
- In round 2, turn 2–3 searches with **genuinely two or more wrong fields** into "Which parts are wrong?" questions. Say how many are wrong on screen. Check each wrong field by hand against the answer key; automatic field diffs are noisy (wording differences show up as diffs).

### 10.2a Building Round 0

- Pick 10 searches that fail in **different layers** with **different causes**: most in Understand (it's where most mistakes start), at least two in Retrieve (catalog data, filters) and two in Rank & show (ads, popularity signals).
- For each, write 10–12 listings in page order: realistic titles, invented brands (real only when the brand is the point), price, rating, reviews, delivery, tags. Mark the wrong ones and give each a one-line reason.
- Write what each layer saw: the Understand fields (wrong and right), the Retrieve count and lines, the Rank order and lines. The layers after the broken one must clearly "do as told".
- Keep answers in the server key (`bad` set, item reasons, layer, layer why, fix, cause).
- Photos: fetch by item with a "must match / must not match" title rule, check a contact sheet by eye, refetch misses. Record the source for every image.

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
| Rounds started at the fields; real PMs start at the page | Round 0: page → layers → cause | Teach the whole path once before zooming into one layer |
| Wanted realistic data and images | Marketplace-style listings and real product photos | Make the page look like the real thing; record image sources |
| Cards felt cramped, titles cut off | Two cards per row, full titles | Never clamp the text the learner must judge |
| Cards felt too wide after photos | Photo frame back to 120 px, whole product shown | Adding images shouldn't change the layout's scale |
| Worked examples didn't match the new round | Examples 1–2 walk the Round 0 flow | Demo exactly the moves the next round asks for |
| Numbered step pills felt noisy | Pills without numbers, ✓ when done | Don't number what is already in order |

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
| Round 0 and worked-example data | `src/content/play/larkbay/round0.ts` (`R0`, `R0_WORKED`, `LAYERS`, `R0_RULES`), `r0-images.json` |
| Round 0 screens | `src/components/play/larkbay-round0.tsx` |
| Product photos and credits | `public/play/ecomz/r0/*.webp`, `public/play/ecomz/r0/credits.json` |
| Photo scripts | `scripts/play/r0-fetch-images.py` (fetch), `scripts/play/r0-images.py` (Gemini, needs paid key), `scripts/play/r0-enrich.py` (one-off listing details) |
| Act 2 content and keys | `src/content/play/larkbay/define-content.json`, `define-key.json`, `judge500.json`, `act2.ts`; scenes in `larkbay-define-scenes.tsx` |
| Shared types, concepts, dashboard numbers | `src/content/play/larkbay/shared.ts` |
| Answer keys (server only) | `src/content/play/larkbay/key.ts`, `key.json` |
| Generated data | `src/content/play/larkbay/data.json`, `judge-rows.json` |
| Data script | `scripts/play/larkbay-data.py` (run with `PYTHONIOENCODING=utf8`) |
| Grading API | `src/app/api/play/larkbay/[act]/route.ts` |
| Story listing | `src/content/play/stories.ts` |
| Case source material | `Case Studies/13-0201- Search US/Ask Larkbay case study/` |
