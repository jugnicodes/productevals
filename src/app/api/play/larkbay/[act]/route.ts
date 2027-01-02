import { DEFINE_KEY, ACT1_MCQ, ACT1_MULTI, ACT2_MCQ, ACT3_MCQ, ACT4_MCQ, PLAN_BEST, ROUND0_KEY, TRACE_KEY } from "@/content/play/larkbay/key";

// Grades one answer in the Ask Ecomz story. Keys never leave the server; replies carry the verdict, the points and the reason.
type Body = { id?: string; pick?: number; picks?: unknown; kind?: string; tag?: string };
const bad = (error: string, status = 400) => Response.json({ error }, { status });
const okPick = (p: unknown, max: number): p is number => typeof p === "number" && Number.isInteger(p) && p >= 0 && p < max;

export async function POST(req: Request, { params }: { params: Promise<{ act: string }> }) {
  const { act } = await params;
  let b: Body;
  try { b = await req.json(); } catch { return bad("Bad request."); }
  if (!b.id) return bad("Unknown question.", 404);
  if (act === "act1") return act1(b);
  if (act === "act2") return act2(b);
  if (act === "act3") return mcq(ACT3_MCQ, b);
  if (act === "act4") return b.id === "plan" ? plan(b) : mcq(ACT4_MCQ, b);
  return bad("Unknown act.", 404);
}

function act1(b: Body) {
  const r0 = ROUND0_KEY[b.id!];
  if (r0) {
    // Round 0: three questions per search. "items": every wrong product, nothing extra. "layer": which broke first. "cause": the Understand mistake.
    if (b.kind === "items") {
      const picks = Array.isArray(b.picks) ? [...new Set(b.picks)] : [];
      if (!picks.length || !picks.every((p) => okPick(p, 12))) return bad("Pick at least one product.");
      const right = picks.length === r0.bad.length && r0.bad.every((x) => picks.includes(x));
      return Response.json({ right, answers: r0.bad, itemWhy: r0.itemWhy, why: r0.itemsWhy, points: right ? 1 : 0 });
    }
    if (b.kind === "layer") {
      if (!okPick(b.pick, 3)) return bad("Pick a layer.");
      const right = b.pick === r0.layer;
      return Response.json({ right, answer: r0.layer, why: r0.layerWhy, fix: r0.fix, points: right ? 1 : 0 });
    }
    if (b.kind === "cause" && r0.cause) {
      if (!okPick(b.pick, 4)) return bad("Pick an answer.");
      const right = b.pick === r0.cause.answer;
      return Response.json({ right, answer: r0.cause.answer, answerName: r0.cause.name, why: r0.cause.why, rule: r0.cause.rule, correct: r0.cause.correct, points: right ? 1 : 0 });
    }
    return bad("Unknown question.", 404);
  }
  const t = TRACE_KEY[b.id!];
  if (t) {
    const base = { answer: t.answer, answerName: t.answerName, why: t.why, rule: t.rule, metric: t.metric, correct: t.correct };
    const m = ACT1_MULTI[b.id!];
    if (m) {
      // "Pick every wrong part": right only when the set matches exactly. +1.
      const picks = Array.isArray(b.picks) ? [...new Set(b.picks)] : [];
      if (!picks.length || !picks.every((p) => okPick(p, 4))) return bad("Pick at least one part.");
      const right = picks.length === m.answer.length && m.answer.every((x) => picks.includes(x));
      return Response.json({ ...base, right, points: right ? 1 : 0, answers: m.answer, multiWhy: m.why });
    }
    if (!okPick(b.pick, 4)) return bad("Pick an answer.");
    const right = b.pick === t.answer;
    return Response.json({ ...base, right, points: right ? 1 : 0 });
  }
  const k = ACT1_MCQ[b.id!];
  if (!k) return bad("Unknown question.", 404);
  if (!okPick(b.pick, k.options)) return bad("Pick an answer.");
  const right = b.pick === k.answer;
  return Response.json({ right, answer: k.answer, points: right ? 1 : 0, why: k.why });
}

