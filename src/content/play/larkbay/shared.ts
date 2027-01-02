// Shared, public content for the Ask Ecomz story (case 13-0201, US search).
// Figures come from Case Studies/13-0201- Search US via scripts/play/larkbay-data.py (data.json). Answers live in key.json, server-only.
import raw from "./data.json";
import type { Concept } from "@/content/play/hinglish/shared";
export type { Ctx, Item } from "@/content/play/hinglish/shared";

export const STORE = "Ecomz";
export const VOLUME = { perWeek: 2_000_000 };

export type View = { lang: string | null; english: string | null; fields: [string, string][]; search: string; clarify: boolean; raw?: string };
export type LTrace = { id: string; round: 1 | 2; query: string; group: string; out: View; broken: boolean; options: string[]; hint: string };
export type HookCase = { id: string; label: string; query: string; group: string; wrong: View; right: View; reason: string; mistake: string };
type Matrix = { tp: number; fn: number; tn: number; fp: number };
export type Data = {
  mistakes: { name: string; n: number }[]; failures: number; total: number;
  traces: LTrace[]; hook: HookCase[]; workedPass: { id: string; query: string; group: string; out: View };
  metrics: { name: string; applies: number; pass: number }[];
  judges: Record<"judge_v1" | "judge_v2" | "judge_v3", Record<"all" | "practice" | "check" | "final", Matrix>>;
  byKind: Record<string, { judge_v1: number; judge_v2: number; judge_v3: number; n: number }>;
  flips: number; judged: number; sets: Record<"practice" | "check" | "final", number>;
  groups: { name: string; n: number; rc1: number; rc2: number }[];
  cost: { name: string; n: number; perWeek: number; days: number; failsWeek: number; each: number }[];
  rc1Right: number; rc2Right: number;
};
export const DATA = raw as unknown as Data;
export const pct = (x: number, d = 1) => `${Math.round(x * 100 * 10 ** (d - 1)) / 10 ** (d - 1)}%`;

/** What the dashboard counts (outputs that can be read) against what experts passed. */
export const DASH = { readable: 0.976, right: DATA.rc1Right, misreadsWeek: 693_000 }; // misreads a week, weighted to live traffic (flow doc)

/** Concept deck: plain-words cards unlocked as the learner plays. `act` and `at` say where each unlocks. */
export const CONCEPTS: Concept[] = [
  { id: "output", term: "Structured output", plain: "The fields the model fills in from one search: product type, brand, model, limits, exclusions, and the query it sends on.", example: "“carhartt beanie” → product type beanie, brand Carhartt.", act: 1, at: "how" },
  { id: "first", term: "Everything trusts step one", plain: "Find, filter, rank and show all use the fields. One misread spoils the whole page.", example: "Coach read as couch: every later step faithfully showed couches.", act: 1, at: "how" },
  { id: "eval", term: "An eval", plain: "A question you can ask 500 times and get a pass or fail each time.", example: "“Is every limit the shopper typed in the fields?”", act: 1, at: "evals" },
  { id: "golden", term: "Golden dataset", plain: "Real inputs with an expert's correct answer for each. You grade the model against it.", example: "500 searches, each with the right 17 fields.", act: 1, at: "evals" },
  { id: "exact", term: "Exact match lies", plain: "Good answers can be worded differently, so comparing text letter by letter undercounts the passes.", example: "Exact match said 49.6%. Experts passed 67%.", act: 1, at: "evals" },
  { id: "firstcause", term: "Count the first cause once", plain: "When an output has several mistakes, label the first cause only. The rest usually follow from it.", example: "Coach → couch is a brand mix-up. The wrong product type follows from it.", act: 1, at: "worked" },
  { id: "passes", term: "Study the passes", plain: "Write down what worked too, so you know how often the model is right, not only when it's wrong.", example: "“desk lamp warm light dimmable”: nothing broke.", act: 1, at: "b1" },
  { id: "group", term: "Group by fix", plain: "Two mistakes belong together when one fix would solve both.", example: "80k miles → $80,000 and 20-30 mmHg → $20–$30 are both a number misread.", act: 2, at: "pairs" },
  { id: "denominator", term: "Denominator", plain: "What you divide by. Divide by the searches the metric applies to, not by everything.", example: "22 brand mix-ups ÷ 158 searches with a brand = 13.9%, not 4.4%.", act: 2, at: "forge" },
  { id: "metricparts", term: "Six parts of a metric", plain: "Applies to, fails when, doesn't count, checked by, target, severity.", example: "Constraint Preservation: applies to 411 searches with a limit; target 97%; critical.", act: 2, at: "parts" },
  { id: "guideline", term: "Reviewer guideline", plain: "The short rules every reviewer follows so verdicts match: pass or fail, first cause, one sentence of evidence.", example: "“A missing limit is always a fail.”", act: 2, at: "guide" },
  { id: "hard", term: "Hard-case ruling", plain: "A tricky case decided once and written down, so nobody decides it twice.", example: "“Around 100” read as $80 to $120: pass.", act: 2, at: "court" },
  { id: "llmjudge", term: "LLM as a judge", plain: "A second model reads each output with your rule and says pass or fail. It is fast and cheap, and it makes mistakes, so you test it against experts.", example: "500 searches judged in minutes instead of three expert weeks.", act: 3, at: "learn" },
  { id: "golden", term: "Golden set", plain: "Real searches labelled by experts with your guideline. It is the answer key every judge and release is scored against.", example: "500 searches, two experts each, a third settles disagreements.", act: 3, at: "golden" },
  { id: "judge", term: "LLM judge", plain: "A model that checks one thing with a written prompt and gives pass or fail. You test it like a product.", example: "“Fail if any limit, exclusion or brand is lost.”", act: 3, at: "anatomy" },
  { id: "sets", term: "Practice, check, final", plain: "Study and pick examples on practice. Score on check as often as you like. Score on final once.", example: "118 practice, 118 check, 252 final.", act: 3, at: "sets" },
  { id: "catchpass", term: "Catch rate and pass rate", plain: "Catch: how many real mistakes the judge flags. Pass: how many good answers it lets through. A judge needs both.", example: "“Is this output good?” caught 38% and passed 96%.", act: 3, at: "trust" },
  { id: "blind", term: "Blind spot", plain: "A kind of mistake a judge misses more than others. Look at the judge by kind of mistake, not only overall.", example: "Version 3 misses 3 of 8 reversed exclusions, the costliest mistake.", act: 3, at: "trust" },
  { id: "correct", term: "Correcting the judge's number", plain: "A judge's raw pass rate is off by its own mistakes. Adjust it using its catch and pass rates.", example: "69.4% raw corrects to 67.4%. Experts say 67.9%.", act: 3, at: "correct" },
  { id: "costday", term: "Cost per day of work", plain: "Rank fixes by money saved per engineering day, not by how often a mistake happens.", example: "Model numbers: $73,614 a week for 2 days of work.", act: 4, at: "fix" },
  { id: "gate", term: "Release gate", plain: "A rule a release must pass before it ships: a never rule, a floor for each group, and no step back.", example: "Zero ignored exclusions. 95% for every group.", act: 4, at: "gates" },
  { id: "canary", term: "Canary", plain: "Ship to a small share of traffic first, with signals that turn it off.", example: "5% of searches, for the two groups above 95%.", act: 4, at: "call" },
];
