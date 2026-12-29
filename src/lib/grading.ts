import "server-only";
import type { CasePack, Trace, Severity } from "./cases";
import { queueTraces } from "./cases";

/**
 * Grading for the ten stations. Pure functions over a sealed case pack and a learner submission.
 * Every grade returns a score in [0,1], feedback lines, and a `reveal` payload that is only sent to
 * the browser AFTER submission (sealed answers: work before explanation).
 */

export interface Graded {
  score: number;
  headline: string;
  feedback: { tone: "good" | "bad" | "info"; text: string }[];
  reveal: Record<string, unknown>;
  blocking?: string;
}

export function hash01(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) % 100000) / 100000;
}
const pctS = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
const SEV: Severity[] = ["low", "medium", "high", "blocking"];
const ci95 = (p: number, n: number) => 1.96 * Math.sqrt((p * (1 - p)) / Math.max(1, n));

// ---------- Station 1: predict risks ----------
export function gradeS1(p: CasePack, sub: { picks: string[] }): Graded {
  const picks = (sub.picks ?? []).slice(0, p.s1.pick);
  const right = picks.filter((id) => p.s1.options.find((o) => o.id === id)?.correct).length;
  const score = right / p.s1.pick;
  return {
    score,
    headline: `${right} of your ${p.s1.pick} picks are where this product actually breaks.`,
    feedback: p.s1.options.filter((o) => picks.includes(o.id) || o.correct).map((o) => ({
      tone: o.correct ? (picks.includes(o.id) ? "good" : "bad") : "bad",
      text: `${o.correct ? (picks.includes(o.id) ? "✓ " : "Missed: ") : "✗ "}${o.text} — ${o.why}`,
    })),
    reveal: { options: p.s1.options },
  };
}

// ---------- Station 2: rubric builder ----------
export interface RubricRow { name: string; include: boolean; check?: string; severity?: Severity; pass?: string; fail?: string; custom?: boolean }
export function gradeS2(p: CasePack, sub: { rows: RubricRow[] }): Graded {
  const rows = sub.rows ?? [];
  let pts = 0, max = 0;
  const fb: Graded["feedback"] = [];
  for (const c of p.s2.criteria) {
    max += 3;
    const r = rows.find((x) => x.name === c.name);
    if (!r?.include) { fb.push({ tone: "bad", text: `Missing: "${c.name}" (${c.severity}). It protects against a real failure in this product.` }); continue; }
    pts += 1;
    if (r.check === c.check) pts += 1; else fb.push({ tone: "bad", text: `"${c.name}": you chose ${r.check ?? "nothing"} — the expert uses a ${c.check} check. ${c.check === "code" ? "It's deterministic; never pay a judge for it." : c.check === "human" ? "Judges are unreliable here; sample it with human eyes." : "It needs judgment a code check can't express."}` });
    const d = Math.abs(SEV.indexOf(r.severity ?? "low") - SEV.indexOf(c.severity));
    pts += d === 0 ? 1 : d === 1 ? 0.5 : 0;
    if (d) fb.push({ tone: "info", text: `"${c.name}": severity ${r.severity ?? "—"} vs expert ${c.severity}.` });
    if (r.check === c.check && d === 0) fb.push({ tone: "good", text: `✓ "${c.name}" — right check, right severity.` });
  }
  for (const d of p.s2.distractors) {
    max += 1;
    const r = rows.find((x) => x.name === d.name);
    if (r?.include) fb.push({ tone: "bad", text: `"${d.name}" doesn't belong in a launch rubric: ${d.why}` });
    else pts += 1;
  }
  const score = pts / max;
  return { score, headline: `Rubric match with the expert: ${pctS(score)}`, feedback: fb, reveal: { criteria: p.s2.criteria, distractors: p.s2.distractors } };
}

