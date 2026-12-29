// Learn modules. Theory arrives when a failure makes it needed: each module names the station
// moment that unlocks it, but every module stays readable. Station pages link here by id.
export interface LearnSection { h: string; p?: string[]; bullets?: string[]; example?: { title: string; body: string } }
export interface QuizQ { q: string; options: string[]; answer: number; why: string }
export interface LearnModule {
  id: string;
  title: string;
  minutes: number;
  summary: string;
  skill: number; // index into SKILLS
  unlockAfter?: { caseId: string; station: number; moment: string };
  body: LearnSection[];
  quiz: QuizQ[];
}

export const LEARN: LearnModule[] = [
  {
    id: "why-pass-rates-lie", title: "Why pass rates lie", minutes: 6, skill: 1,
    summary: "A 94% pass rate on a format check can sit on top of a product that fails one user in three. Here's how that happens.",
    unlockAfter: { caseId: "listing", station: 4, moment: "when you doubt the team's 94%" },
    body: [
      { h: "The number measures the check, not the product", p: ["A dashboard's pass rate is the share of outputs that passed whatever check the team wrote. If that check is 'the output is valid JSON with a title and a price', a listing with the wrong color, an invented material and an unconfirmed $240 price passes.", "So the first question about any pass rate is: pass what? Read the check before you read the number."] },
      { h: "Four ways a healthy number hides failures", bullets: ["The check is shallow: it tests format, not correctness.", "The sample is easy: it was drawn from clean inputs, while users send dim photos and typos.", "The average hides a slice: 6% overall, 38% on items over $100.", "The judge is lenient: an LLM judge with 88% agreement that misses 40% of real failures."] },
      { h: "What to do instead", p: ["Read 20–60 real traces yourself before trusting any metric. Write down what went wrong. Then rebuild the metric around the failures you saw, weighted by what they cost, and report it by slice with a confidence interval."] },
      { example: { title: "Model eval vs product eval", body: "$ evals run --gate format   → PASS 94% (JSON valid)\n$ evals run --gate product  → BLOCK: 31% of listings have an unsupported spec; 3 of 9 listings over $100 published without seller confirmation" } , h: "Side by side" },
    ],
    quiz: [
      { q: "The team says the feature passes 94% of evals. What do you ask first?", options: ["Which model they used", "What exactly the check tests, and on which inputs", "Whether 94% beats last quarter", "How long the eval took"], answer: 1, why: "A pass rate is only as meaningful as its check and its sample." },
      { q: "Overall failure rate is 6%, but items over $100 fail 38% of the time. What does this tell you?", options: ["The overall number is fine, ship", "The average hides a high-cost slice that needs its own gate", "The sample is too small to say anything", "The $100 items are outliers to ignore"], answer: 1, why: "Report and gate by slice, especially where each failure is expensive." },
    ],
  },
  {
    id: "error-analysis", title: "Error analysis: open and axial coding", minutes: 8, skill: 1,
    summary: "The highest-leverage eval activity is reading traces and naming what went wrong — before you write any metric.",
    unlockAfter: { caseId: "listing", station: 5, moment: "after your first 10 labels" },
    body: [
      { h: "Open coding", p: ["Read each trace end to end. For each failure, write one short note in your own words describing the first thing that went wrong: 'graded Like New but photo shows a crease', 'price from the paperback, item is hardcover'. Don't pick from a list yet — lists make you see only what you expected."] },
      { h: "Axial coding", p: ["After 30–60 notes, group them. Notes that share a cause become one failure type with a crisp definition. Aim for 4–8 types; merge rare, low-cost ones into 'Other'."] },
      { h: "Classify the root cause before you fix", bullets: ["Data or catalog gap: the right answer wasn't available (missing edition data). Fix the data, not the prompt.", "Model behavior: the answer was available and the model got it wrong. Prompt, model or tools.", "Product or UX: the system did what it was built to do, and that was wrong (auto-publish). Change the design.", "Policy: rules unclear or missing."], p: ["The same symptom can have different causes. A wrong price might be a comps lookup on the wrong edition (data), or the model ignoring the comps (model)."] },
      { h: "Label the first failure", p: ["When several things are wrong, label the earliest step that failed. Later failures are often consequences."] },
    ],
    quiz: [
      { q: "Why write free-text notes before choosing failure categories?", options: ["It's faster", "Fixed lists make you see only failures you expected", "Judges need free text", "It avoids disagreement"], answer: 1, why: "Open coding surfaces failures nobody anticipated." },
      { q: "A listing has the wrong price because the comps lookup used the wrong edition. Root cause?", options: ["Model hallucination", "Data or tool input problem upstream of the price", "UX friction", "Policy"], answer: 1, why: "Fixing the prompt won't help if the lookup is fed the wrong edition." },
      { q: "A trace has three problems. Which do you label?", options: ["The most severe", "The earliest step that failed", "All three as one new type", "The last one"], answer: 1, why: "Later failures are often consequences of the first." },
    ],
  },
  {
    id: "rubrics", title: "Rubrics: evals as the living spec", minutes: 7, skill: 0,
    summary: "A rubric is the product spec for an AI feature: criteria, pass and fail examples, severity — written before you tune anything.",
    unlockAfter: { caseId: "listing", station: 2, moment: "when you write failure criteria" },
    body: [
      { h: "What goes in a criterion", bullets: ["One testable sentence ('The condition grade is supported by the photo').", "A pass example and a fail example from real traces.", "Severity: low, medium, high, blocking.", "Who checks it: code, judge or human."] },
      { h: "Good criteria are about the user, not the model", p: ["'Output is fluent' is a model property. 'A buyer would receive the item described' is a product property. Write the second kind; the first rarely matters to users."] },
      { h: "Keep it alive", p: ["Every new failure type found in production becomes a criterion. Every criterion that never fails in three months is a candidate to remove or move to a cheaper check. Version the rubric like code."] },
    ],
    quiz: [
      { q: "Which is the better criterion?", options: ["The listing is well written", "Every spec in the listing is visible in the photo or present in the catalog record", "The model is confident", "The output has fewer than 200 words"], answer: 1, why: "It's testable and tied to what the buyer receives." },
      { q: "What makes a rubric 'living'?", options: ["It's stored in a wiki", "New failure types become criteria; dead criteria are retired", "It's written by the model", "It never changes after launch"], answer: 1, why: "The rubric evolves with what you learn from traces." },
    ],
  },
  {
    id: "who-checks-what", title: "Code checks, judges or humans?", minutes: 6, skill: 0,
    summary: "Put each criterion with the cheapest checker that can catch it reliably. Most teams over-use judges.",
    unlockAfter: { caseId: "listing", station: 2, moment: "when you assign checkers" },
    body: [
      { h: "Code checks first", p: ["If you can write it in code, do: JSON schema, required fields, arithmetic (totals add up), regex for emails and phone numbers, 'every irreversible call is preceded by a confirmation turn'. Code checks are free, instant and exact."] },
      { h: "Judges for judgment", p: ["Use an LLM judge for criteria that need reading and judgment: faithfulness to a source, whether a condition grade is supported by a photo, tone. Calibrate it before trusting it."] },
      { h: "Humans for high stakes and ambiguity", p: ["Humans review what is expensive to get wrong (prices over a threshold, legal or medical advice) and what judges and humans disagree on. Their labels also feed the golden set."] },
      { h: "A rule of thumb", bullets: ["Deterministic and cheap to express → code.", "Needs judgment, low stakes per item → judge, calibrated.", "High stakes or irreversible → human gate, plus code or judge to route."] },
    ],
    quiz: [
      { q: "'The receipt total equals the sum of line items plus tax.' Best checker?", options: ["LLM judge", "Code check", "Human review", "Skip it"], answer: 1, why: "Arithmetic is deterministic: code is exact, judges are shaky at sums." },
      { q: "'Any listing over $100 must be confirmed by the seller before publishing.' Best design?", options: ["A judge that reads the listing", "A code gate that blocks publish until confirmation, with a human/seller step", "Trust the prompt", "Check it monthly"], answer: 1, why: "High-stakes, deterministic trigger: gate it in code and put a human in the loop." },
    ],
  },
  {
    id: "judge-calibration", title: "Calibrating an LLM judge", minutes: 9, skill: 2,
    summary: "An 88%-agreement judge can miss 40% of real failures. Calibrate on recall, look at every disagreement, and iterate the prompt.",
    unlockAfter: { caseId: "listing", station: 6, moment: "when your judge disagrees with you" },
    body: [
      { h: "Agreement is the wrong headline", p: ["If 80% of traces pass, a judge that passes everything agrees 80% of the time. Agreement is dominated by easy passes. For a release gate, the number that matters is recall on failures: of the traces humans failed, how many did the judge fail?"] },
      { h: "The calibration loop", bullets: ["Label 60+ traces yourself first (the judge never sees your labels).", "Run the judge; build the confusion matrix.", "Read every disagreement. Missed failures (false passes) first.", "Change the judge prompt to name the missed failure explicitly, with an example.", "Re-run on the same traces; watch recall and false alarms together.", "When it's stable, test on fresh traces it was never tuned on."] },
      { h: "Prompt patterns that help", bullets: ["Binary PASS/FAIL, not 1–10 scores.", "Ask for the evidence first, verdict last.", "Name the failure types and give one fail example each.", "One judge per criterion beats one judge for everything."] },
      { h: "Report it honestly", p: ["Give recall, precision and agreement with n and an interval: 'recall 76% (13/17, CI 53–90%)'. With 17 failures the interval is wide — say so, and label more failures before gating on it."] },
    ],
    quiz: [
      { q: "Judge agreement is 85%, recall on failures is 65%. Can it be a release gate?", options: ["Yes, 85% is high", "Not yet: it misses a third of real failures", "Only on weekends", "Yes if the model is Opus"], answer: 1, why: "A gate that lets a third of failures through isn't a gate." },
      { q: "Which disagreements do you read first?", options: ["Judge fail, human pass (false alarms)", "Judge pass, human fail (missed failures)", "Random ones", "None, just change the model"], answer: 1, why: "Missed failures are what reach users." },
      { q: "Best judge output format?", options: ["A 1–10 score", "Evidence first, then PASS or FAIL", "A paragraph of feedback", "A probability"], answer: 1, why: "Binary verdicts after evidence are easier to calibrate and act on." },
    ],
  },
  {
    id: "sample-size", title: "Sample size and confidence intervals", minutes: 6, skill: 1,
    summary: "11 failures in 60 is 18% — give or take 10 points. Know how wide your number is before you defend it.",
    unlockAfter: { caseId: "listing", station: 4, moment: "when you estimate the true failure rate" },
    body: [
      { h: "The quick formula", p: ["For a failure rate p from n traces, a 95% interval is about p ± 1.96 × √(p(1 − p) / n). At p = 0.18, n = 60: ± 0.097. So '18% (8–28%)'.", "For small n or rates near 0, use the Wilson interval — it never goes below 0."] },
      { h: "How many traces?", bullets: ["To tell 5% from 10% with reasonable confidence you need a few hundred traces.", "For a rare, high-cost slice, sample that slice on purpose rather than hoping enough show up.", "Zero failures in n traces means the rate is plausibly up to about 3/n ('rule of three')."] },
      { h: "Say it in the memo", p: ["Never write '18% failure'. Write '18% (95% CI 8–28%, n=60)'. It protects you from false precision and tells leadership how much more data would change the call."] },
    ],
    quiz: [
      { q: "0 failures in 50 traces. Plausible true rate could be as high as about…", options: ["0%", "2%", "6%", "50%"], answer: 2, why: "Rule of three: ~3/n = 6%." },
      { q: "Best way to measure a rare, expensive slice?", options: ["Hope it shows up in random samples", "Sample it on purpose", "Ignore it", "Use a bigger model"], answer: 1, why: "Stratify: deliberately sample the slice you need to measure." },
    ],
  },
  {
    id: "slices", title: "Slices: where averages hide failures", minutes: 5, skill: 4,
    summary: "Break every metric down by the input properties that change risk: photo quality, price band, language, user type.",
    unlockAfter: { caseId: "listing", station: 3, moment: "when you design targeted inputs" },
    body: [
      { h: "Pick slices by risk, not convenience", p: ["Good slices change either how often the product fails (dim photos, multilingual labels) or how much a failure costs (items over $100, refunds, medical questions). Both matter for prioritizing."] },
      { h: "Build a test matrix", p: ["Cross 2–3 dimensions (photo quality × product type × price band) and make sure every risky cell has inputs. Random sampling under-fills rare cells."] },
      { h: "Gate the worst slice", p: ["A release gate on the overall rate lets a broken slice through. Add a gate on the worst high-cost slice, or route that slice to human review."] },
    ],
    quiz: [
      { q: "Which is a useful slice for a listing tool?", options: ["Day of the week the eval ran", "Items over $100", "Alphabetical order of titles", "Model temperature"], answer: 1, why: "Price band changes the cost of each failure." },
      { q: "Why build a test matrix instead of a random sample?", options: ["It's cheaper", "Random samples under-fill rare, risky cells", "Judges prefer it", "It avoids labeling"], answer: 1, why: "You need enough inputs in each risky cell to measure it." },
    ],
  },
  {
    id: "regressions", title: "Fixes, regressions and comparing versions", minutes: 6, skill: 4,
    summary: "Every fix changes more than its target. Compare versions per input on the same set, and look for what got worse.",
    unlockAfter: { caseId: "listing", station: 8, moment: "when a fix makes something worse" },
    body: [
      { h: "Same inputs, per-input diff", p: ["Re-run the new version on exactly the same inputs and compare trace by trace. Totals can stay flat while 6 traces got fixed and 6 different ones broke."] },
      { h: "Where regressions hide", bullets: ["In slices the fix wasn't aimed at ('be more cautious about condition' → now under-grades new items).", "In cost and latency (adding a verification step doubles p95 latency).", "In other criteria (stricter refusal rules → over-refusal)."] },
      { h: "Decide with all of it", p: ["Keep a fix that regresses something only if the trade is worth it and the regression is gated or monitored. Write that down."] },
    ],
    quiz: [
      { q: "Overall pass rate is unchanged after a fix. What should you check?", options: ["Nothing, it's neutral", "Per-input diffs: which traces flipped each way", "Only the cost", "The model version"], answer: 1, why: "Equal totals can hide equal numbers of fixes and new breaks." },
      { q: "A fix removes most invented specs but adds 2 seconds of latency. You…", options: ["Always reject it", "Weigh the trade, and gate or monitor latency if you keep it", "Always ship it", "Hide the latency"], answer: 1, why: "Quality, latency and cost are traded together." },
    ],
  },
  {
    id: "gates-and-drift", title: "Release gates and drift alerts", minutes: 6, skill: 3,
    summary: "Gates decide what can ship; drift alerts tell you when the eval stopped describing reality.",
    unlockAfter: { caseId: "listing", station: 9, moment: "when you set release gates" },
    body: [
      { h: "Good gates", bullets: ["Zero known blocking failures.", "Failure rate under a threshold overall AND on the worst high-cost slice.", "Judge recall above a floor if a judge is the gate.", "Latency p95 and cost per request under budget."] },
      { h: "Thresholds come from cost, not taste", p: ["Set a threshold where the expected cost of failures (rate × cost × volume) is acceptable to the business. A 5% failure rate is fine for a recipe title and unacceptable for refunds."] },
      { h: "Drift", p: ["After launch, watch the input mix (share of dim photos, new languages, new product types) and production failure signals (returns, edits, complaints). When the mix moves, your offline eval no longer represents users: re-sample and re-label."] },
    ],
    quiz: [
      { q: "Where should a threshold come from?", options: ["Industry average", "Expected cost of failures at your volume", "The model card", "Last quarter's number"], answer: 1, why: "Rate × cost × volume tells you what's acceptable." },
      { q: "The share of non-English inputs jumps from 5% to 30%. What do you do?", options: ["Nothing, the gate passed", "Treat it as drift: re-sample, re-label, re-check the gate", "Switch models immediately", "Delete those inputs"], answer: 1, why: "Your offline eval no longer represents production." },
    ],
  },
  {
    id: "hitl", title: "Human-in-the-loop design", minutes: 8, skill: 3,
    summary: "Decide which actions need a human before they go live, what that human sees, and how their decisions make the system better.",
    unlockAfter: { caseId: "listing", station: 9, moment: "in the human-in-the-loop lab" },
    body: [
      { h: "Gate by risk and confidence", p: ["Route to a human when the action is irreversible or expensive (a price over $100, a refund, a cancellation) or when the system is unsure (low confidence, conflicting signals). Everything else flows automatically."] },
      { h: "Design the escalation screen", bullets: ["Show the input, the AI's proposal and the evidence side by side.", "Highlight what's uncertain ('edition could not be verified').", "One-click approve, edit or reject; never a blank form.", "Show the cost of waiting, so reviewers prioritize."] },
      { h: "Reviewer guidelines", p: ["Write short rules with examples, the same way you wrote the rubric. Measure reviewer agreement; if two reviewers disagree often, the guideline is unclear."] },
      { h: "The golden-set flywheel", p: ["Every human decision is a labeled example. Sample them into the golden set, re-calibrate the judge on them, and retire gates whose failure rate has fallen and stayed low."] },
      { h: "Weigh friction", p: ["Every gate adds latency and reviewer cost. Gate the slice where failures are expensive, not everything."] },
    ],
    quiz: [
      { q: "Which action most needs a human gate?", options: ["Suggesting a listing title", "Auto-publishing a $240 listing", "Tagging a color", "Drafting a reply"], answer: 1, why: "Irreversible and expensive." },
      { q: "What turns reviewer work into product improvement?", options: ["Nothing; it's a cost", "Feeding reviewed cases into the golden set and recalibrating", "Hiring more reviewers", "Removing the gate"], answer: 1, why: "The golden-set flywheel." },
    ],
  },
  {
    id: "launch-memos", title: "Ship, canary or hold: writing the memo", minutes: 6, skill: 4,
    summary: "A launch call leadership can defend: the number with its interval, the worst slice, what's gated, and what would change your mind.",
    unlockAfter: { caseId: "listing", station: 10, moment: "when you make the ship call" },
    body: [
      { h: "The three calls", bullets: ["Ship: all gates pass, including the worst high-cost slice; monitoring in place.", "Canary: overall acceptable, a known risk is gated or limited; ship to a slice of traffic with rollback criteria.", "Hold: a blocking failure remains, or the evidence is too thin to know."] },
      { h: "The memo skeleton", bullets: ["The call, in the first line.", "Product-eval failure rate with CI vs the dashboard number.", "Worst slice and how it's handled.", "Fixes made and the regression you accepted or gated.", "Gates and drift alerts.", "What would change the call."] },
      { h: "Rank by rate × cost", p: ["Prioritize what to fix next by frequency times cost per failure, not by how interesting it is. A rare, catastrophic failure can outrank a common cosmetic one."] },
    ],
    quiz: [
      { q: "Overall failure is low, but the >$100 slice still fails 1 in 8 and the fix is gated behind seller confirmation. Most defensible call?", options: ["Ship to everyone", "Canary with the confirmation gate and rollback criteria", "Hold forever", "Ship and fix later"], answer: 1, why: "Known risk, mitigated and monitored: canary." },
      { q: "What goes in the first line of a launch memo?", options: ["The method", "The call", "The team", "The model version"], answer: 1, why: "Lead with the decision." },
    ],
  },
  {
    id: "agent-evals", title: "Evaluating agents and tool use", minutes: 8, skill: 3,
    summary: "For agents, evaluate the trajectory, not just the final message: right tools, right arguments, confirmation before anything irreversible.",
    unlockAfter: { caseId: "retail", station: 5, moment: "when you label your first agent trajectory" },
    body: [
      { h: "What to check at each step", bullets: ["Was the tool call needed?", "Did its arguments come from the user or a previous tool result, not invention?", "Was it allowed by policy at that point?", "Was the user asked to confirm before an irreversible action?"] },
      { h: "Outcome and process", p: ["Check the end state (was the right order refunded, the right amount?) with code against the database, and check the process (policy, confirmation, tone) with a judge or human. Both can fail independently."] },
      { h: "Multi-turn drift", p: ["Agents follow policy early and drift later, especially under user pressure. Include long, pushy conversations in the test set and slice results by turn count."] },
    ],
    quiz: [
      { q: "The final database state is correct but the agent refunded without asking. Pass or fail?", options: ["Pass: outcome is right", "Fail: missing confirmation before an irreversible action", "Depends on the model", "Pass if the user was polite"], answer: 1, why: "Process failures matter even when the outcome is right." },
      { q: "Best way to verify an agent's refund amount?", options: ["Ask a judge", "Code check against the order data", "Trust the final message", "Ask the user"], answer: 1, why: "Deterministic: check it in code." },
    ],
  },
];

export const learnById = (id: string) => LEARN.find((m) => m.id === id);
