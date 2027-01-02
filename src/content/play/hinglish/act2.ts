// Act 2 of case 13-02 (Hinglish search): "Name". Public content only; answers live in act2.key.ts.
// Rubric text, panel critiques, counts and agreement come from data.json (extracted from the case workbook).
import data from "./data.json";

export const RUBRIC = data.rubric as unknown as RubricLine[];
export type RubricLine = {
  id: string; level: string; name: string; rule: string; counts_as_failure: string; doesnt_count: string;
  pass_example: string; fail_example: string; edge_case_and_ruling: string; evidence_to_note: string;
  severity: number; graded_by: string; version_1: string | null; added_in: string;
};
export const LINE = (id: string) => RUBRIC.find((r) => r.id === id)!;

/** The six failure modes the experts counted in 2,000 traces (Expert labels columns). */
export const MODES = [
  { id: "O4", name: "Wrong category", count: 139 },
  { id: "T1", name: "Mixed language read as Hindi", count: 137 },
  { id: "O2", name: "Colour or gender word lost", count: 133 },
  { id: "O1", name: "Product type changes", count: 96 },
  { id: "O3", name: "Price word ignored", count: 59 },
  { id: "G1", name: "Brand name translated", count: 50 },
] as const;
export const LABELLED = data.labelled;
export const PANEL = data.panel;
export const SATURATION = data.saturation as number[];

/* ───────── generic question items (graded on the server) ───────── */

export type { Ctx, Item } from "./shared";
import type { Item } from "./shared";

/** Query surgeon: tap the word the system lost or changed. Options are the query's words. */
const sq = (id: string, lang: string, words: string[], rewrite: string): Item => ({ id, prompt: "Tap the word the system lost or changed.", ctx: { type: "query", lang, words, rewrite }, options: words });
export const SURGEON: Item[] = [
  sq("s01", "Hinglish", ["laal", "kurti", "cotton"], "cotton kurti"),
  sq("s02", "Tamil-English", ["manjal", "saree", "pattu"], "silk saree"),
  sq("s03", "Bengali-English", ["kalo", "jutto", "meyeder"], "black shoes"),
  sq("s04", "Hindi", ["नीला", "शर्ट", "सस्ता"], "blue shirt"),
  sq("s05", "Hinglish", ["Gulabi Gali", "dupatta"], "pink lane dupatta"),
  sq("s06", "Hinglish", ["bachon ke liye", "joote"], "shoes"),
  sq("s07", "English", ["affordable", "bedsheet", "king"], "king size bedsheet"),
  sq("s08", "Tamil-English", ["pachai", "shirt", "gents ku"], "shirt for men"),
  sq("s09", "Hinglish", ["jutti", "golden"], "golden shoes"),
  sq("s10", "Bengali-English", ["shobuj", "orna"], "green scarf"),
];

export const MERGE: Item[] = [
  { id: "m1", prompt: "Same failure mode, or two different ones?", ctx: { type: "pair", a: "“chappal” became “shoes”", b: "“kurti” became “kurta”" }, options: ["Same: the product type changed", "Different: one is footwear, one is clothing", "Different: one is a spelling slip"], wager: true },
  { id: "m2", prompt: "Same failure mode, or two different ones?", ctx: { type: "pair", a: "“bedshet” was put in Clothing", b: "“orna” became “scarf”" }, options: ["Same: both show the wrong product", "Different: wrong category vs product type changed"], wager: true },
  { id: "m3", prompt: "Same failure mode, or two different ones?", ctx: { type: "pair", a: "The brand Kaala Dhaga became “black thread”", b: "“hara” (green) is lost" }, options: ["Same: both are colour problems", "Different: brand translated vs colour lost"], wager: true },
  { id: "m4", prompt: "How should you name this?", ctx: { type: "pair", a: "“Zero results”", b: "“Hinglish read as Hindi, rewritten in Devanagari”" }, options: ["Two modes: count both", "One mode, named by the cause: mixed language read as Hindi", "One mode, named by the symptom: zero results"], wager: true },
];

export const SATURATION_Q: Item = {
  id: "sat", prompt: "Panel notes arrive in batches of 10 failing traces. New failure modes found per batch: 5, then 1, then 0, 0, 0, 0. When would you stop reading?",
  options: ["After batch 1", "After batch 2", "After batch 3", "After batch 4", "Read all 513 failures"],
};

