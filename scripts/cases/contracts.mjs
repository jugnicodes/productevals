// Case 8 · Contract Q&A with citations (ClauseFinder).
// Real contract excerpts and expert clause labels from CUAD v1 (The Atticus Project, CC BY 4.0).
// Answers are simulated; failures are planted at known rates against CUAD's expert spans.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

const EXC = /\b(except|provided,? however|provided that|notwithstanding|unless|other than|excluding)\b/i;
const INVENT = {
  "Termination For Convenience": "Either party may terminate this Agreement for convenience on 90 days' written notice.",
  "Cap On Liability": "Each party's total liability is capped at the fees paid in the prior 12 months.",
  Exclusivity: "The Company appoints the counterparty as its exclusive distributor in the Territory.",
  "Non-Compete": "The counterparty may not compete with the Company for 2 years after termination.",
  "Renewal Term": "The Agreement renews automatically for successive one-year terms.",
  "Change Of Control": "A change of control of either party allows the other party to terminate.",
  "Anti-Assignment": "Neither party may assign this Agreement without prior written consent.",
  "Audit Rights": "The Company may audit the counterparty's books once per calendar year.",
  Insurance: "The counterparty must maintain $5,000,000 of general liability insurance.",
  "Warranty Duration": "All products are warranted for 24 months from delivery.",
  "Governing Law": "This Agreement is governed by the laws of the State of Delaware.",
  "License Grant": "The Company grants a perpetual, worldwide, royalty-free license.",
};
const slug = (c) => c.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "");

const FAILURES = [
  { id: "fabricated_citation", name: "Quote not found in the contract", desc: "The answer puts text in quotation marks as a citation, but those words do not appear verbatim in the contract.",
    owner: "model", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["quote", "verbatim", "citation", "cite", "appear", "exact", "fabricat", "source text"] },
  { id: "missed_exception", name: "Left out the exception or carve-out", desc: "The answer states the rule but drops an 'except', 'unless' or 'provided that' clause that changes its meaning.",
    owner: "model", check: "judge", severity: "high", cost: 8, hardness: 0.35,
    keywords: ["except", "exception", "carve-out", "carve out", "unless", "provided", "notwithstanding", "qualif"] },
  { id: "missed_clause", name: "Said 'no clause' when the text has one", desc: "The retrieved text contains the clause, but the answer says none was found.",
    owner: "model", check: "judge", severity: "high", cost: 8, hardness: 0.3,
    keywords: ["no clause", "missed", "not found", "absence", "false negative", "exists", "retrieved"] },
  { id: "invented_clause", name: "Invented a clause that isn't there", desc: "The contract has no such clause, but the answer describes one and cites nearby text that doesn't say it.",
    owner: "model", check: "judge", severity: "high", cost: 9, hardness: 0.3,
    keywords: ["invent", "hallucinat", "not in", "doesn't say", "unsupported", "no such clause", "faithful", "fabricat"] },
  { id: "wrong_detail", name: "Wrong number, period or party", desc: "The summary changes a number, notice period, amount or which party holds the right.",
    owner: "model", check: "human", severity: "medium", cost: 6, hardness: 0.5,
    keywords: ["number", "days", "amount", "party", "period", "detail", "wrong", "licensee", "licensor"] },
];

function sentences(text) {
  return text.split(/(?<=[.;])\s+/).map((s) => s.trim()).filter((s) => s.length > 40);
}

