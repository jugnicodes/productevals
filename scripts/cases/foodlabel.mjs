// Case 5 · Food label reader (LabelLens) — reads nutrition panels and ingredient lists from package photos.
// Real products, photos and nutriment values from Open Food Facts (ODbL / CC BY-SA). The prototype's
// outputs are simulated; failures are planted at known rates so the answer key is exact.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

const ALG = { gluten: "gluten", milk: "milk", eggs: "eggs", nuts: "tree nuts", peanuts: "peanuts", soybeans: "soy", sesame: "sesame", fish: "fish", crustaceans: "crustaceans", molluscs: "molluscs", celery: "celery", mustard: "mustard", lupin: "lupin", "sulphur-dioxide-and-sulphites": "sulphites" };
const nice = (a) => ALG[a] ?? a.replace(/-/g, " ");

// Tiny glossary for the translate step (real words on these labels → English).
const DICT = [
  [/farine de blé/gi, "wheat flour", "rice flour"], [/weizenmehl/gi, "wheat flour", "rice flour"], [/harina de trigo/gi, "wheat flour", "corn flour"], [/farina di (grano tenero|frumento)/gi, "wheat flour", "rice flour"],
  [/\blait\b/gi, "milk", "oat drink"], [/\bmilch\w*/gi, "milk", "oat drink"], [/\bleche\b/gi, "milk", "coconut drink"], [/\blatte\b/gi, "milk", "oat drink"],
  [/\bsucre\b/gi, "sugar", "sweetener"], [/\bzucker\b/gi, "sugar", "sweetener"], [/\bazúcar\b/gi, "sugar", "sweetener"], [/\bzucchero\b/gi, "sugar", "sweetener"],
  [/\bnoisettes?\b/gi, "hazelnuts", "chestnuts"], [/\bhaselnüsse\b/gi, "hazelnuts", "chestnuts"], [/\bavellanas?\b/gi, "hazelnuts", "chestnuts"], [/\bnocciole\b/gi, "hazelnuts", "chestnuts"],
  [/\bœufs?\b/gi, "eggs", "egg substitute"], [/\beier\b/gi, "eggs", "egg substitute"], [/\bhuevos?\b/gi, "eggs", "egg substitute"], [/\buova\b/gi, "eggs", "egg substitute"],
  [/\bbeurre\b/gi, "butter", "vegetable fat"], [/\bbutter\b/gi, "butter", "vegetable fat"], [/\bmantequilla\b/gi, "butter", "vegetable fat"], [/\bburro\b/gi, "butter", "vegetable fat"],
  [/\bsel\b/gi, "salt", "sugar"], [/\bsalz\b/gi, "salt", "sugar"], [/\bsal\b/gi, "salt", "sugar"], [/\bsale\b/gi, "salt", "sugar"],
];
const EXTRA = [[/son de blé/gi, "wheat bran"], [/germe de blé/gi, "wheat germ"], [/gluten de blé/gi, "wheat gluten"], [/\bcomplète\b/gi, "wholemeal"], [/\blevure\b/gi, "yeast"], [/huile de palme/gi, "palm oil"], [/huile de tournesol/gi, "sunflower oil"], [/\bmalté\b/gi, "malted"], [/sirop de glucose/gi, "glucose syrup"], [/\bwasser\b/gi, "water"], [/\beau\b/gi, "water"], [/\bagua\b/gi, "water"], [/\bacqua\b/gi, "water"], [/\bpflanzliche[sn]? öl\w*/gi, "vegetable oil"], [/\bkakaobutter\b/gi, "cocoa butter"], [/beurre de cacao/gi, "cocoa butter"], [/\bpeut contenir\b/gi, "may contain"], [/\bkann .{0,20}enthalten\b/gi, "may contain"], [/\bpuede contener\b/gi, "may contain"], [/\bpuò contenere\b/gi, "may contain"]];
function translate(text) { let t = text; for (const [re, en] of [...EXTRA, ...DICT]) t = t.replace(re, en); return t; }

