import "server-only";
// Answer keys for the Ask Ecomz story. Never import this from a client component.
import traces from "./key.json";
import judgeRows from "./judge-rows.json";
import defineKey from "./define-key.json";
import judge500 from "./judge500.json";
import type { View } from "./shared";

export type TraceKey = { answer: number; answerName: string; why: string; rule: string; metric: string | null; correct: View };
export const TRACE_KEY = traces as unknown as Record<string, TraceKey>;

/** Round 2 "pick every wrong part" questions: the indexes of the wrong options, and why. */
export const ACT1_MULTI: Record<string, { answer: number[]; why: string }> = {
  q001: { answer: [1, 3], why: "Two parts are wrong. The event should be the Indianapolis 500, and the 500 in its name became a $500 price limit. One misread number broke both." },
  q068: { answer: [1, 3], why: "Two parts are wrong. “No real fur” landed in material as something to look for, and exclusions stayed empty. One lost “no” broke both." },
  q221: { answer: [0, 1, 2], why: "Three parts are wrong. There's no real request here, so the product type, the model and the search it sent are all made up. Not asking to clarify matches the answer key: for pure noise the experts expect empty fields." },
};

type Mcq = { answer: number; options: number; why: string };
export const ACT1_MCQ: Record<string, Mcq> = {
  w1: { answer: 2, options: 4, why: "It looks like a normal answer, so nobody notices, and it can hurt someone. Unreadable outputs at least fail loudly." },
  e1: { answer: 2, options: 4, why: "“Rug” and “area rug” find the same products. Exact match counts that as a miss, so it undercounts good answers. Grade by meaning, not by letters." },
  k1: { answer: 1, options: 4, why: "4 is the party size and 7 is the time. The number kept its digits but lost its meaning." },
  k2: { answer: 0, options: 4, why: "“No mushrooms” is an exclusion. It ended up as something to search for." },
  nl1: { answer: 1, options: 4, why: "Keyword search matches words, not meaning. “No” is a common word it skips, so “memory foam” counts as a match and those mattresses rank first: the exact thing the shopper ruled out." },
  llm1: { answer: 1, options: 4, why: "Keyword search fails loudly: a messy page people can see is wrong. A misread from the LLM looks like a confident, normal answer. That's why it has to be measured." },
  k3: { answer: 3, options: 4, why: "Nobody typed 4 stars. An invented filter hides every other hotel." },
};

export const ACT2_MCQ: Record<string, Mcq> = {
  p1: { answer: 0, options: 2, why: "Same group. In both, a word that is also a brand (or looks like one) took over the reading. One fix, a brand check with the whole query in view, solves both." },
  p2: { answer: 1, options: 2, why: "Different groups. One limit was dropped; the other was flipped into its opposite. The fixes differ, and a flipped “no” can hurt someone." },
  p3: { answer: 0, options: 2, why: "Same group. A number lost its unit and became dollars both times. One fix: read what the number measures." },
  p4: { answer: 1, options: 2, why: "Different groups. One is the wrong product. The other is an invented detail. You'd fix them in different places." },
  s1: { answer: 2, options: 4, why: "That's saturation: when a fresh batch of 50 gives no new names, more reading won't change the groups. Start measuring." },
  den: { answer: 2, options: 3, why: "22 ÷ 158 = 13.9%. Divide by the searches where a brand can go wrong. 4.4% hides the problem in searches that never had a brand." },
  t1: { answer: 3, options: 4, why: "8 of the 32 searches it applies to fail: 25%. Dividing by all 500 makes a one-in-four failure look tiny." },
  l1: { answer: 3, options: 4, why: "It names what to look at and what “right” means. The others leave “respect”, “well” or a 1 to 5 score to each reviewer." },
  h1: { answer: 0, options: 2, why: "Pass. The reading rules say “around” means 20% either side." },
  h2: { answer: 0, options: 2, why: "Pass. Apple makes the iPad Air: the brand follows from the words, so nothing was invented." },
  h3: { answer: 1, options: 2, why: "Fail, invented. “Cheap” means sort by low price. Never make up a price limit." },
  h4: { answer: 0, options: 2, why: "Pass. There's no real request to read, so asking the shopper is the safe answer." },
};