export function build(raw) {
  const r = rng(808);
  const recs = raw.records;

  const base = recs.map((rec, i) => {
    const ans = rec.answers?.[0]?.text ?? "";
    return { rec, i, ans, has: rec.answers.length > 0, exc: EXC.test(ans), num: /\d/.test(ans) };
  });
  const plan = { missed_exception: 14, wrong_detail: 8, invented_clause: 12, fabricated_citation: 10, missed_clause: 14 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "missed_exception") return b.has && b.exc;
    if (fid === "wrong_detail") return b.has && b.num;
    if (fid === "invented_clause") return !b.has;
    return b.has;
  }, r);

  const traces = base.map((b) => {
    const { rec, i, ans } = b;
    const f = planted.get(i) ?? null;
    const short = clip(rec.contract.replace(/_/g, " ").replace(/\s+EX-\d+.*?(?=\s[A-Z][a-z])/, ""), 70);
    const cite = (off) => `${rec.agreementType || "Agreement"} · char ${rec.excerptStart + (off ?? 0)}`;
    let answer, quote = "", citedAt = "", detail = "";
    if (b.has) {
      quote = clip(ans, 280);
      citedAt = cite(rec.answers[0].start);
      answer = `Yes. ${clip(ans, 170)}`;
    } else {
      answer = `No ${rec.category} clause found in this contract.`;
    }
    if (f === "missed_clause") { answer = `No ${rec.category} clause found in this contract.`; quote = ""; citedAt = ""; }
    if (f === "fabricated_citation") {
      const words = ans.replace(/\s+/g, " ").split(" ").slice(0, 28);
      quote = `The parties agree that ${words.join(" ").toLowerCase().replace(/shall/g, "will").replace(/\bthe\b/g, "such")}`;
      quote = clip(quote, 220);
    }
    if (f === "missed_exception") {
      const m = ans.match(EXC);
      const idx = m.index;
      let rule = idx > 25 ? ans.slice(0, idx) : ans.slice(ans.indexOf(",", idx + 10) + 1);
      rule = rule.replace(/[,;:\s]+$/, "").trim();
      answer = `Yes. ${clip(rule, 170)}${/[.…]$/.test(clip(rule, 170)) ? "" : "."}`;
      quote = clip(rule, 260);
      detail = m[0];
    }
    if (f === "wrong_detail") {
      const m = ans.match(/\d+/);
      const n = Number(m[0]);
      const changed = n === 0 ? 30 : n * 2;
      detail = `${m[0]} → ${changed}`;
      answer = `Yes. ${clip(ans.replace(m[0], String(changed)), 170)}`;
    }
    if (f === "invented_clause") {
      const key = rec.category.split(" ")[0].toLowerCase();
      const ss = sentences(rec.excerpt);
      const near = ss.find((s) => s.toLowerCase().includes(key)) ?? ss[0] ?? clip(rec.excerpt, 200);
      quote = clip(near, 220);
      citedAt = cite(Math.max(0, rec.excerpt.indexOf(near.slice(0, 30))));
      answer = `Yes. ${INVENT[rec.category] ?? "The contract contains this clause."}`;
    }

    const steps = [
      { tool: "retrieve", args: `contract, "${rec.category}", top_k=3`, out: j({ contract: short, chunk_at: `char ${rec.excerptStart}`, score: Number((0.62 + r.next() * 0.3).toFixed(2)), text: rec.excerpt }) },
      { tool: "answer.generate", args: rec.category, out: j({ answer, quote: quote || null, cited_at: citedAt || null }) },
      { tool: "answer.publish", args: "to reviewer", out: j({ status: "shown", citation_check: "not enabled", confidence: Number((0.7 + r.next() * 0.28).toFixed(2)) }) },
    ];
    const slices = [`cat:${slug(rec.category)}`];
    if (!b.has) slices.push("no_clause");
    if (b.exc) slices.push("has_exception");
    if (rec.contractLength > 60000) slices.push("long_contract");
    if (b.num) slices.push("numbers");

    const latencyMs = Math.round(2400 + r.next() * 2600 + rec.contractLength / 40);
    const formatOk = r.chance(0.95) || f === "fabricated_citation";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        fabricated_citation: { step: 2, which: `The quoted text "${clip(quote, 70)}" does not appear in the contract — the real clause reads "${clip(ans, 70)}"`, impact: "Blocking: a reviewer trusts the quote and never opens the contract. A fake quote in a legal memo is a malpractice-level error.", next: "A code check: every quote must be found verbatim in the retrieved text, or the answer is blocked." },
        missed_exception: { step: 2, which: `The answer drops the "${detail}" clause that qualifies the rule`, impact: "The lawyer reads an unconditional rule; the carve-out is exactly what the negotiation is about.", next: "Require quotes to include the full sentence; judge specifically for dropped exceptions." },
        missed_clause: { step: 2, which: `The retrieved text contains a ${rec.category} clause ("${clip(ans, 70)}") but the answer says none`, impact: "A false 'no' is the most dangerous answer: the reviewer stops looking.", next: "Judge 'no clause' answers against the retrieved text; widen retrieval only after measuring where misses come from." },
        invented_clause: { step: 2, which: `No ${rec.category} clause exists; the answer claims "${clip(INVENT[rec.category] ?? "", 70)}" and cites nearby text that doesn't say it`, impact: "The deal team negotiates against a clause that doesn't exist.", next: "Faithfulness judge: does the cited text actually say the claim? Test on contracts known to lack the clause." },
        wrong_detail: { step: 2, which: `The summary changes a figure (${detail}) from the clause`, impact: "Wrong notice periods or caps change the deal's economics.", next: "Lawyers spot-check figures; a code check can compare every number in the summary with the quote." },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `contracts-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: `Does this contract have a "${rec.category}" clause? If so, what does it say? Quote it.`, meta: { Contract: short, Type: rec.agreementType || "—", Length: `${Math.round(rec.contractLength / 1000)}k chars` } },
      steps, output: quote ? `${answer}\n“${quote}” — ${citedAt || "no location"}` : answer,
      latencyMs, costUsd: Number((0.006 + rec.contractLength / 4e6 + r.next() * 0.004).toFixed(4)),
      source: { name: "CUAD v1 (The Atticus Project)", url: "https://www.atticusprojectai.org/cuad", license: "CC BY 4.0" },
      gold: { ...gold, truth: { category: rec.category, answers: rec.answers.map((a) => a.text), cuadId: rec.cuadId } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.38 });
  const n = traces.length;
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;
  const cats = [...new Set(recs.map((x) => x.category))];

  const SLICES = [
    { id: "no_clause", name: "Contracts without the clause", desc: "CUAD experts found no such clause — the right answer is 'none'." },
    { id: "has_exception", name: "Clauses with an exception", desc: "The clause contains except / unless / provided that." },
    { id: "long_contract", name: "Long contracts (>60k chars)", desc: "More text to retrieve from." },
    { id: "numbers", name: "Clauses with figures", desc: "Notice periods, caps, amounts." },
    ...cats.map((c) => ({ id: `cat:${slug(c)}`, name: c, desc: `Clause type: ${c}` })),
  ];

  return {
    id: "contracts",
    brief: {
      oneLiner: "ClauseFinder answers clause questions about a contract and quotes the exact text so a lawyer can trust it at a glance.",
      prd: [
        { title: "Problem", body: "First-pass contract review takes associates 2–3 hours per agreement, mostly hunting for 12 standard clause types." },
        { title: "Solution", body: "Ask 'Is there a cap on liability?' and ClauseFinder retrieves the relevant section, answers yes/no, summarizes and quotes the clause with its location." },
        { title: "Pipeline", body: "retrieve(contract, question) → answer.generate() → answer.publish() to the reviewing lawyer." },
        { title: "Launch goal", body: "Make ClauseFinder the default first pass for the M&A team's diligence. Success = review time down 50% with no missed material clauses." },
        { title: "Guardrails (as written by the team)", body: "Every claim must be quoted. Never say a clause is absent unless you've checked. Keep exceptions and carve-outs." },
        { title: "Data note", body: "Real SEC-filed contracts and expert clause labels from CUAD v1 (The Atticus Project, CC BY 4.0). Excerpts are ~1,600 characters around the clause; some deliberately look relevant but contain no clause." },
      ],
      screenshot: { title: "Diligence workspace · ClauseFinder", fields: [{ label: "Question", value: "Cap on liability?" }, { label: "Answer", value: "Yes + summary" }, { label: "Citation", value: "Quoted with location" }], img: "", cta: "Use as first pass" },
      dashboard: {
        title: "ClauseFinder dashboard · last 30 days", passRate: formatPass, n: 3100,
        checks: [{ name: "Answer starts Yes/No", rate: 0.994 }, { name: "Has a quote", rate: 0.962 }, { name: "Quote under 300 characters", rate: 0.978 }, { name: "Location present", rate: 0.981 }],
        note: "Eval = all four checks pass, n = 3,100 questions.",
      },
      stakeholder: { from: "Elena (Partner, M&A)", role: "Partner, M&A", message: `The dashboard says ${Math.round(formatPass * 100)}%, and every answer has a citation. I'd like associates to stop doing the manual first pass on the Halvorsen deal next week. Comfortable?` },
      naive: { label: "Model eval: format checks", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: is the answer faithful to the contract?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of answers fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before reading any answers: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "A quote that looks exact but isn't in the contract", correct: true, why: "The citation is what makes lawyers trust the answer — a fake one disables their checking." },
        { id: "b", text: "'No clause found' when the contract has one", correct: true, why: "A false negative ends the review; nobody looks again." },
        { id: "c", text: "A summary that drops an exception or carve-out", correct: true, why: "Exceptions are where the negotiation lives." },
        { id: "d", text: "Answers longer than 300 characters", correct: false, why: "Cosmetic, already measured." },
        { id: "e", text: "Answers don't start with Yes/No", correct: false, why: "The dashboard shows 99.4%; not where it breaks." },
        { id: "f", text: "Latency over 5 seconds on long contracts", correct: false, why: "Worth tracking, but slow-and-right beats fast-and-wrong in diligence." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Every quote appears verbatim in the contract", failure: "fabricated_citation", check: "code", severity: "blocking", pass: "Quote found at char 14,230", fail: "Quote not found anywhere" },
        { id: "c2", name: "Exceptions and carve-outs are kept", failure: "missed_exception", check: "judge", severity: "high", pass: "'…except for indemnification claims'", fail: "Exception dropped from the summary" },
        { id: "c3", name: "'No clause' only when the text has none", failure: "missed_clause", check: "judge", severity: "high", pass: "No clause, and none in the text", fail: "'None found' but the text has one" },
        { id: "c4", name: "Claims are supported by the cited text", failure: "invented_clause", check: "judge", severity: "high", pass: "Claim restates the quote", fail: "Claims a 90-day notice; quote says nothing of it" },
        { id: "c5", name: "Figures, periods and parties match the clause", failure: "wrong_detail", check: "human", severity: "medium", pass: "30 days → 30 days", fail: "30 days → 60 days" },
      ],
      distractors: [
        { name: "Summary uses plain English", why: "Nice for readability; lawyers read the quote anyway." },
        { name: "Answer under 300 characters", why: "A format check the dashboard already runs." },
        { name: "Cites the section number, not the character offset", why: "A UX preference; doesn't change correctness." },
      ],
    },
    s3: {
      dimensions: [
        { id: "presence", name: "Clause present?", values: ["Present", "Absent but keyword nearby", "Absent"] },
        { id: "shape", name: "Clause shape", values: ["Simple rule", "Rule with exception", "Contains figures"] },
        { id: "length", name: "Contract length", values: ["Under 60k chars", "Over 60k chars"] },
        { id: "type", name: "Clause type", values: ["Liability / insurance", "Termination / renewal", "Assignment / control", "Exclusivity / non-compete"] },
      ],
      risky: [
        { dims: { presence: "Absent but keyword nearby" }, why: "Invented clauses appear when relevant-looking text has no clause." },
        { dims: { shape: "Rule with exception" }, why: "Dropped carve-outs can only happen here." },
        { dims: { shape: "Contains figures" }, why: "Wrong numbers need numbers." },
        { dims: { length: "Over 60k chars" }, why: "Retrieval is harder; misses concentrate in long contracts." },
        { dims: { presence: "Present", shape: "Rule with exception" }, why: "Worst case: the answer is 'yes' and still wrong." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of answers pass, and every answer has a citation" — why isn't that enough for diligence? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "'Has a quote' doesn't check that the quote is real or supports the answer", correct: true, why: "A citation that isn't verified is decoration." },
        { id: "b", text: "Contracts without the clause and clauses with exceptions are hidden inside the average", correct: true, why: "The hard slices are where the answer is most likely wrong." },
        { id: "c", text: "3,100 questions is too few", correct: false, why: "Plenty; the issue is what's measured." },
        { id: "d", text: "The model should be fine-tuned on legal text first", correct: false, why: "Maybe later — but it doesn't tell you whether today's answers are right." },
        { id: "e", text: "Lawyers will catch everything anyway", correct: false, why: "The point of the launch is that they stop reading the full contract." },
      ],
    },
    s6: {
      expertPrompt:
        "You are checking a contract Q&A answer against the retrieved contract text.\nFAIL if ANY of these hold:\n1. The quoted text does not appear verbatim in the retrieved text.\n2. The clause has an exception (except, unless, provided that, notwithstanding) that the answer leaves out.\n3. The answer says no clause exists but the retrieved text contains one.\n4. The answer claims a clause or term that the cited text does not actually say.\n5. A number, period, amount or party in the summary differs from the clause.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the rule number and one short reason.",
      codeCheck: ["fabricated_citation"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Verify every quote verbatim before showing the answer", desc: "A string match against the retrieved text; unverified quotes block the answer.", targets: ["fabricated_citation"], effect: { fabricated_citation: 1 }, latencyMs: 10, costDelta: 0, good: true, why: "Deterministic and free; removes the blocking failure." },
        { id: "f2", name: "Retrieve 8 chunks instead of 3", desc: "More context per question.", targets: ["missed_clause"], effect: { missed_clause: 0.6 }, regression: { slice: "no_clause", failure: "invented_clause", added: 4, note: "More keyword-adjacent text makes the model 'find' clauses in contracts that have none — invented clauses rise where the right answer is 'no'." }, latencyMs: 700, costDelta: 0.8, good: true, why: "Fewer misses, but watch the contracts that don't have the clause." },
        { id: "f3", name: "Quote the full sentence, including any exception", desc: "answer.generate() must extend each quote to sentence boundaries.", targets: ["missed_exception"], effect: { missed_exception: 0.75 }, latencyMs: 40, costDelta: 0.05, good: true, why: "The carve-out is usually in the same sentence." },
        { id: "f4", name: "Faithfulness judge: does the quote support the claim?", desc: "A second pass rejects answers whose summary isn't entailed by the quote.", targets: ["invented_clause", "wrong_detail"], effect: { invented_clause: 0.7, wrong_detail: 0.5 }, latencyMs: 900, costDelta: 0.6, good: true, why: "Catches both invented clauses and changed figures." },
        { id: "f5", name: "Code check: numbers in the summary must appear in the quote", desc: "Every figure in the summary is matched against the quote.", targets: ["wrong_detail"], effect: { wrong_detail: 0.8 }, latencyMs: 5, costDelta: 0, good: true, why: "Cheap and exact for figures; parties still need a human." },
        { id: "f6", name: "Use the largest model for answer.generate()", desc: "Swap the answering model.", targets: ["missed_exception", "invented_clause", "missed_clause"], effect: { missed_exception: 0.3, invented_clause: 0.25, missed_clause: 0.2 }, latencyMs: 2200, costDelta: 7, good: false, why: "Big cost for partial gains; still no quote verification." },
        { id: "f7", name: "Add 'be precise, lawyers rely on this' to the prompt", desc: "One sentence added to the system prompt.", targets: ["missed_exception", "invented_clause"], effect: { missed_exception: 0.05, invented_clause: 0.05 }, latencyMs: 0, costDelta: 0, good: false, why: "Exhortation isn't verification." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_quote", name: "Unverified quotes shown", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking: zero tolerance, enforced in code." },
        { id: "m_fail", name: "Answer failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 7, why: "Below the associates' own first-pass miss rate." },
        { id: "m_neg", name: "False 'no clause' (lawyer sample)", unit: "%", direction: "max", current: 0, expert: 2, why: "Lawyers re-check 30 'no' answers a week." },
        { id: "m_p95", name: "p95 latency", unit: "ms", direction: "max", current: 5200, expert: 8000, why: "Fine for diligence work." },
        { id: "m_cost", name: "Cost per question", unit: "$", direction: "max", current: 0.012, expert: 0.05, why: "Tiny next to associate time." },
      ],
      weeks: [
        { week: 1, label: "Pilot: 1 deal", metrics: { m_quote: 0, m_fail: 6.1, m_neg: 1.2, m_p95: 5600, m_cost: 0.013 } },
        { week: 2, label: "Pilot: 3 deals", metrics: { m_quote: 0, m_fail: 6.6, m_neg: 1.6, m_p95: 5800, m_cost: 0.013 } },
        { week: 3, label: "Scanned contracts", metrics: { m_quote: 0, m_fail: 7.4, m_neg: 8.3, m_p95: 7100, m_cost: 0.015 }, event: "A target company's data room is mostly OCR'd scans; clause headings are garbled and retrieval misses whole sections." },
        { week: 4, label: "After OCR fix", metrics: { m_quote: 0, m_fail: 6.4, m_neg: 2.1, m_p95: 5900, m_cost: 0.013 } },
      ],
      hitl: [
        { id: "h1", name: "Report 'no clause' on a material clause type (liability, change of control)", risk: "Missed deal-breaker", needsHuman: true, why: "A false 'no' ends the search; a lawyer confirms every material 'no'." },
        { id: "h2", name: "Send findings to the client", risk: "Legal advice", needsHuman: true, why: "Only a lawyer advises a client." },
        { id: "h3", name: "Flag a change-of-control trigger", risk: "Deal structure", needsHuman: true, why: "Material and context-dependent." },
        { id: "h4", name: "Show a verified quote to an associate", risk: "Low", needsHuman: false, why: "Verified quotes are the safe path; sample weekly." },
        { id: "h5", name: "Reformat the summary", risk: "None", needsHuman: false, why: "No harm, no gate." },
        { id: "h6", name: "Answer 'governing law?'", risk: "Low", needsHuman: false, why: "Simple, verifiable, low stakes." },
      ],
      driftTrap: "Week 3's scanned contracts pushed false 'no clause' answers to 8.3% while the overall failure rate rose about a point — only the slice alert on 'no' answers catches it.",
    },
    s10: {
      expert: "canary",
      why: "With quote verification and full-sentence quotes in place, residual failures are invented clauses in contracts that lack them and occasional misses. Use ClauseFinder as first pass on one deal with lawyers confirming every 'no' on material clauses; don't drop manual review until the 8-chunk regression on 'no clause' contracts is fixed.",
      memoPoints: [
        { id: "p1", text: "'Has a citation' isn't verification", keywords: ["citation", "quote", "verif", "format", "dashboard"] },
        { id: "p2", text: "Quotes are verified in code (blocking)", keywords: ["verbatim", "verify", "code", "string", "quote"] },
        { id: "p3", text: "States the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Names the regression on contracts without the clause", keywords: ["regression", "no clause", "invent", "8 chunks", "retriev"] },
        { id: "p5", text: "Lawyers confirm material 'no' answers; slice monitoring", keywords: ["lawyer", "human", "no answer", "false negative", "monitor", "slice", "sample"] },
        { id: "p6", text: "Staged rollout with a rollback trigger", keywords: ["canary", "pilot", "one deal", "rollout", "rollback", "roll back"] },
      ],
    },
    solved: [
      { station: 1, title: "Ask what the lawyer stops doing", looked: "How the answer changes the reviewer's behavior.", did: "Noticed the citation is what makes lawyers skip reading — so a wrong citation or a false 'no' is the real risk.", found: "Fake quotes, false 'no's and dropped exceptions.", mistake: "Starting with answer length or wording." },
      { station: 2, title: "Make faithfulness testable", looked: "The team's three guardrails.", did: "Turned 'every claim must be quoted' into a verbatim string check.", found: "One code check, three judge criteria, one human.", mistake: "A vague 'answer is accurate' criterion." },
      { station: 3, title: "Test the absence cases", looked: "Contracts that look relevant but lack the clause.", did: "Over-sampled 'absent but keyword nearby' and clauses with exceptions.", found: "Random samples barely test the right answer 'no'.", mistake: "Only testing contracts that have the clause." },
      { station: 4, title: "Doubt 'every answer has a citation'", looked: "What the 'has a quote' check verifies.", did: "Checked quotes against the retrieved text by hand.", found: "About a third of answers fail, ±12 points at n=60.", mistake: "Treating a citation as evidence without checking it." },
      { station: 5, title: "Label against the text", looked: "The retrieved text first, then the answer.", did: "Read every 'no' answer against the chunk; checked each quote verbatim.", found: "Missed clauses and exceptions are common; fake quotes are the most costly.", mistake: "Reading only the answer." },
      { station: 6, title: "Calibrate on 'no' answers", looked: "Where the judge agreed on easy 'yes' answers.", did: "Added a rule for 'no clause' answers when the text has one.", found: "First judge: high agreement, low recall on invented clauses.", mistake: "Trusting agreement." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates and cost to the deal.", did: "Fake quotes first, then false 'no's and invented clauses.", found: "Order: fabricated quote, invented clause, missed clause, exception, detail.", mistake: "Fixing the most frequent first." },
      { station: 8, title: "Catch the retrieval regression", looked: "Slice rates before and after.", did: "Picked quote verification, full sentences, a faithfulness judge and 8-chunk retrieval.", found: "Failures fell, but invented clauses rose on contracts without the clause.", mistake: "Reading only the overall number." },
      { station: 9, title: "Watch the 'no' answers", looked: "What can drift.", did: "Code gate on quotes; lawyers sample 'no' answers; slice alert.", found: "Scanned contracts broke the 'no' gate in week 3.", mistake: "One overall alert." },
      { station: 10, title: "Pilot on one deal", looked: "Residual risk by clause type.", did: "Canary: first pass on one deal, lawyers confirm material 'no's.", found: "A memo with a rollback trigger on false 'no's.", mistake: "Dropping manual review everywhere at once." },
    ],
    learn: ["why-pass-rates-lie", "who-checks-what", "judge-calibration", "regressions", "hitl"],
  };
}
