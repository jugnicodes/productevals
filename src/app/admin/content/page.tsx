import Link from "next/link";
import AppShell from "@/components/AppShell";
import { requireRole } from "@/lib/auth";
import { q } from "@/lib/db";
import { availableCases, loadCase } from "@/lib/cases";
import { CATALOG } from "@/content/catalog";
import { hiddenSet } from "@/lib/content";
import { fmtAge, hoursSince } from "@/lib/mentoring";
import { ActionButton } from "@/components/portal/Action";

export const metadata = { title: "Content" };

export default async function Content() {
  const u = await requireRole(["admin"]);
  const [hiddenCases, hiddenSolved, reports] = await Promise.all([
    hiddenSet("case"), hiddenSet("solved"),
    q<{ id: string; ref: string; body: string; status: string; created_at: string; name: string | null }>(
      `select r.*, u.name from problem_reports r left join users u on u.id=r.user_id order by (r.status='open') desc, r.created_at desc limit 100`,
    ),
  ]);
  const built = new Set(availableCases());
  return (
    <AppShell user={u} crumbs={[{ label: "Admin", href: "/admin" }, { label: "Content" }]} wide>
      <div className="col g4">
        <h1>Content</h1>
        <p className="mut">Publish or hide cases and solved cases. Hidden content disappears for learners; their work is kept. Case packs are built from open data by <span className="mono">npm run build:cases</span>.</p>
      </div>
      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <table>
          <thead><tr><th>#</th><th>Case</th><th>Plan</th><th>Data source</th><th>Pack</th><th>Case lab</th><th>Solved case</th></tr></thead>
          <tbody>
            {CATALOG.map((c) => {
              const pack = built.has(c.id) ? loadCase(c.id) : null;
              const hc = hiddenCases.has(c.id), hs = hiddenSolved.has(c.id);
              return (
                <tr key={c.id}>
                  <td className="mono small">{String(c.num).padStart(2, "0")}</td>
                  <td><Link href={`/cases/${c.id}`} className="b" style={{ color: "var(--ink)" }}>{c.title}</Link><div className="mut xs">{c.level}{c.hero ? " · hero case" : ""}</div></td>
                  <td><span className={`chip ${c.plan}`}>{c.plan === "pro" ? "Pro" : "Free"}</span></td>
                  <td className="small">{c.data.name}<div className="mut xs">{c.data.license}</div></td>
                  <td className="small">{pack ? <>{pack.traces.length} traces · {pack.failureTypes.length} failure types</> : <span className="chip warn">not built</span>}</td>
                  <td>
                    <span className={`chip ${hc ? "" : "good"}`}>{hc ? "hidden" : "published"}</span>{" "}
                    <ActionButton payload={{ op: "content", kind: "case", ref: c.id, hidden: !hc }} className="btn alt xs">{hc ? "Publish" : "Hide"}</ActionButton>
                  </td>
                  <td>
                    {c.solved || pack?.solved?.length ? (
                      <>
                        <span className={`chip ${hs ? "" : "good"}`}>{hs ? "hidden" : "published"}</span>{" "}
                        <ActionButton payload={{ op: "content", kind: "solved", ref: c.id, hidden: !hs }} className="btn alt xs">{hs ? "Publish" : "Hide"}</ActionButton>
                      </>
                    ) : <span className="mut xs">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="card" id="reports" style={{ animation: "none" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Problem reports</h3><p className="mut small">From the "Report a problem" link on every trace.</p></div>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Where</th><th>Report</th><th>From</th><th>Age</th><th>Status</th></tr></thead>
            <tbody>
              {reports.length === 0 && <tr><td colSpan={5} className="mut">No reports.</td></tr>}
              {reports.map((r) => (
                <tr key={r.id}>
                  <td className="small mono">{r.ref}</td>
                  <td className="small" style={{ whiteSpace: "pre-wrap", maxWidth: 480 }}>{r.body}</td>
                  <td className="small">{r.name ?? "—"}</td>
                  <td className="small mut">{fmtAge(hoursSince(r.created_at))}</td>
                  <td>
                    <div className="row wrap" style={{ gap: 4 }}>
                      {(["open", "fixed", "wontfix"] as const).map((s) => (
                        <ActionButton key={s} payload={{ op: "report", id: r.id, status: s }} className={`btn xs ${r.status === s ? "" : "alt"}`}>{s === "wontfix" ? "won't fix" : s}</ActionButton>
                      ))}
                    </div>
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
