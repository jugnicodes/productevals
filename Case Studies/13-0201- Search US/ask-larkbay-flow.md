# Ask Larkbay: case study flow

Live page: https://claude.ai/artifact/JgK67qNvS4rp9TZV9hffa5

- **Learner's role:** AI PM for search at Larkbay, an invented US marketplace.
- **Product:** Ask Larkbay. An LLM turns a natural language search into 17 fixed fields.
- **Time:** about 3 hours, in as many sittings as they like.
- **Shape:** 20 screens. A brief, then two rounds that each teach first and end in assignments, then a wrap-up.

Lines marked **Answer** are for instructors.

## Flow at a glance

| # | Screen | Part | What the learner does |
|---|---|---|---|
| 1 | Your job | The brief | Meets the role and the product |
| 2 | Why it's critical | The brief | Sees why leadership won't launch |
| 3 | How search works | The brief | Watches one misread spoil a results page |
| 4 | How evals work | The brief | Learns the seven steps |
| 5 | Your plan | The brief | Sees both rounds and makes a first guess |
| 6 | Read the outputs | Round one | Finds the first mistake in 8 searches |
| 7 | Name the mistakes | Round one | Groups mistakes by cause |
| 8 | Build a metric | Round one | Picks the right denominator |
| 9 | Example guidelines | Round one | Studies 9 metrics and rules on 4 hard cases |
| 10 | What you know so far | Round one | Reads a summary and writes their own |
| 11 | **Assignment 1: Guidelines** | Round one | Writes guidelines and metrics, gets a review |
| 12 | **Assignment 2: LLM judge** | Round one | Builds a judge, submits verdicts, gets a score |
| 13 | Can you trust the judge? | Round two | Compares three judges with the experts |
| 14 | Choose what to fix | Round two | Spends 10 engineering days |
| 15 | Set gates and decide | Round two | Looks behind the average, reads an example call |
| 16 | What you know now | Round two | Reads a summary and writes their own |
| 17 | **Assignment 3: The launch call** | Round two | Sets gates and decides on release candidate 2 |
| 18 | After launch | Round two | Handles three calls from the first month |
| 19 | Answers and data | Wrap up | Opens the answer key and all files |
| 20 | Research to read | Wrap up | Picks from 15 papers and articles |

---

# The brief

## 1. Your job

**Message:** You're the AI PM for search, and launch is waiting on you. Nobody can approve it without evals guidelines, because nobody can yet say how often the model gets a shopper wrong.

**On screen:** the search "coach purse outlet brown leather crossbody", with what the shopper wants (a Coach bag) beside what the model understood (a couch).

**What they'll hand in:** guidelines and metrics, an LLM judge, and a launch call with gates and a plan to turn it off.

## 2. Why it's critical

**Message:** The dashboard says 97.6%, and leadership still won't launch.

- The dashboard only counts outputs that can be read. Experts found **67%** right.
- At 2 million searches a week, that's about **693,000** misread searches.

**Why it's risky:** the mistake is silent, it sits first in the line, some mistakes hurt people, and search is already hard (Baymard benchmark).

| Who | What they ask | What would answer it |
|---|---|---|
| VP of Product | How often does it misunderstand people, and who? | A pass rate for each group |
| Head of Trust and Safety | Can it show someone what they told us to avoid? | A gate of zero ignored exclusions |
| CFO | What does one mistake cost us? | Failures ranked by weekly cost |
| Head of Search | How will we know if the next model is worse? | A test set that runs on every release |

**Question:** Which would worry you most: unreadable outputs, an allergy request that returns peanut snacks, or a thin gift search?
**Answer:** The allergy request. It looks like a normal answer and can hurt someone.

## 3. How search works

**Message:** Everything after step one trusts step one.

Understand → Find → Filter → Rank → Show

**Interactive:** the learner picks one of four searches and switches between the mistake and the correct reading. The fields and the results page change together.

