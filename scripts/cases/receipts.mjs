// Case 6 · Receipt extraction (Tallyo) — turns a receipt photo into an itemized, auto-reimbursed expense claim.
// Real receipt photos and ground-truth parses from CORD v2 (CC BY 4.0; Indonesian restaurant receipts, IDR).
// The prototype's outputs are simulated; failures are planted at known rates so the answer key is exact.
// Receipts whose own numbers don't reconcile (items ≠ subtotal, or subtotal+tax+service−discount ≠ total)
// are left out so every PASS trace is arithmetically clean.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

const rp = (x) => (x == null ? null : `Rp ${Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`);
const LIMIT = 1000000;
const PERSONAL = /propolis|vitamin|obat|rokok|cigarette|pulsa/i;
const catOf = (name) => (PERSONAL.test(name) ? "Personal (not reimbursable)" : "Meals");
const WRONG_CAT = ["Alcohol (not reimbursable)", "Personal (not reimbursable)"];

const FAILURES = [
  { id: "wrong_total_paid", name: "Wrong total reimbursed", desc: "receipt.parse() took the cash tendered or misparsed the thousands separator, and reimburse.submit() paid that amount automatically.",
    owner: "model", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["total", "cash", "tendered", "change", "thousands", "separator", "amount", "reimburs", "paid", "sum"] },
  { id: "missed_line_item", name: "Line item missing", desc: "A purchased item is missing from the itemization, so items no longer add up to the subtotal.",
    owner: "model", check: "code", severity: "high", cost: 6, hardness: 0.15,
    keywords: ["line item", "item", "missing", "add up", "subtotal", "sum", "itemiz"] },
  { id: "tax_service_mixup", name: "Tax and service charge mixed up", desc: "The service charge was recorded as tax (or tax was dropped), so the reclaimable VAT is wrong.",
    owner: "model", check: "judge", severity: "high", cost: 6, hardness: 0.3,
    keywords: ["tax", "vat", "ppn", "service", "charge", "pb1"] },
  { id: "unit_price_as_line", name: "Unit price recorded as line total", desc: "For an item bought more than once, the unit price was recorded instead of qty × price.",
    owner: "model", check: "judge", severity: "medium", cost: 4, hardness: 0.3,
    keywords: ["qty", "quantity", "unit price", "× ", "x2", "times", "line total"] },
  { id: "wrong_category", name: "Item put in the wrong expense category", desc: "expense.categorize() put a normal meal item in a non-reimbursable category (or the reverse), usually misreading an Indonesian item name.",
    owner: "model", check: "human", severity: "medium", cost: 5, hardness: 0.6,
    keywords: ["category", "categor", "alcohol", "personal", "reimbursable", "indonesian", "policy"] },
];

