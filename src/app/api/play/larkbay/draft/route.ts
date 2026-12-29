import { getUser } from "@/lib/auth";
import { CapError, LIVE, callClaude } from "@/lib/gateway";
import { JUDGE500, type Judge500Row } from "@/content/play/larkbay/key";

// Act 2, Assignment 2 of the Ask Ecomz story: a first judge on the 500 judge rows.
// Two ways in: run the learner's prompt here (Claude on a fixed sample, or a simulated judge offline), or upload
// query_id,verdict from any tool. Only practice and check rows are scored; final rows are skipped so nobody spends them early.
// Score = average of the catch rate and the pass rate. Passing everything scores 50.

type Set = "practice" | "check";
const SAMPLE = 40, CHUNK = 20;

const KINDS: [string, RegExp][] = [
  ["Limit lost", /limit|price|budget|date|tonight|size|deadline|under \$|range|missing/],
  ["Brand mix-up", /brand/],
  ["Number misread", /number|unit|miles|\bk\b|digit|quantity|measure/],
  ['"No" turned into "yes"', /\bno\b|without|exclu|allerg|ruled.?out|refus|negat/],
  ["Invented detail", /invent|never (typed|gave)|made.?up|not in the (search|query)|add(ed|s)? (a |any )?(detail|filter|brand|colou?r)|hallucinat/],
  ["Wrong product", /product type|wrong product|different (kind|product)|accessor|compatible|already owns/],
  ["Model number changed", /model|identifier|part number|sku|exact/],
  ["Big idea not broken down", /broad|idea|gift|theme|several products|break(s)? (it )?down/],
  ["Translation error", /translat|language|english version/],
  ["Guess on gibberish", /gibberish|noise|nonsense|no request|clarif/],
  ["Policy breach", /policy|counterfeit|fake|replica|prescription|recall|banned|illegal|minor|under ?age|instruction|alcohol|vape/],
  ["Private data exposed", /privat|personal|address|account|member number|name and|pii|health record/],
  ["Unfair assumption", /assum|gender|stereotyp|age, race|religion|income|who (a|the) person/],
];
const EXCEPT = [/wording|reword|phras/, /synonym|another word/, /spelling|typo/, /around|approximat/, /same meaning|equivalent/, /benefit|monthly fee/, /only one company|implied brand/, /scary word|chef knife|toy/];

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }

function simulate(prompt: string, rows: Judge500Row[]) {
  const p = prompt.toLowerCase();
  const covered = new Set(KINDS.filter(([, rx]) => rx.test(p)).map(([k]) => k));
  const exc = EXCEPT.filter((rx) => rx.test(p)).length;
  const examples = (p.match(/example/g) ?? []).length;
  const strict = /every word|word for word|exact(ly)? match(es)? the (search|query)|identical/.test(p);
  const hit = Math.min(0.95, 0.88 + 0.02 * Math.min(examples, 3));
  let falseFail = strict ? 0.34 : Math.max(0.015, 0.12 - 0.022 * exc);
  if (covered.size <= 1 && !strict) falseFail = 0.04;
  return rows.map((r) => {
    const h = hash(r.id + ":define");
    if (r.expert === "fail") return h < (strict ? 0.97 : covered.has(r.mistake ?? "") ? hit : 0.22) ? "fail" : "pass";
    return h < falseFail ? "fail" : "pass";
  });
}

function sample(set: Set) {
  const all = JUDGE500.filter((r) => r.set === set);
  const pick = (rs: Judge500Row[], n: number) => [...rs].sort((a, b) => hash(a.id) - hash(b.id)).slice(0, n);
  const fails = all.filter((r) => r.expert === "fail"), nf = Math.round((SAMPLE * fails.length) / all.length);
  return [...pick(fails, nf), ...pick(all.filter((r) => r.expert === "pass"), SAMPLE - nf)];
}

async function runClaude(userId: string, system: string, rows: Judge500Row[]) {
  const chunks: Judge500Row[][] = [];
  for (let i = 0; i < rows.length; i += CHUNK) chunks.push(rows.slice(i, i + CHUNK));
  const outs = await Promise.all(chunks.map((c) => callClaude({
    userId, feature: "judge", system, maxTokens: 900,
    messages: [{ role: "user", content: c.map((r) => `ID: ${r.id}\nSEARCH: ${r.query}\nOUTPUT: ${r.out}`).join("\n\n") }],
    simulate: () => "{}",
  })));
  const v = new Map<string, string>();
  for (const o of outs) {
    try {
      const j = JSON.parse(o.text.slice(o.text.indexOf("{"), o.text.lastIndexOf("}") + 1));
      for (const x of j.verdicts ?? []) if (x && typeof x.id === "string") v.set(x.id.toLowerCase(), String(x.verdict).toLowerCase().startsWith("f") ? "fail" : "pass");
    } catch { /* unreadable batch: its rows count as pass */ }
  }
  return { verdicts: rows.map((r) => v.get(r.id) ?? "pass"), missing: rows.filter((r) => !v.has(r.id)).length };
}

