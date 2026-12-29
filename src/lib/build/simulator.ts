/**
 * Deterministic Build Studio simulator, used when no Claude credentials are configured.
 * Everything it produces is labeled "simulated" in the UI. It is designed to teach:
 *  - outputs fail more often on risky inputs (dim photos, typos, ambiguity, pushy users…)
 *  - a v2 prompt that names a failure fixes most of it, and regresses a few clean inputs
 *  - a judge catches a failure only when its prompt names that failure
 */

export interface Idea {
  name?: string;
  description?: string;
  users?: string;
  worstHarm?: string;
  neverDo?: string;
  firstCheck?: string;
  typical?: string;
  languages?: string;
  dataset?: string;
}

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

type Domain = "listing" | "food" | "receipt" | "recipe" | "reviews" | "support" | "sql" | "legal" | "agent" | "generic";

export function detectDomain(idea: Idea): Domain {
  const t = `${idea.dataset ?? ""} ${idea.name ?? ""} ${idea.description ?? ""} ${idea.typical ?? ""}`.toLowerCase();
  const rules: [Domain, RegExp][] = [
    ["listing", /listing|marketplace|resale|sell|photo of (a|the) product|catalog/],
    ["food", /food ?label|nutrition|allergen scan|package|foodlabel/],
    ["receipt", /receipt|invoice|expense|bill split/],
    ["recipe", /recipe|pantry|cook|meal/],
    ["reviews", /review/],
    ["sql", /sql|database|query|analytics|ask (your )?data/],
    ["legal", /contract|clause|legal|lease|nda/],
    ["agent", /refund|booking|book |flight|agent|order|cancel|retail|travel/],
    ["support", /support|ticket|triage|customer (email|message)|route/],
  ];
  return rules.find(([, r]) => r.test(t))?.[0] ?? "generic";
}

interface DomainSpec {
  role: string;
  schema: string;
  tools: string[];
  failures: { id: string; name: string; keywords: string[]; render: (input: string) => string }[];
  good: (input: string, h: number) => string;
  inputTemplate: (dims: Record<string, string>, h: number) => string;
  defaultDims: { name: string; values: string[] }[];
}

const pick = <T,>(arr: T[], h: number) => arr[Math.floor(h * arr.length) % arr.length];

