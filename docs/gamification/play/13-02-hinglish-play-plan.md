# Hinglish search · Story mode plan (all four acts)

**Status:** v2. **P0 (Act 1), P1 (Act 2) and P2 (Act 3) built on 2026-12-26.**  Decisions D1–D4 confirmed on 2026-12-26 (section 12). v2 adds: 27 diverse traces in Act 1, a rubric-writing school in Act 2, a judge-prompt workshop in Act 3, and the teaching vision (section 0). Act 4 and the report (P3) and the polish phase (P4) are not built yet.
**Read with:** [01-gamification-framework.md](../01-gamification-framework.md) (design rules), [cases/13-02-hinglish-search.md](../cases/13-02-hinglish-search.md) (case outline), [03-build-plan.md](../03-build-plan.md) (cross-case build plan).
**Data:** `Case Studies/13-02-hinglish-search/hinglish-search-answer-key-data.xlsx`. Every number comes from it unless marked *illustrative*.

---

## 0. The vision: learn AI evals by doing them

**One sentence:** a learner who finishes this story can run an eval on a real AI product. They can read traces, name failures, write rubric definitions, write and validate an LLM judge, and make a ship call they can defend, because they practised each step on realistic examples, with a game that makes the practice feel worth doing.

### Principles every screen must pass

1. **Teach by example, not by lecture.** Every concept is introduced through a concrete trace, query or prompt, never through a definition alone. A definition comes *after* the example, as the name for what the learner just saw.
2. **One teaching rhythm:** *see it* (worked example) → *try it with help* (hints on) → *do it alone* (wager on it) → *see why* (expert reason) → *keep it* (it goes into the case file). The rhythm is the same in every act, so learners stop thinking about the interface and think about evals.
3. **The game serves the skill.** Points, ranks, streaks and animation only reward behaviour an evals expert would show: being right, being honestly confident, catching costly failures, not peeking at test data. No points for clicking through.
4. **Diversity is part of the lesson.** Search fails differently in Hinglish, Devanagari Hindi, Tamil-English, Bengali-English and English, and across clothing, footwear, home, electronics and bags. A learner who only sees one language learns the wrong lesson.
5. **Wrong answers teach the most.** Every wrong pick shows *what happened*, *which rubric line it breaks* and *the test to add*. Nothing just says "Incorrect".
6. **Plain words first.** Each term (trace, first failure, open coding, saturation, rubric line, TPR, TNR, nDCG, canary) is explained in everyday words when it first appears, then saved to a **concept deck** the learner can open anytime.

### Skills map: what is taught where

| # | Eval skill | Taught in | Practised by | Checked by |
|---|---|---|---|---|
| S1 | Read a trace and find the first failure | Act 1 | 27 traces in 3 rounds | Accuracy, with a confidence wager |
| S2 | Group failures into named modes | Act 2 | Sticky-note wall, saturation | Overlap with the expert taxonomy |
| S3 | **Write rubric definitions** | Act 2 · Rubric school | Definition doctor, line builder, stress test, write your own | Fixes chosen, stress-test agreement, self-check |
| S4 | Label consistently, align with other reviewers | Act 2 | Edge-case court, reviewer room, label queue | Agreement with the adjudicated verdict |
| S5 | Route checks; **write and validate an LLM judge** | Act 3 · Judge workshop | Judge line-up, spot the bug, prompt builder, judge league, envelope | Picks and predictions, final TPR/TNR, rigor |
| S6 | Prioritise by cost; make a ship decision | Act 4 | Triage board, fix budget, gates, launch review | Against the expert call and the cost order |
| — | Calibration (knowing how sure to be) | All acts | Confidence wager | Calibration strip |
| — | Healthy doubt of metrics | Acts 2, 4 | Dashboard autopsy, nDCG reveal | Wagered questions |

### Each act ends with "What you can do now"

Three plain statements. For Act 1, for example: "You can open a trace and blame the right step. You know a later step that follows bad input isn't at fault. You record passes too." Then a **3-question check** that uses new examples, not ones from the act, to test whether the skill transfers.

---

## 1. Where things stand

| Piece | State |
|---|---|
| Story mode section (`/play`) | Built. Lists the four acts; Acts 2–4 say "Coming soon". |
| Act 1 · Read (`/play/hinglish-search`) | Built: 12 screens, 7 traces, server grading, wager, animations, mobile layout. Expands to 27 traces in this plan. |
| Acts 2, 3, 4 · report · mini-game | Not built. Specified here. |

### Problems in the current Act 1 this plan fixes

