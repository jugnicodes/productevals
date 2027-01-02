// Act 3 of case 13-02 (Hinglish search): "Automate". Public content only; answers live in act3.key.ts.
// Judge counts (dev / validation / test confusion matrices, accuracy by kind, repeat flips) come from data.json,
// extracted from the case workbook's Judge sheets. Judge A and the per-check costs are illustrative and say so.
import data from "./data.json";
import { RUBRIC } from "./act2";
import type { Item } from "./shared";

export const JUDGES = data.judges as unknown as Record<"J1" | "J2", JudgeData>;
export type Split = "dev" | "validation" | "test";
export type Matrix = { tp: number; fn: number; tn: number; fp: number };
export type JudgeData = {
  n: number; flips: number; splits: Record<Split, number>; kinds: Record<string, number>;
  versions: Record<"v1" | "v2" | "v3", Record<Split, Matrix>>;
  byKind: Record<string, { expert: Record<string, number>; v1: number; v2: number; v3: number }>;
};
/** Catch rate (TPR): share of real failures the judge flags. Pass rate (TNR): share of good outputs it lets through. */
export const tpr = (m: Matrix) => m.tp / (m.tp + m.fn);
export const tnr = (m: Matrix) => m.tn / (m.tn + m.fp);
export const pct = (x: number) => `${Math.round(x * 100)}%`;

/* ───────── A · route ───────── */

export const ROUTES = ["Code", "LLM judge", "Person"] as const;
/** Illustrative per-check cost at 1,000,000 searches a week. */
export const ROUTE_COST = [
  { per: "about ₹0", week: "₹0", speed: "milliseconds" },
  { per: "about ₹0.10", week: "₹1 lakh", speed: "a second or two" },
  { per: "about ₹8", week: "₹80 lakh", speed: "a minute" },
];
export const ROUTE_LINES = RUBRIC.map((r) => ({ id: r.id, name: r.name, rule: r.rule, severity: r.severity }));

const opt = (id: string, prompt: string, options: string[], ctx?: Item["ctx"], wager = false): Item => ({ id, prompt, options, ctx, wager });

export const WHY: Item[] = [
  opt("w1", "Why can't code check O1, the product type?", [
    "Code can't read Hindi or Tamil words",
    "Both rewrites change the word. Only meaning tells a near neighbour from a translation.",
    "Code is too slow for a million searches",
    "O1 fails too rarely to be worth automating",
  ], { type: "pair", a: "“kurti” → “kurta”  · FAIL", b: "“joote” → “shoes”  · PASS" }, true),
  opt("w2", "T2 (nothing is added) also goes to a judge. Why?", [
    "Spotting an added limit means knowing which words are limits: “cotton” and “for women” are, “please” isn't",
    "Code can't compare two pieces of text",
    "Any added word is always a failure",
    "A judge is cheaper than code",
  ]),
  opt("w3", "O2 (colour and gender survive) runs as code. How can code check it?", [
    "A word list per language: every colour or gender word in the query must map to a value in the fields",
    "Ask the code to rate how well colours were kept",
    "It can't: O2 should go to a person",
  ]),
];

export const INPUTS: Item[] = [
  opt("i1", "You need a test set for these checks. Which plan?", [
    "600 random searches from last week's logs",
    "Only the searches that failed in Act 1",
    "200 shopping intents, each written in all five languages, plus hard cases on purpose for each line (brands, price words, typos)",
    "English only, since it's the biggest share of traffic",
  ]),
  opt("i2", "Why write the same 200 intents in all five languages?", [
    "It's quicker to write",
    "It isolates language: the intent is fixed, so any gap between slices is caused by the language",
    "So the judge can memorise the answers",
  ], undefined, true),
  opt("i3", "X1 (misspellings) barely showed up in the traces you read. What do you do?", [
    "Write typos on purpose (“bedshet”, “kurtha”) so the line is actually tested",
    "Drop the line: it never happens",
    "Wait until shoppers complain",
  ]),
];

/* ───────── B · judge workshop ───────── */