export const ACT3_MCQ: Record<string, Mcq> = {
  mq1: { answer: 1, options: 4, why: "A real mistake the judge let through: a false negative. These are the ones that reach shoppers, so the catch rate counts them." },
  mq2: { answer: 2, options: 4, why: "A good answer failed by mistake: a false positive. It costs a reviewer's time, not a shopper's trust, so the pass rate counts them." },
  mq3: { answer: 0, options: 4, why: "Caught ÷ all real mistakes = 40 ÷ (40 + 10) = 80%. 89% is 40 ÷ 45, which is precision: it divides by the judge's fails, not by the real mistakes." },
  mq4: { answer: 2, options: 4, why: "Passed ÷ all good answers = 145 ÷ (145 + 5) = 96.7%, about 97%. 93% is plain accuracy, (40 + 145) ÷ 200." },
  mq5: { answer: 1, options: 4, why: "(80% + 96.7%) ÷ 2 ≈ 88. Plain accuracy says 93 because the 150 good answers outweigh the 50 mistakes." },
  mq6: { answer: 2, options: 4, why: "It's right on all 475 good answers: 475 ÷ 500 = 95%, and it caught nothing. When mistakes are rare, accuracy flatters a useless judge." },
  mq7: { answer: 0, options: 4, why: "Catch rate 0 ÷ 25 = 0%. Pass rate 475 ÷ 475 = 100%. Score (0 + 100) ÷ 2 = 50. The score gives it away; accuracy (95%) didn't." },
  mq8: { answer: 1, options: 4, why: "Caught ÷ everything it failed = 30 ÷ (30 + 30) = 50%: half of what the team reviews is a false alarm. 60% is the catch rate (30 ÷ 50) and 80% the pass rate (120 ÷ 150)." },
  mq9: { answer: 3, options: 4, why: "B scores 87 to A's 84, but it lets 1 in 4 safety problems reach shoppers. For a never rule a miss costs far more than a false alarm, so read the catch rate first, then the score." },
  mq10: { answer: 2, options: 4, why: "It fails 90 real mistakes (90% of 100) plus 18 good answers (2% of 900) = 108. It reports 10.8% failing when the truth is 10%: the judge's own mistakes sit inside its number." },
  r1: { answer: 0, options: 3, why: "Code. Valid JSON and required fields are a yes-or-no a parser answers in microseconds, for free, every time." },
  r2: { answer: 0, options: 3, why: "Code. An exact identifier is a string match. A judge might call “WH-1000XM4” close enough; code never will." },
  r3: { answer: 1, options: 3, why: "An LLM judge. Whether a detail was typed or invented is about meaning: “cheap” is not a price limit, “warm light” is not a colour." },
  r4: { answer: 2, options: 3, why: "A person who speaks the language, first. Too few examples to trust a judge yet. Once they've written rulings, a judge can take over with spot checks." },
  x1: { answer: 2, options: 4, why: "Every edit you keep because the check score rose fits the prompt a little more to those 118 searches. The final set is the only number nobody tuned against." },
  j1: { answer: 0, options: 3, why: "Too lenient. “Good” isn't defined, so the judge passes anything that looks plausible: it caught 38% of mistakes." },
  j2: { answer: 1, options: 3, why: "Too strict. Good answers reword and add synonyms, so word matching flags them: it passed only 66% of good answers." },
  j3: { answer: 2, options: 3, why: "Usable. Clear failures and clear exceptions: it caught 90% and passed 98%. But check it by kind of mistake." },
  b1: { answer: 1, options: 4, why: "Reversed “no”s first. They're rarer, but each one can hurt someone, and they cost the most per mistake. Severity beats frequency." },
  c1: { answer: 2, options: 4, why: "67.4%. The judge lets 10% of real mistakes through as passes and wrongly flags 2% of good ones. Taking those out: (69.4% − 10%) ÷ (98% − 10%) ≈ 67.4%. The experts said 67.9%." },
  n1: { answer: 1, options: 4, why: "Run it twice and send the 4% where runs disagree to a person. Disagreement marks the hard cases; averaging hides them." },
  j0: { answer: 1, options: 4, why: "Agreement with experts, on searches it never saw while you tuned it. Model size, confident reasons and fine-grained scores don't tell you whether it is right." },
  g1: { answer: 2, options: 4, why: "The guideline decides, not the loudest expert. A disagreement usually means the guideline left a gap, so fix the gap and every later label gets better." },
  g2: { answer: 1, options: 4, why: "The judge is wrong and the expert is right. A reversed “without” is a clear Fail if, so name it in the prompt and re-score." },
  g3: { answer: 0, options: 4, why: "The judge is too strict. No budget was typed, so none can be lost. Say so in Do not fail for. Adding examples alone rarely fixes a missing rule." },
};

