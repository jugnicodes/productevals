// Step 3 of Ask Ecomz ("Automate"): public content. Answers are in key.ts (server-only).
// Judge numbers come from the case workbook ("Judge results") and are simulated for teaching.
import type { Item } from "./shared";

const WHO = ["Code", "An LLM judge", "A person"];
export const ROUTE: Item[] = [
  { id: "r1", prompt: "Who checks this?", ctx: { type: "def", text: "Is the output valid JSON with all 17 fields?" }, options: WHO },
  { id: "r2", prompt: "Who checks this?", ctx: { type: "def", text: "Was “WH-1000XM5” copied into the model field exactly?" }, options: WHO },
  { id: "r3", prompt: "Who checks this?", ctx: { type: "def", text: "Did the app add a detail the shopper never typed, like a colour or a price limit?" }, options: WHO },
  { id: "r4", prompt: "Who checks this first, for a new language?", ctx: { type: "def", text: "Does the English version of a Haitian Creole search keep its meaning?", note: "Only 3 searches like this a week in the test set." }, options: WHO },
];

/** LLM as a judge, the primer: one check before the step starts. */
export const TRUST_Q: Item = {
  id: "j0", prompt: "When can you trust an LLM judge's verdicts?",
  options: ["When it runs on the biggest model", "When it agrees with expert labels on searches it was never tuned on", "When its reasons sound convincing", "When it scores from 1 to 10"],
};

/** How the golden set was built: the answer key every judge is scored against. */
export const GOLDEN = ["Real searches", "Every group, rare ones too", "Two experts label", "A third settles ties"];
export const SETTLE: Item = {
  id: "g1", prompt: "Two experts disagree on “queen bed frame, no metal, under $300”. One says pass, one says fail. What do you do?",
  options: ["Keep the stricter verdict", "Drop the search from the set", "Settle it with the guideline, and sharpen the guideline if it was unclear", "Let the judge decide it"],
};

/** The loop that makes a judge better: run, read the misses, fix the right thing, score again. */
export const LOOP = ["Run on practice", "Read the misses", "Fix one thing", "Score on check"];
export const FIX_JUDGE: Item = {
  id: "g2", prompt: "“running shoes without laces, size 10” came back with “laces” in the search and nothing excluded. Experts: fail. Your judge: pass. What do you fix?",
  options: ["The expert's label", "The judge prompt: add “a without that ends up in the search” to Fail if", "The guideline from Step 2", "Nothing: one miss is noise"],
};
export const FIX_STRICT: Item = {
  id: "g3", prompt: "“gift for my dad who likes golf” came back with no price limit. Your judge failed it: “no budget given”. Experts: pass. What do you fix?",
  options: ["The judge prompt: add “a limit the shopper never typed” to Do not fail for", "The expert's label", "Remove the search from the set", "Add four more passing examples"],
};

/** What goes wrong when each part is missing, and which part of your Step 2 metric wrote it. */
export const ANATOMY_EXTRA: Record<string, { say: string; without: string; from?: boolean }> = {
  job: { say: "Check one thing: did every limit, exclusion and model reach the fields?", without: "“Is it good?” caught only 38% of mistakes." },
  fail: { say: "Fail if a price, size or count changed, or a “no” ended up in the search.", without: "$80,000 for “under 80k miles” passes.", from: true },
  not: { say: "Don't fail for other wording, field order, or “around $100” as $80–$120.", without: "Good answers get failed: a third in Version 2.", from: true },
  ex: { say: "2 to 4 short examples, from the practice set only.", without: "Near misses get guessed." },
  format: { say: "{\"reason\": one sentence, \"verdict\": \"pass\" or \"fail\"}", without: "“7/10, mostly fine” can't be counted." },
};
/** The reply the finished judge sends back for one search. */
export const JUDGE_REPLY = { query: "queen mattress, no memory foam", reason: "memory foam is in the search instead of exclusions.", verdict: "fail" };