/** Judge D (the team's v3 for J1), split into the seven parts of a judge prompt. */
export const JUDGE_ANATOMY: { k: string; label: string; text: string; why: string }[] = [
  { k: "job", label: "1 · One job", text: "You check one thing: does the rewrite keep what the shopper asked for, with nothing lost, swapped or added?", why: "One question per judge. A judge asked two things can't tell you which one failed." },
  { k: "inputs", label: "2 · Labelled inputs", text: "Inputs: QUERY, REWRITE, FIELDS (JSON).", why: "Name every input so the judge knows where to look. FIELDS matters: a word in the rewrite but not in the fields still fails." },
  { k: "def", label: "3 · The definition", text: "PASS when every word that sets a filter (product type, colour, gender, price, brand) is kept, translated is fine, in both the REWRITE and the FIELDS.\nFAIL when such a word disappears, becomes a near neighbour (“kurti” → “kurta”), a brand is translated, or a limit appears that the shopper didn't type.", why: "Pasted from your rubric lines. Your rubric line is most of your judge prompt." },
  { k: "not", label: "4 · What not to count", text: "Not a failure: a translation of the same thing (“joote” → “shoes”), the same words in a new order, a typo fixed, a shade simplified when the catalog has no such shade.", why: "From “doesn't count”. Without it the judge flags good rewrites: that's what made v2 too strict." },
  { k: "ex", label: "5 · Examples, several languages", text: "“vellai shirt gents ku” → “shirt for men” = FAIL (white lost)\n“golapi saree” → “pink saree” = PASS\n“Kaala Dhaga kurta” → “black thread kurta” = FAIL (brand translated)\n“kurta men white” → “white kurta for men” = PASS (new order)", why: "Pass, fail and edge cases, in Tamil-English, Bengali-English and Hinglish, not English only." },
  { k: "reason", label: "6 · Reason first", text: "Write one sentence of reasoning, then the verdict.", why: "A verdict written first gets justified afterwards. Reasoning first makes the verdict follow the evidence." },
  { k: "out", label: "7 · Fixed binary output", text: "Output: {\"reason\": \"…\", \"verdict\": \"PASS\" | \"FAIL\"}", why: "Code can count PASS and FAIL. It can't count “mostly fine, I think”." },
];

/** J1 line-up: four candidate prompts. B, C and D are the team's real v1, v2 and v3. A is illustrative. */
export const LINEUP = [
  { k: "A", name: "The score", tag: "illustrative", text: "Rate the quality of this rewritten search query from 1 to 10." },
  { k: "B", name: "The vibe check", tag: "team's v1", text: "Does the rewritten query keep the meaning of the original? Answer yes or no." },
  { k: "C", name: "The word counter", tag: "team's v2", text: "FAIL if any word from the query is missing or changed in the rewrite. Otherwise PASS." },
  { k: "D", name: "The definition", tag: "team's v3", text: "The seven-part prompt you just took apart: one job, inputs, definition, what not to count, examples in several languages, reason first, fixed output." },
] as const;
const JUDGE_OPTS = ["Judge A: the score", "Judge B: the vibe check", "Judge C: the word counter", "Judge D: the definition"];
export const LINEUP_Q: Item[] = [
  opt("l1", "Before anything runs: which judge will agree with the experts most?", JUDGE_OPTS, undefined, true),
  opt("l2", "Which one lets failures slip through (too lenient)?", JUDGE_OPTS, undefined, true),
  opt("l3", "Which one flags good rewrites as failures (too strict)?", JUDGE_OPTS, undefined, true),
  opt("l4", "Which one can't be turned into pass or fail at all?", JUDGE_OPTS, undefined, true),
];

