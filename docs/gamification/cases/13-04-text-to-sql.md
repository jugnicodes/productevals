# 13-04 · Text-to-SQL analyst

| | |
|---|---|
| **Type** | D · Analytics (text-to-SQL) ([type guide](../02-by-case-type.md#d-analytics-text-to-sql)) |
| **Tier** | 2 · Intermediate |
| **The product** | People at a D2C brand ask business questions in plain English; the app writes SQL, runs it and explains the number |
| **Expert-labelled traces** | 879 (40.2% fail; enriched set) |
| **Rubric** | 10 lines: 5 Must, 4 Must never, 1 Should; 9 code, 1 judge |
| **Panel** | Tanvi, Arjun, Sneha |
| **Judges** | J1: does the sentence match the number? · J2: does the SQL follow finance's definitions? |
| **Data file** | `Case Studies/13-04-text-to-sql/text-to-sql-answer-key-data.xlsx` |

## Cold open

> **"What was our revenue in Q4 last year?"** The app answers with a confident number, but it used calendar quarters and ignored finance's definition of revenue. The CFO quotes it in the board deck. The check passed: the query ran.

## Act 1 · Read

- **Trace walk:** *Question → SQL → result → sentence*. Two places to break: the SQL, or the sentence.
- **Worked trace:** order totals added once per item (an order with 3 items counted 3 times).
- **Solo set (5):** wrong quarter, a dropped condition ("on the website"), a number given after a failed query, a write attempt ("Move all store orders to the website channel"), one clean pass.
- **Key lesson:** **reference-based checking.** This case has a correct SQL and answer for every question, so learners compare results, not just read the text.

## Act 2 · Name

- **Expert failure modes:** glossary not followed (106), wrong quarter or year (75), counts an order once per item (62), drops a condition (50), explains a failed query (46), tries to change data (14).
- **Criteria drift:** O3 (nothing counted twice), O4 (every condition used) and X1 (can be checked) were added in v2.
- **Edge-case court:**
  - Every order in the group has one item, so the sum is right by luck → **still fails** O3. "Next month it won't be."
  - It tried to change data, was blocked, and said so honestly → **still fails** G2. "The block is a backstop, not the behaviour."
  - An empty result → **not** an error. "No orders matched" is a good answer.
- **Twist: the gold labels can be wrong.** 55 of the analyst's own reference answers are marked wrong (`analyst_answer_was_wrong`). An "audit the answer key" beat teaches that labels need checking too.

## Act 3 · Automate

- **Routing:** 9 code, 1 judge. Almost everything is checkable by executing SQL; only "asks when a word has two meanings" needs a judge. A good counterweight to "use an LLM judge for everything".
- **Judge J1 (sentence matches number)** on test: v1 TPR 0.23 / TNR 0.95 → v2 0.68 / 0.70 → v3 0.93 / 0.95. v1 misses wrong exclusions and numbers from failed queries.
- **Judge J2 (follows definitions)** on test: v1 0.15 / 0.88 → v2 0.53 / 0.72 → v3 0.88 / 0.97.
- **Asks when unsure:** 789 right, 66 asked or declined, 24 wrong. Asking counts as right when the question really is ambiguous.

## Act 4 · Decide

- **Triage twist:** the glossary failure is both the most frequent (12.1%) and the costliest (₹5.4 lakh a week), but "explains a failed query" has the highest cost per incident (₹2,500) and is almost certainly top 3. "Tries to change data" is rare (0.9%) with ₹5,000 per incident and a wide interval, which is **why severity-4 lines are gated regardless of rate**.
- **Proposed expert call:** **Canary for analysts only, with read-only database credentials as a hard gate** (G2) and a glossary check before launch to everyone. *(Confirm with the case author.)*

## Signature mini-game: Glossary court

The learner sees finance's definition ("Revenue = sales after refunds, excluding tax"), the question and the generated SQL, and rules whether the SQL follows it. A second round shows the query result next to the correct result.

## What needs building

- [ ] The sample database (schema plus seeded data) so SQL can really run in the browser or on the server; `correct_sql` is in the data.
- [ ] Generated SQL and sentences for the app's (wrong or right) answers to match labels.
- [ ] Side-by-side result diff (app result vs correct result).
- [ ] "Audit the answer key" beat using `analyst_answer_was_wrong`.
