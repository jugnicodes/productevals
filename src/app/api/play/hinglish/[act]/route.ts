import { ACT1_KEY } from "@/content/play/hinglish/act1.key";
import { ACT2_MCQ, BUILDER_KEY, PILE_ORDER, PILE_WHY, WALL_MODE } from "@/content/play/hinglish/act2.key";
import { ACT3_MCQ, J2_BAD, J2_GOOD, J2_MISSING, LEAGUE_KEY, ROUTE_KEY } from "@/content/play/hinglish/act3.key";
import { CHOICES } from "@/content/play/hinglish/act1";
import data from "@/content/play/hinglish/data.json";

// Grades one answer in the Hinglish story. Keys never leave the server; replies carry the verdict,
// the points and the reason. One route per story: /api/play/hinglish/act1, /act2 …
type Body = { id?: string; pick?: number; hint?: boolean; note?: string; parts?: BuilderParts; routes?: Record<string, number>; blocks?: string[]; league?: Record<string, Record<string, string>> };
type BuilderParts = { rule?: number; sort?: Record<string, "counts" | "doesnt">; pass?: number; fail?: number; edge?: number };

const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request, { params }: { params: Promise<{ act: string }> }) {
  const { act } = await params;
  let b: Body;
  try { b = await req.json(); } catch { return bad("Bad request."); }
  if (!b.id) return bad("Unknown question.", 404);
  if (act === "act1") return act1(b);
  if (act === "act2") return act2(b);
  if (act === "act3") return act3(b);
  return bad("Unknown act.", 404);
}

function act1(b: Body) {
  const k = ACT1_KEY[b.id!];
  if (!k) return bad("Unknown question.", 404);
  const max = k.kind === "trace" ? CHOICES.length : k.options;
  if (typeof b.pick !== "number" || !Number.isInteger(b.pick) || b.pick < 0 || b.pick >= max) return bad("Pick an answer.");
  const right = b.pick === k.answer;
  if (k.kind === "check") return Response.json({ right, answer: k.answer, points: right ? 1 : 0, what: k.what });
  // +1 right. Round 2: −1 if a hint was used. Round 3 has no hints.
  const points = (right ? 1 : 0) - (k.round === 2 && b.hint ? 1 : 0);
  return Response.json({ right, answer: k.answer, answerName: CHOICES[k.answer], points, what: k.what, test: k.test, note: k.note, rule: k.rule });
}

function act2(b: Body) {
  if (b.id === "sort") return sort(b);
  if (b.id === "builder") return builder(b.parts);
  const k = ACT2_MCQ[b.id!];
  if (!k) return bad("Unknown question.", 404);
  if (typeof b.pick !== "number" || !Number.isInteger(b.pick) || b.pick < 0 || b.pick >= k.options) return bad("Pick an answer.");
  const right = b.pick === k.answer;
  const points = right ? 1 : 0;
  return Response.json({ right, answer: k.answer, points, why: k.why });
}

/** File the notes: +1 when a note goes in the pile the experts used. */
function sort(b: Body) {
  const mode = b.note ? WALL_MODE[b.note] : undefined;
  if (!mode) return bad("Unknown note.", 404);
  if (typeof b.pick !== "number" || !Number.isInteger(b.pick) || b.pick < 0 || b.pick >= PILE_ORDER.length) return bad("Pick a pile.");
  const answer = PILE_ORDER.indexOf(mode);
  const right = b.pick === answer;
  return Response.json({ right, answer, points: right ? 1 : 0, why: PILE_WHY[mode] });
}