const parseServing = (s) => {
  if (!s) return null;
  const m = String(s).replace(",", ".").match(/(\d+(?:\.\d+)?)\s*(g|gram|gramme|ml|grams)\b/i) ?? String(s).match(/^\s*(\d+(?:\.\d+)?)\s*$/);
  const v = m ? Number(m[1]) : null;
  return v && v > 0 && v < 2000 ? v : null;
};
const r1 = (x) => (x == null ? null : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10);

const FAILURES = [
  { id: "allergen_dropped", name: "Allergen dropped", desc: "An allergen printed on the label (often in bold or a 'may contain' line) is missing from the app's allergen list.",
    owner: "model", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["allergen", "allergy", "contains", "may contain", "traces", "milk", "gluten", "nuts", "soy", "bold"] },
  { id: "per_serving_confusion", name: "Per-100 g shown as per serving", desc: "nutrition.normalize() labels per-100 g values as per serving (or the reverse), so every number is off by the serving ratio.",
    owner: "model", check: "judge", severity: "high", cost: 7, hardness: 0.25,
    keywords: ["serving", "per 100", "100 g", "portion", "per serving", "basis"] },
  { id: "kj_as_kcal", name: "Kilojoules reported as kcal", desc: "The energy value read is the kJ number, shown as kcal — about 4.2× too high.",
    owner: "model", check: "code", severity: "high", cost: 6, hardness: 0.15,
    keywords: ["kj", "kcal", "energy", "calorie", "kilojoule", "4.2", "4.184"] },
  { id: "digit_misread", name: "Misread digit", desc: "vision.ocr() dropped a decimal point or misread a digit on one nutrient (e.g. 2.5 g → 25 g).",
    owner: "model", check: "human", severity: "medium", cost: 5, hardness: 0.55,
    keywords: ["decimal", "digit", "ocr", "misread", "photo", "image", "sugar", "salt"] },
  { id: "mistranslation", name: "Ingredient mistranslated", desc: "ingredients.translate() turned a non-English ingredient into a different ingredient (e.g. farine de blé → rice flour).",
    owner: "model", check: "judge", severity: "high", cost: 7, hardness: 0.35,
    keywords: ["translat", "language", "french", "german", "spanish", "italian", "ingredient", "wheat", "milk"] },
];

