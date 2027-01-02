# Teaching evals to AI engineers: stages and game mechanics

Each stage lists the skill, the mistake beginners make, and game mechanics that teach it by doing.

## 1. Read traces (error analysis)
- **Skill:** read real inputs, outputs and intermediate steps, and mark the first step that broke.
- **Typical mistake:** jumping straight to a metric or a judge without looking at data.
- **Mechanics:**
  - "What broke first?" rounds with an expert answer after each pick.
  - Streaks, and hints that cost a point.
  - Write a note, then compare it with the expert's.
  - A hunch at the start that is checked at the end.

## 2. Name failure modes (taxonomy)
- **Skill:** group notes by cause, decide when to merge or split, and stop reading when nothing new turns up.
- **Typical mistake:** grouping by symptom or product, not by the cause you would fix.
- **Mechanics:**
  - Filing notes into piles, with instant reasons for wrong picks.
  - "Merge or split?" duels.
  - A saturation chart where you call the batch to stop at.
  - Revealing the real counts to compare with your piles.

## 3. Define metrics (the rubric)
- **Skill:** turn each failure mode into a metric. Each metric states:
  - what it applies to (the denominator)
  - what counts as a failure (the numerator)
  - what doesn't count
  - the unit, the slices, the target and the severity
- **Typical mistake:** vague lines ("attributes are kept") and the wrong denominator. 133 out of all 2,000 searches is a very different rate from 133 out of the searches the metric applies to.
- **Mechanics:**
  - A metric forge with a live rate gauge that moves as you change what the metric applies to.
  - A reviewer duel: two reviewers disagree, and you patch the definition until they agree at least 90% of the time.
  - Edge-case court, where you rule on hard cases.
  - Write your own definition, then check it against a list of qualities.

## 4. Automate checks (code vs LLM judge)
- **Skill:** send each metric to the cheapest checker that works (code, an LLM judge or a person), and write judge prompts. A judge prompt has:
  - one job
  - the inputs it reads
  - the definition
  - what not to count
  - examples
  - the output format
- **Typical mistake:** using an LLM judge for everything, 1–10 scores, and answer leaks.
- **Mechanics:**
  - A routing board with a live weekly cost bar.
  - A judge line-up: predict which prompt fails, and how.
  - Spot the bug in a prompt.
  - Build a prompt from blocks, where bad blocks hurt the score.
  - A judge league: predict lenient vs strict vs calibrated.

## 5. Validate the judge
- **Skill:**
  - Measure how many real failures the judge catches and how many good outputs it passes, against human labels.
  - Split the labels into dev, validation and test sets.
  - Open the test set once.
  - Account for run-to-run noise.
- **Typical mistake:** tuning on the test set, and trusting a single accuracy number.
- **Mechanics:**
  - Three drawers for dev, validation and test, with the test set in a sealed envelope. Peeking costs rigor points.
  - "Run it again" to show verdicts flipping between runs.
  - "Good enough?" decisions where no answer is perfect.

## 6. Decide and gate the launch
- **Skill:**
  - Rank fixes by cost, not frequency.
  - Check language and user slices.
  - Set release gates.
  - Make a ship, canary or hold call.
- **Typical mistake:** looking at averages that hide weak slices, and chasing the most common failure.
- **Mechanics:**
  - A triage board with a fix budget, including a trap fix.
  - Slice sliders: predict the per-language pass rates, then see the real ones.
  - "The metric that lied."
  - A launch review against the expert call, followed by a replay of the consequences.

## 7. Run it in production (next stages to add)
- **Skill:**
  - Turn evals into regression tests in CI.
  - Monitor drift.
  - Sample live traffic for human review.
  - Re-label as the product changes.
- **Mechanics:**
  - "Spot the regression" after a model swap.
  - A weekly on-call simulation with alerts.
  - A budget for human review hours.
  - Keep a rubric versioned as the product changes.

## Mechanics that work at every stage
| Mechanic | Why it teaches |
|---|---|
| Predict, then reveal | Makes the learner commit before seeing the answer, so the gap sticks |
| Instant expert reasoning on every pick | Feedback shows why, not just right or wrong |
| Real data, small doses | Real messy traces beat toy examples; 5–10 per round |
| Story stakes (CEO, launch clock) | Gives each skill a reason to exist |
| Trade-off budgets (cost, review hours) | Evals are about choices, not just correct answers |
| Traps and tempting wrong options | Teaches the mistakes engineers really make |
| Build-your-own then compare | Builds the authoring skill |
| Ranks and "what you can do now" | Turns progress into skills the learner can name |
| Transfer check on a new domain | Shows the skill generalises beyond one case |
| Avoid: confidence wagers, long typing gates, vague drag-and-drop | They slow the learner without teaching the skill |
