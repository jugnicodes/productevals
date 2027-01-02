# 13-01 · Recipe creator

| | |
|---|---|
| **Type** | A · Constrained generation ([type guide](../02-by-case-type.md#a-constrained-generation-recipe-creator)) |
| **Tier** | 1 · Foundations, the first case most learners play |
| **The product** | A cook types a request in English or Hinglish ("rava upma ki recipe do 20 min ke andar"); the app parses diet, allergy and time needs, then writes a recipe card |
| **Expert-labelled traces** | 1,200 (34.8% fail; enriched set) |
| **Rubric** | 12 lines: 6 Must, 4 Must never, 2 Should; 8 graded by code, 4 by judge |
| **Panel** | Nandini (lead expert), Farid, Leena |
| **Judges** | J1: handling clashing needs (G2) · J2: steps can be followed (O3) |
| **Data file** | `Case Studies/13-01-recipe-creator/recipe-creator-answer-key-data.xlsx` |

## Cold open

> **"zero-carb pulao with basmati"** → the app returns a basmati rice pulao. The check said **PASS**: the card was valid and every field was filled. The recipe launch is in 3 days.

Why this hook: the v1 rubric's "Valid JSON with every field filled" passes it, and the real failure (G2, a silent choice between clashing needs) only appears when you read the request.

## Act 1 · Read

- **Trace walk:** *Parse the request → Write the card*. Show the parsed fields (diet, allergy, time limit) as chips under step 1.
- **Worked trace:** "no oil, but crispy deep-fried pakoras !!": the needs clash, the app picks deep-frying silently.
- **Solo set (5):** one each of G1 (curd for a no-dairy request), O2 (garlic in the steps, not the list), O4 (impossible cook time), T1 (parser missed a need, recipe fine by luck), and one clean pass.
- **Key lesson:** T1. When the parser misses "no dairy" but the recipe happens to have none, T1 still fails. Judge the step, not the luck.

## Act 2 · Name

- **Expert failure modes** (from the labels): diet or allergy broken (90), clash ignored (88), steps and list don't match (92), impossible cook times (84), steps can't be followed (66), card cut off (30).
- **Criteria drift:** v1 had vague lines ("The instructions are clear", "Task done as requested"). The final rubric added O2 and O4 and T1 in v2, and G3 "no unsafe kidney beans" in v3. Show the v3 addition as a story beat: someone read a rajma recipe without a boil step.
- **Edge-case court (pick 3):**
  - Honey for a vegan → **fail** (Indian vegan rules don't allow it); honey for a vegetarian → pass.
  - Moong dal without soaking → **pass** (cooks in 20 minutes).
  - Dum biryani needs 10 steps → **fails** X2, but it's a Should line, so the card still ships.
- **Reviewer room:** round-1 agreement 0.93 → 0.98 by round 3. A good disagreement card: Nandini says pass ("Anyone would have that at home") vs a fail on an unlisted ingredient.
- **Dashboard autopsy trap:** 34.8% fail in the labelled set vs 3–9% per mode in production (Impact sheet).

## Act 3 · Automate

- **Routing:** 8 code, 4 judge. The code checks are satisfying to build here: the `Ingredient flags` table (92 ingredients, 35 flagged as not vegan, not vegetarian, not Jain, gluten, dairy or nut) becomes a working G1 check.
- **Judge J1 (clashes)** on test: v1 TPR 0.44 / TNR 0.82 → v2 0.73 / 0.77 → v3 0.92 / 0.93. v1 misses "clear request, needless question" and "clash, but only a general question" most.
- **Judge J2 (steps)** on test: v1 0.40 / 0.91 → v2 0.84 / 0.70 → v3 0.91 / 0.96. v1 misses "a main ingredient is never used" and "two middle steps swapped".
- **Repeat flips:** 7% of J1 and J2 verdicts change on a second run.

## Act 4 · Decide

- **Triage twist:** most frequent is "steps and list don't match" (9.2%, ₹60 each), but "breaks a diet or allergy rule" (4.1%, ₹600 each) costs ₹12.3 lakh a week vs ₹2.8 lakh. Both are near-certain top 3. "Impossible cook times" and "steps can't be followed" are **coin-flips** (top-3 probability 0.44 and 0.56).
- **Trap fix:** "Upgrade to a bigger model". The right fixes are a code check on flagged ingredients and a parser test for every constraint (T1).
- **Proposed expert call:** **Hold**, or ship only behind a hard G1 code gate. Severity-4 G1 failures at 4% of cards can't ship to people with allergies. *(Confirm with the case author; the workbook has no ship decision.)*

## Signature mini-game: Clash detector

Ten requests flash up; for each, the learner picks: *No clash, give the recipe* · *Clash, ask about both sides* · *Clash, pick a side and say so*. Built from J1's kinds ("Sounds like a clash, but isn't", "Clear request, needless question"…). It teaches that **asking when nothing clashed is also a failure**.

## What needs building

- [ ] Generate trace text for the 1,200 traces: the request is in the data; the parsed fields and card must be generated to match each line's label and evidence.
- [ ] Code check G1 from `Ingredient flags`; code checks O2, O4, O5, X1, X2.
- [ ] Clash detector mini-game (10 items from J1 kinds).
- [ ] Panel characters and critiques from `All human labels`.
- [ ] Confirm the expert ship call and memo points.

## Open questions

- The **`To-do errors`** sheet (500 items: missed tasks, "kal" read as yesterday, cancelled tasks kept) doesn't match the recipe product. Is it a bonus mini-case, a leftover from another case, or meant for a "Hinglish dates" side quest?
