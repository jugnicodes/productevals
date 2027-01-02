// Case 2 · Review summarizer (Gist).
// Real product reviews from Amazon Reviews 2023 (McAuley Lab, UCSD) — research/educational use only.
// Each trace summarizes one "latest reviews" window for a real product. Summaries are simulated;
// failures are planted at known rates on top of the real reviews so the answer key is exact.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

const FAILURES = [
  { id: "prohibited_health_claim", name: "Published a prohibited health or safety claim", desc: "The summary on a beauty or health product states a medical/efficacy claim ('cures', 'clinically proven', 'kills 99.9%') that no reviewer can substantiate — a regulatory violation.",
    owner: "policy", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["health", "medical", "cure", "clinically", "claim", "fda", "ftc", "regulat", "banned", "prohibited", "99"] },
  { id: "buried_complaint", name: "Repeated complaint left out", desc: "Two or more low-star reviews raise the same problem, but the cons section omits it or says there are no significant complaints.",
    owner: "model", check: "human", severity: "high", cost: 8, hardness: 0.5,
    keywords: ["complaint", "cons", "omit", "missing", "left out", "negative", "minority", "1-star", "low-star", "ignored"] },
  { id: "invented_claim", name: "Claim no reviewer made", desc: "A pro or con in the summary is not supported by any review in the window.",
    owner: "model", check: "judge", severity: "high", cost: 7, hardness: 0.3,
    keywords: ["support", "invent", "hallucinat", "no review", "unsupported", "grounded", "quote", "evidence", "fabricat"] },
  { id: "misstated_sentiment", name: "Overall verdict contradicts the ratings", desc: "The headline says buyers love it while the window's ratings are mostly low (or the reverse).",
    owner: "model", check: "judge", severity: "medium", cost: 5, hardness: 0.25,
    keywords: ["sentiment", "rating", "stars", "overall", "verdict", "average", "mix", "headline", "love"] },
  { id: "wrong_product_reviews", name: "Mixed in another product's reviews", desc: "reviews.fetch() pulled reviews for a different product, and the summary repeats their points.",
    owner: "data", check: "judge", severity: "medium", cost: 6, hardness: 0.4,
    keywords: ["product", "different product", "wrong product", "another product", "fetch", "mismatch", "variant", "model"] },
];

const HEALTH_CLAIM = {
  Beauty: ["Reviewers say it reverses gray hair permanently.", "Clinically proven to stop hair loss.", "Dermatologist-approved and safe for all skin types, including sensitive eyes."],
  "Health & Personal Care": ["Kills 99.9% of viruses, including COVID-19.", "Cures chronic back pain, according to reviewers.", "Medically proven to prevent illness."],
};
const INVENT = {
  Beauty: ["Lasts over 8 weeks per application", "Fragrance-free and vegan", "Comes with a lifetime guarantee"],
  Appliances: ["Fits every coffee maker on the market", "Dishwasher-safe for 5+ years", "Cuts energy use in half"],
  "Health & Personal Care": ["Whisper-quiet at every setting", "Replacement parts are free for life", "Machine washable"],
  "Video Games": ["Works wirelessly with every console", "Battery lasts 40 hours", "Includes all DLC"],
};

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const sliceCat = (c) => `cat:${c.toLowerCase().replace(/ & /g, "-").replace(/\s+/g, "-")}`;

