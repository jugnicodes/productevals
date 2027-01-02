import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import { getUser } from "@/lib/auth";
import { localDay } from "@/lib/activity";
import { dailyTrace } from "@/lib/daily";
import { loadCase, metaOf, publicTrace, publicFailureTypes } from "@/lib/cases";
import { one } from "@/lib/db";
import DailyClient from "./DailyClient";

export const metadata: Metadata = { title: "Daily Trace" };

export default async function Daily() {
  const user = await getUser();
  const uid = user?.id ?? "anon";
  const day = localDay(user?.timezone ?? "UTC");
  const d = dailyTrace(uid, day);
  if (!d) return <AppShell crumbs={[{ label: "Daily Trace" }]} user={user}><div className="empty">No traces yet.</div></AppShell>;
  const pack = loadCase(d.caseId)!;
  const meta = metaOf(d.caseId)!;
  const prev = user ? await one<{ verdict: string; correct: boolean }>(`select verdict, correct from daily_answers where user_id=$1 and day=$2`, [user.id, day]) : null;
  const g = d.trace.gold;
  const done = prev ? { verdict: prev.verdict, res: { counted: false, correct: prev.correct, verdictRight: prev.verdict === g.verdict, gold: { verdict: g.verdict, failure: pack.failureTypes.find((f) => f.id === g.failure)?.name ?? null, severity: g.severity ?? null, step: g.step ?? null, which: g.which ?? null, impact: g.impact ?? null, next: g.next ?? null } } } : null;
  return (
    <AppShell crumbs={[{ label: "Daily Trace" }]} user={user}>
      <div className="col g4"><span className="lbl">Daily Trace · {new Date(day + "T12:00:00Z").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</span><h1>One trace. Two minutes. Pass or fail?</h1></div>
      <DailyClient refId={`${d.caseId}/${d.trace.id}`} trace={publicTrace(d.trace)} caseTitle={meta.title} product={meta.product} failureTypes={publicFailureTypes(pack)} done={done} />
    </AppShell>
  );
}
