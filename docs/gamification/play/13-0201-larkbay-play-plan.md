# Ask Larkbay (US search) · Story mode plan

**Source:** `Case Studies/13-0201- Search US/` (flow doc plus two workbooks). Data is built by `scripts/play/larkbay-data.py` into `src/content/play/larkbay/data.json` (public) and `key.json` (server-only answers).

**Learner:** AI PM for search at Larkbay, a US marketplace. Ask Larkbay turns a search into 17 fields. Experts found 67% right while the dashboard says 97.6%.

**Borrowed from the Hinglish story:** layout and case file, Deck questions, confetti and points, rolling numbers, sort animations, judge matrices, sealed test set, concept deck, ranks, Road.

## Acts

| Act | Name | Access | Screens | Covers flow screens | Rank |
|---|---|---|---|---|---|
| 1 | Read | Open | Your job · Why it's critical · How search works (toggle 4 misreads) · How evals work · Your plan + hunch · Worked example · Round 1 (8 searches, free hints) · Breather · Round 2 (8 searches from the data, hint costs 1) · Transfer check · End | 1–6 | Output Reader |
| 2 | Define | Free account | Same group or different? · 165 in 500 reveal · When to stop · Denominator forge · Six parts of a metric · Two questions · Reviewer guideline + nine metrics · Hard-case court · Write your own summary (optional) · **Assignment 1: guidelines** (Claude review /100, rule check if no Claude) · End | 7–11 | Metric Writer |
| 3 | Automate | Free account | Anatomy of a judge prompt · Three data sets (practice, check, final sealed) · **Assignment 2: write the judge** (template, run on practice and check with Claude, final once) · Can you trust the judge? (predict lenient / strict, matrices by kind, blind spot, correction, noise) · End | 12–13 | Judge Builder |
| 4 | Decide | Free account | Spend 10 engineering days · Worst group · Three kinds of gate · Example call · **Assignment 3: the launch call** (scored /100 + consequences) · After launch (4 calls) · Answers, data and research · End | 14–20 | Ship Captain |

## Rules
- Scoring: +1 per right answer. Hints in round 2 cost 1. No confidence wagers, and no required typing.
- Answers are graded on the server (`/api/play/larkbay/[act]`). Judge results and costs are teaching assumptions and are labelled.
- Progress: Act 1 in localStorage; Acts 2–4 saved to the account (`play_progress`, story `larkbay`).