/** Five parts of a judge prompt, shown for the team's "Constraint Fidelity" judge (metric 1 from Step 2). */
export const ANATOMY = [
  { k: "job", label: "One job", text: "You check one thing: did every limit, exclusion and exact model the shopper typed reach the fields?", why: "One clear question with a pass or fail answer. A judge asked five things at once does each badly, so at work each metric gets its own judge." },
  { k: "fail", label: "Fail if", text: "Fail if a price, date, size or count is missing or changed, or if a word like no, without or allergy ended up in the search instead of exclusions.", why: "Name what a reviewer can point at. These lines come straight from your metric's “fails when”." },
  { k: "not", label: "Do not fail for", text: "Do not fail for different wording, field order, “around 100” read as $80 to $120, or a sensible extra synonym in the search.", why: "Exceptions name what looks wrong but is fine, so the judge doesn't turn strict." },
  { k: "ex", label: "Examples", text: "2 to 4 short examples from the practice set: one clear fail, one near miss that passes, one reversed “no”.", why: "Pick them from practice only. Examples from the check or final set would leak the answers." },
  { k: "format", label: "Answer format", text: "Reply with one line of JSON: {\"reason\": one sentence, \"verdict\": \"pass\" or \"fail\"}.", why: "Reason first, so the judge points at the evidence before it decides, and you can read why it failed. Pass or fail is countable; a score from 1 to 10 isn't: where's the line between 6 and 7?" },
];

export const SETS = [
  { k: "practice", n: 118, label: "Practice", tag: "Verdicts included", use: "Read it, study misses, pick your examples." },
  { k: "check", n: 118, label: "Check", tag: "Verdicts hidden", use: "Score as often as you like while you tune." },
  { k: "final", n: 252, label: "Final", tag: "Sealed · score once", use: "Your real number. The first score counts." },
];
export const SEAL: Item = {
  id: "x1", prompt: "After 15 rounds of edits, your judge scores 94 on the check set. Why is the final set scored once?",
  options: ["The final set is harder than the check set", "Running it costs too much", "Fifteen rounds tuned the prompt to the check set; only unseen searches show how it does on new ones", "Experts haven't finished labelling it"],
};

/** The team's three judge prompts. Predict which is too lenient, too strict, or usable. */
export const JUDGES = [
  { v: "v1", name: "Version 1", text: "Look at the search and the output. Is this output good? Answer pass or fail." },
  { v: "v2", name: "Version 2", text: "Compare the output with the search. Fail if any word in the search is missing from the fields, or if any field holds a word the search didn't use. Otherwise pass." },
  { v: "v3", name: "Version 3", text: "You check whether a search was understood. Fail if: a limit or exclusion is lost or reversed; the brand or exact model is wrong; the product type is wrong; a detail was invented. Do not fail for wording, synonyms, field order, or sensible extra search words. Reply with pass or fail and one sentence." },
];
const KIND = ["Too lenient", "Too strict", "Usable"];
export const PREDICT: Item[] = JUDGES.map((j, i) => ({ id: `j${i + 1}`, prompt: `${j.name}: too lenient, too strict, or usable?`, ctx: { type: "prompt", label: j.name, text: j.text }, options: KIND }));

export const BLIND: Item = {
  id: "b1", prompt: "Version 3 misses 27% of brand mix-ups and 19% of reversed “no”s. Which do you fix in the judge first?",
  options: ["Brand mix-ups: it misses more of them", "Reversed “no”s: a shopper with a peanut allergy gets peanuts", "Neither: 90% overall is good enough", "Both at once, in one new rule"],
};
export const CORRECT: Item = {
  id: "c1", prompt: "The judge passes 69.4% of outputs. It catches 90% of real mistakes and passes 98% of good answers. Roughly what's the true pass rate?",
  options: ["71%: add back what it flags wrongly", "69.4%: the judge is usually right", "67.4%: take out the mistakes it let through", "60%: judges are always too kind"],
};
export const NOISE: Item = {
  id: "n1", prompt: "A second run of the same judge changed 19 of 488 verdicts. What do you do?",
  options: ["Nothing: 4% is small", "Run it twice and send the disagreements to a person", "Average the two runs", "Switch to a bigger model"],
};

/** Assignment 2 template. Each section is a heading the learner fills in. */
export const TEMPLATE = `ONE JOB
You check one thing:

FAIL IF
-

DO NOT FAIL FOR
-

EXAMPLES
(add from the practice set below)

ANSWER FORMAT
First one sentence of evidence, then pass or fail.`;
export const PASS_BAR = 85;

