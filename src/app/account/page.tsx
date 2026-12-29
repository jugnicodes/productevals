import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import crypto from "node:crypto";
import AppShell from "@/components/AppShell";
import BillingBanner from "@/components/BillingBanner";
import AccountSections from "@/components/account/AccountSections";
import { requireUser, SESSION_COOKIE } from "@/lib/auth";
import { q } from "@/lib/db";
import { getBilling, STRIPE_LIVE } from "@/lib/billing";
import { getMeter } from "@/lib/gateway";
import { enabledProviders } from "@/lib/oauth";
import { MODELS } from "@/lib/plans";

export const metadata: Metadata = { title: "Account" };

export default async function Account({ searchParams }: { searchParams: Promise<{ checkout?: string; connected?: string; portal?: string }> }) {
  const sp = await searchParams;
  const u = await requireUser("/account");
  const t = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const mine = crypto.createHash("sha256").update(t).digest("hex");
  const [billing, meter, purchases, usage, sessions, oauth] = await Promise.all([
    getBilling(u.id),
    getMeter(u.id),
    q<{ id: string; kind: string; amount_usd: string; ref: string; refunded: boolean; created_at: string }>(`select * from purchases where user_id=$1 order by created_at desc limit 50`, [u.id]),
    q<{ feature: string; model: string; calls: number; credits: number; cost: string; sim: boolean }>(
      `select feature, model, count(*)::int calls, coalesce(sum(credits),0)::int credits, coalesce(sum(cost_usd),0) cost, bool_or(simulated) sim
         from usage_ledger where user_id=$1 and status='charged' and created_at >= date_trunc('month', now()) group by feature, model order by credits desc`, [u.id]),
    q<{ id: string; user_agent: string | null; created_at: string; expires_at: string }>(`select id, user_agent, created_at, expires_at from sessions where user_id=$1 and expires_at > now() order by created_at desc`, [u.id]),
    q<{ provider: string }>(`select provider from oauth_accounts where user_id=$1`, [u.id]),
  ]);
  void (await headers());
  const ser = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  return (
    <AppShell user={u} crumbs={[{ label: "Account" }]}>
      <BillingBanner userId={u.id} />
      {sp.checkout === "success" && <div className="notice good" role="status">Payment received. It can take a few seconds for Stripe to confirm. Refresh if your plan hasn't updated yet.</div>}
      {sp.connected && <div className="notice good" role="status">{sp.connected} is now connected to your account.</div>}
      <div className="col g4"><span className="lbl">Account</span><h1>Settings</h1></div>
      <AccountSections
        user={ser({ name: u.name, email: u.email, email_verified: u.email_verified, job_role: u.job_role, company: u.company, timezone: u.timezone, avatar_color: u.avatar_color, notify: u.notify, has_password: !!u.password_hash, plan: u.plan, role: u.role })}
        billing={billing}
        meter={meter}
        purchases={ser(purchases)}
        usage={ser(usage).map((r) => ({ ...r, modelLabel: MODELS[r.model as keyof typeof MODELS]?.label ?? r.model }))}
        sessions={ser(sessions).map((s) => ({ ...s, current: s.id === mine }))}
        oauth={oauth.map((o) => o.provider)}
        providers={enabledProviders()}
        stripeLive={STRIPE_LIVE}
        simPortal={sp.portal === "sim"}
      />
    </AppShell>
  );
}
