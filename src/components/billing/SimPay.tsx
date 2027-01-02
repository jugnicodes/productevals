"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export default function SimPay({ session, email, sub }: { session: string; email: string; sub: boolean }) {
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const decline = card.replace(/\s/g, "") === "4000000000000002";
      const r = await api<{ redirect: string }>("/api/billing/sim-pay", { session, outcome: decline ? "decline" : "success" });
      window.location.assign(r.redirect);
    } catch (e: any) { setErr(e.message); setBusy(false); }
  }
  return (
    <form className="col g16" onSubmit={pay} style={{ maxWidth: 420 }}>
      <h2 style={{ fontSize: 20 }}>Pay with card</h2>
      <label className="f">Email<input className="in" value={email} readOnly /></label>
      <label className="f">Card information
        <input className="in mono" value={card} onChange={(e) => setCard(e.target.value)} inputMode="numeric" autoComplete="off" aria-describedby="cardhint" />
        <span className="hint" id="cardhint">Test cards: 4242 4242 4242 4242 succeeds · 4000 0000 0000 0002 is declined.</span>
      </label>
      <div className="row" style={{ gap: 8 }}>
        <label className="f grow">Expiry<input className="in mono" defaultValue="12 / 34" /></label>
        <label className="f grow">CVC<input className="in mono" defaultValue="123" /></label>
      </div>
      {err && <div className="notice bad" role="alert">{err}</div>}
      <button className="btn acc block" disabled={busy}>{busy ? <span className="spin" /> : null}{sub ? "Start trial" : "Pay"}</button>
      <p className="hint">This page posts the same signed webhook events Stripe would (checkout.session.completed, customer.subscription.created, invoice.paid). Your plan changes only when the webhook is processed.</p>
    </form>
  );
}