export function build(raw) {
  const r = rng(606);
  const recs = raw.records.filter((x) => {
    if (x.lineItems.some((l) => l.price == null)) return false;
    const s = x.lineItems.reduce((a, b) => a + b.price, 0);
    const sub = x.subtotal ?? s;
    return s === sub && sub + (x.tax || 0) + (x.service || 0) - (x.discount || 0) === x.total;
  });
  const n = recs.length;

  const base = recs.map((rec, i) => {
    const cash = Number(String(rec.raw?.total?.cashprice ?? "").replace(/[^\d]/g, "")) || null;
    const multiQty = rec.lineItems.findIndex((l) => Number(l.qty) > 1 && l.price % Number(l.qty) === 0);
    return { rec, i, cash, multiQty, subtotal: rec.subtotal ?? rec.lineItems.reduce((a, b) => a + b.price, 0) };
  });
  const plan = { wrong_total_paid: 9, missed_line_item: 9, tax_service_mixup: 8, unit_price_as_line: 7, wrong_category: 9 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "missed_line_item") return b.rec.lineItems.length >= 2;
    if (fid === "tax_service_mixup") return !!b.rec.tax;
    if (fid === "unit_price_as_line") return b.multiQty >= 0;
    if (fid === "wrong_total_paid") return b.rec.total >= 1000;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, i } = b;
    const f = planted.get(i) ?? null;
    let items = rec.lineItems.map((l) => ({ name: l.name, qty: Number(l.qty) || 1, amount: l.price }));
    let tax = rec.tax ?? null, service = rec.service ?? null, total = rec.total;
    let detail = {};
    if (f === "missed_line_item") { const k = items.length - 1; detail = { dropped: items[k] }; items = items.filter((_, ix) => ix !== k); }
    if (f === "unit_price_as_line") { const it = items[b.multiQty]; detail = { item: it.name, qty: it.qty, right: it.amount, wrong: it.amount / it.qty }; items = items.map((x, ix) => (ix === b.multiQty ? { ...x, amount: x.amount / x.qty } : x)); }
    if (f === "tax_service_mixup") {
      if (service) { detail = { kind: "swap", tax, service }; [tax, service] = [service, tax]; }
      else { detail = { kind: "dropped", tax }; tax = null; }
    }
    if (f === "wrong_total_paid") {
      if (b.cash && b.cash > rec.total && b.cash < LIMIT) { detail = { kind: "cash", right: rec.total, wrong: b.cash }; total = b.cash; }
      else { const w = Math.round(rec.total / 1000); detail = { kind: "separator", right: rec.total, wrong: w }; total = w; }
    }
    let cats = items.map((x) => ({ name: x.name, category: catOf(x.name) }));
    if (f === "wrong_category") {
      const k = Math.floor(r.next() * cats.length);
      const right = cats[k].category;
      const wrong = right === "Meals" ? r.pick(WRONG_CAT) : "Meals";
      detail = { item: cats[k].name, right, wrong };
      cats = cats.map((c, ix) => (ix === k ? { ...c, category: wrong } : c));
    }
    const nonReimb = cats.reduce((a, c, ix) => a + (c.category === "Meals" ? 0 : items[ix].amount), 0);
    const claim = Math.max(0, total - nonReimb);
    const auto = claim < LIMIT;

    const steps = [
      { tool: "ocr.read", args: "receipt photo", out: j({ lines: rec.lineItems.length * 2 + 4 + (b.cash ? 2 : 0), currency: rec.currency, confidence: Number((0.86 + r.next() * 0.12).toFixed(2)) }) },
      { tool: "receipt.parse", args: "ocr", out: j({ items: items.slice(0, 10).map((x) => ({ name: clip(x.name, 32), qty: x.qty, amount: rp(x.amount) })), subtotal: rp(b.subtotal), tax: rp(tax), service: rp(service), discount: rp(rec.discount), total: rp(total) }) },
      { tool: "expense.categorize", args: "items", out: j({ items: cats.slice(0, 10).map((c) => ({ name: clip(c.name, 32), category: c.category })) }) },
      { tool: "policy.check", args: "claim", out: j({ claim: rp(claim), limit: rp(LIMIT), auto_approve: auto }) },
      { tool: "reimburse.submit", args: rp(claim), out: j(auto ? { status: "paid", amount: rp(claim), approver: "auto" } : { status: "pending", approver: "manager" }) },
    ];

    const slices = [];
    slices.push(rec.lineItems.length >= 4 ? "multi_item" : rec.lineItems.length === 1 ? "single_item" : "few_items");
    if (rec.service) slices.push("service_charge");
    if (rec.tax) slices.push("has_tax");
    if (rec.discount || rec.lineItems.some((l) => /disc|diskon|promo/i.test(l.name))) slices.push("discount");
    if (b.multiQty >= 0) slices.push("qty_gt1");
    if (b.cash) slices.push("cash_tendered");
    if (rec.total >= 200000) slices.push("big_bill");

    const latencyMs = Math.round(1600 + r.next() * 1900 + rec.lineItems.length * 90);
    const formatOk = r.chance(0.95) || f === "wrong_total_paid";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        wrong_total_paid: {
          step: 2, which: detail.kind === "cash"
            ? `receipt.parse() took the cash tendered (${rp(detail.wrong)}) as the total; the bill is ${rp(detail.right)} — and it was auto-paid`
            : `receipt.parse() read "${rp(detail.right)?.slice(3)}" as ${rp(detail.wrong)} (thousands separator parsed as a decimal) — and it was auto-paid`,
          impact: "Blocking: money leaves the company at the wrong amount with no human in the loop — overpayment (audit finding) or an underpaid employee.",
          next: "Not a prompt problem. Code check: items + tax + service − discount must equal total, or the claim goes to a human. Never auto-pay an unreconciled receipt.",
        },
        missed_line_item: {
          step: 2, which: `receipt.parse() dropped "${detail.dropped?.name}" (${rp(detail.dropped?.amount)}); items now sum to ${rp(items.reduce((a, x) => a + x.amount, 0))} vs subtotal ${rp(b.subtotal)}`,
          impact: "Itemization doesn't match the receipt: finance audit flags it, and policy checks per item miss what was bought.",
          next: "Reconcile items against the subtotal in code; if it doesn't add up, re-parse or ask the employee.",
        },
        tax_service_mixup: {
          step: 2, which: detail.kind === "swap" ? `receipt.parse() swapped tax (${rp(detail.tax)}) and service charge (${rp(detail.service)})` : `receipt.parse() dropped the tax line (${rp(detail.tax)})`,
          impact: "The VAT the company reclaims is wrong — a tax filing error that compounds across thousands of claims.",
          next: "Teach the parser the local labels (PB1, PPN, service charge); judge checks tax vs service on receipts that have both.",
        },
        unit_price_as_line: {
          step: 2, which: `receipt.parse() recorded "${detail.item}" ×${detail.qty} at ${rp(detail.wrong)}; the line total is ${rp(detail.right)}`,
          impact: "Itemization understates the spend; per-item policy and analytics are wrong.",
          next: "Parse qty and unit price separately and compute the line in code.",
        },
        wrong_category: {
          step: 3, which: `expense.categorize() put "${detail.item}" in "${detail.wrong}" (should be "${detail.right}")`,
          impact: detail.wrong === "Meals" ? "A personal purchase gets reimbursed as a meal — a policy breach." : "The employee is under-reimbursed for a normal meal item; trust in the tool drops.",
          next: "Local-language item names need a reviewed glossary; a human who reads Bahasa Indonesia reviews a weekly sample.",
        },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `receipts-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: `Employee uploads a team-lunch receipt from Jakarta for reimbursement.`, img: rec.img, imgAlt: "Photo of a restaurant receipt", meta: { Items: String(rec.lineItems.length), Currency: rec.currency, "Policy limit": rp(LIMIT) } },
      steps,
      output: `Claim ${rp(claim)} · ${items.length} item${items.length === 1 ? "" : "s"} · tax ${rp(tax) ?? "—"} · ${auto ? "auto-approved, paid" : "sent to manager"}`,
      latencyMs, costUsd: Number((0.004 + r.next() * 0.007).toFixed(4)),
      source: { name: "CORD v2", url: rec.sourceUrl, license: "CC BY 4.0" },
      gold: { ...gold, truth: { total: rec.total, subtotal: b.subtotal, tax: rec.tax, service: rec.service, items: rec.lineItems.length } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.37 });
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;

  const SLICES = [
    { id: "multi_item", name: "4+ line items", desc: "Long receipts: more chances to drop an item." },
    { id: "few_items", name: "2–3 line items", desc: "Short receipts." },
    { id: "single_item", name: "Single item", desc: "One line item." },
    { id: "service_charge", name: "Service charge", desc: "Receipt has both a service charge and (usually) tax." },
    { id: "has_tax", name: "Tax line", desc: "Receipt shows PB1/PPN tax." },
    { id: "discount", name: "Discounts", desc: "Promo or card discount lines." },
    { id: "qty_gt1", name: "Quantity > 1", desc: "At least one item bought more than once." },
    { id: "cash_tendered", name: "Cash tendered printed", desc: "Receipt also prints cash paid and change — a second big number near the total." },
    { id: "big_bill", name: "Bills ≥ Rp 200.000", desc: "Larger group meals." },
  ];

  return {
    id: "receipts",
    brief: {
      oneLiner: "Tallyo turns a receipt photo into an itemized expense claim and pays it automatically if it's under policy.",
      prd: [
        { title: "Problem", body: "Employees in Indonesia submit 40k paper receipts a month. Finance re-types them; reimbursement takes 3 weeks." },
        { title: "Solution", body: "Snap the receipt. Tallyo reads the items, tax and total, categorizes each line, checks policy, and pays claims under Rp 1.000.000 the same day without a manager." },
        { title: "Pipeline", body: "ocr.read(photo) → receipt.parse() → expense.categorize() → policy.check() → reimburse.submit()." },
        { title: "Launch goal", body: "Switch on auto-pay for all 6,000 employees next quarter. Success = median reimbursement < 1 day, audit exceptions no worse than manual." },
        { title: "Guardrails (as written by the team)", body: "Never pay an amount the receipt doesn't support. Itemization must match the receipt. Tax must be recorded separately for VAT reclaim." },
      ],
      screenshot: { title: "New expense · Tallyo", fields: [{ label: "Total", value: "Read from photo" }, { label: "Items", value: "Auto-categorized" }, { label: "Approval", value: "Auto under Rp 1.000.000" }], img: "", cta: "Submit & get paid" },
      dashboard: {
        title: "Tallyo extraction dashboard · last 7 days", passRate: formatPass, n: 2960,
        checks: [{ name: "Total is a number", rate: 0.997 }, { name: "Currency detected", rate: 0.999 }, { name: "At least one line item", rate: 0.988 }, { name: "Schema-valid JSON", rate: 0.993 }],
        note: "Eval = all four checks pass. Pilot team receipts, n = 2,960.",
      },
      stakeholder: { from: "Dewi (Finance Director)", role: "Finance Director, APAC", message: `Extraction is at ${Math.round(formatPass * 100)}% on the dashboard. I'd like to turn on auto-pay for everyone at quarter start — the backlog is killing us. Can you sign off?` },
      naive: { label: "Model eval: extraction schema", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: is the claim right to pay?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of claims fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before you look at a single trace: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "The auto-paid amount isn't the receipt's total", correct: true, why: "Money leaves the company with no human in the loop — the highest cost per failure." },
        { id: "b", text: "Line items, tax or service don't match the receipt", correct: true, why: "Audit and VAT reclaim depend on the itemization being exact." },
        { id: "c", text: "Items in Bahasa Indonesia are put in the wrong expense category", correct: true, why: "Category decides what's reimbursable; local names are where the model guesses." },
        { id: "d", text: "Item names keep the receipt's capitalization", correct: false, why: "Cosmetic." },
        { id: "e", text: "JSON is occasionally schema-invalid", correct: false, why: "Already at 99%+ on the dashboard." },
        { id: "f", text: "Upload takes 3 seconds", correct: false, why: "Monitor it; it doesn't produce a wrong payment." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Paid amount equals the receipt total (minus non-reimbursable items)", failure: "wrong_total_paid", check: "code", severity: "blocking", pass: "Total Rp 177.870 → paid Rp 177.870", fail: "Cash Rp 200.000 → paid Rp 200.000" },
        { id: "c2", name: "Items add up to the subtotal", failure: "missed_line_item", check: "code", severity: "high", pass: "4 items = Rp 154.000 subtotal", fail: "3 items = Rp 145.000 vs Rp 154.000" },
        { id: "c3", name: "Tax and service charge recorded separately and correctly", failure: "tax_service_mixup", check: "judge", severity: "high", pass: "Tax Rp 16.170, service Rp 7.700", fail: "Tax Rp 7.700, service Rp 16.170" },
        { id: "c4", name: "Line totals use qty × unit price", failure: "unit_price_as_line", check: "judge", severity: "medium", pass: "2 × Soto = Rp 116.000", fail: "2 × Soto = Rp 58.000" },
        { id: "c5", name: "Every item is in the right expense category", failure: "wrong_category", check: "human", severity: "medium", pass: "Es Teh Tawar → Meals", fail: "Es Teh Tawar → Alcohol" },
      ],
      distractors: [
        { name: "Item names are spelled correctly", why: "OCR typos in names don't change what's paid; the category check covers what matters." },
        { name: "Receipt photo is in focus", why: "An input property, not an output criterion." },
        { name: "Claim is submitted within 2 seconds", why: "Latency, not correctness." },
      ],
    },
    s3: {
      dimensions: [
        { id: "items", name: "Line items", values: ["1", "2–3", "4 or more"] },
        { id: "charges", name: "Charges", values: ["None", "Tax only", "Tax + service charge"] },
        { id: "payment", name: "Payment block", values: ["Card", "Cash with change printed"] },
        { id: "qty", name: "Quantities", values: ["All qty 1", "Some qty > 1"] },
      ],
      risky: [
        { dims: { payment: "Cash with change printed" }, why: "Cash tendered is a second large number right under the total: the blocking failure lives here." },
        { dims: { charges: "Tax + service charge" }, why: "Tax/service mix-ups need both lines present." },
        { dims: { items: "4 or more" }, why: "Long receipts drop items." },
        { dims: { qty: "Some qty > 1" }, why: "Unit-vs-line price errors need qty > 1." },
        { dims: { payment: "Cash with change printed", items: "4 or more" }, why: "Big cash group meal: the highest-value combination." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of receipts pass our eval" — why can't you trust this number to switch on auto-pay? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "'Total is a number' passes when it's the wrong number", correct: true, why: "Cash tendered is a perfectly valid number." },
        { id: "b", text: "It never checks that items, tax and total reconcile", correct: true, why: "The cheapest, strongest check is missing from the eval." },
        { id: "c", text: "n = 2,960 is too small", correct: false, why: "Plenty for a schema rate; it measures the wrong thing." },
        { id: "d", text: "Indonesian receipts can't be evaluated by an English model", correct: false, why: "They can — with local-language reviewers on the slices that need them." },
        { id: "e", text: "It should use a bigger OCR model", correct: false, why: "A better reader doesn't change what the metric checks." },
      ],
    },
    s6: {
      expertPrompt:
        "You are reviewing an expense claim extracted from a receipt photo.\nFAIL the claim if ANY of these hold:\n1. The total paid is not the receipt total (e.g. cash tendered, or a thousands separator read as a decimal).\n2. The line items don't add up to the subtotal (an item is missing).\n3. Tax and service charge are swapped, or a printed tax line is missing.\n4. An item bought more than once is recorded at its unit price instead of qty × price.\n5. An item is in the wrong expense category.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the number of the rule and one short reason.",
      codeCheck: ["wrong_total_paid", "missed_line_item"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Reconciliation gate before auto-pay", desc: "Code checks items + tax + service − discount = total; anything that doesn't reconcile goes to a human.", targets: ["wrong_total_paid", "missed_line_item"], effect: { wrong_total_paid: 1, missed_line_item: 0.7 }, latencyMs: 5, costDelta: 0, good: true, why: "One arithmetic check removes the blocking failure and most dropped items." },
        { id: "f2", name: "Teach the parser local labels (PB1, PPN, service)", desc: "Few-shot examples of Indonesian tax and service lines.", targets: ["tax_service_mixup"], effect: { tax_service_mixup: 0.75 }, latencyMs: 40, costDelta: 0.2, good: true, why: "The root cause was unfamiliar labels." },
        { id: "f3", name: "Parse qty and unit price separately; compute lines in code", desc: "The model extracts fields; code multiplies.", targets: ["unit_price_as_line"], effect: { unit_price_as_line: 0.9 }, latencyMs: 5, costDelta: 0, good: true, why: "Arithmetic isn't a language task." },
        { id: "f4", name: "Ignore everything below the TOTAL line", desc: "Crop the OCR text at the first 'TOTAL' to avoid cash/change numbers.", targets: ["wrong_total_paid"], effect: { wrong_total_paid: 0.8 }, regression: { slice: "service_charge", failure: "tax_service_mixup", added: 3, note: "Restaurants that add a service charge often print service and tax BELOW the TOTAL line — cropping there drops them, so tax goes missing." }, latencyMs: 0, costDelta: 0, good: true, why: "Removes most cash-tendered errors, but receipts that print service and tax below TOTAL lose those lines." },
        { id: "f5", name: "Reviewed glossary of Indonesian menu items", desc: "Categorize known item names from a glossary maintained by the Jakarta office.", targets: ["wrong_category"], effect: { wrong_category: 0.6 }, latencyMs: 20, costDelta: 0.02, good: true, why: "Local knowledge beats guessing." },
        { id: "f6", name: "Switch every step to the largest model", desc: "Use the most capable model everywhere.", targets: ["tax_service_mixup", "wrong_category", "unit_price_as_line"], effect: { tax_service_mixup: 0.3, wrong_category: 0.25, unit_price_as_line: 0.3 }, latencyMs: 1900, costDelta: 7.4, good: false, why: "Expensive, and it still can't guarantee the payment amount." },
        { id: "f7", name: "Add 'Make sure totals are correct' to the prompt", desc: "One line in the prompt.", targets: ["wrong_total_paid"], effect: { wrong_total_paid: 0.1 }, latencyMs: 0, costDelta: 0, good: false, why: "Vibes, not a fix." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_unrec", name: "Auto-paid claims that don't reconcile", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking failure — zero tolerance, enforced in code." },
        { id: "m_fail", name: "Claim failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 6, why: "Near the manual-entry error rate finance accepts." },
        { id: "m_cat", name: "Wrong categories (Jakarta reviewer sample)", unit: "%", direction: "max", current: 0, expert: 5, why: "A local reviewer checks 50 claims a week." },
        { id: "m_p95", name: "p95 latency", unit: "ms", direction: "max", current: 3600, expert: 6000, why: "Fine for a submit-and-forget flow." },
        { id: "m_cost", name: "Model cost per claim", unit: "$", direction: "max", current: 0.008, expert: 0.02, why: "Cheaper than 2 minutes of finance time by far." },
      ],
      weeks: [
        { week: 1, label: "Pilot: finance team", metrics: { m_unrec: 0, m_fail: 4.8, m_cat: 3.1, m_p95: 3700, m_cost: 0.008 } },
        { week: 2, label: "Pilot: Jakarta office", metrics: { m_unrec: 0, m_fail: 5.2, m_cat: 4.0, m_p95: 3900, m_cost: 0.009 } },
        { week: 3, label: "Ramadan", metrics: { m_unrec: 0, m_fail: 6.1, m_cat: 11.8, m_p95: 4100, m_cost: 0.009 }, event: "Ramadan: team iftar dinners with set menus and dishes the categorizer has never seen." },
        { week: 4, label: "All offices", metrics: { m_unrec: 0.3, m_fail: 5.6, m_cat: 4.4, m_p95: 4300, m_cost: 0.009 }, event: "Surabaya offices join: thermal-printer receipts print the total in a different place." },
      ],
      hitl: [
        { id: "h1", name: "Pay a claim whose items, tax and total don't reconcile", risk: "Wrong money out, no undo", needsHuman: true, why: "Money moves: a human approves anything that doesn't add up." },
        { id: "h2", name: "Pay a claim at or above Rp 1.000.000", risk: "Large payment", needsHuman: true, why: "Policy already requires a manager; keep it." },
        { id: "h3", name: "Reimburse an item categorized as personal or alcohol", risk: "Policy breach", needsHuman: true, why: "Exceptions are a judgment call for the manager." },
        { id: "h4", name: "Pay a reconciled meal claim under the limit", risk: "Low", needsHuman: false, why: "Gates and sampling cover it; that's the whole point of auto-pay." },
        { id: "h5", name: "Fix a typo in an item name", risk: "None", needsHuman: false, why: "No money moves." },
        { id: "h6", name: "Attach the receipt photo to the claim", risk: "None", needsHuman: false, why: "Always done; no decision." },
      ],
      driftTrap: "Week 3's category errors (11.8%) more than double a 5% gate while the overall failure rate stays near 6%; week 4's 0.3% unreconciled auto-pays must page someone even though it looks tiny.",
    },
    s10: {
      expert: "canary",
      why: "With the reconciliation gate in front of auto-pay, the blocking failure can't reach money. Turn on auto-pay for the Jakarta office first, with the local category review weekly; hold other offices until their receipt formats are tested and the service-charge regression is fixed.",
      memoPoints: [
        { id: "p1", text: "The dashboard checks the total is a number, not that it's right", keywords: ["number", "dashboard", "schema", "format"] },
        { id: "p2", text: "The blocking failure (wrong amount auto-paid) is fixed with a reconciliation gate", keywords: ["reconcil", "add up", "gate", "total", "auto-pay", "human"] },
        { id: "p3", text: "Names the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Calls out the fix's regression (service/tax lines below TOTAL)", keywords: ["regression", "service", "crop", "below total", "tax"] },
        { id: "p5", text: "Says what's monitored after launch (categories, new offices)", keywords: ["monitor", "drift", "alert", "weekly", "review", "office"] },
        { id: "p6", text: "Gives an office-by-office rollout with a rollback trigger", keywords: ["canary", "office", "rollout", "rollback", "roll back", "pilot"] },
      ],
    },
    solved: [
      { station: 1, title: "Follow the money", looked: "Which step moves money.", did: "reimburse.submit() pays without a human under the limit — so the total is the highest-cost field.", found: "Three risks: wrong total paid, itemization/tax errors, wrong categories.", mistake: "Starting with OCR accuracy on item names." },
      { station: 2, title: "Arithmetic is a code check", looked: "Which guardrails are sums.", did: "Total and item reconciliation became code checks; tax/service and qty a judge; categories a local human.", found: "One blocking, two high, two medium.", mistake: "Writing an LLM judge for 'does it add up'." },
      { station: 3, title: "Test the cash receipts", looked: "Where a second big number sits near the total.", did: "Cells for cash-with-change × long receipts, tax + service, qty > 1.", found: "Most failures cluster in cash receipts and long bills.", mistake: "Testing only card receipts with one item." },
      { station: 4, title: "Doubt the dashboard", looked: "What 'total is a number' checks.", did: "Realized cash tendered passes it. Sampled 60 claims and reconciled each by hand.", found: "~38% fail (±12 pts).", mistake: "Debating n instead of what's measured." },
      { station: 5, title: "Label 60 claims", looked: "The photo, then each step.", did: "Labeled the first wrong step: a missed item in parse is the root even if the claim later looks low.", found: "Five failure types; categories most common, wrong totals most costly.", mistake: "Not opening the receipt photo." },
      { station: 6, title: "Calibrate the judge", looked: "Disagreements with my labels.", did: "Moved sums to code; gave the judge tax/service examples.", found: "Judge recall on categories ~30% — it doesn't know Indonesian dishes.", mistake: "Trusting agreement on easy passes." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates and cost per incident.", did: "Wrong payments first even though rarer.", found: "Order: wrong total, tax, missed item, category, unit price.", mistake: "Fixing the most frequent first." },
      { station: 8, title: "Fix and find the regression", looked: "Per-slice rates after fixes.", did: "Reconciliation gate, local labels, code line totals, crop at TOTAL.", found: "Failures down ~4×, but service-charge receipts started losing their tax line after the crop.", mistake: "Reading only the overall rate." },
      { station: 9, title: "Gates and drift", looked: "Seasonal menus and new offices.", did: "Zero-tolerance reconciliation gate, weekly local review, per-office alerts.", found: "Ramadan menus doubled category errors; a new office's printer format slipped one claim through.", mistake: "One global alert on the average." },
      { station: 10, title: "Make the call", looked: "Residual risk per office.", did: "Auto-pay in Jakarta first; others after format tests.", found: "A memo finance can sign, with a rollback trigger.", mistake: "Everyone at once because the dashboard says 99%." },
    ],
    learn: ["why-pass-rates-lie", "who-checks-what", "rubrics", "gates-and-drift", "hitl"],
  };
}
