import "server-only";
import crypto from "node:crypto";
import { q, one, id } from "./db";
import { notify, audit } from "./notify";
import { PRICES } from "./plans";

/**
 * Billing. Stripe is the source of truth; webhooks are the ONLY thing that changes users.plan.
 *
 * With STRIPE_SECRET_KEY set, checkout and the customer portal are real Stripe sessions.
 * Without it, a clearly labeled test-mode simulator builds the same events Stripe would send,
 * signs them with the webhook secret, and posts them to /api/stripe/webhook, so the exact same
 * handler (handleStripeEvent) runs in both modes.
 */

export const STRIPE_LIVE = !!process.env.STRIPE_SECRET_KEY;
export const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || "whsec_local_simulator_evals_lab";
export const TRIAL_DAYS = 7;
export const GRACE_DAYS = 7;
export const TOPUP_CREDITS = PRICES.topup.credits;

export type CheckoutKind = "pro_monthly" | "pro_yearly" | "topup" | "call";
export const KIND_LABEL: Record<CheckoutKind, string> = {
  pro_monthly: "Evals Lab Pro · monthly",
  pro_yearly: "Evals Lab Pro · yearly",
  topup: "Token top-up · 1,500 credits",
  call: "1:1 mentor call · 45 min",
};
export const KIND_USD: Record<CheckoutKind, number> = {
  pro_monthly: PRICES.pro_monthly.usd,
  pro_yearly: PRICES.pro_yearly.usd,
  topup: PRICES.topup.usd,
  call: 79,
};

// ---------- signatures ----------
export function signPayload(payload: string, secret = WEBHOOK_SECRET, t = Math.floor(Date.now() / 1000)) {
  const v1 = crypto.createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return `t=${t},v1=${v1}`;
}

export function verifySignature(payload: string, header: string | null, secret = WEBHOOK_SECRET, toleranceSec = 300): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((kv) => {
      const i = kv.indexOf("=");
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  ) as Record<string, string>;
  const t = Number(parts.t);
  const sigs = header.split(",").filter((p) => p.trim().startsWith("v1=")).map((p) => p.trim().slice(3));
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const want = crypto.createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return sigs.some((s) => s.length === want.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(want)));
}

// ---------- simulator storage ----------
let simReady = false;
export async function ensureSimTables() {
  if (simReady) return;
  await q(`create table if not exists sim_checkouts (
    id text primary key, user_id text not null references users(id) on delete cascade,
    kind text not null, coupon text, amount_usd numeric(10,2) not null, status text not null default 'open',
    created_at timestamptz not null default now()
  )`);
  simReady = true;
}

export async function couponPercent(code?: string | null): Promise<number> {
  if (!code) return 0;
  const c = await one<{ percent_off: number }>(`select percent_off from coupons where upper(code)=upper($1) and active`, [code.trim()]);
  return c?.percent_off ?? 0;
}

// ---------- Stripe REST (form-encoded, no SDK) ----------
function form(obj: Record<string, unknown>, prefix = "", out: string[] = []): string {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") form(v as Record<string, unknown>, key, out);
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out.join("&");
}

export async function stripe<T = any>(path: string, params: Record<string, unknown> = {}, method = "POST"): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : form(params),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? `Stripe error ${res.status}`);
  return data as T;
}

const PRICE_ENV: Record<CheckoutKind, string | undefined> = {
  pro_monthly: process.env.STRIPE_PRICE_PRO_MONTHLY,
  pro_yearly: process.env.STRIPE_PRICE_PRO_YEARLY,
  topup: process.env.STRIPE_PRICE_TOPUP,
  call: process.env.STRIPE_PRICE_CALL,
};

