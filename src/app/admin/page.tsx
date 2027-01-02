import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { mrr, churn30, spend, doubtSla, getSetting, costVsRevenue } from "@/lib/portal";
import { caseTitle, fmtAge, hoursSince, usd } from "@/lib/mentoring";

export const metadata = { title: "Portal overview" };

export default async function AdminHome() {
  const u = await requireRole(["mentor", "admin"]);
  const admin = u.role === "admin";
  const [sla, active7, learners, waitlist, nextCalls, oldest, m, ch, month, alertUsd, cvr, reports] = await Promise.all([
    doubtSla(),
    one<{ n: number }>(`select count(distinct user_id)::int n from activity where created_at > now() - interval '7 days'`),
    one<{ n: number; pro: number; new7: number }>(`select count(*)::int n, count(*) filter (where plan='pro')::int pro, count(*) filter (where created_at > now()-interval '7 days')::int new7 from users where not is_guest and role='learner'`),
    one<{ n: number; pending: number }>(`select count(*)::int n, count(*) filter (where invited_at is null)::int pending from waitlist`),
    q<{ id: string; starts_at: string; topic: string; name: string }>(`select c.id, c.starts_at, c.topic, u.name from calls c join users u on u.id=c.user_id where c.status='booked' and c.starts_at > now() order by c.starts_at limit 3`),
    q<{ id: string; title: string; case_id: string | null; station: number | null; created_at: string; plan: string }>(`select d.id, d.title, d.case_id, d.station, d.created_at, u.plan from doubts d join users u on u.id=d.user_id where d.status='open' order by d.created_at limit 5`),
    mrr(), churn30(), spend("month"), getSetting<string>("spend_alert_usd", "50"), costVsRevenue(100),
    one<{ n: number }>(`select count(*)::int n from problem_reports where status='open'`),
  ]);
  const costShare = m > 0 ? month / m : 0;
  const overHalf = cvr.filter((r) => Number(r.revenue) > 0 && Number(r.cost) / Number(r.revenue) > 0.5);
  const pastDue = admin ? (await one<{ n: number }>(`select count(*)::int n from subscriptions where status='past_due'`))?.n ?? 0 : 0;
  const alerts: { tone: "bad" | "warn"; text: string; href: string }[] = [];
  if (sla.over48) alerts.push({ tone: "bad", text: `${sla.over48} doubt${sla.over48 > 1 ? "s are" : " is"} past the 48-hour reply target`, href: "/admin/inbox?age=48" });
  else if (sla.over24) alerts.push({ tone: "warn", text: `${sla.over24} doubt${sla.over24 > 1 ? "s" : ""} waiting over 24 hours`, href: "/admin/inbox?age=24" });
  if (admin && month > Number(alertUsd)) alerts.push({ tone: "warn", text: `Model spend this month (${usd(month)}) is past your alert of ${usd(Number(alertUsd), 0)}`, href: "/admin/tokens" });
  if (admin && overHalf.length) alerts.push({ tone: "warn", text: `${overHalf.length} learner${overHalf.length > 1 ? "s cost" : " costs"} more than 50% of what they pay`, href: "/admin/tokens#cvr" });
  if (admin && pastDue) alerts.push({ tone: "warn", text: `${pastDue} subscription${pastDue > 1 ? "s" : ""} past due (7-day grace)`, href: "/admin/billing" });
  if (reports?.n) alerts.push({ tone: "warn", text: `${reports.n} open problem report${reports.n > 1 ? "s" : ""} on traces`, href: "/admin/content#reports" });

  return (
    <AppShell user={u} crumbs={[{ label: admin ? "Admin" : "Mentor" }, { label: "Overview" }]}>
      <div className="col g4">
        <h1>{admin ? "Admin portal" : "Mentor portal"}</h1>
        <p className="mut">Target: every doubt answered within 48 hours. {sla.open} open{sla.open ? `, oldest ${fmtAge(sla.oldestH)}` : ""}.</p>
      </div>
      {alerts.length > 0 && (
        <div className="col g8">
          {alerts.map((a, i) => (
            <Link key={i} href={a.href} className={`notice ${a.tone} row`} style={{ textDecoration: "none", color: "inherit" }}>
              <Icon name="alert" size={16} /> <span className="grow">{a.text}</span> <Icon name="arrow" size={16} />
            </Link>
          ))}
        </div>
      )}
      <div className="grid g4c">
        <Link href="/admin/inbox" className={`card kpi ${sla.over48 ? "alert" : ""}`}><span className="lbl">Open doubts</span><span className="v">{sla.open}</span><span className="s">Oldest {sla.open ? fmtAge(sla.oldestH) : "—"} · target 48 h</span></Link>
        <div className="card kpi"><span className="lbl">Answered within 48 h</span><span className="v">{sla.pctWithin48 === null ? "—" : `${Math.round(sla.pctWithin48 * 100)}%`}</span><span className="s">Last 30 days · target 90%</span></div>
        <div className="card kpi"><span className="lbl">Active learners, 7 d</span><span className="v">{active7?.n ?? 0}</span><span className="s">{learners?.n ?? 0} learners · {learners?.pro ?? 0} Pro · {learners?.new7 ?? 0} new this week</span></div>
        {admin && <div className="card kpi"><span className="lbl">MRR</span><span className="v">{usd(m, 0)}</span><span className="s">Churn {Math.round(ch.rate * 1000) / 10}% (30 d)</span></div>}
        {admin && <Link href="/admin/tokens" className={`card kpi ${costShare > 0.25 ? "alert" : ""}`}><span className="lbl">Model spend vs revenue</span><span className="v">{usd(month)}</span><span className="s">{Math.round(costShare * 100)}% of MRR · target under 25%</span></Link>}
        {admin && <Link href="/admin/waitlist" className="card kpi"><span className="lbl">Waitlist</span><span className="v">{waitlist?.n ?? 0}</span><span className="s">{waitlist?.pending ?? 0} not yet invited</span></Link>}
      </div>
      <div className="split-r">
        <div className="card" style={{ animation: "none" }}>
          <div className="row between" style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Waiting longest</h3><Link className="small" href="/admin/inbox">Open inbox</Link></div>
          {oldest.length === 0 && <div className="mut small" style={{ padding: 16 }}>Inbox zero. Nice.</div>}
          <div className="inbox-list">
            {oldest.map((d) => {
              const h = hoursSince(d.created_at);
              return (
                <Link key={d.id} href={`/admin/inbox?id=${d.id}`}>
                  <div className="row between"><b className="small">{d.title}</b><span className={`age ${h > 48 ? "late" : h > 24 ? "warn" : ""}`}>{fmtAge(h)}</span></div>
                  <div className="mut xs">{caseTitle(d.case_id)}{d.station ? ` · Station ${d.station}` : ""} · {d.plan === "pro" ? "Pro" : "Free"}</div>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="card" style={{ animation: "none" }}>
          <div className="row between" style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Next calls</h3><Link className="small" href="/admin/calls">All calls</Link></div>
          {nextCalls.length === 0 && <div className="mut small" style={{ padding: 16 }}>No calls booked.</div>}
          {nextCalls.map((c) => (
            <div key={c.id} style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-3)" }}>
              <div className="b small">{new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: u.timezone }).format(new Date(c.starts_at))} · {c.name}</div>
              <div className="mut xs">{c.topic}</div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
