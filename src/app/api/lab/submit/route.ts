import { ensureUser } from "@/lib/auth";
import { caseAccess, getLabels, latestJudgeRun } from "@/lib/lab";
import { json, bad, body } from "@/lib/http";
import { q } from "@/lib/db";
import { loadCase } from "@/lib/cases";
import { recordActivity } from "@/lib/activity";
import * as G from "@/lib/grading";

export async function POST(req: Request) {
  const b = await body<{ caseId: string; station: number; submission: any; retake?: boolean }>(req);
  const st = Number(b.station);
  const pack = loadCase(b.caseId);
  if (!pack || !(st >= 1 && st <= 10)) return bad("bad request");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, st);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });

  if (b.retake) {
    await q(`update station_work set status='draft', result=null where user_id=$1 and case_id=$2 and station=$3`, [user.id, b.caseId, st]);
    return json({ ok: true });
  }

  const labels = await getLabels(user.id, b.caseId);
  const s = b.submission ?? {};
  let g: G.Graded;
  switch (st) {
    case 1: g = G.gradeS1(pack, s); break;
    case 2: g = G.gradeS2(pack, s); break;
    case 3: g = G.gradeS3(pack, s); break;
    case 4: g = G.gradeS4(pack, s); break;
    case 5: {
      const done = labels.filter((l) => l.verdict && pack.queue.includes(l.trace_id)).length;
      if (done < pack.queue.length) return bad(`Label all ${pack.queue.length} traces first (${done} done).`, 409);
      g = G.gradeS5(pack, labels); break;
    }
    case 6: {
      if (labels.filter((l) => l.verdict).length < pack.queue.length) return bad("Finish labeling in Station 5 first — the judge is calibrated against your labels.", 409);
      g = G.gradeS6(pack, await latestJudgeRun(user.id, b.caseId), labels);
      if (!g.reveal.stats) return bad(g.headline, 409);
      break;
    }
    case 7: g = G.gradeS7(pack, s); break;
    case 8: g = G.gradeS8(pack, s); break;
    case 9: g = G.gradeS9(pack, s); break;
    case 10: g = G.gradeS10(pack, s); break;
    default: return bad("bad station");
  }
  const result = { ...g, score: Math.round(g.score * 1000) / 1000, at: new Date().toISOString() };
  await q(
    `insert into station_work (user_id, case_id, station, draft, submission, result, status, attempts, updated_at, submitted_at)
     values ($1,$2,$3,'{}',$4,$5,'submitted',1, now(), now())
     on conflict (user_id, case_id, station) do update set submission=excluded.submission, result=excluded.result, status='submitted',
       attempts = station_work.attempts + 1, updated_at=now(), submitted_at=now()`,
    [user.id, b.caseId, st, JSON.stringify(s), JSON.stringify(result)],
  );
  await recordActivity(user.id, "station", `${b.caseId}:${st}`);
  // spaced review of this station's idea in 2 days
  await q(`insert into reviews (user_id,item_id,due_day,interval_days) values ($1,$2,(now() + interval '2 days')::date,2) on conflict do nothing`, [user.id, `${b.caseId}:${st}`]);
  return json({ ok: true, result });
}