// ---------- Station 3: targeted inputs ----------
export function gradeS3(p: CasePack, sub: { rows: Record<string, string>[] }): Graded {
  const rows = (sub.rows ?? []).slice(0, p.s3.budget);
  const covered = p.s3.risky.map((rk) => ({ rk, hit: rows.some((row) => Object.entries(rk.dims).every(([k, v]) => row[k] === v)) }));
  const n = covered.filter((c) => c.hit).length;
  const dup = rows.length - new Set(rows.map((r) => JSON.stringify(r))).size;
  const score = Math.max(0, n / p.s3.risky.length - dup * 0.05);
  return {
    score,
    headline: `Your ${rows.length} test cells cover ${n} of ${p.s3.risky.length} risky slices.`,
    feedback: [
      ...covered.map((c) => ({ tone: (c.hit ? "good" : "bad") as "good" | "bad", text: `${c.hit ? "✓ Covered" : "Not covered"}: ${Object.values(c.rk.dims).join(" × ")} — ${c.rk.why}` })),
      ...(dup ? [{ tone: "info" as const, text: `${dup} duplicate cell(s) spent budget without adding coverage.` }] : []),
    ],
    reveal: { risky: p.s3.risky },
  };
}

// ---------- Station 4: doubt the number ----------
export function trueRate(p: CasePack) {
  const q = queueTraces(p);
  const f = q.filter((t) => t.gold.verdict === "fail").length / q.length;
  return { rate: f, n: q.length, ci: ci95(f, q.length), all: p.traces.filter((t) => t.gold.verdict === "fail").length / p.traces.length };
}
export function gradeS4(p: CasePack, sub: { picks: string[]; estimate: number }): Graded {
  const picks = (sub.picks ?? []).slice(0, p.s4.pick);
  const right = picks.filter((id) => p.s4.options.find((o) => o.id === id)?.correct).length;
  const tr = trueRate(p);
  const est = Number(sub.estimate) / 100;
  const err = Math.abs(est - tr.rate);
  const estScore = err <= 0.08 ? 1 : err <= 0.16 ? 0.5 : 0;
  const score = (right / p.s4.pick) * 0.6 + estScore * 0.4;
  return {
    score,
    headline: `True failure rate in the 60-trace sample: ${pctS(tr.rate)} ± ${pctS(tr.ci)} (95% CI). The dashboard says ${pctS(p.brief.dashboard.passRate)} pass.`,
    feedback: [
      ...p.s4.options.filter((o) => picks.includes(o.id) || o.correct).map((o) => ({ tone: (o.correct && picks.includes(o.id) ? "good" : "bad") as "good" | "bad", text: `${o.correct ? (picks.includes(o.id) ? "✓ " : "Missed: ") : "✗ "}${o.text} — ${o.why}` })),
      { tone: estScore ? "good" : "bad", text: `Your estimate: ${Number(sub.estimate).toFixed(0)}% failing. ${estScore === 1 ? "Within the interval — good instinct." : estScore ? "Close, but outside the interval." : "Far off: read more traces before estimating."}` },
    ],
    reveal: { options: p.s4.options, trueRate: tr },
  };
}

// ---------- Station 5: labels ----------
export interface Label { trace_id: string; verdict: string | null; failure_type: string | null; severity: string | null; note?: string | null }
export function labelStats(p: CasePack, labels: Label[]) {
  const q = queueTraces(p);
  const by = new Map(labels.map((l) => [l.trace_id, l]));
  let agree = 0, labeled = 0, typeRight = 0, goldFail = 0, caught = 0, falseFail = 0;
  const perType: Record<string, { gold: number; caught: number; named: number; called: number }> = {};
  for (const f of p.failureTypes) perType[f.id] = { gold: 0, caught: 0, named: 0, called: 0 };
  for (const t of q) {
    const l = by.get(t.id);
    const g = t.gold;
    if (g.verdict === "fail") { goldFail++; perType[g.failure!].gold++; }
    if (l?.failure_type && perType[l.failure_type] && l.verdict === "fail") perType[l.failure_type].called++;
    if (!l?.verdict) continue;
    labeled++;
    if (l.verdict === g.verdict) agree++;
    if (g.verdict === "fail" && l.verdict === "fail") {
      caught++; perType[g.failure!].caught++;
      if (l.failure_type === g.failure) { typeRight++; perType[g.failure!].named++; }
    }
    if (g.verdict === "pass" && l.verdict === "fail") falseFail++;
  }
  return {
    total: q.length, labeled, agreement: labeled ? agree / labeled : 0, recall: goldFail ? caught / goldFail : 0,
    typeAccuracy: caught ? typeRight / caught : 0, falseFail, goldFail, perType,
    myFailRate: labeled ? labels.filter((l) => l.verdict === "fail").length / labeled : 0,
  };
}
export function gradeS5(p: CasePack, labels: Label[]): Graded {
  const s = labelStats(p, labels);
  const score = s.agreement * 0.5 + s.recall * 0.25 + s.typeAccuracy * 0.25;
  const fb: Graded["feedback"] = [
    { tone: s.agreement >= 0.85 ? "good" : "bad", text: `Pass/fail agreement with the answer key: ${pctS(s.agreement)} on ${s.labeled} traces.` },
    { tone: s.recall >= 0.85 ? "good" : "bad", text: `You caught ${pctS(s.recall)} of the real failures (${Math.round(s.recall * s.goldFail)} of ${s.goldFail}).` },
    { tone: s.typeAccuracy >= 0.75 ? "good" : "info", text: `When you caught a failure, you named the right type ${pctS(s.typeAccuracy)} of the time.` },
  ];
  if (s.falseFail) fb.push({ tone: "info", text: `${s.falseFail} trace(s) you failed are fine per the key — open them in review mode to see why.` });
  for (const f of p.failureTypes) {
    const t = s.perType[f.id];
    if (t.gold && t.caught < t.gold) fb.push({ tone: "bad", text: `${f.name}: caught ${t.caught} of ${t.gold}.` });
  }
  return { score, headline: `Label quality: ${pctS(score)}`, feedback: fb, reveal: { stats: s } };
}

