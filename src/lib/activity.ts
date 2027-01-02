import "server-only";
import { q, one, id } from "./db";
import { PLANS } from "./plans";

/**
 * Streaks count days with at least one qualifying action, in the learner's own timezone:
 * a submitted station, 10 labeled traces, a Daily Trace, a passed review, or a tutor question.
 * Logging in alone never counts.
 */
export type ActivityKind = "station" | "labels10" | "daily" | "review" | "tutor" | "solved" | "build" | "doubt";

export function localDay(tz: string, d = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}
const addDays = (day: string, n: number) => {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export async function recordActivity(userId: string, kind: ActivityKind, ref = "") {
  const u = await one<{ timezone: string }>("select timezone from users where id=$1", [userId]);
  const day = localDay(u?.timezone ?? "UTC");
  await q(`insert into activity (id,user_id,kind,ref,local_day) values ($1,$2,$3,$4,$5)`, [id("ac_"), userId, kind, ref, day]);
}

/** Counts labels saved today; every 10th label is one qualifying action. */
export async function maybeLabelMilestone(userId: string, caseId: string) {
  const u = await one<{ timezone: string }>("select timezone from users where id=$1", [userId]);
  const day = localDay(u?.timezone ?? "UTC");
  const r = await one<{ n: number }>(
    `select count(*)::int n from labels where user_id=$1 and (updated_at at time zone $2)::date = $3::date`,
    [userId, u?.timezone ?? "UTC", day],
  );
  const done = await one<{ n: number }>(`select count(*)::int n from activity where user_id=$1 and kind='labels10' and local_day=$2`, [userId, day]);
  if (r && done && Math.floor(r.n / 10) > done.n) await recordActivity(userId, "labels10", caseId);
}

export interface StreakInfo {
  current: number;
  longest: number;
  today: boolean;
  freezesLeft: number;
  freezesPerWeek: number;
  usedFreezes: string[];
  heat: { day: string; n: number; kinds: Record<string, number> }[];
  totalActions: number;
  milestone: number | null;
}

/**
 * Walks back from today. A missed day is covered by a freeze if one is left for that ISO week
 * (1 a week on Free, 2 on Pro) — freezes are applied automatically and remembered.
 */
export async function getStreak(userId: string): Promise<StreakInfo> {
  const u = await one<{ timezone: string; plan: string }>("select timezone, plan from users where id=$1", [userId]);
  const tz = u?.timezone ?? "UTC";
  const perWeek = u?.plan === "pro" ? PLANS.pro.freezesPerWeek : PLANS.free.freezesPerWeek;
  const today = localDay(tz);
  const from = addDays(today, -370);
  const rows = await q<{ local_day: string | Date; kind: string; n: number }>(
    `select local_day, kind, count(*)::int n from activity where user_id=$1 and local_day >= $2 group by local_day, kind`,
    [userId, from],
  );
  const byDay = new Map<string, Record<string, number>>();
  for (const r of rows) {
    const d = typeof r.local_day === "string" ? r.local_day.slice(0, 10) : r.local_day.toISOString().slice(0, 10);
    const m = byDay.get(d) ?? {};
    m[r.kind] = (m[r.kind] ?? 0) + r.n;
    byDay.set(d, m);
  }
  const fz = await q<{ day: string | Date }>(`select day from freezes where user_id=$1`, [userId]);
  const frozen = new Set(fz.map((f) => (typeof f.day === "string" ? f.day.slice(0, 10) : f.day.toISOString().slice(0, 10))));

  const weekKey = (day: string) => {
    const d = new Date(day + "T00:00:00Z");
    const dow = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - dow);
    return d.toISOString().slice(0, 10);
  };
  const usedPerWeek = new Map<string, number>();
  for (const f of frozen) usedPerWeek.set(weekKey(f), (usedPerWeek.get(weekKey(f)) ?? 0) + 1);

  const active = (d: string) => byDay.has(d);
  const todayActive = active(today);
  // current streak: start from today if active, else yesterday (today isn't over yet)
  let cur = 0;
  let d = todayActive ? today : addDays(today, -1);
  const newFreezes: string[] = [];
  for (let i = 0; i < 400; i++) {
    if (active(d)) { cur++; d = addDays(d, -1); continue; }
    if (frozen.has(d)) { d = addDays(d, -1); continue; }
    // can we spend a freeze? only if the streak continues before this gap
    const wk = weekKey(d);
    const prevActive = active(addDays(d, -1)) || frozen.has(addDays(d, -1));
    if (cur > 0 && prevActive && (usedPerWeek.get(wk) ?? 0) < perWeek) {
      usedPerWeek.set(wk, (usedPerWeek.get(wk) ?? 0) + 1);
      frozen.add(d);
      newFreezes.push(d);
      d = addDays(d, -1);
      continue;
    }
    break;
  }
  for (const f of newFreezes) await q(`insert into freezes (user_id, day) values ($1,$2) on conflict do nothing`, [userId, f]);

  // longest streak over the window
  let longest = 0, run = 0;
  for (let i = 370; i >= 0; i--) {
    const day = addDays(today, -i);
    if (active(day)) { run++; longest = Math.max(longest, run); }
    else if (frozen.has(day)) { /* bridge */ }
    else run = 0;
  }
  longest = Math.max(longest, cur);

  const heat: StreakInfo["heat"] = [];
  // 53 columns x 7 rows ending this week (Sun..Sat)
  const t = new Date(today + "T00:00:00Z");
  const end = addDays(today, 6 - t.getUTCDay());
  for (let i = 52 * 7 + 6; i >= 0; i--) {
    const day = addDays(end, -i);
    const kinds = byDay.get(day) ?? {};
    heat.push({ day, n: Object.values(kinds).reduce((a, b) => a + b, 0), kinds });
  }
  const thisWeekUsed = usedPerWeek.get(weekKey(today)) ?? 0;
  const milestone = [100, 30, 7].find((m) => cur === m) ?? null;
  return {
    current: cur,
    longest,
    today: todayActive,
    freezesLeft: Math.max(0, perWeek - thisWeekUsed),
    freezesPerWeek: perWeek,
    usedFreezes: [...frozen].sort(),
    heat,
    totalActions: rows.reduce((a, r) => a + r.n, 0),
    milestone,
  };
}