1. Coach purse becomes a couch.
2. iPhone 15 Pro case becomes an iPhone.
3. Peanut allergy snacks become peanut snacks.
4. A signed jersey "under 2k" becomes a $2 limit.

It ends with the fields used most: product type, brand, model, compatible with, attributes, highest price, exclusions and search queries.

## 4. How evals work

**Message:** An eval is a question you can ask 500 times.

1. **Read** real inputs and outputs.
2. **Name** the mistakes by cause.
3. **Measure** each group with a clear pass and fail.
4. **Automate** with code first, then an LLM judge for meaning.
5. **Validate** the judge against human verdicts.
6. **Decide** with costs and gates.
7. **Watch** after launch.

**Terms:** golden dataset, LLM judge, release gate.

**Question:** Exact match with the golden answers gives 49.6%, but experts passed 67%. Why?
**Answer:** Good answers can be worded differently. "Rug" and "area rug" find the same products.

## 5. Your plan

Lists both rounds with a time for each step. The learner then guesses the most common mistake: brand mix-up, invented detail, limit lost or broken output. Screen 7 reveals the answer.

---

# Round one: define quality

## 6. Read the outputs

**Task:** "What broke first?" Eight searches, one at a time. The learner can take a hint, picks an answer, then sees the experts' reading and reason.

| Search | Answer |
|---|---|
| queen mattress firm for back pain, ships in a box, under $700, no memory foam because i sleep hot | "No" turned into "yes" |
| used toyota tacoma 4x4 under 80k miles | Number misread |
| desk lamp warm light dimmable for small apartment | Nothing broke |
| brake pads for 2014 honda accord ex front | Wrong product |
| hanes boxer briefs 6 pack large | Brand mix-up |
| carhartt beanie | Invented detail |
| robe de mariée taille 12 sans dentelle | Translation error |
| rtx 4070 super 12gb | Model number changed |

**Lesson:** count the first cause once, and study the passes too.

## 7. Name the mistakes

**Message:** Group mistakes by what you'd fix.

**Task:** same group or different groups?

| Pair | Answer |
|---|---|
| Coach purse became a couch, honeycrisp apples became an Apple accessory | Same |
| "Under $700" was dropped, "no memory foam" became memory foam | Different |
| 80k miles became $80,000, 20-30 mmHg became $20 to $30 | Same |
| iPhone case became an iPhone, Carhartt beanie was given the color black | Different |

**Reveal: 165 mistakes in 500 outputs**

| Mistake | Count |
|---|---|
| Limit lost | 24 |
| Brand mix-up | 22 |
| Number misread | 21 |
| "No" turned into "yes" | 16 |
| Invented detail | 15 |
| Wrong product | 14 |
| Model number changed | 14 |
| Big idea not broken down | 13 |
| Broken output | 12 |
| Translation error | 8 |
| Guess on gibberish | 6 |

**When to stop reading:** when a fresh batch of 50 gives no new names.

## 8. Build a metric

**Message:** The same 22 mistakes can look like 4% or 14%.

**Interactive:** choose what to divide 22 brand mix-ups by.

| Divide by | Rate | Verdict |
|---|---|---|
| All 500 queries | 4.4% | Too kind |
| The 165 failures | 13.3% | A share of mistakes, not a failure rate |
| The 158 queries with a brand, or a word that is also a brand | 13.9% | **Use this one** |

**Six parts of a metric:** applies to, fails when, doesn't count, checked by, target, severity.

**Questions**
- 8 translation errors, 32 queries not in English or mixed. What do you report? **Answer:** 25% of those queries fail.
- Which line would two reviewers score the same way? **Answer:** "Every price, size and exclusion in the query appears in the output with the same meaning."

## 9. Example guidelines

**Guideline for reviewers**
1. Read the query first and say what you'd want back.
2. Give a pass or a fail, with no scores.
3. Name the first cause and write one sentence of evidence.
4. Ignore wording.
5. A missing limit is always a fail.
6. If unsure, mark it for discussion.

