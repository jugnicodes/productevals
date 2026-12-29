import { ensureUser } from "@/lib/auth";
import { caseAccess, mergeDraft } from "@/lib/lab";
import { json, bad, body } from "@/lib/http";
import { loadCase } from "@/lib/cases";
import { applyFixes } from "@/lib/grading";

// Station 8 experiment: re-run the eval with the chosen fixes. Returns before/after by slice and type.
export async function POST(req: Request) {
  const b = await body<{ caseId: string; fixes: string[] }>(req);
  const pack = loadCase(b.caseId);
  if (!pack) return bad("unknown case");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, 8);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });
  const fixes = (b.fixes ?? []).filter((f) => pack.s8.fixes.some((x) => x.id === f)).slice(0, pack.s8.budget);
  const r = applyFixes(pack, fixes);
  await mergeDraft(user.id, b.caseId, 8, { fixes, ran: true });
  // Regression details stay sealed: the learner must find the slice that got worse.
  return json({ ok: true, before: r.before, after: r.after, sliceRows: r.sliceRows, typeRows: r.typeRows, latency: r.latency, cost: r.cost, n: pack.traces.length });
}