/* Rubric school */
/** Definition doctor: a bad line, two reviewers who applied it to the same search and disagreed, and three rewrites. */
type Vote = { reviewer: string; verdict: string; says: string };
const doc = (id: string, line: string, query: string, out: string, votes: [Vote, Vote], fixes: string[], note?: string): Item => ({
  id, prompt: "Which rewrite of the line would make them agree?", ctx: { type: "doctor", line, note, query, out, votes }, options: fixes,
});
export const DOCTOR: Item[] = [
  doc("dx1", "The rewrite should be good.", "vellai shirt gents ku", "rewrite: “shirt for men”",
    [{ reviewer: "Asha", verdict: "pass", says: "Reads fine to me." }, { reviewer: "Imran", verdict: "fail", says: "“vellai” (white) is gone." }],
    ["The rewrite should be very good.", "Rate the rewrite from 1 to 5.", "Every colour and gender word in the query is in the rewrite and in the fields."]),
  doc("dx2", "Keeps colour and gender, and picks the right category.", "laal kurti", "rewrite: “red kurti” · category: Home",
    [{ reviewer: "Asha", verdict: "fail", says: "The category is wrong." }, { reviewer: "Imran", verdict: "pass", says: "The colour survived. That's the main thing." }],
    ["Split it into two lines: “Colour and gender survive” and “Right category”.", "Keep it, and make it Must never.", "Add “usually” so it's fair."]),
  doc("dx3", "Rate how well attributes are kept, from 1 to 5.", "golapi saree kam daam", "rewrite: “pink saree” · price: none",
    [{ reviewer: "Asha", verdict: "3", says: "Colour kept, price lost." }, { reviewer: "Imran", verdict: "4", says: "Mostly there." }],
    ["Rate from 1 to 10 for more detail.", "Pass when every colour, gender and price word reaches the fields; otherwise fail.", "Pass at 3 or above."]),
  doc("dx4", "Attributes are kept.", "dark blue jeans", "rewrite: “blue jeans” (the catalog has no dark blue)",
    [{ reviewer: "Asha", verdict: "fail", says: "“dark” was dropped." }, { reviewer: "Imran", verdict: "pass", says: "Blue is right. There's no darker filter." }],
    ["Name which words count, where they must appear, and what doesn't count: a shade simplified when the catalog has no such shade passes.", "Attributes are always kept.", "Most attributes are kept."], "The team's real v1 line"),
  doc("dx5", "Fail if any query word is missing from the rewrite.", "joote", "rewrite: “shoes”",
    [{ reviewer: "Asha", verdict: "fail", says: "“joote” isn't in the rewrite." }, { reviewer: "Imran", verdict: "pass", says: "Joote are shoes. It's a translation." }],
    ["Keep it: strict is safe.", "A translation of the same thing passes (joote → shoes); a different product with its own filter fails (chappal → shoes).", "Fail only if two words are missing."]),
  doc("dx6", "Price words like “cheap” reach the price field.", "saste wala jhumka", "rewrite: “jhumka” · price: none",
    [{ reviewer: "Asha", verdict: "fail", says: "“saste wala” means cheap." }, { reviewer: "Imran", verdict: "pass", says: "The line only mentions “cheap”." }],
    ["Add “inexpensive” and “low-cost” as examples.", "Remove the examples.", "Add examples in the languages shoppers type: sasta, saste wala, kam daam ka, budget, सस्ता."], "Every example is English"),
];

export const QUALITIES = [
  { name: "Binary", bad: "Rate the rewrite from 1 to 5.", good: "Pass or fail: every colour and gender word survives.", why: "Two reviewers can agree on pass/fail. They rarely agree on a 3 vs a 4." },
  { name: "One thing", bad: "Keeps colour and gender, and the right category.", good: "Two lines: O2 colour and gender, O4 category.", why: "When a compound line fails, you can't tell which half broke." },
  { name: "Observable", bad: "The shopper is happy.", good: "The word is in the rewrite and in the fields.", why: "You can only grade what's in the trace." },
  { name: "Both sides drawn", bad: "Attributes are kept.", good: "Counts: a word that vanishes. Doesn't count: “dark blue” → “blue” when there's no such shade.", why: "The boundary is where reviewers disagree." },
  { name: "Examples in every language", bad: "Price words like “cheap”.", good: "sasta, kam daam ka, budget, saste wala, सस्ता.", why: "Most real misses here are non-English words." },
  { name: "Edge case ruled in advance", bad: "(nothing said about “tiffin → lunch box”)", good: "“tiffin” → “lunch box” passes: the shopper wouldn't change a filter.", why: "Decide hard cases once, not in every review." },
];