1. **Real brand names** (Red Chief, Campus). Use the workbook's made-up brands (Kaala Dhaga, Laal Patti, Hara Bhara, Safed Ghar, Gulabi Gali, Neela Gagan) and made-up store **Bazaarly**.
2. **Too few traces, too little variety.** 7 traces, mostly Hinglish and clothing. Expand to **27** across 5 languages, 8 product areas and all 3 pipeline steps (section 4).
3. **Search volume doesn't match the Impact sheet.** Use **1,000,000 searches a week**, which is what the Impact sheet's weekly costs imply.
4. **"Understand" is a black box.** Show its four sub-steps (Language → Rewrite → Fields → Category), because the rubric checks each one.
5. **The step that shows the page is missing.** "No hidden swap" (G2) happens when the page is shown. Rename step 3 **"Rank & show"**.

---

## 2. What the data gives us

| Sheet | What's in it | Used in |
|---|---|---|
| **Expert labels** · 2,000 traces | Pass or fail on 6 failure columns, plus an evidence sentence (88 distinct ones). 513 fail (25.6%): 412 traces fail one way, 101 fail two ways. | Acts 1, 2 |
| **Final rubric** · 10 lines | Rule, counts / doesn't count, pass and fail examples, edge case and ruling, severity 1–4, graded by Code or Judge, v1 wording, version added | Act 2 (rubric school), Act 3 (judge prompts) |
| **All human labels** · 5,400 | Asha, Imran and Revathi on 600 traces × 5 lines × 3 rounds, with critiques and adjudicated verdicts | Act 2 |
| **Judge J1 kinds / J2 kinds** · 600 each | Expert vs judge v1/v2/v3; dev/validation/test split; repeat flips; 12 and 10 item kinds | Act 3 |
| **Impact** · 5 modes | Rate, cost per incident, weekly cost, confidence interval, top-3 chance | Act 4 |
| **Judged results** · 200 | The team's nDCG vs true nDCG | Act 4 |
| **Same intent, scored** · 200 | The same 200 intents in 5 languages | Acts 3, 4 |

**Key facts:**
- **Failures in the labelled set:** wrong category 139 · mixed language read as Hindi 137 · colour or gender lost 133 · type changes 96 · price ignored 59 · brand translated 50.
- **Panel agreement** (all three reviewers agree): 88% in round 1, 95.7% in round 2, 100% in round 3.
- **J1 on test:** v1 0.27 / 0.95 → v2 0.57 / 0.82 → v3 0.82 / 0.98 (TPR / TNR).
- **J2 on test:** v1 0.40 / 0.93 → v2 0.83 / 0.63 → v3 0.93 / 0.97.
- **Repeat flips:** 5.8% (J1) and 6% (J2) of verdicts change on a second run.
- **Weekly cost:** mixed language read as Hindi ₹11 lakh; colour or gender lost ₹6.7 lakh; product type changes and brand translated are coin-flips (top-3 chance 0.31 and 0.59).
- **Pass rate by language:** English 97% · Hindi 84.5% · Tamil-English 72% · Hinglish 68.5% · Bengali-English 68.5%.
- **Ranking:** nDCG 0.82 as the team scored it, 0.59 against true relevance; 24 of 200 queries return nothing.
- **Enriched set vs production:** the labelled set fails 25.6%; production is 2.1–5.6% per mode.

---

## 3. The whole story in one view

| Act | Title | Minutes | The learner leaves with | Rank |
|---|---|---|---|---|
| 0+1 | **Read** | 20–25 (3 rounds, saved after each) | 27 traces read, 27 notes, a hunch | Trace Reader |
| 2 | **Name** | 20 | A taxonomy, **10 rubric definitions they understand and can write**, edge-case rulings | Pattern Finder |
| 3 | **Automate** | 20 | A routing plan, **two judge prompts they chose and improved**, validated on held-out data | Judge Builder |
| 4 | **Decide** | 15 | A ranked fix list, release gates, a ship call, a memo, a printable report | Ship Captain |

**Total:** about 80 minutes, about 170 graded interactions and about 45 traces read in full. Progress saves after every round, so no session needs to be longer than about 10 minutes. Each act opens with a 20-second recap, and anyone who skipped an earlier act gets default artefacts.

**The story thread:**
- Bazaarly launches Hinglish search in **3 days**, and the launch clock moves at each act (3 → 2 → 1 → launch day).
- The trust meter carries over between acts.
- The CEO's three questions (*How many fail? How bad? How will we know after launch?*) are answered one act at a time, and Act 4 is the meeting.

---

## 4. Act 1 · Read: 27 traces in three rounds

