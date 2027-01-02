import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { spend, mrr, costVsRevenue, getSetting, maybeSpendAlert } from "@/lib/portal";
import { usd } from "@/lib/mentoring";
import { PLANS, MODELS } from "@/lib/plans";
import { ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Tokens and cost" };

const MODEL_COLORS: Record<string, string> = { "claude-haiku-5-5": "#8EA5EB", "claude-sonnet-5-5": "#3346D3", "claude-opus-5-5": "#15171A" };

export default async function Tokens({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const u = await requireRole(["admin"]);
  const sp = await searchParams;
  const range = (["today", "month", "all"].includes(sp.range ?? "") ? sp.range : "month") as "today" | "month" | "all";
  const where = range === "today" ? "created_at >= date_trunc('day', now())" : range === "month" ? "created_at >= date_trunc('month', now())" : "true";
  await maybeSpendAlert();
  const [today, month, all, m, byFeature, byModel, byPlan, daily, cvr, caps, alertUsd, simShare] = await Promise.all([
    spend("today"), spend("month"), spend("all"), mrr(),
    q<{ k: string; cost: string; credits: number; n: number }>(`select feature k, sum(cost_usd) cost, sum(credits)::int credits, count(*)::int n from usage_ledger where status='charged' and ${where} group by feature order by cost desc`),
    q<{ k: string; cost: string; credits: number; n: number; inp: number; outp: number; cache: number }>(`select model k, sum(cost_usd) cost, sum(credits)::int credits, count(*)::int n, sum(input_tokens)::int inp, sum(output_tokens)::int outp, sum(cache_read_tokens)::int cache from usage_ledger where status='charged' and ${where} group by model order by cost desc`),
    q<{ k: string; cost: string; users: number }>(`select u.plan k, sum(l.cost_usd) cost, count(distinct l.user_id)::int users from usage_ledger l join users u on u.id=l.user_id where l.status='charged' and ${where.replace(/created_at/g, "l.created_at")} group by u.plan order by cost desc`),
    q<{ d: string; model: string; cost: string }>(`select to_char(date_trunc('day', created_at),'YYYY-MM-DD') d, model, sum(cost_usd) cost from usage_ledger where status='charged' and created_at >= date_trunc('month', now()) group by 1,2 order by 1`),
    costVsRevenue(25),
    q<{ scope: string; key: string; credits: number }>(`select * from token_caps where scope in ('global','plan')`),
    getSetting<string>("spend_alert_usd", "50"),
    one<{ sim: string; total: string }>(`select coalesce(sum(cost_usd) filter (where simulated),0) sim, coalesce(sum(cost_usd),0) total from usage_ledger where status='charged' and ${where}`),
  ]);
  const total = range === "today" ? today : range === "month" ? month : all;
  const cap = (scope: string, key: string) => caps.find((c) => c.scope === scope && c.key === key)?.credits;

  // daily stacked bars for the month
  const days: string[] = [];
  const start = new Date(); start.setUTCDate(1);
  for (let d = new Date(start); d.getUTCMonth() === start.getUTCMonth() && d <= new Date(); d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  const models = [...new Set(daily.map((r) => r.model))];
  const val = (d: string, mdl: string) => Number(daily.find((r) => r.d === d && r.model === mdl)?.cost ?? 0);
  const dayTotal = (d: string) => models.reduce((a, mdl) => a + val(d, mdl), 0);
  const maxDay = Math.max(0.01, ...days.map(dayTotal));
  const W = 760, H = 180, bw = Math.max(6, Math.floor((W - 40) / Math.max(1, days.length)) - 4);

  return (
    <AppShell user={u} crumbs={[{ label: "Admin", href: "/admin" }, { label: "Tokens and cost" }]} wide>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g4"><h1>Tokens and cost</h1><p className="mut">Every Claude call goes through one gateway: reserve, charge real cost, release on failure. 1 credit = $0.001.</p></div>
        <nav className="pill-tabs" aria-label="Period">
          {(["today", "month", "all"] as const).map((r) => <Link key={r} href={`/admin/tokens?range=${r}`} className={range === r ? "on" : ""} aria-current={range === r ? "page" : undefined}>{r === "today" ? "Today" : r === "month" ? "This month" : "All time"}</Link>)}
        </nav>
      </div>
      <div className="grid g4c">
        <div className="card kpi"><span className="lbl">Model spend · {range === "all" ? "all time" : range === "today" ? "today" : "month"}</span><span className="v">{usd(total)}</span><span className="s">Today {usd(today)} · month {usd(month)}</span></div>
        <div className="card kpi"><span className="lbl">MRR</span><span className="v">{usd(m, 0)}</span><span className="s">Monthly equivalent of active subscriptions</span></div>
        <div className={`card kpi ${m && month / m > 0.25 ? "alert" : ""}`}><span className="lbl">Cost / revenue</span><span className="v acc">{m ? `${Math.round((month / m) * 100)}%` : "—"}</span><span className="s">Target under 25%</span></div>
        <div className="card kpi"><span className="lbl">Simulated share</span><span className="v">{Number(simShare?.total) ? `${Math.round((Number(simShare?.sim) / Number(simShare?.total)) * 100)}%` : "—"}</span><span className="s">Calls run by the labeled simulator, not Claude</span></div>
      </div>

      <div className="card pad col g8" style={{ animation: "none" }}>
        <div className="row between wrap">
          <h3>Spend per day, this month ($)</h3>
          <span className="chart-legend">{models.map((mdl) => <span key={mdl}><i style={{ background: MODEL_COLORS[mdl] ?? "#8A8F99" }} />{MODELS[mdl as keyof typeof MODELS]?.label ?? mdl}</span>)}</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <svg width={W} height={H + 26} role="img" aria-label={`Daily model spend this month, peak ${usd(maxDay)}`}>
            <line x1={30} x2={W} y1={H} y2={H} stroke="#D9D6CB" />
            <text x={0} y={12} fontSize="10" fill="#5B606A" fontFamily="JetBrains Mono">{usd(maxDay, 2)}</text>
            {days.map((d, i) => {
              let y = H;
              const x = 34 + i * (bw + 4);
              return (
                <g key={d}>
                  <title>{`${d}: ${usd(dayTotal(d), 3)}`}</title>
                  {models.map((mdl) => {
                    const h = (val(d, mdl) / maxDay) * (H - 16);
                    y -= h;
                    return <rect key={mdl} x={x} y={y} width={bw} height={Math.max(0, h)} fill={MODEL_COLORS[mdl] ?? "#8A8F99"} rx={1} />;
                  })}
                  {(i % 3 === 0 || i === days.length - 1) && <text x={x + bw / 2} y={H + 16} fontSize="10" textAnchor="middle" fill="#5B606A" fontFamily="JetBrains Mono">{Number(d.slice(8))}</text>}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="grid g3">
        {[{ t: "By feature", rows: byFeature }, { t: "By model", rows: byModel }, { t: "By plan", rows: byPlan }].map((tbl) => {
          const tot = tbl.rows.reduce((a, r: any) => a + Number(r.cost), 0) || 1;
          return (
            <div key={tbl.t} className="card pad col g8" style={{ animation: "none" }}>
              <h3>{tbl.t}</h3>
              {tbl.rows.length === 0 && <p className="mut small">No usage.</p>}
              {tbl.rows.map((r: any) => (
                <div key={r.k} className="col g4">
                  <div className="row between small"><span>{MODELS[r.k as keyof typeof MODELS]?.label ?? r.k}</span><span className="mono xs">{usd(Number(r.cost))}{r.n ? ` · ${r.n} calls` : ""}{r.users ? ` · ${r.users} users` : ""}</span></div>
                  <div className="bar thin"><i style={{ width: `${(Number(r.cost) / tot) * 100}%` }} /></div>
                  {r.inp !== undefined && <span className="mut xs mono">{(r.inp / 1000).toFixed(0)}k in · {(r.outp / 1000).toFixed(0)}k out · {(r.cache / 1000).toFixed(0)}k cache reads</span>}
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <div className="split-r">
        <div className="card" id="cvr" style={{ animation: "none" }}>
          <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Top spenders · cost vs revenue, this month</h3></div>
          <div className="tbl-wrap">
            <table>
              <thead><tr><th>User</th><th>Plan</th><th className="num">Cost</th><th className="num">Pays / mo</th><th className="num">Cost share</th><th></th></tr></thead>
              <tbody>
                {cvr.filter((r) => Number(r.cost) > 0).map((r) => {
                  const cost = Number(r.cost), rev = Number(r.revenue);
                  const share = rev > 0 ? cost / rev : null;
                  const over = share !== null && share > 0.5;
                  const freeOver = rev === 0 && cost > PLANS.free.credits * 0.001;
                  return (
                    <tr key={r.id}>
                      <td className="small"><Link href={`/admin/learners/${r.id}`}>{r.name || r.email}</Link>{r.demo ? <span className="mut xs"> · demo</span> : null}</td>
                      <td><span className={`chip ${r.plan === "pro" ? "pro" : "free"}`}>{r.plan}</span></td>
                      <td className="num">{usd(cost)}</td>
                      <td className="num">{usd(rev)}</td>
                      <td className="num">{share === null ? "—" : `${Math.round(share * 100)}%`}{over && <div className="flag xs">Over 50%</div>}{freeOver && <div className="flag xs">Over free taster</div>}</td>
                      <td><Link className="btn alt xs" href={`/admin/learners/${r.id}#cap`}>Set cap</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card pad col g16" style={{ animation: "none" }}>
          <h3>Caps</h3>
          <p className="small mut">Order: a per-user cap beats the plan allowance, which beats the global default. Every change is written to the audit log.</p>
          <ActionForm base={{ op: "setCaps" }} submit="Save caps">
            <label className="f">Global default (credits)<span className="hint">Leave empty to use plan allowances only.</span>
              <input className="in" name="global" type="number" min={0} step={100} defaultValue={cap("global", "default") ?? ""} />
            </label>
            <div className="row wrap">
              <label className="f grow">Free plan allowance<input className="in" name="free" type="number" min={0} step={50} defaultValue={cap("plan", "free") ?? PLANS.free.credits} /></label>
              <label className="f grow">Pro plan allowance<input className="in" name="pro" type="number" min={0} step={100} defaultValue={cap("plan", "pro") ?? PLANS.pro.credits} /></label>
            </div>
            <label className="f">Email me when monthly spend passes ($)<input className="in" name="alertUsd" type="number" min={0} step={5} defaultValue={String(alertUsd).replace(/"/g, "")} /></label>
          </ActionForm>
          <p className="xs mut">Pro allowance {PLANS.pro.credits.toLocaleString()} credits = ${(PLANS.pro.credits * 0.001).toFixed(0)} of model spend, {Math.round(((PLANS.pro.credits * 0.001) / 29) * 100)}% of the $29 price at most.</p>
        </div>
      </div>
    </AppShell>
  );
}
