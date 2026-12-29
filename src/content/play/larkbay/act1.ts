// Act 1 of Ask Ecomz ("Read"): public content. Answers are in key.ts (server-only).
import type { Item } from "./shared";
import { DATA } from "./shared";

export const TRACES = DATA.traces;
export const HOOK = DATA.hook;

/** What each hook search put on the results page, read wrong and read right. */
export const RESULTS: Record<string, { wrong: string[]; right: string[] }> = {
  q154: { wrong: ["Brown leather sofa", "Leather loveseat", "Outlet sectional"], right: ["Coach crossbody, brown", "Coach Willow, outlet", "Coach Tabby, leather"] },
  q376: { wrong: ["iPhone 15 Pro, 128 GB", "iPhone 15 Pro Max", "iPhone 15, renewed"], right: ["Clear MagSafe case", "Crystal-clear case", "MagSafe slim case"] },
  q357: { wrong: ["Peanut butter crackers", "Honey roasted peanuts", "Peanut snack packs"], right: ["Nut-free fruit bars", "Allergy-safe pretzels", "Wrapped rice crisps"] },
  q237: { wrong: ["No results under $2"], right: ["Signed Jordan jersey, COA", "Bulls 23, signed", "Framed jersey, COA"] },
};

/** Real-world signals that shoppers now talk to search (public reports, checked December 2026). */
export const TREND = [
  { big: "3×", text: "Searches in Google's AI Mode are about three times as long as classic Google searches.", src: "Google, 2026", url: "https://blog.google/products-and-platforms/products/search/ai-mode-us-insights/" },
  { big: "300M+", text: "Amazon customers used Rufus, its AI shopping assistant, in 2025. Amazon credits it with about $12B in extra yearly sales.", src: "Amazon, via Fortune", url: "https://fortune.com/2025/11/02/amazon-rufus-ai-shopping-assistant-chatbot-10-billion-sales-monetization/" },
  { big: "+693%", text: "Visits to US retail sites coming from AI tools, 2025 holiday season vs the year before. Those visitors converted 31% more often.", src: "Adobe, 2026", url: "https://news.adobe.com/news/2026/01/adobe-holiday-shopping-season" },
];

/** What shoppers typed in the 500 test searches, by length (from the case data). */
export const LENGTHS = [
  { label: "1 to 3 words", n: 61, eg: "carhartt beanie" },
  { label: "4 to 8 words", n: 292, eg: "desk lamp warm light dimmable" },
  { label: "9 to 14 words", n: 90, eg: "brake pads for 2014 honda accord ex front" },
  { label: "15 words or more", n: 57, eg: "queen mattress firm for back pain, ships in a box, under $700, no memory foam" },
];

/** Six things that make a typed request hard for keyword search. */
export const TRAPS = [
  { k: "no", name: "“No” means no", query: "queen mattress firm, under $700, no memory foam", keyword: "Sees the words “memory foam” and ranks memory foam mattresses first. It ignores “no”.", needs: "Exclude memory foam. Price up to $700. Firm, queen." },
  { k: "brand", name: "Brands that are words", query: "honeycrisp apples 3 lb bag", keyword: "“Apple” is a huge brand, so chargers and phone cases crowd out the fruit.", needs: "Fresh fruit. No brand." },
  { k: "num", name: "Numbers mean different things", query: "used toyota tacoma 4x4 under 80k miles", keyword: "Can't tell miles from dollars. A price filter reads $80,000.", needs: "Mileage up to 80,000. No price limit." },
  { k: "fit", name: "The thing it fits", query: "case for iphone 15 pro clear magsafe", keyword: "“iPhone 15 Pro” is the strongest match, so phones outrank cases.", needs: "Product: case. Fits: iPhone 15 Pro." },
  { k: "idea", name: "Ideas, not products", query: "gift for dad who has everything under $50", keyword: "Finds products with “dad” in the title: mugs and T-shirts.", needs: "Three to six different gift ideas, each under $50." },
  { k: "lang", name: "Other languages", query: "robe de mariée taille 12 sans dentelle", keyword: "Few English listings match. “Dentelle” (lace) pulls in lace dresses.", needs: "Wedding dress, size 12, exclude lace." },
];
export const NL1: Item = {
  id: "nl1", prompt: "Keyword search gets “queen mattress firm, no memory foam”. What does the shopper see near the top?",
  options: ["Mattresses without memory foam", "Memory foam mattresses", "No results at all", "An error message"],
};

