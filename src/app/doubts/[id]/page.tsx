import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import { requireUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { isStaff, similarDoubts } from "@/lib/mentoring";
import { Messages, ContextCard, statusChip, type DoubtRow } from "@/components/portal/DoubtThread";
import DoubtReply from "@/components/portal/DoubtReply";

export const metadata = { title: "Doubt" };

export default async function DoubtPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser(`/doubts/${id}`);
  const d = await one<DoubtRow>(`select * from doubts where id=$1`, [id]);
  if (!d) notFound();
  const staff = isStaff(u);
  if (d.user_id !== u.id && !staff) notFound();
  const saved = staff ? await q<{ id: string; title: string; body: string }>(`select * from saved_replies order by title`) : [];
  const related = await similarDoubts(d.title, d.case_id, d.station, 3, d.id);
  return (
    <AppShell user={u} crumbs={[{ label: "My doubts", href: "/doubts" }, { label: d.title.slice(0, 48) }]}>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g8">
          <div className="row wrap" style={{ gap: 8 }}>{statusChip(d.status)}{d.is_public && <span className="chip">Public FAQ · name hidden</span>}</div>
          <h1 style={{ fontSize: 28 }}>{d.title}</h1>
        </div>
        {staff && d.user_id !== u.id && <Link className="btn alt sm" href={`/admin/inbox?id=${d.id}`}>Open in inbox</Link>}
      </div>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(260px,1fr)", alignItems: "start" }}>
        <div className="col g16">
          <Messages doubtId={d.id} viewerId={u.id} />
          {d.status === "open" && <p className="mut small">Waiting on a mentor. Reply target: 48 hours from when you asked.</p>}
          <DoubtReply doubtId={d.id} staff={staff} saved={saved} status={d.status} isPublic={d.is_public} isOwner={d.user_id === u.id} />
        </div>
        <div className="col g16">
          <ContextCard d={d} />
          {related.length > 0 && (
            <div className="col g8">
              <span className="lbl">Related answered doubts</span>
              {related.map((r) => (
                <details key={r.id} className="card" style={{ padding: "10px 14px", animation: "none" }}>
                  <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>{r.title}</summary>
                  <p className="small" style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{r.answer}</p>
                </details>
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@media (max-width: 900px){ .content > .grid { grid-template-columns: 1fr !important; } }`}</style>
    </AppShell>
  );
}
