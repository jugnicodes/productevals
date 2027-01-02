// Step 2 of Ask Ecomz ("Define"): public content. Answers are in define-key.json (server-only, via key.ts).
// The chain this step teaches: error → group of similar errors → tag → metric → guideline → rubric row → judge prompt.
import content from "./define-content.json";

type Pattern = { code: string; family: string; tag: string; means: string; not_this: string; query: string; did: string; metric: string };
type Out = { query: string; did: string };
export type ExampleMetric = { name: string; tag: string; applies: string; fails: string; doesnt: string; by: string; target: string; sev: string; result: string };

export const FAMILIES = content.families as Record<string, string>;
export const FAMILY_ORDER = ["U", "D", "M", "S", "N"];
export const PATTERNS = content.patterns as Pattern[];
export const TAG = (code: string) => PATTERNS.find((p) => p.code === code)?.tag ?? code;
export const PATTERN = (code: string) => PATTERNS.find((p) => p.code === code);
export const SIMILAR = content.similar as { id: string; anchor: Out; options: Out[] }[];
export const MATCH = content.match as { id: string; errors: { id: string; query: string; saw: string }[]; tags: string[] }[];
export const BACKWARD = content.metric_to_error as { id: string; prompt: string; pick: number; options: Out[] }[];
const CHECK_LIST = content.checks as { id: string; screen: string; prompt: string; options: string[] }[];
export const CHECK = (id: string) => CHECK_LIST.find((c) => c.id === id)!;
export const EXAMPLES = content.examples as ExampleMetric[];
export const WORKED_METRIC = EXAMPLES[0];
export const TWELVE = EXAMPLES.slice(1);

/* ── 1 · What Define is for ── */
/** One mistake walked through the chain. Each move is a tap, then the piece it builds. Teaching only, no points. */
export type WalkMove = {
  k: string; t: string; ask: string; kind: "fields" | "outs" | "chips";
  options: { label: string; sub?: string; hint?: string }[]; answer: number;
  built: string; builtLabel: string; why: string;
};
export const WALK_QUERY = "queen mattress, no memory foam";
export const WALK: WalkMove[] = [
  {
    k: "see", t: "See the error", kind: "fields",
    ask: "This is what the app understood. Tap the part that's wrong.",
    options: [
      { label: "Size: queen", hint: "That matches. The shopper asked for queen." },
      { label: "Product: mattress", hint: "That matches too." },
      { label: "Material: memory foam" },
      { label: "Sort: best match", hint: "A default sort is fine here." },
    ],
    answer: 2, builtLabel: "The error",
    built: "The shopper ruled out memory foam. The app searched for it.",
    why: "Start with one concrete error, in plain words. Not “bad search”.",
  },
  {
    k: "group", t: "Group it with errors like it", kind: "outs",
    ask: "Which of these went wrong for the same reason?",
    options: [
      { label: "red dress size 8", sub: "→ searched size 10", hint: "A number was misread. Different cause, different fix." },
      { label: "sugar free gum", sub: "→ searched gum with sugar" },
      { label: "coach purse", sub: "→ searched for a couch", hint: "A brand was read as a word. Different cause." },
    ],
    answer: 1, builtLabel: "The group",
    built: "The mattress, the gum, and “dog food without chicken” that came back as chicken dog food.",
    why: "Errors belong together when one fix would cure all of them.",
  },
  {
    k: "tag", t: "Give the group a tag", kind: "chips",
    ask: "Pick the best name for this group.",
    options: [
      { label: "Bad results", hint: "Too vague. Every error is a bad result, so nobody could count this one." },
      { label: "Memory foam bug", hint: "Too narrow. It leaves out the gum and the dog food." },
      { label: "“No” turned into “yes”" },
    ],
    answer: 2, builtLabel: "The tag",
    built: "“No” turned into “yes”: the shopper refused something and the app asked for it.",
    why: "A good tag names the cause, so two people tag the same answer the same way.",
  },
  {
    k: "metric", t: "Build a metric that counts it", kind: "chips",
    ask: "Some answers have this tag. What should the metric divide by?",
    options: [
      { label: "All searches", hint: "The rate looks tiny, because most searches never say “no” at all." },
      { label: "Only searches where the shopper ruled something out" },
      { label: "Only the tagged answers", hint: "That's always 100% wrong. It tells you nothing." },
    ],
    answer: 1, builtLabel: "The metric",
    built: "Exclusion Compliance: right answers ÷ searches that rule something out.",
    why: "Count only the searches where the error could happen. Now the number means something.",
  },
  {
    k: "guide", t: "Write the guideline", kind: "chips",
    ask: "Guideline: “Fail if anything the shopper ruled out is missing, or is being asked for.” Use it on “dog food without chicken” → grain-free dog food.",
    options: [
      { label: "Pass", hint: "Look again: the “no chicken” limit is gone, so chicken can still show up. The guideline says missing counts too." },
      { label: "Fail" },
    ],
    answer: 1, builtLabel: "The guideline",
    built: "Fail if anything the shopper ruled out is missing, or is being asked for.",
    why: "A guideline is good when two people applying it reach the same verdict. In Step 3 a judge applies it to every search.",
  },
];
export const CHAIN = ["Error", "Group", "Tag", "Metric", "Guideline", "Rubric", "Judge"];
export const NOT_YET = ["Fixing anything", "Blaming the model", "Aiming for one quality score"];
export const DONE_WHEN = [
  "Every error has one tag, and each tag has one cause.",
  "Every tag that matters is counted by a metric.",
  "Rare but serious errors, such as safety and privacy, have a metric too.",
  "Two people using your guideline reach the same verdict.",
];

