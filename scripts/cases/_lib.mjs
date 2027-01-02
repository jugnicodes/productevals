// Shared helpers for case builders. Deterministic: every builder gets a seeded RNG.

export function rng(seed = 20261221) {
  let s = seed >>> 0;
  const next = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
  return r;
}

export const pad = (n, w = 3) => String(n).padStart(w, "0");
export const j = (o) => JSON.stringify(o, null, 1).replace(/\n\s*/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]").replace(/\{ /g, "{").replace(/ \}/g, "}");
export const money = (x) => `$${x.toFixed(x >= 100 ? 0 : 2)}`;
export const clip = (s, n) => (s && s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s ?? "");

/**
 * Plant failures at known rates. `plan` maps failure id → count. Eligible(trace, failureId) says
 * whether a record can carry that failure. Returns Map(index → failureId).
 */
export function plant(records, plan, eligible, r) {
  const out = new Map();
  const order = r.shuffle(records.map((_, i) => i));
  for (const [fid, count] of Object.entries(plan)) {
    let placed = 0;
    for (const i of order) {
      if (placed >= count) break;
      if (out.has(i)) continue;
      if (!eligible(records[i], fid)) continue;
      out.set(i, fid);
      placed++;
    }
  }
  return out;
}

/**
 * Choose the 60-trace labeling queue: all failure types represented, failure share ≈ target,
 * spread across slices, shuffled with the seed.
 */
export function chooseQueue(traces, r, { size = 60, failShare = 0.37 } = {}) {
  const fails = traces.filter((t) => t.gold.verdict === "fail");
  const passes = traces.filter((t) => t.gold.verdict === "pass");
  const byType = new Map();
  for (const t of fails) {
    const k = t.gold.failure;
    if (!byType.has(k)) byType.set(k, []);
    byType.get(k).push(t);
  }
  const nFail = Math.round(size * failShare);
  const chosen = [];
  const types = [...byType.keys()];
  let k = 0;
  while (chosen.length < nFail && types.some((t) => byType.get(t).length)) {
    const list = byType.get(types[k % types.length]);
    if (list.length) chosen.push(list.splice(Math.floor(r.next() * list.length), 1)[0]);
    k++;
  }
  const ps = r.shuffle(passes).slice(0, size - chosen.length);
  return r.shuffle([...chosen, ...ps]).map((t) => t.id);
}

/** Wilson-free simple CI helper used when writing briefs. */
export const ci95 = (p, n) => 1.96 * Math.sqrt((p * (1 - p)) / Math.max(1, n));
