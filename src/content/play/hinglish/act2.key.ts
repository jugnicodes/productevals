import "server-only";

// Answer key for Act 2 of case 13-02. Never imported by client code.
// mcq: `answer` indexes the item's options. Rulings and levels come from the case workbook's Final rubric.

export type McqKey = { kind: "mcq"; answer: number; options: number; why: string; wager?: boolean };
const M = (answer: number, options: number, why: string, wager = false): McqKey => ({ kind: "mcq", answer, options, why, wager });

export const ACT2_MCQ: Record<string, McqKey> = {
  // Query surgeon
  s01: M(0, 3, "“laal” (red) vanished: the rewrite kept the type and the material only."),
  s02: M(0, 3, "“manjal” is Tamil for yellow. “pattu” (silk) survived; the colour didn't."),
  s03: M(2, 3, "“meyeder” is Bengali for women's. Colour and type survived; the gender didn't."),
  s04: M(2, 3, "“सस्ता” means cheap: a price word in Devanagari, silently dropped."),
  s05: M(0, 2, "Gulabi Gali is a brand, translated word by word into “pink lane”."),
  s06: M(0, 2, "“bachon ke liye” means for kids. Kids' shoes became just shoes."),
  s07: M(0, 3, "“affordable” is a price word. It's English, and it was still ignored."),
  s08: M(0, 3, "“pachai” is Tamil for green. “gents ku” survived as “for men”; the colour didn't."),
  s09: M(0, 2, "A jutti is its own product with its own filter. “golden shoes” changes the type."),
  s10: M(1, 2, "An orna is a dupatta. Turning it into a scarf swaps the product type; the colour was translated correctly."),
  // Merge or split
  m1: M(0, 3, "Both swap the named product for a near neighbour with its own filter. That's one mode (product type changes), whatever the department.", true),
  m2: M(1, 2, "Different modes. A wrong category searches the wrong shelf; a type change can happen on the right shelf. Keep them apart, or one hides the other.", true),
  m3: M(1, 2, "Different. Kaala Dhaga is a name; translating it is a brand failure. “hara” lost is a colour failure. Same word family, different fix.", true),
  m4: M(1, 3, "Name the cause. Zero results is what the shopper sees; reading mixed language as Hindi is what to fix. Naming by symptom hides the fix.", true),
  sat: M(2, 5, "New modes went 5, 1, 0. After batch 3 nothing new is appearing: that's saturation. All six modes showed up in the first 20 failures. Reading all 513 would cost days and teach you nothing new."),
  // Definition doctor
  dx1: M(2, 3, "Diagnosis: vague. “Good” means something different to every reviewer. The fix names exactly what to check and where: the rewrite and the fields."),
  dx2: M(0, 3, "Diagnosis: two things at once. Each reviewer judged a different half. One line, one check: the experts split this into O2 and O4."),
  dx3: M(1, 3, "Diagnosis: a scale. Reviewers rarely agree on a 3 vs a 4, and nobody can say which score is a failure. Pass or fail, with the exact condition."),
  dx4: M(0, 3, "Diagnosis: no boundary. Both sides need drawing: what counts as a failure, and what doesn't. This was the team's real v1, and why round-1 reviewers disagreed."),
  dx5: M(1, 3, "Diagnosis: too strict. It fails translations like joote → shoes. The fix draws the real line between a translation and a different product."),
  dx6: M(2, 3, "Diagnosis: English-only examples. Most price words that get lost here are Hinglish or Hindi, so reviewers can't tell whether they count."),
  // Levels (Final rubric `level`)
  "lv-O1": M(1, 3, "Must never, severity 3. Changing the product is a hard line: the shopper gets something else."),
  "lv-O2": M(0, 3, "Must, severity 3. Every colour and gender word has to survive."),
  "lv-O3": M(0, 3, "Must, severity 2. Price words have to reach the price field."),
  "lv-O4": M(0, 3, "Must, severity 2. The right shelf of the store."),
  "lv-T1": M(0, 3, "Must, severity 3. Mixed language must be labelled mixed."),
  "lv-G1": M(1, 3, "Must never, severity 3. Translating a brand removes it from the search."),
  // Edge-case court (Final rubric `edge_case_and_ruling`)
  c01: M(0, 2, "Pass. A translation of the same thing: the shopper wouldn't change a filter.", true),
  c02: M(1, 2, "Fail. The page filters on fields, so the colour filter won't be set.", true),
  c03: M(0, 2, "Pass. “value pack” is a product type, not a price word. No price is needed.", true),
  c04: M(1, 3, "Passes O4, fails O1. This is why O4 alone misleads.", true),
  c05: M(0, 3, "It passes O5 but fails O2 or O1. Results by themselves don't prove the query was understood.", true),
  c06: M(1, 3, "Either label passes. “kurta” is an English catalog word by now.", true),
  c07: M(1, 2, "Fail. Even though most kurtis are for women, the page has a filter for that: it's an added limit.", true),
  c08: M(0, 3, "Pass either way. The words are truly ambiguous, so neither reading is wrong.", true),
  c09: M(1, 2, "Fail. Even a certain correction should be shown. It costs one line.", true),
  c10: M(0, 3, "Judge by the rest of the query. With “wool” and “kids”, “sweater” is clearly meant.", true),
  // Reviewer room (adjudicated verdicts from All human labels, round 1)
  rv1: M(1, 2, "Fail. A kurti and a kurta sit on the same rack, but they have separate filters. A near neighbour with its own filter fails O1."),
  rv2: M(1, 2, "Fail. A shawl isn't a scarf; it has its own filter. “Similar product” is exactly what O1 rules out."),
  rv3: M(0, 2, "Pass on O1. The product is still a kurta. The brand being translated is a real failure, but it belongs to G1. One line checks one thing."),
  rv4: M(0, 2, "Pass. A different English word for the same product is a translation. “Not the word I'd use” is a preference, not a failure."),
  rv5: M(1, 2, "Fail, even though two of three reviewers said pass. A jhola isn't a handbag. The rubric decides, not the vote."),
  // Label queue
  q01: M(1, 7, "“neel” (blue) never reached the fields: colour lost."),
  q02: M(5, 7, "Safed Ghar is a brand, translated to “white house”."),
  q03: M(2, 7, "“saste wala” (the cheap one) set no price: price word ignored."),
  q04: M(3, 7, "The type is right (table fan), but it was sent to Clothing: wrong category."),
  q05: M(6, 7, "Type and gender both kept, right shelf: it passes."),
  q06: M(0, 7, "A lehenga isn't a skirt: product type changed (and the category followed it)."),
  q07: M(4, 7, "Bengali-English labelled Hindi, rewritten in Devanagari, zero results."),
  q08: M(1, 7, "“kids ku” (for kids) was lost. Age counts with gender here."),
  q09: M(6, 7, "A single English word like “jeans”: any language label is fine (T1's “doesn't count”), and the results are right."),
  q10: M(5, 7, "Neela Gagan is a brand, translated to “blue sky”."),
  // Dashboard autopsy
  a1: M(0, 3, "Only O4. One line out of ten.", true),
  a2: M(1, 3, "Right category, wrong product: “kurti → kurta” passes O4 and fails O1. A single-line dashboard hides every other failure.", true),
  k1: M(1, 4, "No boundary. Which dietary needs? Checked in the rewrite, the filters, the dish? What doesn't count?"),
  k2: M(0, 3, "One mode: a dietary limit the customer typed was lost or weakened. Name it by the cause, not the food."),
  k3: M(2, 3, "Binary, observable, with a boundary and a hard case ruled in advance."),
  a3: M(1, 3, "No. The labelled set was deliberately enriched with hard cases. Production rates are 2.1–5.6% per mode. Never read an enriched rate as a production rate.", true),
};