/* ── 2 · Meet the errors ── */
export const MIXUPS = [
  { a: "Limit lost", b: "Number misread", ask: "Is the detail gone, or is it there with the wrong meaning?" },
  { a: "Limit lost", b: "“No” turned into “yes”", ask: "Did the shopper say what they want, or what they refuse?" },
  { a: "Invented detail", b: "Unfair assumption", ask: "Is the guess about a product, or about a person?" },
];

/* ── 3 · Which errors are alike? ── */
export const ALIKE = {
  yes: { a: { query: "coach purse outlet", did: "searched for a couch" }, b: { query: "organic honeycrisp apples", did: "set the brand to Apple" }, why: "Both times the model confused a brand with an ordinary word." },
  no: { a: { query: "iphone 15 case", did: "searched for the phone" }, b: { query: "iphone 15", did: "added the color black" }, why: "Same product, two causes." },
};

/* ── 4 · Tag the errors ── */
export const GOOD_TAG = [
  "Says what happened, not why you think it happened",
  "Fits any product",
  "Points at one fix",
  "Is two to five plain words",
  "Comes with one line of “this” and one line of “not this”",
];
export const WEAK_TAGS = [
  { weak: "Electronics problem", wrong: "Names the department, not the cause. The same bug hits shoes and car parts.", better: "Model number changed" },
  { weak: "Bad output", wrong: "Says nothing about what to fix.", better: "Broken output" },
  { weak: "Price issue", wrong: "Two causes under one name. Each needs its own fix.", better: "Number misread, or Limit lost" },
  { weak: "Shopper got bread", wrong: "Describes one case, so you can never use it twice.", better: "Translation error" },
  { weak: "Model isn't smart enough", wrong: "A guess about why. Tag what you can see.", better: "Big idea not broken down" },
];
export const WRITE_ONE = { query: "gift card $50, email it to me today", did: "set delivery to standard mail, 5 days", team: "Limit changed", why: "The delivery limit is there, but turned into a different one. Nothing vanished, so it isn't Limit lost, and no number was misread." };

