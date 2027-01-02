// Builds sealed case packs: data/raw/<id>.json (real open data) + scripts/cases/<id>.mjs (planted failures,
// briefs, answer keys) → src/content/cases/<id>.json. Deterministic (seeded). Usage: node scripts/build-cases.mjs [id...]
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const only = process.argv.slice(2);
const dir = path.join(root, "scripts", "cases");
const out = path.join(root, "src", "content", "cases");
fs.mkdirSync(out, { recursive: true });

for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mjs") && !f.startsWith("_"))) {
  const id = f.replace(/\.mjs$/, "");
  if (only.length && !only.includes(id)) continue;
  const rawFile = path.join(root, "data", "raw", `${id}.json`);
  if (!fs.existsSync(rawFile)) { console.log(`skip ${id}: no data/raw/${id}.json`); continue; }
  const raw = JSON.parse(fs.readFileSync(rawFile, "utf8"));
  const mod = await import(pathToFileURL(path.join(dir, f)).href);
  const pack = mod.build(raw);
  pack.dataSource = raw.source;
  const fails = pack.traces.filter((t) => t.gold.verdict === "fail");
  const q = pack.queue.map((id) => pack.traces.find((t) => t.id === id));
  const qf = q.filter((t) => t.gold.verdict === "fail");
  const byType = {};
  for (const t of qf) byType[t.gold.failure] = (byType[t.gold.failure] ?? 0) + 1;
  // sanity checks
  const ids = new Set(pack.failureTypes.map((x) => x.id));
  for (const t of fails) if (!ids.has(t.gold.failure)) throw new Error(`${id}: unknown failure ${t.gold.failure} on ${t.id}`);
  if (pack.queue.length !== new Set(pack.queue).size) throw new Error(`${id}: duplicate queue ids`);
  fs.writeFileSync(path.join(out, `${id}.json`), JSON.stringify(pack));
  const kb = Math.round(fs.statSync(path.join(out, `${id}.json`)).size / 1024);
  console.log(`${id}: ${pack.traces.length} traces, ${(fails.length / pack.traces.length * 100).toFixed(1)}% fail; queue ${q.length} (${qf.length} fail) ${JSON.stringify(byType)} · ${kb} KB`);
}
