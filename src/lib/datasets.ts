import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DATASET_CARDS, type DatasetCard } from "@/content/datasets";

export interface DatasetInfo extends DatasetCard {
  source: { name: string; url?: string; license?: string; licenseUrl?: string; citation?: string; retrieved?: string; notes?: string };
  count: number;
  bytes: number;
  fields: { name: string; filled: number }[];
  sample: Record<string, unknown>[];
  images: string[];
  extras: string[]; // top-level keys beyond records (policy, tools, schemas…)
}

const DIR = path.join(process.cwd(), "data", "raw");
const cache = new Map<string, { at: number; info: DatasetInfo }>();

function trim(v: unknown, depth = 0): unknown {
  if (typeof v === "string") return v.length > 180 ? v.slice(0, 177) + "…" : v;
  if (Array.isArray(v)) {
    const out = v.slice(0, 4).map((x) => trim(x, depth + 1));
    if (v.length > 4) out.push(`… ${v.length - 4} more`);
    return out;
  }
  if (v && typeof v === "object") {
    if (depth > 2) return "{…}";
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v).slice(0, 12)) o[k] = trim(x, depth + 1);
    return o;
  }
  return v;
}

export function loadDataset(id: string): DatasetInfo | null {
  const card = DATASET_CARDS.find((d) => d.id === id);
  if (!card) return null;
  const file = path.join(DIR, `${id}.json`);
  let st: fs.Stats;
  try { st = fs.statSync(file); } catch { return null; }
  const hit = cache.get(id);
  if (hit && hit.at === st.mtimeMs) return hit.info;
  const raw = JSON.parse(fs.readFileSync(file, "utf8")) as { source: DatasetInfo["source"]; records: Record<string, unknown>[] } & Record<string, unknown>;
  const recs = raw.records ?? [];
  const keys = new Map<string, number>();
  for (const r of recs) for (const [k, v] of Object.entries(r)) {
    const filled = v !== null && v !== "" && !(Array.isArray(v) && v.length === 0);
    keys.set(k, (keys.get(k) ?? 0) + (filled ? 1 : 0));
  }
  const info: DatasetInfo = {
    ...card,
    source: raw.source,
    count: recs.length,
    bytes: st.size,
    fields: [...keys].map(([name, n]) => ({ name, filled: recs.length ? Math.round((n / recs.length) * 100) : 0 })),
    sample: recs.slice(0, 5).map((r) => trim(r) as Record<string, unknown>),
    images: recs.map((r) => r.img).filter((x): x is string => typeof x === "string").slice(0, 8),
    extras: Object.keys(raw).filter((k) => !["caseId", "source", "records"].includes(k)),
  };
  cache.set(id, { at: st.mtimeMs, info });
  return info;
}

export function allDatasets(): DatasetInfo[] {
  return DATASET_CARDS.map((c) => loadDataset(c.id)).filter((d): d is DatasetInfo => !!d);
}

/** A few real records, as plain text, to seed test inputs for a prototype built on this dataset. */
export function datasetSeedInputs(id: string, n = 12): string[] {
  const file = path.join(DIR, `${id}.json`);
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    const recs: any[] = raw.records ?? [];
    const pick = (r: any): string => {
      switch (id) {
        case "listing": return `[photo: ${r.productType ?? "product"}${r.color ? ", " + r.color : ""}] ${r.title}`;
        case "foodlabel": return `[package photo] ${r.name ?? "food product"} (${r.lang ?? "en"}) — ingredients: ${(r.ingredientsText ?? "").slice(0, 160)}`;
        case "receipts": return `[receipt scan] ${(r.lineItems ?? []).slice(0, 4).map((l: any) => `${l.qty ?? 1}x ${l.name} ${l.price ?? ""}`).join("; ")} | total ${r.total ?? "?"}`;
        case "recipe": return `Pantry: ${(r.ingredients ?? []).slice(0, 8).join(", ")}`;
        case "reviews": return `Summarize reviews for: ${r.title}`;
        case "support": return r.text;
        case "sql": return `[${r.dbId}] ${r.question}`;
        case "contracts": return `${r.question} (contract: ${r.contract})`;
        case "retail": case "travel": return String(r.instruction ?? "").slice(0, 300);
        default: return JSON.stringify(r).slice(0, 200);
      }
    };
    const step = Math.max(1, Math.floor(recs.length / n));
    const out: string[] = [];
    for (let i = 0; i < recs.length && out.length < n; i += step) out.push(pick(recs[i]));
    return out;
  } catch {
    return [];
  }
}
