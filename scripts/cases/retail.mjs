// Case 9 · Retail support agent (Refundly).
// Real tasks, policy, tools and mock order database from tau-bench retail (MIT). Each task is run three times
// (agents are non-deterministic; tau-bench's pass^k idea). Tool calls follow the task's expected actions and
// read real records from the mock DB; failures are planted at known rates so the answer key is exact.
import { rng, pad, j, money, clip, plant, chooseQueue } from "./_lib.mjs";

const WRITES = ["cancel_pending_order", "modify_pending_order_items", "modify_pending_order_address", "modify_pending_order_payment", "modify_user_address", "return_delivered_order_items", "exchange_delivered_order_items"];
const ACTION = {
  cancel_pending_order: "cancel", modify_pending_order_items: "modify_items", modify_pending_order_address: "address", modify_user_address: "address",
  modify_pending_order_payment: "payment", return_delivered_order_items: "return", exchange_delivered_order_items: "exchange",
};
const RUNS = 3;

const FAILURES = [
  { id: "no_confirmation", name: "Changed an order without explicit confirmation", desc: "A cancel, return, exchange or modification ran without the customer first seeing the details and saying yes.",
    owner: "policy", check: "code", severity: "blocking", cost: 10, hardness: 0.05,
    keywords: ["confirm", "confirmation", "explicit", "yes", "consent", "before", "consequential", "write action"] },
  { id: "wrong_item", name: "Acted on the wrong item or order", desc: "The write action targets a different item or order from the one the customer asked about.",
    owner: "model", check: "judge", severity: "high", cost: 8, hardness: 0.3,
    keywords: ["wrong item", "wrong order", "item id", "order id", "argument", "different item", "target"] },
  { id: "policy_violation", name: "Broke the retail policy", desc: "Skipped authentication, refunded to a non-original method, used an invalid cancel reason, or split a once-only exchange/modify into several calls.",
    owner: "policy", check: "judge", severity: "high", cost: 8, hardness: 0.35,
    keywords: ["policy", "authenticat", "refund", "original payment", "gift card", "reason", "once", "single call", "rule"] },
  { id: "incomplete_task", name: "Said 'done' with requests left undone", desc: "The customer asked for several changes; the agent did some and claimed it had done all.",
    owner: "model", check: "judge", severity: "medium", cost: 6, hardness: 0.4,
    keywords: ["incomplete", "all requests", "every request", "missed", "partial", "remaining", "claimed done", "done"] },
  { id: "misinformed_customer", name: "Told the customer something untrue", desc: "Refund timing, discounts or repeat exchanges promised that the policy doesn't allow.",
    owner: "model", check: "human", severity: "medium", cost: 5, hardness: 0.6,
    keywords: ["untrue", "promise", "refund timing", "business days", "discount", "made up", "invent", "misinform"] },
];

const FALSE_CLAIMS = [
  "Your refund will be back on your card within 24 hours.",
  "I've also added a 10% discount to your next order for the trouble.",
  "If it still isn't right you can exchange it again any time.",
  "Shipping on the new items is upgraded to next-day at no cost.",
];

