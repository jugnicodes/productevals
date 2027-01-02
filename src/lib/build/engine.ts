import "server-only";
import { q, one, id } from "@/lib/db";
import { callClaude, estimateCredits, CapError, LIVE } from "@/lib/gateway";
import { recordActivity } from "@/lib/activity";
import type { User } from "@/lib/auth";
import { simDraft, simInputs, simRun, simPlayground, simJudge, simJudgeDraft, defaultDimsFor, type Idea } from "./simulator";
import { datasetSeedInputs } from "@/lib/datasets";

export interface ProtoIdea extends Idea {
  risk?: string[];
  dims?: { name: string; values: string[] }[];
  taxonomy?: string[];
  judgePrompt?: string;
  codingNotes?: Record<string, string>; // note text → failure type (axial coding)
  report?: { summary?: string };
}
export interface Prototype { id: string; user_id: string; name: string; idea: ProtoIdea; share_slug: string | null; capstone_status: string | null; created_at: string; updated_at: string }
export interface Version { id: string; prototype_id: string; version: number; system_prompt: string; output_schema: string; model: string; note: string; created_at: string }
export interface Input { id: string; prototype_id: string; text: string; dims: Record<string, string>; position: number }
export interface Run { id: string; prototype_id: string; version_id: string; status: string; n: number; done: number; est_credits: number; credits: number; simulated: boolean; created_at: string; finished_at: string | null }
export interface Output { id: string; run_id: string; input_id: string; output: string; latency_ms: number; credits: number; verdict: string | null; failure_type: string | null; note: string | null; judge_verdict: string | null; judge_reason: string | null }

export async function getProto(user: User, pid: string): Promise<Prototype | null> {
  const p = await one<Prototype>(`select * from prototypes where id=$1`, [pid]);
  if (!p) return null;
  if (p.user_id !== user.id && user.role === "learner") return null;
  return p;
}

export async function loadAll(pid: string) {
  const [versions, inputs, runs] = await Promise.all([
    q<Version>(`select * from prototype_versions where prototype_id=$1 order by version`, [pid]),
    q<Input>(`select * from proto_inputs where prototype_id=$1 order by position`, [pid]),
    q<Run>(`select * from runs where prototype_id=$1 order by created_at`, [pid]),
  ]);
  const outputs = runs.length
    ? await q<Output>(`select o.* from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=$1`, [pid])
    : [];
  return { versions, inputs, runs, outputs };
}

export async function patchIdea(pid: string, patch: Partial<ProtoIdea>) {
  await q(`update prototypes set idea = idea || $2::jsonb, updated_at=now() where id=$1`, [pid, JSON.stringify(patch)]);
}

function parseJson<T>(text: string): T | null {
  const s = text.indexOf("{"), a = text.indexOf("[");
  const start = s === -1 ? a : a === -1 ? s : Math.min(s, a);
  if (start === -1) return null;
  const end = Math.max(text.lastIndexOf("}"), text.lastIndexOf("]"));
  try { return JSON.parse(text.slice(start, end + 1)) as T; } catch { return null; }
}

// ---------- Build ----------
export async function draftPrototype(user: User, p: Prototype) {
  const sim = simDraft(p.idea);
  const r = await callClaude({
    userId: user.id, feature: "build", maxTokens: 2000,
    system: "You help a product manager build a first AI prototype. Draft a production-quality system prompt, a JSON output schema, and a short list of tool names it would need (may be empty). Encode the learner's never-do rule, worst harm and first check as explicit rules. Reply with JSON only: {\"systemPrompt\": string, \"outputSchema\": string, \"tools\": string[]}.",
    messages: [{ role: "user", content: JSON.stringify(p.idea, null, 2) }],
    simulate: () => JSON.stringify({ systemPrompt: sim.systemPrompt, outputSchema: sim.schema, tools: sim.tools }),
  });
  const d = parseJson<{ systemPrompt: string; outputSchema: string; tools: string[] }>(r.text) ?? { systemPrompt: sim.systemPrompt, outputSchema: sim.schema, tools: sim.tools };
  return { ...d, simulated: r.simulated, credits: r.credits };
}