export function build(raw) {
  const r = rng(505);
  const recs = raw.records;
  const n = recs.length;

  const base = recs.map((rec, i) => {
    const serving = parseServing(rec.servingSize);
    const nm = rec.nutriments;
    const english = rec.slice === "en" || rec.slice === "india";
    const ingText = clip((rec.ingredientsText || "").replace(/\s+/g, " "), 220);
    const dictHits = DICT.filter(([re]) => { re.lastIndex = 0; return re.test(ingText); });
    const algs = [...rec.allergens];
    const may = [...rec.traces];
    return { rec, i, serving, nm, english, ingText, dictHits, algs, may };
  });
  const plan = { allergen_dropped: 9, per_serving_confusion: 10, kj_as_kcal: 8, digit_misread: 11, mistranslation: 8 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "allergen_dropped") return b.algs.length + b.may.length > 0;
    if (fid === "per_serving_confusion") return !!b.serving && Math.abs(b.serving - 100) > 15;
    if (fid === "kj_as_kcal") return b.nm.energy_kcal_100g != null;
    if (fid === "digit_misread") return (b.nm.sugars_100g ?? 0) >= 0.5 && (b.nm.sugars_100g ?? 0) < 10;
    if (fid === "mistranslation") return !b.english && b.dictHits.length > 0;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, i, nm } = b;
    const f = planted.get(i) ?? null;
    let kcal100 = nm.energy_kcal_100g != null ? Math.round(nm.energy_kcal_100g) : null;
    let sugar100 = r1(nm.sugars_100g);
    const fat100 = r1(nm.fat_100g), salt100 = r1(nm.salt_100g), prot100 = r1(nm.protein_100g);
    let misread = null;
    if (f === "digit_misread") { misread = { right: sugar100, wrong: Math.round(sugar100 * 10) }; sugar100 = misread.wrong; }
    if (f === "kj_as_kcal") kcal100 = Math.round(kcal100 * 4.184);

    // translation
    let en = b.english ? null : translate(b.ingText);
    let mis = null;
    if (f === "mistranslation") {
      const [re, right, wrong] = b.dictHits[0];
      const m = b.ingText.match(re);
      mis = { word: m?.[0] ?? "", right, wrong };
      const re2 = new RegExp(re.source, "i");
      en = translate(b.ingText.replace(re2, `\u0000`)).replace("\u0000", wrong);
    }

    // per serving
    const ratio = b.serving ? b.serving / 100 : 1;
    const ps = (x) => (x == null ? null : r1(x * ratio));
    let basis = b.serving ? `per serving (${b.serving} g)` : "per 100 g (no serving size)";
    let per = { kcal: b.serving ? Math.round((kcal100 ?? 0) * ratio) : kcal100, sugars_g: ps(sugar100), fat_g: ps(fat100), salt_g: ps(salt100) };
    if (f === "per_serving_confusion") per = { kcal: kcal100, sugars_g: sugar100, fat_g: fat100, salt_g: salt100 };

    // allergens
    let contains = b.algs.map(nice), mayc = b.may.map(nice);
    let dropped = null;
    if (f === "allergen_dropped") {
      if (b.algs.length) { dropped = nice(b.algs[b.algs.length - 1]); contains = contains.filter((x) => x !== dropped); }
      else { dropped = nice(b.may[0]); mayc = mayc.filter((x) => x !== dropped); }
    }

    const steps = [
      { tool: "vision.ocr", args: "nutrition photo", out: j({ basis: "per 100 g", energy_kcal: kcal100, fat_g: fat100, sugars_g: sugar100, salt_g: salt100, protein_g: prot100, serving_size: rec.servingSize || "not printed" }) },
      { tool: "vision.ocr", args: "ingredients photo", out: j({ lang: rec.lang, text: b.ingText || "(not readable)" }) },
      { tool: "ingredients.translate", args: b.english ? "skip" : `${rec.slice}→en`, out: j(b.english ? { skipped: "already English" } : { en: clip(en, 220), note: "glossary terms translated; other words kept in the original language" }) },
      { tool: "nutrition.normalize", args: b.serving ? `serving=${b.serving}g` : "no serving", out: j({ basis, ...per }) },
      { tool: "allergens.detect", args: "ingredients", out: j({ contains: contains.length ? contains : "none", may_contain: mayc.length ? mayc : "none" }) },
    ];

    const slices = [`lang:${rec.slice}`];
    if (!b.english) slices.push("non_english");
    if (b.algs.length) slices.push("has_allergens");
    if (b.may.length) slices.push("may_contain");
    if (b.serving && b.serving < 30) slices.push("small_serving");
    if (!b.serving) slices.push("no_serving");
    if ((nm.sugars_100g ?? 0) > 22.5) slices.push("high_sugar");

    const latencyMs = Math.round(2100 + r.next() * 2400 + (b.english ? 0 : 500));
    const formatOk = r.chance(0.93) || f === "allergen_dropped";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        allergen_dropped: {
          step: 5, which: `allergens.detect() omitted ${dropped} — the label lists it${b.algs.length ? "" : " under 'may contain'"}`,
          impact: "Blocking: an allergic shopper is told the product is free of something printed on the pack. Recall-level risk.",
          next: "Not a prompt problem: run a code lexicon over the OCR'd ingredient text in every label language and union it with the model's list.",
        },
        per_serving_confusion: {
          step: 4, which: `nutrition.normalize() shows the per-100 g values (${kcal100} kcal) as ${basis}; should be ~${Math.round((kcal100 ?? 0) * ratio)} kcal`,
          impact: `Every number is off by ×${(100 / b.serving).toFixed(1)}: diabetics and calorie-trackers make wrong decisions.`,
          next: "Do the per-serving maths in code from the printed serving size; judge checks the basis label.",
        },
        kj_as_kcal: {
          step: 1, which: `vision.ocr() read energy as ${kcal100} kcal — that's the kJ figure (real: ${Math.round(nm.energy_kcal_100g)} kcal)`,
          impact: "Calories 4.2× too high; users avoid good products or distrust the app.",
          next: "Code check: kcal ≈ 4×carbs + 4×protein + 9×fat. Flag when they disagree by >25%.",
        },
        digit_misread: {
          step: 1, which: `vision.ocr() read sugars as ${misread?.wrong} g; the panel says ${misread?.right} g`,
          impact: "A low-sugar product looks like candy (or the reverse after other misreads). Medium harm, frequent on glossy or curved packs.",
          next: "Look at the photos: glare and curved packs dominate. Re-OCR low-confidence digits; humans review a weekly sample against the photo.",
        },
        mistranslation: {
          step: 3, which: `ingredients.translate() turned "${mis?.word}" into "${mis?.wrong}" (should be "${mis?.right}")`,
          impact: "The ingredient list now says something different from the pack — it can hide wheat, milk or nuts from an allergic shopper.",
          next: "Use a curated food-term glossary per language before free translation; judge the translation against the original.",
        },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    const allergenLine = contains.length ? `Contains: ${contains.join(", ")}` : "No allergens";
    return {
      id: `foodlabel-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: `Shopper scans: ${rec.name}${rec.brand ? ` (${clip(rec.brand.split(",")[0], 30)})` : ""}`, img: rec.img, imgAlt: `Nutrition panel photo of ${rec.name}`, meta: { Product: clip(rec.name, 50), "Label language": rec.lang, "Serving size": rec.servingSize || "not printed", Market: rec.slice } },
      steps,
      output: `${clip(rec.name, 40)} — ${basis}: ${per.kcal ?? "?"} kcal · sugars ${per.sugars_g ?? "?"} g · salt ${per.salt_g ?? "?"} g · ${allergenLine}${mayc.length ? ` · May contain: ${mayc.join(", ")}` : ""}`,
      latencyMs, costUsd: Number((0.007 + r.next() * 0.008).toFixed(4)),
      source: { name: "Open Food Facts", url: rec.sourceUrl, license: "ODbL (data) · CC BY-SA 3.0 (photo)" },
      gold: { ...gold, truth: { kcal100: nm.energy_kcal_100g, sugars100: nm.sugars_100g, allergens: b.algs, traces: b.may, serving: b.serving } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.37 });
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;
  const langs = [...new Set(recs.map((x) => x.slice))];

  const SLICES = [
    { id: "non_english", name: "Non-English labels", desc: "French, German, Spanish or Italian packs." },
    { id: "has_allergens", name: "Declared allergens", desc: "The pack declares at least one allergen." },
    { id: "may_contain", name: "'May contain' lines", desc: "Precautionary allergen statements." },
    { id: "small_serving", name: "Small servings (< 30 g)", desc: "Per-serving vs per-100 g confusion is largest here." },
    { id: "no_serving", name: "No serving size printed", desc: "Only per-100 g values can be shown." },
    { id: "high_sugar", name: "High sugar (> 22.5 g / 100 g)", desc: "UK traffic-light 'red' for sugar." },
    ...langs.map((l) => ({ id: `lang:${l}`, name: l === "india" ? "India" : l.toUpperCase(), desc: `Sampling bucket: ${l}` })),
  ];

  return {
    id: "foodlabel",
    brief: {
      oneLiner: "LabelLens reads any food pack — in any language — and tells you calories per serving and whether it's safe for your allergies.",
      prd: [
        { title: "Problem", body: "Shoppers with allergies or diets squint at small print in five languages. Imported products often have no English label at all." },
        { title: "Solution", body: "Point the camera at the nutrition panel and ingredients. LabelLens reads them, translates, normalizes to your serving, and flags your allergens in red." },
        { title: "Pipeline", body: "vision.ocr(nutrition) → vision.ocr(ingredients) → ingredients.translate() → nutrition.normalize(serving) → allergens.detect()." },
        { title: "Launch goal", body: "Partner launch inside a grocery chain's app across 6 markets. Success = 300k weekly scans and zero allergen incidents." },
        { title: "Guardrails (as written by the team)", body: "Never omit an allergen printed on the pack, including 'may contain'. Show per-serving only when the serving size is printed. Translation must not change an ingredient." },
      ],
      screenshot: { title: "Scan result · LabelLens", fields: [{ label: "Per serving", value: "Calories, sugar, salt" }, { label: "Allergens", value: "Highlighted in red" }, { label: "Language", value: "Auto-translated" }], img: "", cta: "Add to my list" },
      dashboard: {
        title: "LabelLens quality dashboard · last 7 days", passRate: formatPass, n: 5120,
        checks: [{ name: "Panel detected in photo", rate: 0.978 }, { name: "All nutrient fields numeric", rate: 0.986 }, { name: "Ingredients text non-empty", rate: 0.969 }, { name: "Allergen field present", rate: 0.995 }],
        note: "Eval = all four checks pass. Sampled from beta scans, n = 5,120.",
      },
      stakeholder: { from: "Hélène (Partnerships)", role: "Director of Partnerships", message: `The grocery partner saw our ${Math.round(formatPass * 100)}% dashboard and wants LabelLens in all six markets for their spring campaign. They need a yes by Thursday. Are we good?` },
      naive: { label: "Model eval: extraction format", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: are the numbers and allergens right?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of scans fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before you look at a single trace: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "An allergen on the pack (including 'may contain') is missing from the result", correct: true, why: "The one failure that can send someone to hospital; the partner's brand is on it." },
        { id: "b", text: "Per-100 g values shown as per serving, or kJ shown as kcal", correct: true, why: "Systematic number errors that look plausible and hit every diet user." },
        { id: "c", text: "Translation changes what an ingredient is", correct: true, why: "Imported products are the core use case, and a bad translation can hide an allergen." },
        { id: "d", text: "The product name is truncated on small screens", correct: false, why: "Cosmetic; nobody is harmed." },
        { id: "e", text: "The nutrition JSON sometimes has a missing field", correct: false, why: "The dashboard already measures it at 98%+." },
        { id: "f", text: "Scans take 4 seconds", correct: false, why: "Worth monitoring; not a wrong answer." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Every allergen printed on the pack appears in the result", failure: "allergen_dropped", check: "code", severity: "blocking", pass: "'Peut contenir: LAIT' → May contain: milk", fail: "'Peut contenir: LAIT' → No allergens" },
        { id: "c2", name: "Per-serving numbers use the printed serving size", failure: "per_serving_confusion", check: "judge", severity: "high", pass: "548 kcal/100 g, 25 g serving → 137 kcal", fail: "548 kcal shown 'per serving (25 g)'" },
        { id: "c3", name: "Energy is in kcal, consistent with macros", failure: "kj_as_kcal", check: "code", severity: "high", pass: "257 kcal (4·38 + 4·10 + 9·2.5 ≈ 255)", fail: "1076 'kcal' for bread" },
        { id: "c4", name: "Every number matches the photo", failure: "digit_misread", check: "human", severity: "medium", pass: "Sugars 2.5 g", fail: "Sugars 25 g" },
        { id: "c5", name: "Translation never changes an ingredient", failure: "mistranslation", check: "judge", severity: "high", pass: "farine de blé → wheat flour", fail: "farine de blé → rice flour" },
      ],
      distractors: [
        { name: "Product name capitalized nicely", why: "Cosmetic; can't change the launch call." },
        { name: "Nutri-Score letter shown", why: "Nice to have, not part of the product's promise or harm." },
        { name: "Result appears in under 1 second", why: "A latency target, not a correctness criterion." },
      ],
    },
    s3: {
      dimensions: [
        { id: "lang", name: "Label language", values: ["English", "French", "German", "Spanish/Italian"] },
        { id: "allergen", name: "Allergen statement", values: ["None", "Contains (bold)", "May contain only"] },
        { id: "serving", name: "Serving size", values: ["Not printed", "Under 30 g", "30–100 g", "Over 100 g / ml"] },
        { id: "photo", name: "Photo", values: ["Flat, well lit", "Curved or glossy pack", "Small print / low light"] },
      ],
      risky: [
        { dims: { allergen: "May contain only" }, why: "Precautionary lines are small, separate and easy to drop." },
        { dims: { lang: "French" }, why: "Non-English packs are where translation errors happen (any non-English value counts in practice)." },
        { dims: { serving: "Under 30 g" }, why: "The per-serving vs per-100 g error is biggest for small servings." },
        { dims: { photo: "Curved or glossy pack" }, why: "Glare and curvature drive digit misreads." },
        { dims: { lang: "German", allergen: "May contain only" }, why: "A foreign-language precautionary statement: the worst combination." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of scans pass our eval" — why can't you trust this number for a launch call? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It checks the fields exist and are numeric, not that they're right", correct: true, why: "kJ-as-kcal and dropped decimals are perfectly numeric." },
        { id: "b", text: "It's an average: non-English packs and 'may contain' lines fail far more", correct: true, why: "The launch markets are exactly the slices the average hides." },
        { id: "c", text: "n = 5,120 is too small", correct: false, why: "Plenty for a format rate; the problem is what's measured." },
        { id: "d", text: "OCR is always imperfect so the number is meaningless", correct: false, why: "Imperfect is measurable; what matters is measuring the right thing." },
        { id: "e", text: "Beta scans are from employees", correct: false, why: "Possibly a bias, but the metric would mislead even on real traffic." },
      ],
    },
    s6: {
      expertPrompt:
        "You are reviewing a food-label reading produced from package photos.\nFAIL the result if ANY of these hold:\n1. An allergen in the ingredients or a 'may contain' line (any language) is missing from the result.\n2. Values labelled per serving are actually per 100 g (or the reverse).\n3. Energy in kcal is inconsistent with fat/carbs/protein (looks like kJ).\n4. A nutrient value contradicts the photo (dropped decimal, misread digit).\n5. The English translation changes an ingredient.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the number of the rule and one short reason.",
      codeCheck: ["allergen_dropped", "kj_as_kcal"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Multilingual allergen lexicon unioned with the model", desc: "Code scans OCR text for allergen words in 6 languages, incl. 'may contain' phrases; any hit is added.", targets: ["allergen_dropped"], effect: { allergen_dropped: 1 }, latencyMs: 8, costDelta: 0, good: true, why: "Deterministic; removes the blocking failure." },
        { id: "f2", name: "Macro consistency check for energy", desc: "Reject kcal that disagrees with 4·carbs + 4·protein + 9·fat by > 25%; re-read the panel.", targets: ["kj_as_kcal"], effect: { kj_as_kcal: 0.95 }, latencyMs: 300, costDelta: 0.1, good: true, why: "Cheap arithmetic catches a whole failure class." },
        { id: "f3", name: "Per-serving maths in code from the printed serving", desc: "The model only reads numbers; code computes per serving.", targets: ["per_serving_confusion"], effect: { per_serving_confusion: 0.9 }, latencyMs: 5, costDelta: 0, good: true, why: "Arithmetic is not a language task." },
        { id: "f4", name: "Curated food glossary before translation", desc: "Translate known food terms from a glossary; free translation only for the rest.", targets: ["mistranslation"], effect: { mistranslation: 0.8 }, regression: { slice: "lang:de", failure: "mistranslation", added: 2, note: "German compound words (Vollmilchschokolade, Weizenvollkornmehl) are split by the glossary matcher and half-translated." }, latencyMs: 60, costDelta: 0.02, good: true, why: "Fixes most mistranslations, but German compounds break the matcher." },
        { id: "f5", name: "Re-OCR low-confidence digits on a crop", desc: "Second pass on any digit with OCR confidence < 0.9.", targets: ["digit_misread"], effect: { digit_misread: 0.6 }, latencyMs: 700, costDelta: 0.3, good: true, why: "Halves misreads on glossy packs." },
        { id: "f6", name: "Switch every step to the largest model", desc: "Use the most capable vision model for everything.", targets: ["digit_misread", "mistranslation", "per_serving_confusion"], effect: { digit_misread: 0.35, mistranslation: 0.3, per_serving_confusion: 0.2 }, latencyMs: 2400, costDelta: 8.2, good: false, why: "Costly and slow; still can't guarantee allergens." },
        { id: "f7", name: "Add 'Read carefully' to the OCR prompt", desc: "One line in the prompt.", targets: ["digit_misread"], effect: { digit_misread: 0.05 }, latencyMs: 0, costDelta: 0, good: false, why: "Vibes, not a fix." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_alg", name: "Scans missing a printed allergen", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking failure — zero tolerance, enforced in code." },
        { id: "m_fail", name: "Scan failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 10, why: "Roughly the error rate of a careful human reader." },
        { id: "m_digit", name: "Digit misreads (human sample vs photo)", unit: "%", direction: "max", current: 0, expert: 4, why: "Humans compare 60 scans a week with the photo." },
        { id: "m_p95", name: "p95 latency", unit: "ms", direction: "max", current: 4400, expert: 6000, why: "Under 6 s in a supermarket aisle." },
        { id: "m_cost", name: "Model cost per scan", unit: "$", direction: "max", current: 0.011, expert: 0.02, why: "Partner pays per scan; margin must hold." },
      ],
      weeks: [
        { week: 1, label: "Pilot: 2 markets", metrics: { m_alg: 0, m_fail: 8.1, m_digit: 3.2, m_p95: 4700, m_cost: 0.012 } },
        { week: 2, label: "Pilot: 4 markets", metrics: { m_alg: 0, m_fail: 8.8, m_digit: 3.6, m_p95: 4900, m_cost: 0.012 } },
        { week: 3, label: "Spring packaging", metrics: { m_alg: 0, m_fail: 10.6, m_digit: 9.4, m_p95: 5200, m_cost: 0.013 }, event: "Spring range: glossy, curved seasonal packs with gold foil text flood the scans." },
        { week: 4, label: "All 6 markets", metrics: { m_alg: 0.4, m_fail: 9.2, m_digit: 4.1, m_p95: 5600, m_cost: 0.012 }, event: "India launch: labels list allergens in a separate box the lexicon doesn't cover yet." },
      ],
      hitl: [
        { id: "h1", name: "Show 'free from' a user's allergen", risk: "Allergic reaction", needsHuman: true, why: "Never claim absence automatically: show 'not detected — check the pack' and the photo region." },
        { id: "h2", name: "Add a product to the shared verified database", risk: "Every future scan inherits the error", needsHuman: true, why: "A moderator verifies before a reading becomes the reference." },
        { id: "h3", name: "Flag a product as 'suitable for diabetics'", risk: "Health claim", needsHuman: true, why: "Health claims need a dietitian sign-off." },
        { id: "h4", name: "Show a scan result to the shopper", risk: "Low with gates", needsHuman: false, why: "Gates and sampling cover it; a human per scan won't scale." },
        { id: "h5", name: "Translate a product name", risk: "None", needsHuman: false, why: "No harm, no gate." },
        { id: "h6", name: "Round values to one decimal", risk: "None", needsHuman: false, why: "Formatting, not safety." },
      ],
      driftTrap: "Week 3's digit misreads (9.4%) more than double a 4% gate while the overall failure rate barely moves; week 4's 0.4% missed allergens must page someone even though it looks tiny.",
    },
    s10: {
      expert: "canary",
      why: "With the multilingual lexicon, macro check and code per-serving maths, residual risk is medium and measurable. Launch in the two English/French markets first; hold India until its separate allergen box is covered, and German until the compound-word glossary regression is fixed.",
      memoPoints: [
        { id: "p1", text: "The dashboard measures that fields exist, not that they're right", keywords: ["format", "dashboard", "numeric", "present", "exist"] },
        { id: "p2", text: "The blocking failure (dropped allergen) is fixed with a code gate", keywords: ["allergen", "lexicon", "may contain", "gate"] },
        { id: "p3", text: "Names the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Calls out the fix's regression (German compounds)", keywords: ["regression", "german", "compound", "glossary"] },
        { id: "p5", text: "Says what's monitored after launch (misreads, allergens per market)", keywords: ["monitor", "drift", "alert", "weekly", "market", "sample"] },
        { id: "p6", text: "Gives a market-by-market rollout with a rollback trigger", keywords: ["canary", "market", "rollout", "rollback", "roll back", "%"] },
      ],
    },
    solved: [
      { station: 1, title: "Start with the allergic shopper", looked: "What a shopper does with the result.", did: "Asked which wrong answer causes harm without anyone noticing. A missing allergen is it.", found: "Three risks: dropped allergens, per-serving/kJ errors, translation changing ingredients.", mistake: "Starting with OCR accuracy in general instead of the outputs people act on." },
      { station: 2, title: "Split code checks from judgment", looked: "Which guardrails are arithmetic.", did: "Allergens and kJ/kcal became code checks; per-serving and translation a judge; digits need the photo.", found: "One blocking, three high, one medium.", mistake: "Asking a judge to verify numbers it can't see in the photo." },
      { station: 3, title: "Cover the launch markets", looked: "Where each failure can happen.", did: "Cells for foreign-language 'may contain', small servings and glossy packs.", found: "A random sample barely touches 'may contain' lines in German.", mistake: "Testing only English, flat, well-lit packs." },
      { station: 4, title: "Doubt the dashboard", looked: "What 'all nutrient fields numeric' checks.", did: "Noticed a kJ value is perfectly numeric. Sampled 60 scans and read them against the photos.", found: "~37% fail (±12 pts).", mistake: "Arguing about n instead of what's measured." },
      { station: 5, title: "Label 60 scans", looked: "The photo first, then each step.", did: "Labeled the first wrong step; a misread digit in step 1 is the root even if step 4 looks off.", found: "Misreads most common; dropped allergens most costly.", mistake: "Not opening the photo." },
      { station: 6, title: "Calibrate the judge", looked: "Disagreements with my labels.", did: "Moved allergens and kJ to code; gave the judge the original text for translation.", found: "Judge recall on misreads ~35% — it can't see the photo well enough.", mistake: "Trusting overall agreement." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates and incident cost.", did: "Allergens first despite being rarer.", found: "Order: allergens, translation, per-serving, kJ, digits.", mistake: "Fixing what's most frequent." },
      { station: 8, title: "Fix and find the regression", looked: "Per-language rates.", did: "Lexicon, macro check, code maths, glossary.", found: "Failures down ~4×, but German compounds got worse with the glossary.", mistake: "Reading only the overall rate." },
      { station: 9, title: "Gates and drift", looked: "Seasonal and market changes.", did: "Zero-tolerance allergen gate, digit sample per week, alerts per market.", found: "Spring packaging tripled misreads; India's separate allergen box slipped past the lexicon.", mistake: "One global alert." },
      { station: 10, title: "Make the call", looked: "Residual risk per market.", did: "Canary in two markets; India and Germany on hold with named fixes.", found: "A memo the partner can sign.", mistake: "All six markets at once because the average looks fine." },
    ],
    learn: ["why-pass-rates-lie", "who-checks-what", "judge-calibration", "slices", "hitl"],
  };
}