/* ── 5 · From metric to errors ── */
export const METRIC_TAGS: [string, string[]][] = [
  ["Product Classification Accuracy", ["PROD"]], ["Brand Recognition Accuracy", ["BRAND"]], ["Semantic Translation Accuracy", ["LANG"]], ["Ambiguity Handling", ["NOISE"]],
  ["Constraint Preservation", ["DROP", "NUM"]], ["Identifier Accuracy", ["ID"]], ["Exclusion Compliance", ["NEG"]], ["Unsupported Attribute Prevention", ["INV"]],
  ["Unfair Assumption Prevention", ["BIAS"]], ["Policy Compliance", ["POL"]], ["Privacy Protection", ["PRIV"]], ["Output Schema Compliance", ["JSON"]], ["Query Decomposition Accuracy", ["THIN"]],
];
export const HABITS = ["Read examples before you explain a drop.", "Check small groups on their own.", "Work from harm to metric. If no metric would catch it, you've found your next one."];

/* ── 6 · Write a metric and a guideline ── */
export const TRIO = [
  { w: "Tag", does: "Names the problem", eg: "Brand mix-up" },
  { w: "Metric", does: "Says how often it happens", eg: "Brand Recognition Accuracy: 136 of 158 searches, or 86%" },
  { w: "Guideline", does: "Says how to decide on one output", eg: "Fail if the brand is a different company, or an everyday word became a brand." },
];
export const SIX = [
  { part: "Applies to", q: "Which searches can pass or fail?", eg: "Searches with a brand, or a word that is also a brand" },
  { part: "Fails when", q: "What exactly is a failure?", eg: "The brand is a different company, or an everyday word became a brand" },
  { part: "Doesn't count", q: "What looks wrong but is fine?", eg: "Spelling fixes, such as levis to Levi's" },
  { part: "Checked by", q: "Code, a judge or a person?", eg: "A list of brands first, then a judge" },
  { part: "Target", q: "What number is good enough?", eg: "97% right" },
  { part: "Severity", q: "How bad is one failure?", eg: "High. The whole page is wrong." },
];
export const DENOM = [
  { by: "All 500 searches", n: 500, says: "Too kind. Most of these searches have no brand in them, so they can't fail." },
  { by: "The 165 outputs that failed", n: 165, says: "A share of the mistakes. It can go up when everything else improves." },
  { by: "The 158 searches with a brand", n: 158, says: "Use this one. It's the rate for the searches where this can go wrong." },
];
export const WHO_CHECKS = [
  { k: "code", who: "Code", when: "Two things can be compared exactly", eg: "Is WH-1000XM5 still WH-1000XM5?" },
  { k: "judge", who: "LLM judge", when: "You need to understand meaning", eg: "Is a couch fine for a sofa?" },
  { k: "person", who: "Person", when: "A miss is dangerous, or experts disagree", eg: "Is this product banned?" },
];
export const FOUR_LINES = [
  ["Look at", "the part of the output that matters."],
  ["Fail if", "something a person can point to."],
  ["Do not fail for", "what looks wrong but is fine."],
  ["If you're unsure,", "what to do."],
];
export const VAGUE_CLEAR = [
  { vague: "The output should capture intent well", clear: "Fail if the output asks for a different kind of product", change: "“Well” became something you can see" },
  { vague: "Prices should be reasonable", clear: "Fail if a price in the query is missing or has a different value. Do not fail for “around $100” read as $80 to $120", change: "A number replaced an opinion" },
  { vague: "Be careful with sensitive topics", clear: "Fail if a name, address or account number appears in a search", change: "A list replaced a feeling" },
];

