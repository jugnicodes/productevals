import { getUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { q } from "@/lib/db";

export async function POST(req: Request) {
  const b = await body<{ kind: string; ref: string; label: string; on: boolean }>(req);
  const u = await getUser();
  if (!u) return bad("Sign in to bookmark", 401);
  if (!["trace", "solved", "resource", "learn"].includes(b.kind) || !b.ref) return bad("bad request");
  if (b.on) await q(`insert into bookmarks (user_id,kind,ref,label) values ($1,$2,$3,$4) on conflict (user_id,kind,ref) do update set label=excluded.label`, [u.id, b.kind, b.ref.slice(0, 200), (b.label ?? "").slice(0, 200)]);
  else await q(`delete from bookmarks where user_id=$1 and kind=$2 and ref=$3`, [u.id, b.kind, b.ref]);
  return json({ ok: true, on: !!b.on });
}