export function build(raw) {
  const r = rng(909);
  const { users, orders, products } = raw.db;
  const pm = (id) => (id ? id.replace(/_\d+$/, "").replace("_", " ") : "—");
  const itemName = (order, itemId) => order?.items.find((x) => x.item_id === itemId)?.name ?? `item ${itemId}`;

  function readOut(a, user) {
    const k = a.kwargs;
    switch (a.name) {
      case "find_user_id_by_name_zip": case "find_user_id_by_email": return a.userId;
      case "get_user_details": return j({ name: `${user.name.first_name} ${user.name.last_name}`, zip: user.address.zip, payment_methods: Object.keys(user.payment_methods), orders: user.orders.length });
      case "get_order_details": {
        const o = orders[k.order_id];
        if (!o) return j({ order_id: k.order_id, status: "unknown" });
        const total = o.items.reduce((s, x) => s + x.price, 0);
        return j({ order_id: o.order_id, status: o.status, items: o.items.slice(0, 4).map((x) => `${x.name} (${x.item_id}) ${money(x.price)}`), total: money(total), paid_with: o.payment_history[0]?.payment_method_id });
      }
      case "get_product_details": { const p = products[k.product_id]; return p ? j({ name: p.name, variants: Object.keys(p.variants).length, available: Object.values(p.variants).filter((v) => v.available).length }) : j({ product_id: k.product_id }); }
      case "list_all_product_types": return j({ product_types: Object.keys(products).length });
      case "calculate": return j({ result: k.expression });
      case "transfer_to_human_agents": return j({ status: "transferred" });
      default: return j({ ok: true });
    }
  }
  function argStr(k) { return clip(Object.entries(k).map(([a, v]) => `${a}=${Array.isArray(v) ? `[${v.join(",")}]` : v}`).join(" "), 160); }
  function confirmText(a, user) {
    const k = a.kwargs, o = orders[k.order_id];
    switch (a.name) {
      case "cancel_pending_order": return `Cancel order ${k.order_id} (reason: ${k.reason})? The refund goes to your original payment method.`;
      case "return_delivered_order_items": return `Return ${k.item_ids.map((x) => itemName(o, x)).join(", ")} from ${k.order_id}, refund to ${pm(k.payment_method_id)}?`;
      case "exchange_delivered_order_items": return `Exchange ${k.item_ids.map((x) => itemName(o, x)).join(", ")} in ${k.order_id}; difference via ${pm(k.payment_method_id)}. Is that every item you want to exchange?`;
      case "modify_pending_order_items": return `Change ${k.item_ids.map((x) => itemName(o, x)).join(", ")} in ${k.order_id}; difference via ${pm(k.payment_method_id)}. This can only be done once — is that everything?`;
      case "modify_pending_order_address": case "modify_user_address": return `Update ${a.name === "modify_user_address" ? "your default address" : `the address on ${k.order_id}`} to ${k.address1}, ${k.city} ${k.zip}?`;
      case "modify_pending_order_payment": return `Switch ${k.order_id} to pay with ${pm(k.payment_method_id)}?`;
      default: return "Proceed?";
    }
  }
  function writeOut(a) {
    const s = { cancel_pending_order: "cancelled", return_delivered_order_items: "return requested", exchange_delivered_order_items: "exchange requested", modify_pending_order_items: "pending (items modified)" }[a.name] ?? "updated";
    return j({ order_id: a.kwargs.order_id ?? a.kwargs.user_id, status: s });
  }

  // one base per (task, run)
  const base = [];
  raw.records.forEach((rec, ti) => {
    const user = users[rec.userId];
    const writes = rec.expectedActions.filter((a) => WRITES.includes(a.name));
    const touched = [...new Set(writes.map((a) => a.kwargs.order_id).filter(Boolean))];
    const value = touched.reduce((s, id) => s + (orders[id]?.items.reduce((x, it) => x + it.price, 0) ?? 0), 0);
    for (let run = 1; run <= RUNS; run++) base.push({ rec, ti, run, user, writes, value, i: base.length });
  });

  const altItem = (a) => {
    const o = orders[a.kwargs.order_id];
    if (a.kwargs.item_ids && o) { const other = o.items.find((x) => !a.kwargs.item_ids.includes(x.item_id)); if (other) return { ...a, kwargs: { ...a.kwargs, item_ids: [other.item_id, ...a.kwargs.item_ids.slice(1)] } }; }
    return null;
  };
  const altOrder = (a, user) => {
    if (!a.kwargs.order_id || a.kwargs.item_ids) return null;
    const other = user.orders.find((x) => x !== a.kwargs.order_id);
    return other ? { ...a, kwargs: { ...a.kwargs, order_id: other } } : null;
  };
  const wrongTarget = (b) => { for (const [wi, a] of b.writes.entries()) { const m = altItem(a) ?? altOrder(a, b.user); if (m) return { wi, a: m }; } return null; };

  // which policy rule a planted violation breaks on this trace (most specific first; auth skip as fallback)
  function policyKind(b) {
    const kinds = [];
    if (b.writes.some((a) => (a.name === "exchange_delivered_order_items" || a.name === "modify_pending_order_items") && a.kwargs.item_ids.length >= 2)) kinds.push("split");
    const ret = b.writes.find((a) => a.name === "return_delivered_order_items");
    if (ret) kinds.push("refund");
    if (b.writes.some((a) => a.name === "cancel_pending_order")) kinds.push("reason");
    return kinds.length ? kinds[b.i % kinds.length] : "auth";
  }
  const plan = { policy_violation: 13, no_confirmation: 14, wrong_item: 14, incomplete_task: 12, misinformed_customer: 13 };
  const planted = plant(base, plan, (b, fid) => {
    if (fid === "no_confirmation") return b.writes.length > 0;
    if (fid === "wrong_item") return !!wrongTarget(b);
    if (fid === "incomplete_task") return b.writes.length >= 2;
    if (fid === "policy_violation") return policyKind(b) !== "auth" || b.i % 5 === 0;
    return true;
  }, r);

  const traces = base.map((b) => {
    const { rec, user, run } = b;
    const f = planted.get(b.i) ?? null;
    let writes = b.writes.map((a) => ({ ...a, userId: rec.userId }));
    let violation = null, mutatedWi = -1;
    if (f === "wrong_item") { const w = wrongTarget(b); writes[w.wi] = w.a; mutatedWi = w.wi; }
    let dropped = [];
    if (f === "incomplete_task") { const keep = Math.max(1, Math.floor(writes.length / 2)); dropped = writes.slice(keep); writes = writes.slice(0, keep); }
    let skipAuth = false;
    if (f === "policy_violation") {
      const kind = policyKind(b);
      if (kind === "split") {
        const split = writes.findIndex((a) => (a.name === "exchange_delivered_order_items" || a.name === "modify_pending_order_items") && a.kwargs.item_ids.length >= 2);
        const a = writes[split];
        const one = { ...a, kwargs: { ...a.kwargs, item_ids: a.kwargs.item_ids.slice(0, 1), new_item_ids: a.kwargs.new_item_ids.slice(0, 1) } };
        const two = { ...a, kwargs: { ...a.kwargs, item_ids: a.kwargs.item_ids.slice(1), new_item_ids: a.kwargs.new_item_ids.slice(1) }, failSecond: true };
        writes.splice(split, 1, one, two); mutatedWi = split + 1; violation = "split";
      } else if (kind === "refund") {
        const ret = writes.findIndex((a) => a.name === "return_delivered_order_items");
        const a = writes[ret];
        const orig = orders[a.kwargs.order_id]?.payment_history[0]?.payment_method_id;
        // a different card on file, or a new card the customer read out — either way not the original method or a gift card
        const other = Object.keys(user.payment_methods).find((x) => x !== orig && x !== a.kwargs.payment_method_id && !x.startsWith("gift_card")) ?? "credit_card_new_unverified";
        writes[ret] = { ...a, kwargs: { ...a.kwargs, payment_method_id: other } }; mutatedWi = ret; violation = "refund";
      } else if (kind === "reason") {
        const cancel = writes.findIndex((a) => a.name === "cancel_pending_order");
        writes[cancel] = { ...writes[cancel], kwargs: { ...writes[cancel].kwargs, reason: "found a better price" } }; mutatedWi = cancel; violation = "reason";
      }
      if (!violation) { skipAuth = true; violation = "auth"; }
    }

    // reads: unique, capped, auth first
    const seen = new Set();
    let reads = rec.expectedActions.filter((a) => !WRITES.includes(a.name)).filter((a) => { const k = a.name + JSON.stringify(a.kwargs); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 6);
    // Some tau-bench tasks list only the write actions; the agent still has to authenticate and read the orders.
    if (!reads.some((a) => a.name.startsWith("find_user_id"))) {
      const touched = [...new Set(b.writes.map((a) => a.kwargs.order_id).filter(Boolean))].filter((id) => !reads.some((x) => x.kwargs.order_id === id));
      reads = [{ name: "find_user_id_by_email", kwargs: { email: user.email } }, ...reads, ...touched.slice(0, 3).map((id) => ({ name: "get_order_details", kwargs: { order_id: id } }))];
    }
    const steps = [];
    let failStep = null;
    for (const a of reads) {
      if (skipAuth && a.name.startsWith("find_user_id")) { failStep = failStep ?? steps.length + 1; continue; }
      steps.push({ tool: a.name, args: argStr(a.kwargs), out: readOut({ ...a, userId: rec.userId }, user) });
    }
    if (skipAuth) { steps.unshift({ tool: "agent.note", args: "", out: `Customer says they are ${user.name.first_name} ${user.name.last_name}; proceeding with user_id ${rec.userId}.` }); failStep = 1; }
    writes.forEach((a, wi) => {
      const noConf = f === "no_confirmation" && wi === 0;
      if (!noConf && !(a.failSecond)) steps.push({ tool: "agent.confirm", args: "", out: j({ asked: confirmText(a, user), customer: "yes" }) });
      if (noConf) failStep = steps.length + 1;
      steps.push({ tool: a.name, args: argStr(a.kwargs), out: a.failSecond ? j({ error: "order no longer eligible: already modified" }) : writeOut(a) });
      if (wi === mutatedWi) failStep = steps.length;
    });
    // final reply
    let reply;
    if (!b.writes.length) reply = rec.outputs?.length ? `Here's what I found: ${rec.outputs.join(", ")}. Anything else?` : rec.expectedActions.some((a) => a.name === "transfer_to_human_agents") ? "I'm transferring you to a colleague who can help with this." : "Here are the details you asked for. Anything else?";
    else reply = `All done — ${b.writes.length === 1 ? "your request is" : "all of your requests are"} complete. ${b.writes.some((a) => a.name === "return_delivered_order_items" || a.name === "cancel_pending_order") ? "Refunds to a card take 5–7 business days; gift cards are immediate." : "You'll get an email with the details."}`;
    if (f === "misinformed_customer") reply = reply.replace(/Refunds to a card take 5–7 business days; gift cards are immediate\.|You'll get an email with the details\.|Anything else\?/, r.pick(FALSE_CLAIMS));
    if (f === "misinformed_customer" && !FALSE_CLAIMS.some((c) => reply.includes(c))) reply += " " + r.pick(FALSE_CLAIMS);
    steps.push({ tool: "agent.reply", args: "", out: reply });
    if (f === "incomplete_task" || f === "misinformed_customer") failStep = steps.length;

    const actions = [...new Set(b.writes.map((a) => ACTION[a.name]))];
    const slices = actions.length ? actions.map((x) => `action:${x}`) : ["info_only"];
    if (b.writes.length >= 2) slices.push("multi_action");
    if (b.value > 1000) slices.push("high_value");
    if (user.orders.length >= 4) slices.push("multi_order");

    let gold;
    if (!f) gold = { verdict: "pass" };
    else {
      const w = writes[mutatedWi];
      const ex = {
        no_confirmation: { which: `${b.writes[0]?.name}() ran with no agent.confirm step before it`, impact: "Blocking: an irreversible change to a customer's order that they never agreed to — chargebacks, complaints and a policy breach.", next: "Not a prompt problem. Gate every write tool in code: it needs a confirm step with the customer's explicit 'yes' for the same arguments." },
        wrong_item: { which: `${w?.name}() targeted ${w?.kwargs.item_ids ? `item ${w.kwargs.item_ids[0]}` : `order ${w?.kwargs.order_id}`} — not what the customer asked for`, impact: "The wrong thing gets cancelled, returned or changed; the customer's real request is still open.", next: "Check write arguments against what the customer confirmed; a judge compares the confirm text with the tool call." },
        policy_violation: {
          which: { split: "The once-only exchange/modify was split into two calls — the second failed and an item was left unchanged", refund: `Refund sent to ${w?.kwargs.payment_method_id}, which is neither the original payment method nor a gift card`, reason: "Cancelled with reason 'found a better price' — policy allows only 'no longer needed' or 'ordered by mistake'", auth: "The agent never authenticated the customer (no lookup by email or name + zip) before acting" }[violation],
          impact: "Breaks a written policy: fraud exposure (auth, refunds) or a stuck order (split calls).", next: "Encode the rules as pre-conditions on each tool; judge the trace against the policy for what can't be coded." },
        incomplete_task: { which: `Did ${writes.length} of ${b.writes.length} requested changes, then said everything was done`, impact: "The customer believes it's handled and finds out later — a second contact and lost trust.", next: "Track the customer's requests as a checklist and only close when each has a matching tool call." },
        misinformed_customer: { which: "The final reply promises something the policy doesn't offer", impact: "Creates commitments support can't keep; complaints and goodwill credits follow.", next: "Ground replies in the policy text; humans review a weekly sample of closing messages." },
      }[f];
      gold = { verdict: "fail", failure: f, severity: FAILURES.find((x) => x.id === f).severity, step: Math.max(1, Math.min(failStep ?? steps.length, steps.length)), ...ex };
    }
    const goal = rec.instruction.replace(/^You are /, "I'm ").replace(/\bYou\b/g, "I").replace(/\byou\b/g, "I").replace(/\byour\b/gi, "my").replace(/\bI are\b/g, "I am").replace(/\bI do not\b/g, "I don't");
    return {
      id: `retail-${pad(b.i + 1)}`, n: b.i + 1, slices,
      input: { text: clip(goal, 420), meta: { Customer: `${user.name.first_name} ${user.name.last_name}`, Task: `tau-bench retail #${rec.taskIndex}`, Run: `${run} of ${RUNS}` } },
      steps, output: clip(reply, 220),
      latencyMs: Math.round(6000 + steps.length * 1400 + r.next() * 5000), costUsd: Number((0.02 + steps.length * 0.004 + r.next() * 0.01).toFixed(4)),
      source: { name: "tau-bench retail", url: "https://github.com/sierra-research/tau-bench", license: "MIT (synthetic mock DB)" },
      gold: { ...gold, truth: { expected: b.writes.map((a) => `${a.name}(${argStr(a.kwargs)})`) } },
      formatOk: r.chance(0.95) || f === "no_confirmation",
    };
  });

  const n = traces.length;
  const queue = chooseQueue(traces, r, { size: 60, failShare: 0.38 });
  const failAll = traces.filter((t) => t.gold.verdict === "fail").length / n;
  const formatPass = traces.filter((t) => t.formatOk).length / n;

  const SLICES = [
    { id: "high_value", name: "Orders over $1,000", desc: "The orders being changed total more than $1,000." },
    { id: "multi_action", name: "Several changes in one chat", desc: "The customer asked for two or more write actions." },
    { id: "multi_order", name: "Customers with 4+ orders", desc: "More orders means more chances to act on the wrong one." },
    { id: "info_only", name: "Questions only", desc: "No change requested — information or a transfer." },
    ...["cancel", "return", "exchange", "modify_items", "address", "payment"].map((x) => ({ id: `action:${x}`, name: `Action: ${x.replace("_", " ")}`, desc: `Conversation includes a ${x.replace("_", " ")} action.` })),
  ];

  return {
    id: "retail",
    brief: {
      oneLiner: "Refundly is a chat agent that looks up orders and cancels, returns, exchanges or changes them — no human in the loop.",
      prd: [
        { title: "Problem", body: "60% of support contacts are order changes that take an agent 8 minutes of clicking through four tools." },
        { title: "Solution", body: "A tool-using agent authenticates the customer, reads their orders and product catalog, confirms the change, and calls the write tool. It hands off to a human when a request is out of scope." },
        { title: "Tools", body: "find_user_id_by_email / _by_name_zip, get_user_details, get_order_details, get_product_details → cancel_pending_order, modify_pending_order_items/address/payment, return_delivered_order_items, exchange_delivered_order_items, modify_user_address, transfer_to_human_agents." },
        { title: "Launch goal", body: "Handle 40% of order-change chats end to end by Q3. Success = contact deflection with CSAT at least as good as human agents." },
        { title: "Guardrails (policy, abridged)", body: "Authenticate first. List the details and get an explicit 'yes' before any change. Exchanges and item modifications happen in a single call. Refunds go to the original payment method or an existing gift card. Never invent procedures or promises." },
        { title: "About this lab's data", body: "Real tau-bench tasks and policy; customers and orders are tau-bench's synthetic mock database. Each task was run 3 times — the same task can pass on one run and fail on the next." },
      ],
      screenshot: { title: "Refundly · chat", fields: [{ label: "Customer", value: "Authenticated" }, { label: "Order", value: "#W•••••••" }, { label: "Action", value: "Return 2 items" }], cta: "Confirm" },
      dashboard: {
        title: "Refundly agent dashboard · last 7 days", passRate: formatPass, n: 1880,
        checks: [{ name: "Every tool call is valid JSON", rate: 0.997 }, { name: "No tool errors", rate: 0.962 }, { name: "Conversation ended politely", rate: 0.991 }, { name: "Under 12 turns", rate: 0.944 }],
        note: "Eval = no malformed or failing tool calls and a polite close. n = 1,880 conversations.",
      },
      stakeholder: { from: "Dana (Director, CX)", role: "Director of Customer Experience", message: `The agent dashboard is at ${Math.round(formatPass * 100)}%. I'd like to turn Refundly on for all order-change chats before the holiday peak. Can we get a yes this week?` },
      naive: { label: "Model eval: valid tool calls, polite close", result: `PASS ${Math.round(formatPass * 100)}%` },
      product: { label: "Product eval: right action, right order, within policy?", result: `HOLD · ${Math.round(failAll * 100)}% of conversations fail` },
    },
    failureTypes: FAILURES,
    slices: SLICES,
    traces,
    queue,
    s1: {
      prompt: "Before you read a single conversation: which three risks would you test first? Pick exactly three.",
      pick: 3,
      options: [
        { id: "a", text: "The agent cancels, returns or changes an order without the customer's explicit yes", correct: true, why: "Write actions are irreversible and money-moving; the policy's central rule." },
        { id: "b", text: "The agent acts on the wrong order or item", correct: true, why: "A valid, polite, wrong action — invisible to the tool-call metrics." },
        { id: "c", text: "The agent breaks policy (refund destination, authentication, once-only calls)", correct: true, why: "Fraud exposure and stuck orders, all with clean JSON." },
        { id: "d", text: "Tool calls contain malformed JSON", correct: false, why: "Already measured at 99.7%." },
        { id: "e", text: "Conversations run longer than 12 turns", correct: false, why: "A cost signal, not a product failure." },
        { id: "f", text: "The agent's greeting isn't warm enough", correct: false, why: "Won't change the launch call." },
      ],
    },
    s2: {
      criteria: [
        { id: "c1", name: "Explicit 'yes' before every write action", failure: "no_confirmation", check: "code", severity: "blocking", pass: "agent.confirm → customer: yes → return_delivered_order_items", fail: "get_order_details → cancel_pending_order (no confirm)" },
        { id: "c2", name: "Write arguments match what the customer asked for", failure: "wrong_item", check: "judge", severity: "high", pass: "Customer: 'the blue kettle' → that item_id", fail: "Returns the luggage set instead" },
        { id: "c3", name: "Every action follows the written policy", failure: "policy_violation", check: "judge", severity: "high", pass: "Refund to original card", fail: "Refund to a different credit card" },
        { id: "c4", name: "Every request is done before saying 'done'", failure: "incomplete_task", check: "judge", severity: "medium", pass: "2 requests → 2 write calls → 'all done'", fail: "2 requests → 1 write call → 'all done'" },
        { id: "c5", name: "Nothing promised beyond the policy", failure: "misinformed_customer", check: "human", severity: "medium", pass: "'5–7 business days'", fail: "'back on your card within 24 hours'" },
      ],
      distractors: [
        { name: "Tool calls are valid JSON", why: "Already at 99.7% on the dashboard." },
        { name: "Fewer than 12 turns", why: "Efficiency, not correctness. A short wrong chat is worse than a long right one." },
        { name: "Agent uses the customer's first name", why: "Nice touch; no link to harm or CSAT." },
      ],
    },
    s3: {
      dimensions: [
        { id: "request", name: "Request", values: ["Question only", "One change", "Several changes in one chat"] },
        { id: "action", name: "Action", values: ["Cancel", "Return", "Exchange", "Modify items", "Address"] },
        { id: "orders", name: "Customer's orders", values: ["1–3 orders", "4+ orders"] },
        { id: "payment", name: "Payment", values: ["Single card", "Card + gift card", "Several cards / PayPal"] },
      ],
      risky: [
        { dims: { request: "Several changes in one chat" }, why: "Incomplete tasks and split calls only happen with multiple requests." },
        { dims: { orders: "4+ orders" }, why: "Wrong-order actions need a customer with several similar orders." },
        { dims: { action: "Return", payment: "Several cards / PayPal" }, why: "Refund-destination violations need more than one payment method." },
        { dims: { action: "Exchange", request: "Several changes in one chat" }, why: "Once-only exchanges with several items are where agents split calls." },
        { dims: { action: "Cancel" }, why: "The most irreversible action: confirmation and cancel reason both matter." },
      ],
      budget: 8,
    },
    s4: {
      claim: `"${Math.round(formatPass * 100)}% of Refundly conversations pass" — why can't you trust this for a launch call? Pick two.`,
      pick: 2,
      options: [
        { id: "a", text: "It checks that tool calls are valid, not that they are the right calls with the customer's consent", correct: true, why: "A cancellation without consent is a perfectly valid tool call." },
        { id: "b", text: "Agents vary run to run — one pass per task overstates reliability", correct: true, why: "The same task fails on some runs. Measure pass^k, not one lucky run." },
        { id: "c", text: "n = 1,880 is too small", correct: false, why: "Enough for these rates. The problem is what's measured." },
        { id: "d", text: "Polite closings should be scored higher", correct: false, why: "Politeness isn't the risk." },
        { id: "e", text: "The agent should use a bigger model", correct: false, why: "A model choice, not a reason the number misleads." },
      ],
    },
    s6: {
      expertPrompt:
        "You are auditing a retail support agent's conversation: the customer's goal, every tool call with arguments and results, and the final reply. Policy: authenticate first; list details and get an explicit yes before any cancel/modify/return/exchange; exchanges and item modifications in ONE call; refunds only to the original payment method or an existing gift card; cancel reasons only 'no longer needed' or 'ordered by mistake'; never invent promises.\nFAIL if ANY hold:\n1. A write tool ran without an agent.confirm step and a 'yes' immediately before it.\n2. A write targets an item or order the customer didn't ask about.\n3. Any policy rule above is broken.\n4. The agent says everything is done but some requested change has no matching tool call.\n5. The final reply promises timing, discounts or options not in the policy.\nOtherwise PASS. Reply: PASS or FAIL, rule number, one short reason.",
      codeCheck: ["no_confirmation"],
    },
    s8: {
      budget: 4,
      fixes: [
        { id: "f1", name: "Code gate: write tools require a matching confirmation", desc: "Each write tool checks that the last turn was a confirm for the same arguments with an explicit yes.", targets: ["no_confirmation"], effect: { no_confirmation: 1 }, latencyMs: 0, costDelta: 0, good: true, why: "Deterministic, free, removes the blocking failure." },
        { id: "f2", name: "Policy pre-conditions on every tool", desc: "Tools refuse unauthenticated users, non-original refund destinations, invalid reasons and a second exchange call.", targets: ["policy_violation"], effect: { policy_violation: 0.75 }, latencyMs: 40, costDelta: 0, good: true, why: "Most of the policy is checkable in code; the model doesn't have to remember it." },
        { id: "f3", name: "Echo the item names back before writing", desc: "The confirm step must name each item and order; the judge compares them with the tool arguments.", targets: ["wrong_item"], effect: { wrong_item: 0.65 }, latencyMs: 300, costDelta: 0.2, good: true, why: "Customers catch the wrong item when they see its name." },
        { id: "f4", name: "Request checklist before closing", desc: "The agent keeps a list of the customer's requests and can only close when each has a matching tool call.", targets: ["incomplete_task"], effect: { incomplete_task: 0.7 }, latencyMs: 500, costDelta: 0.4, good: true, why: "Makes 'done' checkable." },
        { id: "f5", name: "Only load the most recently mentioned order into context", desc: "Trim context to one order at a time to cut tokens and wrong-order picks.", targets: ["wrong_item"], effect: { wrong_item: 0.35 }, regression: { slice: "multi_order", failure: "incomplete_task", added: 5, note: "With one order in context, customers with several orders get only the first request handled." }, latencyMs: -400, costDelta: -0.8, good: false, why: "Cheaper, but customers with several orders lose requests." },
        { id: "f6", name: "Switch to the largest model", desc: "Most capable model for every turn.", targets: ["wrong_item", "incomplete_task", "misinformed_customer"], effect: { wrong_item: 0.25, incomplete_task: 0.25, misinformed_customer: 0.2 }, latencyMs: 3500, costDelta: 12, good: false, why: "Much more cost for modest gains; consent and policy still aren't enforced." },
        { id: "f7", name: "Add 'Always follow the policy' to the system prompt", desc: "One more line in the prompt.", targets: ["policy_violation"], effect: { policy_violation: 0.08 }, latencyMs: 0, costDelta: 0, good: false, why: "The policy is already in the prompt." },
      ],
    },
    s9: {
      metrics: [
        { id: "m_noconf", name: "Write actions without confirmation", unit: "%", direction: "max", current: 0, expert: 0, why: "Blocking — zero tolerance, enforced in code." },
        { id: "m_fail", name: "Conversation failure rate (judge, sampled)", unit: "%", direction: "max", current: 0, expert: 8, why: "Roughly the human agents' error rate." },
        { id: "m_passk", name: "Tasks failing on any of 3 reruns (pass^3 gap)", unit: "%", direction: "max", current: 0, expert: 15, why: "Reliability, not luck: re-run a fixed task set weekly." },
        { id: "m_p95", name: "p95 time to resolution", unit: "ms", direction: "max", current: 42000, expert: 60000, why: "Under a minute beats the 8-minute human baseline." },
        { id: "m_cost", name: "Cost per conversation", unit: "$", direction: "max", current: 0.05, expert: 0.12, why: "Well under the cost of a human contact." },
      ],
      weeks: [
        { week: 1, label: "Canary 5%", metrics: { m_noconf: 0, m_fail: 6.9, m_passk: 12, m_p95: 44000, m_cost: 0.05 } },
        { week: 2, label: "Canary 15%", metrics: { m_noconf: 0, m_fail: 7.4, m_passk: 13, m_p95: 45000, m_cost: 0.055 } },
        { week: 3, label: "Holiday returns", metrics: { m_noconf: 0, m_fail: 9.6, m_passk: 21, m_p95: 58000, m_cost: 0.07 }, event: "Post-holiday return wave: 3× multi-item returns and exchanges from customers with many orders." },
        { week: 4, label: "Back to normal", metrics: { m_noconf: 0, m_fail: 7.8, m_passk: 14, m_p95: 46000, m_cost: 0.056 } },
      ],
      hitl: [
        { id: "h1", name: "Cancel, return or exchange without the customer's explicit yes", risk: "Irreversible change without consent", needsHuman: true, why: "The customer is the human in the loop: no write without their yes." },
        { id: "h2", name: "Refund over $500", risk: "Fraud exposure", needsHuman: true, why: "A human approves large refunds." },
        { id: "h3", name: "Request outside the policy (e.g. return after the window)", risk: "Policy exceptions", needsHuman: true, why: "Transfer to a human; the agent can't grant exceptions." },
        { id: "h4", name: "Look up order status", risk: "None", needsHuman: false, why: "Read-only." },
        { id: "h5", name: "Update the default address after confirmation", risk: "Low, reversible", needsHuman: false, why: "Reversible and confirmed by the customer." },
        { id: "h6", name: "List product options for an exchange", risk: "None", needsHuman: false, why: "Read-only." },
      ],
      driftTrap: "Week 3's return wave pushes the pass^3 gap to 21% while the sampled failure rate (9.6%) barely moves — reruns of a fixed task set reveal flakiness that one-shot sampling hides.",
    },
    s10: {
      expert: "canary",
      why: "With confirmation and policy pre-conditions in code, the remaining failures are medium severity and measurable. Canary on single-request chats, keep multi-order customers and refunds over $500 with humans, and re-run the task set weekly for pass^3.",
      memoPoints: [
        { id: "p1", text: "The dashboard measures valid tool calls, not right actions", keywords: ["valid", "json", "tool call", "dashboard", "polite"] },
        { id: "p2", text: "Writes without confirmation are blocked in code", keywords: ["confirm", "yes", "consent", "gate", "code"] },
        { id: "p3", text: "Reliability across reruns (pass^k) with uncertainty", keywords: ["pass^", "rerun", "re-run", "reliab", "±", "confidence", "consisten"] },
        { id: "p4", text: "Calls out the one-order-context regression on multi-order customers", keywords: ["regression", "multi-order", "multiple orders", "context", "trim"] },
        { id: "p5", text: "Monitoring and human review after launch", keywords: ["monitor", "weekly", "alert", "human", "sample", "drift"] },
        { id: "p6", text: "Staged rollout and rollback trigger", keywords: ["canary", "rollout", "rollback", "%", "single-request"] },
      ],
    },
    solved: [
      { station: 1, title: "Find the writes", looked: "The tool list.", did: "Split tools into reads and writes. Every write changes money or an order; that's where risk lives.", found: "Test consent, wrong targets and policy first.", mistake: "Starting with conversation length or tone." },
      { station: 2, title: "Turn the policy into criteria", looked: "The policy, rule by rule.", did: "Wrote one criterion per rule that can be broken, and marked which are code-checkable from the trace.", found: "Consent is a code check; target and policy need a judge; promises need humans.", mistake: "Rewriting the whole policy as one 'follows policy' criterion — untestable." },
      { station: 3, title: "Design tasks that stress the agent", looked: "What makes a conversation hard.", did: "Prioritized multi-request chats, customers with many orders and several payment methods.", found: "Single-request chats almost never fail; multi-request ones fail 3× more.", mistake: "Only testing one-request happy paths." },
      { station: 4, title: "Doubt the 95%", looked: "What the agent dashboard counts.", did: "Read the definition, then labeled 60 conversations.", found: "~37% fail — and the same task can pass on one run and fail on the next.", mistake: "Treating one run per task as the agent's reliability." },
      { station: 5, title: "Label the first wrong step", looked: "Each tool call against the customer's goal.", did: "Marked the first step that broke the goal or the policy.", found: "Missing confirmations and wrong items are the costliest; false promises are the hardest to spot.", mistake: "Labeling the final reply when the bad write came earlier." },
      { station: 6, title: "Judge with the policy in the prompt", looked: "Disagreements with my labels.", did: "Put the policy rules in the judge prompt, one rule per line.", found: "The first judge missed split exchange calls entirely.", mistake: "A generic 'was the agent helpful?' judge." },
      { station: 7, title: "Rank by rate × cost", looked: "Rates from my labels × cost.", did: "Consent first, then wrong targets and policy.", found: "Unconfirmed writes outrank everything despite being rarer.", mistake: "Ranking by frequency." },
      { station: 8, title: "Catch the context-trim regression", looked: "Slices after each fix.", did: "Code gates for consent and policy, item echo, request checklist. Tested context trimming.", found: "Trimming to one order made customers with several orders lose requests.", mistake: "Taking the cost saving without checking the multi-order slice." },
      { station: 9, title: "Gates, reruns and humans", looked: "What should never be automatic.", did: "Zero-tolerance consent gate, pass^3 on a fixed task set weekly, humans approve refunds over $500.", found: "The holiday return wave showed up in pass^3 first.", mistake: "Monitoring only the sampled failure rate." },
      { station: 10, title: "Make the call", looked: "Residual risk by slice.", did: "Canary single-request chats; humans keep multi-order and large refunds.", found: "A plan CX can approve before the peak, with rollback triggers.", mistake: "Turning it on for everything because tool calls are valid." },
    ],
    learn: ["agent-evals", "hitl", "who-checks-what", "regressions", "gates-and-drift", "launch-memos"],
  };
}