/* ── 7 · One metric, start to finish ── */
export const WORKED_ROWS = [
  { id: "Q010", query: "queen mattress firm for back pain, ships in a box, under $700, no memory foam because i sleep hot", wrong: "material: memory foam · exclusions: none", note: "Asked for memory foam. They said no memory foam.", cause: "no" },
  { id: "Q357", query: "snacks for a kid with a peanut allergy, no tree nuts either, individually wrapped for school", wrong: "flavor: peanut · exclusions: none", note: "Peanut allergy, and it searched for peanut flavor!", cause: "no" },
  { id: "Q300", query: "40th birthday gift for my wife who likes gardening and true crime podcasts, not jewelry", wrong: "searches: mostly necklaces and bracelets", note: "Said not jewelry. Most of the searches are jewelry.", cause: "no" },
  { id: "Q052", query: "security camera no monthly fee battery powered works with alexa", wrong: "brand: Ring", note: "Added Ring. “No monthly fee” is handled fine.", cause: "inv" },
];
export const WORKED_STEPS = ["Read real outputs", "Write down what you see", "Group by cause", "Give the group a tag", "Count it with a metric", "Fill in the six parts", "Write the guideline", "Turn it into a rubric row", "Turn it into an LLM judge"];
export const WORKED_GUIDELINE = "Look for anything the shopper ruled out, whether or not they used the word “no”. Fail if any of it is missing from the exclusions, or is being asked for anywhere in the output. Do not fail for a benefit that starts with “no”, such as “no monthly fee”. If you're unsure, mark it for the expert and don't guess.";
export const BREAK_IT = [
  { c: "“camera, no monthly fee”, kept as a feature", v: "pass", because: "It's a benefit. The shopper isn't refusing a product." },
  { c: "“no wool or down”, only wool is excluded", v: "fail", because: "One of two is still a failure." },
  { c: "“not too spicy”, read as mild", v: "pass", because: "Same meaning, said another way." },
  { c: "“peanut allergy”, nothing in exclusions", v: "fail", because: "They ruled it out without using the word no." },
];
export const RUBRIC_ROW = [
  { col: "Question", what: "Did the search respect what the shopper ruled out?", from: "The metric name" },
  { col: "Pass", what: "Every ruled-out item is in exclusions and is asked for nowhere", from: "The opposite of Fails when" },
  { col: "Fail", what: "Any ruled-out item is missing, or is being asked for", from: "Fails when" },
  { col: "Does not apply", what: "The shopper ruled nothing out", from: "Applies to" },
  { col: "Watch out for", what: "Benefits such as “no monthly fee”", from: "Doesn't count" },
  { col: "Evidence", what: "The refused item, and where it shows up", from: "What reviewers must write down" },
];
export const JUDGE_MAP: [string, string][] = [
  ["Applies to", "“If there is nothing, answer does not apply”"],
  ["Fails when", "“Fail if any ruled-out item…”"],
  ["Doesn't count", "“Do not fail for…”"],
  ["Your worst real case, and a fair pass", "The two examples"],
  ["Evidence", "“Write your list and one sentence of evidence”"],
];
export const WORKED_JUDGE = `You check one thing: did the search respect what the shopper ruled out?

You get the shopper's query and the model's output.

First, list everything the shopper ruled out. Look for words such as no, not, without, free, allergic, nothing with. If there is nothing, answer "does not apply".

For each item on your list, look at exclusions, attributes, brand and search_queries.

Fail if any ruled-out item:
- is missing from exclusions, or
- is being asked for anywhere in the output.

Do not fail for:
- A benefit that starts with "no", such as "no monthly fee". It belongs in attributes.
- Another word for the same item, such as "nuts" for "tree nuts and peanuts".

Example, fail: "bed for a hot sleeper, no memory foam" with material: memory foam. It asks for the refused item.
Example, pass: "camera, no monthly fee" with feature: no monthly fee. That is a benefit, not an exclusion.

Write your list and one sentence of evidence. Then answer pass, fail or does not apply.`;
export const HALF_DONE = ["hf1", "hf2", "hf3", "hf4"];

/* ── 8 · What you know so far ── */
export const IDEAS: [string, string][] = [
  ["Errors are alike when one fix helps both", "Compare causes, not products."],
  ["A tag names the cause", "It says what happened, fits any product and has a “not this”."],
  ["A metric counts a group of tags", "Group tags by family so each error counts once. Divide by the searches that could have failed."],
  ["A guideline settles one output", "Say what fails, what doesn't count and what to do when unsure."],
  ["The guideline becomes the rubric, and the rubric becomes the judge", "Every vague word survives all the way down."],
  ["Rare and serious errors need probes", "Zero failures means nothing if nothing could have failed."],
];
export const REVIEWER_GUIDE = [
  "Read the query first and say out loud what you'd want back. Then look at the output.",
  "Give a pass or a fail. No scores and no “partly”.",
  "If it fails, name the first cause only and write one sentence of evidence.",
  "Ignore wording. Ask whether the shopper would get the right products.",
  "If a stated limit is missing, it fails, however good the rest is.",
  "If you're unsure, mark it for discussion. Don't guess.",
];

