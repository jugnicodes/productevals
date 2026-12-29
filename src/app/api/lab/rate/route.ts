import { getUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { q } from "@/lib/db";

// Case rating (1–5) and the learner's confidence to evaluate and ship an AI feature (outcome measure).
export async function POST(req: Request) {
  const b = await body<{ caseId: string; rating?: number; confidence?: number; comment?: string }>(req);
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  const r = b.rating ? Math.min(5, Math.max(1, Math.round(b.rating))) : null;
  const c = b.confidence ? Math.min(5, Math.max(1, Math.round(b.confidence))) : null;
  await q(`insert into ratings (user_id,case_id,rating,confidence,comment) values ($1,$2,$3,$4,$5)
           on conflict (user_id,case_id) do update set rating=coalesce(excluded.rating, ratings.rating), confidence=coalesce(excluded.confidence, ratings.confidence), comment=coalesce(excluded.comment, ratings.comment)`,
    [u.id, b.caseId, r, c, (b.comment ?? "").slice(0, 1000) || null]);
  if (c) await q(`update users set confidence = confidence || $2::jsonb where id=$1`, [u.id, JSON.stringify([{ at: new Date().toISOString(), value: c, when: `after:${b.caseId}` }])]);
  return json({ ok: true });
}
