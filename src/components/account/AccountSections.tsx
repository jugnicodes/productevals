"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { api } from "@/lib/client";

const COLORS = ["#3346D3", "#C23B16", "#0F7B6C", "#7A4B00", "#6B3FA0", "#15171A", "#B4235A", "#0F5E8C"];
const NOTIFY: [string, string, string][] = [
  ["mentor", "Mentor replied", "Email and in-app when a mentor answers your doubt."],
  ["calls", "Call reminders", "A reminder the day before and an hour before."],
  ["streak", "Streak at risk", "One evening nudge if you haven't done a qualifying action today. Opt-in."],
  ["tokens", "Token warnings", "In-app at 50% and 100%, email at 80%."],
  ["billing", "Billing", "Receipts, trial ending, payment problems."],
  ["reviews", "Reviews due", "Spaced reviews that are ready."],
];

function useSave() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (payload: Record<string, unknown>, okText = "Saved.") => {
    setBusy(true); setMsg(null);
    try { const r = await api("/api/account", payload); setMsg({ ok: true, text: okText }); return r; }
    catch (e: any) { setMsg({ ok: false, text: e.message }); return null; }
    finally { setBusy(false); }
  };
  return { msg, busy, save };
}
const Msg = ({ m }: { m: { ok: boolean; text: string } | null }) => (m ? <div className={`notice ${m.ok ? "good" : "bad"} small`} role={m.ok ? "status" : "alert"}>{m.text}</div> : null);
const fmtDate = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Section({ id, title, children, sub }: { id: string; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="card pad col g16" style={{ scrollMarginTop: 80 }}>
      <div className="col g4"><h2 style={{ fontSize: 20 }}>{title}</h2>{sub && <p className="mut small">{sub}</p>}</div>
      {children}
    </section>
  );
}

