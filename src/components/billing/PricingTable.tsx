"use client";
import "./billing.css";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { api } from "@/lib/client";

type Kind = "pro_monthly" | "pro_yearly" | "topup" | "call";

const ROWS: [string, string, string, string][] = [
  ["Case Study Labs", "4 easy cases", "All 10, plus new ones", "All"],
  ["Solved Cases with video", "2", "All", "All"],
  ["Build Studio with Claude", "—", "Yes", "Yes"],
  ["Claude allowance", "Taster: live judge on ~20 traces", "≈ $6 of model spend a month", "Pooled per team"],
  ["Token top-ups", "—", "$10 packs", "Yes"],
  ["Datasets and judges", "All datasets, 3 judges", "Everything", "Everything"],
  ["Mentor doubts", "3 a month", "Unlimited, 48-hour target", "Unlimited"],
  ["Mentor calls", "Paid only", "1 a month included", "Group call monthly"],
  ["Cohorts, final assessment, certificate", "—", "Yes", "Yes, with team report"],
  ["Streaks, heatmap, portfolio", "Yes", "Yes", "Yes"],
  ["Streak freezes", "1 a week", "2 a week", "2 a week"],
];

export default function PricingTable({ signedIn, plan, status, interval, live }: { signedIn: boolean; plan: string; status: string | null; interval: string | null; live: boolean }) {
  const [yearly, setYearly] = useState(false);
  const [inr, setInr] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [busy, setBusy] = useState<Kind | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta" || navigator.language.endsWith("-IN")) setInr(true);
    } catch {}
  }, []);

  const price = yearly ? (inr ? "₹8,499" : "$249") : inr ? "₹999" : "$29";
  const per = yearly ? "a year" : "a month";
  const isPro = plan === "pro";

  async function buy(kind: Kind) {
    if (!signedIn) { window.location.assign(`/signup?next=${encodeURIComponent("/pricing")}`); return; }
    setBusy(kind); setErr(null);
    try {
      const r = await api<{ url: string }>("/api/billing/checkout", { kind, coupon: coupon.trim() || undefined });
      window.location.assign(r.url);
    } catch (e: any) {
      if (e.data?.redirect) { window.location.assign(e.data.redirect); return; }
      setErr(e.message); setBusy(null);
    }
  }

  return (
    <div className="col g24">
      <div className="row wrap between">
        <div className="seg pt-period" role="group" aria-label="Billing period">
          <button className={!yearly ? "on" : ""} aria-pressed={!yearly} onClick={() => setYearly(false)} style={{ minWidth: 120 }}>Monthly</button>
          <button className={yearly ? "on" : ""} aria-pressed={yearly} onClick={() => setYearly(true)} style={{ minWidth: 160 }}>Yearly · save 28%</button>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <button className="btn ghost sm" onClick={() => setInr(!inr)} aria-pressed={inr}>{inr ? "Show USD" : "Show INR"}</button>
          <label className="row small" style={{ gap: 8 }}>
            <span className="mut">Coupon</span>
            <input className="in mono" style={{ width: 150, minHeight: 36 }} value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="STUDENT50" aria-label="Coupon code" />
          </label>
        </div>
      </div>
      {inr && <p className="hint" style={{ marginTop: -12 }}>Regional pricing for India. Charged in INR through Stripe local currency prices; GST included.</p>}

      <div className="grid g3" style={{ alignItems: "stretch" }}>
        <div className="card pad col g16">
          <div className="col g4"><span className="lbl">Free</span><span className="num-xl">{inr ? "₹0" : "$0"}</span><span className="mut">forever</span></div>
          <p className="small">The core method, end to end, on four complete cases.</p>
          <ul className="col g8 small" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {["4 easy case labs, all 10 stations", "2 solved cases with video", "Every dataset, 3 judges", "3 mentor doubts a month", "Streaks, heatmap, portfolio"].map((t) => <li key={t} className="row top" style={{ gap: 8 }}><Icon name="check" size={16} style={{ marginTop: 2 }} />{t}</li>)}
          </ul>
          <div style={{ marginTop: "auto" }}>
            {signedIn ? <span className="btn alt block disabled">{isPro ? "Included in Pro" : "Current plan"}</span> : <Link className="btn alt block" href="/signup">Start free</Link>}
          </div>
        </div>

        <div className="card pad col g16 pt-pro">
          <div className="row between"><span className="lbl">Pro</span><span className="chip pro">7-day free trial</span></div>
          <div className="col g4"><span className="num-xl">{price}</span><span className="mut">{per}{coupon ? " · coupon applied at checkout" : ""}</span></div>
          <p className="small">Depth, building and a mentor in your corner.</p>
          <ul className="col g8 small" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {["All 10 cases, including agents and RAG", "Build Studio: prototype with Claude, then evaluate it", "≈ $6 of Claude a month, $10 top-ups", "Unlimited doubts, 48-hour replies", "1 mentor call a month", "Two streak freezes a week", "Cohorts, final assessment, certificate"].map((t) => <li key={t} className="row top" style={{ gap: 8 }}><Icon name="check" size={16} style={{ marginTop: 2, color: "var(--acc)" }} />{t}</li>)}
          </ul>
          <div style={{ marginTop: "auto" }} className="col g8">
            {isPro ? (
              <Link className="btn alt block" href="/account#billing">{status === "trialing" ? "On trial · manage" : `Current plan${interval ? ` · ${interval}ly` : ""}`}</Link>
            ) : (
              <button className="btn acc block cb" onClick={() => buy(yearly ? "pro_yearly" : "pro_monthly")} disabled={!!busy}>
                {busy === "pro_monthly" || busy === "pro_yearly" ? <span className="spin" /> : null}Start free trial
              </button>
            )}
            <span className="hint" style={{ textAlign: "center" }}>{live ? "Secure checkout by Stripe." : "Stripe test mode: no real charge."} Cancel any time.</span>
          </div>
        </div>

        <div className="card pad col g16">
          <div className="col g4"><span className="lbl">Team · coming soon</span><span className="num-xl">$199</span><span className="mut">per seat a year · 5 seats minimum</span></div>
          <p className="small">For managers training 5 to 50 people.</p>
          <ul className="col g8 small" style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {["Everything in Pro", "Pooled Claude allowance", "A shared cohort and monthly group call", "Team progress report"].map((t) => <li key={t} className="row top" style={{ gap: 8 }}><Icon name="check" size={16} style={{ marginTop: 2 }} />{t}</li>)}
          </ul>
          <div style={{ marginTop: "auto" }}><a className="btn alt block" href="mailto:hello@productevals.co?subject=Evals%20Lab%20Team%20plan">Talk to us</a></div>
        </div>
      </div>
      {err && <div className="notice bad" role="alert">{err}</div>}

      <div className="card tbl-wrap">
        <table>
          <caption className="sr">Plan comparison</caption>
          <thead><tr><th scope="col">What you get</th><th scope="col">Free</th><th scope="col">Pro</th><th scope="col">Team</th></tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]}><th scope="row" style={{ textTransform: "none", fontFamily: "var(--font)", fontSize: 14, color: "var(--ink)", letterSpacing: 0, fontWeight: 500 }}>{r[0]}</th><td>{r[1]}</td><td><b>{r[2]}</b></td><td>{r[3]}</td></tr>)}</tbody>
        </table>
      </div>

      <div className="grid g3">
        <div className="card pad col g8">
          <span className="lbl">Also available</span>
          <h3>1:1 mentor call</h3>
          <p className="mut small">45 minutes on your case, your judge or your own product's evals. Notes afterwards.</p>
          <div className="row between" style={{ marginTop: "auto" }}><span className="num-l">{inr ? "₹6,499" : "$79"}</span>
            <button className="btn alt sm" onClick={() => buy("call")} disabled={!!busy}>{busy === "call" ? <span className="spin" /> : null}Book a call</button></div>
        </div>
        <div className="card pad col g8">
          <span className="lbl">Pro only</span>
          <h3>Token top-up</h3>
          <p className="mut small">1,500 credits (about $1.50 of Claude, two big Haiku runs). Added to this month's allowance instantly.</p>
          <div className="row between" style={{ marginTop: "auto" }}><span className="num-l">$10</span>
            <button className="btn alt sm" onClick={() => buy("topup")} disabled={!!busy || !isPro} title={isPro ? "" : "Top-ups are for Pro members"}>{busy === "topup" ? <span className="spin" /> : null}Add top-up</button></div>
        </div>
        <div className="card pad col g8">
          <span className="lbl">Cohort</span>
          <h3>Evals Bootcamp</h3>
          <p className="mut small">Four weeks, live sessions, blind rubric calibration with peers and a launch review of your own product with the mentor.</p>
          <div className="row between" style={{ marginTop: "auto" }}><span className="mut small">Next cohort: [DATE TBC]</span>
            <Link className="btn alt sm" href="/#join">Join the waitlist</Link></div>
        </div>
      </div>
      <p className="hint">Regional prices and student coupons are applied at checkout. Tax is calculated by Stripe Tax. Founding beta learners keep their discounted price for life.</p>
    </div>
  );
}