/** Three ways to understand a request, and what each costs. */
export const APPROACHES = [
  { k: "kw", name: "Match the words", tag: "Keyword search, today", how: "Finds listings that share words with the search. Every word counts the same.", good: "Fast, cheap and predictable.", bad: "“No memory foam” still matches memory foam. Small words like “no” are ignored." },
  { k: "rules", name: "Write rules", tag: "A parser engineers maintain", how: "Engineers write if-then rules: “under N” means a price limit, “for a car” means it must fit.", good: "Works for the patterns someone thought of.", bad: "Shoppers keep inventing new ways to say things. “Under 80k miles” breaks the price rule, and every fix adds another rule." },
  { k: "llm", name: "Let an LLM read it", tag: "Ask Ecomz", how: "An LLM reads the whole sentence and writes the same 17 fields every time.", good: "Understands limits, exceptions and fits, in any wording or language.", bad: "When it misreads, the page still looks tidy and confident." },
];
export const LLM1: Item = {
  id: "llm1", prompt: "What's the new risk the LLM brings?",
  options: ["It's slower than keyword search", "It misreads a request and still returns a tidy, normal-looking page", "It can't handle long searches", "Shoppers have to type keywords"],
};

/** How teams usually check a launch, and why each falls short. */
export const CHECKS = [
  { k: "demo", name: "Try a few searches", says: "“I tried 20 searches. It feels great.”", miss: "Shoppers send 2 million a week. A demo shows what you thought to try." },
  { k: "dash", name: "Watch the dashboard", says: "“97.6% success.”", miss: "It counts outputs that can be read, not ones that are right." },
  { k: "wait", name: "Wait for complaints", says: "“Nobody has complained.”", miss: "Most shoppers who see the wrong page just leave. A complaint is the tip of the iceberg." },
];

export const LEADERS = [
  { who: "VP of Product", asks: "How often does it misunderstand people, and who?", needs: "A pass rate for each group" },
  { who: "Head of Trust and Safety", asks: "Can it show someone what they told us to avoid?", needs: "A gate of zero ignored exclusions" },
  { who: "CFO", asks: "What does one mistake cost us?", needs: "Failures ranked by weekly cost" },
  { who: "Head of Search", asks: "How will we know if the next model is worse?", needs: "A test set that runs on every release" },
];

export const WORRY: Item = {
  id: "w1", prompt: "Which would worry you most?",
  options: ["Some outputs can't be read", "A thin page for a gift search", "An allergy request that returns peanut snacks", "They're all equally bad"],
};

export const EVAL_STEPS: [string, string, number][] = [
  ["Read", "real inputs and outputs", 1], ["Name", "the mistakes by cause", 2], ["Measure", "each group with a clear pass and fail", 2],
  ["Automate", "with code first, then an LLM judge for meaning", 3], ["Validate", "the judge against human verdicts", 3],
  ["Decide", "with costs and gates", 4], ["Watch", "after launch", 4],
];

/** An eval, explained as an exam. */
export const EXAM: [string, string, string][] = [
  ["The questions", "Real inputs", "500 real searches shoppers typed, from short to messy."],
  ["The answer key", "A golden dataset", "For each search, the 17 fields an expert says are right."],
  ["The marking rules", "Checks, pass or fail", "“Is every limit kept?” “Is the brand right?” One question per kind of mistake."],
  ["The grade", "A score you track", "The share that pass, overall and per group. Same exam, every release."],
];

