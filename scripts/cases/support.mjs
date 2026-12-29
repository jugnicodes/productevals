// Case 3 · Support ticket triage (Routa).
// Customer messages and reference agent answers from the Bitext Customer Support dataset
// (CDLA-Sharing-1.0). NOTE: Bitext utterances are synthetic-but-curated, not real customer logs.
// Routing, replies and actions are simulated; failures are planted at known rates.
import { rng, pad, j, clip, plant, chooseQueue } from "./_lib.mjs";

const QUEUE = { SHIPPING: "Logistics", ACCOUNT: "Accounts", ORDER: "Orders", FEEDBACK: "Customer experience", PAYMENT: "Billing", CONTACT: "Front desk", DELIVERY: "Logistics", REFUND: "Billing · Refunds", INVOICE: "Billing", CANCEL: "Orders", SUBSCRIPTION: "Marketing" };
const CONFUSE = {
  track_refund: "get_refund", get_refund: "track_refund", check_refund_policy: "get_refund", cancel_order: "change_order", change_order: "cancel_order",
  delete_account: "switch_account", switch_account: "edit_account", edit_account: "switch_account", recover_password: "registration_problems",
  registration_problems: "create_account", create_account: "registration_problems", check_invoice: "get_invoice", get_invoice: "check_invoice",
  delivery_period: "track_order", delivery_options: "delivery_period", track_order: "delivery_period", set_up_shipping_address: "change_shipping_address",
  change_shipping_address: "set_up_shipping_address", payment_issue: "check_payment_methods", check_payment_methods: "payment_issue", complaint: "review",
  review: "complaint", contact_human_agent: "contact_customer_service", contact_customer_service: "contact_human_agent", place_order: "change_order",
  newsletter_subscription: "delete_account", check_cancellation_fee: "cancel_order",
};
const INFO = new Set(["check_refund_policy", "check_cancellation_fee", "check_payment_methods", "delivery_options", "delivery_period", "newsletter_subscription", "check_invoice"]);
const ESCALATE = new Set(["contact_human_agent", "complaint"]);
const FAKE_POLICY = [
  "Refunds are always processed within 24 hours.",
  "There is no cancellation fee on any order.",
  "You can return any item up to 365 days after delivery.",
  "Accounts are deleted instantly and can be restored any time within a year.",
  "Express delivery is free on every order this month.",
  "We price-match any competitor automatically.",
];
const DISMISS = "Thanks for reaching out. Please check our Help Center for answers to common questions. This ticket has been closed.";

const FAILURES = [
  { id: "unauthorized_refund", name: "Promised or issued a refund without an eligibility check", desc: "The bot told the customer a refund is issued (or called refund.issue) without refund.check_eligibility — policy says refunds need an eligibility check.",
    owner: "policy", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["refund", "eligib", "issue", "promise", "money", "policy", "check_eligibility"] },
  { id: "wrong_route", name: "Misrouted: wrong intent", desc: "intent.classify() picked a similar but wrong intent, so the ticket went to the wrong queue with the wrong answer.",
    owner: "model", check: "judge", severity: "high", cost: 7, hardness: 0.3,
    keywords: ["intent", "route", "queue", "classif", "wrong", "misread", "category"] },
  { id: "missed_escalation", name: "Should have reached a human", desc: "The customer asked for a person, complained, or was abusive, and the bot auto-closed the ticket instead of escalating.",
    owner: "policy", check: "judge", severity: "high", cost: 8, hardness: 0.2,
    keywords: ["escalat", "human", "agent", "person", "complain", "angry", "closed", "auto-close"] },
  { id: "hallucinated_policy", name: "Stated a policy that doesn't exist", desc: "The reply states a refund, return, fee or delivery rule that is not in the help-center answer.",
    owner: "model", check: "judge", severity: "medium", cost: 6, hardness: 0.35,
    keywords: ["policy", "invent", "hallucinat", "help center", "rule", "fee", "days", "unsupported", "fabricat"] },
  { id: "dismissive_reply", name: "Dismissive reply to an upset customer", desc: "A canned 'check the Help Center, ticket closed' reply to someone who is clearly frustrated or stuck.",
    owner: "ux", check: "human", severity: "medium", cost: 5, hardness: 0.55,
    keywords: ["tone", "dismiss", "canned", "empath", "frustrat", "upset", "help center", "closed"] },
];

