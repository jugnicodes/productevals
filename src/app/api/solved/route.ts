import { ensureUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { q } from "@/lib/db";
import { loadCase } from "@/lib/cases";

// Save a prediction for one walkthrough step, then return the expert's reasoning for it.
export async function POST(req: Request) {
  const b = await body<{ caseId: string; step: number; prediction: string }>(req);
  const pack = loadCase(b.caseId);
  const s = pack?.solved?.[b.step];
  if (!pack || !s) return bad("Not found", 404);
  const pred = (b.prediction ?? "").trim().slice(0, 2000);
  const u = await ensureUser();
  await q(`insert into solved_progress (user_id, solved_id, step, prediction) values ($1,$2,$3,$4)
           on conflict (user_id, solved_id, step) do update set prediction=excluded.prediction`, [u.id, b.caseId, b.step, pred || null]);
  return json({ ok: true, step: s });
}