// ---------- Station 6: judge ----------
export interface JudgeRun { verdicts: Record<string, { v: "pass" | "fail"; reason: string }>; simulated: boolean; credits: number; at: string; prompt: string }
export function simulateJudge(p: CasePack, prompt: string, traces: Trace[]): JudgeRun["verdicts"] {
  const lp = prompt.toLowerCase();
  const mentions = (f: CasePack["failureTypes"][number]) => f.keywords.filter((k) => lp.includes(k.toLowerCase())).length;
  const nTypes = p.failureTypes.filter((f) => mentions(f) > 0).length;
  const strict = /(if (you are )?unsure|any doubt|when in doubt|be strict|strict)/.test(lp) ? 0.07 : 0;
  const lazy = lp.trim().length < 40 ? 0.25 : 0;
  const out: JudgeRun["verdicts"] = {};
  for (const t of traces) {
    const u = hash01(lp.length + "|" + t.id + "|" + lp.slice(0, 64));
    if (t.gold.verdict === "fail") {
      const f = p.failureTypes.find((x) => x.id === t.gold.failure)!;
      const m = mentions(f);
      const pCatch = m === 0 ? 0.1 : Math.max(0.05, 1 - f.hardness * (m >= 2 ? 0.55 : 1)) - lazy;
      out[t.id] = u < pCatch ? { v: "fail", reason: `FAIL — ${f.name.toLowerCase()}` } : { v: "pass", reason: "PASS — looks consistent with the facts" };
    } else {
      const pFp = 0.03 + 0.02 * nTypes + strict + lazy * 0.5;
      const f = p.failureTypes[Math.floor(hash01(t.id + "fp") * p.failureTypes.length)];
      out[t.id] = u < pFp ? { v: "fail", reason: `FAIL — possible ${f.name.toLowerCase()}` } : { v: "pass", reason: "PASS" };
    }
  }
  return out;
}
export function judgeStats(p: CasePack, run: JudgeRun, labels: Label[]) {
  const q = queueTraces(p);
  const by = new Map(labels.map((l) => [l.trace_id, l]));
  const m = { hp_jp: 0, hp_jf: 0, hf_jp: 0, hf_jf: 0 };
  const g = { tp: 0, fn: 0, fp: 0, tn: 0 };
  const disagreements: { id: string; human: string; judge: string; reason: string; severity: string }[] = [];
  for (const t of q) {
    const j = run.verdicts[t.id];
    if (!j) continue;
    const h = by.get(t.id)?.verdict;
    if (h === "pass") j.v === "pass" ? m.hp_jp++ : m.hp_jf++;
    if (h === "fail") j.v === "pass" ? m.hf_jp++ : m.hf_jf++;
    if (h && h !== j.v) disagreements.push({ id: t.id, human: h, judge: j.v, reason: j.reason, severity: by.get(t.id)?.severity ?? "" });
    if (t.gold.verdict === "fail") j.v === "fail" ? g.tp++ : g.fn++;
    else j.v === "fail" ? g.fp++ : g.tn++;
  }
  const n = m.hp_jp + m.hp_jf + m.hf_jp + m.hf_jf;
  const agreement = n ? (m.hp_jp + m.hf_jf) / n : 0;
  const recallVsMe = m.hf_jp + m.hf_jf ? m.hf_jf / (m.hf_jp + m.hf_jf) : 0;
  const recallGold = g.tp + g.fn ? g.tp / (g.tp + g.fn) : 0;
  const precisionGold = g.tp + g.fp ? g.tp / (g.tp + g.fp) : 0;
  // Cohen's kappa vs learner
  const pe = n ? ((m.hp_jp + m.hp_jf) * (m.hp_jp + m.hf_jp) + (m.hf_jp + m.hf_jf) * (m.hp_jf + m.hf_jf)) / (n * n) : 0;
  const kappa = n && pe < 1 ? (agreement - pe) / (1 - pe) : 0;
  const sevRank = (s: string) => SEV.indexOf(s as Severity);
  disagreements.sort((a, b) => sevRank(b.severity) - sevRank(a.severity));
  return { matrix: m, n, agreement, kappa, recallVsMe, ciRecall: ci95(recallVsMe, m.hf_jp + m.hf_jf), gold: g, recallGold, precisionGold, disagreements };
}
export function gradeS6(p: CasePack, run: JudgeRun | null, labels: Label[]): Graded {
  if (!run) return { score: 0, headline: "Run your judge at least once before submitting.", feedback: [], reveal: {} };
  const s = judgeStats(p, run, labels);
  const score = s.recallGold * 0.6 + s.precisionGold * 0.25 + Math.min(1, Math.max(0, s.kappa)) * 0.15;
  const missedTypes = p.failureTypes.filter((f) => {
    const q = queueTraces(p).filter((t) => t.gold.failure === f.id);
    return q.length && q.filter((t) => run.verdicts[t.id]?.v === "fail").length / q.length < 0.5;
  });
  const fb: Graded["feedback"] = [
    { tone: s.recallGold >= 0.8 ? "good" : "bad", text: `Against the answer key your judge catches ${pctS(s.recallGold)} of real failures, with ${pctS(s.precisionGold)} precision.` },
    { tone: "info", text: `Against your own labels: ${pctS(s.agreement)} agreement, κ = ${s.kappa.toFixed(2)}.` },
  ];
  if (s.agreement - s.recallGold > 0.15) fb.push({ tone: "bad", text: "Trap: high agreement, low recall. The judge agrees on easy passes and misses failures — don't gate on it yet." });
  for (const f of missedTypes) fb.push({ tone: "bad", text: `Your judge mostly misses "${f.name}". ${f.check === "code" ? "This one should be a code check, not a judge rule." : f.check === "human" ? "Even a good judge struggles here — plan a human sample." : "Add an explicit rule for it."}` });
  return { score, headline: `Judge recall on real failures: ${pctS(s.recallGold)}`, feedback: fb, reveal: { stats: s, expertPrompt: p.s6.expertPrompt, codeCheck: p.s6.codeCheck } };
}

