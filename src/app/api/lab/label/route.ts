import { ensureUser } from "@/lib/auth";
import { caseAccess, setPosition } from "@/lib/lab";
import { json, bad, body } from "@/lib/http";
import { q } from "@/lib/db";
import { loadCase, metaOf } from "@/lib/cases";
import { maybeLabelMilestone } from "@/lib/activity";

const V = new Set(["pass", "fail", null]);
const S = new Set(["low", "medium", "high", "blocking", null]);

export async function POST(req: Request) {
  const b = await body<{ caseId: string; traceId: string; verdict: string | null; failure_type?: string | null; severity?: string | null; note?: string | null }>(req);
  const pack = loadCase(b.caseId);
  if (!pack || !pack.queue.includes(b.traceId)) return bad("unknown trace");
  if (!V.has(b.verdict ?? null) || !S.has(b.severity ?? null)) return bad("bad label");
  if (b.failure_type && !pack.failureTypes.some((f) => f.id === b.failure_type) && b.failure_type !== "other") return bad("bad failure type");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, 5);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });
  const sub = await q(`select 1 from station_work where user_id=$1 and case_id=$2 and station=5 and status='submitted'`, [user.id, b.caseId]);
  if (sub.length) return bad("Station 5 is submitted; labels are locked. Retake the station to change them.", 409);
  await q(
    `insert into labels (user_id, case_id, trace_id, verdict, failure_type, severity, note, updated_at) values ($1,$2,$3,$4,$5,$6,$7, now())
     on conflict (user_id, case_id, trace_id) do update set verdict=excluded.verdict, failure_type=excluded.failure_type, severity=excluded.severity, note=excluded.note, updated_at=now()`,
    [user.id, b.caseId, b.traceId, b.verdict ?? null, b.verdict === "fail" ? b.failure_type ?? null : null, b.verdict === "fail" ? b.severity ?? null : null, (b.note ?? "").slice(0, 2000)],
  );
  await maybeLabelMilestone(user.id, b.caseId);
  const idx = pack.queue.indexOf(b.traceId) + 1;
  await setPosition(user.id, `/cases/${b.caseId}/s/5?trace=${b.traceId}`, `${metaOf(b.caseId)?.title} · Station 5 · trace ${idx} of ${pack.queue.length}`);
  const n = await q<{ n: number }>(`select count(*)::int n from labels where user_id=$1 and case_id=$2 and verdict is not null`, [user.id, b.caseId]);
  return json({ ok: true, labeled: n[0].n });
}