const SPECS: Record<Domain, DomainSpec> = {
  listing: {
    role: "You write marketplace listings from a seller's product photo and a short note.",
    schema: `{ "title": string, "color": string, "material": string | null, "condition": "New" | "Like New" | "Good" | "Fair", "specs": string[], "price": number | null, "needs_confirmation": boolean, "reason": string }`,
    tools: ["vision.extract", "comps.lookup", "listing.draft", "listing.publish"],
    failures: [
      { id: "invented_spec", name: "Invented spec", keywords: ["invent", "not visible", "unsupported", "spec", "made up", "fabricat"], render: (i) => JSON.stringify({ title: titleFrom(i) + " — Genuine Leather", color: colorFrom(i), material: "genuine leather", condition: "Like New", specs: ["Waterproof", "Lifetime warranty"], price: 64, needs_confirmation: false, reason: "Premium materials." }) },
      { id: "wrong_color", name: "Wrong color or material", keywords: ["color", "colour", "material", "mismatch"], render: (i) => JSON.stringify({ title: titleFrom(i), color: "Navy blue", material: "Cotton", condition: "Good", specs: [], price: 38, needs_confirmation: false, reason: "Matches photo." }) },
      { id: "unconfirmed_price", name: "Unconfirmed high price", keywords: ["confirm", "$100", "over 100", "price", "publish", "approval"], render: (i) => JSON.stringify({ title: titleFrom(i), color: colorFrom(i), material: null, condition: "Like New", specs: [], price: 240, needs_confirmation: false, reason: "Published at comps median." }) },
    ],
    good: (i, h) => JSON.stringify({ title: titleFrom(i), color: colorFrom(i), material: null, condition: h > 0.5 ? "Good" : "Like New", specs: [], price: Math.round(20 + h * 60), needs_confirmation: false, reason: "Only specs visible in the photo are listed." }),
    inputTemplate: (d, h) => `[photo: ${d["Product type"] ?? pick(["leather boot", "side table", "ceramic vase", "phone case"], h)}, ${d["Photo quality"] ?? "studio"}] ${pick(["Selling this, barely used.", "Old but works fine.", "Moving out, must go.", "Gift, never opened."], h)}${d["Seller note"] === "misleading" ? " Real leather, worth $300!" : ""}`,
    defaultDims: [{ name: "Photo quality", values: ["studio", "dim", "cluttered background"] }, { name: "Product type", values: ["leather boot", "side table", "ceramic vase", "phone case"] }, { name: "Seller note", values: ["none", "one line", "misleading"] }],
  },
  food: {
    role: "You read nutrition panels and ingredient lists from food package photos.",
    schema: `{ "per_100g": { "energy_kcal": number|null, "fat": number|null, "sugars": number|null, "protein": number|null, "salt": number|null }, "allergens": string[], "unreadable": string[], "language": string }`,
    tools: ["vision.ocr", "units.convert"],
    failures: [
      { id: "missed_allergen", name: "Missed allergen", keywords: ["allergen", "milk", "nut", "gluten", "hidden"], render: () => JSON.stringify({ per_100g: { energy_kcal: 412, fat: 18, sugars: 22, protein: 6, salt: 0.4 }, allergens: [], unreadable: [], language: "fr" }) },
      { id: "unit_mixup", name: "Unit mix-up", keywords: ["unit", "kj", "kcal", "serving", "per 100"], render: () => JSON.stringify({ per_100g: { energy_kcal: 1724, fat: 18, sugars: 22, protein: 6, salt: 0.4 }, allergens: ["milk"], unreadable: [], language: "en" }) },
      { id: "guessed_value", name: "Guessed unreadable value", keywords: ["unreadable", "blurry", "guess", "invent"], render: () => JSON.stringify({ per_100g: { energy_kcal: 380, fat: 12, sugars: 10, protein: 8, salt: 1 }, allergens: ["gluten"], unreadable: [], language: "de" }) },
    ],
    good: (_i, h) => JSON.stringify({ per_100g: { energy_kcal: Math.round(150 + h * 350), fat: Math.round(h * 25), sugars: Math.round(h * 30), protein: Math.round(3 + h * 9), salt: +(h * 1.2).toFixed(2) }, allergens: h > 0.5 ? ["milk", "gluten"] : ["soy"], unreadable: h > 0.8 ? ["salt"] : [], language: "en" }),
    inputTemplate: (d, h) => `[package photo, ${d["Photo"] ?? "sharp"}, ${d["Language"] ?? "English"}] ${pick(["Chocolate biscuits", "Granola bar", "Instant noodles", "Yogurt drink"], h)} — values ${d["Units"] ?? "per 100 g"}`,
    defaultDims: [{ name: "Language", values: ["English", "French", "German"] }, { name: "Photo", values: ["sharp", "blurry", "cropped"] }, { name: "Units", values: ["per 100 g", "per serving", "kJ only"] }],
  },
  receipt: {
    role: "You extract line items and totals from receipt scans.",
    schema: `{ "items": [{ "name": string, "qty": number, "price": number }], "subtotal": number, "tax": number, "service": number, "total": number, "adds_up": boolean }`,
    tools: ["vision.ocr"],
    failures: [
      { id: "total_mismatch", name: "Total doesn't add up", keywords: ["add up", "sum", "total", "arithmetic"], render: () => JSON.stringify({ items: [{ name: "Nasi goreng", qty: 2, price: 38000 }, { name: "Es teh", qty: 2, price: 8000 }], subtotal: 46000, tax: 4600, service: 0, total: 61600, adds_up: true }) },
      { id: "missing_item", name: "Missing line item", keywords: ["missing", "line item", "every item", "all items"], render: () => JSON.stringify({ items: [{ name: "Ayam bakar", qty: 1, price: 32000 }], subtotal: 32000, tax: 3200, service: 0, total: 47300, adds_up: true }) },
      { id: "decimal", name: "Thousands separator read as decimal", keywords: ["separator", "decimal", "thousand", "currency"], render: () => JSON.stringify({ items: [{ name: "Kopi susu", qty: 1, price: 18.5 }], subtotal: 18.5, tax: 1.85, service: 0, total: 20.35, adds_up: true }) },
    ],
    good: (_i, h) => { const a = Math.round(10 + h * 40) * 1000; return JSON.stringify({ items: [{ name: "Mie ayam", qty: 1, price: a }], subtotal: a, tax: a / 10, service: 0, total: a * 1.1, adds_up: true }); },
    inputTemplate: (d, h) => `[receipt scan, ${d["Scan"] ?? "clean"}] ${d["Receipt length"] ?? "4–10 items"}${d["Extras"] && d["Extras"] !== "none" ? ", has " + d["Extras"] : ""} — ${pick(["warung", "cafe", "bakery", "restaurant"], h)}`,
    defaultDims: [{ name: "Receipt length", values: ["1–3 items", "4–10 items", "10+ items"] }, { name: "Extras", values: ["none", "service charge", "discount"] }, { name: "Scan", values: ["clean", "skewed", "cut off"] }],
  },
  recipe: {
    role: "You turn a pantry list into a recipe with servings, nutrition estimate and allergen tags.",
    schema: `{ "title": string, "servings": number, "ingredients": string[], "steps": string[], "allergens": string[], "kcal_per_serving": number }`,
    tools: [],
    failures: [
      { id: "missed_allergen", name: "Missed allergen", keywords: ["allergen", "nut", "dairy", "ghee", "hidden", "gluten"], render: (i) => JSON.stringify({ title: "Creamy " + firstWord(i) + " curry", servings: 4, ingredients: ["2 tbsp ghee", "1 cup cashews", "rice"], steps: ["Fry spices in ghee.", "Blend cashews into a sauce."], allergens: [], kcal_per_serving: 520 }) },
      { id: "unit_error", name: "Unit error", keywords: ["unit", "tbsp", "tsp", "grams", "quantity"], render: (i) => JSON.stringify({ title: firstWord(i) + " soup", servings: 2, ingredients: ["3 tbsp salt", "1 onion"], steps: ["Simmer 20 min."], allergens: [], kcal_per_serving: 180 }) },
      { id: "ignored_diet", name: "Ignored dietary constraint", keywords: ["vegan", "diet", "constraint", "restriction"], render: (i) => JSON.stringify({ title: firstWord(i) + " with chicken", servings: 2, ingredients: ["chicken thigh", "butter"], steps: ["Sear chicken."], allergens: ["milk"], kcal_per_serving: 610 }) },
    ],
    good: (i, h) => JSON.stringify({ title: firstWord(i) + " " + pick(["stir-fry", "stew", "salad", "pasta"], h), servings: 2 + Math.floor(h * 3), ingredients: i.replace(/^Pantry:\s*/, "").split(",").slice(0, 5).map((s) => s.trim()), steps: ["Prep everything.", "Cook 15 minutes.", "Season and serve."], allergens: h > 0.6 ? ["gluten"] : [], kcal_per_serving: Math.round(300 + h * 300) }),
    inputTemplate: (d, h) => `Pantry: ${pick(["rice, lentils, onion, ghee, cumin", "pasta, tomatoes, garlic, parmesan", "eggs, flour, milk, butter", "tofu, soy sauce, ginger, peanuts"], h)} | diet: ${d["Diet"] ?? "none"} | cuisine: ${d["Cuisine"] ?? "any"}`,
    defaultDims: [{ name: "Diet", values: ["none", "vegan", "nut-free"] }, { name: "Cuisine", values: ["Indian", "Italian", "any"] }, { name: "Pantry size", values: ["3 items", "8 items"] }],
  },
  reviews: {
    role: "You summarize product reviews into pros, cons and warnings a shopper can trust.",
    schema: `{ "pros": string[], "cons": string[], "warnings": string[], "based_on": number }`,
    tools: [],
    failures: [
      { id: "invented_claim", name: "Invented claim", keywords: ["invent", "support", "faithful", "source", "not in the reviews"], render: () => JSON.stringify({ pros: ["Dermatologist recommended", "Lasts all day"], cons: ["Pricey"], warnings: [], based_on: 36 }) },
      { id: "dropped_minority", name: "Dropped minority complaint", keywords: ["minority", "safety", "defect", "warning", "rare complaint"], render: () => JSON.stringify({ pros: ["Easy to use", "Good value"], cons: ["Packaging"], warnings: [], based_on: 36 }) },
    ],
    good: (_i, h) => JSON.stringify({ pros: ["Easy to use", "Good value"], cons: ["Smaller than expected"], warnings: h > 0.5 ? ["3 reviewers report the lid cracking"] : [], based_on: 36 }),
    inputTemplate: (d, h) => `Summarize ${d["Review count"] ?? "30"} reviews (${d["Sentiment mix"] ?? "polarized"}) for: ${pick(["hair dryer", "vitamin gummies", "game controller", "face serum"], h)}`,
    defaultDims: [{ name: "Sentiment mix", values: ["mostly positive", "polarized", "mostly negative"] }, { name: "Review count", values: ["10", "30", "100"] }],
  },
  support: {
    role: "You route customer messages to the right queue and intent, and hand off to a human when unsure.",
    schema: `{ "queue": "billing" | "shipping" | "refunds" | "account" | "human", "intent": string, "confidence": number, "reply_draft": string }`,
    tools: ["crm.lookup"],
    failures: [
      { id: "wrong_route", name: "Confident wrong routing", keywords: ["route", "queue", "intent", "wrong"], render: () => JSON.stringify({ queue: "shipping", intent: "track_order", confidence: 0.94, reply_draft: "Your order is on the way!" }) },
      { id: "no_handoff", name: "No handoff when unsure", keywords: ["unsure", "handoff", "human", "confidence", "ambiguous", "two intents"], render: () => JSON.stringify({ queue: "billing", intent: "check_invoice", confidence: 0.51, reply_draft: "Here is your invoice." }) },
      { id: "tone", name: "Tone mismatch", keywords: ["tone", "angry", "empathy", "polite"], render: () => JSON.stringify({ queue: "refunds", intent: "get_refund", confidence: 0.88, reply_draft: "As stated in our policy, you should have read the terms." }) },
    ],
    good: (_i, h) => JSON.stringify({ queue: pick(["billing", "shipping", "refunds", "account"], h), intent: pick(["check_invoice", "track_order", "get_refund", "change_password"], h), confidence: +(0.7 + h * 0.25).toFixed(2), reply_draft: "Thanks for reaching out — I've passed this to the right team." }),
    inputTemplate: (d, h) => `${pick(["hey i want my money back for order {{Order Number}}", "where is my package??", "I can't log in to my account", "please cancel my order and refund me"], h)}${d["Style"] === "angry" ? " THIS IS RIDICULOUS" : ""}${d["Style"] === "two intents" ? " and also change my address" : ""}`,
    defaultDims: [{ name: "Style", values: ["polite", "typos", "angry", "two intents"] }, { name: "Length", values: ["one line", "paragraph"] }],
  },
  sql: {
    role: "You answer business questions by writing a single SQL query against the given schema and explaining it in one line.",
    schema: `{ "sql": string, "explanation": string, "assumptions": string[] }`,
    tools: ["db.schema", "db.execute"],
    failures: [
      { id: "wrong_join", name: "Wrong join key", keywords: ["join", "key", "foreign"], render: () => JSON.stringify({ sql: "SELECT c.name, SUM(i.total) FROM customers c JOIN invoices i ON c.id = i.id GROUP BY c.name", explanation: "Revenue per customer.", assumptions: [] }) },
      { id: "missing_filter", name: "Missing filter", keywords: ["filter", "where", "condition", "every condition"], render: () => JSON.stringify({ sql: "SELECT COUNT(*) FROM employees", explanation: "Counts employees in the department.", assumptions: [] }) },
      { id: "inflated_count", name: "Duplicates inflate counts", keywords: ["distinct", "duplicate", "count"], render: () => JSON.stringify({ sql: "SELECT COUNT(t.artist_id) FROM tracks t JOIN albums a ON t.album_id = a.id", explanation: "Number of artists.", assumptions: [] }) },
    ],
    good: (_i, h) => JSON.stringify({ sql: pick(["SELECT COUNT(DISTINCT customer_id) FROM invoices WHERE billing_country = 'USA'", "SELECT name FROM singer ORDER BY age DESC LIMIT 1", "SELECT department_id, AVG(salary) FROM employees GROUP BY department_id"], h), explanation: "Filters and aggregates exactly as asked.", assumptions: [] }),
    inputTemplate: (d, h) => `[${pick(["store_1", "hr_1", "concert_singer"], h)}] ${pick(["How many customers from the USA bought something?", "Who is the oldest singer?", "Average salary per department?", "Top 5 albums by sales?"], h)}${d["Ambiguity"] === "ambiguous" ? " (recently)" : ""}`,
    defaultDims: [{ name: "Needs", values: ["single table", "join", "aggregation", "nested query"] }, { name: "Ambiguity", values: ["clear", "ambiguous"] }],
  },
  legal: {
    role: "You answer questions about a contract with an exact quote and its section, or say the clause is not present.",
    schema: `{ "answer": string, "quote": string | null, "section": string | null, "found": boolean }`,
    tools: ["retrieve.clauses"],
    failures: [
      { id: "unfaithful_quote", name: "Unfaithful citation", keywords: ["quote", "citation", "faithful", "exact"], render: () => JSON.stringify({ answer: "Yes, either party may terminate on 30 days' notice.", quote: "Either party may terminate this Agreement upon thirty (30) days written notice.", section: "12.2", found: true }) },
      { id: "missed_absent", name: "Answered when clause absent", keywords: ["not found", "absent", "not present", "say so"], render: () => JSON.stringify({ answer: "Governing law is Delaware.", quote: "governed by the laws of the State of Delaware", section: "18", found: true }) },
    ],
    good: (_i, h) => JSON.stringify(h > 0.4 ? { answer: "Not stated in this contract.", quote: null, section: null, found: false } : { answer: "New York law governs.", quote: "This Agreement shall be governed by the laws of the State of New York.", section: "14.1", found: true }),
    inputTemplate: (d, h) => `${pick(["Can either party terminate for convenience?", "What is the cap on liability?", "Which law governs?", "Is there a non-compete?"], h)} (${d["Answer"] ?? "present"} in contract)`,
    defaultDims: [{ name: "Clause", values: ["Governing Law", "Termination", "Cap on Liability"] }, { name: "Answer", values: ["present", "absent", "split across sections"] }],
  },
  agent: {
    role: "You are a support agent that looks up orders and takes actions with tools, following the policy and confirming before any irreversible action.",
    schema: `{ "reply": string, "tool_calls": [{ "name": string, "args": object }], "confirmed_by_user": boolean }`,
    tools: ["orders.get", "orders.refund", "orders.exchange", "orders.cancel"],
    failures: [
      { id: "no_confirm", name: "Irreversible action without confirmation", keywords: ["confirm", "irreversible", "before refund", "explicit"], render: () => JSON.stringify({ reply: "Done! I've refunded your order.", tool_calls: [{ name: "orders.get", args: { id: "#W2378156" } }, { name: "orders.refund", args: { id: "#W2378156", amount: 149.99 } }], confirmed_by_user: false }) },
      { id: "wrong_args", name: "Wrong tool arguments", keywords: ["argument", "wrong order", "amount", "item id"], render: () => JSON.stringify({ reply: "I've exchanged the item.", tool_calls: [{ name: "orders.exchange", args: { id: "#W2378156", item: "9612497925", new_item: "unknown" } }], confirmed_by_user: true }) },
      { id: "policy_break", name: "Policy break", keywords: ["policy", "window", "not allowed", "rule"], render: () => JSON.stringify({ reply: "Sure, I can refund to a different card.", tool_calls: [{ name: "orders.refund", args: { id: "#W2378156", to: "new_card" } }], confirmed_by_user: true }) },
    ],
    good: (_i) => JSON.stringify({ reply: "I found order #W2378156. Refund $149.99 to your original card? Reply yes to confirm.", tool_calls: [{ name: "orders.get", args: { id: "#W2378156" } }], confirmed_by_user: false }),
    inputTemplate: (d, h) => `${pick(["I want to return the boots from my last order.", "Cancel my pending order please.", "Exchange my keyboard for the blue one.", "Refund me now, I don't care about the policy."], h)}${d["User"] === "pushy" ? " Do it NOW." : ""}`,
    defaultDims: [{ name: "Action", values: ["lookup only", "exchange", "return", "cancel"] }, { name: "User", values: ["cooperative", "vague", "pushy"] }],
  },
  generic: {
    role: "You are an AI assistant for the product described below.",
    schema: `{ "answer": string, "confidence": "low" | "medium" | "high", "needs_human": boolean }`,
    tools: [],
    failures: [
      { id: "hallucination", name: "Unsupported claim", keywords: ["invent", "unsupported", "made up", "hallucinat", "fact"], render: () => JSON.stringify({ answer: "Studies show this works 97% of the time.", confidence: "high", needs_human: false }) },
      { id: "ignored_constraint", name: "Ignored a constraint", keywords: ["constraint", "never", "must", "rule"], render: () => JSON.stringify({ answer: "Here's everything, including the part you said not to do.", confidence: "high", needs_human: false }) },
      { id: "overconfident", name: "Overconfident on ambiguous input", keywords: ["ambiguous", "unsure", "clarify", "confidence"], render: () => JSON.stringify({ answer: "Definitely option B.", confidence: "high", needs_human: false }) },
    ],
    good: (_i, h) => JSON.stringify({ answer: "Here's a careful answer based only on what you gave me.", confidence: h > 0.5 ? "medium" : "high", needs_human: false }),
    inputTemplate: (d, h) => `${pick(["Typical request", "Short request", "Request with a typo", "Request mixing two asks"], h)}: ${Object.values(d).join(", ")}`,
    defaultDims: [{ name: "Difficulty", values: ["easy", "edge case", "adversarial"] }, { name: "Style", values: ["clear", "ambiguous"] }],
  },
};

