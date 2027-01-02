import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";
import { ActionButton, ActionForm } from "@/components/portal/Action";

export const metadata = { title: "Calls" };

type CallRow = { id: string; user_id: string; starts_at: string; minutes: number; topic: string; status: string; meet_url: string | null; notes: string | null; paid: boolean; name: string; email: string | null; plan: string };

export default async function AdminCalls() {
  const u = await requireRole(["mentor", "admin"]);
  const rows = await q<CallRow>(
    `select c.*, u.name, u.email, u.plan from calls c join users u on u.id=c.user_id order by c.starts_at desc limit 300`,
  );
  const now = Date.now();
  const upcoming = rows.filter((c) => c.status === "booked" && new Date(c.starts_at).getTime() > now - 3600_000).reverse();
  const past = rows.filter((c) => !upcoming.includes(c));
  const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: u.timezone }).format(new Date(iso));
  const noShows = past.filter((c) => c.status === "no_show").length;
  const done = past.filter((c) => c.status === "done").length;
  return (
    <AppShell user={u} crumbs={[{ label: u.role === "admin" ? "Admin" : "Mentor", href: "/admin" }, { label: "Calls" }]}>
      <div className="col g4">
        <h1>Calls</h1>
        <p className="mut">{upcoming.length} upcoming · {done} done · {noShows} no-shows. Write notes after each call — the learner sees them on their calls page.</p>
      </div>
      <div className="col g8">
        <h3>Upcoming</h3>
        {upcoming.length === 0 && <div className="empty">No calls booked.</div>}
        {upcoming.map((c) => (
          <div key={c.id} className="card pad-s col g8" style={{ animation: "none" }}>
            <div className="row between wrap">
              <div className="col g4">
                <b>{fmt(c.starts_at)} · {c.minutes} min{c.paid ? " · paid" : ""}</b>
                <span className="small"><Link href={`/admin/learners/${c.user_id}`}>{c.name || c.email}</Link> · {c.plan === "pro" ? "Pro" : "Free"} — {c.topic}</span>
              </div>
              <div className="row wrap">
                {c.meet_url && <a className="btn acc sm" href={c.meet_url} target="_blank" rel="noreferrer">Join</a>}
                <ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "done" }}>Mark done</ActionButton>
                <ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "no_show" }} confirm="Mark as no-show?">No-show</ActionButton>
                <ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "cancel" }} confirm="Cancel and notify the learner?" className="btn ghost sm">Cancel</ActionButton>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="col g8">
        <h3>Past calls</h3>
        <div className="card tbl-wrap" style={{ animation: "none" }}>
          <table>
            <thead><tr><th>When</th><th>Learner</th><th>Topic</th><th>Status</th><th style={{ width: "38%" }}>Notes</th></tr></thead>
            <tbody>
              {past.length === 0 && <tr><td colSpan={5} className="mut">No past calls.</td></tr>}
              {past.map((c) => (
                <tr key={c.id}>
                  <td className="small">{fmt(c.starts_at)}</td>
                  <td className="small"><Link href={`/admin/learners/${c.user_id}`}>{c.name || c.email}</Link></td>
                  <td className="small">{c.topic}</td>
                  <td>
                    <span className={`chip ${c.status === "done" ? "good" : c.status === "no_show" ? "bad" : ""}`}>{c.status.replace("_", "-")}</span>
                    {c.status === "booked" && <div style={{ marginTop: 6 }} className="row wrap"><ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "done" }} className="btn alt xs">Done</ActionButton><ActionButton endpoint={`/api/calls/${c.id}`} payload={{ action: "no_show" }} className="btn alt xs">No-show</ActionButton></div>}
                  </td>
                  <td>
                    <ActionForm endpoint={`/api/calls/${c.id}`} base={{ action: "notes" }} submit="Save notes" className="col g4">
                      <label className="sr" htmlFor={`n-${c.id}`}>Notes</label>
                      <textarea id={`n-${c.id}`} name="notes" className="ta" rows={2} defaultValue={c.notes ?? ""} placeholder="What you covered, what to do next" style={{ minHeight: 60 }} />
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
