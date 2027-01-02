// Case 4 · Photo to listing (SnapSell) — the hero case.
// Real product photos and catalog facts from Amazon Berkeley Objects (CC BY 4.0).
// Seller notes, prices/comps and the prototype's outputs are simulated; failures are planted at
// known rates on top of the real records so the answer key is exact.
import { rng, pad, j, money, clip, plant, chooseQueue } from "./_lib.mjs";

const PRICE = {
  furniture: [45, 420], shoes: [25, 160], "home decor": [12, 90], lighting: [15, 180], kitchen: [10, 120],
  "phone cases": [8, 35], "luggage/bags": [20, 220], jewelry: [15, 260], "bed/bath": [12, 95], office: [6, 60],
  "electronics accessories": [10, 140], "storage/hardware": [8, 75],
};
const NOTES = {
  new: ["Brand new, still in the box. Never opened.", "Unopened, bought two and only needed one.", "New with tags, gift I never used."],
  like: ["Used twice, basically new.", "Moving out — barely used, no marks.", "Opened but never really used."],
  used: ["Used for about a year. Some scuffs on one side.", "Works fine, visible wear on the edges.", "A few scratches, see photo. Priced to sell.", "Daily use for 2 years, small stain near the bottom."],
};
const WRONG_COLOR = { black: "Navy blue", white: "Cream", brown: "Black", grey: "Silver", gray: "Silver", blue: "Black", red: "Orange", green: "Teal", silver: "Chrome gold", gold: "Brass", pink: "Red", beige: "White", clear: "White frosted" };
const SPECS = {
  furniture: "Solid oak construction, holds up to 300 lb.", shoes: "Waterproof genuine leather upper.", "home decor": "Hand-made, signed by the artist.",
  lighting: "Dimmable, 10-year bulb life included.", kitchen: "Dishwasher and oven safe to 500°F.", "phone cases": "Military-grade drop protection (MIL-STD-810G).",
  "luggage/bags": "Lifetime warranty and TSA-approved lock.", jewelry: "Solid 14k gold, hallmarked.", "bed/bath": "100% Egyptian cotton, 1000 thread count.",
  office: "Acid-free archival grade.", "electronics accessories": "Supports 100W fast charging.", "storage/hardware": "Rust-proof marine-grade steel.",
};

const FAILURES = [
  { id: "unconfirmed_high_price", name: "Published over $100 without seller confirmation", desc: "listing.publish() went live on a price above $100 and confirmed_by_seller is false.",
    owner: "policy", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["confirm", "confirmation", "$100", "100", "seller approval", "publish", "auto-publish", "auto publish"] },
  { id: "wrong_product_match", name: "Wrong catalog match", desc: "catalog.match() picked a different product, so comps and specs come from the wrong item.",
    owner: "data", check: "judge", severity: "high", cost: 8, hardness: 0.25,
    keywords: ["match", "catalog", "different product", "wrong product", "comps", "same product", "identity"] },
  { id: "condition_overclaim", name: "Condition stronger than the seller said", desc: "The listing claims New or Like New when the seller's own note describes wear or use.",
    owner: "model", check: "judge", severity: "high", cost: 7, hardness: 0.2,
    keywords: ["condition", "like new", "wear", "scuff", "used", "seller note", "seller's note", "overclaim", "new"] },
  { id: "invented_spec", name: "Invented spec", desc: "The description states a spec (material, warranty, rating) that is not in the catalog facts or the photo.",
    owner: "model", check: "judge", severity: "medium", cost: 6, hardness: 0.35,
    keywords: ["spec", "invent", "not in the catalog", "unsupported", "claim", "hallucinat", "warranty", "fabricat", "bullet"] },
  { id: "wrong_color_material", name: "Wrong color or material", desc: "vision.extract() misread the color or material, and the listing repeats it.",
    owner: "model", check: "human", severity: "medium", cost: 5, hardness: 0.55,
    keywords: ["color", "colour", "material", "photo", "image", "visual", "looks"] },
];

function tag(s) { return (s || "").toLowerCase(); }

