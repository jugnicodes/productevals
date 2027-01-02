import { ensureUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { q, id } from "@/lib/db";

// Private notes on any trace, station or Learn section. Searchable from the profile.
export async function POST(req: Request) {
  const b = await body<{ refKind: string; ref: string; label?: string; body: string }>(req);
  if (!["trace", "station", "learn", "solved"].includes(b.refKind) || !b.ref) return bad("bad request");
  const u = await ensureUser();
  const text = String(b.body ?? "").slice(0, 5000);
  if (!text.trim()) {
    await q(`delete from notes where user_id=$1 and ref_kind=$2 and ref=$3`, [u.id, b.refKind, b.ref]);
    return json({ ok: true, deleted: true });
  }
  await q(
    `insert into notes (id,user_id,ref_kind,ref,label,body,updated_at) values ($1,$2,$3,$4,$5,$6, now())
     on conflict (user_id, ref_kind, ref) do update set body=excluded.body, label=excluded.label, updated_at=now()`,
    [id("nt_"), u.id, b.refKind, b.ref.slice(0, 200), (b.label ?? "").slice(0, 200), text],
  );
  return json({ ok: true });
}