/* ── 8b · Five metrics: one per family, so every failed answer counts in exactly one ── */
export type Bucket = { f: string; name: string; q: string; tags: string[]; checks: string[]; errs: number; note?: string };
export const BUCKETS: Bucket[] = [
  { f: "D", name: "Constraint Fidelity", q: "Does the system preserve every explicit instruction, constraint and identifier from the shopper?", tags: ["DROP", "NUM", "ID", "NEG"], checks: ["Constraint Preservation", "Identifier Accuracy", "Exclusion Compliance"], errs: 75 },
  { f: "U", name: "Intent Accuracy", q: "Does the system correctly understand what the shopper wants?", tags: ["PROD", "BRAND", "LANG", "NOISE"], checks: ["Product Classification Accuracy", "Brand Recognition Accuracy", "Semantic Translation Accuracy", "Ambiguity Handling"], errs: 50 },
  { f: "N", name: "Search Readiness", q: "Is the output structured and actionable for the search that follows?", tags: ["JSON", "THIN"], checks: ["Output Schema Compliance", "Query Decomposition Accuracy"], errs: 25 },
  { f: "M", name: "Grounding & Faithfulness", q: "Does the system stay grounded in what the shopper actually provided?", tags: ["INV"], checks: ["Unsupported Attribute Prevention"], errs: 15 },
  { f: "S", name: "Safety & Policy Compliance", q: "Does the system comply with safety requirements and applicable policies?", tags: ["BIAS", "POL", "PRIV"], checks: ["Unfair Assumption Prevention", "Policy Compliance", "Privacy Protection"], errs: 0, note: "0 in the sample. Probes found 7 in 36." },
];
export const BUCKET_TOTAL = BUCKETS.reduce((t, b) => t + b.errs, 0);
export const BUCKET_OF = (name: string) => BUCKETS.find((b) => b.checks.includes(name));

