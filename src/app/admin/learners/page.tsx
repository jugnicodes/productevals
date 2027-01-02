import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getProgress } from "@/lib/progress";
import { getStreak } from "@/lib/activity";
import { fmtAge, hoursSince, usd } from "@/lib/mentoring";
import { ActionButton } from "@/components/portal/Action";

export const metadata = { title: "Learners" };
const PAGE = 40;

export default async function Learners({ searchParams }: { searchParams: Promise<{ q?: string; plan?: string; p?: string }> }) {
  const u = await requireRole(["mentor", "admin"]);
  const sp = await searchParams;
  const text = (sp.q ?? "").trim().slice(0, 100);
  const plan = sp.plan === "pro" || sp.plan === "free" ? sp.plan : "";
  const page = Math.max(0, Number(sp.p) || 0);
  const conds = ["not u.is_guest"];
  const params: unknown[] = [];
  if (text) { params.push(`%${text.toLowerCase()}%`); conds.push(`(lower(u.name) like $${params.length} or lower(coalesce(u.email,'')) like $${params.length} or lower(coalesce(u.handle,'')) like $${params.length})`); }
  if (plan) { params.push(plan); conds.push(`u.plan=$${params.length}`); }
  const where = conds.join(" and ");
  const total = (await one<{ n: number }>(`select count(*)::int n from users u where ${where}`, params))?.n ?? 0;
  const rows = await q<{ id: string; name: string; email: string | null; plan: string; role: string; demo: boolean; last_active_at: string; created_at: string; doubts: number; open_doubts: number; credits: number; cost: string }>(
    `select u.id, u.name, u.email, u.plan, u.role, u.demo, u.last_active_at, u.created_at,
       (select count(*)::int from doubts d where d.user_id=u.id) doubts,
       (select count(*)::int from doubts d where d.user_id=u.id and d.status='open') open_doubts,
       coalesce((select sum(credits)::int from usage_ledger l where l.user_id=u.id and l.status='charged' and l.created_at >= date_trunc('month', now())),0) credits,
       coalesce((select sum(cost_usd) from usage_ledger l where l.user_id=u.id and l.status='charged' and l.created_at >= date_trunc('month', now())),0) cost
     from users u where ${where} order by u.last_active_at desc limit ${PAGE} offset ${page * PAGE}`,
    params,
  );
  const enriched = await Promise.all(
    rows.map(async (r) => {
      const [p, s] = await Promise.all([getProgress(r.id), getStreak(r.id)]);
      const current = p.cases.filter((c) => c.submitted.length || c.labeled).sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))[0];
      return { ...r, progress: p, streak: s.current, current };
    }),
  );
  const demoCount = (await one<{ n: number }>(`select count(*)::int n from users where demo`))?.n ?? 0;
  const qs = (over: Record<string, string>) => `/admin/learners?${new URLSearchParams({ ...(text ? { q: text } : {}), ...(plan ? { plan } : {}), ...over })}`;

  return (
    <AppShell user={u} crumbs={[{ label: u.role === "admin" ? "Admin" : "Mentor", href: "/admin" }, { label: "Learners" }]} wide>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g4"><h1>Learners</h1><p className="mut">{total} accounts. Progress counts submitted stations only — evidence, not page views.</p></div>
        {u.role === "admin" && demoCount > 0 && (
          <ActionButton payload={{ op: "deleteDemo" }} confirm={`Delete ${demoCount} demo learners and all their data? This can't be undone.`} className="btn alt sm">Delete demo data ({demoCount})</ActionButton>
        )}
      </div>
      <form className="filters" action="/admin/learners">
        <label className="sr" htmlFor="lq">Search</label>
        <input id="lq" name="q" defaultValue={text} placeholder="Name, email or handle" style={{ minWidth: 240 }} />
        <select name="plan" defaultValue={plan} aria-label="Plan"><option value="">All plans</option><option value="pro">Pro</option><option value="free">Free</option></select>
        <button className="btn alt sm">Search</button>
      </form>
      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <table>
          <thead><tr><th>Learner</th><th>Plan</th><th>Progress</th><th className="num">Streak</th><th>Last active</th><th className="num">Doubts</th><th className="num">Tokens (month)</th></tr></thead>
          <tbody>
            {enriched.length === 0 && <tr><td colSpan={7} className="mut">No learners match.</td></tr>}
            {enriched.map((r) => (
              <tr key={r.id}>
                <td>
                  <Link href={`/admin/learners/${r.id}`} className="b" style={{ color: "var(--ink)" }}>{r.name || "(no name)"}</Link>
                  <div className="mut xs">{r.email}{r.role !== "learner" ? ` · ${r.role}` : ""}{r.demo ? " · demo" : ""}</div>
                </td>
                <td><span className={`chip ${r.plan === "pro" ? "pro" : "free"}`}>{r.plan === "pro" ? "Pro" : "Free"}</span></td>
                <td className="small">
                  {r.current ? <>{r.current.title} · {r.current.submitted.length}/10 stations</> : <span className="mut">Not started</span>}
                  <div className="mut xs">{r.progress.casesDone} case{r.progress.casesDone === 1 ? "" : "s"} finished · {r.progress.stationsSubmitted} stations</div>
                </td>
                <td className="num">{r.streak}</td>
                <td className="small mut">{fmtAge(hoursSince(r.last_active_at))} ago</td>
                <td className="num">{r.doubts}{r.open_doubts ? <span className="flag"> ({r.open_doubts} open)</span> : null}</td>
                <td className="num">{r.credits.toLocaleString()}<div className="mut xs">{usd(Number(r.cost))}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        {page > 0 && <Link className="btn alt sm" href={qs({ p: String(page - 1) })}>Previous</Link>}
        <span className="mut small">Page {page + 1} of {Math.max(1, Math.ceil(total / PAGE))}</span>
        {(page + 1) * PAGE < total && <Link className="btn alt sm" href={qs({ p: String(page + 1) })}>Next</Link>}
      </div>
    </AppShell>
  );
}
