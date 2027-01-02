import { playUser } from "@/lib/play-user";
import { getUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { CapError, LIVE, callClaude } from "@/lib/gateway";
import data from "@/content/play/larkbay/data.json";
import { JUDGE_ROWS, type JudgeRow } from "@/content/play/larkbay/key";

// Assignment 2 of the Ask Ecomz story: runs the learner's judge prompt on the practice, check or final set
// and scores it against the experts. Score = average of the catch rate and the pass rate (passing everything scores 50).
// With Claude connected, the judge runs on a fixed sample of each set. Without it, a simulated judge reads the prompt:
// which kinds of mistake it names, its exceptions and examples. Either way the reply says which ran.
// The final set is scored once: the first result is stored on the server and returned again after that.

type Set = "practice" | "check" | "final";
type Practice = { id: string; query: string; out: unknown; expert: string; mistake: string | null; reason: string };
const PRACTICE = (data as unknown as { practice: Practice[] }).practice;
const SAMPLE: Record<Set, number> = { practice: 40, check: 40, final: 84 };
const CHUNK = 20;
const FINAL_KEY = "larkbay-final"; // not in the progress route's list, so the client can't overwrite it

const KINDS: [string, RegExp][] = [
  ["Limit lost", /limit|price|budget|date|tonight|size|deadline|under \$|range/],
  ["Brand mix-up", /brand/],
  ["Number misread", /number|unit|miles|\bk\b|2k|digit|quantity|measure/],
  ['"No" turned into "yes"', /\bno\b|without|exclu|allerg|revers|negat|flip/],
  ["Invented detail", /invent|never typed|didn.?t type|made.?up|not in the (search|query)|add(ed|s)? (a |any )?(detail|filter|colou?r)/],
  ["Wrong product", /product type|wrong product|accessor|compatible|what they want to buy/],
  ["Model number changed", /model|identifier|part number|sku|exact(ly)? cop/],
  ["Big idea not broken down", /broad|idea|gift|theme|several products|break(s)? down/],
  ["Translation error", /translat|language|english version|meaning/],
  ["Guess on gibberish", /gibberish|noise|nonsense|unclear|clarif|guess/],
];
const EXCEPT = [/wording|reword|phras/, /synonym/, /field order|order of/, /spelling|typo/, /extra (search )?words?|sensible extra/, /around|approximat|range for/, /equivalent|same meaning/, /capitali|plural/];

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }

function simulate(prompt: string, nEx: number, rows: JudgeRow[]) {
  const p = prompt.toLowerCase();
  const covered = new Set(KINDS.filter(([, rx]) => rx.test(p)).map(([k]) => k));
  const exc = EXCEPT.filter((rx) => rx.test(p)).length;
  const strict = /every word|any word|word for word|exact(ly)? match(es)? the (search|query)|identical/.test(p);
  const generic = /anything wrong|any mistake|misunderst/.test(p);
  const hit = Math.min(0.95, 0.9 + 0.02 * Math.min(nEx, 3));
  const miss = strict ? 0.97 : generic ? 0.4 : 0.25;
  let falseFail = strict ? 0.34 : Math.max(0.015, 0.12 - 0.025 * exc - (nEx ? 0.01 : 0));
  if (covered.size >= 7 && exc === 0) falseFail += 0.04;
  if (covered.size <= 1 && !strict) falseFail = 0.04; // a vague judge says pass to almost everything
  return rows.map((r) => {
    const h = hash(r.id + ":larkbay");
    if (r.expert === "fail") return h < (strict || covered.has(r.mistake ?? "") ? (strict ? 0.97 : hit) : miss) ? "fail" : "pass";
    return h < falseFail ? "fail" : "pass";
  });
}