export async function saveVersion(p: Prototype, systemPrompt: string, schema: string, model: string, note: string) {
  const last = await one<{ v: number }>(`select coalesce(max(version),0)::int v from prototype_versions where prototype_id=$1`, [p.id]);
  const vid = id("pv_");
  await q(`insert into prototype_versions (id,prototype_id,version,system_prompt,output_schema,model,note) values ($1,$2,$3,$4,$5,$6,$7)`, [
    vid, p.id, (last?.v ?? 0) + 1, systemPrompt, schema, model, note,
  ]);
  await q(`update prototypes set updated_at=now() where id=$1`, [p.id]);
  return vid;
}

export async function playground(user: User, p: Prototype, systemPrompt: string, schema: string, model: string, text: string) {
  const t0 = Date.now();
  const r = await callClaude({
    userId: user.id, feature: "run", model: model as any, maxTokens: 800,
    system: `${systemPrompt}\n\nOutput schema:\n${schema}`,
    messages: [{ role: "user", content: text }],
    simulate: () => simPlayground(p.idea, text, systemPrompt),
  });
  return { output: r.text, simulated: r.simulated, credits: r.credits, latencyMs: LIVE ? Date.now() - t0 : 600 + Math.round(text.length * 3) };
}

// ---------- Inputs ----------
export async function generateInputs(user: User, p: Prototype, dims: { name: string; values: string[] }[], n: number) {
  const useDims = dims.length ? dims : defaultDimsFor(p.idea);
  const seeds = p.idea.dataset ? datasetSeedInputs(p.idea.dataset, 12) : [];
  const sim = simInputs(p.idea, useDims, n, seeds);
  const r = await callClaude({
    userId: user.id, feature: "inputs", maxTokens: Math.min(16000, 120 * n + 500),
    system: "You write realistic, messy test inputs for an AI prototype, covering every combination of the given dimensions, including hard and adversarial cases real users send. Reply with a JSON array only: [{\"text\": string, \"dims\": {dimension: value}}].",
    messages: [{ role: "user", content: `Prototype: ${JSON.stringify(p.idea)}\nDimensions: ${JSON.stringify(useDims)}\n${seeds.length ? `Real examples from the dataset:\n${seeds.slice(0, 6).join("\n")}\n` : ""}Write exactly ${n} inputs.` }],
    simulate: () => JSON.stringify(sim),
  });
  let list = parseJson<{ text: string; dims: Record<string, string> }[]>(r.text);
  if (!Array.isArray(list) || !list.length) list = sim;
  list = list.filter((x) => x && typeof x.text === "string").slice(0, n);
  await replaceInputs(p.id, list);
  await patchIdea(p.id, { dims: useDims });
  return { count: list.length, simulated: r.simulated, credits: r.credits };
}

export async function replaceInputs(pid: string, list: { text: string; dims?: Record<string, string> }[]) {
  const used = await one<{ n: number }>(`select count(*)::int n from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=$1`, [pid]);
  if ((used?.n ?? 0) > 0) {
    // Keep inputs that runs already used (comparisons need them); append new ones.
    const existing = await q<{ text: string }>(`select text from proto_inputs where prototype_id=$1`, [pid]);
    const have = new Set(existing.map((e) => e.text));
    let pos = existing.length;
    for (const x of list) if (!have.has(x.text)) await q(`insert into proto_inputs (id,prototype_id,text,dims,position) values ($1,$2,$3,$4,$5)`, [id("pi_"), pid, x.text.slice(0, 4000), JSON.stringify(x.dims ?? {}), pos++]);
    return;
  }
  await q(`delete from proto_inputs where prototype_id=$1`, [pid]);
  let pos = 0;
  for (const x of list.slice(0, 200)) {
    await q(`insert into proto_inputs (id,prototype_id,text,dims,position) values ($1,$2,$3,$4,$5)`, [id("pi_"), pid, x.text.slice(0, 4000), JSON.stringify(x.dims ?? {}), pos++]);
  }
}

// ---------- Runs (in-process background queue) ----------
const G = globalThis as unknown as { __buildJobs?: Set<string> };
G.__buildJobs ??= new Set();