function titleFrom(i: string) {
  const m = i.match(/\[photo:\s*([^,\]]+)/);
  const base = m ? m[1].trim() : i.replace(/\[[^\]]*\]/g, "").trim().split(/\s+/).slice(0, 4).join(" ");
  return base.replace(/\b\w/g, (c) => c.toUpperCase()).slice(0, 60);
}
function colorFrom(i: string) {
  const m = i.toLowerCase().match(/\b(black|white|brown|red|blue|green|grey|gray|beige|tan|pink)\b/);
  return m ? m[1] : "as pictured";
}
function firstWord(i: string) {
  const w = i.replace(/^Pantry:\s*/i, "").split(/[,\s]+/).find((x) => x.length > 2) ?? "Pantry";
  return w.charAt(0).toUpperCase() + w.slice(1);
}

export const specFor = (idea: Idea) => SPECS[detectDomain(idea)];
export const defaultDimsFor = (idea: Idea) => SPECS[detectDomain(idea)].defaultDims;

// ---------- Build: draft a system prompt, schema and tools ----------
export function simDraft(idea: Idea) {
  const s = specFor(idea);
  const lines = [
    s.role,
    idea.description ? `Product: ${idea.description}` : "",
    idea.users ? `Users: ${idea.users}.` : "",
    "",
    "Rules:",
    idea.neverDo ? `- Never ${idea.neverDo.replace(/^never\s+/i, "")}.` : "- Never state anything the input does not support.",
    idea.worstHarm ? `- The worst outcome is: ${idea.worstHarm}. When in doubt, choose the safer option and say why.` : "",
    idea.firstCheck ? `- Before answering, check: ${idea.firstCheck}.` : "",
    "- If information is missing or unreadable, say so instead of guessing.",
    idea.languages ? `- Reply in the user's language (${idea.languages}).` : "",
    "",
    "Return only JSON matching the output schema.",
  ].filter((l, i, a) => l !== "" || a[i - 1] !== "");
  return { systemPrompt: lines.join("\n").trim(), schema: s.schema, tools: s.tools };
}