function builder(p?: BuilderParts) {
  const K = BUILDER_KEY;
  if (!p || ![p.rule, p.pass, p.fail, p.edge].every((x) => typeof x === "number") || !p.sort) return bad("Finish every part first.");
  const sort = p.sort;
  const parts = {
    rule: p.rule === K.rule,
    sort: K.counts.every((x) => sort[x] === "counts") && K.doesnt.every((x) => sort[x] === "doesnt"),
    pass: p.pass === K.pass, fail: p.fail === K.fail, edge: p.edge === K.edge,
  };
  // Run the learner's definition on six traces. A vague rule gives no verdict at all.
  const stress = Object.entries(K.stress).map(([id, expert]) => {
    let yours: "pass" | "fail" | "unclear";
    if (p.rule === 0) yours = "unclear";
    else if (id === "x1") yours = p.rule === 2 ? "fail" : "pass"; // "mixed" label only passes if mixed is allowed
    else if (id === "x4") yours = sort[K.phraseOf[id]] === "counts" || p.edge !== K.edge ? "fail" : "pass";
    else yours = sort[K.phraseOf[id]] === "counts" ? "fail" : "pass";
    return { id, yours, expert };
  });
  const points = Object.values(parts).filter(Boolean).length;
  return Response.json({ parts, why: K.why, stress, agree: stress.filter((s) => s.yours === s.expert).length, points });
}

type Mcq = { answer: number; options: number; why: string; wager?: boolean };
function mcq(k: Mcq | undefined, b: Body) {
  if (!k) return bad("Unknown question.", 404);
  if (typeof b.pick !== "number" || !Number.isInteger(b.pick) || b.pick < 0 || b.pick >= k.options) return bad("Pick an answer.");
  const right = b.pick === k.answer;
  return Response.json({ right, answer: k.answer, points: right ? 1 : 0, why: k.why });
}

function act3(b: Body) {
  if (b.id === "route") return route(b.routes);
  if (b.id === "j2builder") return j2builder(b.blocks);
  if (b.id === "league") return league(b.league);
  return mcq(ACT3_MCQ[b.id!], b);
}

/** Routing: +1 per line sent where the experts sent it. */
function route(r?: Record<string, number>) {
  const ids = Object.keys(ROUTE_KEY);
  if (!r || !ids.every((i) => [0, 1, 2].includes(r[i]))) return bad("Route every line first.");
  const lines = ids.map((id) => ({ id, pick: r[id], answer: ROUTE_KEY[id].answer, right: r[id] === ROUTE_KEY[id].answer, why: ROUTE_KEY[id].why }));
  const right = lines.filter((l) => l.right).length;
  return Response.json({ lines, right, points: right });
}

/** J2 builder: the built prompt behaves like the closest real version; its dev numbers come back. */
function j2builder(blocks?: string[]) {
  const known = [...J2_GOOD, ...Object.keys(J2_BAD)];
  if (!Array.isArray(blocks) || !blocks.length || !blocks.every((x) => known.includes(x))) return bad("Pick at least one block.");
  const has = (x: string) => blocks.includes(x);
  const hurts = Object.keys(J2_BAD).filter(has).map((x) => J2_BAD[x]);
  const missing = J2_GOOD.filter((x) => !has(x)).map((x) => J2_MISSING[x]);
  let as: "leak" | "score" | "v1" | "v2" | "v3";
  if (has("b4")) as = "leak";
  else if (has("b2")) as = "score";
  else if (has("b1") || !has("g2")) as = "v1";
  else if (has("b3") || !has("g3") || !has("g4")) as = "v2";
  else if (missing.length) as = "v2";
  else as = "v3";
  const dev = as === "v1" || as === "v2" || as === "v3" ? data.judges.J2.versions[as].dev : null;
  const points = { v3: 5, v2: 2, v1: 1, score: 0, leak: 0 }[as];
  return Response.json({ as, dev, hurts, missing, points });
}

/** League: 18 predictions (6 kinds × 3 judges), +1 point per 3 right. */
function league(p?: Record<string, Record<string, string>>) {
  const kinds = Object.keys(LEAGUE_KEY);
  const judges = ["v1", "v2", "v3"] as const;
  if (!p || !kinds.every((k) => judges.every((j) => p[k]?.[j] === "PASS" || p[k]?.[j] === "FAIL"))) return bad("Predict every cell first.");
  let right = 0;
  kinds.forEach((k) => judges.forEach((j) => { if (p[k][j] === LEAGUE_KEY[k][j]) right++; }));
  return Response.json({ key: LEAGUE_KEY, right, points: Math.floor(right / 3) });
}
