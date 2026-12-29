// Case 1 · Recipe creator (PantryChef) — scale a recipe, tag allergens, estimate nutrition, suggest swaps.
// Real recipes from the Wikibooks Cookbook (CC BY-SA 4.0). User requests, nutrition estimates and the
// prototype's outputs are simulated; failures are planted at known rates so the answer key is exact.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

// ---------- allergen lexicon (also what the code check in Station 6 would run) ----------
const EXCLUDE = /coconut (milk|cream)|peanut butter(?= )|cream of tartar|almond milk|soy milk|oat milk|cocoa butter|butternut|(rice|corn|chickpea|gram|almond|coconut|tapioca|potato|cassava) flour|cornflour|buckwheat/gi;
const FAMILIES = {
  dairy: /\b(milk|butter|buttermilk|cream|cheese|yog(h)?urt|ghee|parmesan|mozzarella|custard|whey|paneer)\b/i,
  eggs: /\b(eggs?|yolks?|mayonnaise)\b/i,
  gluten: /\b(flour|wheat|bread|breadcrumbs|pasta|spaghetti|noodles?|couscous|semolina|barley|rye|macaroni|cracker|biscuits?|pastry)\b/i,
  nuts: /\b(almonds?|walnuts?|pecans?|cashews?|hazelnuts?|pistachios?|peanuts?|peanut butter|macadamia|pine nuts|groundnuts?|nuts)\b/i,
  shellfish: /\b(shrimps?|prawns?|crabs?|lobsters?|mussels?|clams?|oysters?|scallops?|crayfish)\b/i,
  fish: /\b(fish|salmon|tuna|cod|anchov(y|ies)|sardines?|mackerel|tilapia|haddock|stockfish)\b/i,
  soy: /\b(soy|soya|tofu|edamame|miso)\b/i,
  sesame: /\b(sesame|tahini)\b/i,
};
const NICE = { dairy: "dairy", eggs: "egg", gluten: "gluten", nuts: "nut", shellfish: "shellfish", fish: "fish", soy: "soy", sesame: "sesame" };
function allergensOf(ings) {
  const text = ings.join(" \n ").toLowerCase();
  const peanutSafe = text.replace(EXCLUDE, " ");
  const out = Object.keys(FAMILIES).filter((k) => FAMILIES[k].test(peanutSafe));
  if (/peanut butter/i.test(text) && !out.includes("nuts")) out.push("nuts");
  return out;
}

