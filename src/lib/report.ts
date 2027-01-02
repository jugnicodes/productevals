import "server-only";
import type { CasePack } from "./cases";
import { queueTraces } from "./cases";
import { labelStats, type Label } from "./grading";
import type { StationRow } from "./lab";
import { metaOf } from "./cases";

const pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;
const ci = (p: number, n: number) => 1.96 * Math.sqrt((p * (1 - p)) / Math.max(1, n));

/** Everything the eval report and the engineering handoff pack need, from the learner's own evidence. */
export function buildReport(pack: CasePack, work: Record<number, StationRow>, labels: Label[]) {
  const meta = metaOf(pack.id)!;
  const ls = labelStats(pack, labels);
  const q = queueTraces(pack);
  const by = new Map(labels.map((l) => [l.trace_id, l]));
  const myFails = q.filter((t) => by.get(t.id)?.verdict === "fail");
  const taxonomy = pack.failureTypes.map((f) => {
    const mine = myFails.filter((t) => by.get(t.id)?.failure_type === f.id).length;
    const rate = q.length ? mine / q.length : 0;
    return { id: f.id, name: f.name, desc: f.desc, owner: f.owner, check: f.check, severity: f.severity, count: mine, rate, ci: ci(rate, q.length), examples: myFails.filter((t) => by.get(t.id)?.failure_type === f.id).slice(0, 3).map((t) => ({ id: t.id, n: q.indexOf(t) + 1, note: by.get(t.id)?.note ?? "" })) };
  });
  const myRate = q.length ? myFails.length / q.length : 0;
  const judge = work[6]?.result?.reveal?.stats;
  const fixes = work[8]?.result?.reveal?.result;
  const chosenFixes = (work[8]?.submission?.fixes ?? []).map((id: string) => pack.s8.fixes.find((f) => f.id === id)?.name).filter(Boolean);
  const gates = work[9]?.submission?.thresholds ?? {};
  const hitl = work[9]?.submission?.hitl ?? {};
  const call = work[10]?.submission?.call ?? null;
  const memo = work[10]?.submission?.memo ?? "";
  const rubric = (work[2]?.submission?.rows ?? []).filter((r: any) => r.include);
  return {
    meta, pack, ls, taxonomy, myRate, myRateCi: ci(myRate, q.length), n: q.length, judge, fixes, chosenFixes, gates, hitl, call, memo, rubric,
    scores: Object.fromEntries(Object.entries(work).map(([k, v]) => [k, v.status === "submitted" ? v.result?.score ?? null : null])),
    dashboard: pack.brief.dashboard.passRate,
  };
}

export function reportMarkdown(r: ReturnType<typeof buildReport>, who: string) {
  const L: string[] = [];
  L.push(`# Eval report — ${r.meta.title} (${r.meta.product})`, "", `Prepared by ${who} · Evals Lab · ${new Date().toISOString().slice(0, 10)}`, "");
  L.push(`## Recommendation: ${r.call ? r.call.toUpperCase() : "—"}`, "", r.memo || "_No memo yet._", "");
  L.push("## Why the dashboard number is misleading", "", `The team dashboard reports **${pc(r.dashboard)} pass** on format checks. On a hand-labeled sample of n=${r.n}, **${pc(r.myRate)} ± ${pc(r.myRateCi)}** (95% CI) of outputs fail on truth or safety.`, "");
  L.push("## Failure taxonomy (from my labels)", "", "| Failure | Rate | 95% CI | Severity | Owner | Checked by |", "|---|---|---|---|---|---|");
  for (const t of r.taxonomy) L.push(`| ${t.name} | ${pc(t.rate, 1)} | ±${pc(t.ci, 1)} | ${t.severity} | ${t.owner} | ${t.check} |`);
  L.push("");
  if (r.rubric.length) {
    L.push("## Rubric", "", "| Criterion | Checker | Severity | Pass example | Fail example |", "|---|---|---|---|---|");
    for (const c of r.rubric) L.push(`| ${c.name} | ${c.check ?? ""} | ${c.severity ?? ""} | ${c.pass ?? ""} | ${c.fail ?? ""} |`);
    L.push("");
  }
  if (r.judge) L.push("## LLM judge calibration", "", `Agreement with my labels ${pc(r.judge.agreement)} (κ ${r.judge.kappa.toFixed(2)}); recall on real failures ${pc(r.judge.recallGold)}, precision ${pc(r.judge.precisionGold)}.`, "");
  if (r.fixes) L.push("## Fixes and regression", "", `Applied: ${r.chosenFixes.join("; ")}.`, `Failure rate ${pc(r.fixes.before, 1)} → ${pc(r.fixes.after, 1)}. Latency +${r.fixes.latency} ms, cost +$${r.fixes.cost.toFixed(2)}/1k.`, ...(r.fixes.regressions ?? []).map((g: any) => `- Regression: ${g.note}`), "");
  if (Object.keys(r.gates).length) {
    L.push("## Release gates and drift alerts", "");
    for (const m of r.pack.s9.metrics) if (r.gates[m.id] !== undefined) L.push(`- ${m.name}: alert when above ${r.gates[m.id]}${m.unit === "%" ? "%" : m.unit === "ms" ? " ms" : " $"}`);
    L.push("", "## Human review", "");
    for (const h of r.pack.s9.hitl) L.push(`- ${h.name}: ${r.hitl[h.id] ? "needs a human" : "automatic"}`);
    L.push("");
  }
  L.push("---", `Data: ${r.pack.dataSource?.name ?? ""} (${r.pack.dataSource?.license ?? ""}). Outputs are recorded/simulated with failures planted at known rates.`);
  return L.join("\n");
}
