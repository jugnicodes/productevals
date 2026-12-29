import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { mrr, churn30 } from "@/lib/portal";
import { usd } from "@/lib/mentoring";
import { ActionButton, ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Billing" };

export default async function Billing() {
  const u = await requireRole(["admin"]);
  const [m, ch, subs, purchases, coupons, refunds30, revenue30] = await Promise.all([
    mrr(), churn30(),
    q<any>(`select s.*, u.name, u.email, u.demo from subscriptions s join users u on u.id=s.user_id order by (s.status='past_due') desc, s.updated_at desc limit 300`),
    q<any>(`select p.*, u.name, u.email from purchases p join users u on u.id=p.user_id order by p.created_at desc limit 100`),
    q<{ code: string; percent_off: number; note: string | null; active: boolean }>(`select * from coupons order by active desc, code`),
    one<{ n: number; v: string }>(`select count(*)::int n, coalesce(sum(amount_usd),0) v from purchases where refunded and created_at > now()-interval '30 days'`),
    one<{ v: string }>(`select coalesce(sum(amount_usd),0) v from purchases where not refunded and created_at > now()-interval '30 days'`),
  ]);
  const active = subs.filter((s) => ["active", "trialing"].includes(s.status));
  const pastDue = subs.filter((s) => s.status === "past_due");
  const live = !!process.env.STRIPE_SECRET_KEY;
  return (
    <AppShell user={u} crumbs={[{ label: "Admin", href: "/admin" }, { label: "Billing" }]} wide>
      <div className="col g4">
        <h1>Billing</h1>
        <p className="mut">Stripe {live ? "live keys configured" : "simulator (no STRIPE_SECRET_KEY)"} · plans change only from webhooks, except admin grants. Refunds follow the 14-day rule.</p>
      </div>
      <div className="grid g4c">
        <div className="card kpi"><span className="lbl">MRR</span><span className="v">{usd(m, 0)}</span><span className="s">{active.length} active subscriptions</span></div>
        <div className="card kpi"><span className="lbl">Churn, 30 days</span><span className="v">{(ch.rate * 100).toFixed(1)}%</span><span className="s">{ch.canceled} canceled · target under 6%</span></div>
        <div className={`card kpi ${pastDue.length ? "alert" : ""}`}><span className="lbl">Failed payments</span><span className="v">{pastDue.length}</span><span className="s">7-day grace, then back to Free</span></div>
        <div className="card kpi"><span className="lbl">Revenue, 30 days</span><span className="v">{usd(Number(revenue30?.v ?? 0), 0)}</span><span className="s">{refunds30?.n ?? 0} refunds · {usd(Number(refunds30?.v ?? 0))}</span></div>
      </div>

      {pastDue.length > 0 && (
        <div className="card" style={{ animation: "none", borderColor: "var(--bad)" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Failed payments</h3></div>
          <table>
            <thead><tr><th>Learner</th><th>Plan</th><th>Grace until</th><th></th></tr></thead>
            <tbody>{pastDue.map((s) => (
              <tr key={s.user_id}>
                <td className="small"><Link href={`/admin/learners/${s.user_id}`}>{s.name || s.email}</Link></td>
                <td className="small">{s.interval} · {usd(Number(s.amount_usd))}</td>
                <td className="small">{s.grace_until ? new Date(s.grace_until).toLocaleDateString() : "—"}</td>
                <td><ActionButton payload={{ op: "revokePro", userId: s.user_id }} confirm="Downgrade to Free now? Work is kept, only locked." className="btn alt xs">Downgrade now</ActionButton></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      <div className="split-r">
        <div className="card tbl-wrap" style={{ animation: "none" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Subscriptions</h3></div>
          <table>
            <thead><tr><th>Learner</th><th>Status</th><th>Interval</th><th className="num">Amount</th><th>Renews / ends</th></tr></thead>
            <tbody>
              {subs.length === 0 && <tr><td colSpan={5} className="mut">No subscriptions yet.</td></tr>}
              {subs.map((s) => (
                <tr key={s.user_id}>
                  <td className="small"><Link href={`/admin/learners/${s.user_id}`}>{s.name || s.email}</Link>{s.demo ? <span className="mut xs"> · demo</span> : null}</td>
                  <td><span className={`chip ${s.status === "active" || s.status === "trialing" ? "good" : s.status === "past_due" ? "bad" : ""}`}>{s.status}</span>{s.cancel_at_period_end ? <div className="mut xs">cancels at period end</div> : null}</td>
                  <td className="small">{s.interval}</td>
                  <td className="num">{usd(Number(s.amount_usd))}</td>
                  <td className="small">{s.current_period_end ? new Date(s.current_period_end).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card pad col g16" style={{ animation: "none" }}>
          <h3>Coupons</h3>
          {coupons.map((c) => (
            <div key={c.code} className="row between wrap">
              <div className="small"><b className="mono">{c.code}</b> · {c.percent_off}% off{c.note ? <span className="mut"> · {c.note}</span> : null}{!c.active && <span className="chip" style={{ marginLeft: 6 }}>inactive</span>}</div>
              <div className="row">
                <ActionButton payload={{ op: "toggleCoupon", code: c.code }} className="btn alt xs">{c.active ? "Deactivate" : "Activate"}</ActionButton>
                <ActionButton payload={{ op: "deleteCoupon", code: c.code }} confirm={`Delete coupon ${c.code}?`} className="btn ghost xs">Delete</ActionButton>
              </div>
            </div>
          ))}
          <ActionForm base={{ op: "coupon", active: true }} submit="Add coupon" reset done="Saved">
            <div className="row wrap">
              <label className="f grow">Code<input className="in" name="code" placeholder="STUDENT50" required pattern="[A-Za-z0-9_-]{3,32}" /></label>
              <label className="f" style={{ width: 120 }}>% off<input className="in" name="percent" type="number" min={1} max={100} required /></label>
            </div>
            <label className="f">Note<input className="in" name="note" placeholder="Who it's for" /></label>
          </ActionForm>
          {live && <p className="hint">With Stripe live, mirror coupons in the Stripe dashboard so Checkout accepts them.</p>}
        </div>
      </div>

      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Purchases and refunds</h3></div>
        <table>
          <thead><tr><th>Date</th><th>Learner</th><th>Kind</th><th className="num">Amount</th><th>Ref</th><th>Refund</th></tr></thead>
          <tbody>
            {purchases.length === 0 && <tr><td colSpan={6} className="mut">No purchases yet.</td></tr>}
            {purchases.map((p) => {
              const days = (Date.now() - new Date(p.created_at).getTime()) / 86400000;
              return (
                <tr key={p.id}>
                  <td className="small">{new Date(p.created_at).toLocaleDateString()}</td>
                  <td className="small"><Link href={`/admin/learners/${p.user_id}`}>{p.name || p.email}</Link></td>
                  <td className="small">{p.kind}</td>
                  <td className="num">{usd(Number(p.amount_usd))}</td>
                  <td className="small mono mut">{p.ref ?? "—"}</td>
                  <td>
                    {p.refunded ? <span className="chip">refunded</span> : days <= 14 ? (
                      <ActionButton payload={{ op: "refund", purchaseId: p.id }} confirm={`Refund ${usd(Number(p.amount_usd))}${p.kind === "subscription" ? " and downgrade to Free" : ""}?`} className="btn alt xs" done="Refunded">Refund</ActionButton>
                    ) : (
                      <ActionButton payload={{ op: "refund", purchaseId: p.id, override: true }} confirm={`This is ${Math.round(days)} days old — outside the 14-day rule. Refund anyway?`} className="btn ghost xs">Refund (override)</ActionButton>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