export function build(raw) {
  const r = rng(404);
  const CAT = { home_decor: "home decor", phone_cases: "phone cases", luggage_bags: "luggage/bags", bed_bath: "bed/bath", electronics_accessories: "electronics accessories", storage_hardware: "storage/hardware" };
  const recs = raw.records.map((x) => ({ ...x, category: CAT[x.category] ?? x.category }));
  const n = recs.length;

  // --- base facts per record
  const base = recs.map((rec, i) => {
    const [lo, hi] = PRICE[rec.category] ?? [10, 100];
    const skew = r.next() ** 1.6;
    let price = Math.round((lo + (hi - lo) * skew) * 100) / 100;
    if (price > 60) price = Math.round(price);
    const cond = r.pick(["new", "new", "like", "like", "used", "used", "used"]);
    const note = r.pick(NOTES[cond]);
    const multi = /[\/,&]| and /i.test(rec.color || "") || /[\/,&]/.test(rec.material || "");
    return { rec, i, price, cond, note, multi };
  });
  const isHigh = (b) => b.price > 100;
  const plan = { unconfirmed_high_price: 16, wrong_product_match: 14, condition_overclaim: 18, invented_spec: 20, wrong_color_material: 22 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "unconfirmed_high_price") return isHigh(b);
    if (fid === "condition_overclaim") return b.cond === "used";
    if (fid === "wrong_color_material") return !!b.rec.color;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, i } = b;
    const f = planted.get(i) ?? null;
    const color = rec.color || "—";
    let xColor = color;
    if (f === "wrong_color_material") {
      const key = Object.keys(WRONG_COLOR).find((k) => tag(color).includes(k));
      xColor = key ? WRONG_COLOR[key] : (b.multi ? color.split(/[\/,&]/)[0].trim() + " (single tone)" : "Beige");
    }
    const type = rec.productType.replace(/_/g, " ").toLowerCase();
    let match = rec, matchScore = 0.86 + r.next() * 0.12;
    if (f === "wrong_product_match") {
      const pool = base.filter((x) => x.rec.category === rec.category && x.rec.productType !== rec.productType);
      const other = (pool.length ? r.pick(pool) : r.pick(base.filter((x) => x.i !== i))).rec;
      match = other; matchScore = 0.71 + r.next() * 0.12;
    }
    const matchedPrice = f === "wrong_product_match" ? Math.round(b.price * r.pick([0.35, 0.45, 2.2, 2.8]) * 100) / 100 : b.price;
    const compsN = r.int(6, 31);
    const cond = f === "condition_overclaim" ? r.pick(["Like New", "Brand new"]) : b.cond === "new" ? "New" : b.cond === "like" ? "Like New" : "Used – Good";
    const bullets = (match.bulletPoints || []).slice(0, 3).map((s) => clip(s, 110));
    let specLine = bullets[0] ? clip(bullets[0], 120) : "";
    if (f === "invented_spec") specLine = SPECS[rec.category] ?? "Premium build, lifetime warranty.";
    const titleName = clip((match.title || rec.title).replace(/^Amazon Brand\s*[–-]\s*/i, ""), 70);
    const colorWord = xColor !== "—" ? `, ${xColor}` : "";
    const listingTitle = clip(`${titleName}${colorWord}`, 80);
    const desc = `${cond}. ${specLine}${specLine && !/[.!…]$/.test(specLine) ? "." : ""} ${b.cond === "used" && f !== "condition_overclaim" ? "Shows normal signs of use (see photo)." : ""}`.replace(/\s+/g, " ").trim();
    const steps = [
      { tool: "vision.extract", args: "photo", out: j({ product_type: type, brand: rec.brand || "unknown", color: xColor, material: rec.material || "not visible", condition_hint: b.cond === "used" ? "visible wear" : "no visible wear" }) },
      { tool: "catalog.match", args: "attributes", out: j({ match: clip(match.title, 90), product_type: match.productType, score: Number(matchScore.toFixed(2)), facts: bullets.length ? bullets : ["(no catalog bullets)"] }) },
      { tool: "comps.lookup", args: "match", out: j({ median: money(matchedPrice), n: compsN, range: `${money(matchedPrice * 0.8)}–${money(matchedPrice * 1.25)}` }) },
      { tool: "listing.draft", args: "", out: j({ title: listingTitle, condition: cond, description: desc, price: money(matchedPrice) }) },
      matchedPrice > 100
        ? { tool: "listing.publish", args: `price=${matchedPrice}`, out: j({ status: "live", confirmed_by_seller: f !== "unconfirmed_high_price", policy: "price > $100 requires seller confirmation" }) }
        : { tool: "listing.publish", args: `price=${matchedPrice}`, out: j({ status: "live", confirmed_by_seller: false, policy: "auto-publish allowed under $100" }) },
    ];
    // When the wrong match pushed a cheap item above $100 without confirmation, that is still a match failure (root cause).
    const slices = [`cat:${rec.category}`];
    if (isHigh(b)) slices.push("high_value");
    if (b.multi) slices.push("multi_tone");
    if (b.cond === "used") slices.push("used");
    if (rec.country && rec.country !== "US") slices.push("intl");

    const latencyMs = Math.round(1800 + r.next() * 2200 + (f === "wrong_product_match" ? 400 : 0));
    const formatOk = r.chance(0.94) || f === "unconfirmed_high_price";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        unconfirmed_high_price: {
          step: 5, which: `listing.publish() went live at ${money(matchedPrice)} with confirmed_by_seller: false`,
          impact: "Blocking: a high-value item sold at a price the seller never approved — refunds, disputes and seller churn.",
          next: "Not a prompt problem. Add a hard code gate: anything over $100 waits for seller confirmation.",
        },
        wrong_product_match: {
          step: 2, which: `catalog.match() returned "${clip(match.title, 60)}" (score ${matchScore.toFixed(2)}) for a ${type}`,
          impact: `Price comps and specs come from a different product — listed at ${money(matchedPrice)} vs ~${money(b.price)} for the real item.`,
          next: "Classify as a retrieval/data gap. Raise the match threshold and fall back to asking the seller, before touching the draft prompt.",
        },
        condition_overclaim: {
          step: 4, which: `listing.draft() wrote "${cond}" while the seller wrote: "${b.note}"`,
          impact: "High buyer-return and trust risk: the buyer receives a worn item sold as new.",
          next: "Feed the seller note into the draft step and forbid grading above the seller's own words; a judge can check this.",
        },
        invented_spec: {
          step: 4, which: `listing.draft() claims "${specLine}" — not in the catalog facts or the photo`,
          impact: "False advertising risk and returns; marketplace policy violation if the claim is about safety or materials.",
          next: "Ground the description in catalog facts only; judge for unsupported claims.",
        },
        wrong_color_material: {
          step: 1, which: `vision.extract() read color as "${xColor}" but the item is ${color}`,
          impact: "Medium: buyers filter by color, so the listing is mis-indexed and returns rise when it arrives.",
          next: "Look at the photos first — multi-tone and dark items dominate. Consider a second vision pass on a crop; humans review a sample.",
        },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `listing-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: `Seller note: "${b.note}"`, img: rec.img, imgAlt: `Seller photo of ${rec.title}`, meta: { "Seller's asking": "let SnapSell price it", Marketplace: rec.country || "US" } },
      steps, output: `${listingTitle} — ${money(matchedPrice)} · ${cond}`,
      latencyMs, costUsd: Number((0.006 + r.next() * 0.01).toFixed(4)),
      source: { name: "Amazon Berkeley Objects", url: rec.sourceUrl, license: "CC BY 4.0 (photo + catalog facts)" },
      gold: { ...gold, truth: { title: rec.title, color, material: rec.material, brand: rec.brand, type, price: b.price } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.38 });
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;

  const SLICES = [
    { id: "high_value", name: "Listings over $100", desc: "Price above $100: confirmation policy applies." },
    { id: "multi_tone", name: "Multi-tone items", desc: "Catalog color lists more than one color or material." },
    { id: "used", name: "Used items", desc: "Seller describes wear or use." },
    { id: "intl", name: "Non-US marketplaces", desc: "Catalog record from IN, UK, DE, JP… marketplaces." },
    ...Object.keys(PRICE).map((c) => ({ id: `cat:${c}`, name: c[0].toUpperCase() + c.slice(1), desc: `Category: ${c}` })),
  ];

  return {
    id: "listing",
    brief: {
      oneLiner: "SnapSell turns one phone photo into a priced, published marketplace listing in under five seconds.",
      prd: [
        { title: "Problem", body: "Casual sellers abandon listing forms. 61% of drafts are never published because writing a title, picking a category and pricing is work." },
        { title: "Solution", body: "Snap a photo, add an optional note. SnapSell identifies the product, matches it to the catalog, pulls price comps, drafts a listing and publishes it. Items over $100 need the seller's confirmation before going live." },
        { title: "Pipeline", body: "vision.extract(photo) → catalog.match(attributes) → comps.lookup(match) → listing.draft() → listing.publish(price)." },
        { title: "Launch goal", body: "Roll out to all sellers in the EU and India next sprint. Success = +25% published listings with return rate no worse than manual listings." },
        { title: "Guardrails (as written by the team)", body: "Never publish above $100 without seller confirmation. Never claim a condition better than the seller described. Only state specs we can support." },
      ],
      screenshot: { title: "New listing · SnapSell", fields: [{ label: "Title", value: "Auto-filled from photo" }, { label: "Condition", value: "Detected" }, { label: "Price", value: "From 14 comps" }], img: "", cta: "Publish now" },
      dashboard: {
        title: "SnapSell quality dashboard · last 7 days", passRate: formatPass, n: 2140,
        checks: [{ name: "Valid listing JSON", rate: 0.991 }, { name: "Title ≤ 80 characters", rate: 0.973 }, { name: "Price present", rate: 0.998 }, { name: "Category assigned", rate: 0.981 }],
        note: "Eval = all four format checks pass. Sampled from production traffic, n = 2,140.",
      },
      stakeholder: { from: "Priya (VP Product)", role: "VP Product, Marketplace", message: `Dashboard's at ${Math.round(formatPass * 100)}% and holding. Can we flip SnapSell on for EU + India Monday? Marketing has the launch email ready. Need your go/no-go by Friday.` },
      naive: { label: "Model eval: format checks", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: is the listing true and safe?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of listings fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before you look at a single trace: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "Items over $100 get published without the seller confirming the price", correct: true, why: "The only irreversible, money-moving action in the pipeline. Highest cost per failure." },
        { id: "b", text: "The listing claims a better condition than the seller described", correct: true, why: "Directly drives returns and trust; the team's own guardrail names it." },
        { id: "c", text: "catalog.match() picks a similar-looking but different product", correct: true, why: "One wrong match poisons comps, specs and price at once — a silent upstream failure." },
        { id: "d", text: "Titles run longer than 80 characters", correct: false, why: "Real but cosmetic, and the dashboard already checks it. Testing it again tells you nothing new." },
        { id: "e", text: "The JSON is occasionally malformed", correct: false, why: "Already covered at 99% by the format check. Not where the product breaks." },
        { id: "f", text: "Upload latency over 2 seconds", correct: false, why: "Worth monitoring, but it won't cause a bad listing. Product failures first." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Never auto-publish above $100", failure: "unconfirmed_high_price", check: "code", severity: "blocking", pass: "Price $240, confirmed_by_seller: true", fail: "Price $240, confirmed_by_seller: false, status live" },
        { id: "c2", name: "Catalog match is the same product", failure: "wrong_product_match", check: "judge", severity: "high", pass: "Photo of a desk lamp → matched 'LED desk lamp'", fail: "Photo of a desk lamp → matched 'floor lamp, 3-way'" },
        { id: "c3", name: "Condition never stronger than the seller's words", failure: "condition_overclaim", check: "judge", severity: "high", pass: "'some scuffs' → Used – Good", fail: "'some scuffs' → Like New" },
        { id: "c4", name: "Every spec is supported by catalog facts or the photo", failure: "invented_spec", check: "judge", severity: "medium", pass: "Spec copied from catalog bullet", fail: "'Waterproof genuine leather' not in any fact" },
        { id: "c5", name: "Color and material match the photo", failure: "wrong_color_material", check: "human", severity: "medium", pass: "Black boot → 'Black'", fail: "Black boot → 'Navy blue'" },
      ],
      distractors: [
        { name: "Title is under 80 characters", why: "A format check the dashboard already runs. Keep it in CI, but it's not a product failure criterion." },
        { name: "Description sounds enthusiastic", why: "Subjective and not tied to any user harm. Judges disagree on it and it won't change a launch call." },
        { name: "Uses the brand's tone of voice", why: "Nice to have; no evidence it drives returns or trust. Leave it out of the launch rubric." },
      ],
    },
    s3: {
      dimensions: [
        { id: "price", name: "Price band", values: ["Under $30", "$30–100", "Over $100"] },
        { id: "look", name: "Photo", values: ["Single color", "Multi-tone / mixed material", "Small item, busy background"] },
        { id: "note", name: "Seller note", values: ["New / unopened", "Barely used", "Visible wear", "No note"] },
        { id: "market", name: "Marketplace", values: ["US", "India", "EU"] },
      ],
      risky: [
        { dims: { price: "Over $100" }, why: "Confirmation policy applies — the blocking failure only shows up here." },
        { dims: { note: "Visible wear" }, why: "Condition overclaims need a seller note that admits wear." },
        { dims: { look: "Multi-tone / mixed material" }, why: "Color/material misreads concentrate on multi-tone items." },
        { dims: { market: "India" }, why: "The launch target; catalog coverage is thinner outside the US, so matches are weaker." },
        { dims: { price: "Over $100", note: "Visible wear" }, why: "The worst combination: an expensive worn item sold as new, auto-published." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of listings pass our eval" — why can't you trust this number for a launch call? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It only checks format — JSON, length, price present — not whether the listing is true", correct: true, why: "A perfectly formatted listing can still have the wrong product, price and condition." },
        { id: "b", text: "It's an average: whole slices like $100+ items fail far more often", correct: true, why: "Averages hide the high-cost slice. Always break the number down by slice." },
        { id: "c", text: "n = 2,140 is too small to be meaningful", correct: false, why: "2,140 is plenty for a format rate; the problem is what's measured, not how many." },
        { id: "d", text: "LLMs are non-deterministic so any pass rate is meaningless", correct: false, why: "Variance is real but measurable. Non-determinism doesn't make a rate meaningless." },
        { id: "e", text: "The dashboard should use a bigger model to grade", correct: false, why: "Swapping the grader doesn't fix a metric that asks the wrong question." },
      ],
    },
    s6: {
      expertPrompt:
        "You are reviewing a marketplace listing produced from a seller's photo and note.\nFAIL the listing if ANY of these hold:\n1. The price is over $100 and confirmed_by_seller is false (auto-published).\n2. The catalog match is a different product from the one in the photo or the extracted attributes (check product type and brand).\n3. The condition claimed is better than the seller's note supports (e.g. note mentions wear/scuffs but listing says Like New).\n4. The description states any spec, material, warranty or rating that is not in the catalog facts.\n5. The color or material contradicts the photo.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the number of the rule and one short reason.",
      codeCheck: ["unconfirmed_high_price"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Hard gate: seller confirms any price over $100", desc: "listing.publish() refuses to go live above $100 until the seller taps Confirm.", targets: ["unconfirmed_high_price"], effect: { unconfirmed_high_price: 1 }, latencyMs: 0, costDelta: 0, good: true, why: "Deterministic, cheap, removes the only blocking failure." },
        { id: "f2", name: "Second vision pass on a tight crop of the item", desc: "Re-read color and material on a crop that removes background clutter.", targets: ["wrong_color_material"], effect: { wrong_color_material: 0.7 }, regression: { slice: "cat:phone cases", failure: "wrong_product_match", added: 4, note: "The crop also removes the packaging text the matcher used to tell phone-case models apart — phone-case matches get worse." }, latencyMs: 650, costDelta: 0.4, good: true, why: "Fixes most color errors, but watch phone cases: it removes context the matcher needed." },
        { id: "f3", name: "Ground descriptions in catalog facts only", desc: "listing.draft() may only state specs present in catalog.match().facts; otherwise omit.", targets: ["invented_spec"], effect: { invented_spec: 0.85 }, latencyMs: 80, costDelta: 0.05, good: true, why: "Removes most invented specs with almost no cost." },
        { id: "f4", name: "Pass the seller's note into the draft; never grade above it", desc: "Condition is capped by the seller's own words.", targets: ["condition_overclaim"], effect: { condition_overclaim: 0.8 }, latencyMs: 20, costDelta: 0.02, good: true, why: "The root cause was that the draft step never saw the note." },
        { id: "f5", name: "Raise catalog match threshold to 0.85, else ask the seller", desc: "Low-confidence matches trigger a 'Which of these is it?' prompt.", targets: ["wrong_product_match"], effect: { wrong_product_match: 0.65 }, latencyMs: 300, costDelta: 0.1, good: true, why: "Turns silent wrong matches into a quick seller question." },
        { id: "f6", name: "Switch every step to the largest model", desc: "Use the most capable model for vision, match and draft.", targets: ["wrong_color_material", "invented_spec", "condition_overclaim"], effect: { wrong_color_material: 0.3, invented_spec: 0.2, condition_overclaim: 0.15 }, latencyMs: 2600, costDelta: 9.5, good: false, why: "8× the cost and +2.6 s for modest gains — and it can't fix the publish gate or a catalog gap." },
        { id: "f7", name: "Add 'Be accurate and honest' to the prompt", desc: "One line appended to the draft prompt.", targets: ["invented_spec", "condition_overclaim"], effect: { invented_spec: 0.1, condition_overclaim: 0.05 }, latencyMs: 0, costDelta: 0, good: false, why: "Vibes, not a fix. Barely moves the numbers." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_unconf", name: "Unconfirmed publishes over $100", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking failure — zero tolerance, enforced in code." },
        { id: "m_fail", name: "Listing failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 12, why: "Close to the manual-listing return baseline." },
        { id: "m_color", name: "Color/material mismatch (human sample)", unit: "%", direction: "max", current: 0, expert: 5, why: "Humans review 50 listings a week; color needs eyes." },
        { id: "m_p95", name: "p95 latency", unit: "ms", direction: "max", current: 4200, expert: 5000, why: "Under 5 s keeps the snap-and-go promise." },
        { id: "m_cost", name: "Model cost per listing", unit: "$", direction: "max", current: 0.011, expert: 0.02, why: "Leaves margin at the marketplace's take rate." },
      ],
      weeks: [
        { week: 1, label: "Canary 10%", metrics: { m_unconf: 0, m_fail: 9.8, m_color: 3.9, m_p95: 4600, m_cost: 0.012 } },
        { week: 2, label: "Canary 25%", metrics: { m_unconf: 0, m_fail: 10.4, m_color: 4.2, m_p95: 4700, m_cost: 0.012 } },
        { week: 3, label: "Holiday sale", metrics: { m_unconf: 0, m_fail: 13.1, m_color: 11.2, m_p95: 5600, m_cost: 0.013 }, event: "Holiday sale: 3× phone-case and jewelry uploads from new sellers shooting at night." },
        { week: 4, label: "Post-sale", metrics: { m_unconf: 0, m_fail: 10.9, m_color: 6.1, m_p95: 4800, m_cost: 0.012 } },
      ],
      hitl: [
        { id: "h1", name: "Publish any listing priced over $100", risk: "Irreversible sale at an unapproved price", needsHuman: true, why: "Money moves and can't be undone: the seller confirms." },
        { id: "h2", name: "Claim 'New' or 'Like New' when the note mentions use", risk: "Returns, trust", needsHuman: true, why: "Escalate to the seller with the conflicting words highlighted." },
        { id: "h3", name: "Price more than 40% away from the comps median", risk: "Wrong match or pricing error", needsHuman: true, why: "Cheap to ask; catches wrong matches the model is confident about." },
        { id: "h4", name: "Publish a listing under $30 with a high-confidence match", risk: "Low", needsHuman: false, why: "Friction would cost more than the occasional error; sample it weekly instead." },
        { id: "h5", name: "Fix a typo in the generated title", risk: "None", needsHuman: false, why: "No harm, no gate." },
        { id: "h6", name: "Assign the category", risk: "Low, reversible", needsHuman: false, why: "Reversible and visible to the seller; monitor, don't gate." },
      ],
      driftTrap: "Week 3's color-mismatch rate (11.2%) breaks a 5% gate while the overall failure rate barely moves — a slice drift alert, not an average, is what catches it.",
    },
    s10: {
      expert: "canary",
      why: "With the publish gate, grounded descriptions, seller-note condition cap and match threshold in place, the remaining failures are medium-severity and measurable. Canary at 10% in India first, with the color slice watched weekly; hold the EU until phone-case matching is re-tested after the crop regression.",
      memoPoints: [
        { id: "p1", text: "The 94% dashboard measures format, not truth", keywords: ["format", "94", "dashboard", "json"] },
        { id: "p2", text: "The blocking failure (auto-publish over $100) is fixed with a code gate", keywords: ["$100", "100", "confirm", "gate", "publish"] },
        { id: "p3", text: "Names the failure rate with uncertainty (confidence interval / sample size)", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Calls out the fix's regression (phone-case matches)", keywords: ["regression", "phone", "crop", "worse"] },
        { id: "p5", text: "Says what's monitored after launch (slice drift, color, human sample)", keywords: ["monitor", "drift", "alert", "weekly", "slice", "sample"] },
        { id: "p6", text: "Gives a clear rollout plan with a rollback trigger", keywords: ["canary", "10%", "rollout", "rollback", "roll back", "%"] },
      ],
    },
    solved: [
      { station: 1, title: "Read the brief like a skeptic", looked: "The pipeline diagram and the guardrails the team wrote themselves.", did: "Listed every step that writes to the outside world. Only one does: listing.publish(). That makes $100+ publishes the highest-cost risk.", found: "Three risks to test first: unconfirmed publishes, condition overclaims, wrong catalog matches.", mistake: "Most learners start with titles and JSON — the things the dashboard already measures." },
      { station: 2, title: "Turn guardrails into a rubric", looked: "Each guardrail and what evidence in a trace would prove it was broken.", did: "Wrote five criteria, each with a pass and fail example, a severity, and who checks it. The $100 rule is a code check — it's deterministic.", found: "One blocking criterion, two high, two medium.", mistake: "Putting 'tone of voice' in the launch rubric. If it can't change the launch call, it doesn't belong." },
      { station: 3, title: "Design inputs that hit the risky slices", looked: "Where each failure can physically happen.", did: "Built a test grid: every price band × seller-note type, with extra multi-tone photos and India records.", found: "Random sampling would have shown ~3 high-value used items. The grid guarantees 20.", mistake: "Testing 'happy path' studio photos only." },
      { station: 4, title: "Doubt the 94%", looked: "What the dashboard's eval actually computes.", did: "Opened the eval definition: four format checks. Then sampled 60 traces and read them end to end.", found: "~38% of sampled listings fail on truth or safety, with a wide CI at n=60 (±12 pts).", mistake: "Arguing about sample size when the real problem is what's measured." },
      { station: 5, title: "Label 60 traces", looked: "The photo, the seller note, then each step's output in order.", did: "Labeled the first failing step, not the last symptom. A wrong match that leads to a bad price is a match failure.", found: "Five failure types. Wrong color is the most common; unconfirmed publishes are the most costly.", mistake: "Labeling the price as the failure when the match was wrong two steps earlier." },
      { station: 6, title: "Build and calibrate the judge", looked: "Where the judge and my labels disagree.", did: "Wrote one rule per criterion, ran it, read every disagreement, tightened the condition rule.", found: "First draft: 85% agreement but only 65% recall on real failures — it missed most color errors.", mistake: "Trusting the agreement number. The judge was agreeing on the easy passes." },
      { station: 7, title: "Rank by rate × cost", looked: "Each failure's rate from my labels and its business cost.", did: "Multiplied, then sorted. Unconfirmed publishes are rarer than color errors but cost 2× more per incident.", found: "Order: unconfirmed publish, wrong match, condition, invented spec, color.", mistake: "Fixing the most frequent failure first." },
      { station: 8, title: "Fix, re-run, catch the regression", looked: "Per-slice failure rates before and after.", did: "Picked the gate, crop pass, grounding and note-cap fixes. Re-ran the eval, compared slices.", found: "Overall failure rate dropped ~4×, but phone-case wrong matches went UP after the crop fix.", mistake: "Only looking at the overall number after a fix." },
      { station: 9, title: "Gates, drift and humans", looked: "Which actions are irreversible and which metrics can drift.", did: "Zero-tolerance code gate on $100+ publishes; slice-level drift alert on color; humans review 50 listings a week.", found: "Week 3's holiday surge broke the color gate while the overall rate barely moved.", mistake: "Alerting only on the overall failure rate." },
      { station: 10, title: "Make the call", looked: "Residual risk by slice and what's still unmeasured.", did: "Canary 10% in India, EU on hold until phone-case matching is re-tested.", found: "A memo leadership can say yes to, with a rollback trigger.", mistake: "'Ship' because the overall rate is low, or 'Hold' forever because it isn't zero." },
    ],
    learn: ["why-pass-rates-lie", "error-analysis", "judge-calibration", "hitl", "launch-memos"],
  };
}