/** Rows for "why D wins": J1 accuracy by kind of rewrite, with what fixed it. */
export const WHY_D: { kind: string; fix: string }[] = [
  { kind: "Brand translated", fix: "D names brands in the FAIL list. B and C had no idea Kaala Dhaga is a name." },
  { kind: "Near product swapped in (English, Hinglish, Hindi)", fix: "D's definition says a near neighbour fails. “Keeps the meaning” sounds true for kurti → kurta." },
  { kind: "Something added", fix: "D says “a limit the shopper didn't type” fails. B and C only look for things removed." },
  { kind: "Color lost (Hinglish, Hindi)", fix: "C counts words, so it catches losses. B's “same meaning” lets them through." },
  { kind: "Typo fixed", fix: "D's “not a failure” list. C flags every changed word, typos fixed included." },
  { kind: "Same words, new order", fix: "Also in “not a failure”. C wobbles when words move." },
  { kind: "Color or type lost (Tamil-English, Bengali-English)", fix: "Still the weak spot: even D's examples lean on Hindi words. More Tamil and Bengali examples are the next fix." },
];

/** Spot the bug: each snippet has exactly one bug. Options pair the bug with its effect. */
export const BUGS: Item[] = [
  opt("b1", "What's the bug, and what does it do?", [
    "Verdict before reasoning: it decides first, then justifies the guess",
    "It's binary, which is too blunt for search",
    "It asks for an explanation, which wastes tokens",
    "Nothing: this is fine",
  ], { type: "prompt", label: "SNIPPET 1", text: "…definition and examples as before…\nAnswer PASS or FAIL first. Then explain your answer." }),
  opt("b2", "What's the bug, and what does it do?", [
    "Too short: it needs more examples",
    "Stock levels should be checked by a person",
    "Two jobs in one judge: when it fails, you can't tell which part broke",
    "Nothing: checking more at once is efficient",
  ], { type: "prompt", label: "SNIPPET 2", text: "Check that the rewrite keeps every colour word\nAND that the top results are in stock.\nOutput PASS or FAIL." }),
  opt("b3", "What's the bug, and what does it do?", [
    "The inputs are in capitals",
    "Answer leak: the expert label is in the input. It looks perfect on dev and is useless in production, where no label exists",
    "Too many inputs make the judge slow",
    "Nothing: more context helps the judge",
  ], { type: "prompt", label: "SNIPPET 3", text: "QUERY: {query}\nREWRITE: {rewrite}\nFIELDS: {fields}\nEXPERT LABEL: {label}\nDoes the rewrite keep what the shopper asked for?" }),
  opt("b4", "What's the bug, and what does it do?", [
    "10 is too high; use 1 to 5",
    "It should ask for a percentage",
    "A score with no line: noisy, and you can't count failures from it",
    "Nothing: scores carry more information",
  ], { type: "prompt", label: "SNIPPET 4", text: "…definition as before…\nRate how faithful the rewrite is, from 1 to 10." }),
  opt("b5", "What's the bug, and what does it do?", [
    "Too few examples: add twenty more like these",
    "Examples should never be in a judge prompt",
    "Nothing: these examples are clear",
    "Examples in English only: it misses Tamil-English and Bengali-English words (too lenient there)",
  ], { type: "prompt", label: "SNIPPET 5", text: "Examples:\n“red shirt” → “shirt” = FAIL\n“blue jeans men” → “men's blue jeans” = PASS\n“black shoes” → “shoes” = FAIL" }),
  opt("b6", "What's the bug, and what does it do?", [
    "It should say “be lenient” instead",
    "It needs a score",
    "Nothing: strict judges are safer",
    "“Be strict” with no definition: it flags translations and new word order (too strict), and runs disagree",
  ], { type: "prompt", label: "SNIPPET 6", text: "You are a strict search quality judge.\nBe strict. Fail anything that looks wrong.\nOutput PASS or FAIL." }),
];