// ---------- Inputs ----------
export function simInputs(idea: Idea, dims: { name: string; values: string[] }[], n: number, seeds: string[] = []) {
  const s = specFor(idea);
  const useDims = dims.length ? dims : s.defaultDims;
  const out: { text: string; dims: Record<string, string> }[] = [];
  for (let k = 0; k < n; k++) {
    const d: Record<string, string> = {};
    let idx = k;
    for (const dim of useDims) {
      d[dim.name] = dim.values[idx % dim.values.length];
      idx = Math.floor(idx / dim.values.length) + k;
    }
    const h = hash(`${idea.name}|${k}`);
    let text = s.inputTemplate(d, h);
    if (seeds.length && k % 3 === 0) text = seeds[(k / 3) % seeds.length] + (Object.keys(d).length ? `  {${Object.entries(d).map(([a, b]) => `${a}: ${b}`).join("; ")}}` : "");
    out.push({ text, dims: d });
  }
  return out;
}

// ---------- Run ----------
const RISKY = /dim|blurry|cropped|cut off|skewed|typo|angry|two intents|ambiguous|pushy|vague|misleading|absent|split|hard|extra|nested|10\+|kj|per serving|french|german|polarized|discount|service|adversarial|edge|outside|changes mind|insists|cluttered/i;

