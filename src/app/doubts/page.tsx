import Link from "next/link";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { doubtQuota, caseTitle, stationName, fmtAge, hoursSince } from "@/lib/mentoring";
import { statusChip } from "@/components/portal/DoubtThread";

export const metadata = { title: "My doubts" };

export default async function MyDoubts() {
  const u = await requireUser("/doubts");
  const [rows, quota] = await Promise.all([
    q<{ id: string; title: string; status: string; case_id: string | null; station: number | null; is_public: boolean; updated_at: string; n: number; last_mentor: boolean }>(
      `select d.id, d.title, d.status, d.case_id, d.station, d.is_public, d.updated_at,
        (select count(*)::int from doubt_messages m where m.doubt_id=d.id) n,
        coalesce((select u2.role in ('mentor','admin') from doubt_messages m join users u2 on u2.id=m.author_id where m.doubt_id=d.id order by m.created_at desc limit 1), false) last_mentor
       from doubts d where d.user_id=$1 order by d.updated_at desc`,
      [u.id],
    ),
    doubtQuota(u),
  ]);
  return (
    <AppShell user={u} crumbs={[{ label: "My doubts" }]}>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g4">
          <h1>My doubts</h1>
          <p className="mut">Questions you've asked a mentor, with their context. Replies arrive within 48 hours.</p>
        </div>
        <div className="row wrap">
          {u.plan === "pro" && <Link className="btn alt" href="/calls"><Icon name="calendar" size={16} /> Book a call</Link>}
          <Link className="btn acc" href="/doubts/new"><Icon name="plus" size={16} /> Ask a mentor</Link>
        </div>
      </div>
      {quota.limit !== null && (
        <div className="notice small row wrap">
          <span className="grow">Free plan: <b>{quota.used} of {quota.limit}</b> doubts used this month. Pro has unlimited doubts, a 48-hour reply target and a monthly 1:1 call.</span>
          <Link className="btn alt sm" href="/pricing">See Pro</Link>
        </div>
      )}
      {rows.length === 0 ? (
        <div className="empty col g8" style={{ alignItems: "center" }}>
          <Icon name="chat" size={28} />
          <b>No doubts yet</b>
          <span>Stuck on a trace or a station? Use "Ask a mentor" anywhere in a lab — your draft is attached automatically.</span>
        </div>
      ) : (
        <div className="card tbl-wrap" style={{ animation: "none" }}>
          <table>
            <thead><tr><th>Question</th><th>Where</th><th>Status</th><th className="num">Updated</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link href={`/doubts/${r.id}`} className="b" style={{ color: "var(--ink)" }}>{r.title}</Link>
                    <div className="mut xs">{r.n} message{r.n === 1 ? "" : "s"}{r.is_public ? " · public FAQ" : ""}{r.last_mentor && r.status === "answered" ? " · new reply" : ""}</div>
                  </td>
                  <td className="small">{caseTitle(r.case_id)}{r.station ? <div className="mut xs">{stationName(r.station)}</div> : null}</td>
                  <td>{statusChip(r.status)}</td>
                  <td className="num mut">{fmtAge(hoursSince(r.updated_at))} ago</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}