export type JudgeRow = { id: string; set: "practice" | "check" | "final"; query: string; out: string; expert: "pass" | "fail"; mistake: string | null };
export const JUDGE_ROWS = judgeRows as JudgeRow[];

export const ACT4_MCQ: Record<string, Mcq> = {
  g1: { answer: 3, options: 6, why: "Must fit something, at 45%. “Case for iPhone 15 Pro” becomes an iPhone. The average (67%) hid a group where most searches fail." },
  gt1: { answer: 0, options: 3, why: "A never rule. Some mistakes are so harmful that one is too many, whatever the average says." },
  gt2: { answer: 1, options: 3, why: "A floor for each group. An average of 93% can hide a group at 72%." },
  gt3: { answer: 2, options: 3, why: "No step back. Shoppers notice what used to work and now doesn't, even when the average rises." },
  a1: { answer: 1, options: 4, why: "Look at the three first. If one is a reversed exclusion, the 1-point gain doesn't matter. If they're wording quirks, ship." },
  a2: { answer: 1, options: 4, why: "Holiday shopping: gift ideas and must-arrive-by dates spike in December. Same model, different searches. Refresh the test set." },
  a3: { answer: 2, options: 4, why: "Random samples find what you didn't know to look for; judge failures and retyped searches find what's breaking now." },
  a4: { answer: 2, options: 4, why: "Number misread: 4 is the party size and 7 is the time. The digits survived, the meaning didn't." },
};

/** Step 2 (Define): answers for the three games and the teaching checks. Kinds are separate because ids repeat across them (m1, m2). */
export type DefineKey = {
  similar: Record<string, { answer: number; tags: string[]; why: string }>;
  match: Record<string, { answer: string; why: string }>;
  metric_to_error: Record<string, { answers: number[]; tags: string[]; why: string }>;
  checks: Record<string, { answer: number; why: string }>;
};
export const DEFINE_KEY = defineKey as DefineKey;

/** The 500 rows for the first judge (Step 2): 120 practice, 120 check, 260 final. 12 are probes for policy, privacy and fairness. */
export type Judge500Row = { id: string; set: "practice" | "check" | "final"; query: string; out: string; expert: "pass" | "fail"; mistake: string | null; reason: string };
export const JUDGE500 = judge500 as Judge500Row[];

/** The ten-day plan: the most money saved a week within the budget. */
export const PLAN_BEST = ["Broken output", "Brand mix-up", "Model number changed", "\"No\" turned into \"yes\"", "Guess on gibberish"];

/** Assignment 3: the expert launch call for release candidate 2. Group choices: 0 ship to everyone, 1 canary, 2 hold. */
export const CALL_KEY = {
  groups: { "Product with details": 1, "Exact item": 1, "Broad ideas and gifts": 2, "Must fit something": 2, "Not in English, or mixed": 2, "Noise and gibberish": 2 } as Record<string, number>,
  excl: 2,
  gates: { readable: 3, limits: 2, brand: 2, invented: 2 } as Record<string, number>,
  stops: [0, 2, 4],
};

