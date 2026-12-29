import { getUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { json, bad, body } from "@/lib/http";
import { isStaff } from "@/lib/mentoring";
import { audit } from "@/lib/notify";

/** Status changes: resolve | reopen | public | private. Owner or mentor/admin. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const u = await getUser();
  if (!u) return bad("unauthorized", 401);
  const d = await one<{ user_id: string; status: string }>(`select user_id, status from doubts where id=$1`, [id]);
  if (!d) return bad("not found", 404);
  const staff = isStaff(u);
  if (d.user_id !== u.id && !staff) return bad("forbidden", 403);
  const { action } = await body<{ action: string }>(req);
  switch (action) {
    case "resolve": await q(`update doubts set status='resolved', updated_at=now() where id=$1`, [id]); break;
    case "reopen": await q(`update doubts set status='open', updated_at=now() where id=$1`, [id]); break;
    case "public": await q(`update doubts set is_public=true, updated_at=now() where id=$1`, [id]); break;
    case "private": await q(`update doubts set is_public=false, updated_at=now() where id=$1`, [id]); break;
    default: return bad("unknown action");
  }
  if (staff && d.user_id !== u.id) await audit(u.id, `doubt.${action}`, id);
  return json({ ok: true });
}