**Nine metrics**

| Metric | Applies to | Checked by | Target | Severity | RC1 result |
|---|---|---|---|---|---|
| Output can be read | 500 | Code | 100% | High | 97.6% |
| Right product | 414 | LLM judge | 97% | High | 96.6% |
| Right brand | 158 | Brand list, then judge | 97% | High | 86.1% |
| Exact identifiers kept | 89 | Code | 98% | High | 84.3% |
| Limits kept | 411 | Code for numbers, judge for the rest | 97%, and none where "no" became "yes" | Critical | 85.2% |
| Nothing invented | 481 | LLM judge | 98% | High | 96.9% |
| Translation keeps the meaning | 32 | Speaker of the language, then judge | 95% | Medium | 75% |
| Big ideas broken down | 67 | LLM judge | 90% | Low | 80.6% |
| Noise handled safely | 19 | LLM judge | 95% | Low | 68.4% |

**Four hard cases**

| Case | Answer |
|---|---|
| "Around 100" read as $80 to $120 | Pass |
| "iPad Air" given the brand Apple | Pass |
| "Cheap tires" given a $100 limit | Fail, invented |
| "The one I saw yesterday" sent back as a request to clarify | Pass |

## 10. What you know so far

A summary of round one: read before you measure, mark the first cause, group by fix, choose the denominator with care, write down what doesn't count, use pass or fail, and use the cheapest checker. The learner then writes their own summary, which isn't scored.

## 11. Assignment 1: Guidelines

**Task:** write a guideline for reviewers and at least four metrics. Together they must cover limits and exclusions, invented details, product or brand, unreadable output, and one harder group.

**Each metric asks for:** name, applies to, fails when, doesn't count, checked by, target and severity.

**Score out of 100, reviewed by Claude**
- 60 points for the quality of each metric, on eight yes or no checks
- 20 points for coverage
- 20 points for the guideline

If Claude isn't available, the page runs a simple completeness check and says so. Learners can revise and submit again.

## 12. Assignment 2: LLM judge

1. **Learn:** a link to Module 5, Automated evaluators. It's a separate lesson, outside this flow.
2. **Download the data.**

| Set | Rows | Verdicts | Use |
|---|---|---|---|
| Practice | 118 | Included | Pick examples and study misses |
| Check | 118 | Hidden | Score as often as they like |
| Final | 252 | Hidden | Score once |

3. **Write the judge prompt** from a blank template: one job, fail if, do not fail for, examples, answer format.
4. **Submit:** run it on the page with Claude, or upload or paste a CSV with `query_id` and `verdict`.
5. **Get a score:** the average of mistakes caught and good answers passed. Passing everything scores 50. A usable judge reaches 85% on both. The page also shows the catch rate for each kind of mistake, and the first score on the final set is the one that counts.

---

# Round two: decide and launch

## 13. Can you trust the judge?

**Task:** read three judge prompts and predict which is too lenient and which is too strict.

| Judge | Mistakes caught | Good answers passed | Verdict |
|---|---|---|---|
| Version 1, "Is this output good?" | 38% | 96% | Too lenient |
| Version 2, every word must match | 99% | 66% | Too strict |
| Version 3, clear failures and exceptions | 90% | 98% | Usable, with a blind spot |

- **Blind spot:** version 3 misses 3 of 8 reversed exclusions, the costliest mistake.
- **Correction:** the judge's raw pass rate of 69.4% corrects to 67.4%. Experts say 67.9%.
- **Noise:** a second run changed 19 of 488 verdicts.

These judge results are simulated for teaching.

## 14. Choose what to fix

**Task:** spend 10 engineering days on fixes, with a live total of money saved.