export default function AccountSections(p: {
  user: any; billing: any; meter: any; purchases: any[]; usage: any[]; sessions: any[]; oauth: string[];
  providers: { google: boolean; github: boolean }; stripeLive: boolean; simPortal: boolean;
}) {
  const u = p.user;
  const prof = useSave(), sec = useSave(), pw = useSave(), note = useSave(), del = useSave();
  const [color, setColor] = useState(u.avatar_color);
  const [notify, setNotify] = useState<Record<string, boolean>>(u.notify ?? {});
  const [confirm, setConfirm] = useState("");
  const tzs = typeof Intl !== "undefined" && (Intl as any).supportedValuesOf ? ((Intl as any).supportedValuesOf("timeZone") as string[]) : [u.timezone];

  const form = (e: React.FormEvent<HTMLFormElement>) => Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
  const portal = async () => {
    try { const r = await api<{ url: string }>("/api/billing/portal", {}); window.location.assign(r.url); } catch (e: any) { alert(e.message); }
  };
  const manage = async (action: string, text: string) => {
    try { await api("/api/billing/manage", { action }); window.location.reload(); } catch (e: any) { alert(e.message || text); }
  };
  const buy = async (kind: string) => {
    try { const r = await api<{ url: string }>("/api/billing/checkout", { kind }); window.location.assign(r.url); } catch (e: any) { alert(e.message); }
  };
  const b = p.billing;
  const m = p.meter;

  return (
    <div className="row top wrap" style={{ gap: 24, alignItems: "flex-start" }}>
      <nav aria-label="Account sections" className="col g4 hide-m" style={{ flex: "0 0 180px", position: "sticky", top: 84 }}>
        {[["profile", "Profile"], ["security", "Sign-in & security"], ["billing", "Plan & billing"], ["tokens", "Tokens"], ["notifications", "Notifications"], ["data", "Your data"]].map(([id, l]) => (
          <a key={id} href={`#${id}`} className="ni">{l}</a>
        ))}
      </nav>
      <div className="col g24 grow" style={{ flex: "1 1 520px" }}>
        <Section id="profile" title="Profile" sub="Shown on your profile, your public portfolio (if on) and to mentors.">
          <form className="col g16" onSubmit={(e) => { e.preventDefault(); prof.save({ action: "profile", ...form(e), avatar_color: color }); }}>
            <div className="row wrap" style={{ gap: 16 }}>
              <span className="avatar l" style={{ background: color }} aria-hidden>{(u.name || "?").split(/\s+/).map((s: string) => s[0]).join("").slice(0, 2).toUpperCase()}</span>
              <fieldset className="col g8" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="small b">Avatar color</legend>
                <div className="row wrap" style={{ gap: 6 }}>
                  {COLORS.map((c) => <button type="button" key={c} onClick={() => setColor(c)} aria-label={`Color ${c}`} aria-pressed={color === c} style={{ width: 28, height: 28, borderRadius: 14, background: c, border: color === c ? "3px solid #fff" : "0", boxShadow: color === c ? `0 0 0 2px ${c}` : "none", cursor: "pointer" }} />)}
                </div>
              </fieldset>
            </div>
            <div className="grid g2">
              <label className="f">Name<input className="in" name="name" defaultValue={u.name} required /></label>
              <label className="f">Role <span className="hint">optional</span><input className="in" name="job_role" defaultValue={u.job_role ?? ""} placeholder="Product manager" /></label>
              <label className="f">Company <span className="hint">optional</span><input className="in" name="company" defaultValue={u.company ?? ""} /></label>
              <label className="f">Timezone <span className="hint">your streak days follow it</span>
                <select className="in" name="timezone" defaultValue={u.timezone}>{tzs.map((t) => <option key={t}>{t}</option>)}</select>
              </label>
            </div>
            <Msg m={prof.msg} />
            <div><button className="btn" disabled={prof.busy}>Save profile</button></div>
          </form>
        </Section>

        <Section id="security" title="Sign-in & security">
          <div className="col g8">
            <div className="row wrap between"><span><b>Email</b> · {u.email} {u.email_verified ? <span className="chip good">verified</span> : <span className="chip warn">not verified</span>}</span>
              {!u.email_verified && <button className="btn alt sm" onClick={async () => { try { await api("/api/auth/resend", {}); alert("Sent. Check your inbox."); } catch (e: any) { alert(e.message); } }}>Resend link</button>}
            </div>
            <details>
              <summary className="small" style={{ cursor: "pointer" }}>Change email</summary>
              <form className="col g8" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); sec.save({ action: "email", ...form(e) }, "Email changed. Confirm it from the link we just sent."); }}>
                <label className="f">New email<input className="in" name="email" type="email" required /></label>
                {u.has_password && <label className="f">Current password<input className="in" name="password" type="password" autoComplete="current-password" required /></label>}
                <Msg m={sec.msg} />
                <div><button className="btn alt sm" disabled={sec.busy}>Change email</button></div>
              </form>
            </details>
          </div>
          <hr className="divider" />
          <form className="col g8" onSubmit={(e) => { e.preventDefault(); pw.save({ action: "password", ...form(e) }, "Password updated. Other devices were signed out."); (e.target as HTMLFormElement).reset(); }}>
            <b>{u.has_password ? "Change password" : "Set a password"}</b>
            <div className="grid g2">
              {u.has_password && <label className="f">Current password<input className="in" name="current" type="password" autoComplete="current-password" required /></label>}
              <label className="f">New password<input className="in" name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
            </div>
            <Msg m={pw.msg} />
            <div><button className="btn alt sm" disabled={pw.busy}>Save password</button></div>
          </form>
          <hr className="divider" />
          <div className="col g8">
            <b>Connected logins</b>
            {(["google", "github"] as const).map((pr) => {
              const on = p.oauth.includes(pr);
              return (
                <div key={pr} className="row between wrap">
                  <span style={{ textTransform: "capitalize" }}>{pr} {on ? <span className="chip good">connected</span> : null}</span>
                  {on ? <button className="btn ghost sm" onClick={async () => { const r = await sec.save({ action: "disconnect", provider: pr }, "Disconnected."); if (r) window.location.reload(); }}>Disconnect</button>
                    : p.providers[pr] ? <a className="btn alt sm" href={`/api/auth/oauth/${pr}?next=/account`}>Connect</a>
                    : <span className="hint" title="Set the client id and secret in .env">Not configured on this server</span>}
                </div>
              );
            })}
          </div>
          <hr className="divider" />
          <div className="col g8">
            <b>Where you're signed in</b>
            <div className="tbl-wrap"><table><thead><tr><th>Device</th><th>Since</th><th></th></tr></thead><tbody>
              {p.sessions.map((s) => (
                <tr key={s.id}><td className="small">{summarizeUA(s.user_agent)} {s.current && <span className="chip ok">this device</span>}</td><td className="small mut">{fmtDate(s.created_at)}</td>
                  <td style={{ textAlign: "right" }}>{!s.current && <button className="btn ghost xs" onClick={async () => { await sec.save({ action: "revoke_session", session: s.id }); window.location.reload(); }}>Sign out</button>}</td></tr>
              ))}
            </tbody></table></div>
            <div><button className="btn alt sm" onClick={async () => { if (!confirm2("Sign out of every device, including this one?")) return; const r = await api<{ redirect: string }>("/api/auth/signout-all", {}); window.location.assign(r.redirect); }}>Sign out of all devices</button></div>
          </div>
        </Section>

        <Section id="billing" title="Plan & billing">
          <div className="row wrap between">
            <div className="col g4">
              <span className="num-l">{u.plan === "pro" ? "Pro" : "Free"}{b.status === "trialing" ? " · trial" : ""}</span>
              <span className="mut small">
                {u.plan === "pro" && b.periodEnd ? (b.cancelAtPeriodEnd ? `Ends ${fmtDate(b.periodEnd)}` : `${b.status === "trialing" ? "First charge" : "Renews"} ${fmtDate(b.periodEnd)} · $${b.amount}/${b.interval === "year" ? "year" : "month"}`) : "Four free cases, all datasets, 3 doubts a month."}
              </span>
            </div>
            <div className="row wrap" style={{ gap: 8 }}>
              {u.plan === "pro" ? <button className="btn alt sm" onClick={portal}>{p.stripeLive ? "Open billing portal" : "Manage plan"}</button> : <Link href="/pricing" className="btn acc sm">Start a 7-day Pro trial</Link>}
            </div>
          </div>
          {!p.stripeLive && b.status && b.status !== "canceled" && (
            <div className="panel col g8" style={{ padding: 14 }} id="sim-portal">
              <div className="row between wrap"><b className="small">Customer portal</b><span className="chip sim">Stripe test mode</span></div>
              <p className="hint">Each action sends the same signed webhook Stripe would. {p.simPortal ? "" : ""}</p>
              <div className="row wrap" style={{ gap: 8 }}>
                {b.cancelAtPeriodEnd ? <button className="btn alt sm" onClick={() => manage("resume", "")}>Resume Pro</button> : <button className="btn alt sm" onClick={() => manage("cancel", "")}>Cancel at period end</button>}
                {b.interval === "year" ? <button className="btn alt sm" onClick={() => manage("switch_monthly", "")}>Switch to monthly</button> : <button className="btn alt sm" onClick={() => manage("switch_yearly", "")}>Switch to yearly (save 28%)</button>}
                {b.status === "past_due" ? <button className="btn acc sm" onClick={() => manage("pay_now", "")}>Update card and pay</button> : <button className="btn ghost sm" onClick={() => manage("fail_payment", "")}>Simulate a failed payment</button>}
                <button className="btn ghost sm" onClick={() => { if (confirm2("End Pro immediately? Your work stays, Pro features lock.")) manage("end_now", ""); }}>End now</button>
              </div>
            </div>
          )}
          <div className="col g8">
            <b>Invoices</b>
            {p.purchases.length === 0 ? <p className="mut small">No payments yet.</p> : (
              <div className="tbl-wrap"><table><thead><tr><th>Date</th><th>Item</th><th className="num">Amount</th><th>Status</th></tr></thead><tbody>
                {p.purchases.map((x) => <tr key={x.id}><td className="small">{fmtDate(x.created_at)}</td><td className="small" style={{ textTransform: "capitalize" }}>{x.kind === "subscription" ? "Pro subscription" : x.kind === "topup" ? "Token top-up" : x.kind === "call" ? "Mentor call" : x.kind}</td><td className="num">${Number(x.amount_usd).toFixed(2)}</td><td>{x.refunded ? <span className="chip warn">refunded</span> : <span className="chip good">paid</span>}</td></tr>)}
              </tbody></table></div>
            )}
            <p className="hint">Refunds within 14 days of a charge: <Link href="/doubts/new">ask us</Link>.</p>
          </div>
        </Section>

        <Section id="tokens" title="Tokens" sub="1 credit = $0.001 of Claude spend. You see the estimate before every run and the real cost after.">
          <div className="row wrap" style={{ gap: 24 }}>
            <div className="col g4"><span className="lbl">Left this month</span><span className="num-xl">{m.left.toLocaleString()}</span><span className="mut small">of {m.limit.toLocaleString()} · resets {fmtDate(m.resetsOn)}</span></div>
            <div className="col g8 grow" style={{ minWidth: 240 }}>
              <div className="bar" style={{ height: 12 }}><i className={m.pct >= 100 ? "bad" : m.pct >= 80 ? "warn" : ""} style={{ width: `${Math.max(1, m.pct)}%` }} /></div>
              <div className="row between xs mut mono"><span>{m.used.toLocaleString()} used{m.reserved ? ` · ${m.reserved} reserved` : ""}</span><span>{m.pct}%</span></div>
              <span className="hint">Allowance {m.allowance.toLocaleString()}{m.topups ? ` + ${m.topups.toLocaleString()} top-ups` : ""}{m.capSource === "user" ? " · custom cap set by an admin" : ""}.</span>
            </div>
            {u.plan === "pro" ? <button className="btn alt sm" onClick={() => buy("topup")}>Add $10 top-up</button> : <Link className="btn alt sm" href="/pricing">Get 6,000 with Pro</Link>}
          </div>
          {m.pct >= 100 && <div className="notice bad">Building is paused until {fmtDate(m.resetsOn)}. Labs that don&apos;t need Claude keep working.</div>}
          <div className="tbl-wrap"><table><thead><tr><th>Feature</th><th>Model</th><th className="num">Calls</th><th className="num">Credits</th><th className="num">Cost</th></tr></thead><tbody>
            {p.usage.length === 0 ? <tr><td colSpan={5} className="mut small">No model calls this month.</td></tr> :
              p.usage.map((r) => <tr key={r.feature + r.model}><td style={{ textTransform: "capitalize" }}>{r.feature}{r.sim ? <span className="chip sim" style={{ marginLeft: 6 }}>simulated</span> : null}</td><td>{r.modelLabel}</td><td className="num">{r.calls}</td><td className="num">{r.credits.toLocaleString()}</td><td className="num">${Number(r.cost).toFixed(3)}</td></tr>)}
          </tbody></table></div>
        </Section>

        <Section id="notifications" title="Notifications" sub="Every email also has a one-click unsubscribe for its type.">
          <div className="col g8">
            {NOTIFY.map(([k, t, d]) => {
              const on = k === "streak" ? notify[k] === true : notify[k] !== false;
              return (
                <label key={k} className="row between" style={{ padding: "8px 0", borderBottom: "1px solid var(--line-3)", cursor: "pointer" }}>
                  <span className="col g4"><b className="small">{t}</b><span className="hint">{d}</span></span>
                  <input type="checkbox" checked={on} style={{ width: 20, height: 20 }}
                    onChange={async (e) => { const n = { ...notify, [k]: e.target.checked }; setNotify(n); await note.save({ action: "notify", notify: { [k]: e.target.checked } }); }} />
                </label>
              );
            })}
            <Msg m={note.msg} />
          </div>
        </Section>

        <Section id="data" title="Your data" sub="Under GDPR and India's DPDP Act you can get a copy of your data or erase it at any time.">
          <div className="row wrap between">
            <span className="small">Every draft, label, rubric, judge, debrief, doubt, prototype and invoice we hold, as JSON.</span>
            <a className="btn alt sm" href="/api/account/export"><Icon name="download" size={16} />Download everything</a>
          </div>
          <hr className="divider" />
          <details>
            <summary style={{ cursor: "pointer", color: "var(--bad-ink)", fontWeight: 600 }}>Delete my account</summary>
            <div className="col g8" style={{ marginTop: 12 }}>
              <p className="small">This permanently erases your account and everything in it. An active subscription should be cancelled first. This can&apos;t be undone.</p>
              <label className="f">Type DELETE to confirm<input className="in mono" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
              <Msg m={del.msg} />
              <div><button className="btn bad sm" disabled={confirm !== "DELETE" || del.busy} onClick={async () => { const r: any = await del.save({ action: "delete", confirm }); if (r?.redirect) window.location.assign(r.redirect); }}>Delete account forever</button></div>
            </div>
          </details>
        </Section>
      </div>
    </div>
  );
}

function confirm2(m: string) { return typeof window !== "undefined" ? window.confirm(m) : false; }
function summarizeUA(ua: string | null) {
  if (!ua) return "Unknown device";
  const b = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : /curl/.test(ua) ? "curl" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "";
  return `${b}${os ? ` on ${os}` : ""}`;
}