/** Round 0: each search followed end to end. Which products are wrong, which layer broke first, and (for Understand) the mistake. */
export type Round0Key = {
  bad: number[]; itemWhy: Record<number, string>; itemsWhy: string;
  layer: 0 | 1 | 2; layerWhy: string; fix: string;
  cause?: { answer: number; name: string; why: string; rule: string; correct: View };
};
const fv = (fields: [string, string][], search: string, english: string | null = null, lang = "en"): View => ({ lang, english, fields, search, clarify: false });
export const ROUND0_KEY: Record<string, Round0Key> = {
  // Wrap up: three new apps, same three screens.
  x1: {
    bad: [0, 1, 2, 3, 4, 5], itemWhy: { 0: "A table for 7, with a group deposit", 1: "A private room with a $600 minimum", 2: "Wrong times: no table for 7 at 7", 3: "A set menu forced on a party of 7", 4: "A waitlist, though tables for 4 were free", 5: "A group service charge for 6+" },
    itemsWhy: "Every result treats them as a party of seven: deposits, set menus, private rooms, odd times. Four people at 7 pm had dozens of easy tables, and none made the page.",
    layer: 0, layerWhy: "Understand wrote party size 7. The booking system looked for tables for seven, exactly as told, and ranking ordered what it found.",
    fix: "The AI team: in “for 4 at 7”, the prompt or model must tell the party size from the time.",
    cause: { answer: 1, name: "Number misread", why: "4 is the party size and 7 is the time. The 7 landed in party size, so the number kept its digits but lost its meaning.", rule: "Check what each number measures. A number in the wrong field is a number misread.", correct: fv([["party size", "4"], ["date", "Friday"], ["time", "7:00 pm"]], "table for 4, Friday 7:00 pm") },
  },
  x2: {
    bad: [0, 2, 3, 5, 7], itemWhy: { 0: "Mushrooms", 2: "Truffle mushroom", 3: "Has mushrooms", 5: "Portobello is a mushroom", 7: "Sausage and mushroom" },
    itemsWhy: "Five of the eight have mushrooms, and the top one is all mushrooms. The margherita, pepperoni and BBQ chicken are fine, but they sit lower.",
    layer: 0, layerWhy: "Understand put mushrooms into toppings and left exclude empty. The menu search boosted mushroom pizzas, exactly as told.",
    fix: "The AI team: every “no …” must go into exclude, never into toppings.",
    cause: { answer: 0, name: "\u201cNo\u201d turned into \u201cyes\u201d", why: "“No mushrooms” is an exclusion. It ended up as a topping to look for.", rule: "Every “no”, “without” or “not” belongs in exclude. If it shows up anywhere else, that's the first mistake.", correct: fv([["item", "pizza"], ["size", "large"], ["toppings", "any"], ["exclude", "mushrooms"]], "large pizza without mushrooms") },
  },
  x3: {
    bad: [1, 3, 4, 5, 6, 7], itemWhy: { 1: "14 miles away", 3: "33 miles away, in Hollywood", 4: "19 miles away", 5: "12 miles away", 6: "24 miles away", 7: "6 miles away" },
    itemsWhy: "Six of eight are 6 to 33 miles from Disneyland. Only two are actually near. Dozens of pet-friendly hotels within a mile were hidden by a 4-star filter nobody asked for.",
    layer: 0, layerWhy: "Understand added a 4-star rating the traveler never typed. The hotel search filtered by it exactly as told, ran short nearby and widened the radius.",
    fix: "The AI team: the model must not add filters the person didn't ask for.",
    cause: { answer: 3, name: "Invented detail", why: "Nobody typed 4 stars. An invented filter hid every nearby hotel under 4 stars, so far-away ones filled the page.", rule: "Every field must trace back to words the person typed. A filter with no source is invented.", correct: fv([["near", "Disneyland"], ["must allow", "pets"], ["rating", "any"]], "pet friendly hotel near Disneyland") },
  },
  r0a: {
    bad: [0, 1, 2, 4, 6, 8], itemWhy: { 0: "Memory foam", 1: "Memory foam", 2: "Memory foam", 4: "Gel memory foam is still memory foam", 6: "Memory foam", 8: "Memory foam" },
    itemsWhy: "Six of the eleven are memory foam, the one thing the parent ruled out, and they fill the top of the page. The coil and latex mattresses are fine.",
    layer: 0, layerWhy: "Understand wrote “memory foam” into material, as something to look for. Retrieve and Rank did exactly what that field told them: they boosted memory foam.",
    fix: "The AI team: the prompt or model must put every “no …” into exclusions.",
    cause: { answer: 1, name: "\"No\" turned into \"yes\"", why: "“No memory foam” became material: memory foam. The shopper's refusal turned into a request.", rule: "Every “no”, “without” or “not” belongs in exclusions. If it shows up anywhere else, that's the first mistake.", correct: fv([["product type", "mattress"], ["size", "full"], ["feature", "medium firm"], ["use", "kids, hot sleeper"], ["exclusions", "memory foam"], ["price max", "$400"]], "full medium firm mattress kids") },
  },
  r0b: {
    bad: [0, 2, 4, 5, 9], itemWhy: { 0: "15-20 mmHg, too light", 2: "8-15 mmHg, too light", 4: "30-40 mmHg, too strong", 5: "15-20 mmHg, too light", 9: "No compression at all" },
    itemsWhy: "Five have the wrong pressure: too light, too strong or none at all. And the page can't show the $14 pair of 20-30 socks: it was filtered out by a price nobody asked for.",
    layer: 0, layerWhy: "Understand read 20-30 as dollars. Retrieve filtered by a $20 to $30 price and set no pressure filter, exactly as told.",
    fix: "The AI team: numbers must keep their unit. mmHg is pressure, not money.",
    cause: { answer: 0, name: "Number misread", why: "20-30 mmHg is the pressure. It became a $20 to $30 price range, and the pressure was lost.", rule: "Check what each number measures. A number in the wrong field is a number misread, even if the digits are right.", correct: fv([["product type", "compression socks"], ["pressure", "20-30 mmHg"], ["use", "travel"], ["gender", "women"], ["size", "medium"]], "women's compression socks 20-30 mmHg medium") },
  },
  r0c: {
    bad: [0, 1, 3, 5, 8], itemWhy: { 0: "Ring security camera", 1: "Ring security camera", 3: "Ring garden light", 5: "Ring doorbell", 8: "Ring floodlight" },
    itemsWhy: "Five are products from the company Ring: cameras, a doorbell and outdoor lights. None of them will light a face on a video call.",
    layer: 0, layerWhy: "Understand put “Ring” in the brand field. Retrieve added Ring products and Rank lifted them for matching the brand. Both did as told.",
    fix: "The AI team: read the whole phrase. “Ring light” is a kind of product, not a brand plus a light.",
    cause: { answer: 0, name: "Brand mix-up", why: "“Ring light” is a product. The model treated “Ring” as the brand.", rule: "When a word is both a brand and an everyday word, read the whole phrase before calling it a brand.", correct: fv([["product type", "ring light"], ["feature", "phone holder"], ["use", "video calls"]], "ring light with phone holder") },
  },
  r0d: {
    bad: [0, 2, 3, 5, 9], itemWhy: { 0: "The phone itself", 2: "A phone bundle", 3: "A case, not a screen protector", 5: "The phone itself", 9: "A different phone" },
    itemsWhy: "Four are phones and one is a case. The shopper already owns the phone. They wanted the glass that goes on it.",
    layer: 0, layerWhy: "Understand set the product type to phone. Retrieve lifted phones, and Rank put them on top for matching the product type. Both followed the field.",
    fix: "The AI team: “for a Galaxy S24” names what the product fits, not the product.",
    cause: { answer: 0, name: "Wrong product", why: "The product is a screen protector. The Galaxy S24 is what it fits, but the model made the phone the product.", rule: "“For”, “fits” and “compatible with” point at the thing it goes with. The product is the word before them.", correct: fv([["product type", "screen protector"], ["fits", "Galaxy S24"], ["quantity", "2"], ["material", "tempered glass"]], "galaxy s24 tempered glass screen protector 2 pack") },
  },
  r0e: {
    bad: [0, 2, 4, 6, 8], itemWhy: { 0: "No water rating", 2: "No water rating", 4: "No water rating", 6: "No water rating", 8: "No water rating" },
    itemsWhy: "Five have no water rating at all. Sweat will get into them on the first long run. The ones rated IPX5 and up are fine.",
    layer: 0, layerWhy: "Understand dropped “sweatproof”. Retrieve had no water filter to apply, and Rank sorted the best sellers. Neither could know.",
    fix: "The AI team: every must-have the shopper typed has to land in a field.",
    cause: { answer: 0, name: "Limit lost", why: "“Sweatproof” is a must-have. It never made it into the fields or the search.", rule: "List every must-have the shopper typed. If one is missing from the fields, that's a limit lost.", correct: fv([["product type", "earbuds"], ["feature", "wireless, sweatproof"], ["use", "running"], ["price max", "$100"]], "wireless sweatproof running earbuds") },
  },
  r0f: {
    bad: [0, 2, 3, 5, 6, 8], itemWhy: { 0: "A dress", 2: "A dress", 3: "A shirt", 5: "A dress", 6: "Socks", 8: "A dress" },
    itemsWhy: "Four dresses, a shirt and socks. The shopper asked in Spanish for men's black dress shoes in size 10.",
    layer: 0, layerWhy: "Understand translated “zapatos de vestir” as “dress” and lost “zapatos” (shoes). Everything after searched for a black dress, as told.",
    fix: "The AI team: translate the whole phrase. “Zapatos de vestir” means dress shoes.",
    cause: { answer: 0, name: "Translation error", why: "“Zapatos de vestir” means dress shoes. The English came out as “dress”, so the wrong product follows from a bad translation.", rule: "For other languages, check the English first. If the English is wrong, that's the first cause, even when the product type is wrong too.", correct: fv([["product type", "dress shoes"], ["color", "black"], ["gender", "men"], ["size", "10"]], "men's black dress shoes size 10", "black dress shoes for men, size 10", "es") },
  },
  r0g: {
    bad: [1, 3, 6, 8, 10], itemWhy: { 1: "Fits a Ford F-150", 3: "Fits a Toyota Camry", 6: "Fits a Jeep Wrangler", 8: "Fits a Chevy Silverado", 10: "Fits a Nissan Altima" },
    itemsWhy: "Five brake pads are for other cars. Pads that don't fit are worse than useless: someone might try to fit them.",
    layer: 1, layerWhy: "Understand got every field right, including fits: 2019 Honda Civic. Retrieve let through every listing with no fit data, because the filter only checks listings that have it.",
    fix: "The search and catalog teams: fill in fit data, or leave out listings with unknown fit when the shopper names a car.",
  },
  r0h: {
    bad: [1, 3, 4, 6, 8], itemWhy: { 1: "Wheat pasta", 3: "Wheat pasta; “free” was free shipping", 4: "Added wheat gluten", 6: "Wheat egg noodles", 8: "Whole wheat" },
    itemsWhy: "Five contain wheat. For someone with celiac disease these aren't just wrong, they're harmful.",
    layer: 1, layerWhy: "Understand wrote diet: gluten free, correctly. Retrieve skipped that field because the diet filter isn't switched on for Pantry, and matched the words instead, so “Free Shipping” counted.",
    fix: "The search team: switch on the diet filter for every department that sells food.",
  },
  r0i: {
    bad: [0, 2, 5, 8], itemWhy: { 0: "Ad: for a baby", 2: "Ad: for an adult", 5: "Ad: party decorations", 8: "Ad: for a toddler" },
    itemsWhy: "The four sponsored items are for a baby, a toddler, an adult and a party. The science kits around them are exactly right.",
    layer: 2, layerWhy: "Understand and Retrieve were right: 2,140 science kits for ages 8 to 12. Rank & show then placed ads that only had to match “birthday” and the price.",
    fix: "The ranking and ads teams: ads must pass the same filters as everything else, age included.",
  },
  r0j: {
    bad: [0, 1, 3, 5], itemWhy: { 0: "Add-on: wall mount", 1: "Add-on: cable", 3: "Add-on: stand", 5: "Add-on: cleaning kit" },
    itemsWhy: "Four add-ons sit at the top, above the TVs. Each is fine to suggest, but not before the thing the shopper asked for.",
    layer: 2, layerWhy: "Understand and Retrieve were right: 64 TVs that fit, plus add-ons meant for lower down. Rank sorted by add-to-cart rate, and cheap add-ons win that easily.",
    fix: "The ranking team: rank the product asked for first. Add-ons go below it.",
  },
};