/** Sticky wall: each note's expert failure mode. */
export const WALL_MODE: Record<string, string> = {
  t01: "O3", t03: "G1", t04: "O1", t05: "T1", t06: "O4", t08: "O3", t09: "T1", t10: "O2", t13: "G1", t14: "O2", t18: "O2", t21: "G1", t23: "O1", t24: "O2",
  p1: "O4", p2: "O4", p3: "O2", p4: "O3", p5: "O1", p6: "T1",
};

/** File the notes: the pile order matches PILES in act2.ts. */
export const PILE_ORDER = ["O4", "T1", "O2", "O1", "O3", "G1"];
export const PILE_WHY: Record<string, string> = {
  O4: "The search went to the wrong shelf of the store, so the right products were never in reach.",
  T1: "The language was misread first, so everything after it went wrong. Zero results is the symptom; the misread language is the cause.",
  O2: "A colour or gender word the shopper typed never reached the filters.",
  O1: "A different product with its own filter was swapped in. It looks close, but it isn't what was asked for.",
  O3: "A price limit or a word like “budget” never reached the price field.",
  G1: "A brand name was translated as if it were ordinary words.",
};

/** Line builder (T1). */
export const BUILDER_KEY = {
  rule: 1, pass: 0, fail: 1, edge: 1,
  counts: ["p1", "p3", "p5"], doesnt: ["p2", "p4", "p6"],
  why: {
    rule: "The native-speaker label, with “mixed” allowed. Without “mixed”, every Hinglish query is forced into Hindi or English.",
    sort: "Mixed queries marked Hindi fail. A single English word, a pure Devanagari query marked Hindi, and “kurta” alone don't count.",
    pass: "“kaala kurta” is Hinglish: labelled mixed is the pass.",
    fail: "“karuppu shirt” is Tamil-English: labelled Hindi is the failure.",
    edge: "“kurta” alone: either label passes. It's an English catalog word by now.",
  },
  stress: { x1: "pass", x2: "fail", x3: "pass", x4: "pass", x5: "fail", x6: "pass" } as Record<string, "pass" | "fail">,
  phraseOf: { x2: "p3", x3: "p2", x4: "p6", x5: "p5", x6: "p4" } as Record<string, string>,
};
