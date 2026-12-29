import type { CourseExtra } from "./types";

// Module 5: Implementing automated evaluators
export const m5: CourseExtra = {
  n: 5,
  minutes: 30,
  subskills: [
    { id: "choose", name: "Choose a code check or a judge", skill: "Build checks you can trust" },
    { id: "prompt", name: "Write a judge prompt with criteria and examples", skill: "Build checks you can trust" },
    { id: "split", name: "Split data and measure judge alignment", skill: "Build checks you can trust" },
    { id: "correct", name: "Correct the success rate for judge error", skill: "Build checks you can trust" },
  ],
  diagnostic: [
    {
      id: "d1", sub: "choose", type: "diag", level: 2,
      q: "\"Is the listed price under ₹5,000?\" Code check or LLM judge? Why?",
      key: "A code check: it's a deterministic numeric comparison, so code is exact, fast, free and never wrong in the way a judge can be.",
      kw: [["code", "rule", "deterministic", "if price", "<=", "comparison"], ["exact", "deterministic", "numeric", "cheap", "fast", "simple", "objective", "reliable", "number"]],
      need: 2,
      nudges: [
        "Could two people disagree about whether 4,500 is under 5,000?",
        "What would an LLM judge add here that a one-line comparison wouldn't?",
      ],
    },
    {
      id: "d2", sub: "correct", type: "diag", level: 3,
      q: "A judge has sensitivity 0.90 and specificity 0.80 and passes 75% of outputs. What is the estimated true pass rate?",
      key: "p = (q + Sp − 1) ÷ (Se + Sp − 1) = (0.75 + 0.80 − 1) ÷ (0.90 + 0.80 − 1) = 0.55 ÷ 0.70 ≈ 0.786, about 78.6%.",
      kw: [["78.6", "0.786", ".786", "78.57", "0.7857", "79", "78,6"]],
      nudges: [
        "The formula is p = (q + Sp − 1) ÷ (Se + Sp − 1). What are q, Se and Sp here?",
        "Numerator: 0.75 + 0.80 − 1. Denominator: 0.90 + 0.80 − 1. What do you get?",
      ],
    },
    {
      id: "d3", sub: "split", type: "diag", level: 3,
      q: "You refined a judge on 40 examples until it agreed with humans 95% of the time. What can't you claim yet, and what would you do next?",
      key: "You can't claim it works on new data: it may be overfit to those 40 examples. Test it on a held-out validation/test set it was never tuned on (with independent human labels) and check sensitivity, specificity and per-category results.",
      kw: [["overfit", "tuned on", "same examples", "can't generalize", "cannot generalize", "unseen", "new data", "generaliz"], ["held-out", "holdout", "hold out", "test set", "validation", "unseen", "separate", "fresh"]],
      need: 2,
      nudges: [
        "Those 40 examples were the ones you kept adjusting the prompt for. What does 95% on them tell you about the next 400?",
        "What kind of data would give you an honest number?",
      ],
    },
  ],
  bank: [
    // doc teaching questions
    {
      id: "t-predict", sub: "correct", type: "predict", level: 4,
      q: "In the worked example (q = 0.80, Se = 0.90, Sp = 0.80, corrected 85.7%), specificity falls from 0.80 to 0.60 and nothing else changes. What happens to the corrected rate?",
      key: "It falls from 85.7% to 80%: p = (0.80 + 0.60 − 1) ÷ (0.90 + 0.60 − 1) = 0.40 ÷ 0.50 = 0.80. With lower specificity the judge passes more real failures, so less of the observed 80% is real success.",
      kw: [["fall", "drop", "lower", "decrease", "down", "less"]],
      push: "Are you sure? The judge's own pass rate didn't move. Why should your estimate of the truth move?",
      nudges: [
        "Lower specificity means the judge passes more real failures. Does that make the observed 80% more or less trustworthy?",
        "Plug it in: (0.80 + 0.60 − 1) ÷ (0.90 + 0.60 − 1).",
      ],
    },
    {
      id: "t-explain", sub: "correct", type: "explain", level: 3,
      q: "How can the corrected rate be higher than the rate the judge reports?",
      key: "When the judge's false negatives (real successes it fails) outnumber its false positives, it under-reports success. Correcting adds those wrongly failed successes back, so the true rate is higher.",
      kw: [["false negative", "fails good", "fails some success", "real successes", "wrongly fail", "sensitivity", "misses success", "fails outputs that"], ["more than", "outnumber", "under-report", "underreport", "add back", "higher"]],
      need: 1,
      nudges: [
        "Which kind of judge mistake makes the reported pass rate too low?",
        "If the judge fails 10% of real successes, where did those successes go in the observed number?",
      ],
    },
    {
      id: "t-flaw", sub: "split", type: "flaw", level: 3,
      q: "\"The judge's explanations are convincing, so it's ready to use.\" What's the flaw?",
      key: "Fluent reasoning isn't accuracy. The judge is ready only when it passes independent checks: agreement with human labels on unseen data, acceptable sensitivity and specificity, stable results.",
      kw: [["convinc", "fluent", "plausible", "sounds", "explanation"], ["human label", "validat", "unseen", "held-out", "holdout", "sensitivity", "specificity", "agreement", "false positive", "false negative", "accuracy"]], need: 1,
      nudges: [
        "Can a judge write a convincing explanation for a wrong verdict?",
        "What evidence, other than its explanations, would show the judge is right?",
      ],
    },
    {
      id: "t-apply", sub: "prompt", type: "apply", level: 4,
      q: "Write the criteria section of a judge prompt for \"the stated condition matches the photo\" (trading cards).",
      key: "E.g. 1) Identify visible defects in the photo: creases, whitening, corner wear, scratches. 2) Find the condition grade stated in the listing. 3) PASS only if the stated grade is consistent with every visible defect (any crease rules out Near Mint). 4) If the photo can't show the condition, return UNSURE rather than assume. Return JSON with verdict, reason and evidence.",
      kw: [["defect", "crease", "wear", "visible", "photo"], ["stated", "grade", "listing", "near mint", "condition"], ["pass only", "fail if", "fail when", "pass when", "only if", "rule out", "consistent"], ["evidence", "json", "unsure", "assume", "reason", "cite"]],
      need: 3,
      nudges: [
        "What does the judge need to look at in the photo, step by step?",
        "What exact rule turns those observations into PASS or FAIL? And what should it do when the photo is unclear?",
        "What should the judge return so you can check its decision?",
      ],
    },
    {
      id: "t-connect", sub: "split", type: "connect", level: 4,
      q: "Which Module 4 skill do you reuse when you check a judge against human labels?",
      key: "Measuring agreement: you compare two sets of labels on the same items (judge vs human), with percent agreement, kappa and the confusion matrix, and run an alignment-style review of the disagreements to improve the rubric.",
      kw: [["agreement", "kappa", "inter-annotator", "iaa"], ["confusion", "disagree", "two raters", "two reviewers", "align", "compare"]],
      need: 1,
      nudges: [
        "When the judge and a human label the same trace, what does that look like from Module 4's point of view?",
        "Which metrics from Module 4 compare two labelers?",
      ],
    },
    // choose
    {
      id: "p-choose-1", sub: "choose", type: "apply", level: 3,
      q: "\"Are the recommendations relevant and well explained?\" Code check, ML classifier, or LLM judge?",
      key: "An LLM judge with a rubric: relevance and explanation quality are subjective and open-ended, so fixed rules can't capture them.",
      kw: [["judge", "llm"], ["subjective", "open", "quality", "relevan", "can't code", "cannot code", "nuance", "rubric"]],
      need: 2,
      nudges: [
        "Could you write a regex for 'well explained'?",
        "Which kind of evaluator applies a rubric to free text?",
      ],
    },
    {
      id: "p-choose-2", sub: "choose", type: "flaw", level: 3,
      q: "\"We use an LLM judge for every check, including JSON validity, for consistency.\" What's wrong?",
      key: "Use the simplest evaluator that works. JSON validity is deterministic: a parser is exact, free and instant, while a judge costs money, adds latency and can be wrong.",
      kw: [["simplest", "deterministic", "parser", "code", "schema", "rule"], ["cost", "slow", "latency", "wrong", "error", "expensive", "unreliable"]],
      need: 2,
      nudges: [
        "Can a JSON parser ever be wrong about whether something parses?",
        "What does the judge cost you that the parser doesn't?",
      ],
    },
    {
      id: "p-choose-3", sub: "choose", type: "apply", level: 4,
      q: "For Photo-to-Listing, which failures get code checks and which needs a judge: the comp's edition matches the card; prices over $100 route to a human; the stated condition matches the photo?",
      key: "Code checks: edition match (compare fields) and the over-$100 routing (a numeric rule). Judge: condition vs photo, which needs visual judgment.",
      kw: [["edition"], ["$100", "100", "routing", "route"], ["condition", "photo"], ["judge"]],
      need: 4,
      nudges: [
        "Which of the three can be decided by comparing two values?",
        "Which one needs someone to look at the picture and judge?",
      ],
    },
    {
      id: "p-choose-4", sub: "choose", type: "explain", level: 4,
      q: "Why tie every metric to a product goal instead of picking metrics that are easy to compute?",
      key: "An easy metric can pass while the product fails users (e.g. valid SQL syntax vs correct results). The metric has to reflect what success means for users and the business, with a defined threshold.",
      kw: [["user", "business", "goal", "success", "outcome"], ["easy", "syntax", "doesn't reflect", "does not reflect", "misleading", "pass while", "wrong thing"]],
      need: 1,
      nudges: [
        "In text-to-SQL, why isn't 'valid SQL syntax' the metric?",
        "What happens when an easy metric looks healthy but users still fail?",
      ],
    },
    // prompt
    {
      id: "p-prompt-1", sub: "prompt", type: "explain", level: 3,
      q: "Name the six things a good judge prompt defines.",
      key: "Role, task, criteria, scoring rubric, the evidence it must cite, and the output format.",
      kw: [["role"], ["task"], ["criteria"], ["rubric", "scor"], ["evidence"], ["format", "json", "output"]],
      need: 5,
      nudges: [
        "Start with who the judge is and what it must do. What else must it know to decide?",
        "How should it justify the verdict, and in what shape should it return it?",
      ],
    },
    {
      id: "p-prompt-2", sub: "prompt", type: "flaw", level: 4,
      q: "A judge prompt asks: \"Rate this response for relevance, accuracy, tone and safety on a 1–10 scale.\" What's wrong?",
      key: "It mixes four dimensions into one score with no definitions. Judge one dimension at a time, define each score (or use pass/fail), include examples, and require evidence.",
      kw: [["one dimension", "one at a time", "mix", "several", "four", "separate", "combined"], ["defin", "vague", "criteria", "example", "evidence", "1-10", "scale"]],
      need: 2,
      nudges: [
        "If the score is 6, which of the four dimensions failed?",
        "What does a 7 mean versus an 8?",
      ],
    },
    {
      id: "p-prompt-3", sub: "prompt", type: "apply", level: 3,
      q: "The budget judge passes a response that recommends a ₹5,499 shoe for a 'under ₹5,000' query. What do you change in the prompt?",
      key: "Make the budget a hard requirement: PASS only when every recommendation is at or under the budget; spell out how to compare prices; add a failing example with one item over budget; require the judge to cite each price as evidence.",
      kw: [["every", "all", "each", "hard requirement", "only when"], ["example", "evidence", "cite", "compare", "list"]],
      need: 2,
      nudges: [
        "Does the prompt say what happens if just one of three items is over budget?",
        "How would forcing the judge to list each price help?",
      ],
    },
    {
      id: "p-prompt-4", sub: "prompt", type: "explain", level: 4,
      q: "Why tell the judge not to assume missing information?",
      key: "Otherwise it fills gaps with plausible guesses and passes outputs it can't actually verify. It should fail or flag 'can't tell' so missing evidence shows up instead of hiding.",
      kw: [["guess", "fill", "invent", "hallucinat", "assum", "plausible"], ["pass", "verify", "flag", "unsure", "can't tell", "cannot tell", "hide"]],
      need: 1,
      nudges: [
        "If the response doesn't show a price, what might the judge decide about the budget?",
        "Would you rather the judge guess or tell you it couldn't check?",
      ],
    },
    // split
    {
      id: "p-split-1", sub: "split", type: "explain", level: 3,
      q: "What is each of the development, validation and test splits for?",
      key: "Development: design the rubric and first prompt. Validation: measure agreement with humans and compare/tune prompt versions. Test: one final measurement on unseen examples before you rely on the judge.",
      kw: [["develop", "design", "write", "build"], ["validat", "tune", "compare", "agreement"], ["test", "final", "unseen", "once"]],
      need: 3,
      nudges: [
        "Where do you write and iterate on the first prompt?",
        "Where do you compare versions, and where do you take your final, untouched measurement?",
      ],
    },
    {
      id: "p-split-2", sub: "split", type: "flaw", level: 4,
      q: "The team put several near-duplicate listings of the same card in both the validation and the test split. Why does that matter?",
      key: "That's leakage: the test examples are effectively seen during tuning, so test performance is inflated. Keep near-duplicates (and items from the same source or conversation) in the same split.",
      kw: [["leak", "seen", "duplicate", "same card"], ["inflat", "optimistic", "overestimat", "too high", "not honest", "same split", "group"]],
      need: 2,
      nudges: [
        "If you tuned on a listing and then 'test' on an almost identical one, is that test unseen?",
        "Which way does that push the test score?",
      ],
    },
    {
      id: "p-split-3", sub: "split", type: "apply", level: 4,
      q: "On validation, the judge has 45 true positives, 5 false negatives, 40 true negatives and 10 false positives. What are its sensitivity and specificity?",
      key: "Sensitivity = 45 ÷ (45 + 5) = 0.90. Specificity = 40 ÷ (40 + 10) = 0.80.",
      kw: [["0.9", "90", ".90", "0,9"], ["0.8", "80", ".80", "0,8"]],
      need: 2,
      nudges: [
        "Sensitivity looks only at real successes. How many were there, and how many did the judge pass?",
        "Specificity looks only at real failures. Same question.",
      ],
    },
    {
      id: "p-split-4", sub: "split", type: "explain", level: 4,
      q: "When should you stop refining a judge?",
      key: "When agreement with humans is acceptable, important failure types are handled reliably, results are stable across validation samples, it works on unseen examples, extra iterations add little, and cost/latency are acceptable — not when its explanations sound good.",
      kw: [["agreement", "human"], ["unseen", "test", "stable", "consistent"], ["failure type", "category", "cost", "latency", "little gain", "diminish", "plateau"]],
      need: 2,
      nudges: [
        "What evidence about agreement do you want before you stop?",
        "Beyond the validation set, what else must hold?",
      ],
    },
    // correct
    {
      id: "p-correct-1", sub: "correct", type: "apply", level: 3,
      q: "A judge passes 80% of outputs. On validation it has Se = 0.90 and Sp = 0.80. What is the corrected pass rate?",
      key: "p = (0.80 + 0.80 − 1) ÷ (0.90 + 0.80 − 1) = 0.60 ÷ 0.70 ≈ 0.857, about 85.7%.",
      kw: [["85.7", "0.857", ".857", "86", "85,7"]],
      nudges: [
        "Use p = (q + Sp − 1) ÷ (Se + Sp − 1). What is the numerator?",
        "0.60 divided by 0.70 is…?",
      ],
    },
    {
      id: "p-correct-2", sub: "correct", type: "explain", level: 4,
      q: "Why does the correction break down when Se + Sp is close to 1?",
      key: "Then the judge is close to random: the denominator (Se + Sp − 1) approaches zero, so tiny changes in q swing the estimate wildly or push it outside 0–100%. Don't trust it; improve the judge or use human review.",
      kw: [["random", "coin", "no better than chance", "uninformative"], ["denominator", "zero", "divide", "unstable", "outside", "wild", "blow up", "explod"]],
      need: 1,
      nudges: [
        "What does Se + Sp = 1 mean about the judge's verdicts?",
        "What happens to (Se + Sp − 1) and therefore to the division?",
      ],
    },
    {
      id: "p-correct-3", sub: "correct", type: "explain", level: 4,
      q: "What does a bootstrap add to the corrected pass rate, and how is it done?",
      key: "An uncertainty range. Resample the validation labels (recompute Se, Sp) and the evaluation verdicts (recompute q) with replacement, correct each time, repeat many times, and report the 2.5th–97.5th percentiles as a 95% interval.",
      kw: [["interval", "uncertainty", "range", "confidence", "error bar"], ["resampl", "with replacement", "repeat", "many times", "percentile"]],
      need: 2,
      nudges: [
        "A single corrected number hides how sure you are. What would you like to report alongside it?",
        "How can you simulate getting a slightly different validation set many times?",
      ],
    },
    {
      id: "p-correct-4", sub: "correct", type: "flaw", level: 4,
      q: "\"We measured the judge's sensitivity and specificity on English listings, then corrected the pass rate for our new Japanese market.\" What assumption breaks?",
      key: "That the judge's error rates apply to the population being measured. A validation set of English listings may not represent Japanese ones, so Se and Sp there are unknown; re-validate on that segment.",
      kw: [["population", "represent", "different", "segment", "same error", "transfer", "assumption"], ["re-validat", "revalidat", "new labels", "label japanese", "measure again", "validate on"]],
      need: 1,
      nudges: [
        "Where did the Se and Sp numbers come from, and where are you applying them?",
        "What would you need to do before trusting the correction in the new market?",
      ],
    },
  ],
  edge: {
    id: "l5-edge", sub: "correct", type: "edge", level: 5,
    q: "A judge has sensitivity 0.55 and specificity 0.50. What happens to the correction, and what should you do instead?",
    key: "Se + Sp − 1 = 0.05, so the judge is barely better than random; the correction divides by 0.05 and swings wildly or leaves 0–100%. Don't use it: fix the rubric, split the dimension, use code checks for anything objective, a stronger judge, or human review.",
    kw: [["0.05", "random", "near chance", "coin", "barely"], ["unstable", "wild", "outside", "meaningless", "don't trust", "do not trust", "can't use", "cannot use", "useless"], ["human", "rubric", "stronger", "code check", "improve", "fix", "replace"]],
    need: 2,
    nudges: [
      "What is Se + Sp − 1 here, and what does that say about the judge?",
      "If you can't use this judge's numbers, what can you rely on?",
    ],
  },
  teachBack: {
    id: "l5-teach", sub: "correct", type: "teach", level: 5,
    q: "Explain to a new PM why the judge's pass rate is not the product's pass rate.",
    key: "The judge makes mistakes: it passes some real failures (false positives) and fails some real successes (false negatives). Its pass rate mixes both. Measure its sensitivity and specificity against human labels, correct the rate with p = (q + Sp − 1) ÷ (Se + Sp − 1), and report an interval.",
    kw: [["mistake", "error", "wrong", "false positive", "false negative"], ["sensitivity", "specificity", "human label", "validat"], ["correct", "formula", "adjust", "true rate", "interval"]],
    need: 2,
    nudges: [
      "What two kinds of mistakes can the judge make, and what does each do to its pass rate?",
      "How do you measure those mistakes and undo their effect?",
    ],
  },
  quiz: [
    {
      q: "Which evaluator fits \"every recommended product is under the stated budget\"?",
      options: ["Human review", "An LLM judge", "A rule-based code check", "A pairwise comparison"],
      answer: 2, section: "5.1",
      why: "It's a numeric comparison: use the simplest evaluator that works.",
    },
    {
      q: "A judge passes 80% of outputs; Se = 0.90, Sp = 0.80. What is the estimated true pass rate?",
      options: ["72%", "80%", "85.7%", "90%"],
      answer: 2, section: "5.9",
      why: "p = (0.80 + 0.80 − 1) ÷ (0.90 + 0.80 − 1) = 0.60 ÷ 0.70 ≈ 85.7%.",
    },
    {
      q: "Which split should you never use to refine the judge prompt?",
      options: ["Development", "Validation", "Test", "None — use all of them"],
      answer: 2, section: "5.5",
      why: "The test split measures final performance on unseen data; tuning on it leaks and inflates the score.",
    },
    {
      q: "Sensitivity is…",
      options: ["TN ÷ (TN + FP)", "TP ÷ (TP + FN)", "TP ÷ (TP + FP)", "(TP + TN) ÷ total"],
      answer: 1, section: "5.9",
      why: "Sensitivity is the share of real successes the judge passes: TP ÷ (TP + FN).",
    },
    {
      q: "Overall task success is 87%, but Beauty is at 76%. What does this show?",
      options: ["The average is fine, ship", "Group-wise results expose a weak segment the average hides", "Beauty data is broken", "The judge is biased"],
      answer: 1, section: "5.11",
      why: "Averages hide weak segments; measure by group to target fixes.",
    },
  ],
  cards: [
    { title: "Simplest evaluator first", body: "If a rule can decide it, write the rule. Save LLM judges for subjective quality, where code can't capture what good means." },
    { title: "A judge needs a test too", body: "A judge is a model that makes mistakes. Validate it on held-out human labels, then correct its pass rate with its sensitivity and specificity." },
  ],
};

export default m5;