// ---------- Station 7: rank ----------
export function expectedRanking(p: CasePack) {
  const q = queueTraces(p);
  return p.failureTypes
    .map((f) => {
      const rate = q.filter((t) => t.gold.failure === f.id).length / q.length;
      return { id: f.id, name: f.name, rate, cost: f.cost, score: rate * f.cost };
    })
    .sort((a, b) => b.score - a.score);
}
export function gradeS7(p: CasePack, sub: { order: string[] }): Graded {
  const exp = expectedRanking(p).map((x) => x.id);
  const order = (sub.order ?? []).filter((id) => exp.includes(id));
  // normalized Kendall tau distance
  let concord = 0, total = 0;
  for (let i = 0; i < exp.length; i++)
    for (let k = i + 1; k < exp.length; k++) {
      total++;
      if (order.indexOf(exp[i]) < order.indexOf(exp[k])) concord++;
    }
  const tau = total ? concord / total : 0;
  const topRight = order[0] === exp[0];
  const score = tau * 0.7 + (topRight ? 0.3 : 0);
  return {
    score,
    headline: topRight ? "You'd fix the right thing first." : "Your first fix isn't the highest rate × cost failure.",
    feedback: [{ tone: tau > 0.8 ? "good" : "info", text: `Order agreement with rate × cost: ${pctS(tau)} of pairs.` }],
    reveal: { expected: expectedRanking(p) },
  };
}