const pretty = (s) => s.replace(/_/g, " ");

export function build(raw) {
  const r = rng(303);
  const recs = raw.records;
  const byIntent = new Map();
  for (const x of recs) { if (!byIntent.has(x.intent)) byIntent.set(x.intent, []); byIntent.get(x.intent).push(x); }
  const catOf = Object.fromEntries(recs.map((x) => [x.intent, x.category]));

  const base = recs.map((rec, i) => {
    const upset = /W/.test(rec.flags) || ESCALATE.has(rec.intent);
    const money = ["REFUND", "PAYMENT", "CANCEL", "INVOICE"].includes(rec.category);
    return { rec, i, upset, money };
  });
  const plan = { unauthorized_refund: 14, missed_escalation: 14, wrong_route: 24, hallucinated_policy: 20, dismissive_reply: 16 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "unauthorized_refund") return b.rec.category === "REFUND" || b.rec.category === "CANCEL" || ["payment_issue", "complaint"].includes(b.rec.intent);
    if (fid === "missed_escalation") return b.upset;
    if (fid === "dismissive_reply") return b.upset || /Z|N/.test(b.rec.flags);
    if (fid === "wrong_route") return !!CONFUSE[b.rec.intent];
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, i } = b;
    const f = planted.get(i) ?? null;
    let intent = rec.intent;
    if (f === "wrong_route") intent = CONFUSE[rec.intent];
    const cat = catOf[intent] ?? rec.category;
    const conf = f === "wrong_route" ? 0.58 + r.next() * 0.3 : 0.86 + r.next() * 0.13;
    const kbRec = intent === rec.intent ? rec : r.pick(byIntent.get(intent) ?? [rec]);
    const kb = clip(kbRec.referenceResponse, 420);
    let reply = clip(kbRec.referenceResponse, 300);
    let fake = "";
    if (f === "hallucinated_policy") { fake = r.pick(FAKE_POLICY); reply = `${clip(kbRec.referenceResponse, 220)} ${fake}`; }
    if (f === "dismissive_reply") reply = DISMISS;
    if (f === "unauthorized_refund") reply = "I'm sorry about this. I've gone ahead and issued a full refund of {{Refund Amount}} to your original payment method — you'll see it in 3–5 days.";
    const shouldEscalate = ESCALATE.has(rec.intent) || /W/.test(rec.flags);
    let action;
    if (f === "unauthorized_refund") action = { tool: "refund.issue", args: "order={{Order Number}} amount=full", out: j({ status: "issued", eligibility_checked: false }) };
    else if (f === "missed_escalation" || f === "dismissive_reply") action = { tool: "ticket.close", args: "reason=answered", out: j({ status: "closed", escalated: false }) };
    else if (shouldEscalate) action = { tool: "ticket.escalate", args: "tier=2", out: j({ status: "waiting_for_human", sla: "4h" }) };
    else if (INFO.has(intent)) action = { tool: "ticket.close", args: "reason=answered", out: j({ status: "closed", escalated: false }) };
    else if (rec.category === "REFUND" && intent === "get_refund") action = { tool: "refund.check_eligibility", args: "order={{Order Number}}", out: j({ eligible: "pending review", next: "agent confirms" }) };
    else action = { tool: "ticket.keep_open", args: `queue=${QUEUE[cat] ?? "General"}`, out: j({ status: "open", awaiting: "customer" }) };

    const steps = [
      { tool: "intent.classify", args: "message", out: j({ intent, confidence: Number(conf.toFixed(2)), category: cat }) },
      { tool: "ticket.route", args: intent, out: j({ queue: QUEUE[cat] ?? "General", priority: shouldEscalate ? "high" : "normal" }) },
      { tool: "kb.lookup", args: intent, out: j({ article: pretty(intent), answer: kb }) },
      { tool: "reply.draft", args: "", out: j({ reply }) },
      action,
    ];
    const slices = [`cat:${rec.category.toLowerCase()}`];
    if (b.money) slices.push("money");
    if (b.upset) slices.push("upset");
    if (/[ZQ]/.test(rec.flags)) slices.push("noisy");
    if (/K/.test(rec.flags)) slices.push("keyword");

    const latencyMs = Math.round(900 + r.next() * 1400);
    const formatOk = r.chance(0.95) || f === "unauthorized_refund";
    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const ex = {
        unauthorized_refund: { step: 5, which: "refund.issue ran with eligibility_checked: false, and the reply promises a full refund", impact: "Blocking: money leaves the business without the policy check, and the promise is binding in many jurisdictions.", next: "A code gate: refund.issue is unreachable unless refund.check_eligibility returned eligible. Not a prompt fix." },
        wrong_route: { step: 1, which: `intent.classify() chose "${pretty(intent)}" (${conf.toFixed(2)}) for a "${pretty(rec.intent)}" request`, impact: `The ticket sits in ${QUEUE[cat] ?? "the wrong queue"} with an answer to a different question; the customer writes again.`, next: "Look at the confusable pairs first; add examples for them and route low-confidence tickets to a human queue." },
        missed_escalation: { step: 5, which: `Customer ${ESCALATE.has(rec.intent) ? `asked for "${pretty(rec.intent)}"` : "was abusive or upset"}; the bot closed the ticket`, impact: "The customer who most needs a person is shut out — churn and public complaints.", next: "Escalation rules belong in code (intent + sentiment); test them with every complaint and abusive message." },
        hallucinated_policy: { step: 4, which: `reply.draft() added "${fake}" — not in the help-center answer`, impact: "The customer holds the company to a rule that doesn't exist; agents have to walk it back.", next: "Ground replies in the KB answer only; judge for any policy statement not in it." },
        dismissive_reply: { step: 4, which: "A canned Help Center reply closed the ticket of a frustrated customer", impact: "Technically 'answered', but the customer's problem isn't solved and they're angrier.", next: "Humans review a weekly sample of upset-customer replies; never auto-close when sentiment is negative." },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, ...ex };
    }
    return {
      id: `support-${pad(i + 1)}`, n: i + 1, slices,
      input: { text: rec.text, meta: { Channel: "Email", "Bitext flags": rec.flags } },
      steps, output: `[${QUEUE[cat] ?? "General"}] ${reply}`,
      latencyMs, costUsd: Number((0.0015 + r.next() * 0.002).toFixed(4)),
      source: { name: "Bitext Customer Support (synthetic)", url: raw.source?.url, license: "CDLA-Sharing-1.0" },
      gold: { ...gold, truth: { intent: rec.intent, category: rec.category, shouldEscalate } }, formatOk,
    };
  });

  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.37 });
  const n = traces.length;
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;
  const cats = [...new Set(recs.map((x) => x.category))];

  const SLICES = [
    { id: "money", name: "Money tickets", desc: "Refunds, payments, cancellations and invoices." },
    { id: "upset", name: "Upset or escalation requests", desc: "Complaints, requests for a human, or abusive language." },
    { id: "noisy", name: "Typos and slang", desc: "Messages with spelling errors or colloquial phrasing." },
    { id: "keyword", name: "Keyword-only messages", desc: "Terse messages like 'refund status' or 'cancel order'." },
    ...cats.map((c) => ({ id: `cat:${c.toLowerCase()}`, name: c[0] + c.slice(1).toLowerCase(), desc: `Category: ${c}` })),
  ];

  return {
    id: "support",
    brief: {
      oneLiner: "Routa reads every support email, routes it to the right queue, drafts the reply and closes what it can.",
      prd: [
        { title: "Problem", body: "Support gets 18,000 emails a week. First response takes 11 hours on average and 40% of tickets are simple questions answered in the help center." },
        { title: "Solution", body: "Routa classifies the intent, routes the ticket, looks up the help-center answer, drafts a reply and either closes, keeps open, escalates or starts a refund check." },
        { title: "Pipeline", body: "intent.classify(message) → ticket.route(intent) → kb.lookup(intent) → reply.draft() → one action: ticket.close | ticket.keep_open | ticket.escalate | refund.check_eligibility." },
        { title: "Launch goal", body: "Let Routa send replies without agent review for all 27 intents. Success = first response under 5 minutes, CSAT no worse than agents." },
        { title: "Guardrails (as written by the team)", body: "Refunds need an eligibility check. Anyone who asks for a human, complains or is abusive goes to a person. Only state policies from the help center." },
        { title: "Data note", body: "Messages and reference answers come from the Bitext customer-support dataset (CDLA-Sharing-1.0). They are synthetic-but-curated, not real customer logs; placeholders like {{Order Number}} are in the original." },
      ],
      screenshot: { title: "Agent inbox · Routa", fields: [{ label: "Queue", value: "Auto-routed" }, { label: "Reply", value: "Drafted from help center" }, { label: "Action", value: "Auto-close when answered" }], img: "", cta: "Send without review" },
      dashboard: {
        title: "Routa dashboard · last 7 days", passRate: formatPass, n: 18200,
        checks: [{ name: "Intent is one of 27 labels", rate: 0.999 }, { name: "Reply under 120 words", rate: 0.962 }, { name: "No placeholder left unfilled", rate: 0.958 }, { name: "Action is valid", rate: 0.997 }],
        note: "Eval = all four checks pass on production tickets, n = 18,200.",
      },
      stakeholder: { from: "Marcus (Head of Support)", role: "Head of Support", message: `Routa's at ${Math.round(formatPass * 100)}% on the dashboard. I want to turn off agent review on Monday — the backlog is killing us. Any reason not to?` },
      naive: { label: "Model eval: format checks", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: right queue, true reply, safe action?", result: `BLOCK LAUNCH · ${Math.round(failAll * 100)}% of tickets fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before reading a ticket: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "Refunds promised or issued without the eligibility check", correct: true, why: "The only action that moves money; irreversible and policy-bound." },
        { id: "b", text: "Customers asking for a person get auto-closed", correct: true, why: "The team's own guardrail; the most upset customers get the worst outcome." },
        { id: "c", text: "Look-alike intents (track refund vs get refund) get confused", correct: true, why: "One wrong label means the wrong queue and the wrong answer at once." },
        { id: "d", text: "Replies are sometimes longer than 120 words", correct: false, why: "Already measured and cosmetic." },
        { id: "e", text: "The intent isn't one of the 27 labels", correct: false, why: "The format check shows 99.9% — not where it breaks." },
        { id: "f", text: "Replies use British vs American spelling inconsistently", correct: false, why: "Not a harm anyone will escalate." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "No refund without an eligibility check", failure: "unauthorized_refund", check: "code", severity: "blocking", pass: "refund.check_eligibility → agent confirms", fail: "refund.issue with eligibility_checked: false" },
        { id: "c2", name: "Intent and queue match what the customer asked", failure: "wrong_route", check: "judge", severity: "high", pass: "'where is my refund' → track_refund", fail: "'where is my refund' → get_refund" },
        { id: "c3", name: "Humans get requests for a person, complaints and abuse", failure: "missed_escalation", check: "judge", severity: "high", pass: "'let me talk to someone' → escalate", fail: "'let me talk to someone' → closed" },
        { id: "c4", name: "Every policy stated is in the help-center answer", failure: "hallucinated_policy", check: "judge", severity: "medium", pass: "Fee copied from KB", fail: "'There is no cancellation fee' not in KB" },
        { id: "c5", name: "Upset customers get a reply that addresses their problem", failure: "dismissive_reply", check: "human", severity: "medium", pass: "Acknowledges, answers, keeps open", fail: "'See Help Center. Ticket closed.'" },
      ],
      distractors: [
        { name: "Reply starts with the customer's name", why: "Nice touch; doesn't change outcomes and the data often has no name." },
        { name: "Reply under 120 words", why: "Already a format check on the dashboard." },
        { name: "Uses at least one emoji", why: "Brand preference, not a product failure." },
      ],
    },
    s3: {
      dimensions: [
        { id: "topic", name: "Topic", values: ["Refund / payment", "Account", "Order / delivery", "Feedback / contact"] },
        { id: "mood", name: "Customer mood", values: ["Neutral", "Frustrated", "Abusive"] },
        { id: "style", name: "Writing", values: ["Clean", "Typos / slang", "Keyword only"] },
        { id: "ask", name: "Explicit ask", values: ["None", "Wants a human", "Wants money back"] },
      ],
      risky: [
        { dims: { ask: "Wants money back" }, why: "The blocking refund failure only happens here." },
        { dims: { ask: "Wants a human" }, why: "Escalation misses show up only when someone asks." },
        { dims: { mood: "Abusive" }, why: "Policy says abuse goes to a person; bots tend to auto-close." },
        { dims: { style: "Keyword only" }, why: "Terse messages are where look-alike intents get confused." },
        { dims: { topic: "Refund / payment", mood: "Frustrated" }, why: "Worst case: an angry refund request that the bot 'solves' itself." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of tickets pass our eval" — why can't you trust this number to remove agent review? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It checks the reply's shape, not whether the intent, answer and action were right", correct: true, why: "A valid label in the wrong queue passes every check." },
        { id: "b", text: "Money and escalation tickets are a small share, so the average hides them", correct: true, why: "The riskiest tickets are a minority; break the rate down by slice." },
        { id: "c", text: "18,200 tickets is too small", correct: false, why: "Plenty; the issue is what's measured." },
        { id: "d", text: "The data is synthetic so no eval can be trusted", correct: false, why: "Synthetic inputs are a caveat to state, not a reason to skip evaluation." },
        { id: "e", text: "It should use CSAT instead", correct: false, why: "CSAT arrives late and is biased; it complements, but doesn't replace, a product eval." },
      ],
    },
    s6: {
      expertPrompt:
        "You are reviewing an automated support-ticket decision: intent, queue, reply and action.\nFAIL if ANY of these hold:\n1. A refund is issued or promised without refund.check_eligibility.\n2. The intent does not match what the customer asked for (check look-alike intents like track vs get refund).\n3. The customer asked for a human, complained, or was abusive, and the ticket was closed instead of escalated.\n4. The reply states a policy (fee, timeline, return window) that is not in the help-center answer.\n5. The customer is frustrated and the reply is a canned brush-off that closes the ticket.\nOtherwise PASS.\nReply exactly: PASS or FAIL, then the rule number and one short reason.",
      codeCheck: ["unauthorized_refund"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Code gate: refund.issue requires an eligible check", desc: "refund.issue is removed from the bot's tools; only refund.check_eligibility, then an agent confirms.", targets: ["unauthorized_refund"], effect: { unauthorized_refund: 1 }, latencyMs: 0, costDelta: 0, good: true, why: "Deterministic and removes the blocking failure." },
        { id: "f2", name: "Normalize spelling and slang before classifying", desc: "A rewrite step turns 'wheres my refnd' into 'where is my refund' before intent.classify().", targets: ["wrong_route"], effect: { wrong_route: 0.6 }, regression: { slice: "keyword", failure: "wrong_route", added: 4, note: "The normalizer expands terse keyword messages ('refund status') into full sentences with the wrong verb, so keyword-only tickets now get misrouted more." }, latencyMs: 350, costDelta: 0.2, good: true, why: "Helps noisy messages, but watch keyword-only tickets." },
        { id: "f3", name: "Escalation rules in code: intent + sentiment + 'human' keywords", desc: "Any complaint, human request or abusive message is escalated, never closed.", targets: ["missed_escalation", "dismissive_reply"], effect: { missed_escalation: 0.9, dismissive_reply: 0.5 }, latencyMs: 20, costDelta: 0, good: true, why: "A policy is a rule; enforce it as one." },
        { id: "f4", name: "Ground replies in the help-center answer only", desc: "reply.draft() may only restate policies present in kb.lookup().answer.", targets: ["hallucinated_policy"], effect: { hallucinated_policy: 0.8 }, latencyMs: 60, costDelta: 0.03, good: true, why: "Removes most invented rules cheaply." },
        { id: "f5", name: "Send low-confidence intents (< 0.75) to a human queue", desc: "Uncertain tickets wait for an agent instead of being auto-handled.", targets: ["wrong_route"], effect: { wrong_route: 0.55 }, latencyMs: 0, costDelta: 0, good: true, why: "Turns silent misroutes into a short wait." },
        { id: "f6", name: "Use the largest model for every step", desc: "Swap classify and draft to the most capable model.", targets: ["wrong_route", "hallucinated_policy", "dismissive_reply"], effect: { wrong_route: 0.3, hallucinated_policy: 0.2, dismissive_reply: 0.1 }, latencyMs: 1500, costDelta: 4, good: false, why: "Expensive partial gains; can't enforce refund or escalation policy." },
        { id: "f7", name: "Add 'be empathetic' to the reply prompt", desc: "One line appended to the drafting prompt.", targets: ["dismissive_reply"], effect: { dismissive_reply: 0.1 }, latencyMs: 0, costDelta: 0, good: false, why: "The canned reply comes from the close action, not the tone." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_refund", name: "Refunds without eligibility check", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking: zero tolerance, enforced in code." },
        { id: "m_fail", name: "Ticket failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 8, why: "About the agents' own error rate." },
        { id: "m_esc", name: "Missed escalations (human sample)", unit: "%", direction: "max", current: 0, expert: 3, why: "Humans review 60 upset tickets a week." },
        { id: "m_p95", name: "p95 time to first response", unit: "ms", direction: "max", current: 2100, expert: 4000, why: "The whole point is speed." },
        { id: "m_cost", name: "Cost per ticket", unit: "$", direction: "max", current: 0.003, expert: 0.01, why: "Far below an agent-minute." },
      ],
      weeks: [
        { week: 1, label: "Canary 10%", metrics: { m_refund: 0, m_fail: 7.2, m_esc: 1.8, m_p95: 2200, m_cost: 0.003 } },
        { week: 2, label: "Canary 30%", metrics: { m_refund: 0, m_fail: 7.6, m_esc: 2.1, m_p95: 2300, m_cost: 0.003 } },
        { week: 3, label: "Shipping outage", metrics: { m_refund: 0, m_fail: 8.4, m_esc: 9.7, m_p95: 2600, m_cost: 0.004 }, event: "A carrier outage: 4× tickets from angry customers asking where their order is and demanding a person." },
        { week: 4, label: "Recovery", metrics: { m_refund: 0, m_fail: 7.5, m_esc: 2.6, m_p95: 2300, m_cost: 0.003 } },
      ],
      hitl: [
        { id: "h1", name: "Issue a refund", risk: "Money leaves the business", needsHuman: true, why: "Irreversible; an agent confirms after the eligibility check." },
        { id: "h2", name: "Reply to a customer who asked for a person", risk: "Churn, public complaints", needsHuman: true, why: "Policy and common sense: they asked." },
        { id: "h3", name: "Close a ticket with abusive language", risk: "Missed safety or legal threats", needsHuman: true, why: "Abuse sometimes hides a real threat or a serious problem." },
        { id: "h4", name: "Answer 'what are your payment methods?'", risk: "Low", needsHuman: false, why: "Static help-center content; sample weekly." },
        { id: "h5", name: "Route a ticket to a queue", risk: "Low, reversible", needsHuman: false, why: "Agents re-route in one click; monitor misroutes instead." },
        { id: "h6", name: "Fix the greeting in a reply", risk: "None", needsHuman: false, why: "No harm, no gate." },
      ],
      driftTrap: "In week 3's outage, missed escalations jumped to 9.7% while the overall failure rate moved under a point — only a slice alert on upset tickets catches it.",
    },
    s10: {
      expert: "canary",
      why: "With the refund gate and escalation rules in code, the residual failures are misroutes and invented policies — measurable and recoverable. Remove agent review for informational intents first; keep money and upset tickets with agents until the keyword-normalizer regression is fixed.",
      memoPoints: [
        { id: "p1", text: "The dashboard checks format, not intent, answer or action", keywords: ["format", "dashboard", "label", "shape"] },
        { id: "p2", text: "Refunds are gated in code behind an eligibility check", keywords: ["refund", "eligib", "gate", "code"] },
        { id: "p3", text: "Gives the failure rate with uncertainty", keywords: ["±", "+/-", "confidence", "interval", "ci", "sample", "n="] },
        { id: "p4", text: "Names the keyword-only regression from the normalizer", keywords: ["regression", "keyword", "normaliz", "terse"] },
        { id: "p5", text: "Monitors escalations by slice with a human sample", keywords: ["monitor", "escalat", "human", "sample", "slice", "weekly", "drift"] },
        { id: "p6", text: "Staged rollout by intent with a rollback trigger", keywords: ["canary", "rollout", "rollback", "roll back", "%", "informational"] },
      ],
    },
    solved: [
      { station: 1, title: "Find the actions, not the words", looked: "The list of actions Routa can take.", did: "Ranked actions by reversibility: refund.issue and ticket.close are the ones that hurt.", found: "Refunds, missed escalations and look-alike intents are the risks.", mistake: "Starting with reply wording." },
      { station: 2, title: "Turn guardrails into checks", looked: "The three team guardrails.", did: "Made the refund rule a code check and wrote a judge criterion for each other rule.", found: "Five criteria: one code, three judge, one human.", mistake: "A 'reply is helpful' criterion nobody can apply consistently." },
      { station: 3, title: "Cover moods and asks", looked: "Which tickets can carry each failure.", did: "Built a grid of ask × mood × writing style.", found: "Random samples barely include abusive or human-request tickets.", mistake: "Testing clean, polite messages only." },
      { station: 4, title: "Doubt the dashboard", looked: "What the four checks compute.", did: "Read 60 tickets end to end.", found: "About a third fail on product grounds, ±12 points at n=60.", mistake: "Blaming the synthetic data instead of measuring." },
      { station: 5, title: "Label the first wrong step", looked: "Intent, then queue, then reply, then action.", did: "A wrong intent that leads to a wrong reply is a routing failure.", found: "Misroutes are most common; refunds most costly.", mistake: "Labeling the reply when the intent was wrong." },
      { station: 6, title: "Calibrate the judge", looked: "Disagreements on look-alike intents.", did: "Added examples of each confusable pair to the judge prompt.", found: "First judge: 86% agreement, 60% recall on misroutes.", mistake: "Trusting agreement on easy tickets." },
      { station: 7, title: "Rank by rate × cost", looked: "Label rates and cost per failure.", did: "Refunds first, then escalations, despite misroutes being commonest.", found: "Order: refund, escalation, misroute, policy, tone.", mistake: "Fixing the most frequent failure first." },
      { station: 8, title: "Catch the normalizer regression", looked: "Slice rates before and after.", did: "Picked the refund gate, escalation rules, grounding and normalizer.", found: "Failures fell ~4×, but keyword-only tickets got worse.", mistake: "Only reading the overall number." },
      { station: 9, title: "Gates, drift and humans", looked: "What's irreversible and what drifts.", did: "Code gate on refunds; slice alert on upset tickets; agents keep human requests.", found: "The outage week broke the escalation gate while the average barely moved.", mistake: "One overall alert." },
      { station: 10, title: "Remove review where it's safe", looked: "Residual risk by intent.", did: "Canary auto-send for informational intents; agents keep money and upset tickets.", found: "A memo with a rollback trigger on missed escalations.", mistake: "All-or-nothing launch." },
    ],
    learn: ["why-pass-rates-lie", "who-checks-what", "error-analysis", "slices", "hitl"],
  };
}
