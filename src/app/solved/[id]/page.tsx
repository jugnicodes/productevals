import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { loadCase, metaOf } from "@/lib/cases";
import { q } from "@/lib/db";
import Walkthrough from "./Walkthrough";

export const metadata: Metadata = { title: "Solved case" };

export default async function SolvedCase({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pack = loadCase(id);
  const meta = metaOf(id);
  if (!pack?.solved?.length || !meta) notFound();
  const user = await getUser();
  const free = !!meta.solved;
  const allowed = free || user?.plan === "pro" || (user && user.role !== "learner");
  const prog = user ? await q<{ step: number; prediction: string | null }>(`select step, prediction from solved_progress where user_id=$1 and solved_id=$2 order by step`, [user.id, id]) : [];
  return (
    <AppShell crumbs={[{ label: "Solved cases", href: "/solved" }, { label: meta.title }]} user={user}>
      <div className="col g4"><span className="lbl">Solved case · {meta.product}</span><h1>{meta.title}, solved</h1>
        <p className="mut" style={{ maxWidth: 640 }}>{meta.hard}. Predict each step before you see the expert's reasoning — that's where the learning happens.</p></div>
      {!allowed ? (
        <div className="card pad col g12" style={{ animation: "none" }}>
          <h3>This walkthrough is part of Pro</h3>
          <p className="mut">The SnapSell and recipe walkthroughs are free. Pro unlocks all ten.</p>
          <div className="row"><Link className="btn acc" href="/pricing">See Pro</Link><Link className="btn alt" href="/solved/listing">Open a free walkthrough</Link></div>
        </div>
      ) : (
        <Walkthrough caseId={id} teasers={pack.solved.map((s) => ({ station: s.station, title: s.title }))} initial={prog.map((p) => ({ step: p.step, prediction: p.prediction, reveal: pack.solved![p.step] }))} />
      )}
    </AppShell>
  );
}
