import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { caseTitle, fmtAge, hoursSince, doubtsThisMonth } from "@/lib/mentoring";
import { CATALOG } from "@/content/catalog";
import { Messages, ContextCard, TraceMini, statusChip, type DoubtRow } from "@/components/portal/DoubtThread";
import DoubtReply from "@/components/portal/DoubtReply";
import "@/components/portal/thread.css";
import { ActionForm, ActionButton } from "@/components/portal/Action";

export const metadata = { title: "Doubts inbox" };

type Row = DoubtRow & { name: string; plan: string; email: string | null; n: number };

export default async function Inbox({ searchParams }: { searchParams: Promise<{ id?: string; status?: string; case?: string; age?: string }> }) {
  const u = await requireRole(["mentor", "admin"]);
  const sp = await searchParams;
  const status = ["open", "answered", "resolved", "all"].includes(sp.status ?? "") ? sp.status! : "open";
  const caseF = CATALOG.some((c) => c.id === sp.case) || sp.case === "build" ? sp.case! : "";
  const age = Number(sp.age) || 0;
  const conds: string[] = [];
  const params: unknown[] = [];
  if (status !== "all") { params.push(status); conds.push(`d.status=$${params.length}`); }
  if (caseF) { params.push(caseF); conds.push(`d.case_id=$${params.length}`); }
  if (age) { params.push(String(age)); conds.push(`d.created_at < now() - ($${params.length} || ' hours')::interval`); }
  const rows = await q<Row>(
    `select d.*, u.name, u.plan, u.email, (select count(*)::int from doubt_messages m where m.doubt_id=d.id) n
       from doubts d join users u on u.id=d.user_id ${conds.length ? "where " + conds.join(" and ") : ""}
       order by ${status === "open" ? "d.created_at asc" : "d.updated_at desc"} limit 200`,
    params,
  );
  const counts = await one<{ open: number; answered: number; resolved: number }>(
    `select count(*) filter (where status='open')::int open, count(*) filter (where status='answered')::int answered, count(*) filter (where status='resolved')::int resolved from doubts`,
  );
  const selId = sp.id ?? rows[0]?.id;
  const sel = selId ? await one<Row>(`select d.*, u.name, u.plan, u.email, 0 n from doubts d join users u on u.id=d.user_id where d.id=$1`, [selId]) : null;
  const saved = await q<{ id: string; title: string; body: string }>(`select * from saved_replies order by title`);
  const learnerUsed = sel ? await doubtsThisMonth(sel.user_id) : 0;
  const link = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, case: caseF || undefined, age: age ? String(age) : undefined, ...over };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return `/admin/inbox?${p}`;
  };

  return (
    <AppShell user={u} crumbs={[{ label: u.role === "admin" ? "Admin" : "Mentor", href: "/admin" }, { label: "Doubts inbox" }]} wide>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g4">
          <h1>Doubts inbox</h1>
          <p className="mut">Target: every doubt answered within 48 hours. {counts?.open ?? 0} open.</p>
        </div>
        <nav className="pill-tabs" aria-label="Doubt status">
          {(["open", "answered", "resolved", "all"] as const).map((s) => (
            <Link key={s} href={link({ status: s, id: undefined })} className={status === s ? "on" : ""} aria-current={status === s ? "page" : undefined}>
              {s === "open" ? `Open ${counts?.open ?? 0}` : s === "answered" ? `Waiting on learner ${counts?.answered ?? 0}` : s === "resolved" ? `Resolved ${counts?.resolved ?? 0}` : "All"}
            </Link>
          ))}
        </nav>
      </div>
      <form className="filters" action="/admin/inbox">
        <input type="hidden" name="status" value={status} />
        <label className="sr" htmlFor="f-case">Case</label>
        <select id="f-case" name="case" defaultValue={caseF}>
          <option value="">Case: all</option>
          {CATALOG.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          <option value="build">Build Studio</option>
        </select>
        <label className="sr" htmlFor="f-age">Age</label>
        <select id="f-age" name="age" defaultValue={age ? String(age) : ""}>
          <option value="">Any age</option><option value="24">Older than 24 h</option><option value="48">Older than 48 h</option>
        </select>
        <button className="btn alt sm">Filter</button>
      </form>
      <div className="split">
        <div className="card inbox-list" style={{ animation: "none", maxHeight: "75vh", overflowY: "auto" }}>
          {rows.length === 0 && <div className="mut small" style={{ padding: 16 }}>Nothing here.</div>}
          {rows.map((d) => {
            const h = hoursSince(d.created_at);
            return (
              <Link key={d.id} href={link({ id: d.id })} className={d.id === selId ? "on" : ""} aria-current={d.id === selId ? "true" : undefined}>
                <div className="row between top" style={{ gap: 8 }}>
                  <b className="small">{d.title}</b>
                  <span className={`age ${d.status === "open" && h > 48 ? "late" : d.status === "open" && h > 24 ? "warn" : ""}`}>{fmtAge(h)}</span>
                </div>
                <div className="mut xs">{caseTitle(d.case_id)}{d.station ? ` · Station ${d.station}` : ""} · {d.plan === "pro" ? "Pro" : "Free"} · {d.n} msg</div>
              </Link>
            );
          })}
        </div>
        {sel ? (
          <div className="col g16">
            <div className="card pad col g8" style={{ animation: "none" }}>
              <div className="row between wrap">
                <div className="row wrap" style={{ gap: 8 }}>{statusChip(sel.status)}{sel.is_public && <span className="chip">Public FAQ</span>}</div>
                <span className={`age ${sel.status === "open" && hoursSince(sel.created_at) > 48 ? "late" : ""}`}>{fmtAge(hoursSince(sel.created_at))} old</span>
              </div>
              <h2 style={{ fontSize: 22 }}>{sel.title}</h2>
              <p className="mut small">
                <Link href={`/admin/learners/${sel.user_id}`}>{sel.name || sel.email || "Learner"}</Link> · {sel.plan === "pro" ? "Pro plan" : `Free plan · ${learnerUsed} of 3 doubts used`}
              </p>
            </div>
            <div className="split-r">
              <div className="col g16">
                <Messages doubtId={sel.id} viewerId={u.id} />
                <DoubtReply doubtId={sel.id} staff saved={saved} status={sel.status} isPublic={sel.is_public} isOwner={sel.user_id === u.id} />
              </div>
              <div className="col g16">
                <ContextCard d={sel} />
                {sel.case_id && sel.trace_id && <TraceMini caseId={sel.case_id} traceId={sel.trace_id} />}
                <details className="card" style={{ padding: "12px 16px", animation: "none" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600 }}>Saved replies ({saved.length})</summary>
                  <div className="col g8" style={{ marginTop: 12 }}>
                    {saved.map((s) => (
                      <div key={s.id} className="row between top" style={{ gap: 8 }}>
                        <div className="small"><b>{s.title}</b><div className="mut xs">{s.body.slice(0, 120)}…</div></div>
                        <ActionButton payload={{ op: "deleteSavedReply", id: s.id }} confirm="Delete this saved reply?" className="btn ghost xs">Delete</ActionButton>
                      </div>
                    ))}
                    <ActionForm base={{ op: "savedReply" }} submit="Add saved reply" reset done="Added">
                      <input className="in" name="title" placeholder="Short title" required />
                      <textarea className="ta" name="body" rows={3} placeholder="Reply text" required />
                    </ActionForm>
                  </div>
                </details>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty">Select a doubt.</div>
        )}
      </div>
    </AppShell>
  );
}
