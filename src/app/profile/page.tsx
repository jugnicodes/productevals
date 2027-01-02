import { sectionOff } from "@/lib/access";
import type { Metadata } from "next";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import BillingBanner from "@/components/BillingBanner";
import Heatmap, { HeatLegend } from "@/components/Heatmap";
import Icon from "@/components/Icon";
import { SkillBars, BadgeGrid } from "@/components/profile/SkillsBadges";
import { VisibilityToggles, NotesList, CertificateButton } from "@/components/profile/ProfileControls";
import { requireUser } from "@/lib/auth";
import { getStreak } from "@/lib/activity";
import { getProgress } from "@/lib/progress";
import { getBilling } from "@/lib/billing";
import { certificateCheck } from "@/lib/certificate";
import { q, one } from "@/lib/db";

export const metadata: Metadata = { title: "Profile" };

export default async function Profile() {
  const u = await requireUser("/profile");
  const [streak, progress, billing, notes, bookmarks, cert, check] = await Promise.all([
    getStreak(u.id),
    getProgress(u.id),
    getBilling(u.id),
    q<any>(`select id, ref_kind, ref, label, body, updated_at from notes where user_id=$1 order by updated_at desc limit 200`, [u.id]),
    q<{ kind: string; ref: string; label: string; created_at: string }>(`select * from bookmarks where user_id=$1 order by created_at desc limit 50`, [u.id]),
    one<{ id: string; issued_at: string }>(`select id, issued_at from certificates where user_id=$1 order by issued_at desc limit 1`, [u.id]),
    certificateCheck(u.id, u.plan),
  ]);
  const initials = (u.name || "?").split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  const started = progress.cases.filter((c) => c.submitted.length || c.labeled);
  const fmt = (s: string | null) => (s ? new Date(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");
  const conf = u.confidence ?? [];
  return (
    <AppShell user={u} crumbs={[{ label: "Profile" }]}>
      <BillingBanner userId={u.id} compact />
      <div className="card pad row wrap" style={{ gap: 20 }}>
        <span className="avatar l soft" aria-hidden>{initials}</span>
        <div className="col g4 grow">
          <h1 style={{ fontSize: 28 }}>{u.name}</h1>
          <span className="mut small">{[u.job_role, u.company].filter(Boolean).join(" · ") || "Add your role in Account"} · timezone {u.timezone}</span>
          <div className="row wrap" style={{ gap: 6, marginTop: 4 }}>
            <span className={`chip ${u.plan === "pro" ? "pro" : "free"}`}>{u.plan === "pro" ? `Pro${billing.status === "trialing" ? " trial" : ""}${billing.periodEnd ? ` · ${billing.cancelAtPeriodEnd ? "ends" : "renews"} ${fmt(billing.periodEnd)}` : ""}` : "Free"}</span>
            {u.onboarding?.role && <span className="chip">{u.onboarding.role}</span>}
            {!u.email_verified && <Link href="/account#security" className="chip warn" style={{ textDecoration: "none" }}>Email not verified</Link>}
          </div>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <Link className="btn alt sm" href="/account">Account settings</Link>
          {u.public_portfolio && u.handle && <Link className="btn alt sm" href={`/u/${u.handle}`}><Icon name="share" size={15} />Public portfolio</Link>}
        </div>
      </div>

      <div className="grid g4c">
        {[["Current streak", `${streak.current}`, streak.current === 1 ? "day" : "days", streak.today ? "Today counts" : streak.current ? "Do one qualifying action today" : "Start one today"],
          ["Longest streak", `${streak.longest}`, "days", "Best run in the last year"],
          ["Freezes", `${streak.freezesLeft} of ${streak.freezesPerWeek}`, "this week", "Used automatically on a missed day"],
          ["Qualifying actions", `${streak.totalActions}`, "this year", `${progress.stationsSubmitted} stations submitted`]].map(([l, v, unit, hint]) => (
          <div key={l} className="card pad col g4">
            <span className="lbl">{l}</span>
            <div className="row" style={{ gap: 6, alignItems: "baseline" }}><span className="num-xl">{v}</span><span className="mut">{unit}</span></div>
            <span className="hint">{hint}</span>
          </div>
        ))}
      </div>
      {streak.milestone && <div className="notice good" role="status"><b>{streak.milestone}-day streak.</b> That&apos;s a habit now.</div>}

      <section id="activity" className="card pad col g16" style={{ scrollMarginTop: 80 }}>
        <div className="row between wrap"><h2 style={{ fontSize: 20 }}>Activity, last 52 weeks</h2><HeatLegend /></div>
        <div className="hm"><Heatmap heat={streak.heat} /></div>
        <p className="hint">Qualifying actions: a submitted station, 10 labeled traces, a Daily Trace, a passed review, or a tutor question. Logging in alone doesn&apos;t count. Days follow your timezone.</p>
      </section>

      <div className="row wrap top" style={{ gap: 16, alignItems: "stretch" }}>
        <section className="card pad col g16" style={{ flex: "1 1 420px" }}>
          <h2 style={{ fontSize: 20 }}>Five PM skills</h2>
          <SkillBars skills={progress.skills} />
        </section>
        <section className="card pad col g16" style={{ flex: "1 1 420px" }}>
          <h2 style={{ fontSize: 20 }}>Badges</h2>
          <BadgeGrid badges={progress.badges} />
        </section>
      </div>

      <div className="row wrap top" style={{ gap: 16, alignItems: "stretch" }}>
        {!sectionOff("/cases", u.role) && (
        <section className="card pad col g16" style={{ flex: "2 1 460px" }}>
          <div className="row between"><h2 style={{ fontSize: 20 }}>Cases</h2><Link className="small" href="/cases">Catalog</Link></div>
          {started.length === 0 ? <div className="empty">No case started yet. <Link href="/cases/listing">Start the hero case</Link>.</div> : (
            <div className="tbl-wrap"><table><thead><tr><th>Case</th><th>Stations</th><th>Labeled</th><th>Status</th></tr></thead><tbody>
              {started.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/cases/${c.id}`}>{c.title}</Link></td>
                  <td style={{ minWidth: 140 }}><div className="bar thin"><i style={{ width: `${c.submitted.length * 10}%` }} /></div><span className="mono xs mut">{c.submitted.length}/10</span></td>
                  <td className="mono small">{c.labeled}/60</td>
                  <td>{c.done ? <span className="chip good">Shipped a call</span> : <span className="chip">Station {Math.min(10, Math.max(1, (c.submitted.at(-1) ?? 0) + 1))}</span>}</td>
                </tr>
              ))}
            </tbody></table></div>
          )}
          {conf.length > 0 && (
            <div className="col g4">
              <b className="small">Confidence to evaluate and ship an AI feature</b>
              <div className="row wrap" style={{ gap: 6 }}>{conf.map((c, i) => <span key={i} className="chip" title={new Date(c.at).toLocaleDateString()}>{c.when}: {c.value}/5</span>)}</div>
            </div>
          )}
        </section>
        )}
        <section className="card pad col g16" style={{ flex: "1 1 320px" }}>
          <h2 style={{ fontSize: 20 }}>Certificate</h2>
          {cert ? (
            <div className="col g8"><span className="chip good" style={{ alignSelf: "flex-start" }}>Issued {fmt(cert.issued_at)}</span><Link className="btn alt sm" href={`/certificate/${cert.id}`}>View and share</Link></div>
          ) : (
            <>
              <ul className="col g8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {check.items.map((i) => (
                  <li key={i.label} className="row top small"><span style={{ color: i.done ? "var(--ok)" : "var(--mut-2)", marginTop: 2 }}><Icon name={i.done ? "check" : "lock"} size={16} /></span><span><b>{i.label}</b><br /><span className="hint">{i.detail}</span></span></li>
                ))}
              </ul>
              {check.ok ? <CertificateButton /> : u.plan !== "pro" ? <Link className="btn alt sm" href="/pricing">See Pro</Link> : null}
            </>
          )}
          <hr className="divider" />
          <h3 style={{ fontSize: 16 }}>Portfolio</h3>
          <VisibilityToggles publicPortfolio={u.public_portfolio} showHeatmap={u.show_heatmap} handle={u.handle} />
        </section>
      </div>

      <div className="row wrap top" style={{ gap: 16, alignItems: "stretch" }}>
        <section className="card pad col g16" style={{ flex: "2 1 460px" }} id="notes">
          <h2 style={{ fontSize: 20 }}>My notes</h2>
          <NotesList notes={JSON.parse(JSON.stringify(notes))} />
        </section>
        <section className="card pad col g16" style={{ flex: "1 1 320px" }} id="bookmarks">
          <h2 style={{ fontSize: 20 }}>Bookmarks</h2>
          {bookmarks.length === 0 ? <p className="mut small">Bookmark traces, solved-case steps and resources to find them here. Press <kbd>B</kbd> on a trace.</p> : (
            <ul className="col g8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {bookmarks.map((b) => (
                <li key={b.kind + b.ref} className="row small"><Icon name="bookmark" size={15} />{b.ref.startsWith("/") ? <Link href={b.ref}>{b.label || b.ref}</Link> : <span>{b.label || b.ref}</span>}<span className="chip" style={{ marginLeft: "auto" }}>{b.kind}</span></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}