/** Returns the URL to send the browser to. */
export async function createCheckout(opts: { userId: string; email: string | null; kind: CheckoutKind; coupon?: string | null; origin: string }): Promise<string> {
  const { userId, email, kind, origin } = opts;
  const sub = kind === "pro_monthly" || kind === "pro_yearly";
  if (STRIPE_LIVE) {
    const existing = await one<{ customer_id: string | null }>(`select customer_id from subscriptions where user_id=$1`, [userId]);
    const price = PRICE_ENV[kind];
    const line = price
      ? { price, quantity: 1 }
      : {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: KIND_USD[kind] * 100,
            product_data: { name: KIND_LABEL[kind] },
            ...(sub ? { recurring: { interval: kind === "pro_yearly" ? "year" : "month" } } : {}),
          },
        };
    const session = await stripe<{ url: string }>("checkout/sessions", {
      mode: sub ? "subscription" : "payment",
      success_url: `${origin}/account?checkout=success#billing`,
      cancel_url: `${origin}/pricing?checkout=cancelled`,
      client_reference_id: userId,
      customer: existing?.customer_id ?? undefined,
      customer_email: existing?.customer_id ? undefined : email ?? undefined,
      allow_promotion_codes: "true",
      automatic_tax: { enabled: "true" },
      line_items: { 0: line },
      metadata: { userId, kind },
      ...(sub ? { subscription_data: { trial_period_days: TRIAL_DAYS, metadata: { userId, kind } } } : { payment_intent_data: { metadata: { userId, kind } } }),
    });
    return session.url;
  }
  await ensureSimTables();
  const pct = await couponPercent(opts.coupon);
  const amount = Math.round(KIND_USD[kind] * (100 - pct)) / 100;
  const sid = id("cs_sim_");
  await q(`insert into sim_checkouts (id,user_id,kind,coupon,amount_usd) values ($1,$2,$3,$4,$5)`, [sid, userId, kind, pct ? opts.coupon : null, amount]);
  return `/checkout/sim?session=${sid}`;
}

export async function createPortal(userId: string, origin: string): Promise<string> {
  if (STRIPE_LIVE) {
    const s = await one<{ customer_id: string | null }>(`select customer_id from subscriptions where user_id=$1`, [userId]);
    if (s?.customer_id) {
      const p = await stripe<{ url: string }>("billing_portal/sessions", { customer: s.customer_id, return_url: `${origin}/account#billing` });
      return p.url;
    }
  }
  return "/account?portal=sim#billing";
}

// ---------- the one event handler ----------
export interface StripeEvent { id: string; type: string; data: { object: any }; created?: number }

async function userFor(obj: any): Promise<string | null> {
  const uid = obj?.metadata?.userId ?? obj?.client_reference_id ?? obj?.subscription_details?.metadata?.userId;
  if (uid) {
    const u = await one<{ id: string }>(`select id from users where id=$1`, [uid]);
    if (u) return u.id;
  }
  const cust = typeof obj?.customer === "string" ? obj.customer : obj?.customer?.id;
  if (cust) {
    const s = await one<{ user_id: string }>(`select user_id from subscriptions where customer_id=$1`, [cust]);
    if (s) return s.user_id;
  }
  return null;
}

const ts = (sec?: number | null) => (sec ? new Date(sec * 1000).toISOString() : null);

async function setPlan(userId: string, plan: "free" | "pro", why: string) {
  const before = await one<{ plan: string }>(`select plan from users where id=$1`, [userId]);
  if (before?.plan === plan) return;
  await q(`update users set plan=$2 where id=$1`, [userId, plan]);
  await audit(null, "plan.change", userId, { from: before?.plan, to: plan, why });
}

async function upsertSubscription(userId: string, sub: any) {
  const interval = sub.items?.data?.[0]?.price?.recurring?.interval ?? sub.plan?.interval ?? (sub.metadata?.kind === "pro_yearly" ? "year" : "month");
  const amount = (sub.items?.data?.[0]?.price?.unit_amount ?? (interval === "year" ? 24900 : 2900)) / 100;
  const cust = typeof sub.customer === "string" ? sub.customer : sub.customer?.id ?? null;
  await q(
    `insert into subscriptions (user_id, customer_id, subscription_id, plan, interval, status, current_period_end, cancel_at_period_end, amount_usd, updated_at)
     values ($1,$2,$3,'pro',$4,$5,$6,$7,$8, now())
     on conflict (user_id) do update set customer_id=coalesce(excluded.customer_id, subscriptions.customer_id), subscription_id=excluded.subscription_id,
       interval=excluded.interval, status=excluded.status, current_period_end=excluded.current_period_end,
       cancel_at_period_end=excluded.cancel_at_period_end, amount_usd=excluded.amount_usd, updated_at=now()`,
    [userId, cust, sub.id, interval, sub.status, ts(sub.current_period_end ?? sub.trial_end), !!sub.cancel_at_period_end, amount],
  );
  if (sub.status === "active" || sub.status === "trialing") {
    await q(`update subscriptions set grace_until=null where user_id=$1`, [userId]);
    await setPlan(userId, "pro", `subscription ${sub.status}`);
  } else if (sub.status === "past_due") {
    await q(`update subscriptions set grace_until=coalesce(grace_until, now() + interval '${GRACE_DAYS} days') where user_id=$1`, [userId]);
    // Pro stays on during grace
  } else if (sub.status === "canceled" || sub.status === "unpaid" || sub.status === "incomplete_expired") {
    await setPlan(userId, "free", `subscription ${sub.status}`);
  }
}