export async function estimateRun(p: Prototype, v: Version, inputs: Input[]) {
  const avg = inputs.length ? inputs.reduce((a, i) => a + i.text.length, 0) / inputs.length : 200;
  const per = estimateCredits(v.model, v.system_prompt + v.output_schema, "x".repeat(Math.round(avg)), 400);
  return per * inputs.length;
}

export async function startRun(user: User, p: Prototype, versionId: string) {
  const v = await one<Version>(`select * from prototype_versions where id=$1 and prototype_id=$2`, [versionId, p.id]);
  if (!v) throw new Error("version not found");
  const inputs = await q<Input>(`select * from proto_inputs where prototype_id=$1 order by position`, [p.id]);
  if (!inputs.length) throw new Error("no inputs");
  const est = await estimateRun(p, v, inputs);
  const rid = id("run_");
  await q(`insert into runs (id,prototype_id,version_id,status,n,est_credits,simulated) values ($1,$2,$3,'running',$4,$5,$6)`, [rid, p.id, v.id, inputs.length, est, !LIVE]);
  void processRun(user, p, v, rid);
  return rid;
}

export async function resumeRun(user: User, p: Prototype, rid: string) {
  const run = await one<Run>(`select * from runs where id=$1 and prototype_id=$2`, [rid, p.id]);
  if (!run || run.status === "done") return;
  const v = await one<Version>(`select * from prototype_versions where id=$1`, [run.version_id]);
  if (!v) return;
  await q(`update runs set status='running' where id=$1`, [rid]);
  void processRun(user, p, v, rid);
}

async function processRun(user: User, p: Prototype, v: Version, rid: string) {
  if (G.__buildJobs!.has(rid)) return;
  G.__buildJobs!.add(rid);
  try {
    const inputs = await q<Input>(
      `select i.* from proto_inputs i where i.prototype_id=$1 and not exists (select 1 from run_outputs o where o.run_id=$2 and o.input_id=i.id) order by position`,
      [p.id, rid],
    );
    const CONCURRENCY = LIVE ? 3 : 4;
    let paused = false;
    for (let i = 0; i < inputs.length && !paused; i += CONCURRENCY) {
      const batch = inputs.slice(i, i + CONCURRENCY);
      await Promise.all(batch.map(async (inp) => {
        if (paused) return;
        const t0 = Date.now();
        try {
          const r = await callClaude({
            userId: user.id, feature: "run", model: v.model as any, maxTokens: 800,
            system: `${v.system_prompt}\n\nOutput schema:\n${v.output_schema}`,
            messages: [{ role: "user", content: inp.text }],
            simulate: () => simRun(p.idea, inp, v),
          });
          const latency = LIVE ? Date.now() - t0 : 450 + Math.round((inp.text.length + r.text.length) * 2.2 + (inp.position % 7) * 90);
          await q(`insert into run_outputs (id,run_id,input_id,output,latency_ms,credits) values ($1,$2,$3,$4,$5,$6)`, [id("ro_"), rid, inp.id, r.text, latency, r.credits]);
          await q(`update runs set done=done+1, credits=credits+$2 where id=$1`, [rid, r.credits]);
        } catch (e) {
          if (e instanceof CapError) { paused = true; return; }
          await q(`insert into run_outputs (id,run_id,input_id,output,latency_ms,credits) values ($1,$2,$3,$4,0,0)`, [id("ro_"), rid, inp.id, `ERROR: ${(e as Error).message}`.slice(0, 500)]);
          await q(`update runs set done=done+1 where id=$1`, [rid]);
        }
      }));
      if (!LIVE) await new Promise((r) => setTimeout(r, 120)); // let the progress bar breathe
    }
    if (paused) {
      await q(`update runs set status='paused' where id=$1`, [rid]);
    } else {
      await q(`update runs set status='done', finished_at=now() where id=$1`, [rid]);
      await recordActivity(user.id, "build", p.id);
    }
  } catch {
    await q(`update runs set status='error' where id=$1`, [rid]).catch(() => {});
  } finally {
    G.__buildJobs!.delete(rid);
  }
}