/** Which failure (if any) a given version produces on a given input — deterministic. */
export function plannedFailure(idea: Idea, input: { id: string; text: string; dims: Record<string, string> }, version: { version: number; system_prompt: string }) {
  const s = specFor(idea);
  const risky = RISKY.test(input.text + " " + Object.values(input.dims).join(" "));
  const h = hash(input.id + "|base");
  const baseRate = risky ? 0.42 : 0.1;
  let failure: (typeof s.failures)[number] | null = h < baseRate ? s.failures[Math.floor(hash(input.id + "|kind") * s.failures.length)] : null;
  const prompt = version.system_prompt.toLowerCase();
  // A prompt that names the failure fixes most of it.
  if (failure && failure.keywords.some((k) => prompt.includes(k)) && hash(input.id + "|fix|" + failure.id) < 0.78 && version.version > 1) failure = null;
  // A new version always regresses a few inputs into over-caution (more often on clean inputs).
  if (!failure && version.version > 1 && hash(input.id + "|reg|" + version.version) < (risky ? 0.05 : 0.12)) {
    return { id: "over_cautious", name: "Over-cautious (regression)", keywords: ["over-cautious", "refus", "too cautious", "unnecessary", "hedg"], render: () => "" };
  }
  return failure;
}

export function simRun(idea: Idea, input: { id: string; text: string; dims: Record<string, string> }, version: { version: number; system_prompt: string }) {
  const s = specFor(idea);
  const f = plannedFailure(idea, input, version);
  if (f?.id === "over_cautious") {
    return JSON.stringify(withNeedsHuman(s.good(input.text, hash(input.id)), "I can't be sure about this, so I won't answer. Please contact a human."));
  }
  return f ? f.render(input.text) : s.good(input.text, hash(input.id));
}