/** Returns "processed" | "duplicate" | "ignored". Idempotent by event id. */
export async function handleStripeEvent(ev: StripeEvent): Promise<"processed" | "duplicate" | "ignored"> {
  const ins = await q(`insert into stripe_events (id,type,payload) values ($1,$2,$3) on conflict (id) do nothing returning id`, [ev.id, ev.type, JSON.stringify(ev)]);
  if (!ins.length) return "duplicate";
  const obj = ev.data?.object ?? {};
  const userId = await userFor(obj);
  if (!userId) return "ignored";

  switch (ev.type) {
    case "checkout.session.completed": {
      const kind = obj.metadata?.kind as CheckoutKind | undefined;
      const paid = (obj.amount_total ?? 0) / 100;
      const cust = typeof obj.customer === "string" ? obj.customer : null;
      if (cust && obj.mode === "subscription") {
        await q(
          `insert into subscriptions (user_id, customer_id, status) values ($1,$2,'incomplete') on conflict (user_id) do update set customer_id=excluded.customer_id`,
          [userId, cust],
        );
      }
      if (kind === "topup") {
        await q(`insert into top_ups (id,user_id,credits,source) values ($1,$2,$3,'purchase')`, [id("tu_"), userId, TOPUP_CREDITS]);
        await q(`insert into purchases (id,user_id,kind,amount_usd,ref) values ($1,$2,'topup',$3,$4)`, [id("p_"), userId, paid, obj.id]);
        await notify(userId, { kind: "billing", title: "Top-up added", body: `${TOPUP_CREDITS.toLocaleString()} credits added to this month's allowance.`, href: "/account#tokens" });
      } else if (kind === "call") {
        await q(`insert into purchases (id,user_id,kind,amount_usd,ref) values ($1,$2,'call',$3,$4)`, [id("p_"), userId, paid, obj.id]);
        await notify(userId, { kind: "billing", title: "Mentor call purchased", body: "Pick a time that suits you.", href: "/calls" });
      } else if (obj.mode === "subscription" && obj.subscription && typeof obj.subscription === "object") {
        await upsertSubscription(userId, obj.subscription);
      }
      return "processed";
    }
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const prev = await one<{ status: string }>(`select status from subscriptions where user_id=$1`, [userId]);
      await upsertSubscription(userId, obj);
      if (ev.type === "customer.subscription.created") {
        await notify(userId, {
          kind: "billing",
          title: obj.status === "trialing" ? "Your 7-day Pro trial has started" : "Welcome to Pro",
          body: "All ten cases, Build Studio with Claude, unlimited doubts and a mentor call each month are unlocked.",
          href: "/home",
          email: true,
        });
      } else if (obj.cancel_at_period_end && prev?.status !== "canceled") {
        await notify(userId, { kind: "billing", title: "Pro will end at the period end", body: "You keep Pro until then. Your work is never deleted.", href: "/account#billing" });
      }
      return "processed";
    }
    case "customer.subscription.deleted": {
      await q(`update subscriptions set status='canceled', cancel_at_period_end=false, grace_until=null, updated_at=now() where user_id=$1`, [userId]);
      await setPlan(userId, "free", "subscription deleted");
      await notify(userId, { kind: "billing", title: "You're on the Free plan now", body: "Pro work is locked, never deleted. Resubscribe any time to pick it up where you left it.", href: "/pricing", email: true });
      return "processed";
    }
    case "invoice.paid": {
      const amount = (obj.amount_paid ?? 0) / 100;
      if (amount > 0) {
        await q(`insert into purchases (id,user_id,kind,amount_usd,ref) values ($1,$2,'subscription',$3,$4)`, [id("p_"), userId, amount, obj.id]);
      }
      await q(`update subscriptions set status=case when status in ('past_due','incomplete') then 'active' else status end, grace_until=null, updated_at=now() where user_id=$1`, [userId]);
      const s = await one<{ status: string }>(`select status from subscriptions where user_id=$1`, [userId]);
      if (s && (s.status === "active" || s.status === "trialing")) await setPlan(userId, "pro", "invoice paid");
      return "processed";
    }
    case "invoice.payment_failed": {
      await q(
        `update subscriptions set status='past_due', grace_until=coalesce(grace_until, now() + interval '${GRACE_DAYS} days'), updated_at=now() where user_id=$1`,
        [userId],
      );
      await notify(userId, {
        kind: "billing",
        title: "Payment failed",
        body: `We couldn't charge your card. Pro stays on for ${GRACE_DAYS} days, then your plan returns to Free. Your work is never deleted, only locked.`,
        href: "/account#billing",
        email: true,
      });
      return "processed";
    }
    default:
      return "ignored";
  }
}