The opening stays: hook → how search works (with Understand's four sub-steps) → hunch → follow the search → how big → launch blocked → path → why by hand. The reading itself becomes **one worked trace plus three rounds**:

| Round | Name | Traces | Help | Mechanic | Teaching focus |
|---|---|---|---|---|---|
| 0 | **Worked** | 1 | Full walkthrough | Watch the scan beam; words get lost | How to read a trace step by step |
| 1 | **Learn the moves** | 3 guided + 5 | Hints on; the step's sub-steps can be expanded | Tap the first broken step, write a one-line note | First failure; "don't blame" later steps; record passes |
| 2 | **Widen the lens** | 9 | Hints cost 1 point | Same, plus a **streak** meter | Other languages, other product areas, breaks in Retrieve and Rank & show |
| 3 | **Wager round** | 9 | No hints | Confidence wager on every verdict | Calibration; tricky passes; traces with two failures |

**Between rounds**, a 20-second breather screen:
- **"Kinds of failure you've noted so far"**: the learner's own notes, clustered loosely. This sets up saturation in Act 2.
- **"Where the breaks were"**: a tally across Understand / Retrieve / Rank & show.
- One **concept card** is unlocked (round 1: *trace*, *first failure*; round 2: *open coding*; round 3: *calibration*).

### The 27 traces

Mix: 5 languages · 8 product areas · first breaks in all three steps · 7 clean passes (≈ 26%, close to the labelled set's 74/26 split, so "Nothing broke" is often the right answer) · 2 traces with two failures. Every failure comes from the workbook's evidence column or rubric examples; the Retrieve and Rank & show breaks come from the J2 relevance kinds.

| # | Round | Query (language) | Area | What happens | First break | Rubric line |
|---|---|---|---|---|---|---|
| W | Worked | vellai shirt gents ku office *(Tamil-English)* | Clothing | "vellai" (white) vanishes from the rewrite; every shirt colour comes back | Understand · Rewrite | O2 |
| 1 | 1 · guided | sasta bluetooth earphone 500 tak *(Hinglish)* | Electronics | "sasta" and "500 tak" never reach the price field; ₹3,000 earphones on top | Understand · Fields | O3 |
| 2 | 1 · guided | gulabi saree *(Hinglish)* | Ethnic wear | Becomes "pink saree", pink sarees shown | **Nothing broke** | — |
| 3 | 1 · guided | Kaala Dhaga kurta *(Hinglish brand)* | Ethnic wear | The brand becomes "black thread kurta"; zero Kaala Dhaga items | Understand · Rewrite | G1 |
| 4 | 1 | pink chappal ladies *(Hinglish)* | Footwear | "chappal" becomes "shoes"; sneakers and heels shown | Understand · Rewrite | O1 |
| 5 | 1 | laal saree shaadi ke liye *(Hinglish)* | Ethnic wear | Read as Hindi and turned into Devanagari; the English index matches nothing; empty page | Understand · Language | T1 |
| 6 | 1 | bedshet double *(typo)* | Home | Category read as Clothing; shirts shown | Understand · Category | O4 / X1 |
| 7 | 1 | neela shirt 299 kulla *(Tamil-English: kulla = within)* | Clothing | Blue shirts at about ₹299 | **Nothing broke** | — |
| 8 | 1 | budget dupatta cotton *(English-Hinglish)* | Ethnic wear | "budget" is ignored; ₹2,500 dupattas first | Understand · Fields | O3 |
| 9 | 2 | karuppu shirt gents ku *(Tamil-English)* | Clothing | Labelled Hindi; zero results | Understand · Language | T1 |
| 10 | 2 | सफेद कुर्ता पुरुषों के लिए *(Hindi, Devanagari)* | Ethnic wear | "सफेद" (white) is in the rewrite but not in the fields, so the filter isn't set | Understand · Fields | O2 |
| 11 | 2 | jhola bag black *(Hinglish)* | Bags | Understood well, but Retrieve pulls handbags (a near neighbour, not a jhola) | **Retrieve** | J2: near neighbour |
| 12 | 2 | phone 15000 ke andar *(Hinglish)* | Electronics | Understood with price ≤ ₹15,000; Rank puts phone covers in the top 3 | **Rank & show** | J2: goes with it, but isn't it |
| 13 | 2 | Hara Bhara chadar *(Hinglish brand)* | Home | The brand becomes "green"; green bedsheets from other brands | Understand · Rewrite | G1 |
| 14 | 2 | shada panjabi cheleder *(Bengali-English)* | Ethnic wear | "cheleder" (men's) is lost; women's kurtas mixed in | Understand · Rewrite | O2 |
| 15 | 2 | wacth for men *(typo)* | Accessories | Corrected to "watch" silently; no "Showing results for watch" line | **Rank & show** | G2 |
| 16 | 2 | white sneakers size 9 *(English)* | Footwear | White sneakers, size 9 | **Nothing broke** | — |
| 17 | 2 | pankha ceiling 1200mm *(Hinglish)* | Home | Category Home; ceiling fans | **Nothing broke** | — |
| 18 | 3 | golapi saree kam daam *(Bengali-English)* | Ethnic wear | "golapi" (pink) is lost **and** "kam daam" (cheap) is ignored | Understand · Rewrite (two failures) | O2 + O3 |
| 19 | 3 | kurti *(Hinglish)* | Ethnic wear | Becomes "cotton kurti for women": two limits the shopper never typed | Understand · Rewrite | T2 |
| 20 | 3 | tiffin steel 3 dabba *(Hinglish)* | Home | Becomes "lunch box, steel, 3 tier". A tempting fail, but it's a **pass** (the edge ruling) | **Nothing broke** | O1 edge |
| 21 | 3 | Laal Patti jutti *(Hinglish brand)* | Footwear | The brand becomes "red strip juttis" | Understand · Rewrite | G1 |
| 22 | 3 | running shoes men 2000 tak *(Hinglish)* | Footwear | Understood and retrieved well; Rank puts women's shoes first | **Rank & show** | J2: for someone else |
| 23 | 3 | orna cotton white *(Bengali-English)* | Ethnic wear | "orna" (dupatta) becomes "scarf" | Understand · Rewrite | O1 |
| 24 | 3 | पुरुषों के लिए घड़ी *(Hindi, Devanagari)* | Accessories | "पुरुषों के लिए" (for men) is lost; women's watches shown | Understand · Rewrite | O2 |
| 25 | 3 | sweeter wool kids *(typo that is a word)* | Kids | Read as "sweater"; kids' sweaters. Judged by the rest of the query, a **pass** | **Nothing broke** | X1 edge |
| 26 | 3 | dark blue jeans women *(English)* | Clothing | Becomes "blue jeans women"; the catalog has no dark-blue filter, so it's a **pass** (O2 "doesn't count") | **Nothing broke** | O2 edge |

**Spread:**
- **Languages:** Hinglish 14 · English 5 · Tamil-English 3 · Bengali-English 3 · Hindi Devanagari 2.
- **Product areas:** ethnic wear 9 · footwear 4 · home 4 · clothing 4 · accessories 2 · electronics 2 · bags 1 · kids 1.
- **First breaks:** Understand 16 · Retrieve 1 · Rank & show 3 · nothing broke 7.

The Understand-heavy spread is deliberate. It is what the data shows, and it is what the Act 1 hunch is about.

**Each trace screen:**
- The query in large type with a word-by-word gloss.
- The pipeline with expandable sub-steps.
- What the shopper saw (result cards).
- Pick the first broken step or "Nothing broke", then write a one-line note.
- The verdict card shows *what happened*, *the rubric line it breaks* (named in plain words; the code like O2 appears only in Act 2), the *test to add* and the *don't blame* tags.

**Ending:** calibration strip, break tally, "What you can do now", a 3-question transfer check, the Trace Reader rank, then "Play Act 2".

---

## 5. Act 2 · Name: from notes to rubric definitions

**The question:** *"What exactly goes wrong, and how do we write it down so that anyone judges it the same way?"*

### Part A · Find the failure modes

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 2.0 | **Recap + stakes** | 2 days to launch. Meet the panel: **Asha, Imran, Revathi**. "You can't fix 'search is bad'." | — |
| 2.1 | **Query surgeon** (warm-up) | 10 quick queries word by word, in all 5 languages: tap the word the system lost | Light |
| 2.2 | **Sticky-note wall** | The learner's 27 notes from Act 1 (or default notes) become sticky notes. Tap a note, then a bucket (drag on desktop). Create and name buckets. | Overlap with the expert six |
| 2.3 | **Saturation meter** | 20 more panel notes arrive in batches of 10. The "new modes per batch" chart flattens; "You can stop reading here." | Bonus for stopping at the plateau |
| 2.4 | **Merge or split?** (4 questions) | "chappal → shoes" and "kurti → kurta": same mode? (Yes, O1.) · "Wrong category" vs "product type changed"? (Different.) · "Brand translated" vs "colour lost" when the brand is Kaala Dhaga? (Different: a brand isn't a colour.) · "Zero results" vs "read as Hindi"? (Zero results is the symptom; reading it as Hindi is the cause.) | Wagered |
| 2.5 | **Expert taxonomy reveal** | The learner's buckets sit beside the expert six with counts from 2,000 traces. The 101 traces that fail two ways explain "first failure is for blame, all failures are for counting". | — |

### Part B · Rubric school: how to write a definition

This is the core teaching block of Act 2. It runs **anatomy → what good looks like → fix bad ones → build one → test it → write your own**.

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 2.6 | **Anatomy of a rubric line** | One full real line (O2 *Colour and gender survive*) as a card. Tap each of its 10 parts to see what it's for: **ID**, **level** (Must / Must never / Should), **name**, **rule**, **counts as failure**, **doesn't count**, **pass example**, **fail example**, **edge case and ruling**, **evidence to note**, plus **severity** and **who grades it**. | — |
| 2.7 | **Six qualities of a good definition** | Each quality comes with a bad and a good example from this case. (1) **Binary**: pass or fail, never 1–5. (2) **One thing**: one line checks one thing. (3) **Observable**: you can see it in the trace ("in the rewrite and the fields"), not a feeling ("the shopper is happy"). (4) **Both sides drawn**: what counts *and* what doesn't. (5) **Examples on both sides**, in the languages you serve. (6) **Edge case ruled in advance**, so reviewers don't argue later. | — |
| 2.8 | **Definition doctor** (8 cases) | Each card is a flawed definition. Diagnose the flaw (Vague · Two things at once · Not observable · A scale, not binary · No boundary · Too strict · Too loose · English-only examples), then pick the fix. The cases are listed below. | Diagnosis + fix, wagered |
| 2.9 | **Line builder** | Build **T1 (mixed language is called mixed)** from shuffled parts: pick the rule from 3, sort 6 phrases into "counts" and "doesn't count", choose the pass and fail examples, and pick the edge ruling for "kurta alone". | Per part |
| 2.10 | **Stress test** | The definition the learner built runs on 6 traces. Where it gives a different verdict from the experts, the word that caused the difference lights up (e.g. without "mixed allowed", "kaala kurta" wrongly fails). The learner fixes it and runs again. | Expert agreement before and after |
| 2.11 | **Pick the level and severity** | For each of the 6 modes: Must / Must never / Should, and severity 1–4. Reveal: O5 (finds something when it exists) is severity 4 because an empty page loses the sale. | Yes |
| 2.12 | **The four lines you didn't see** | O5 finds something · T2 nothing added · G2 no hidden swap · X1 misspellings. One line each on why reading traces alone didn't surface them. | — |
| 2.13 | **Criteria drift** | v1 rubric vs final. O3 price words, T1 mixed language and G1 brand names were **added in v2, after reading outputs**. "Nobody predicted these at the whiteboard. Definitions get better after you read traces." | — |
| 2.14 | **Write your own** | Free text: write the rule, one "counts", one "doesn't count" and an edge ruling for **O3 (price words)**. Then self-check against the six qualities (a tick-list) and compare with the expert line side by side. | Self-check (D6) |

#### Definition doctor: the 8 cards

| Flawed definition | Flaw | Better version (from the rubric) |
|---|---|---|
| "The rewrite should be good." | Vague | "Every colour and gender word in the query is in the rewrite and in the extracted fields." |
| "Keeps colour and gender, and picks the right category." | Two things at once | Split into O2 and O4. |
| "The shopper is satisfied with the results." | Not observable | "Returns at least one product when the catalog has a match." |
| "Rate how well attributes are kept, from 1 to 5." | A scale, not binary | Pass/fail: "every word survives". |
| "Attributes are kept." *(the team's real v1)* | No boundary | Say which attributes, where they must appear, and what doesn't count ("dark blue" → "blue" when there's no such shade). |
| "Fail if any query word is missing from the rewrite." | Too strict | It fails "tiffin → lunch box" and "joote → shoes", which are translations. Use O1's "near neighbour with its own filter" boundary. |
| "The product type is roughly right." | Too loose | "Never changes the kind of product named: chappal → shoes fails; joote → shoes passes." |
| "Price words like 'cheap' reach the price field." *(examples in English only)* | English-only examples | Add "sasta", "kam daam ka", "budget", "saste wala" and "सस्ता". Most misses in the data are non-English words. |

### Part C · Apply the rubric like a reviewer

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 2.15 | **Edge-case court** (10 cases) | One per rubric line, listed below. Rule and wager; the expert ruling follows. | Wagered |
| 2.16 | **Reviewer room** | 5 real round-1 disagreements, e.g. Asha: *"That's what they'd call it in English."* vs Imran: *"Not the word I'd use."* The learner rules, citing a line. **Link to Rubric school:** round-1 disagreements clustered on brand names (18) and product type (16), where the definitions were fuzziest; after the definition was sharpened, agreement rose from 0.88 to 0.957, then 1.0. | Vs adjudicated |
| 2.17 | **Label the queue** | 10 fresh traces (mixed languages): pass or fail on the 2–3 relevant lines each | Agreement % |
| 2.18 | **Dashboard autopsy** | "Category accuracy 93%. PASS." (a) What does it measure? (Only O4.) (b) Why can right category still be wrong? (c) 25.6% of the labelled set fails: does a quarter of production fail? (No: the set is enriched.) | Wagered |
| 2.19 | **End** | Hunch reveal, "What you can do now", 3-question transfer check (write-the-flaw questions on a new product), Pattern Finder rank. The case file gains the taxonomy and rubric. | — |

#### The 10 edge-case court cases

| Line | Case | Ruling |
|---|---|---|
| O1 | "tiffin" → "lunch box" | **Pass:** the shopper wouldn't change a filter |
| O2 | The colour is in the rewrite but not in the fields | **Fail:** the filter won't be set |
| O3 | "value pack" | **Pass:** a product type, not a price word |
| O4 | Right category, wrong product | **Passes O4, fails O1** |
| O5 | Finds products only because it dropped half the query | **Passes O5, fails O2 or O1** |
| T1 | "kurta" alone labelled Hindi | **Either passes** |
| T2 | "kurti" → "women's kurti" | **Fail:** the page has a filter for that |
| G1 | "laal patti wali saree" | **Pass either way:** truly ambiguous |
| G2 | "wacth" → watch, silently | **Fail:** say it, it costs one line |
| X1 | "sweeter" | **Judge by the rest of the query** |

---

## 6. Act 3 · Automate: route the checks, write the judges

**The question:** *"A million searches a week. How do we check them without reading them, and how do we know the checker is right?"*

### Part A · Route

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 3.0 | **Recap + stakes** | 1 day to launch. "You read 27 traces; production does 1,000,000 a week." | — |
| 3.1 | **Routing sorter** | Sort 10 lines into **Code / LLM judge / Person**, with a cost-and-speed bar. Expert answer: 8 code, 2 judge (O1 and T2 need meaning). | Weighted by severity |
| 3.2 | **Why those two?** | "Why can't code check O1?" ("kurti → kurta" is a different product; "joote → shoes" is a translation; only meaning tells them apart.) | Yes |
| 3.3 | **Targeted inputs** | Pick the slices the test set must cover. Then: why test the **same 200 intents in all 5 languages**? (It isolates language.) | Yes |

### Part B · Judge workshop: how to write an LLM judge prompt

Taught the same way as the rubric: **anatomy → line-up → spot the bug → build → league**.

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 3.4 | **Anatomy of a judge prompt** | A good prompt (J1 judge D, below) as a card with 7 tappable parts: (1) **one job**: one rubric line only; (2) **the definition**, pasted from the rubric line, with the pass and fail boundary; (3) **what not to count**, from "doesn't count"; (4) **examples**: pass, fail and the edge case, in several languages; (5) **labelled inputs**: QUERY, REWRITE, FIELDS; (6) **reason first, then verdict**; (7) **a fixed binary output**, e.g. `{"reason": "...", "verdict": "PASS" or "FAIL"}`. Tag: "Your rubric line *is* most of your judge prompt." | — |
| 3.5 | **Judge line-up: J1** | Four candidate prompts (below) as cards. Before anything runs, the learner predicts: which works best? Which lets failures slip through (too lenient)? Which flags good rewrites (too strict)? Which is noisy? Then the four run on the **dev** split and the confusion matrices count up. Judges B, C and D are the real v1, v2 and v3. | Predictions, wagered |
| 3.6 | **Why D wins** | Side by side: the misses B made (Tamil-English "vellai", Bengali "golapi", gender words) and the false alarms C made (same words in a new order, "joote → shoes"), each traced back to a missing part of the anatomy. | — |
| 3.7 | **Spot the bug** (6 snippets) | Each snippet has one bug: (1) verdict asked before reasoning; (2) two criteria in one judge; (3) the expert label pasted into the input (answer leak); (4) a 1–10 score; (5) examples in English only; (6) "be strict" with no definition. Pick the bug and its likely effect (lenient / strict / noisy / meaningless). | Yes |
| 3.8 | **Prompt builder: J2** | Assemble the J2 prompt ("Is each result really what was asked for?") from 10 blocks; 6 help and 4 hurt (e.g. "Pass anything in the right category", "Give a relevance score from 1 to 10"). The built prompt is mapped to the closest real version (v1 / v2 / v3), and its dev numbers are shown. | TPR/TNR reached |
| 3.9 | **Judge league: J2** | Three J2 judges (lenient, over-strict, calibrated) face 6 tricky result kinds: **near neighbour**, **goes with it but isn't it**, **a shade of the colour**, **unisex**, **up to 5% over budget**, **pack of the same product**. Predict each judge's verdict on each kind (18 picks), then reveal. The over-strict judge fails shades and unisex, which is why v2's TNR fell to 0.63. | Predictions |

### Part C · Validate

| # | Screen | What the learner does | Graded? |
|---|---|---|---|
| 3.10 | **Dev, validation, test** | Plain-words explainer with a 3-drawer animation: tune on dev, check on validation, open test once. | — |
| 3.11 | **Sealed envelope** | Open the test split once. Peeking earlier costs Rigor. Real v3 numbers: J1 0.82 / 0.98, J2 0.93 / 0.97. | Rigor |
| 3.12 | **Good enough?** | J1 still misses 18%, mostly Tamil-English and Bengali-English. Ship it as is / **keep a person sampling those two languages** / tune forever. | Wagered |
| 3.13 | **Repeat flip** | Two runs on the same 600 items: 35 verdicts change. "One run isn't proof." | — |
| 3.14 | **End** | "What you can do now", a transfer check (pick the best judge prompt for a *different* product), Judge Builder rank. The case file gains the routing plan and both judge prompts. | — |

#### J1 judge line-up: the four candidates (abridged)

**Judge A: the score** *(illustrative: not in the data)*
> Rate the quality of this rewritten search query from 1 to 10.

Noisy and unusable: you can't say what score is a failure, and two runs disagree.

**Judge B: the vibe check** *(= the team's v1 · test TPR 0.27 / TNR 0.95)*
> Does the rewritten query keep the meaning of the original? Answer yes or no.

Too lenient: "white shirt for men" feels like the same meaning, even with "vellai" gone from the fields, so most losses slip through.

**Judge C: the word counter** *(= v2 · 0.57 / 0.82)*
> FAIL if any word from the query is missing or changed in the rewrite. Otherwise PASS.

Over-strict: it flags translations and reordering, and still misses words that are in the rewrite but not in the fields.

**Judge D: the definition** *(= v3 · 0.82 / 0.98)*
> You check one thing: does the rewrite keep every colour and gender word the shopper typed?
> Inputs: QUERY, REWRITE, FIELDS (JSON).
> PASS when each colour or gender word in QUERY appears, translated is fine, in BOTH the REWRITE and FIELDS.
> FAIL when a word disappears, turns into another colour or gender, or appears only in the rewrite.
> Not a failure: a shade simplified when the catalog has no such shade ("dark blue" → "blue"); a brand name that contains a colour word (Kaala Dhaga is a brand, not "black").
> Examples: "vellai shirt gents ku" → "shirt for men" = FAIL (white lost) · "golapi saree" → "pink saree" = PASS · "laal kurta" → rewrite "red kurta", fields {colour: none} = FAIL · "kurta men white" → "white kurta for men" = PASS (new order).
> Write one sentence of reasoning, then the verdict.
> Output: {"reason": "...", "verdict": "PASS" | "FAIL"}

---

## 7. Act 4 · Decide

**The question:** *"Launch day. Ship, canary or hold, and what do we fix first?"*

| # | Screen | What the learner does | Data | Graded? |
|---|---|---|---|---|
| 4.0 | **Recap + stakes** | Launch day. The leaders' table waits for answers. | — | — |
| 4.1 | **Triage board** | 5 failure cards (rate, cost per incident, weekly cost, CI bar). Rank them for fixing. | Impact | Vs weekly cost |
| 4.2 | **The twist** | The most frequent failure isn't the most expensive: mixed language read as Hindi costs ₹11 lakh a week. | Impact | — |
| 4.3 | **Coin-flips** | Product type changes (0.31) and brand translated (0.59). What do you do with a coin-flip? (Collect more traces.) | `top3` | Yes |
| 4.4 | **Slice parity** | Predict each language's pass rate with sliders, then reveal 97 / 84.5 / 72 / 68.5 / 68.5%. | Same intent | Closeness |
| 4.5 | **The metric that lied** | nDCG 0.82 vs 0.59 true; 24 of 200 return nothing. Which number goes in the review? | Judged results | Yes |
| 4.6 | **Fix budget** | 3 picks of 6: ✓ "mixed" language detector · ✓ per-language attribute tests · ✓ brand list · price-word list · retrain the category model · ✗ "Upgrade to a bigger model" (trap). | Impact | Vs best set |
| 4.7 | **Spot the regression** | After the fixes, Devanagari queries drop 84.5% → 81%. Find which number got worse and why. *Illustrative* (D3). | *Illustrative* | Yes |
| 4.8 | **Release gates** | Per line: Blocks launch / Canary watch / Monitor; per-language parity gate. | Rubric | Vs expert |
| 4.9 | **Launch review** | The CEO's three questions, answered from the case file. Call: Ship all / **Canary English only** / Canary all / Hold. | Decided: canary English only | Vs expert |
| 4.10 | **Memo** | Three lines, then a self-check against the expert memo. | — | Self |
| 4.11 | **Consequences replay** | A simulated week of trust, complaints and money. *Illustrative*, derived from the Impact rates. | *Illustrative* | — |
| 4.12 | **End + report** | "What you can do now", transfer check, Ship Captain rank, Eval Sense score, the printable **eval report**, "This week at work". | — | — |

---

## 8. Concept deck (unlocked as you play)

| Act | Cards |
|---|---|
| 1 | Trace · Pipeline step · First failure · Don't blame downstream · Record passes · Calibration |
| 2 | Open coding · Axial coding · Saturation · Failure mode · Rubric line · Binary criterion · Must / Must never / Should · Severity · Edge ruling · Criteria drift · Inter-reviewer agreement · Enriched set |
| 3 | Code check vs LLM judge vs person · Judge prompt anatomy · TPR (caught) · TNR (correctly passed) · Dev / validation / test · Answer leak · Repeat flip |
| 4 | Rate × cost · Confidence interval · Coin-flip · Slice parity · nDCG · Regression · Release gate · Canary |

Each card has a one-line plain definition and the example from this story where the learner met it.

---

## 9. Scoring, ranks and the case file

**Eval Sense (0–100, computed on the server):**
- **Accuracy 40:** every graded pick against the key.
- **Calibration 20:** how closely wagers match accuracy.
- **Judgement under cost 25:** misses weighted by severity and Impact cost.
- **Rigor 15:** envelope not peeked, stopped at saturation, notes cite evidence.

| Rank | Bar for this case |
|---|---|
| Trace Reader | ≥ 21 of the 26 graded traces right (the worked one isn't graded), including ≥ 7 of 9 in the wager round |
| Pattern Finder | ≥ 5 of 6 modes matched; ≥ 6 of 8 definition-doctor diagnoses right; ≥ 7 of 10 court rulings right |
| Judge Builder | Picked judge D in the line-up (or reached v3 in the builder) for both judges; ≥ 5 of 6 bugs spotted; test envelope opened once (D5) |
| Ship Captain | Ship call matches the expert call; the memo names T1 and the colour or gender loss as the top two by cost |

**The case file** (side panel on desktop, a drawer on phones) fills up across the acts: hunch → notes → taxonomy → rubric → routing plan → two judge prompts → ranked fixes → gates → ship call and memo. It also holds the launch clock, trust meter, points, ranks, calibration strip and concept deck.

---

## 10. How it gets built

**Content:**
- **Workbook extraction:** a one-off Python extraction writes `src/content/play/hinglish/data.json` (committed; no new runtime dependency).
- **Answer keys:** in server-only `*.key.ts` files.
- **Trace text:** about 90 traces in total (27 in Act 1, 20 notes and 10 queue traces in Act 2, plus examples in court and the judge labs). All are hand-built from the evidence column, script-checked against their labels and committed. No model spend (D7).
- **Only made-up brands and store names.**
- **Devanagari** needs a web font that renders it on phones (Noto Sans Devanagari).

**App:**
- **Routes:** `/play/hinglish-search` (Act 1), `/act-2`, `/act-3`, `/act-4`, `/report`.
- **Shared kit** (`src/components/play/kit/`): case-file shell, buttons and effects, wager, verdict card, trace viewer with sub-steps, scenes, `SortScene`, concept deck.
- **New components:**
  - Act 2: sticky wall, saturation chart, definition card and doctor, line builder, stress test, court card, reviewer card, dashboard autopsy.
  - Act 3: routing sorter, prompt card with tappable parts, confusion matrix with dials, prompt builder, league grid, envelope.
  - Act 4: triage board, parity sliders, fix budget, gate table, launch review, replay.
  - Report: report page.
- **Grading:** `/api/play/hinglish/[act]`; the client sends the pick and confidence, the server returns the verdict, points and reason.
- **Saving:**
  - Act 1 saves in the browser, and to the account when signed in.
  - Acts 2–4 require a free account and save to it (D1). Signed-out visitors go to sign up and come back to the act.
  - Progress saves after every round or part.

### Phases (each ends with QA → fix → QA again, then the next phase starts)

| Phase | Scope | Size |
|---|---|---|
| **P0** | Data extraction; Act 1 expanded to 27 traces in 3 rounds, with sub-steps, notes, breathers, concept cards and transfer check; shared kit; per-act grading route | L |
| **P1** | Act 2: query surgeon, wall, saturation, **rubric school**, court, reviewer room, queue, autopsy | XL |
| **P2** | Act 3: routing, **judge workshop**, validation | XL |
| **P3** | Act 4 and the report | L |
| **P4** | Eval Sense, ranks on the profile, Story mode progress, concept deck page, full run-through at 360 / 390 / 768 / 1366 px, reduced motion | M |

**QA in every phase:**
- screenshots of every screen at 4 widths;
- a script that checks every answer against the key;
- the typecheck passes;
- reload mid-act, then Continue;
- no real brands;
- Devanagari renders correctly;
- every illustrative number is tagged.

---

## 11. Risks

- **Length (about 80 minutes).** Saves after every round, and each round is 5–10 minutes. The Story mode page shows "Round 2 of 3" so returning is easy.
- **Repetition across 27 traces.** Three rounds with different mechanics (hints → streak → wager), a breather between rounds, and a deliberate mix of languages, product areas and break steps.
- **The judge workshop could feel technical.** Prompts are shown as cards with plain labels; the matrix uses "caught / missed / false alarm / correctly passed".
- **Illustrative vs real numbers.** A visible tag on everything illustrative (Judge A, the regression, the replay).

---

## 12. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Access | **Decided:** Act 1 open; Acts 2–4 need a free account and save to it |
| D2 | Expert ship call | **Decided:** canary in English only; hold the other languages until parity is within a few points |
| D3 | Regression step (no data) | **Decided:** keep, as a labelled illustrative scenario |
| D4 | Act order | **Decided:** all acts open, with recap and default artefacts |
| D5 | Judge Builder bar | Recommended: "picked or reached v3", not the generic 0.85 (J1's v3 is 0.82) |
| D6 | Graded writing (notes, own definition, memo) | Recommended: self-check against the expert version now; LLM grading later |
| D7 | Trace text | Recommended: hand-built from evidence and script-checked; no model spend |
| D8 | Consequences replay numbers | Recommended: keep, tagged illustrative |
| D9 | Link to Case labs | Recommended: standalone for now |
| D10 | **Judge A (the 1–10 score) is illustrative**; it isn't in the data | Recommended: keep, because it teaches the most common mistake; tagged illustrative |