/** Prompt builder for J2: "Is each result really what was asked for?" Six blocks help, four hurt. */
export const J2_BLOCKS: { id: string; text: string }[] = [
  { id: "g1", text: "You check one thing: is this result the product the shopper asked for?" },
  { id: "b1", text: "Pass anything in the right category." },
  { id: "g2", text: "PASS when the product type, colour, gender and price limit all match. Translations are fine. FAIL when any of them doesn't." },
  { id: "b2", text: "Give a relevance score from 1 to 10." },
  { id: "g3", text: "Not a failure: a shade of the colour (maroon for red), a unisex item, up to 5% over the budget, a pack of the same product." },
  { id: "b3", text: "Be strict: fail anything that isn't an exact match." },
  { id: "g4", text: "Examples: asked “kurti”, got a kurta = FAIL · asked “saree”, got a blouse piece = FAIL · asked “red”, got maroon = PASS · asked “men's watch”, got unisex = PASS." },
  { id: "b4", text: "The expert's label for this result is: {label}." },
  { id: "g5", text: "Inputs: QUERY, FIELDS (JSON), RESULT (title, type, colour, gender, price)." },
  { id: "g6", text: "Write one sentence of reasoning, then output {\"reason\": \"…\", \"verdict\": \"PASS\" | \"FAIL\"}." },
];

/** Judge league for J2: predict each judge's verdict on six tricky kinds of result. */
export const LEAGUE_JUDGES = [
  { k: "v1", name: "Lenient", note: "“Pass anything close.”" },
  { k: "v2", name: "Over-strict", note: "“Fail anything not exact.”" },
  { k: "v3", name: "Calibrated", note: "Definition + not-a-failure list." },
] as const;
export const LEAGUE_KINDS: { kind: string; ask: string; got: string; expert: "PASS" | "FAIL" }[] = [
  { kind: "Near neighbor", ask: "kurti", got: "a kurta", expert: "FAIL" },
  { kind: "Goes with it, but isn't it", ask: "saree", got: "a blouse piece for a saree", expert: "FAIL" },
  { kind: "A shade of the color", ask: "red kurta", got: "a maroon kurta", expert: "PASS" },
  { kind: "Unisex", ask: "men's watch", got: "a unisex watch", expert: "PASS" },
  { kind: "Up to 5% over", ask: "bedsheet under ₹500", got: "a bedsheet at ₹520", expert: "PASS" },
  { kind: "Pack of the same product", ask: "cotton socks", got: "a 3-pack of cotton socks", expert: "PASS" },
];

/* ───────── C · validate ───────── */

export const SPLIT_Q: Item = opt("v1", "You tuned the J2 prompt six times on dev. Where do you check the final version?", [
  "On dev again: it's what you know best",
  "On validation: data you didn't tune on",
  "On test: it's the real exam",
  "In production: real traffic is the best check",
]);
export const ENOUGH: Item = opt("e1", "J1 catches 82% of failures and passes 98% of good rewrites. Most misses are Tamil-English and Bengali-English. What do you do?", [
  "Ship it as is: 82% is good",
  "Don't ship: tune it until it catches 100%",
  "Ship it, and keep a person sampling Tamil-English and Bengali-English verdicts",
], undefined, true);
export const FLIP: Item = opt("f1", "Last week the judge said 6.1% of searches fail O1. This week, 5.4%. What do you tell the team?", [
  "That change is within run-to-run noise: run it more than once before claiming a change",
  "Quality improved by 0.7 points",
  "The judge is broken: throw it away",
], { type: "text", text: "J1 ran twice on the same 600 items. 35 verdicts changed (5.8%). J2: 36 changed." }, true);

export const CHECK3: Item[] = [
  opt("k1", "A hotel booking app. Which judge prompt would you ship for “does the hotel match the request”?", [
    "Rate how well the hotel matches the request, from 1 to 10.",
    "Does this hotel match what the guest asked for? Answer PASS or FAIL.",
    "One job: does the hotel meet every limit the guest typed (city, dates, price, “pet friendly”)? PASS when all are met; “near the beach” within 1 km counts. FAIL when any is missed. Examples in Hindi and English. One sentence of reasoning, then {reason, verdict}.",
  ]),
  opt("k2", "Which hotel check should run as code, not a judge?", [
    "The nightly price is under the guest's limit",
    "The photos look “cosy”",
    "The hotel “feels family friendly”",
  ]),
  opt("k3", "Your hotel judge scores 99% on dev after ten rounds of tuning. What next?", [
    "Ship it",
    "Keep tuning on dev until it hits 100%",
    "Check it on validation, then open the test set once",
  ]),
];