/* ───────── Scoring a judge: the worked example and the 10-question quiz ─────────
   Words used everywhere in Step 3: a "mistake" is an output the experts failed.
   caught = true positive, missed = false negative, flagged = false positive (a good one failed), passed = true negative. */
export type Box4 = { tp: number; fn: number; fp: number; tn: number };

/** The worked example: 20 searches the experts checked. C caught, M missed, F flagged, P passed. */
export const MATH_EX: Box4 = { tp: 6, fn: 2, fp: 1, tn: 11 };
export const MATH_TILES = "PCPPMCPPCPFPPCPMPCPC";
export const MATH_STEPS = [
  "Line up the two verdicts",
  "Sort them into four boxes",
  "Catch rate: of the real mistakes, how many did it catch?",
  "Pass rate: of the good answers, how many did it pass?",
  "Why not plain accuracy?",
  "The score: average the two rates",
  "Precision: how many of its fails are real?",
];
/** The cheat sheet shown after the worked example and during the quiz. */
export const MATH_TERMS = [
  { k: "Catch rate", alt: "true positive rate · recall", f: "caught ÷ (caught + missed)" },
  { k: "Pass rate", alt: "true negative rate · specificity", f: "passed ÷ (passed + flagged)" },
  { k: "Score", alt: "balanced accuracy", f: "(catch rate + pass rate) ÷ 2" },
  { k: "Precision", alt: "how many fails are real", f: "caught ÷ (caught + flagged)" },
];
export type MathQ = { id: string; topic: string; prompt: string; m?: Box4; options: string[] };
const BOXES = ["Caught (true positive)", "Missed (false negative)", "Flagged (false positive)", "Passed (true negative)"];
const T1: Box4 = { tp: 40, fn: 10, fp: 5, tn: 145 };
const T2: Box4 = { tp: 30, fn: 20, fp: 30, tn: 120 };
export const MATH_QUIZ: MathQ[] = [
  { id: "mq1", topic: "Name the box", prompt: "The experts say the output is a mistake. The judge says pass. Which box is it in?", options: BOXES },
  { id: "mq2", topic: "Name the box", prompt: "The experts say the output is good. The judge says fail. Which box is it in?", options: BOXES },
  { id: "mq3", topic: "Catch rate", prompt: "What is this judge's catch rate (true positive rate)?", m: T1, options: ["80%", "89%", "93%", "97%"] },
  { id: "mq4", topic: "Pass rate", prompt: "Same judge. What is its pass rate (true negative rate)?", m: T1, options: ["80%", "93%", "97%", "89%"] },
  { id: "mq5", topic: "Score", prompt: "Same judge. What is its score?", m: T1, options: ["93", "88", "80", "97"] },
  { id: "mq6", topic: "The accuracy trap", prompt: "An “always pass” judge checks 500 searches. 25 of them are real mistakes. What is its plain accuracy?", options: ["5%", "50%", "95%", "0%"] },
  { id: "mq7", topic: "The accuracy trap", prompt: "Same “always pass” judge. What are its catch rate and its score?", options: ["0% and 50", "95% and 95", "0% and 0", "100% and 50"] },
  { id: "mq8", topic: "Precision", prompt: "This judge failed 60 outputs. What share of its fails are real mistakes (precision)?", m: T2, options: ["60%", "50%", "80%", "25%"] },
  { id: "mq9", topic: "Pick a judge", prompt: "Two judges for Safety & Policy Compliance, where one miss reaches a shopper. Judge A: catch rate 98%, pass rate 70%. Judge B: catch rate 75%, pass rate 99%. Which do you use?", options: ["B: its score is higher", "B: it flags fewer good answers", "Either: their scores are close", "A: it misses the fewest real problems, and a person can clear its false alarms"] },
  { id: "mq10", topic: "From rates to counts", prompt: "A judge catches 90% of mistakes and passes 98% of good answers. Of 1,000 searches, 100 are really wrong. How many does the judge fail in total?", options: ["100", "90", "108", "118"] },
];
