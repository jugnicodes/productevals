import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";

export const metadata = { title: "Audit log" };

export default async function Audit({ searchParams }: { searchParams: Promise<{ action?: string }> }) {
  const u = await requireRole(["admin"]);
  const sp = await searchParams;
  const action = (sp.action ?? "").slice(0, 60);
  const rows = await q<{ id: string; action: string; target: string | null; detail: any; created_at: string; name: string | null }>(
    `select a.*, u.name from audit_log a left join users u on u.id=a.actor_id ${action ? "where a.action like $1" : ""} order by a.created_at desc limit 500`,
    action ? [`${action}%`] : [],
  );
  const kinds = await q<{ k: string; n: number }>(`select split_part(action,'.',1) k, count(*)::int n from audit_log group by 1 order by 2 desc`);
  return (
    <AppShell user={u} crumbs={[{ label: "Admin", href: "/admin" }, { label: "Audit log" }]} wide>
      <div className="col g4"><h1>Audit log</h1><p className="mut">Every admin and mentor action, newest first. Append-only.</p></div>
      <div className="row wrap" style={{ gap: 6 }}>
        <Link href="/admin/audit" className={`chip ${!action ? "ink" : ""}`} style={{ textDecoration: "none" }}>All</Link>
        {kinds.map((k) => <Link key={k.k} href={`/admin/audit?action=${k.k}`} className={`chip ${action === k.k ? "ink" : ""}`} style={{ textDecoration: "none" }}>{k.k} · {k.n}</Link>)}
      </div>
      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <table>
          <thead><tr><th>When</th><th>Who</th><th>Action</th><th>Target</th><th>Detail</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="mut">No entries.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="small mono">{new Date(r.created_at).toISOString().replace("T", " ").slice(0, 19)}</td>
                <td className="small">{r.name ?? "system"}</td>
                <td className="small mono">{r.action}</td>
                <td className="small mono">{r.target}</td>
                <td className="xs mono mut" style={{ maxWidth: 420, wordBreak: "break-word" }}>{r.detail && Object.keys(r.detail).length ? JSON.stringify(r.detail) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