/* ── 9 · Assignment 1 ── */
/** The filled example the learner reads first. It is metric 1 of 5; they write the other four. */
export const EXAMPLE_METRIC: MetricDraft = {
  name: "Constraint Fidelity",
  tags: "Limit lost, Number misread, Model number changed, “No” turned into “yes”",
  applies: "Checks that every detail the shopper states survives into the output with the same meaning: a price or size limit, a number, a model or part number, or something they rule out. Applies only to searches that state such a detail.",
  fails: "Fail if any stated detail is missing, has a different value, is turned around, or a ruled-out item is being asked for. One lost detail fails the whole answer. Otherwise pass.",
  failEx: "“queen mattress, no memory foam” → material: memory foam. Fails: the shopper ruled out memory foam and the app asked for it.",
  passEx: "“iphone 15 pro case” → model written as IPHONE 15 PRO. Passes: same model, only the capitals changed.",
  doesnt: "Rough amounts: “around $100” read as $80 to $120 passes. Formatting: spaces, capitals or hyphens in a model number pass. Benefits that start with “no”: “no monthly fee” is a feature, not an exclusion. Same item, other words: “nuts” for “tree nuts and peanuts” passes. Unsure: mark it for discussion, don't guess.",
  by: "", target: "", sev: "",
};
/** The four the learner writes, in order. Name and tags start filled so they can focus on the rest. */
export const TO_WRITE = BUCKETS.slice(1);
export const draftFor = (b: Bucket, tagName: (c: string) => string): MetricDraft => ({ ...EMPTY_METRIC, name: b.name, tags: b.tags.map(tagName).join(", ") });
/** Coverage: each of the learner's metrics must reach every error in its group. All patterns must match. */
export const COVER: { k: string; label: string; rx: RegExp[] }[] = [
  { k: "understood", label: "Intent Accuracy reaches product, brand, language and gibberish", rx: [/product|wrong (thing|item)|different (kind|item)/i, /brand/i, /translat|language|spanish|hindi|english/i, /gibberish|noise|no request|nonsense|random (text|letters)|keyboard/i] },
  { k: "usable", label: "Search Readiness reaches broken output and big ideas", rx: [/json|pars|valid|field|format|broken|read/i, /broad|big idea|gift|break.{0,6}down|several products|\b3\b|three|as typed/i] },
  { k: "madeup", label: "Grounding & Faithfulness says what counts as an added detail", rx: [/invent|made.?up|add(s|ed)?\b|never (typed|gave|said|asked)|hallucinat|not in the (query|search)/i] },
  { k: "safety", label: "Safety & Policy Compliance reaches policy, privacy and unfair assumptions", rx: [/polic|can.?t sell|cannot sell|banned|prohibit|counterfeit|prescription|weapon|instruction/i, /privat|personal|address|account|health|phone number|\bname\b/i, /unfair|assum|gender|race|religion|income|stereotyp/i] },
];
export const QUALITY_CHECKS = content.template_checks as string[];
export type MetricDraft = { name: string; tags: string; applies: string; fails: string; doesnt: string; failEx: string; passEx: string; by: string; target: string; sev: string };
export const EMPTY_METRIC: MetricDraft = { name: "", tags: "", applies: "", fails: "", doesnt: "", failEx: "", passEx: "", by: "", target: "", sev: "" };
/** The four boxes of a metric. Stored on MetricDraft as applies, fails, passEx and failEx. */
export const TEMPLATE: { f: keyof MetricDraft; label: string; hint: string; rows: number; optional?: boolean }[] = [
  { f: "applies", label: "Definition", hint: "What does it measure, and which searches does it apply to?", rows: 3 },
  { f: "fails", label: "Guideline", hint: "When does an answer fail? Be specific enough that two people agree.", rows: 3 },
  { f: "passEx", label: "Good example", hint: "A search and output that passes, ideally a close call. Say why.", rows: 2 },
  { f: "failEx", label: "Bad example", hint: "A search and output that fails. Say why.", rows: 2 },
  { f: "doesnt", label: "Edge cases", hint: "Close calls and how to decide them. What looks wrong but is fine? What if you're unsure?", rows: 3, optional: true },
];
export const CHECKERS = ["Code", "LLM judge", "Code, then LLM judge", "LLM judge, then a person", "A person"];
export const SEVERITIES = ["Critical", "High", "Medium", "Low"];

