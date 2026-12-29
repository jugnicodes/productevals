import { q } from "@/lib/db";

/** Public answered doubts for a station, shown as an FAQ. Never shows the learner's name. Server component. */
export default async function PublicFaq({ caseId, station, limit = 5 }: { caseId: string; station?: number; limit?: number }) {
  const rows = await q<{ id: string; title: string; answer: string | null }>(
    `select d.id, d.title,
       (select m.body from doubt_messages m join users u on u.id=m.author_id where m.doubt_id=d.id and u.role in ('mentor','admin') order by m.created_at desc limit 1) answer
     from doubts d where d.is_public and d.case_id=$1 and ($2::int is null or d.station=$2) and d.status in ('answered','resolved')
     order by d.updated_at desc limit $3`,
    [caseId, station ?? null, limit],
  );
  const items = rows.filter((r) => r.answer);
  if (!items.length) return null;
  return (
    <div className="col g8">
      <span className="lbl">Asked by other learners</span>
      {items.map((r) => (
        <details key={r.id} className="card" style={{ padding: "10px 14px", animation: "none" }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>{r.title}</summary>
          <p className="small" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{r.answer}</p>
          <p className="mut xs" style={{ marginTop: 6 }}>Answered by a mentor</p>
        </details>
      ))}
    </div>
  );
}