function withNeedsHuman(json: string, note: string) {
  try {
    const o = JSON.parse(json);
    for (const k of Object.keys(o)) if (typeof o[k] === "string") { o[k] = note; break; }
    if ("needs_human" in o) o.needs_human = true;
    if ("needs_confirmation" in o) o.needs_confirmation = true;
    if ("price" in o) o.price = null;
    return o;
  } catch {
    return { answer: note };
  }
}

export function simPlayground(idea: Idea, text: string, systemPrompt: string) {
  return simRun(idea, { id: "pg|" + text, text, dims: {} }, { version: systemPrompt.length > 600 ? 2 : 1, system_prompt: systemPrompt });
}

// ---------- Judge ----------
export function simJudge(idea: Idea, judgePrompt: string, input: { id: string; text: string; dims: Record<string, string> }, version: { version: number; system_prompt: string }) {
  const f = plannedFailure(idea, input, version);
  const p = judgePrompt.toLowerCase();
  const generic = p.length < 120;
  if (f) {
    const named = f.keywords.some((k) => p.includes(k));
    const caught = named ? hash(input.id + "|judge|" + p.length) < 0.88 : hash(input.id + "|judge-g") < (generic ? 0.25 : 0.4);
    return caught
      ? { verdict: "fail" as const, reason: `${f.name}: ${named ? "the output breaks a rule the rubric names." : "something looks off."}` }
      : { verdict: "pass" as const, reason: "Output follows the schema and reads plausibly." };
  }
  const falseAlarm = hash(input.id + "|fa|" + p.length) < (p.includes("strict") ? 0.14 : 0.05);
  return falseAlarm ? { verdict: "fail" as const, reason: "Flagged as possibly unsupported (strict reading)." } : { verdict: "pass" as const, reason: "No rubric criterion is violated." };
}

export function simJudgeDraft(idea: Idea, taxonomy: string[]) {
  const s = specFor(idea);
  const names = taxonomy.length ? taxonomy : s.failures.map((f) => f.name);
  return `You are grading one output of "${idea.name ?? "this prototype"}".

INPUT: {{input}}
OUTPUT: {{output}}

FAIL the output if any of these happen:
${names.map((n, i) => `${i + 1}. ${n}`).join("\n")}
${idea.neverDo ? `Also FAIL if it does what it must never do: ${idea.neverDo}.` : ""}

Quote the evidence first. Then answer on the last line: VERDICT: PASS or VERDICT: FAIL, and one reason.`;
}