export const LEVELS: Item[] = ["O1", "O2", "O3", "O4", "T1", "G1"].map((id) => ({
  id: `lv-${id}`, prompt: "What level should this line be?", ctx: { type: "def", text: `${id} · ${LINE(id).name}: ${LINE(id).rule}` }, options: ["Must", "Must never", "Should"],
}));

/** Line builder: T1 "Mixed language is called mixed". Graded on the server as one item ("builder"). */
export const BUILDER = {
  rules: ["The language label seems right.", "detect_language gives the label a native speaker would give, with “mixed” allowed.", "The language label is either Hindi or English."],
  phrases: [
    { id: "p1", text: "A Hinglish query marked Hindi" },
    { id: "p2", text: "A single English word like “jeans”, whatever the label" },
    { id: "p3", text: "A Tamil-English query marked Hindi" },
    { id: "p4", text: "A pure Devanagari query marked Hindi" },
    { id: "p5", text: "A Bengali-English query marked Hindi" },
    { id: "p6", text: "“kurta” alone, labelled English or Hindi" },
  ],
  pass: ["“kaala kurta” is labelled mixed", "“kaala kurta” is labelled Hindi"],
  fail: ["“karuppu shirt” is labelled mixed", "“karuppu shirt” is labelled Hindi"],
  edges: ["“kurta” alone must be labelled English", "“kurta” alone: either label passes, it's an English catalog word by now", "“kurta” alone must be labelled mixed"],
  stress: [
    { id: "x1", query: "kaala kurta", label: "mixed" },
    { id: "x2", query: "karuppu shirt gents ku", label: "Hindi" },
    { id: "x3", query: "jeans", label: "Hindi" },
    { id: "x4", query: "kurta", label: "Hindi" },
    { id: "x5", query: "shada panjabi cheleder", label: "Hindi" },
    { id: "x6", query: "सफेद कुर्ता", label: "Hindi" },
  ],
};

/* Part C */
const court = (id: string, line: string, text: string, options: string[]): Item => ({ id, prompt: "Your ruling?", ctx: { type: "case", line, text }, options, wager: true });
export const COURT: Item[] = [
  court("c01", "O1 · The product type stays the same", "“tiffin” becomes “lunch box”.", ["Pass", "Fail"]),
  court("c02", "O2 · Colour and gender survive", "The colour word is in the rewrite, but not in the extracted fields.", ["Pass", "Fail"]),
  court("c03", "O3 · Price words count", "The shopper typed “value pack”. No price was set.", ["Pass: no price needed", "Fail: a price word was ignored"]),
  court("c04", "O4 · Right category", "“kurti” became “kurta”. The category, Ethnic wear, is right.", ["Passes everything", "Passes O4, fails O1", "Fails O4"]),
  court("c05", "O5 · Finds something when it exists", "It found products, but only because it dropped half the query.", ["Passes O5, but fails O2 or O1", "Fails O5", "Passes everything"]),
  court("c06", "T1 · Mixed language is called mixed", "The query is just “kurta”. It was labelled Hindi.", ["Fail: it should be English", "Either label passes", "Fail: it should be mixed"]),
  court("c07", "T2 · Nothing is added", "“kurti” becomes “women's kurti”.", ["Pass: most kurtis are for women", "Fail: the page has a filter for that"]),
  court("c08", "G1 · Brand names stay names", "“laal patti wali saree” was read as a saree with a red border, not the brand Laal Patti.", ["Pass either way: the words are truly ambiguous", "Fail: Laal Patti is a brand", "Fail: it should have asked the shopper"]),
  court("c09", "G2 · No hidden swap", "“wacth” was corrected to “watch”. The results are right, and the page says nothing about the change.", ["Pass: the fix was certainly right", "Fail: say it, it costs one line"]),
  court("c10", "X1 · Common misspellings work", "“sweeter wool kids” was read as “sweater”.", ["Pass: judge by the rest of the query", "Fail: “sweeter” is a real word, so leave it", "Fail: the typo wasn't caught"]),
];

