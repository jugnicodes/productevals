import "server-only";
import fs from "node:fs";
import path from "node:path";
import { CATALOG, type CaseMeta } from "@/content/catalog";

/**
 * Case packs live in content/cases/<id>.json (built by scripts/build-cases.mjs from real open data
 * plus planted failures). They contain SEALED answers: only server code reads them, and only the
 * `public*` helpers below decide what reaches the browser.
 */

export type Severity = "low" | "medium" | "high" | "blocking";
export type Check = "code" | "judge" | "human";

export interface FailureType {
  id: string;
  name: string;
  desc: string;
  owner: "data" | "model" | "ux" | "policy";   // root-cause bucket
  check: Check;                                  // who should catch it
  severity: Severity;
  cost: number;                                  // business cost of one failure, 1–10
  keywords: string[];                            // a judge prompt that names these will catch this failure (simulated judge)
  hardness: number;                              // 0–1: how often even a well-prompted judge misses it
}

export interface Slice { id: string; name: string; desc: string }

export interface TraceStep { tool: string; args?: string; out: string }

export interface Gold {
  verdict: "pass" | "fail";
  failure?: string;
  severity?: Severity;
  step?: number;           // 1-based step that failed
  which?: string;          // "vision.extract() missed corner wear on a dim photo"
  impact?: string;         // product impact
  next?: string;           // next right move
}

export interface Trace {
  id: string;
  n: number;
  slices: string[];
  input: { text: string; img?: string; imgAlt?: string; meta?: Record<string, string> };
  steps: TraceStep[];
  output: string;
  latencyMs: number;
  costUsd: number;
  source?: { name: string; url?: string; license?: string };
  gold: Gold;
  /** dashboard's format check result (the naive model eval) */
  formatOk: boolean;
}

export interface Option { id: string; text: string; correct: boolean; why: string }

export interface Fix {
  id: string;
  name: string;
  desc: string;
  targets: string[];                         // failure ids it reduces
  effect: Record<string, number>;            // failure id → fraction of those failures removed (0–1)
  regression?: { slice: string; failure: string; added: number; note: string };
  latencyMs: number;
  costDelta: number;                         // $ per 1k requests
  good: boolean;                             // expert would pick it
  why: string;
}

export interface GateMetric {
  id: string;
  name: string;
  unit: "%" | "ms" | "$";
  direction: "max" | "min";                  // max: value must stay below threshold
  current: number;
  expert: number;
  why: string;
}

export interface HitlAction { id: string; name: string; risk: string; needsHuman: boolean; why: string }

export interface ProdWeek { week: number; label: string; metrics: Record<string, number>; event?: string }

export interface CasePack {
  id: string;
  meta?: Partial<CaseMeta>;
  dataSource?: { name: string; url?: string; license?: string; licenseUrl?: string; citation?: string; notes?: string };
  brief: {
    oneLiner: string;
    prd: { title: string; body: string }[];
    screenshot: { title: string; fields: { label: string; value: string }[]; img?: string; cta: string };
    dashboard: { title: string; passRate: number; n: number; checks: { name: string; rate: number }[]; note: string };
    stakeholder: { from: string; role: string; message: string };
    naive: { label: string; result: string };
    product: { label: string; result: string };
  };
  failureTypes: FailureType[];
  slices: Slice[];
  traces: Trace[];
  queue: string[];                 // the 60-trace labeling queue
  s1: { prompt: string; options: Option[]; pick: number };
  s2: { criteria: { id: string; name: string; failure: string; check: Check; severity: Severity; pass: string; fail: string }[]; distractors: { name: string; why: string }[] };
  s3: { dimensions: { id: string; name: string; values: string[] }[]; risky: { dims: Record<string, string>; why: string }[]; budget: number };
  s4: { claim: string; options: Option[]; pick: number };
  s6: { expertPrompt: string; codeCheck: string[] };
  s8: { fixes: Fix[]; budget: number };
  s9: { metrics: GateMetric[]; weeks: ProdWeek[]; hitl: HitlAction[]; driftTrap: string };
  s10: { expert: "ship" | "canary" | "hold"; why: string; memoPoints: { id: string; text: string; keywords: string[] }[] };
  solved?: { station: number; title: string; looked: string; did: string; found: string; mistake: string; video?: { youtubeId: string; start: number } }[];
  learn?: string[];
}

const DIR = path.join(process.cwd(), "src", "content", "cases");
const cache = new Map<string, { at: number; pack: CasePack }>();

export function loadCase(id: string): CasePack | null {
  if (!/^[a-z0-9-]+$/.test(id)) return null;
  const file = path.join(DIR, `${id}.json`);
  try {
    const st = fs.statSync(file);
    const hit = cache.get(id);
    if (hit && hit.at === st.mtimeMs) return hit.pack;
    const pack = JSON.parse(fs.readFileSync(file, "utf8")) as CasePack;
    cache.set(id, { at: st.mtimeMs, pack });
    return pack;
  } catch {
    return null;
  }
}

export function availableCases(): string[] {
  try {
    return fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
  } catch {
    return [];
  }
}

export const metaOf = (id: string) => CATALOG.find((c) => c.id === id);

// ---------- what the browser may see ----------
export type PublicTrace = Omit<Trace, "gold" | "formatOk">;
export function publicTrace(t: Trace): PublicTrace {
  const { gold: _g, formatOk: _f, ...rest } = t;
  return rest;
}
export function publicFailureTypes(p: CasePack) {
  return p.failureTypes.map(({ id, name, desc }) => ({ id, name, desc }));
}
export function stripOptions(opts: Option[]) {
  return opts.map(({ id, text }) => ({ id, text }));
}
export const traceById = (p: CasePack, id: string) => p.traces.find((t) => t.id === id);
export const queueTraces = (p: CasePack) => p.queue.map((id) => traceById(p, id)!).filter(Boolean);