// ---------- Station 8: fixes ----------
export function applyFixes(p: CasePack, fixIds: string[]) {
  const fixes = p.s8.fixes.filter((f) => fixIds.includes(f.id));
  const after = new Map<string, string | null>();
  for (const t of p.traces) {
    let f: string | null = t.gold.verdict === "fail" ? t.gold.failure! : null;
    if (f) for (const fx of fixes) if ((fx.effect[f] ?? 0) > hash01(fx.id + t.id)) { f = null; break; }
    after.set(t.id, f);
  }
  const regressions: { fix: string; slice: string; failure: string; note: string; ids: string[] }[] = [];
  for (const fx of fixes) {
    if (!fx.regression) continue;
    const cands = p.traces.filter((t) => t.slices.includes(fx.regression!.slice) && !after.get(t.id)).sort((a, b) => hash01(fx.id + a.id) - hash01(fx.id + b.id));
    const ids = cands.slice(0, fx.regression.added).map((t) => t.id);
    for (const id of ids) after.set(id, fx.regression.failure);
    regressions.push({ fix: fx.id, ...fx.regression, ids });
  }
  const sliceRows = p.slices.map((s) => {
    const ts = p.traces.filter((t) => t.slices.includes(s.id));
    const b = ts.filter((t) => t.gold.verdict === "fail").length;
    const a = ts.filter((t) => after.get(t.id)).length;
    return { id: s.id, name: s.name, n: ts.length, before: ts.length ? b / ts.length : 0, after: ts.length ? a / ts.length : 0 };
  }).filter((r) => r.n > 0);
  const typeRows = p.failureTypes.map((f) => ({
    id: f.id, name: f.name,
    before: p.traces.filter((t) => t.gold.failure === f.id).length / p.traces.length,
    after: p.traces.filter((t) => after.get(t.id) === f.id).length / p.traces.length,
  }));
  const before = p.traces.filter((t) => t.gold.verdict === "fail").length / p.traces.length;
  const afterRate = [...after.values()].filter(Boolean).length / p.traces.length;
  const latency = fixes.reduce((a, f) => a + f.latencyMs, 0);
  const cost = fixes.reduce((a, f) => a + f.costDelta, 0);
  const worse = sliceRows.filter((r) => r.after > r.before + 0.001).map((r) => r.id);
  const worseTypeBySlice = regressions.map((r) => r.slice);
  return { before, after: afterRate, sliceRows, typeRows, latency, cost, regressions, worse: [...new Set([...worse, ...worseTypeBySlice])], afterMap: Object.fromEntries(after) };
}
export function gradeS8(p: CasePack, sub: { fixes: string[]; regressionSlice: string }): Graded {
  const chosen = (sub.fixes ?? []).slice(0, p.s8.budget);
  const res = applyFixes(p, chosen);
  const good = p.s8.fixes.filter((f) => f.good);
  const pickedGood = chosen.filter((id) => good.some((g) => g.id === id)).length;
  const pickedBad = chosen.length - pickedGood;
  const reduction = res.before ? (res.before - res.after) / res.before : 0;
  const hasReg = res.regressions.length > 0;
  const regOk = hasReg ? res.regressions.some((r) => r.slice === sub.regressionSlice) : sub.regressionSlice === "none";
  const score = Math.min(1, reduction) * 0.45 + (pickedGood / Math.min(p.s8.budget, good.length)) * 0.2 - pickedBad * 0.08 + (regOk ? 0.35 : 0);
  const fb: Graded["feedback"] = [
    { tone: reduction > 0.6 ? "good" : "info", text: `Failure rate ${pctS(res.before, 1)} → ${pctS(res.after, 1)} (${pctS(reduction)} fewer failures). Latency +${res.latency} ms, cost +$${res.cost.toFixed(2)} per 1k listings.` },
    hasReg
      ? { tone: regOk ? "good" : "bad", text: regOk ? `✓ You caught the regression: ${res.regressions[0].note}` : `Missed the regression: ${res.regressions.map((r) => r.note).join(" ")}` }
      : { tone: regOk ? "good" : "info", text: regOk ? "✓ Correct — none of your fixes introduced a regression." : "None of your chosen fixes introduced a regression this time." },
    ...chosen.map((id) => { const f = p.s8.fixes.find((x) => x.id === id)!; return { tone: (f.good ? "good" : "bad") as "good" | "bad", text: `${f.good ? "✓" : "✗"} ${f.name}: ${f.why}` }; }),
  ];
  return { score: Math.max(0, score), headline: hasReg && !regOk ? "Your fixes helped — and quietly broke something." : `Fixes cut failures by ${pctS(reduction)}.`, feedback: fb, reveal: { fixes: p.s8.fixes, result: res } };
}