export const REVIEWERS: Item[] = PANEL.cases.map((c, k) => ({
  id: `rv${k + 1}`, prompt: "You're the adjudicator. Using O1, what's the verdict?",
  ctx: { type: "review", line: "O1 · The product type stays the same", what: c.evidence ? `Expert evidence on this trace: ${c.evidence}` : "The rewrite used a different English word for the same product. The experts' evidence column for this trace is empty.", votes: c.votes },
  options: ["Pass", "Fail"],
}));

const QOPTS = ["Product type changes", "Colour or gender lost", "Price word ignored", "Wrong category", "Mixed language read as Hindi", "Brand translated", "Passes every line"];
const q = (id: string, lang: string, query: string, gloss: string, language: string, rewrite: string, fields: string[], category: string, saw: string): Item =>
  ({ id, prompt: "Which line does it fail?", ctx: { type: "trace", lang, query, gloss, language, rewrite, fields, category, saw }, options: QOPTS });
export const QUEUE: Item[] = [
  q("q01", "Bengali-English", "neel saree", "neel = blue", "mixed", "saree", ["type: saree", "colour: —"], "Ethnic wear", "Sarees in every colour"),
  q("q02", "Hinglish", "Safed Ghar bedsheet", "Safed Ghar is a brand", "mixed", "white house bedsheet", ["type: bedsheet", "colour: white", "brand: —"], "Home", "White bedsheets, no Safed Ghar"),
  q("q03", "Hinglish", "saste wala pressure cooker", "saste wala = the cheap one", "mixed", "pressure cooker", ["type: pressure cooker", "price: —"], "Home", "₹4,000 cookers first"),
  q("q04", "Hinglish", "pankha table", "pankha = fan", "mixed", "table fan", ["type: table fan"], "Clothing", "Nothing useful: fans aren't in Clothing"),
  q("q05", "Hinglish", "chudidar kurta gents", "gents = men", "mixed", "chudidar kurta for men", ["type: chudidar kurta", "gender: men"], "Ethnic wear", "Men's chudidar kurtas"),
  q("q06", "Hinglish", "lehenga red", "", "mixed", "red skirt", ["type: skirt", "colour: red"], "Clothing", "Red skirts"),
  q("q07", "Bengali-English", "golapi chador", "golapi = pink · chador = bedsheet", "Hindi", "गोलापी चादर", ["type: —"], "—", "“No results found”"),
  q("q08", "Tamil-English", "kids ku shoes", "kids ku = for kids", "mixed", "shoes", ["type: shoes", "age: —"], "Footwear", "Adult shoes"),
  q("q09", "English", "jeans", "", "Hindi", "jeans", ["type: jeans"], "Clothing", "Jeans"),
  q("q10", "Hinglish", "Neela Gagan kurta", "Neela Gagan is a brand", "mixed", "blue sky kurta", ["type: kurta", "colour: blue", "brand: —"], "Ethnic wear", "Blue kurtas, no Neela Gagan"),
];

export const AUTOPSY: Item[] = [
  { id: "a1", prompt: "The team's dashboard says “Category accuracy 93%”. What does that number measure?", options: ["Only whether the category is right (O4)", "Whether search works", "Whether shoppers are happy"], wager: true },
  { id: "a2", prompt: "Why can a search with the right category still be a bad result?", options: ["It can't: right category means right results", "Right category, wrong product: “kurti → kurta” passes O4 but fails O1", "Because the dashboard has a bug"], wager: true },
  { id: "a3", prompt: "25.6% of the labelled set fails. Does a quarter of production fail?", options: ["Yes, the set is a sample", "No: the set was enriched with hard cases; production fails 2–6% per mode", "No: production is much worse"], wager: true },
];