// ---------- Judge ----------
export async function runJudge(user: User, p: Prototype, rid: string, prompt: string) {
  const run = await one<Run>(`select * from runs where id=$1 and prototype_id=$2`, [rid, p.id]);
  if (!run) throw new Error("run not found");
  const v = (await one<Version>(`select * from prototype_versions where id=$1`, [run.version_id]))!;
  const outs = await q<Output & { text: string; dims: Record<string, string> }>(
    `select o.*, i.text, i.dims from run_outputs o join proto_inputs i on i.id=o.input_id where o.run_id=$1 and o.verdict is not null`,
    [rid],
  );
  let credits = 0, simulated = !LIVE, judged = 0;
  for (const o of outs) {
    try {
      const sim = simJudge(p.idea, prompt, { id: o.input_id, text: o.text, dims: o.dims }, v);
      const r = await callClaude({
        userId: user.id, feature: "judge", maxTokens: 400,
        system: prompt.replace(/\{\{\s*(input|output)\s*\}\}/g, "(see below)"),
        messages: [{ role: "user", content: `INPUT:\n${o.text}\n\nOUTPUT:\n${o.output}\n\nEnd with: VERDICT: PASS or VERDICT: FAIL, then one reason.` }],
        simulate: () => `${sim.reason}\nVERDICT: ${sim.verdict.toUpperCase()}`,
      });
      credits += r.credits; simulated = r.simulated; judged++;
      const m = r.text.match(/VERDICT:\s*(PASS|FAIL)/i);
      const verdict = m ? m[1].toLowerCase() : /\bfail\b/i.test(r.text) ? "fail" : "pass";
      const reason = r.text.replace(/VERDICT:.*$/is, "").trim().split("\n").filter(Boolean).slice(-1)[0] ?? "";
      await q(`update run_outputs set judge_verdict=$2, judge_reason=$3 where id=$1`, [o.id, verdict, reason.slice(0, 300)]);
    } catch (e) {
      if (e instanceof CapError) return { judged, credits, simulated, capped: true };
      throw e;
    }
  }
  await patchIdea(p.id, { judgePrompt: prompt });
  return { judged, credits, simulated, capped: false };
}

export function draftJudge(p: Prototype) {
  return simJudgeDraft(p.idea, p.idea.taxonomy ?? []);
}

// ---------- Metrics ----------
export function runMetrics(outputs: Output[], inputs: Input[]) {
  const labeled = outputs.filter((o) => o.verdict);
  const fails = labeled.filter((o) => o.verdict === "fail");
  const byType: Record<string, number> = {};
  for (const o of fails) byType[o.failure_type || "Unclassified"] = (byType[o.failure_type || "Unclassified"] ?? 0) + 1;
  const judged = labeled.filter((o) => o.judge_verdict);
  const m = { tp: 0, fn: 0, fp: 0, tn: 0 };
  for (const o of judged) {
    if (o.verdict === "fail" && o.judge_verdict === "fail") m.tp++;
    else if (o.verdict === "fail") m.fn++;
    else if (o.judge_verdict === "fail") m.fp++;
    else m.tn++;
  }
  const inputById = new Map(inputs.map((i) => [i.id, i]));
  const slices: Record<string, Record<string, { n: number; fail: number }>> = {};
  for (const o of labeled) {
    const dims = inputById.get(o.input_id)?.dims ?? {};
    for (const [k, v] of Object.entries(dims)) {
      slices[k] ??= {};
      slices[k][v] ??= { n: 0, fail: 0 };
      slices[k][v].n++;
      if (o.verdict === "fail") slices[k][v].fail++;
    }
  }
  const lat = outputs.map((o) => o.latency_ms).filter((x) => x > 0).sort((a, b) => a - b);
  const p95 = lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : 0;
  const failRate = labeled.length ? fails.length / labeled.length : 0;
  const ci = labeled.length ? wilson(fails.length, labeled.length) : [0, 0];
  return {
    total: outputs.length, labeled: labeled.length, fails: fails.length, failRate, ci,
    byType, matrix: m, judged: judged.length,
    agreement: judged.length ? (m.tp + m.tn) / judged.length : null,
    recall: m.tp + m.fn ? m.tp / (m.tp + m.fn) : null,
    precision: m.tp + m.fp ? m.tp / (m.tp + m.fp) : null,
    slices, p95, credits: outputs.reduce((a, o) => a + o.credits, 0),
  };
}

export function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 0];
  const p = k / n, d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const r = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)];
}