// ---------- simulator: build the events Stripe would send ----------
export function simEvent(type: string, object: any): StripeEvent {
  return { id: id("evt_sim_"), type, created: Math.floor(Date.now() / 1000), data: { object } };
}

export function simSubscription(userId: string, kind: "pro_monthly" | "pro_yearly", over: Partial<Record<string, any>> = {}) {
  const now = Math.floor(Date.now() / 1000);
  const year = kind === "pro_yearly";
  return {
    id: `sub_sim_${userId}`,
    object: "subscription",
    customer: `cus_sim_${userId}`,
    status: "trialing",
    trial_end: now + TRIAL_DAYS * 86400,
    current_period_end: now + TRIAL_DAYS * 86400,
    cancel_at_period_end: false,
    metadata: { userId, kind },
    items: { data: [{ price: { unit_amount: year ? 24900 : 2900, recurring: { interval: year ? "year" : "month" } } }] },
    ...over,
  };
}

/** Post a signed event to our own webhook endpoint (same code path as real Stripe). */
export async function postSignedEvent(origin: string, ev: StripeEvent) {
  const payload = JSON.stringify(ev);
  const res = await fetch(`${origin}/api/stripe/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Stripe-Signature": signPayload(payload) },
    body: payload,
  });
  if (!res.ok) throw new Error(`webhook rejected (${res.status})`);
  return res.json();
}

/**
 * Grace expiry: a past_due subscription whose 7-day grace has run out becomes canceled.
 * With live Stripe, Stripe's own dunning sends customer.subscription.deleted; in simulator mode
 * we emit that event ourselves so the plan still changes only through the webhook handler.
 */
export async function expireGrace(userId: string, origin: string) {
  const s = await one<{ status: string; grace_until: string | null; subscription_id: string | null }>(
    `select status, grace_until, subscription_id from subscriptions where user_id=$1`,
    [userId],
  );
  if (!s || s.status !== "past_due" || !s.grace_until || new Date(s.grace_until) > new Date()) return;
  if (STRIPE_LIVE) return;
  await postSignedEvent(origin, simEvent("customer.subscription.deleted", { id: s.subscription_id, customer: `cus_sim_${userId}`, status: "canceled", metadata: { userId } })).catch(() => {});
}

export interface BillingState {
  plan: string;
  status: string | null;
  interval: string | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  graceUntil: string | null;
  amount: number;
  live: boolean;
}

export async function getBilling(userId: string): Promise<BillingState> {
  const u = await one<{ plan: string }>(`select plan from users where id=$1`, [userId]);
  const s = await one<any>(`select * from subscriptions where user_id=$1`, [userId]);
  return {
    plan: u?.plan ?? "free",
    status: s?.status ?? null,
    interval: s?.interval ?? null,
    periodEnd: s?.current_period_end ? new Date(s.current_period_end).toISOString() : null,
    cancelAtPeriodEnd: !!s?.cancel_at_period_end,
    graceUntil: s?.grace_until ? new Date(s.grace_until).toISOString() : null,
    amount: Number(s?.amount_usd ?? 0),
    live: STRIPE_LIVE,
  };
}

export function originOf(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return host ? `${proto}://${host}` : process.env.APP_URL ?? "http://localhost:3100";
}