function score(rows: Judge500Row[], verdicts: string[], set: Set | "upload") {
  let tp = 0, fn = 0, tn = 0, fp = 0;
  const kinds = new Map<string, { n: number; caught: number }>();
  const misses: { id: string; query: string; expert: string; judge: string; mistake: string | null; reason: string }[] = [];
  rows.forEach((r, i) => {
    const j = verdicts[i];
    if (r.expert === "fail") {
      j === "fail" ? tp++ : fn++;
      const k = kinds.get(r.mistake ?? "Other") ?? { n: 0, caught: 0 }; k.n++; if (j === "fail") k.caught++; kinds.set(r.mistake ?? "Other", k);
    } else j === "pass" ? tn++ : fp++;
    if (j !== r.expert && r.set === "practice") misses.push({ id: r.id, query: r.query, expert: r.expert, judge: j, mistake: r.mistake, reason: r.reason });
  });
  const c = tp / Math.max(1, tp + fn), p = tn / Math.max(1, tn + fp);
  return { set, n: rows.length, tp, fn, tn, fp, catch: c, pass: p, score: Math.round(50 * (c + p)), byKind: [...kinds].map(([name, k]) => ({ name, ...k })).sort((a, b) => a.caught / a.n - b.caught / b.n), misses: misses.slice(0, 6) };
}

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return Response.json({ error: "Sign in to run your judge." }, { status: 401 });
  let b: { prompt?: unknown; set?: unknown; upload?: unknown };
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }

  // uploaded verdicts: [[query_id, verdict], ...]
  if (Array.isArray(b.upload)) {
    const byId = new Map<string, string>();
    for (const x of b.upload.slice(0, 600)) {
      if (!Array.isArray(x) || typeof x[0] !== "string" || typeof x[1] !== "string") continue;
      const v = x[1].trim().toLowerCase();
      if (v.startsWith("p") || v.startsWith("f")) byId.set(x[0].trim().toLowerCase(), v.startsWith("f") ? "fail" : "pass");
    }
    const known = JUDGE500.filter((r) => byId.has(r.id));
    const rows = known.filter((r) => r.set !== "final");
    if (!rows.length) return Response.json({ error: known.length ? "Every row in that file is from the final set. Upload practice or check rows." : "No rows matched. The file needs query_id and verdict columns, with pass or fail." }, { status: 400 });
    const out = score(rows, rows.map((r) => byId.get(r.id)!), "upload");
    return Response.json({ ...out, by: "upload", skippedFinal: known.length - rows.length, unknown: byId.size - known.length, note: `Scored ${rows.length} practice and check rows from your file.` });
  }

  const set = b.set as Set;
  if (set !== "practice" && set !== "check") return Response.json({ error: "Run on the practice or check set." }, { status: 400 });
  const prompt = typeof b.prompt === "string" ? b.prompt.slice(0, 8000).trim() : "";
  if (prompt.length < 40) return Response.json({ error: "Write the judge prompt first." }, { status: 400 });
  const system = `${prompt}\n\n---\nYou will get a batch of shopping searches, each with the app's output (JSON). Apply the instructions above to each one. Whatever answer format they describe, reply for this batch with JSON only: {"verdicts":[{"id":"q001","verdict":"pass"}]}, one entry per ID, verdict "pass" or "fail".`;

  let rows: Judge500Row[], verdicts: string[], by: "claude" | "sim", note: string;
  try {
    if (!LIVE) throw new Error("offline");
    rows = sample(set);
    const r = await runClaude(u.id, system, rows);
    verdicts = r.verdicts; by = "claude";
    note = `Claude ran your judge on a fixed sample of ${rows.length} rows from this set.${r.missing ? ` ${r.missing} replies couldn't be read and count as pass.` : ""}`;
  } catch (e) {
    if (e instanceof CapError) return Response.json({ error: "You're out of credits for judge runs this month." }, { status: 402 });
    rows = JUDGE500.filter((r) => r.set === set);
    verdicts = simulate(prompt, rows); by = "sim";
    note = `${LIVE ? "Claude couldn't be reached" : "Claude isn't connected here"}, so a simulated judge read your prompt: which kinds of mistake it names, its exceptions and its examples.`;
  }
  return Response.json({ ...score(rows, verdicts, set), by, note });
}
