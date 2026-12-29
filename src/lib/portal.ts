import "server-only";
import { q, one } from "./db";

export async function mrr(): Promise<number> {
  const r = await one<{ v: string }>(
    `select coalesce(sum(case when interval='year' then amount_usd/12 when interval='grant' then 0 else amount_usd end),0) v
       from subscriptions where status in ('active','past_due','trialing') and plan='pro'`,
  );
  return Number(r?.v ?? 0);
}

export async function churn30(): Promise<{ rate: number; canceled: number; base: number }> {
  const r = await one<{ c: number; a: number }>(
    `select count(*) filter (where status='canceled' and updated_at > now() - interval '30 days')::int c,
            count(*) filter (where status in ('active','past_due','trialing'))::int a
       from subscriptions where interval <> 'grant'`,
  );
  const c = r?.c ?? 0, a = r?.a ?? 0;
  return { rate: a + c ? c / (a + c) : 0, canceled: c, base: a + c };
}

export async function spend(range: "today" | "month" | "all"): Promise<number> {
  const where = range === "today" ? "created_at >= date_trunc('day', now())" : range === "month" ? "created_at >= date_trunc('month', now())" : "true";
  const r = await one<{ v: string }>(`select coalesce(sum(cost_usd),0) v from usage_ledger where status='charged' and ${where}`);
  return Number(r?.v ?? 0);
}

export async function doubtSla() {
  const r = await one<{ open: number; oldest_h: number | null; over24: number; over48: number; total30: number; within48: number }>(
    `with firsts as (
       select d.id, d.created_at, d.status,
         (select min(m.created_at) from doubt_messages m join users u on u.id=m.author_id where m.doubt_id=d.id and u.role in ('mentor','admin')) first_reply
       from doubts d)
     select
       count(*) filter (where status='open')::int open,
       max(extract(epoch from now()-created_at)/3600) filter (where status='open') oldest_h,
       count(*) filter (where status='open' and created_at < now()-interval '24 hours')::int over24,
       count(*) filter (where status='open' and created_at < now()-interval '48 hours')::int over48,
       count(*) filter (where created_at > now()-interval '30 days' and (first_reply is not null or created_at < now()-interval '48 hours'))::int total30,
       count(*) filter (where created_at > now()-interval '30 days' and first_reply is not null and first_reply - created_at <= interval '48 hours')::int within48
     from firsts`,
  );
  return {
    open: r?.open ?? 0,
    oldestH: r?.oldest_h ? Number(r.oldest_h) : 0,
    over24: r?.over24 ?? 0,
    over48: r?.over48 ?? 0,
    pctWithin48: r && r.total30 ? r.within48 / r.total30 : null,
  };
}

/** Per-user cost this month vs what they pay per month (subscription monthly equivalent + one-off purchases this month). */
export async function costVsRevenue(limit = 50) {
  return q<{ id: string; name: string; email: string | null; plan: string; demo: boolean; cost: string; revenue: string; calls: number }>(
    `select u.id, u.name, u.email, u.plan, u.demo,
       coalesce((select sum(cost_usd) from usage_ledger l where l.user_id=u.id and l.status='charged' and l.created_at >= date_trunc('month', now())),0) cost,
       coalesce((select case when s.interval='year' then s.amount_usd/12 when s.interval='grant' then 0 else s.amount_usd end
                   from subscriptions s where s.user_id=u.id and s.status in ('active','past_due','trialing')),0)
       + coalesce((select sum(amount_usd) from purchases p where p.user_id=u.id and not p.refunded and p.kind <> 'subscription' and p.created_at >= date_trunc('month', now())),0) revenue,
       (select count(*)::int from usage_ledger l where l.user_id=u.id and l.created_at >= date_trunc('month', now())) calls
     from users u where not u.is_guest
     order by cost desc limit $1`,
    [limit],
  );
}

export async function getSetting<T = unknown>(key: string, fallback: T): Promise<T> {
  const r = await one<{ value: any }>(`select value from settings where key=$1`, [key]);
  return (r?.value ?? fallback) as T;
}

/**
 * Email admins once a month when model spend passes the alert threshold.
 * Called from portal page loads (the gateway itself is owned elsewhere).
 */
export async function maybeSpendAlert() {
  const { sendMail, notify } = await import("./notify");
  const limit = Number(await getSetting<string>("spend_alert_usd", "50"));
  const month = await spend("month");
  if (!(limit > 0) || month <= limit) return;
  const key = `spend_alert_sent_${new Date().toISOString().slice(0, 7)}`;
  const sent = await one(`select 1 from settings where key=$1`, [key]);
  if (sent) return;
  await q(`insert into settings (key,value) values ($1,'true') on conflict do nothing`, [key]);
  const admins = await q<{ id: string; email: string | null }>(`select id, email from users where role='admin'`);
  for (const a of admins) {
    await notify(a.id, { kind: "billing", title: `Model spend passed $${limit}`, body: `This month: $${month.toFixed(2)}.`, href: "/admin/tokens" });
    if (a.email) await sendMail(a.email, `Evals Lab: model spend passed $${limit} this month`, `Model spend this month is $${month.toFixed(2)}. Review top spenders and caps: ${process.env.APP_URL ?? "http://localhost:3100"}/admin/tokens`, "billing");
  }
}
