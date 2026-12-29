import Link from "next/link";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { CATALOG } from "@/content/catalog";
import { availableCases } from "@/lib/cases";
import { getProgress } from "@/lib/progress";
import { q } from "@/lib/db";

export const metadata: Metadata = { title: "Case labs" };

export default async function Catalog() {
  const user = await getUser();
  const built = new Set(availableCases());
  const prog = user ? await getProgress(user.id) : null;
  const hidden = new Set((await q<{ ref: string }>(`select ref from content_state where kind='case' and hidden`)).map((r) => r.ref));
  const isStaff = user?.role === "admin" || user?.role === "mentor";
  const cases = CATALOG.filter((c) => isStaff || !hidden.has(c.id));
  return (
    <AppShell crumbs={[{ label: "Case labs" }]} user={user}>
      <div className="row wrap between" style={{ alignItems: "flex-end" }}>
        <div className="col g4">
          <span className="lbl">Ten cases · easy to advanced</span>
          <h1>Case labs</h1>
          <p className="mut" style={{ maxWidth: 680 }}>Each case is a working AI product built on real open data, with failures planted at known rates. You run the full evals process — ten stations — and finish with a ship call and an eval report you can defend.</p>
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="chip free">4 free</span><span className="chip pro">6 Pro</span>
        </div>
      </div>
      <div className="grid g3">
        {cases.map((c) => {
          const p = prog?.cases.find((x) => x.id === c.id);
          const locked = c.plan === "pro" && user?.plan !== "pro" && !isStaff;
          const ready = built.has(c.id);
          const n = p?.submitted.length ?? 0;
          return (
            <Link key={c.id} href={`/cases/${c.id}`} className="card cbh" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12, borderColor: c.hero ? "var(--ink)" : undefined }}>
              <div className="row between">
                <span className="mono xs mut">CASE {String(c.num).padStart(2, "0")}</span>
                <span className="row" style={{ gap: 6 }}>
                  {c.hero && <span className="chip ink">Flagship</span>}
                  {c.solved && <span className="chip">Solved walkthrough</span>}
                  <span className={`chip ${c.plan === "free" ? "free" : "pro"}`}>{locked && <Icon name="lock" size={11} />}{c.plan === "free" ? "Free" : "Pro"}</span>
                </span>
              </div>
              <div className="col g4">
                <h3 style={{ fontSize: 20 }}>{c.title}</h3>
                <span className="mut small">{c.product} · {c.tagline}</span>
              </div>
              <div className="row wrap" style={{ gap: 6 }}>
                <span className="chip">{c.level}</span><span className="chip">{c.kind}</span><span className="chip">{c.minutes[0]}–{c.minutes[1]} h</span>
              </div>
              <p className="small" style={{ color: "var(--ink-3)" }}><b>What makes it hard:</b> {c.hard}</p>
              <div className="col g4" style={{ marginTop: "auto" }}>
                <div className="row between xs mut"><span>Data: {c.data.name}</span><span>{ready ? (n ? `${n}/10 stations` : "Not started") : "In production"}</span></div>
                <div className="bar thin"><i style={{ width: `${n * 10}%`, background: c.accent }} /></div>
              </div>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