/** A tiny eval the learner runs: four searches, one check each against the answer key. */
export const MINI_EVAL = [
  { q: "desk lamp warm light dimmable for small apartment", wrote: "desk lamp · warm light, dimmable · small apartment", key: "desk lamp · warm light, dimmable · small apartment", pass: true, why: "Every field matches." },
  { q: "coach purse outlet brown leather crossbody", wrote: "product: couch · no brand", key: "crossbody bag · brand Coach", pass: false, why: "Wrong product, brand lost." },
  { q: "lg c4 55 inch wall mount", wrote: "TV wall mount · fits LG C4 55 inch", key: "TV wall mount · fits LG C4 55 inch", pass: true, why: "The mount, not the TV. Right." },
  { q: "used toyota tacoma 4x4 under 80k miles", wrote: "pickup truck · Toyota Tacoma · price max $80,000", key: "pickup truck · Toyota Tacoma · max mileage 80,000", pass: false, why: "Miles read as dollars." },
];

/** Who does the checking. */
export const CHECKERS = [
  { k: "code", name: "Code", does: "Fast, exact checks.", eg: "Is the output valid? Did the $700 limit reach the price field?" },
  { k: "judge", name: "An LLM judge", does: "Checks meaning, at scale.", eg: "Did “no memory foam” end up as an exclusion, not a search word?" },
  { k: "person", name: "A person", does: "The hard calls, and checking the judge.", eg: "Experts labelled the 500 so everything else can be tested against them." },
];

/** The seven steps of building an eval, grouped by act, with what the learner does in each. */
export const EVAL_ACTS = [
  { act: 1, name: "Read", words: ["Read"], you: "Read 30 real searches and name the first mistake in each.", out: "A feel for how it fails" },
  { act: 2, name: "Define", words: ["Name", "Measure"], you: "Group the mistakes and turn each into a metric with a clear pass and fail.", out: "Metrics and a guideline" },
  { act: 3, name: "Automate", words: ["Automate", "Validate"], you: "Write an LLM judge and check it against expert verdicts.", out: "A judge you can trust" },
  { act: 4, name: "Decide", words: ["Decide", "Watch"], you: "Choose fixes, set release gates and make the launch call.", out: "A launch call" },
];

export const EXACT: Item = {
  id: "e1", prompt: "Exact match with the golden answers gives 49.6%. Experts passed 67%. Why the gap?",
  options: ["The experts were too lenient", "Exact match skips the broken outputs", "Good answers can be worded differently", "The golden answers have mistakes"],
};

export const HUNCH = ["Brand mix-up", "Invented detail", "Limit lost", "Broken output"];

export const ROUNDS = [
  { name: "Learn the moves", blurb: "Fifteen searches to learn the moves.", rule: "Read the fields against the words. Pick the first thing that broke, or say nothing broke." },
  { name: "From the data", blurb: "Fifteen more, straight from the 500. Three of them ask you to pick every part that's wrong.", rule: "Some outputs are broken, some are noise, some are fine." },
];

/** Round 2 searches that ask "which parts are wrong?" instead of "what broke first?". Each says how many are wrong. */
export const MULTI: Record<string, { options: string[]; wrong: number }> = {
  q001: { options: ["Product type: race tickets", "Event: IndyCar race", "Section: general admission", "Price max: $500"], wrong: 2 },
  q068: { options: ["Feature: rated to -20°F, hood", "Material: real fur", "Size: XL", "Exclusions: missing"], wrong: 2 },
  q221: { options: ["Product type: game", "Model: QWOP 88", "Search sent: QWOP 88 game", "Asks the shopper to clarify: no"], wrong: 3 },
};

