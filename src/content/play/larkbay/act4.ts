// Step 4 of Ask Ecomz ("Decide"): public content. Answers are in key.ts (server-only).
// Costs, days and launch outcomes are teaching assumptions, from the case workbook.
import { DATA } from "./shared";
import type { Item } from "./shared";

export const BUDGET = 10;
export const FIXES = DATA.cost.map((c) => ({ name: c.name, perWeek: c.perWeek, days: c.days, n: c.n }));

export const WORST: Item = {
  id: "g1", prompt: "Which group does worst in release candidate 1?",
  options: DATA.groups.map((g) => `${g.name} (${g.n})`),
};

const KINDS = ["A never rule", "A floor for each group", "No step back"];
export const GATES: Item[] = [
  { id: "gt1", prompt: "Which kind of gate is this?", ctx: { type: "def", text: "Zero searches where something the shopper ruled out comes back." }, options: KINDS },
  { id: "gt2", prompt: "Which kind of gate is this?", ctx: { type: "def", text: "Every group of searches is at least 95% right, not only the average." }, options: KINDS },
  { id: "gt3", prompt: "Which kind of gate is this?", ctx: { type: "def", text: "No search that passed in the last release may fail in this one, unless someone signs off on it." }, options: KINDS },
];

/** The shape of a good call, shown on the team's call for release candidate 1. */
export const CALL = [
  { k: "decision", label: "The decision", text: "Hold release candidate 1. Keep keyword search for everyone.", why: "Lead with it. Leaders read the first line and decide whether to read on." },
  { k: "evidence", label: "The evidence", text: "Experts found 67% right, not the 97.6% on the dashboard. Every metric is below target; limits are at 85%.", why: "Two or three numbers, each with its denominator. Not all nine." },
  { k: "worst", label: "The worst case", text: "16 in 500 reverse a “no”: a shopper with a peanut allergy is shown peanuts.", why: "Name the harm in one concrete example. That's what people remember." },
  { k: "next", label: "The next step", text: "Two sprints on the five fixes worth $195,833 a week, then re-test on the same 500.", why: "A hold without a plan reads as “never”. Say what happens and when." },
  { k: "mind", label: "What would change my mind", text: "Every group at 95% or more, and zero reversed exclusions on the final set.", why: "Your gates, written down before the results come in, so nobody moves the line." },
];

/** The launch call, as one short line per part, and what goes wrong without each part. */
export const CALL_SHORT: Record<string, { say: string; without: string }> = {
  decision: { say: "Hold release candidate 1. Keep keyword search for everyone.", without: "Leaders stop reading before they find your answer." },
  evidence: { say: "Experts found 67% right, not the dashboard's 97.6%.", without: "Nine numbers and no denominators convince nobody." },
  worst: { say: "16 in 500 reverse a “no”: a peanut allergy is shown peanuts.", without: "The risk stays abstract and gets waved through." },
  next: { say: "Two sprints on five fixes worth $195,833 a week, then re-test.", without: "A hold reads as “never”." },
  mind: { say: "Every group at 95% or more, and zero reversed “no”s.", without: "The line moves after the results come in." },
};

export const RC2 = {
  right: DATA.rc2Right,
  setup: "Two sprints later, release candidate 2 is 92.8% right. Two exclusions are still reversed (latex and peanuts), and three searches that used to pass now fail.",
  rules: ["A 95% floor for each group", "Nothing the shopper ruled out comes back", "A 5% canary first"],
};
export const GROUP_CHOICES = ["Ship to everyone", "Canary at 5%", "Hold"];
export const EXCL: Item = {
  id: "ex", prompt: "What happens to searches that rule something out (no, without, free of, allergy)?",
  options: ["Ship them with the rest: 2 in 500 is rare", "Show a warning under the results", "Keep them on keyword search until none are reversed", "Block those searches"],
};
export const GATE_ROWS = [
  { k: "readable", name: "Search Readiness: readable output" },
  { k: "limits", name: "Constraint Fidelity" },
  { k: "brand", name: "Intent Accuracy: brand" },
  { k: "invented", name: "Grounding & Faithfulness" },
];
export const GATE_LEVELS = ["80% or more", "90% or more", "95% to 99%", "100%, or near it"];
export const STOPS = [
  "An ignored exclusion in live traffic",
  "The average judge score dips 1 point",
  "Shoppers retyping the same search",
  "Fewer page views on a holiday",
  "Unreadable outputs",
  "Cost per search goes up 5%",
];

export const AFTER: Item[] = [
  { id: "a1", prompt: "The average rises 1 point, but three searches that used to pass now fail. What do you do?", options: ["Ship: the average went up", "Look at the three, then decide", "Roll back right away", "Rerun until they pass"] },
  { id: "a2", prompt: "The pass rate drops 6 points in early December. Nobody changed the model. Most likely?", options: ["The judge broke", "Shoppers are asking for different things", "The experts got stricter", "A random dip"] },
  { id: "a3", prompt: "You have two hours of human review a week. What do people read?", options: ["The judge's passes, to be safe", "Only the searches with the most traffic", "Mostly random, plus judge failures and retyped searches", "Whatever the newest team member picks"] },
  { id: "a4", prompt: "Transfer check: a restaurant app booked “table for 4, Friday at 7” for 7 people. Which mistake is it?", options: ["Limit lost", "Invented detail", "Number misread", "Wrong product"] },
];
export const ROUTINE = ["Test every release on the golden set", "Judge a live sample every day", "Read 50 searches every week", "Re-check the judge against experts every month", "Add new failures to the golden set"];

export const RESEARCH: { group: string; items: { t: string; href?: string }[] }[] = [
  { group: "How search reads a request", items: [{ t: "Baymard Institute: e-commerce search usability", href: "https://baymard.com/research/ecommerce-search" }, { t: "Amazon: query understanding for product search (two papers)" }, { t: "Instacart: search query understanding" }, { t: "Taobao: query rewriting" }, { t: "QueryNER: segmenting e-commerce queries" }, { t: "Conversational product search" }] },
  { group: "Judges and human labels", items: [{ t: "Hamel Husain: Using LLM-as-a-judge", href: "https://hamel.dev/blog/posts/llm-judge/" }, { t: "Who Validates the Validators?", href: "https://arxiv.org/abs/2404.12272" }, { t: "Judging LLM-as-a-Judge with MT-Bench", href: "https://arxiv.org/abs/2306.05685" }, { t: "DoorDash, Walmart and eBay engineering posts on search relevance labelling" }] },
  { group: "Reporting and trust", items: [{ t: "How to Correctly Report LLM-as-a-Judge Evaluations" }, { t: "Rating Roulette: self-inconsistency in LLM judges" }] },
];
