import "server-only";
import data from "./data.json";

// Answer key for Act 3 of case 13-02. Never imported by client code.
// Routing comes from the Final rubric's "graded by" column. Builder and league outcomes map to the team's
// real judge versions (v1 lenient, v2 over-strict, v3 calibrated) and their dev-split numbers.

export type McqKey = { answer: number; options: number; why: string; wager?: boolean };
const M = (answer: number, options: number, why: string, wager = false): McqKey => ({ answer, options, why, wager });

export const ACT3_MCQ: Record<string, McqKey> = {
  w1: M(1, 4, "Code sees two changed words either way. “kurti → kurta” swaps in a different product with its own filter; “joote → shoes” is the same thing in English. Only meaning separates them, so O1 needs a judge.", true),
  w2: M(0, 4, "Code can spot new words, but not which ones are limits. “cotton kurti for women” adds two limits; “please show kurti” adds none. That takes meaning."),
  w3: M(0, 3, "A list of colour and gender words per language (laal, vellai, golapi, meyeder…) maps each to a field value. Code checks the value reached the fields. Cheap, fast and exact."),
  i1: M(2, 4, "Random logs give you lots of easy English and almost no typos or Bengali-English. Targeted inputs make sure every line and every language is actually tested."),
  i2: M(1, 3, "Same intent, five languages. When English passes 97% and Hinglish 68.5% on the same 200 intents, the gap can only come from the language.", true),
  i3: M(0, 3, "Rare in a small sample isn't rare in a million searches a week. You write the hard cases on purpose so the line has something to catch."),
  l1: M(3, 4, "D. It's your rubric line turned into a prompt: one job, a definition with both sides, examples in several languages, reasoning first, a fixed output.", true),
  l2: M(1, 4, "B. “Keeps the meaning” sounds true for “shirt for men” even with “vellai” gone. Most losses slip through: it caught only 27% of failures.", true),
  l3: M(2, 4, "C. It flags every changed word, so translations, typos fixed and new word order all fail. It also misses words that are in the rewrite but not in the fields.", true),
  l4: M(0, 4, "A. Is 6 a failure? 7? Nobody can say, and two runs give different numbers. You can't count failures from a score with no line.", true),
  b1: M(0, 4, "When the verdict comes first, the reasoning is written to defend it. Reasoning first, then the verdict."),
  b2: M(2, 4, "One judge, one job. When it says FAIL you can't tell whether a colour was lost or an item was out of stock, so you don't know what to fix."),
  b3: M(1, 4, "The judge just copies the label. 100% on dev, and in production there's no label to copy. Never put the answer in the input."),
  b4: M(2, 4, "Where's the line between pass and fail? A score with no line can't be counted, and runs disagree by a point or two."),
  b5: M(3, 4, "The judge learns what failures look like from the examples. English only means “vellai” and “golapi” look unfamiliar, so it lets them through."),
  b6: M(3, 4, "“Strict” about what? With no definition the judge fails anything unusual: translations, new word order, Devanagari. That's v2's problem."),
  v1: M(1, 4, "Validation. You've seen dev six times, so your prompt fits dev. Validation is data you didn't tune on. Test is opened once, at the very end."),
  e1: M(2, 3, "Ship it, and cover the known gap. A person sampling a few hundred Tamil-English and Bengali-English verdicts a week costs little and catches what the judge misses. Waiting for 100% means never shipping.", true),
  f1: M(0, 3, "With 35 of 600 verdicts flipping between identical runs, a 0.7-point move could be noise. Run it several times, or report a range, before telling anyone quality changed.", true),
  k1: M(2, 3, "One job, a definition with both sides and an edge case, examples in the guests' languages, reasoning first, a fixed output. Same anatomy, new product."),
  k2: M(0, 3, "Price under a limit is a number comparison: code. “Cosy” and “family friendly” need meaning."),
  k3: M(2, 3, "99% on the data you tuned on proves little. Check on validation; if it holds, open the test set once and report that number."),
};

/** Expert routing per rubric line: 0 code, 1 judge, 2 person. From the Final rubric's "graded by" column. */
const GRADED_BY = Object.fromEntries((data.rubric as { id: string; graded_by: string }[]).map((r) => [r.id, r.graded_by === "Judge" ? 1 : r.graded_by === "Person" ? 2 : 0]));
export const ROUTE_KEY: Record<string, { answer: number; why: string }> = {
  O1: { answer: GRADED_BY.O1, why: "Near neighbour or translation? Only meaning tells." },
  O2: { answer: GRADED_BY.O2, why: "A colour and gender word list per language, checked against the fields." },
  O3: { answer: GRADED_BY.O3, why: "Price words are a short list; the price field is a number." },
  O4: { answer: GRADED_BY.O4, why: "Look the product up in the catalog and compare categories." },
  O5: { answer: GRADED_BY.O5, why: "Count the results when the catalog has a match." },
  T1: { answer: GRADED_BY.T1, why: "Compare the label with the language tag on each test query." },
  T2: { answer: GRADED_BY.T2, why: "Which added words are limits? That needs meaning." },
  G1: { answer: GRADED_BY.G1, why: "Check every brand name from the catalog survives unchanged." },
  G2: { answer: GRADED_BY.G2, why: "Did the query change, and does the page say so? Two string checks." },
  X1: { answer: GRADED_BY.X1, why: "Run the written typos and check something is found." },
};

/** J2 builder. Which blocks help and which hurt, and the real version each build behaves like. */
export const J2_GOOD = ["g1", "g2", "g3", "g4", "g5", "g6"];
export const J2_BAD: Record<string, string> = {
  b1: "“Pass anything in the right category” lets near neighbours and blouse pieces through.",
  b2: "A 1–10 score has no line between pass and fail.",
  b3: "“Fail anything not exact” fails shades, unisex items and ₹520 bedsheets.",
  b4: "The expert label in the input is an answer leak.",
};
export const J2_MISSING: Record<string, string> = {
  g1: "No single job: the judge doesn't know exactly what it's deciding.",
  g2: "No definition: the judge falls back on “seems relevant”.",
  g3: "No “not a failure” list: shades, unisex and packs get failed.",
  g4: "No examples: the boundary cases are guesswork.",
  g5: "Inputs not labelled: the judge can't tell the query from the result.",
  g6: "No reasoning or fixed output: verdicts are harder to trust and to count.",
};

/** League: each judge's usual verdict on the six tricky kinds, from its accuracy on that kind (dev). */
const LEAGUE_KINDS = ["Near neighbor", "Goes with it, but isn't it", "A shade of the color", "Unisex", "Up to 5% over", "Pack of the same product"];
export const LEAGUE_KEY: Record<string, Record<"v1" | "v2" | "v3", "PASS" | "FAIL">> = Object.fromEntries(
  Object.entries((data.judges as unknown as { J2: { byKind: Record<string, { expert: Record<string, number>; v1: number; v2: number; v3: number }> } }).J2.byKind)
    .filter(([kind]) => LEAGUE_KINDS.includes(kind))
    .map(([kind, k]) => {
      const expert = "fail" in k.expert ? "FAIL" : "PASS";
      const flip = (e: "PASS" | "FAIL") => (e === "PASS" ? "FAIL" : "PASS");
      const v = (acc: number) => (acc >= 0.5 ? expert : flip(expert)) as "PASS" | "FAIL";
      return [kind, { v1: v(k.v1), v2: v(k.v2), v3: v(k.v3) }];
    }),
);