// Act 2 (Define). "similar" and "check": one pick. "match": a tag code. "backward": every right option, nothing extra.
// Games score 10 a question; teaching checks score nothing.
function act2(b: Body) {
  const id = b.id!;
  if (b.kind === "similar") {
    const k = DEFINE_KEY.similar[id]; if (!k) return bad("Unknown question.", 404);
    if (!okPick(b.pick, 3)) return bad("Pick an answer.");
    const right = b.pick === k.answer;
    return Response.json({ right, answer: k.answer, tags: k.tags, points: right ? 10 : 0, why: k.why });
  }
  if (b.kind === "match") {
    const k = DEFINE_KEY.match[id]; if (!k) return bad("Unknown question.", 404);
    if (typeof b.tag !== "string" || !/^[A-Z]{2,6}$/.test(b.tag)) return bad("Pick a tag.");
    const right = b.tag === k.answer;
    return Response.json({ right, answer: k.answer, why: k.why }); // one tap: always show the right tag
  }
  if (b.kind === "backward") {
    const k = DEFINE_KEY.metric_to_error[id]; if (!k) return bad("Unknown question.", 404);
    const picks = Array.isArray(b.picks) ? [...new Set(b.picks)] : [];
    if (!picks.length || !picks.every((p) => okPick(p, 4))) return bad("Pick at least one output.");
    const right = picks.length === k.answers.length && k.answers.every((x) => picks.includes(x));
    return Response.json({ right, answers: k.answers, tags: k.tags, points: right ? 10 : 0, why: k.why });
  }
  if (b.kind === "check") {
    const k = DEFINE_KEY.checks[id]; if (!k) return bad("Unknown question.", 404);
    if (!okPick(b.pick, 3)) return bad("Pick an answer.");
    return Response.json({ right: b.pick === k.answer, answer: k.answer, points: 0, why: k.why });
  }
  return mcq(ACT2_MCQ, b);
}

function mcq(K: typeof ACT1_MCQ, b: Body) {
  const k = K[b.id!];
  if (!k) return bad("Unknown question.", 404);
  if (!okPick(b.pick, k.options)) return bad("Pick an answer.");
  const right = b.pick === k.answer;
  return Response.json({ right, answer: k.answer, points: right ? 1 : 0, why: k.why });
}

import data from "@/content/play/larkbay/data.json";

// Act 4: the ten-day plan. Picks are mistake names; the reply compares the money saved with the best plan.
const COST = data.cost as { name: string; perWeek: number; days: number; n: number }[];
const sum = (names: string[]) => names.reduce((t, n) => t + (COST.find((c) => c.name === n)?.perWeek ?? 0), 0);
function plan(b: Body) {
  const picks = Array.isArray(b.picks) ? [...new Set(b.picks.filter((x): x is string => typeof x === "string"))] : [];
  const rows = picks.map((p) => COST.find((c) => c.name === p));
  if (!picks.length || rows.some((r) => !r)) return bad("Pick fixes from the list.");
  const days = rows.reduce((t, r) => t + r!.days, 0);
  if (days > 10) return bad("That's more than 10 days.");
  const saved = sum(picks), best = sum(PLAN_BEST);
  // most common first, within the budget: what teams usually do
  let d = 0; const common: string[] = [];
  for (const c of [...COST].sort((x, y) => y.n - x.n)) if (d + c.days <= 10) { common.push(c.name); d += c.days; }
  const ratio = saved / best, optimal = saved >= best;
  const points = optimal ? 3 : ratio >= 0.9 ? 2 : ratio >= 0.75 ? 1 : 0;
  return Response.json({
    right: optimal, answer: 0, points, saved, best, ratio, days, bestSet: PLAN_BEST, common, commonSaved: sum(common),
    why: optimal ? "The best plan: cheap, costly mistakes first. Money saved per day of work beats how often a mistake happens." : `The best plan saves $${best.toLocaleString("en-US")} a week: ${PLAN_BEST.join(", ")}. Rank by money saved per day of work.`,
  });
}