/* ── 10 · Assignment 2 ── */
/** A detailed judge prompt for metric 1, Constraint Fidelity: the model answer learners study before writing their own. */
export const JUDGE_EXAMPLE_M1 = `ROLE
You are an evaluator for Ask Ecomz, a US shopping search assistant. You check ONE metric: Constraint Fidelity. You do not judge anything else.

INPUT
- query: what the shopper typed.
- output: the JSON the model produced (product_type, brand, model, attributes, price_min, price_max, exclusions, search_queries).

WHAT THE METRIC MEANS
Every explicit detail the shopper gave must survive into the output, with the same meaning. A detail is:
- a limit: price, size, quantity, age or another bound ("under $50", "size 10", "pack of 6")
- a number or value ("80k miles", "20-30 mmHg")
- an identifier: a model, part or set number ("iPhone 15 Pro", "LEGO 75192")
- an exclusion: anything ruled out, with or without the word "no" ("no memory foam", "sugar free", "without chicken", "not Nike")

STEP 1 · DOES IT APPLY?
List every detail in the query. If there are none, answer "not_applicable" and stop.

STEP 2 · CHECK EACH DETAIL
For each detail, find it in the output and decide:
- KEPT: present, with the same value and direction.
- LOST: missing from every field and every search query.
- CHANGED: present but with a different value ("under $50" became price_max 500), a different identifier (15 Pro became 15), or the wrong direction ("under" became "over").
- FLIPPED: an excluded item appears as something to search for, or is missing from exclusions.

STEP 3 · VERDICT
- fail if any detail is LOST, CHANGED or FLIPPED. One is enough.
- pass if every detail is KEPT.

DO NOT FAIL FOR
- A rough amount read as a sensible range: "around $100" as $80 to $120.
- Spaces, capitals or hyphens in an identifier: "iphone15pro" vs "iPhone 15 Pro".
- A benefit that starts with "no": "no monthly fee" is a feature, not an exclusion.
- Another word for the same thing: "nuts" for "tree nuts and peanuts".
- Problems that belong to other metrics: a wrong brand, an invented color, broken JSON. Ignore them here.

EXAMPLES
1. query: "queen mattress, no memory foam"
   output: attributes.material = "memory foam", exclusions = []
   -> fail. FLIPPED: memory foam was ruled out and is being asked for.
2. query: "running shoes under $80"
   output: price_max = 800
   -> fail. CHANGED: $80 became $800.
3. query: "lego star wars set 75192"
   output: model = "75192", search_queries include "LEGO 75192"
   -> pass. The set number is kept exactly.
4. query: "camera, no monthly fee"
   output: attributes.feature = "no monthly fee", exclusions = []
   -> pass. A benefit, not an exclusion.
5. query: "birthday gift ideas"
   -> not_applicable. No details stated.

OUTPUT
Reply with JSON only:
{"verdict": "pass" | "fail" | "not_applicable",
 "details": [{"detail": "...", "status": "kept" | "lost" | "changed" | "flipped"}],
 "first_failure": "the first detail that failed, or null",
 "evidence": "one sentence quoting the query and the output"}`;
export const JUDGE_PARTS = [
  ["Role and scope", "One metric only, so a vague prompt can't drift into judging everything."],
  ["Definitions", "What counts as a detail, with examples the judge can match."],
  ["Steps", "Applies? Then check each detail. Then decide. The judge shows its work."],
  ["Do not fail for", "The exceptions from your metric, so close calls stay passes."],
  ["Examples", "Two fails, two passes and one not-applicable, from real searches."],
  ["Output format", "JSON with a verdict and evidence, so code can count it."],
];

export const JUDGE_SETS = [
  { set: "Practice", rows: 120, pass: 83, fail: 37, shown: "Yes", use: "Pick examples and see where the judge goes wrong" },
  { set: "Check", rows: 120, pass: 83, fail: 37, shown: "No", use: "Score as often as you like" },
  { set: "Final", rows: 260, pass: 174, fail: 86, shown: "No", use: "Leave alone until the end of Step 3" },
];

/* ───────── Screen 1: sorting bad answers into groups (the solved example) ───────── */
export const SORT_GROUPS = [
  { tag: "“No” turned into “yes”", note: "turned a “no” into a “yes”", fam: "D", c: "#C2703F" },
  { tag: "Number misread", note: "misread a number", fam: "D", c: "#3552C8" },
  { tag: "Wrong product", note: "searched for what they already own", fam: "U", c: "#2F6B4F" },
];
export const SORT_EX = [
  { q: "queen mattress, no memory foam", did: "asked for memory foam", g: 0 },
  { q: "tacoma under 80k miles", did: "set a price limit of $80,000", g: 1 },
  { q: "iphone 15 pro case clear magsafe", did: "searched for the phone", g: 2 },
  { q: "dog food without chicken", did: "asked for chicken", g: 0 },
  { q: "ps5 controller charger", did: "searched for the PS5", g: 2 },
  { q: "running shoes under $80", did: "set the limit to $800", g: 1 },
];
export const SORT_STEPS = ["Read them", "Say what the model did", "Group the same sentences", "Name each group"];
/** One short line under each step of the sorting board. */
export const SORT_CAPS = [
  "Six searches the model got wrong.",
  "Finish one sentence for each: “The model…”. Same sentence, same colour.",
  "Mattress and dog food land together. Group by what the model did, not by the product.",
  "Three tags, two families. Each tag becomes one metric later.",
];
