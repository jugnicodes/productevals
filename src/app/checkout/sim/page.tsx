import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { KIND_LABEL, KIND_USD, STRIPE_LIVE, TRIAL_DAYS, ensureSimTables, type CheckoutKind } from "@/lib/billing";
import SimPay from "@/components/billing/SimPay";

export const metadata: Metadata = { title: "Checkout (test mode)" };

export default async function SimCheckout({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  if (STRIPE_LIVE) notFound();
  const { session } = await searchParams;
  const u = await getUser();
  if (!u || u.is_guest) redirect("/signin?next=/pricing");
  await ensureSimTables();
  const s = await one<{ id: string; user_id: string; kind: CheckoutKind; coupon: string | null; amount_usd: string; status: string }>(`select * from sim_checkouts where id=$1`, [session ?? ""]);
  if (!s || s.user_id !== u.id) notFound();
  const sub = s.kind === "pro_monthly" || s.kind === "pro_yearly";
  const amount = Number(s.amount_usd);
  const trialEnd = new Date(Date.now() + TRIAL_DAYS * 86400e3).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <div style={{ minHeight: "100vh", background: "#fff" }}>
      <div style={{ background: "var(--warn-bg)", color: "var(--warn-ink)", padding: "8px 16px", textAlign: "center", fontSize: 13, fontWeight: 600 }}>
        TEST MODE · Simulated Stripe Checkout. No card is charged. Set STRIPE_SECRET_KEY to use real Stripe Checkout.
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", minHeight: "calc(100vh - 36px)" }}>
        <section style={{ flex: "1 1 380px", background: "var(--paper)", padding: "48px 6vw" }} className="col g24">
          <div className="row"><Link href="/pricing" className="btn ghost sm" aria-label="Back to pricing"><Icon name="back" /></Link><Logo href="/pricing" /></div>
          <div className="col g4">
            <span className="mut">{KIND_LABEL[s.kind]}</span>
            {sub ? (
              <>
                <span className="num-xl">{TRIAL_DAYS} days free</span>
                <span className="mut">Then ${amount.toFixed(2)} per {s.kind === "pro_yearly" ? "year" : "month"} starting {trialEnd}</span>
              </>
            ) : <span className="num-xl">${amount.toFixed(2)}</span>}
          </div>
          <div className="card pad-s col g8">
            <div className="row between"><span>{KIND_LABEL[s.kind]}</span><span className="mono">${KIND_USD[s.kind].toFixed(2)}</span></div>
            {s.coupon && <div className="row between" style={{ color: "var(--ok)" }}><span>Coupon {s.coupon}</span><span className="mono">−${(KIND_USD[s.kind] - amount).toFixed(2)}</span></div>}
            <hr className="divider" />
            <div className="row between b"><span>Due today</span><span className="mono">${sub ? "0.00" : amount.toFixed(2)}</span></div>
            <span className="hint">Tax is calculated by Stripe Tax at checkout in live mode.</span>
          </div>
        </section>
        <section style={{ flex: "1 1 380px", padding: "48px 6vw" }} className="col g16">
          {s.status !== "open" ? (
            <div className="col g16"><h2>This checkout is complete</h2><Link className="btn acc" href="/account#billing">Go to billing</Link></div>
          ) : (
            <SimPay session={s.id} email={u.email ?? ""} sub={sub} />
          )}
        </section>
      </div>
    </div>
  );
}
