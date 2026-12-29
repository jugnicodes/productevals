import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";
import { fmtAge, hoursSince } from "@/lib/mentoring";
import { ActionButton, ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Waitlist" };

export default async function Waitlist() {
  const u = await requireRole(["admin"]);
  const rows = await q<{ id: string; email: string; role: string | null; building: string | null; created_at: string; invited_at: string | null; joined: boolean }>(
    `select w.*, exists(select 1 from users u where lower(u.email)=lower(w.email) and not u.is_guest) joined from waitlist w order by w.invited_at nulls first, w.created_at`,
  );
  const pending = rows.filter((r) => !r.invited_at).length;
  const joined = rows.filter((r) => r.joined).length;
  const roles = new Map<string, number>();
  for (const r of rows) roles.set(r.role ?? "Unspecified", (roles.get(r.role ?? "Unspecified") ?? 0) + 1);
  return (
    <AppShell user={u} crumbs={[{ label: "Admin", href: "/admin" }, { label: "Waitlist" }]} wide>
      <div className="row between wrap" style={{ alignItems: "flex-end" }}>
        <div className="col g4"><h1>Waitlist</h1><p className="mut">{rows.length} signed up · {pending} waiting for an invite · {joined} created an account. Founding beta invites go out in batches with code FOUNDING40.</p></div>
        <ActionForm base={{ op: "invite" }} submit="Send invites" className="row wrap" done="Invites sent">
          <label className="row small" style={{ gap: 6 }}>Batch size <input className="in" name="batch" type="number" min={1} max={200} defaultValue={10} style={{ width: 90 }} /></label>
        </ActionForm>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>{[...roles.entries()].sort((a, b) => b[1] - a[1]).map(([r, n]) => <span key={r} className="chip">{r} · {n}</span>)}</div>
      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <table>
          <thead><tr><th>Email</th><th>Role</th><th>Building</th><th>Signed up</th><th>Invite</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="mut">Nobody yet.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="small">{r.email}{r.joined && <span className="chip good" style={{ marginLeft: 6 }}>joined</span>}</td>
                <td className="small">{r.role ?? "—"}</td>
                <td className="small mut">{r.building || "—"}</td>
                <td className="small mut">{fmtAge(hoursSince(r.created_at))} ago</td>
                <td>{r.invited_at ? <span className="mut xs">invited {fmtAge(hoursSince(r.invited_at))} ago</span> : <ActionButton payload={{ op: "invite", ids: [r.id] }} className="btn alt xs" done="Sent">Invite</ActionButton>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
