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

/** Five parts of a judge prompt, shown for the team's "Constraint Preservation" judge. */
export const ANATOMY = [
  { k: "job", label: "One job", text: "You check one thing: did every limit the shopper typed reach the fields?", why: "One judge, one metric. A judge asked five things at once does each badly." },
  { k: "fail", label: "Fail if", text: "Fail if a price, date, size or count is missing or changed, or if a word like no, without or allergy ended up in the search instead of exclusions.", why: "Name what a reviewer can point at. These lines come straight from your metric's “fails when”." },
  { k: "not", label: "Do not fail for", text: "Do not fail for different wording, field order, “around 100” read as $80 to $120, or a sensible extra synonym in the search.", why: "Without exceptions the judge turns strict and flags good answers. Version 2 did exactly this." },
  { k: "ex", label: "Examples", text: "2 to 4 short examples from the practice set: one clear fail, one near miss that passes, one reversed “no”.", why: "Pick them from practice only. Examples from the check or final set would leak the answers." },
  { k: "format", label: "Answer format", text: "Reply with one line of JSON: {\"verdict\": \"pass\" or \"fail\", \"reason\": one sentence}.", why: "Pass or fail is countable. A score from 1 to 10 isn't: where's the line between 6 and 7?" },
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
Reply with pass or fail and one sentence of evidence.`;
export const PASS_BAR = 85;