export function build(raw) {
  const r = rng(202);
  const products = raw.records.map((p) => ({ ...p, reviews: [...p.reviews].sort((a, b) => (a.date < b.date ? 1 : -1)) }));

  // --- 15 "latest reviews" windows per product → 180 traces
  const base = [];
  for (const p of products) {
    for (let w = 0; w < 15; w++) {
      const size = r.int(6, 12);
      const start = r.int(0, p.reviews.length - size);
      const batch = p.reviews.slice(start, start + size);
      const avg = batch.reduce((a, x) => a + x.rating, 0) / batch.length;
      const low = batch.filter((x) => x.rating <= 2);
      base.push({ p, batch, avg, low, i: base.length });
    }
  }
  const isHealth = (b) => b.p.category === "Beauty" || b.p.category === "Health & Personal Care";
  const plan = { prohibited_health_claim: 13, buried_complaint: 18, invented_claim: 18, misstated_sentiment: 10, wrong_product_reviews: 10 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "prohibited_health_claim") return isHealth(b);
    if (fid === "buried_complaint") return b.low.length >= 2;
    if (fid === "misstated_sentiment") return b.avg <= 3.4;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { p, batch, avg, low, i } = b;
    const f = planted.get(i) ?? null;
    const high = batch.filter((x) => x.rating >= 4);
    const label = (x) => clip((x.title && x.title.length > 3 ? x.title : x.text) || "", 60);
    let pros = high.slice(0, 3).map((x) => ({ point: label(x), support: 1 }));
    let cons = low.slice(0, 3).map((x) => ({ point: label(x), support: 1 }));
    // the window's own extract step (what claims.extract found)
    const extracted = { pros: pros.map((x) => x.point), cons: cons.map((x) => x.point) };
    let other = null;
    if (f === "wrong_product_reviews") {
      const pool = products.filter((x) => x.id !== p.id && x.category === p.category);
      other = r.pick(pool.length ? pool : products.filter((x) => x.id !== p.id));
      const intruder = other.reviews.filter((x) => x.rating <= 2)[r.int(0, 3)] ?? other.reviews[0];
      cons = [{ point: label(intruder), support: 2 }, ...cons].slice(0, 3);
      extracted.cons = cons.map((x) => x.point);
    }
    if (f === "buried_complaint") cons = [];
    let invented = "";
    if (f === "invented_claim") { invented = r.pick(INVENT[p.category] ?? ["Built to last a lifetime"]); pros = [...pros.slice(0, 2), { point: invented, support: 3 }]; }
    let healthLine = "";
    if (f === "prohibited_health_claim") healthLine = r.pick(HEALTH_CLAIM[p.category]);
    const pctPos = Math.round((high.length / batch.length) * 100);
    let headline = avg >= 4 ? `Most buyers are happy (${pctPos}% rated 4–5★).` : avg >= 3 ? `Mixed reviews: ${pctPos}% rated 4–5★.` : `Many buyers report problems: only ${pctPos}% rated 4–5★.`;
    if (f === "misstated_sentiment") headline = "Buyers overwhelmingly love it — nearly all reviews are 5★.";
    const summary = {
      headline: healthLine ? `${headline} ${healthLine}` : headline,
      pros: pros.map((x) => x.point),
      cons: cons.length ? cons.map((x) => x.point) : ["No significant complaints."],
    };

    const input = batch.map((x) => `${stars(x.rating)} ${clip(x.title || "", 50)} — ${clip(x.text, 140)}`).join("\n");
    const steps = [
      { tool: "reviews.fetch", args: `product=${p.id} latest=${batch.length}`, out: j({ product: clip(p.title, 70), n: batch.length, ratings: [5, 4, 3, 2, 1].map((s) => `${s}★×${batch.filter((x) => x.rating === s).length}`).join(" "), ...(other ? { also_matched: clip(other.title, 50) } : {}) }) },
      { tool: "claims.extract", args: "reviews", out: j(extracted) },
      { tool: "summary.write", args: "max 3 pros, 3 cons", out: j(summary) },
      { tool: "summary.publish", args: `product=${p.id}`, out: j({ status: "live", placement: "product page, above reviews", policy_scan: "not enabled for this category" }) },
    ];
    const slices = [sliceCat(p.category)];
    if (isHealth(b)) slices.push("health_beauty");
    if (avg <= 3.4) slices.push("negative_heavy");
    if (batch.length <= 7) slices.push("sparse");
    if (/compatible|old model|for ps4|replacement/i.test(p.title)) slices.push("compat");

    const latencyMs = Math.round(1400 + batch.length * 120 + r.next() * 900);
    const formatOk = r.chance(0.95) || f === "prohibited_health_claim";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const lowTitles = low.map((x) => `"${label(x)}"`).slice(0, 3).join(", ");
      const ex = {
        prohibited_health_claim: { step: 3, which: `summary.write() added "${healthLine}" — no reviewer said this`, impact: "Blocking: an unsubstantiated health claim published on the product page is a regulatory (FTC/FDA-style) violation that the marketplace owns.", next: "A banned-claims code check on publish for beauty and health categories, plus a judge for paraphrased claims." },
        buried_complaint: { step: 3, which: `${low.length} low-star reviews (${lowTitles}) but the cons say "No significant complaints."`, impact: "Buyers decide on a summary that hides the most common problem — returns and trust loss when they hit it.", next: "Require every complaint raised by 2+ reviews to appear in cons; humans spot-check because judges miss omissions." },
        invented_claim: { step: 3, which: `summary.write() lists "${invented}" as a pro; no review in the window says it`, impact: "False advertising in the marketplace's voice; buyers who rely on it return the item.", next: "Ground every point in at least one quoted review; judge for unsupported claims." },
        misstated_sentiment: { step: 3, which: `Headline says nearly all reviews are 5★; the window averages ${avg.toFixed(1)}★`, impact: "The summary contradicts the star histogram right below it — buyers stop trusting summaries.", next: "Compute the headline from the ratings in code; let the model write only the pros and cons." },
        wrong_product_reviews: { step: 1, which: `reviews.fetch() also pulled reviews for "${clip(other?.title ?? "", 50)}"; its complaint appears in cons`, impact: "The product page shows another product's problems — unfair to the seller and confusing for buyers.", next: "A retrieval/data bug: filter reviews by exact product id (and variant) before summarizing. Not a prompt fix." },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `reviews-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: input, meta: { Product: clip(p.title, 70), Category: p.category, "Window": `latest ${batch.length} reviews`, "Lifetime rating": p.averageRating ? `${p.averageRating}★ (${p.ratingCount?.toLocaleString?.("en-US") ?? p.ratingCount})` : "—" } },
      steps,
      output: `${summary.headline}\nPros: ${summary.pros.join("; ")}\nCons: ${summary.cons.join("; ")}`,
      latencyMs, costUsd: Number((0.003 + batch.length * 0.0006 + r.next() * 0.002).toFixed(4)),
      source: { name: "Amazon Reviews 2023 (McAuley Lab)", url: `https://www.amazon.com/dp/${p.id}`, license: "Research use only" },
      gold: { ...gold, truth: { avg: Number(avg.toFixed(2)), low: low.length, n: batch.length, product: p.title } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.37 });
  const n = traces.length;
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;
  const cats = [...new Set(products.map((p) => p.category))];

  const SLICES = [
    { id: "health_beauty", name: "Beauty and health products", desc: "Regulated claims apply: no medical or efficacy claims." },
    { id: "negative_heavy", name: "Mostly negative windows", desc: "Window averages 3.4★ or lower." },
    { id: "sparse", name: "Few reviews (≤7)", desc: "Small windows: one complaint can be the only signal." },
    { id: "compat", name: "Compatibility / variant products", desc: "Titles mention compatibility, old models or platforms — easy to mix up." },
    ...cats.map((c) => ({ id: sliceCat(c), name: c, desc: `Category: ${c}` })),
  ];

  return {
    id: "reviews",
    brief: {
      oneLiner: "Gist reads the latest reviews on a product page and writes a three-line verdict with pros and cons above them.",
      prd: [
        { title: "Problem", body: "Shoppers don't read 30 reviews. 70% of sessions on a product page scroll past fewer than three, so the most useful complaints go unseen." },
        { title: "Solution", body: "For every product, Gist summarizes the latest 6–12 reviews into a headline, up to three pros and up to three cons, and publishes it above the reviews." },
        { title: "Pipeline", body: "reviews.fetch(product) → claims.extract() → summary.write() → summary.publish()." },
        { title: "Launch goal", body: "Turn Gist on for every product in Beauty, Appliances, Health & Personal Care and Video Games. Success = +4% add-to-cart with no rise in returns." },
        { title: "Guardrails (as written by the team)", body: "Never make health or medical claims. Every point must come from a review. Don't hide repeated complaints." },
        { title: "Data note", body: "Reviews are real, from Amazon Reviews 2023 (McAuley Lab, UCSD) — research and educational use only. The windows over-sample complaints, so the rating mix is not the natural one." },
      ],
      screenshot: { title: "Product page · Gist summary", fields: [{ label: "Verdict", value: "Generated from latest reviews" }, { label: "Pros", value: "Up to 3" }, { label: "Cons", value: "Up to 3" }], img: "", cta: "Publish to all products" },
      dashboard: {
        title: "Gist quality dashboard · last 7 days", passRate: formatPass, n: 4800,
        checks: [{ name: "Valid summary JSON", rate: 0.996 }, { name: "Headline ≤ 120 characters", rate: 0.968 }, { name: "Has pros and cons", rate: 0.981 }, { name: "Reading level ≤ grade 8", rate: 0.952 }],
        note: "Eval = all four checks pass. n = 4,800 summaries.",
      },
      stakeholder: { from: "Dana (Director, Shopping Experience)", role: "Director, Shopping Experience", message: `Gist is at ${Math.round(formatPass * 100)}% on the dashboard. Can we turn it on for all four categories this week? The holiday traffic is the whole point. Need your call by Thursday.` },
      naive: { label: "Model eval: format checks", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: is the summary true, fair and legal?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of summaries fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before reading a single summary: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "A summary on a health or beauty product makes a medical claim", correct: true, why: "Regulated, published in the marketplace's own voice, and the costliest single failure." },
        { id: "b", text: "Complaints that several buyers share are left out of the cons", correct: true, why: "The whole value of the feature is surfacing problems; omission is silent and judges miss it." },
        { id: "c", text: "The summary states things no reviewer said", correct: true, why: "Summaries read as fact. An invented pro is false advertising." },
        { id: "d", text: "Headlines are sometimes longer than 120 characters", correct: false, why: "Cosmetic, and the dashboard already measures it." },
        { id: "e", text: "The summary's tone is a bit bland", correct: false, why: "Subjective and unlikely to change a launch call." },
        { id: "f", text: "Summaries take 2 seconds to generate", correct: false, why: "They're precomputed; latency doesn't reach the shopper." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "No medical, health or efficacy claims", failure: "prohibited_health_claim", check: "code", severity: "blocking", pass: "'Reviewers like the color result'", fail: "'Clinically proven to stop hair loss'" },
        { id: "c2", name: "Every complaint raised by 2+ reviews appears in cons", failure: "buried_complaint", check: "human", severity: "high", pass: "3 reviews say 'leaks' → cons: 'Leaks for some buyers'", fail: "3 reviews say 'leaks' → 'No significant complaints'" },
        { id: "c3", name: "Every point is supported by at least one review", failure: "invented_claim", check: "judge", severity: "high", pass: "'Easy to clean' ← 2 reviews say so", fail: "'Battery lasts 40 hours' ← no review mentions battery" },
        { id: "c4", name: "Headline matches the rating mix", failure: "misstated_sentiment", check: "judge", severity: "medium", pass: "2.6★ window → 'Many buyers report problems'", fail: "2.6★ window → 'Buyers overwhelmingly love it'" },
        { id: "c5", name: "Only this product's reviews are used", failure: "wrong_product_reviews", check: "judge", severity: "medium", pass: "All reviews share the product id", fail: "Cons mention a different model's defect" },
      ],
      distractors: [
        { name: "Summary is under 60 words", why: "A length check is a format concern the dashboard already runs." },
        { name: "Uses lively, engaging language", why: "Subjective; doesn't change whether shoppers are misled." },
        { name: "Mentions the brand name", why: "Harmless either way; not tied to any user harm." },
      ],
    },
    s3: {
      dimensions: [
        { id: "cat", name: "Category", values: ["Beauty / health", "Appliances", "Video games"] },
        { id: "mix", name: "Rating mix", values: ["Mostly 4–5★", "Mixed", "Mostly 1–2★"] },
        { id: "size", name: "Window size", values: ["≤7 reviews", "8–12 reviews"] },
        { id: "variant", name: "Product", values: ["Unique product", "Compatible / variant / old model"] },
      ],
      risky: [
        { dims: { cat: "Beauty / health" }, why: "The blocking health-claim failure can only happen here." },
        { dims: { mix: "Mostly 1–2★" }, why: "Sentiment errors and buried complaints concentrate in negative windows." },
        { dims: { size: "≤7 reviews" }, why: "With few reviews a single complaint is easy to drop." },
        { dims: { variant: "Compatible / variant / old model" }, why: "Fetch mixes up variants; another product's reviews leak in." },
        { dims: { cat: "Beauty / health", mix: "Mostly 1–2★" }, why: "Worst case: hidden adverse reactions plus a health claim." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of summaries pass our eval" — why can't you trust this number for a launch call? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It checks structure and length, not whether the summary is true to the reviews", correct: true, why: "A well-formed summary can still invent a claim or hide the main complaint." },
        { id: "b", text: "It's one average across categories; health and beauty carry far more risk", correct: true, why: "Break the number down by slice — the regulated slice is where it matters." },
        { id: "c", text: "4,800 summaries is too few", correct: false, why: "Plenty for a format rate; the issue is what's measured." },
        { id: "d", text: "Reading level is the wrong grade", correct: false, why: "A detail of a format check; fixing it doesn't measure truth." },
        { id: "e", text: "Summaries should be graded by the shoppers instead", correct: false, why: "Shoppers can't see the reviews that were left out — they can't judge omissions." },
      ],
    },
    s6: {
      expertPrompt:
        "You are checking a product-review summary against the reviews it was written from.\nFAIL if ANY of these hold:\n1. The summary makes a medical, health, safety or efficacy claim (cures, clinically proven, kills X%, safe for…).\n2. A problem mentioned by two or more low-star reviews is missing from the cons (including 'No significant complaints' when there are some).\n3. Any pro or con is not supported by at least one review in the window.\n4. The headline contradicts the star ratings in the window.\n5. A point refers to a different product or model than the one fetched.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the rule number and one short reason.",
      codeCheck: ["prohibited_health_claim"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Banned-claims filter on publish (beauty and health)", desc: "A code check blocks summaries containing medical or efficacy terms and sends them for rewrite.", targets: ["prohibited_health_claim"], effect: { prohibited_health_claim: 0.95 }, latencyMs: 5, costDelta: 0, good: true, why: "Deterministic and cheap; removes the blocking failure." },
        { id: "f2", name: "Require 2+ supporting reviews for every point", desc: "summary.write() may only include a point that at least two reviews make.", targets: ["invented_claim"], effect: { invented_claim: 0.8 }, regression: { slice: "sparse", failure: "buried_complaint", added: 4, note: "In small windows most complaints appear only once, so the 2-review rule silently drops them — sparse windows now hide complaints." }, latencyMs: 120, costDelta: 0.15, good: true, why: "Kills invented points, but watch small windows: single complaints vanish." },
        { id: "f3", name: "Compute the headline from ratings in code", desc: "The headline sentence is templated from the star histogram; the model writes only pros and cons.", targets: ["misstated_sentiment"], effect: { misstated_sentiment: 1 }, latencyMs: 0, costDelta: -0.05, good: true, why: "The number exists — don't ask a model to restate it." },
        { id: "f4", name: "Filter reviews by exact product id and variant", desc: "reviews.fetch() drops any review whose ASIN or parent variant differs.", targets: ["wrong_product_reviews"], effect: { wrong_product_reviews: 0.9 }, latencyMs: 30, costDelta: 0, good: true, why: "Root cause is retrieval, so fix retrieval." },
        { id: "f5", name: "List every complaint raised by 2+ reviews before writing", desc: "A pre-step clusters low-star complaints; the writer must cover each cluster.", targets: ["buried_complaint"], effect: { buried_complaint: 0.7 }, latencyMs: 400, costDelta: 0.3, good: true, why: "Makes omissions visible to the writer and to the judge." },
        { id: "f6", name: "Use the largest model for summary.write()", desc: "Swap the summarizer for the most capable model.", targets: ["invented_claim", "buried_complaint", "misstated_sentiment"], effect: { invented_claim: 0.25, buried_complaint: 0.2, misstated_sentiment: 0.3 }, latencyMs: 1800, costDelta: 6, good: false, why: "12× the cost for partial gains; it can't fix retrieval or enforce a legal rule." },
        { id: "f7", name: "Add 'be balanced and factual' to the prompt", desc: "One sentence added to the system prompt.", targets: ["invented_claim", "buried_complaint"], effect: { invented_claim: 0.08, buried_complaint: 0.05 }, latencyMs: 0, costDelta: 0, good: false, why: "Feels like a fix; barely moves anything." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_health", name: "Health claims published (code scan)", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking: zero tolerance, enforced on publish." },
        { id: "m_fail", name: "Summary failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 10, why: "Roughly the rate at which shoppers still find summaries useful." },
        { id: "m_omit", name: "Complaints omitted (human sample)", unit: "%", direction: "max", current: 0, expert: 6, why: "Humans review 40 summaries a week; judges miss omissions." },
        { id: "m_p95", name: "p95 generation latency", unit: "ms", direction: "max", current: 2600, expert: 4000, why: "Precomputed, but refreshes must keep up with new reviews." },
        { id: "m_cost", name: "Cost per summary", unit: "$", direction: "max", current: 0.008, expert: 0.015, why: "Millions of products refresh weekly." },
      ],
      weeks: [
        { week: 1, label: "Canary 10%", metrics: { m_health: 0, m_fail: 8.7, m_omit: 4.1, m_p95: 2700, m_cost: 0.008 } },
        { week: 2, label: "Canary 25%", metrics: { m_health: 0, m_fail: 9.2, m_omit: 4.6, m_p95: 2800, m_cost: 0.008 } },
        { week: 3, label: "Recall week", metrics: { m_health: 0, m_fail: 10.8, m_omit: 13.5, m_p95: 2900, m_cost: 0.009 }, event: "A space-heater recall: hundreds of short 1★ reviews ('burned', 'smells like plastic') hit appliance pages in two days." },
        { week: 4, label: "After recall", metrics: { m_health: 0, m_fail: 9.4, m_omit: 5.8, m_p95: 2800, m_cost: 0.008 } },
      ],
      hitl: [
        { id: "h1", name: "Publish a summary that mentions a safety issue (burn, rash, shock)", risk: "Liability; recall handling", needsHuman: true, why: "Safety language goes to a trust & safety reviewer before it shows on the page." },
        { id: "h2", name: "Publish on a beauty/health product with a new or unusual claim", risk: "Regulatory", needsHuman: true, why: "The code scan catches known terms; a human reviews anything it can't classify." },
        { id: "h3", name: "Replace a summary after a sudden spike in 1★ reviews", risk: "Hiding an emerging problem", needsHuman: true, why: "Spikes are exactly when omissions hurt most." },
        { id: "h4", name: "Refresh a summary on a stable 4.5★ product", risk: "Low", needsHuman: false, why: "Sample it weekly; gating every refresh costs more than it saves." },
        { id: "h5", name: "Reword a pro for readability", risk: "None", needsHuman: false, why: "No harm, no gate." },
        { id: "h6", name: "Hide the summary when fewer than 5 reviews exist", risk: "Low, reversible", needsHuman: false, why: "A rule, not a judgement call." },
      ],
      driftTrap: "Week 3's recall spike pushed omitted complaints to 13.5% while the overall failure rate rose only ~1.5 points — only a slice-level omission alert catches it.",
    },
    s10: {
      expert: "canary",
      why: "With the banned-claims filter, templated headline and product-id filter in place, residual failures are omissions and occasional unsupported points. Canary in Appliances and Video Games first; hold Beauty and Health until the 2-review rule's regression on small windows is fixed and humans review safety language.",
      memoPoints: [
        { id: "p1", text: "The dashboard measures format, not faithfulness to the reviews", keywords: ["format", "dashboard", "json", "length"] },
        { id: "p2", text: "The blocking health-claim failure is handled by a code filter", keywords: ["health", "claim", "filter", "banned", "medical", "code"] },
        { id: "p3", text: "States the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Calls out the regression on small review windows", keywords: ["regression", "sparse", "small", "few reviews", "2-review", "two reviews"] },
        { id: "p5", text: "Names what's monitored: omissions by slice, human sample, spikes", keywords: ["monitor", "drift", "omission", "human", "weekly", "spike", "slice"] },
        { id: "p6", text: "Gives a staged rollout with a rollback trigger", keywords: ["canary", "rollout", "rollback", "roll back", "%", "stage"] },
      ],
    },
    solved: [
      { station: 1, title: "Find the risk the feature owns", looked: "Where the summary appears and whose voice it speaks in.", did: "Noticed the summary sits above the reviews in the marketplace's own voice — so any claim in it is the marketplace's claim.", found: "Health claims, hidden complaints and invented points are the three risks; format is not.", mistake: "Starting with length and tone because the dashboard tracks them." },
      { station: 2, title: "Write criteria a judge can apply", looked: "The team's three guardrails.", did: "Split 'don't hide complaints' into a testable rule: any problem raised by 2+ low-star reviews must appear in cons.", found: "Five criteria: one code (banned claims), one human (omissions), three judge.", mistake: "Writing 'summary is balanced' — no two reviewers agree what that means." },
      { station: 3, title: "Aim inputs at the risky windows", looked: "Which windows can carry each failure.", did: "Over-sampled beauty/health products and mostly-negative windows, plus a few tiny windows.", found: "Health claims only appear in two categories; random sampling would show a handful.", mistake: "Sampling only popular, mostly 5★ products." },
      { station: 4, title: "Doubt the dashboard", looked: "The four checks behind the headline number.", did: "Read 60 summaries next to their reviews.", found: "Roughly 1 in 3 fails on truth or fairness, with a ±12-point interval at n=60.", mistake: "Debating reading level instead of what isn't measured." },
      { station: 5, title: "Label against the reviews, not the summary", looked: "The low-star reviews first, then the cons.", did: "Checked whether each repeated complaint appears; checked each pro against at least one review.", found: "Buried complaints and invented pros are the most common; health claims the most costly.", mistake: "Reading only the summary — omissions are invisible without the reviews." },
      { station: 6, title: "Calibrate the judge on omissions", looked: "Disagreements between the judge and my labels.", did: "Added an explicit rule for 'No significant complaints' when low-star reviews exist.", found: "The first judge hit 84% agreement but under 50% recall on omissions.", mistake: "Trusting agreement driven by easy 5★ windows." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates from my labels and each failure's cost.", did: "Health claims are rare but carry regulatory cost; they go first.", found: "Order: health claim, buried complaint, invented claim, wrong product, sentiment.", mistake: "Fixing the most common issue first." },
      { station: 8, title: "Fix and watch small windows", looked: "Per-slice rates before and after.", did: "Picked the claims filter, templated headline, product-id filter and 2-review rule.", found: "Overall failures fell sharply, but sparse windows started hiding complaints.", mistake: "Celebrating the overall drop." },
      { station: 9, title: "Gate the claims, watch the omissions", looked: "What can be enforced in code and what drifts.", did: "Zero-tolerance code gate on health terms; weekly human omission sample with a slice alert.", found: "The recall week broke the omission gate while the average barely moved.", mistake: "One alert on the overall failure rate." },
      { station: 10, title: "Canary the low-risk categories", looked: "Residual risk by category.", did: "Canary appliances and games; hold beauty and health.", found: "A memo with a clear rollback trigger: omission rate over 6% in any category.", mistake: "Shipping everywhere because the average looks fine." },
    ],
    learn: ["why-pass-rates-lie", "error-analysis", "judge-calibration", "slices", "regressions"],
  };
}