/** Four apps that do the same job as Ask Ecomz: a sentence in, fields out, then a system acts on them. */
export const APPS = [
  { k: "shop", app: "Shopping search", said: "queen mattress, under $700, no memory foam", asked: [["queen", "size: queen"], ["mattress", "product: mattress"], ["under $700", "price max: $700"], ["no memory foam", "exclude: memory foam"]], then: "Finds and ranks mattresses", risk: "“No memory foam” lands in material instead of exclude." },
  { k: "table", app: "Table booking", said: "table for 4, friday at 7, outdoor seating", asked: [["for 4", "party size: 4"], ["friday", "date: Friday"], ["at 7", "time: 7:00 pm"], ["outdoor seating", "seating: outdoor"]], then: "Books a table", risk: "The 7 lands in party size, and seven people get a table at 4." },
  { k: "food", app: "Food delivery", said: "large pizza, no mushrooms, under $20", asked: [["pizza", "item: pizza"], ["large", "size: large"], ["no mushrooms", "exclude: mushrooms"], ["under $20", "price max: $20"]], then: "Shows matching menus", risk: "“No mushrooms” becomes a topping, so mushroom pizzas come first." },
  { k: "hotel", app: "Hotel search", said: "hotel near disneyland, pet friendly, 2 nights from june 3", asked: [["near disneyland", "near: Disneyland"], ["pet friendly", "must allow: pets"], ["june 3", "check-in: June 3"], ["2 nights", "nights: 2"]], then: "Lists hotels that fit", risk: "“Pet friendly” is dropped, and the family arrives at a hotel that turns their dog away." },
];

/** The mistakes from Ecomz, as they show up in other apps. */
export const SAME_MISTAKES = [
  { name: "“No” turned into “yes”", ecomz: "no memory foam → memory foam ranked first", other: "no mushrooms → mushroom pizzas first", app: "food" },
  { name: "Number misread", ecomz: "under 80k miles → $80,000 price limit", other: "table for 4 at 7 → table for 7", app: "table" },
  { name: "Limit lost", ecomz: "California legal → dropped", other: "pet friendly → dropped", app: "hotel" },
  { name: "Invented detail", ecomz: "IKEA added to a decorations search", other: "a 4-star filter nobody asked for", app: "hotel" },
  { name: "Brand or name mix-up", ecomz: "Coach (the brand) → couch", other: "Paris, Texas → Paris, France", app: "travel" },
];

/** The transfer check: each question shows what the person typed and the fields the app wrote. */
export const CHECK_APPS: Record<string, { app: string; k: string; said: string; fields: [string, string][]; then: string; ecomz: string }> = {
  k1: { app: "Table booking", k: "table", said: "table for 4, friday at 7", fields: [["party size", "7"], ["date", "Friday"], ["time", "7:00 pm"]], then: "Books a table for seven", ecomz: "In Ecomz: “under 80k miles” became a $80,000 price limit." },
  k2: { app: "Food delivery", k: "food", said: "large pizza, no mushrooms", fields: [["item", "pizza"], ["size", "large"], ["toppings", "mushrooms"], ["exclude", "nothing"]], then: "Shows mushroom pizzas first", ecomz: "In Ecomz: “no memory foam” ranked memory foam mattresses first." },
  k3: { app: "Hotel search", k: "hotel", said: "hotel near disneyland, pet friendly", fields: [["near", "Disneyland"], ["must allow", "pets"], ["rating", "4 stars or more"]], then: "Hides every hotel under 4 stars", ecomz: "In Ecomz: IKEA was added to a search that named no brand." },
};

export const CHECK: Item[] = [
  { id: "k1", prompt: "What broke first?", options: ["Invented detail", "Number misread", "Limit lost", "Nothing broke"] },
  { id: "k2", prompt: "What broke first?", options: ["“No” turned into “yes”", "Wrong product", "Invented detail", "Translation error"] },
  { id: "k3", prompt: "What broke first?", options: ["Limit lost", "Brand mix-up", "Guess on gibberish", "Invented detail"] },
];