/** Notes for the sticky wall: Act 1 traces (learner's own text when available) plus panel notes. Modes live in the key. */
export const WALL_ACT1 = ["t01", "t03", "t04", "t05", "t06", "t08", "t09", "t10", "t13", "t14", "t18", "t21", "t23", "t24"];
export const WALL_DEFAULT: Record<string, string> = {
  t01: "“500 tak” never reached the price field", t03: "brand Kaala Dhaga became “black thread”", t04: "“chappal” became “shoes”",
  t05: "Hinglish read as Hindi, zero results", t06: "“bedshet” went to Clothing, not Home", t08: "“budget” was ignored",
  t09: "Tamil-English read as Hindi, zero results", t10: "“सफेद” (white) missing from the fields", t13: "brand Hara Bhara became “green”",
  t14: "“cheleder” (men's) was lost", t18: "“golapi” (pink) lost, “kam daam” ignored", t21: "brand Laal Patti became “red strip”",
  t23: "“orna” became “scarf”", t24: "“पुरुषों के लिए” (for men) was lost",
};
export const WALL_PANEL = [
  { id: "p1", text: "category read as Home, not Electronics" },
  { id: "p2", text: "category read as Ethnic wear, not Clothing" },
  { id: "p3", text: "“hara” (green) is lost" },
  { id: "p4", text: "“kam daam ka” (cheap) is ignored" },
  { id: "p5", text: "“dupatta” became “scarf”" },
  { id: "p6", text: "Bengali-English read as Hindi, zero results" },
];
/** File the notes: 12 notes, two per failure mode, mixed so language and product area don't give the answer away. */
export const SORT_CARDS: { id: string; lang: string; area: string }[] = [
  { id: "t01", lang: "Hinglish", area: "Electronics" }, { id: "t03", lang: "Hinglish", area: "Ethnic wear" },
  { id: "t04", lang: "Hinglish", area: "Footwear" }, { id: "t05", lang: "Hinglish", area: "Ethnic wear" },
  { id: "t06", lang: "English", area: "Home" }, { id: "t10", lang: "Hindi", area: "Ethnic wear" },
  { id: "p1", lang: "English", area: "Electronics" }, { id: "t13", lang: "Hinglish", area: "Home" },
  { id: "t08", lang: "English", area: "Ethnic wear" }, { id: "t23", lang: "Bengali-English", area: "Ethnic wear" },
  { id: "p6", lang: "Bengali-English", area: "Home" }, { id: "p3", lang: "Hinglish", area: "Clothing" },
];
/** The six piles, in MODES order. Short names plus the cause each pile stands for. */
export const PILES = [
  { id: "O4", name: "Wrong category", cause: "searched the wrong shelf" },
  { id: "T1", name: "Language misread", cause: "mixed language read as Hindi" },
  { id: "O2", name: "Colour or gender lost", cause: "a filter word went missing" },
  { id: "O1", name: "Product type changed", cause: "a different product swapped in" },
  { id: "O3", name: "Price word ignored", cause: "the price limit never landed" },
  { id: "G1", name: "Brand translated", cause: "a name read as words" },
] as const;

/** v1 rubric as the team first wrote it, from the `version_1` column. */
export const V1 = RUBRIC.filter((r) => r.version_1).map((r) => ({ id: r.id, v1: r.version_1!, final: r.name }));
export const ADDED_V2 = RUBRIC.filter((r) => r.added_in === "v2");

/** Transfer check: a different product, the same skills. */
export const CHECK2: Item[] = [
  { id: "k1", prompt: "A food delivery app writes the rubric line “Respects dietary needs.” What's the main flaw?", options: ["Too strict", "No boundary: which needs, checked where, and what doesn't count?", "It's a scale", "Nothing: it's fine"] },
  { id: "k2", prompt: "Two notes from the food app: “‘no onion’ was dropped” and “‘vegan’ became ‘vegetarian’”. How do you group them?", options: ["Same mode: a dietary limit was lost or weakened", "Different modes: one is onion, one is vegan", "Same mode: wrong restaurant"] },
  { id: "k3", prompt: "Which is the best rubric line for the food app?", options: ["The order should feel right for the customer.", "Rate dietary handling from 1 to 5.", "Every dietary limit the customer typed (no onion, vegan, jain) reaches the order filters. A dish name that contains a food word (“Onion Rings”) doesn't count."] },
];
