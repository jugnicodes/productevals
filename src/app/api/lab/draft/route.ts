import { ensureUser } from "@/lib/auth";
import { caseAccess, saveDraft, setPosition } from "@/lib/lab";
import { json, bad, body } from "@/lib/http";
import { metaOf } from "@/lib/cases";
import { STATIONS } from "@/content/catalog";

// Autosave a station draft. Called every few seconds by the station UI (and on reconnect from the offline queue).
export async function POST(req: Request) {
  const b = await body<{ caseId: string; station: number; draft: unknown }>(req);
  const st = Number(b.station);
  if (!b.caseId || !(st >= 1 && st <= 10)) return bad("bad request");
  const user = await ensureUser();
  const acc = await caseAccess(user, b.caseId, st);
  if (!acc.ok) return bad(acc.message, 403, { reason: acc.reason });
  if (JSON.stringify(b.draft ?? {}).length > 200_000) return bad("draft too large", 413);
  await saveDraft(user.id, b.caseId, st, b.draft);
  const m = metaOf(b.caseId);
  await setPosition(user.id, `/cases/${b.caseId}/s/${st}`, `${m?.title} · Station ${st}: ${STATIONS[st - 1].title}`);
  return json({ ok: true, savedAt: new Date().toISOString() });
}
