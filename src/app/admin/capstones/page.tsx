import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";
import { fmtAge, hoursSince } from "@/lib/mentoring";
import { ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Capstones" };

type Row = { id: string; name: string; capstone_status: string; capstone_feedback: string | null; updated_at: string; capstone_reviewed_at: string | null; learner: string; email: string; versions: number; runs: number; labeled: number; last_pass: number | null };

export default async function Capstones() {
  const u = await requireRole(["mentor", "admin"]);
  const rows = await q<Row>(`
    select p.id, p.name, p.capstone_status, p.capstone_feedback, p.updated_at, p.capstone_reviewed_at, u.name learner, u.email,
      (select count(*)::int from prototype_versions v where v.prototype_id=p.id) versions,
      (select count(*)::int from runs r where r.prototype_id=p.id) runs,
      (select count(*)::int from run_outputs o join runs r on r.id=o.run_id where r.prototype_id=p.id and o.verdict is not null) labeled,
      (select avg(case when o.verdict='pass' then 1.0 else 0 end) from run_outputs o where o.run_id=(select id from runs r where r.prototype_id=p.id and r.status='done' order by r.created_at desc limit 1) and o.verdict is not null) last_pass
    from prototypes p join users u on u.id=p.user_id
    where p.capstone_status is not null
    order by (p.capstone_status='submitted') desc, p.updated_at desc`);
  const waiting = rows.filter((r) => r.capstone_status === "submitted");
  const done = rows.filter((r) => r.capstone_status !== "submitted");
  return (
    <AppShell user={u} crumbs={[{ label: "Portal", href: "/admin" }, { label: "Capstones" }]} wide>
      <div className="col g4"><h1>Capstone reviews</h1>
        <p className="mut">{waiting.length} waiting. Pass when the learner shows a labeled set (30+), a calibrated judge, at least one iteration with before/after numbers, and a sensible ship call. A pass counts toward the certificate.</p></div>
      {waiting.length === 0 && <div className="empty">Nothing waiting for review.</div>}
      {waiting.map((r) => (
        <div key={r.id} className="card pad col g12" style={{ animation: "none" }}>
          <div className="row between wrap">
            <div className="col g4"><h3>{r.name}</h3><span className="small mut">{r.learner} · submitted {fmtAge(hoursSince(r.updated_at))} ago</span></div>
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="chip">{r.versions} versions</span><span className="chip">{r.runs} runs</span>
              <span className={`chip ${r.labeled >= 30 ? "good" : "warn"}`}>{r.labeled} labeled</span>
              {r.last_pass != null && <span className="chip">last run {Math.round(Number(r.last_pass) * 100)}% pass</span>}
            </div>
          </div>
          <div className="row wrap" style={{ gap: 8 }}>
            <Link className="btn alt sm" href={`/build/${r.id}/report`}>Open eval report</Link>
            <Link className="btn ghost sm" href={`/build/${r.id}`}>Open studio (read-only)</Link>
          </div>
          <ActionForm base={{ op: "capstone", id: r.id }} submit="Send review" done="Review sent" reset>
            <textarea className="in" name="feedback" rows={3} placeholder="What's strong, and what would you change before shipping? Required when asking for a revision." aria-label="Feedback" />
            <div className="row wrap" style={{ gap: 16 }}>
              <label className="row small" style={{ gap: 6 }}><input type="radio" name="verdict" value="passed" required /> Pass</label>
              <label className="row small" style={{ gap: 6 }}><input type="radio" name="verdict" value="revise" /> Ask for a revision</label>
            </div>
          </ActionForm>
        </div>
      ))}
      {done.length > 0 && (
        <div className="card tbl-wrap" style={{ animation: "none" }}>
          <table>
            <thead><tr><th>Prototype</th><th>Learner</th><th>Result</th><th>Feedback</th><th>Reviewed</th></tr></thead>
            <tbody>{done.map((r) => (
              <tr key={r.id}>
                <td className="small"><Link href={`/build/${r.id}/report`}>{r.name}</Link></td>
                <td className="small">{r.learner}</td>
                <td><span className={`chip ${r.capstone_status === "passed" ? "good" : "warn"}`}>{r.capstone_status}</span></td>
                <td className="small mut" style={{ maxWidth: 380 }}>{r.capstone_feedback ?? "—"}</td>
                <td className="small mut">{r.capstone_reviewed_at ? `${fmtAge(hoursSince(r.capstone_reviewed_at))} ago` : "—"}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
