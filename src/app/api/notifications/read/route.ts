import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { json, bad } from "@/lib/http";

export async function POST() {
  const u = await getUser();
  if (!u) return bad("unauthorized", 401);
  await q(`update notifications set read=true where user_id=$1 and not read`, [u.id]);
  return json({ ok: true });
}
