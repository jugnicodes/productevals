import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import Heatmap, { HeatLegend } from "@/components/Heatmap";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getProgress } from "@/lib/progress";
import { getStreak } from "@/lib/activity";
import { getMeter } from "@/lib/gateway";
import { caseTitle, fmtAge, hoursSince, usd } from "@/lib/mentoring";
import { statusChip } from "@/components/portal/DoubtThread";
import { ActionButton, ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Learner" };

export default async function LearnerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireRole(["mentor", "admin"]);
  const admin = me.role === "admin";
  const u = await one<any>(`select * from users where id=$1 and not is_guest`, [id]);
  if (!u) notFound();
  const [progress, streak, meter, doubts, calls, sub, usage, purchases] = await Promise.all([
    getProgress(id), getStreak(id), getMeter(id),
    q<any>(`select id,title,status,case_id,station,created_at from doubts where user_id=$1 order by created_at desc limit 20`, [id]),
    q<any>(`select id,starts_at,topic,status from calls where user_id=$1 order by starts_at desc limit 10`, [id]),
    one<any>(`select * from subscriptions where user_id=$1`, [id]),
    q<{ feature: string; model: string; credits: number; cost: string; n: number }>(
      `select feature, model, sum(credits)::int credits, sum(cost_usd) cost, count(*)::int n from usage_ledger where user_id=$1 and status='charged' and created_at >= date_trunc('month', now()) group by feature, model order by cost desc`, [id]),
    admin ? q<any>(`select * from purchases where user_id=$1 order by created_at desc`, [id]) : Promise.resolve([]),
  ]);
  const userCap = await one<{ credits: number }>(`select credits from token_caps where scope='user' and key=$1`, [id]);
  return (
    <AppShell user={me} crumbs={[{ label: admin ? "Admin" : "Mentor", href: "/admin" }, { label: "Learners", href: "/admin/learners" }, { label: u.name || u.email }]}>
      <div className="row wrap" style={{ gap: 16 }}>
        <span className="avatar l" style={{ background: u.avatar_color }} aria-hidden>{(u.name || "?").split(/\s+/).map((s: string) => s[0]).join("").slice(0, 2).toUpperCase()}</span>
        <div className="col g4 grow">
          <h1 style={{ fontSize: 28 }}>{u.name || "(no name)"}</h1>
          <span className="mut small">{u.email}{u.job_role ? ` · ${u.job_role}` : ""}{u.company ? ` · ${u.company}` : ""} · joined {new Date(u.created_at).toLocaleDateString()} · last active {fmtAge(hoursSince(u.last_active_at))} ago{u.demo ? " · demo account" : ""}</span>
          <div className="row wrap" style={{ gap: 6 }}>
            <span className={`chip ${u.plan === "pro" ? "pro" : "free"}`}>{u.plan === "pro" ? "Pro" : "Free"}</span>
            <span className="chip">{u.role}</span>
            {!u.email_verified && <span className="chip warn">email not verified</span>}
            {sub && <span className="chip">{sub.status}{sub.interval === "grant" ? " · granted" : ""}{sub.current_period_end ? ` · renews ${new Date(sub.current_period_end).toLocaleDateString()}` : ""}</span>}
          </div>
        </div>
      </div>

      <div className="grid g4c">
        <div className="card kpi"><span className="lbl">Streak</span><span className="v">{streak.current}</span><span className="s">Longest {streak.longest} · {streak.today ? "active today" : "not yet today"}</span></div>
        <div className="card kpi"><span className="lbl">Stations submitted</span><span className="v">{progress.stationsSubmitted}</span><span className="s">{progress.casesDone} cases finished</span></div>
        <div className="card kpi"><span className="lbl">Tokens this month</span><span className="v">{meter.pct}%</span><span className="s">{meter.used.toLocaleString()} of {meter.limit.toLocaleString()} · cap from {meter.capSource}</span></div>
        <div className="card kpi"><span className="lbl">Doubts</span><span className="v">{doubts.length}</span><span className="s">{doubts.filter((d: any) => d.status === "open").length} open</span></div>
      </div>

      <div className="card pad col g8" style={{ animation: "none" }}>
        <div className="row between wrap"><h3>Activity</h3><HeatLegend /></div>
        <Heatmap heat={streak.heat} small />
      </div>

      <div className="split-r">
        <div className="col g16">
          <div className="card tbl-wrap" style={{ animation: "none" }}>
            <table>
              <thead><tr><th>Case</th><th>Stations</th><th className="num">Labeled</th><th className="num">Avg score</th></tr></thead>
              <tbody>
                {progress.cases.filter((c) => c.submitted.length || c.labeled).map((c) => {
                  const sc = Object.values(c.scores);
                  return (
                    <tr key={c.id}>
                      <td className="small b">{c.title}{c.done ? " ✓" : ""}</td>
                      <td className="small mono">{c.submitted.join(", ") || "—"}</td>
                      <td className="num">{c.labeled}</td>
                      <td className="num">{sc.length ? `${Math.round((sc.reduce((a, b) => a + b, 0) / sc.length) * 100)}%` : "—"}</td>
                    </tr>
                  );
                })}
                {!progress.cases.some((c) => c.submitted.length || c.labeled) && <tr><td colSpan={4} className="mut">No lab work yet.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <h3>Skills</h3>
            {progress.skills.map((s) => (
              <div key={s.id} className="col g4">
                <div className="row between small"><span>{s.name}</span><span className="mono xs mut">{s.level} · {s.pct}%</span></div>
                <div className="bar thin"><i style={{ width: `${s.pct}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="card" style={{ animation: "none" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Doubts</h3></div>
            {doubts.length === 0 && <div className="mut small" style={{ padding: 16 }}>None.</div>}
            <div className="inbox-list">
              {doubts.map((d: any) => (
                <Link key={d.id} href={`/admin/inbox?status=all&id=${d.id}`}>
                  <div className="row between"><b className="small">{d.title}</b>{statusChip(d.status)}</div>
                  <div className="mut xs">{caseTitle(d.case_id)}{d.station ? ` · Station ${d.station}` : ""} · {fmtAge(hoursSince(d.created_at))} ago</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="col g16">
          <div className="card pad col g8" style={{ animation: "none" }}>
            <h3>Model usage this month</h3>
            {usage.length === 0 ? <p className="mut small">No model calls this month.</p> : (
              <table>
                <thead><tr><th>Feature</th><th>Model</th><th className="num">Credits</th><th className="num">Cost</th></tr></thead>
                <tbody>{usage.map((r, i) => <tr key={i}><td className="small">{r.feature}</td><td className="small mono">{r.model.replace("claude-", "")}</td><td className="num">{r.credits.toLocaleString()}</td><td className="num">{usd(Number(r.cost), 3)}</td></tr>)}</tbody>
              </table>
            )}
          </div>
          {admin && (
            <>
              <div className="card pad col g8" style={{ animation: "none" }}>
                <h3>Plan</h3>
                <p className="small mut">Granting Pro writes a subscription with no charge and is recorded in the audit log. Plans otherwise change only from Stripe webhooks.</p>
                <div className="row wrap">
                  {u.plan !== "pro" ? (
                    <ActionButton payload={{ op: "grantPro", userId: id }} confirm="Grant Pro for one year at no charge?" className="btn acc sm">Grant Pro</ActionButton>
                  ) : (
                    <ActionButton payload={{ op: "revokePro", userId: id }} confirm="Revoke Pro? Their work is kept, only locked." className="btn alt sm">Revoke Pro</ActionButton>
                  )}
                </div>
              </div>
              <div className="card pad col g8" style={{ animation: "none" }} id="cap">
                <h3>Per-user token cap</h3>
                <p className="small mut">Overrides the global and plan allowance. Current: {userCap ? `${userCap.credits.toLocaleString()} credits (user cap)` : `${meter.allowance.toLocaleString()} credits from ${meter.capSource}`}. 1 credit = $0.001.</p>
                <ActionForm base={{ op: "setUserCap", userId: id }} submit="Set cap" className="row wrap">
                  <label className="sr" htmlFor="cap-in">Credits</label>
                  <input id="cap-in" className="in" name="credits" type="number" min={0} step={100} defaultValue={userCap?.credits ?? meter.allowance} style={{ width: 160 }} />
                </ActionForm>
                {userCap && <ActionButton payload={{ op: "resetUserCap", userId: id }} className="btn ghost sm">Remove user cap</ActionButton>}
              </div>
              <div className="card pad col g8" style={{ animation: "none" }}>
                <h3>Role</h3>
                <ActionForm base={{ op: "role", userId: id }} submit="Change role" className="row wrap">
                  <label className="sr" htmlFor="role-in">Role</label>
                  <select id="role-in" name="role" className="in" defaultValue={u.role} style={{ width: 160 }}>
                    <option value="learner">Learner</option><option value="mentor">Mentor</option><option value="admin">Admin</option>
                  </select>
                </ActionForm>
              </div>
              {purchases.length > 0 && (
                <div className="card pad col g8" style={{ animation: "none" }}>
                  <h3>Purchases</h3>
                  {purchases.map((p: any) => (
                    <div key={p.id} className="row between small"><span>{p.kind} · {usd(Number(p.amount_usd))} · {new Date(p.created_at).toLocaleDateString()}</span>{p.refunded ? <span className="chip">refunded</span> : <Link href="/admin/billing">Billing</Link>}</div>
                  ))}
                </div>
              )}
            </>
          )}
          <div className="card pad col g8" style={{ animation: "none" }}>
            <h3>Calls</h3>
            {calls.length === 0 ? <p className="mut small">No calls.</p> : calls.map((c: any) => (
              <div key={c.id} className="small row between"><span>{new Date(c.starts_at).toLocaleString()} — {c.topic}</span><span className="chip">{c.status}</span></div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
