import "server-only";
import { q, one } from "./db";

/** Mentor office hours: weekdays, 10:00–19:00 Asia/Kolkata (04:30–13:30 UTC), 30-minute slots, next 14 days. */
export async function openSlots(days = 14): Promise<string[]> {
  const booked = new Set(
    (await q<{ starts_at: string }>(`select starts_at from calls where status='booked' and starts_at > now()`)).map((r) => new Date(r.starts_at).toISOString()),
  );
  const out: string[] = [];
  const now = Date.now() + 12 * 3600 * 1000; // book at least 12 h ahead
  const base = new Date();
  for (let d = 0; d <= days; d++) {
    const day = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate() + d));
    const dow = day.getUTCDay();
    if (dow === 0 || dow === 6) continue;
    for (let m = 4 * 60 + 30; m <= 13 * 60; m += 30) {
      const t = new Date(day.getTime() + m * 60000);
      if (t.getTime() < now) continue;
      const iso = t.toISOString();
      if (!booked.has(iso)) out.push(iso);
    }
  }
  return out;
}

export async function callAllowance(userId: string, plan: string) {
  const paidBought = (await one<{ n: number }>(`select count(*)::int n from purchases where user_id=$1 and kind='call' and not refunded`, [userId]))?.n ?? 0;
  const paidUsed = (await one<{ n: number }>(`select count(*)::int n from calls where user_id=$1 and paid and status<>'cancelled'`, [userId]))?.n ?? 0;
  const includedUsed = (await one<{ n: number }>(
    `select count(*)::int n from calls where user_id=$1 and not paid and status<>'cancelled' and starts_at >= date_trunc('month', now()) and starts_at < date_trunc('month', now()) + interval '1 month'`,
    [userId],
  ))?.n ?? 0;
  const included = plan === "pro" ? 1 : 0;
  return { included, includedLeft: Math.max(0, included - includedUsed), paidLeft: Math.max(0, paidBought - paidUsed) };
}