// ---------- Station 9: gates, drift, HITL ----------
export function gradeS9(p: CasePack, sub: { thresholds: Record<string, number>; hitl: Record<string, boolean> }): Graded {
  const fb: Graded["feedback"] = [];
  let decisions = 0, match = 0;
  const alerts: Record<string, number[]> = {};
  for (const m of p.s9.metrics) {
    const thr = Number(sub.thresholds?.[m.id]);
    alerts[m.id] = [];
    for (const w of p.s9.weeks) {
      const v = w.metrics[m.id];
      if (v === undefined) continue;
      const mine = Number.isFinite(thr) ? (m.direction === "max" ? v > thr : v < thr) : false;
      const exp = m.direction === "max" ? v > m.expert : v < m.expert;
      decisions++;
      if (mine === exp) match++;
      if (mine) alerts[m.id].push(w.week);
      if (exp && !mine) fb.push({ tone: "bad", text: `Week ${w.week}: ${m.name} at ${v}${m.unit === "%" ? "%" : m.unit === "ms" ? " ms" : ""} should alert — your gate (${Number.isFinite(thr) ? thr : "none"}) stays silent.` });
      if (!exp && mine) fb.push({ tone: "info", text: `Week ${w.week}: your ${m.name} gate fires on ${v} — a false alarm that trains people to ignore alerts.` });
    }
  }
  const gateScore = decisions ? match / decisions : 0;
  let hitlRight = 0;
  let blocking: string | undefined;
  for (const h of p.s9.hitl) {
    const mine = !!sub.hitl?.[h.id];
    if (mine === h.needsHuman) hitlRight++;
    else fb.push({ tone: "bad", text: `${h.name}: ${h.needsHuman ? "needs a human gate" : "doesn't need one"} — ${h.why}` });
    if (h.needsHuman && !mine && h.id === p.s9.hitl[0].id) blocking = `Blocking miss: "${h.name}" has no human gate.`;
  }
  const hitlScore = hitlRight / p.s9.hitl.length;
  let score = gateScore * 0.5 + hitlScore * 0.5;
  if (blocking) score = Math.min(score, 0.4);
  fb.unshift({ tone: "info", text: p.s9.driftTrap });
  return { score, headline: blocking ?? `Gates ${pctS(gateScore)} right · human review ${pctS(hitlScore)} right`, feedback: fb, reveal: { metrics: p.s9.metrics, hitl: p.s9.hitl, alerts }, blocking };
}

// ---------- Station 10: ship call ----------
export function gradeS10(p: CasePack, sub: { call: string; memo: string }): Graded {
  const memo = (sub.memo ?? "").toLowerCase();
  const hits = p.s10.memoPoints.map((m) => ({ m, hit: m.keywords.some((k) => memo.includes(k.toLowerCase())) }));
  const coverage = hits.filter((h) => h.hit).length / hits.length;
  const callScore = sub.call === p.s10.expert ? 1 : (sub.call === "hold" && p.s10.expert === "canary") || (sub.call === "canary" && p.s10.expert === "hold") ? 0.4 : 0;
  const words = memo.split(/\s+/).filter(Boolean).length;
  const score = callScore * 0.45 + coverage * 0.45 + (words >= 80 && words <= 450 ? 0.1 : 0.03);
  return {
    score,
    headline: `Expert call: ${p.s10.expert.toUpperCase()}. You said ${String(sub.call ?? "—").toUpperCase()}.`,
    feedback: [
      { tone: callScore === 1 ? "good" : "bad", text: p.s10.why },
      ...hits.map((h) => ({ tone: (h.hit ? "good" : "bad") as "good" | "bad", text: `${h.hit ? "✓" : "Missing:"} ${h.m.text}` })),
      ...(words < 80 ? [{ tone: "info" as const, text: `Your memo is ${words} words. Leadership needs the evidence, not just the verdict — aim for 120–300.` }] : []),
    ],
    reveal: { expert: p.s10.expert, why: p.s10.why, points: p.s10.memoPoints.map((m) => m.text) },
  };
}