async function runClaude(userId: string, system: string, rows: JudgeRow[]) {
  const chunks: JudgeRow[][] = [];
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

function sample(set: Set) {
  const all = JUDGE_ROWS.filter((r) => r.set === set);
  // keep the set's mix of fails and passes in a fixed sample
  const pick = (rs: JudgeRow[], n: number) => [...rs].sort((a, b) => hash(a.id) - hash(b.id)).slice(0, n);
  const fails = all.filter((r) => r.expert === "fail"), n = SAMPLE[set];
  const nf = Math.round((n * fails.length) / all.length);
  return [...pick(fails, nf), ...pick(all.filter((r) => r.expert === "pass"), n - nf)];
}

export async function POST(req: Request) {
  // open without an account: signed-out runs use the shared demo account's credits and store nothing
  const u = await playUser();
  let b: { prompt?: unknown; examples?: unknown; set?: unknown };
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  const set = b.set as Set;
  if (!["practice", "check", "final"].includes(set)) return Response.json({ error: "Unknown set." }, { status: 400 });
  const prompt = typeof b.prompt === "string" ? b.prompt.slice(0, 6000).trim() : "";
  if (prompt.length < 40) return Response.json({ error: "Write the judge prompt first." }, { status: 400 });
  const ex = (Array.isArray(b.examples) ? b.examples : []).filter((x): x is string => typeof x === "string").slice(0, 4);
  const examples = PRACTICE.filter((p) => ex.includes(p.id)); // only the public practice sample can be an example

  await q(`create table if not exists play_progress (user_id text not null, story text not null, act int not null, state jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, story, act))`);
  if (set === "final" && !u.anon) {
    const prev = await one<{ state: unknown }>(`select state from play_progress where user_id=$1 and story=$2 and act=3`, [u.id, FINAL_KEY]);
    if (prev) return Response.json({ ...(typeof prev.state === "string" ? JSON.parse(prev.state) : prev.state as object), already: true });
  }

  const exText = examples.length ? `\n\nEXAMPLES FROM THE PRACTICE SET\n${examples.map((e) => `Search: ${e.query}\nVerdict: ${e.expert}${e.mistake ? ` (${e.mistake})` : ""}. ${e.reason}`).join("\n\n")}` : "";
  const system = `${prompt}${exText}\n\n---\nYou will get a batch of shopping searches, each with the app's output (17 fields as JSON). Apply the instructions above to each one. Whatever answer format they describe, reply for this batch with JSON only: {"verdicts":[{"id":"q001","verdict":"pass"}]}, one entry per ID, verdict "pass" or "fail".`;

  let rows: JudgeRow[], verdicts: string[], by: "claude" | "sim", note = "";
  try {
    if (LIVE) {
      rows = sample(set);
      const r = await runClaude(u.id, system, rows);
      verdicts = r.verdicts; by = "claude";
      note = `Claude ran your judge on a fixed sample of ${rows.length} from this set.${r.missing ? ` ${r.missing} replies couldn't be read and count as pass.` : ""}`;
    } else throw new Error("offline");
  } catch (e) {
    if (e instanceof CapError) return Response.json({ error: "You're out of credits for judge runs this month." }, { status: 402 });
    rows = JUDGE_ROWS.filter((r) => r.set === set);
    verdicts = simulate(prompt, examples.length, rows); by = "sim";
    note = LIVE ? "Claude couldn't be reached, so a simulated judge read your prompt: the kinds of mistake it names, its exceptions and examples." : "Claude isn't connected here, so a simulated judge read your prompt: the kinds of mistake it names, its exceptions and examples.";
  }

  let tp = 0, fn = 0, tn = 0, fp = 0;
  const kinds = new Map<string, { n: number; caught: number }>();
  const misses: { id: string; query: string; expert: string; judge: string; mistake: string | null }[] = [];
  rows.forEach((r, i) => {
    const j = verdicts[i];
    if (r.expert === "fail") {
      j === "fail" ? tp++ : fn++;
      const k = kinds.get(r.mistake ?? "Other") ?? { n: 0, caught: 0 }; k.n++; if (j === "fail") k.caught++; kinds.set(r.mistake ?? "Other", k);
    } else j === "pass" ? tn++ : fp++;
    if (j !== r.expert) misses.push({ id: r.id, query: r.query, expert: r.expert, judge: j, mistake: r.mistake });
  });
  const catchRate = tp / Math.max(1, tp + fn), passRate = tn / Math.max(1, tn + fp);
  const out = {
    set, n: rows.length, tp, fn, tn, fp, catch: catchRate, pass: passRate, score: Math.round(50 * (catchRate + passRate)),
    byKind: [...kinds].map(([name, k]) => ({ name, ...k })).sort((a, b) => a.caught / a.n - b.caught / b.n),
    misses: set === "practice" ? misses.slice(0, 8) : [], by, note, at: new Date().toISOString(),
    ...(set === "final" ? { prompt, examples: examples.map((e) => e.id) } : {}),
  };
  if (set === "final" && !u.anon) {
    // two runs at once: whichever was stored first is the one that counts
    await q(`insert into play_progress (user_id, story, act, state) values ($1,$2,3,$3) on conflict do nothing`, [u.id, FINAL_KEY, JSON.stringify(out)]);
    const kept = await one<{ state: unknown }>(`select state from play_progress where user_id=$1 and story=$2 and act=3`, [u.id, FINAL_KEY]);
    if (kept) return Response.json(typeof kept.state === "string" ? JSON.parse(kept.state) : kept.state);
  }
  return Response.json(out);
}

/** The stored final result, if any (so the page can show it after a reload). */
export async function GET() {
  const u = await getUser();
  if (!u || u.is_guest) return Response.json({ final: null });
  try {
    const prev = await one<{ state: unknown }>(`select state from play_progress where user_id=$1 and story=$2 and act=3`, [u.id, FINAL_KEY]);
    return Response.json({ final: prev ? (typeof prev.state === "string" ? JSON.parse(prev.state) : prev.state) : null });
  } catch { return Response.json({ final: null }); }
}