| Mistake | Cost a week | Days |
|---|---|---|
| Model number changed | $73,614 | 2 |
| "No" turned into "yes" | $63,446 | 2 |
| Brand mix-up | $54,745 | 4 |
| Limit lost | $28,345 | 5 |
| Wrong product | $26,665 | 4 |
| Number misread | $25,425 | 3 |
| Invented detail | $16,453 | 3 |
| Translation error | $8,000 | 4 |
| Big idea not broken down | $4,800 | 3 |
| Broken output | $3,649 | 1 |
| Guess on gibberish | $379 | 1 |

**Answer:** broken output, brand mix-up, model number changed, "no" turned into "yes", and guess on gibberish. This saves about $195,833 a week. Fixing the most common first saves only $86,739.

Costs and days are teaching assumptions.

## 15. Set gates and decide

**Question:** which group does worst in release candidate 1?
**Answer:** Must fit something, at 45%.

| Group | RC1 |
|---|---|
| Product with details | 70% |
| Exact item | 61% |
| Broad ideas and gifts | 68% |
| Must fit something | 45% |
| Not in English, or mixed | 69% |
| Noise and gibberish | 68% |

**Three kinds of gate:** a never rule, a floor for each group, and no step back.

**Example call:** hold release candidate 1. It shows the shape of a good call: the decision, the evidence, the worst case, the next step, and what would change your mind.

## 16. What you know now

A summary of round two: test the judge like a product, look at it by kind of mistake, tune on one set and score on another, rank fixes by cost per day, split by group, set gates first, and treat "ship to some" as a real answer. The learner writes their own summary, which isn't scored.

## 17. Assignment 3: The launch call

**Setup:** two sprints later, release candidate 2 is 92.8% right. Two exclusions are still reversed (latex and peanuts), and three queries that used to pass now fail.

**Leadership's rules:** a 95% floor for each group, nothing the shopper ruled out, and a 5% canary first.

**Task:** set four gates, decide canary, ship or hold for each group, choose what happens to queries that rule something out, pick three stop signals, and write the message to leadership.

| Group | RC2 | Answer |
|---|---|---|
| Product with details | 95.6% | Canary at 5% |
| Exact item | 98.4% | Canary at 5% |
| Broad ideas and gifts | 90.8% | Hold, next in line |
| Must fit something | 72.4% | Hold |
| Not in English, or mixed | 78.1% | Hold |
| Noise and gibberish | 94.7% | Hold |

- **Queries that rule something out. Answer:** keep them on keyword search until none are reversed.
- **Gates. Answer:** readable output at or near 100%, and 95% to 99% for limits, brand and nothing invented.
- **Stop signals. Answer:** ignored exclusions, shoppers retyping searches, and unreadable outputs.

**Score out of 100:** 48 for groups, 17 for exclusions, 20 for gates and 15 for stop signals. The learner then sees what happens next as a result of their call. Claude gives feedback on the message, which isn't scored.

## 18. After launch

**Routine:** test every release, judge live samples daily, read 50 searches weekly, and refresh the test set monthly.

**Questions**
- The average rises 1 point but three old passes now fail. **Answer:** look at the three, then decide.
- Pass rate drops 6 points in early December with no model change. **Answer:** shoppers are asking for different things.
- Two hours of human review a week. **Answer:** mostly random, with some judge failures and retyped searches.
- Transfer check: "Table for 4, Friday at 7" is booked for 7 people. **Answer:** number misread.

---

# Wrap up

## 19. Answers and data

Behind a click: the golden dataset, the answer key, the best fix plan and the expert launch call. Below that: all other data files, how the data was made, and the reading rules used for the golden answers.

## 20. Research to read

- **How search reads a request:** Baymard, Amazon (two), Instacart, Taobao, QueryNER, and conversational search.
- **Judges and human labels:** Hamel Husain's guide, Who Validates the Validators, DoorDash, Walmart, eBay, and MT-Bench.
- **Reporting and trust:** How to Correctly Report LLM-as-a-Judge Evaluations, and Rating Roulette.
- **From the course:** Modules 3, 4, 5 and 9.
