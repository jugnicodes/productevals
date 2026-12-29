import Link from "next/link";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { CATALOG } from "@/content/catalog";
import { loadCase } from "@/lib/cases";
import { q } from "@/lib/db";

export const metadata: Metadata = { title: "Solved cases" };

export default async function Solved() {
  const user = await getUser();
  const prog = user ? await q<{ solved_id: string; n: number }>(`select solved_id, count(*)::int n from solved_progress where user_id=$1 group by solved_id`, [user.id]) : [];
  const seen = new Map(prog.map((p) => [p.solved_id, p.n]));
  const cases = CATALOG.filter((c) => loadCase(c.id)?.solved?.length);
  return (
    <AppShell crumbs={[{ label: "Solved cases" }]} user={user}>
      <div className="col g4"><span className="lbl">Solved cases</span><h1>Watch an expert think — but predict first.</h1>
        <p className="mut" style={{ maxWidth: 640 }}>Each walkthrough follows all ten stations. Before each step you write what you'd do; then you see what the expert looked at, did, found, and the mistake most learners make.</p></div>
      <div className="grid g3">
        {cases.map((c) => {
          const n = loadCase(c.id)!.solved!.length;
          const done = seen.get(c.id) ?? 0;
          const locked = !c.solved && user?.plan !== "pro" && user?.role === "learner";
          return (
            <Link key={c.id} href={`/solved/${c.id}`} className="card pad col g8 hover" style={{ borderTop: `3px solid ${c.accent}` }}>
              <div className="row between"><span className="lbl">Case {String(c.num).padStart(2, "0")}</span>{c.solved ? <span className="chip good">Free</span> : <span className="chip">Pro</span>}</div>
              <h3>{c.title}</h3><p className="small mut">{c.product}</p>
              <div className="bar"><i style={{ width: `${(done / n) * 100}%` }} /></div>
              <span className="mono xs mut">{done}/{n} steps{locked ? " · Pro" : ""}</span>
            </Link>
          );
        })}
        {cases.length === 0 && <div className="empty">No walkthroughs yet.</div>}
      </div>
      <p className="small mut"><Icon name="info" size={13} /> Walkthroughs are best after you've tried the case yourself. <Link href="/cases">Open a case lab</Link>.</p>
    </AppShell>
  );
}