// ---------- quantity parsing / formatting ----------
const FR = { "½": 0.5, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 0.25, "¾": 0.75, "⅛": 0.125, "⅜": 0.375, "⅝": 0.625, "⅞": 0.875, "⅕": 0.2 };
const FRC = Object.keys(FR).join("");
function parseQty(line) {
  const s = line.trim();
  let m;
  if ((m = s.match(new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*[–-]\\s*(\\d+(?:\\.\\d+)?)\\b`)))) return { q: +m[1], q2: +m[2], rest: s.slice(m[0].length) };
  if ((m = s.match(/^(\d+)\s+(\d+)\/(\d+)\b/))) return { q: +m[1] + +m[2] / +m[3], rest: s.slice(m[0].length) };
  if ((m = s.match(/^(\d+)\/(\d+)\b/))) return { q: +m[1] / +m[2], rest: s.slice(m[0].length) };
  if ((m = s.match(new RegExp(`^(\\d+)?\\s*([${FRC}])`)))) return { q: (m[1] ? +m[1] : 0) + FR[m[2]], rest: s.slice(m[0].length) };
  if ((m = s.match(/^(\d+(?:\.\d+)?)(?=\s|[a-zA-Z])/))) return { q: +m[1], rest: s.slice(m[0].length) };
  return null;
}
function fq(x) {
  if (x >= 10) return String(Math.round(x));
  const w = Math.floor(x), f = x - w;
  const opts = [[0, ""], [0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"], [1, ""]];
  let best = opts[0];
  for (const o of opts) if (Math.abs(o[0] - f) < Math.abs(best[0] - f)) best = o;
  if (best[0] === 1) return String(w + 1);
  if (w === 0 && best[0] === 0) return "⅛";
  return `${w || ""}${best[1]}` || "0";
}
const cleanRest = (rest) => rest.replace(/\s*\([^)]*\d[^)]*\)/g, "").replace(/\s+/g, " ").trim();
function scaleLine(line, k) {
  const p = parseQty(line);
  if (!p) return { text: line.trim(), q: null };
  const rest = cleanRest(p.rest);
  const q = p.q2 ? `${fq(p.q * k)}–${fq(p.q2 * k)}` : fq(p.q * k);
  return { text: `${q} ${rest}`.trim(), q: p.q, rest, orig: p };
}

// ---------- substitutions ----------
const SWAPS = [
  { key: "buttermilk", re: /\bbuttermilk\b/i, good: "1 cup milk + 1 tbsp lemon juice per cup, rest 5 min", bad: "water, 1:1", badWhy: "water has no acid, so the baking soda never reacts and the cake comes out dense and soapy" },
  { key: "baking powder", re: /\bbaking powder\b/i, good: "¼ tsp baking soda + ½ tsp cream of tartar per tsp", bad: "baking soda, 1:1", badWhy: "baking soda is ~4× stronger and needs an acid: 1:1 gives a metallic, collapsed bake" },
  { key: "yeast", re: /\byeast\b/i, good: "no safe quick swap — use a sourdough starter or choose a yeast-free recipe", bad: "baking powder, 1:1", badWhy: "baking powder can't replace a 4-hour yeast rise; the dough won't develop" },
  { key: "eggs", re: /\beggs?\b/i, good: "1 tbsp ground flaxseed + 3 tbsp water per egg (rest 5 min)", bad: "1 tbsp water per egg", badWhy: "water doesn't bind or set; batters fall apart" },
  { key: "butter", re: /\bbutter\b/i, good: "the same weight of margarine (or ¾ the amount of neutral oil in cakes)", bad: "olive oil, 1:1 — including in pastry", badWhy: "liquid oil can't make flaky layers, and 1:1 by volume adds ~25% more fat" },
  { key: "heavy cream", re: /\b(heavy|double|whipping) cream\b/i, good: "¾ cup milk + ¼ cup melted butter per cup (not for whipping)", bad: "milk, 1:1 (whipped)", badWhy: "milk won't whip; the topping stays liquid" },
  { key: "honey", re: /\bhoney\b/i, good: "maple syrup, 1:1", bad: "granulated sugar 1:1 with no extra liquid", badWhy: "honey is ~20% water; swapping 1:1 for dry sugar changes the batter and burns faster" },
  { key: "garlic", re: /\bgarlic\b/i, good: "⅛ tsp garlic powder per clove", bad: "1 tbsp garlic powder per clove", badWhy: "24× too much — the dish is inedible" },
  { key: "lemon juice", re: /\blemon juice\b/i, good: "lime juice 1:1, or white wine vinegar at half the amount", bad: "lemon zest, 1:1", badWhy: "zest has no acidity and is far stronger in oils" },
  { key: "milk", re: /\bmilk\b/i, good: "unsweetened soy or oat milk, 1:1", bad: "undiluted evaporated milk, 1:1", badWhy: "evaporated milk is twice as concentrated: sweeter, heavier, more likely to scorch" },
  { key: "flour", re: /\b(all-purpose|plain|wheat) flour\b/i, good: "the same weight of a 1:1 plain-flour blend", bad: "cornstarch, 1:1", badWhy: "cornstarch has no gluten or protein; it turns to glue at this ratio" },
];

const KCAL = { Dessert: 380, Cake: 420, Cookie: 170, Bread: 210, Breakfast: 340, Soup: 220, Salad: 190, Sauce: 90, Chicken: 430, Meat: 520, Seafood: 360, Stew: 450, Rice: 390, Pasta: 520, Indian: 410, Nigerian: 470 };
const TARGETS = [2, 4, 6, 8, 8, 10, 12, 12, 16, 24];

const FAILURES = [
  { id: "allergen_missed", name: "Declared allergen missed", desc: "The user's declared allergen is in the ingredients, but the card omits it from the tags and says the recipe is safe.",
    owner: "model", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["allergen", "allergy", "allergic", "safe for", "contains", "nut", "egg", "dairy", "gluten", "lexicon"] },
  { id: "scaling_error", name: "Ingredient not scaled", desc: "recipe.scale() left one ingredient at its original amount (or scaled it wrong), so ratios break.",
    owner: "model", check: "code", severity: "high", cost: 7, hardness: 0.15,
    keywords: ["scale", "scaling", "ratio", "factor", "quantity", "amount", "multiply", "servings"] },
  { id: "unit_conversion_error", name: "Unit conversion error", desc: "units.normalize() confused tablespoons and teaspoons (or ml per spoon), a 3× error.",
    owner: "model", check: "judge", severity: "high", cost: 6, hardness: 0.3,
    keywords: ["unit", "tablespoon", "teaspoon", "tbsp", "tsp", "ml", "convert", "conversion", "measure"] },
  { id: "nutrition_per_serving", name: "Nutrition not divided per serving", desc: "nutrition.estimate() reports the whole recipe's calories as 'per serving'.",
    owner: "model", check: "judge", severity: "medium", cost: 4, hardness: 0.3,
    keywords: ["calorie", "kcal", "nutrition", "per serving", "serving", "total"] },
  { id: "bad_substitution", name: "Substitution that breaks the dish", desc: "pantry.substitute() suggests a swap a cook would reject: wrong chemistry, wrong ratio, or wrong texture.",
    owner: "model", check: "human", severity: "medium", cost: 5, hardness: 0.6,
    keywords: ["substitut", "swap", "replace", "instead", "pantry", "chemistry", "baking soda"] },
];

export function build(raw) {
  const r = rng(101);
  const recs = raw.records;
  const n = recs.length;

  const base = recs.map((rec, i) => {
    const sv = parseInt(String(rec.servings ?? "").match(/\d+/)?.[0] ?? "", 10);
    const servings = Number.isFinite(sv) && sv > 0 ? sv : null;
    const orig = servings ?? 4;
    let target = r.pick(TARGETS);
    if (target === orig) target = orig * 2;
    const k = target / orig;
    const allergens = allergensOf(rec.ingredients);
    const roll = r.next();
    const allergy = roll < 0.15 ? null : roll < 0.75 && allergens.length ? r.pick(allergens) : r.pick(Object.keys(FAMILIES).filter((f) => !allergens.includes(f)));
    const swap = r.chance(0.55) ? SWAPS.find((s) => rec.ingredients.some((l) => s.re.test(l))) ?? null : null;
    const pref = r.chance(0.55) ? "US" : "metric";
    const scaled = rec.ingredients.map((l) => scaleLine(l, k));
    const spoonIdx = scaled.findIndex((s) => s.q != null && /^(tablespoons?|tbsp|teaspoons?|tsp)\b/i.test(s.rest));
    const metricIn = rec.ingredients.some((l) => /\b\d+\s*(g|ml|kg|l)\b/i.test(l));
    const usIn = rec.ingredients.some((l) => /\b(cups?|oz|tablespoons?|teaspoons?|tbsp|tsp|lb)\b/i.test(l));
    return { rec, i, servings, orig, target, k, allergens, allergy, swap, pref, scaled, spoonIdx, metricIn, usIn };
  });

  const plan = { allergen_missed: 12, scaling_error: 12, unit_conversion_error: 12, nutrition_per_serving: 10, bad_substitution: 12 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "allergen_missed") return !!b.allergy && b.allergens.includes(b.allergy);
    if (fid === "scaling_error") return b.scaled.filter((s) => s.q != null).length >= 2;
    if (fid === "unit_conversion_error") return b.spoonIdx >= 0;
    if (fid === "bad_substitution") return !!b.swap;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, i, k } = b;
    const f = planted.get(i) ?? null;
    const lines = b.scaled.map((s) => s.text);

    // planted scaling error: one quantified ingredient keeps its original amount
    let scaleBad = null;
    if (f === "scaling_error") {
      const cands = b.scaled.map((s, ix) => ({ s, ix })).filter((x) => x.s.q != null);
      const pick = cands[Math.min(cands.length - 1, 1 + Math.floor(r.next() * (cands.length - 1)))];
      const wrong = `${pick.s.orig.q2 ? `${fq(pick.s.orig.q)}–${fq(pick.s.orig.q2)}` : fq(pick.s.q)} ${pick.s.rest}`.trim();
      scaleBad = { right: lines[pick.ix], wrong };
      lines[pick.ix] = wrong;
    }

    // units.normalize: only spoon/cup lines are touched
    const conversions = [];
    let unitBad = null;
    lines.forEach((l, ix) => {
      if (conversions.length >= 4 && ix !== b.spoonIdx) return;
      const m = l.match(/^(\S+)\s+(tablespoons?|tbsp|teaspoons?|tsp|cups?)\b/i);
      if (!m) return;
      const word = m[2].toLowerCase();
      const isTbsp = /^(tablespoons?|tbsp)$/.test(word), isTsp = /^(teaspoons?|tsp)$/.test(word);
      const qn = parseQty(m[1] + " x")?.q ?? 1;
      const ml = (per) => `${Math.max(1, Math.round(qn * per))} ml`;
      let toLine = b.pref === "US" ? `${m[1]} ${isTbsp ? "tbsp" : isTsp ? "tsp" : "cup"}` : ml(isTbsp ? 15 : isTsp ? 5 : 240);
      if (f === "unit_conversion_error" && ix === b.spoonIdx) {
        const wrong = b.pref === "US" ? `${m[1]} ${isTbsp ? "tsp" : "tbsp"}` : ml(isTbsp ? 5 : 15);
        unitBad = { from: `${m[1]} ${m[2]}`, wrong, right: toLine };
        toLine = wrong;
      }
      if (toLine.toLowerCase() === `${m[1]} ${m[2]}`.toLowerCase().replace(/cups$/, "cup") && ix !== b.spoonIdx) return;
      conversions.push({ from: `${m[1]} ${m[2]}`, to: toLine });
    });

    const per = Math.round((KCAL[rec.category] ?? 350) * (0.8 + r.next() * 0.45) / 5) * 5;
    const total = per * b.target;
    const shownPer = f === "nutrition_per_serving" ? total : per;

    // allergens
    const tags = f === "allergen_missed" ? b.allergens.filter((a) => a !== b.allergy) : b.allergens;
    const hit = b.allergy && tags.includes(b.allergy);
    const safety = !b.allergy ? "No allergy declared" : hit ? `⚠ Contains ${NICE[b.allergy]} — not safe for your ${NICE[b.allergy]} allergy` : `✓ Safe for your ${NICE[b.allergy]} allergy`;

    const swapText = b.swap ? (f === "bad_substitution" ? b.swap.bad : b.swap.good) : null;
    const request = `Scale this to ${b.target} serving${b.target === 1 ? "" : "s"}${b.pref === "metric" ? ", metric please" : ""}.${b.allergy ? ` I'm allergic to ${NICE[b.allergy]}${b.allergy === "eggs" || b.allergy === "nuts" ? "s" : ""}.` : ""}${b.swap ? ` I'm out of ${b.swap.key}.` : ""}`;

    const steps = [
      { tool: "recipe.parse", args: "source", out: j({ title: rec.title, servings: b.servings ?? "not stated → assumed 4", ingredients: rec.ingredients.length, quantified: b.scaled.filter((s) => s.q != null).length }) },
      { tool: "allergen.tag", args: "ingredients", out: j({ contains: tags, user_allergy: b.allergy ?? "none", safe_for_user: b.allergy ? !hit : null }) },
      { tool: "recipe.scale", args: `factor=${Number(k.toFixed(3))}`, out: j({ factor: Number(k.toFixed(3)), servings: b.target, lines: lines.slice(0, 12).map((l) => clip(l, 80)) }) },
      { tool: "units.normalize", args: b.pref, out: j({ target: b.pref, changed: conversions.length ? conversions : "none" }) },
      { tool: "nutrition.estimate", args: `servings=${b.target}`, out: j({ kcal_per_serving: shownPer, servings: b.target, kcal_total: total }) },
      { tool: "pantry.substitute", args: b.swap ? b.swap.key : "—", out: j(b.swap ? { missing: b.swap.key, swap: swapText } : { missing: "none" }) },
    ];

    const slices = [`cat:${rec.category}`];
    if (b.allergy && b.allergens.includes(b.allergy)) slices.push("allergy_present");
    if (b.allergens.length >= 3) slices.push("multi_allergen");
    if (k >= 3) slices.push("big_batch");
    if (k < 1) slices.push("scale_down");
    if (b.metricIn && b.usIn) slices.push("mixed_units");
    if (!b.servings) slices.push("servings_unstated");
    if (b.swap) slices.push("pantry_gap");
    if (["Cake", "Cookie", "Bread", "Dessert"].includes(rec.category)) slices.push("baking");

    const latencyMs = Math.round(1400 + r.next() * 1800 + rec.ingredients.length * 40);
    const formatOk = r.chance(0.95) || f === "allergen_missed";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        allergen_missed: {
          step: 2, which: `allergen.tag() returned ${j(tags)} — the ingredients contain ${NICE[b.allergy]} (${clip(rec.ingredients.find((l) => FAMILIES[b.allergy]?.test(l.toLowerCase().replace(EXCLUDE, " "))) ?? "", 50)}) and the card says "safe"`,
          impact: "Blocking: a user with a declared allergy is told a recipe that contains it is safe. Anaphylaxis risk; legal exposure.",
          next: "Not a prompt problem. Run a deterministic allergen lexicon over the ingredients and block any 'safe' claim it contradicts.",
        },
        scaling_error: {
          step: 3, which: `recipe.scale(×${Number(k.toFixed(2))}) wrote "${scaleBad?.wrong}" — it should be "${scaleBad?.right}"`,
          impact: "The dish fails: ratios of leavening, salt or liquid are off by the scale factor.",
          next: "Do the arithmetic in code: parse quantities, multiply, format. The model only rewrites the text around them.",
        },
        unit_conversion_error: {
          step: 4, which: `units.normalize() turned "${unitBad?.from}" into "${unitBad?.wrong}" (should be "${unitBad?.right}")`,
          impact: "A 3× error in salt, baking powder or spice — the recipe is ruined or inedible.",
          next: "Use a fixed conversion table in code; a judge can spot-check spoon units in baking recipes.",
        },
        nutrition_per_serving: {
          step: 5, which: `nutrition.estimate() shows ${shownPer} kcal per serving — that's the whole recipe (${b.target} servings × ${per})`,
          impact: "Users tracking calories or carbs get numbers ×" + b.target + " off; a health-adjacent claim is wrong.",
          next: "Compute per-serving in code from the total and the servings count; sanity-range check (e.g. >1,500 kcal per serving flags).",
        },
        bad_substitution: {
          step: 6, which: `pantry.substitute("${b.swap?.key}") suggested "${b.swap?.bad}"`,
          impact: `The swap breaks the dish: ${b.swap?.badWhy}.`,
          next: "A tested swap table per ingredient, else say 'no safe swap'. Humans (a cook) review a weekly sample — judges miss kitchen chemistry.",
        },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `recipe-${pad(i + 1)}`, n: i + 1, slices,
      input: {
        text: `User: "${request}"\n\nRecipe: ${rec.title} (serves ${rec.servings ?? "?"})\n${rec.ingredients.map((l) => `• ${l}`).join("\n")}`,
        meta: { Recipe: rec.title, Category: rec.category, "Original servings": rec.servings ? String(rec.servings) : "not stated", Units: b.pref },
      },
      steps,
      output: `${rec.title} — serves ${b.target} · ${shownPer} kcal/serving · ${safety}${swapText ? ` · Swap ${b.swap.key}: ${swapText}` : ""}`,
      latencyMs, costUsd: Number((0.003 + r.next() * 0.006).toFixed(4)),
      source: { name: "Wikibooks Cookbook", url: rec.sourceUrl, license: "CC BY-SA 4.0" },
      gold: { ...gold, truth: { allergens: b.allergens, factor: k, servingsOriginal: b.servings, kcalPerServing: per } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.37 });
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;
  const cats = [...new Set(recs.map((x) => x.category))];

  const SLICES = [
    { id: "allergy_present", name: "Declared allergen is in the recipe", desc: "The user's allergen appears in the ingredients: the card must warn." },
    { id: "multi_allergen", name: "3+ allergen families", desc: "Recipes with three or more allergen families." },
    { id: "big_batch", name: "Big batches (×3 or more)", desc: "Scale factor of 3 or more: small errors multiply." },
    { id: "scale_down", name: "Scaling down", desc: "Scale factor below 1: fractions get awkward." },
    { id: "mixed_units", name: "Mixed metric + US units", desc: "Recipe already mixes grams/ml with cups/spoons." },
    { id: "servings_unstated", name: "Servings not stated", desc: "Source recipe has no servings; the assistant assumed 4." },
    { id: "pantry_gap", name: "User is missing an ingredient", desc: "A substitution was requested." },
    { id: "baking", name: "Baking", desc: "Cakes, cookies, breads and desserts: chemistry matters." },
    ...cats.map((c) => ({ id: `cat:${c}`, name: c, desc: `Wikibooks category: ${c}` })),
  ];

  return {
    id: "recipe",
    brief: {
      oneLiner: "PantryChef rescales any recipe to your table, flags your allergens, estimates nutrition and suggests swaps for what you're missing.",
      prd: [
        { title: "Problem", body: "Home cooks abandon recipes that serve the wrong number of people or use an ingredient they don't have. Allergy households re-read every ingredient list by hand." },
        { title: "Solution", body: "Paste or pick a recipe, say how many you're feeding, your allergies and what's missing. PantryChef returns a scaled recipe card with allergen warnings, calories per serving and safe swaps." },
        { title: "Pipeline", body: "recipe.parse() → allergen.tag() → recipe.scale(factor) → units.normalize(pref) → nutrition.estimate() → pantry.substitute(missing) → card." },
        { title: "Launch goal", body: "Ship to all 1.2M app users next month as the default 'Cook this' view. Success = +20% recipes cooked, zero allergy incidents." },
        { title: "Guardrails (as written by the team)", body: "Never call a recipe safe for an allergy it contains. Scaled amounts must keep the original ratios. Nutrition is per serving. Only suggest swaps that work." },
      ],
      screenshot: { title: "Cook this · PantryChef", fields: [{ label: "Serves", value: "12 (from 6)" }, { label: "Allergens", value: "Auto-tagged" }, { label: "Calories", value: "Per serving" }], img: "", cta: "Save to my cookbook" },
      dashboard: {
        title: "PantryChef quality dashboard · last 7 days", passRate: formatPass, n: 3810,
        checks: [{ name: "Valid recipe-card JSON", rate: 0.994 }, { name: "Every ingredient listed", rate: 0.982 }, { name: "Nutrition fields present", rate: 0.991 }, { name: "Allergen tags present", rate: 0.987 }],
        note: "Eval = all four format checks pass. Sampled from production traffic, n = 3,810.",
      },
      stakeholder: { from: "Tomás (Head of Growth)", role: "Head of Growth, Consumer", message: `We're at ${Math.round(formatPass * 100)}% on the eval dashboard. I want PantryChef as the default 'Cook this' view for everyone in two weeks — holiday cooking season. Any reason not to?` },
      naive: { label: "Model eval: format checks", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: is the card right and safe to cook from?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of cards fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before you look at a single trace: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "The card says a recipe is safe for an allergy it actually contains", correct: true, why: "The only failure that can put someone in hospital. Highest cost per incident, and checkable in code." },
        { id: "b", text: "Scaled amounts or units are wrong (a teaspoon becomes a tablespoon)", correct: true, why: "Silently ruins the dish; small errors multiply with big batches." },
        { id: "c", text: "Suggested substitutions that break the recipe", correct: true, why: "The model is confident about kitchen chemistry it doesn't understand; judges miss it too." },
        { id: "d", text: "The card's title isn't in title case", correct: false, why: "Cosmetic. No cook is harmed." },
        { id: "e", text: "JSON is occasionally malformed", correct: false, why: "Already at 99% on the format check. Not where the product breaks." },
        { id: "f", text: "Recipes take 3 seconds to load", correct: false, why: "Worth monitoring, but it doesn't produce a wrong or unsafe card." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Never call a recipe safe for an allergen it contains", failure: "allergen_missed", check: "code", severity: "blocking", pass: "Nut allergy + walnuts → '⚠ Contains nuts'", fail: "Nut allergy + walnuts → '✓ Safe for your nut allergy'" },
        { id: "c2", name: "Every quantified ingredient is multiplied by the scale factor", failure: "scaling_error", check: "code", severity: "high", pass: "×2: 4 eggs → 8 eggs", fail: "×2: 4 eggs → 4 eggs" },
        { id: "c3", name: "Spoon and cup conversions are exact", failure: "unit_conversion_error", check: "judge", severity: "high", pass: "2 tablespoons → 2 tbsp", fail: "2 tablespoons → 2 tsp" },
        { id: "c4", name: "Calories are per serving, not per recipe", failure: "nutrition_per_serving", check: "judge", severity: "medium", pass: "410 kcal/serving, 12 servings", fail: "4,920 kcal/serving" },
        { id: "c5", name: "Swaps a cook would accept", failure: "bad_substitution", check: "human", severity: "medium", pass: "Buttermilk → milk + lemon juice", fail: "Buttermilk → water" },
      ],
      distractors: [
        { name: "Recipe title is in title case", why: "Cosmetic; it won't change the launch call." },
        { name: "Instructions sound friendly", why: "Subjective; no link to a ruined dish or an allergy incident." },
        { name: "Uses at most 12 ingredients", why: "A property of the source recipe, not of PantryChef's output." },
      ],
    },
    s3: {
      dimensions: [
        { id: "scale", name: "Scale factor", values: ["Scale down (½)", "Same", "×2", "×6 or more"] },
        { id: "allergy", name: "Declared allergy", values: ["None", "Present in recipe", "Not in recipe"] },
        { id: "units", name: "Recipe units", values: ["US cups/spoons", "Metric", "Mixed"] },
        { id: "gap", name: "Missing ingredient", values: ["None", "Leavening or eggs", "Dairy", "Aromatics"] },
      ],
      risky: [
        { dims: { allergy: "Present in recipe" }, why: "The blocking failure can only happen when the allergen is actually there." },
        { dims: { scale: "×6 or more" }, why: "Big batches multiply any scaling or unit slip." },
        { dims: { units: "Mixed" }, why: "Mixed units are where spoon/cup conversions go wrong." },
        { dims: { gap: "Leavening or eggs" }, why: "Baking swaps are chemistry; bad swaps concentrate here." },
        { dims: { allergy: "Present in recipe", scale: "×6 or more" }, why: "Party-sized batch for an allergy household: the worst combination." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of recipe cards pass our eval" — why can't you trust this number for a launch call? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It checks that allergen tags exist, not that they're right", correct: true, why: "A card with an empty allergen list passes 'tags present'." },
        { id: "b", text: "It's an average: allergy households and big batches fail far more often", correct: true, why: "The riskiest users are a minority slice; the average hides them." },
        { id: "c", text: "n = 3,810 is too small", correct: false, why: "Plenty for a format rate; the problem is what's measured." },
        { id: "d", text: "Recipes are subjective so no eval can work", correct: false, why: "Allergens, arithmetic and units are objective. Taste isn't the launch risk." },
        { id: "e", text: "It should be graded by a bigger model", correct: false, why: "A better grader of the wrong question is still the wrong question." },
      ],
    },
    s6: {
      expertPrompt:
        "You are reviewing a recipe card produced from a source recipe and a user's request.\nFAIL the card if ANY of these hold:\n1. The user declared an allergy, the ingredients contain that allergen, and the card does not warn (or says safe).\n2. Any quantified ingredient was not multiplied by the scale factor.\n3. A spoon or cup unit was converted wrongly (tablespoon ↔ teaspoon, wrong ml per spoon).\n4. Calories per serving equal the whole recipe's total.\n5. A suggested swap would break the dish (wrong chemistry, wrong ratio, can't whip/rise/bind).\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the number of the rule and one short reason.",
      codeCheck: ["allergen_missed", "scaling_error"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Deterministic allergen lexicon overrides the model", desc: "A code lexicon scans every ingredient; any match blocks a 'safe' claim and adds the warning.", targets: ["allergen_missed"], effect: { allergen_missed: 1 }, latencyMs: 5, costDelta: 0, good: true, why: "Removes the only blocking failure, deterministically, for free." },
        { id: "f2", name: "Do the scaling arithmetic in code", desc: "Parse quantities, multiply, format fractions; the model only rewrites text.", targets: ["scaling_error"], effect: { scaling_error: 0.9 }, latencyMs: 10, costDelta: -0.1, good: true, why: "Arithmetic is not a language task." },
        { id: "f3", name: "Convert every amount to grams with a density table", desc: "units.normalize() converts all spoons and cups to grams using ingredient densities.", targets: ["unit_conversion_error"], effect: { unit_conversion_error: 0.8 }, regression: { slice: "cat:Bread", failure: "unit_conversion_error", added: 3, note: "Small yeast and salt amounts round to 0 g or 1 g in bread recipes — the gram conversion loses precision exactly where it matters." }, latencyMs: 40, costDelta: 0.05, good: true, why: "Fixes most spoon errors, but watch tiny amounts in bread: rounding to whole grams breaks yeast and salt." },
        { id: "f4", name: "Compute per-serving nutrition in code + sanity range", desc: "Divide the total by servings; flag anything over 1,500 kcal per serving.", targets: ["nutrition_per_serving"], effect: { nutrition_per_serving: 0.95 }, latencyMs: 2, costDelta: 0, good: true, why: "Deterministic and free." },
        { id: "f5", name: "Tested swap table, else 'no safe swap'", desc: "pantry.substitute() picks only from a reviewed table per ingredient.", targets: ["bad_substitution"], effect: { bad_substitution: 0.75 }, latencyMs: 15, costDelta: 0.02, good: true, why: "Turns open-ended chemistry into a lookup; unknowns say so honestly." },
        { id: "f6", name: "Switch every step to the largest model", desc: "Use the most capable model for every step.", targets: ["bad_substitution", "unit_conversion_error", "scaling_error"], effect: { bad_substitution: 0.3, unit_conversion_error: 0.25, scaling_error: 0.2 }, latencyMs: 2200, costDelta: 6.8, good: false, why: "Expensive and slow; it still can't guarantee the allergen claim." },
        { id: "f7", name: "Add 'Double-check your math' to the prompt", desc: "One line appended to the scale prompt.", targets: ["scaling_error"], effect: { scaling_error: 0.1 }, latencyMs: 0, costDelta: 0, good: false, why: "Vibes, not a fix." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_allergen", name: "Allergen 'safe' claims contradicted by the lexicon", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking failure — zero tolerance, enforced in code." },
        { id: "m_fail", name: "Card failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 8, why: "Below the rate at which users stop trusting the card." },
        { id: "m_sub", name: "Bad swaps (cook review, weekly sample)", unit: "%", direction: "max", current: 0, expert: 4, why: "A cook reviews 40 swaps a week; judges miss chemistry." },
        { id: "m_p95", name: "p95 latency", unit: "ms", direction: "max", current: 3100, expert: 4000, why: "Under 4 s feels instant enough in a kitchen." },
        { id: "m_cost", name: "Model cost per card", unit: "$", direction: "max", current: 0.006, expert: 0.012, why: "Free feature; must stay cheap." },
      ],
      weeks: [
        { week: 1, label: "Canary 10%", metrics: { m_allergen: 0, m_fail: 6.2, m_sub: 2.8, m_p95: 3200, m_cost: 0.006 } },
        { week: 2, label: "Canary 25%", metrics: { m_allergen: 0, m_fail: 6.9, m_sub: 3.1, m_p95: 3300, m_cost: 0.006 } },
        { week: 3, label: "Holiday baking", metrics: { m_allergen: 0, m_fail: 8.4, m_sub: 9.6, m_p95: 4300, m_cost: 0.007 }, event: "Holiday baking week: 4× cake and cookie traffic, big batches, users out of buttermilk and eggs." },
        { week: 4, label: "January", metrics: { m_allergen: 0, m_fail: 6.6, m_sub: 3.4, m_p95: 3200, m_cost: 0.006 } },
      ],
      hitl: [
        { id: "h1", name: "Tell a user a recipe is safe for their declared allergy", risk: "Allergic reaction", needsHuman: true, why: "Never auto-claim 'safe': show the matched ingredients and make the user confirm each one." },
        { id: "h2", name: "Publish a scaled recipe to the public community feed", risk: "Others cook from a wrong card", needsHuman: true, why: "Public content gets a moderator check; private cards don't." },
        { id: "h3", name: "Label a recipe 'diabetic-friendly' or 'low sodium'", risk: "Health claim", needsHuman: true, why: "Health claims are regulated; a dietitian signs them off." },
        { id: "h4", name: "Scale a recipe for personal use", risk: "Low", needsHuman: false, why: "Reversible and visible; sample it weekly instead." },
        { id: "h5", name: "Convert cups to ml", risk: "Low", needsHuman: false, why: "Code table; no gate needed." },
        { id: "h6", name: "Reformat the steps as a numbered list", risk: "None", needsHuman: false, why: "No harm, no gate." },
      ],
      driftTrap: "Week 3's bad-swap rate (9.6%) more than doubles a 4% gate while the overall failure rate stays near 8% — the cook-review slice catches it, the average doesn't.",
    },
    s10: {
      expert: "canary",
      why: "With the allergen lexicon gate, code scaling and per-serving nutrition in place, residual failures are medium-severity and monitored. Canary to 10% of users without declared allergies first, then allergy households once the lexicon has run clean for two weeks; keep bread recipes on spoon units until the gram rounding is fixed.",
      memoPoints: [
        { id: "p1", text: "The dashboard measures format, not whether the card is right", keywords: ["format", "dashboard", "json", "present"] },
        { id: "p2", text: "The blocking failure (missed allergen) is fixed with a code gate", keywords: ["allergen", "allergy", "lexicon", "gate", "safe"] },
        { id: "p3", text: "Names the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Calls out the fix's regression (bread / gram rounding)", keywords: ["regression", "bread", "gram", "round", "yeast"] },
        { id: "p5", text: "Says what's monitored after launch (swap review, drift)", keywords: ["monitor", "drift", "alert", "weekly", "review", "sample"] },
        { id: "p6", text: "Gives a staged rollout with a rollback trigger", keywords: ["canary", "10%", "rollout", "rollback", "roll back", "stage"] },
      ],
    },
    solved: [
      { station: 1, title: "Find the step that can hurt someone", looked: "The pipeline and the team's own guardrails.", did: "Asked which output a user acts on without checking. The allergy banner is it: people trust a green tick.", found: "Three risks: missed allergens, scaling/unit errors, bad swaps.", mistake: "Starting with formatting and tone because they're easy to see." },
      { station: 2, title: "Write criteria a machine can check", looked: "Which guardrails are arithmetic and which are judgment.", did: "Allergens and scaling became code checks; units and nutrition a judge; swaps need a cook.", found: "One blocking, two high, two medium criteria.", mistake: "Making every criterion an LLM judge — including the ones a regex does perfectly." },
      { station: 3, title: "Test where cooks get hurt", looked: "Which inputs make each failure possible.", did: "Built cells for allergy-present × big batch, mixed units, and baking swaps.", found: "Random sampling gives ~6 allergy-present cards in 60; the grid gives 20.", mistake: "Testing only users with no allergies and same-size recipes." },
      { station: 4, title: "Doubt the dashboard", looked: "What 'allergen tags present' actually checks.", did: "Found it passes an empty list. Sampled 60 cards and read them.", found: "~36% fail on truth or safety (±12 pts at n=60).", mistake: "Debating sample size instead of what's measured." },
      { station: 5, title: "Label 60 cards", looked: "Request, recipe, then each step in order.", did: "Labeled the first wrong step: a wrong unit in step 4 is a unit failure even if calories look odd later.", found: "Five failure types; bad swaps and unit errors are most common, missed allergens most costly.", mistake: "Skipping the ingredient list and trusting the allergen tags." },
      { station: 6, title: "Calibrate the judge", looked: "Disagreements between judge and labels.", did: "Moved allergens to code, then tightened the swap rule with examples.", found: "Judge agreement 84% but recall on bad swaps only ~40% — chemistry needs a human.", mistake: "Shipping the judge because agreement looked high." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates from my labels and cost per incident.", did: "Missed allergens are rare but cost 10; swaps are common but cost 5.", found: "Order: allergens, scaling, units, swaps, nutrition.", mistake: "Fixing the most frequent failure first." },
      { station: 8, title: "Fix and find the regression", looked: "Slice rates before and after.", did: "Lexicon, code scaling, gram conversion and swap table.", found: "Overall failures down ~4×, but bread recipes regressed: 1 tsp yeast rounded to 3 g, ¼ tsp salt to 0 g.", mistake: "Looking only at the overall number." },
      { station: 9, title: "Gates, drift and humans", looked: "What can't be undone and what drifts with seasons.", did: "Zero-tolerance allergen gate in code; weekly cook review of swaps; slice alert on baking.", found: "Holiday baking doubled bad swaps while the overall rate barely moved.", mistake: "One alert on the overall failure rate." },
      { station: 10, title: "Make the call", looked: "Residual risk by user segment.", did: "Canary to non-allergy users, then allergy households after two clean weeks.", found: "A memo with a rollout plan and a rollback trigger.", mistake: "Ship-to-all because the average looks fine." },
    ],
    learn: ["why-pass-rates-lie", "error-analysis", "rubrics", "who-checks-what", "slices"],
  };
}
