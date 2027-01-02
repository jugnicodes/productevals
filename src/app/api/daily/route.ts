import { ensureUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { q, one } from "@/lib/db";
import { localDay, recordActivity } from "@/lib/activity";
import { dailyTrace } from "@/lib/daily";
import { loadCase } from "@/lib/cases";

export async function POST(req: Request) {
  const b = await body<{ verdict: "pass" | "fail"; failure?: string; ref?: string }>(req);
  if (b.verdict !== "pass" && b.verdict !== "fail") return bad("Pick pass or fail");
  const user = await ensureUser();
  const day = localDay(user.timezone);
  const prev = await one(`select 1 from daily_answers where user_id=$1 and day=$2`, [user.id, day]);
  // A visitor who was signed out when the page rendered saw the "anon" trace; accept that one too.
  const mine = dailyTrace(user.id, day), anon = dailyTrace("anon", day);
  const d = [mine, anon].find((x) => x && `${x.caseId}/${x.trace.id}` === b.ref) ?? mine;
  if (!d) return bad("No traces available", 404);
  const pack = loadCase(d.caseId)!;
  const g = d.trace.gold;
  const correct = g.verdict === b.verdict && (g.verdict === "pass" || !b.failure || b.failure === g.failure);
  if (!prev) {
    await q(`insert into daily_answers (user_id, day, trace_ref, verdict, correct) values ($1,$2,$3,$4,$5)`, [user.id, day, `${d.caseId}/${d.trace.id}`, b.verdict, correct]);
    await recordActivity(user.id, "daily", d.trace.id);
  }
  return json({
    ok: true, counted: !prev, correct, verdictRight: g.verdict === b.verdict,
    gold: { verdict: g.verdict, failure: pack.failureTypes.find((f) => f.id === g.failure)?.name ?? null, severity: g.severity ?? null, step: g.step ?? null, which: g.which ?? null, impact: g.impact ?? null, next: g.next ?? null },
  });
}
