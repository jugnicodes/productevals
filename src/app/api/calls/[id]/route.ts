import { getUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { json, bad, body } from "@/lib/http";
import { isStaff } from "@/lib/mentoring";
import { audit, notify } from "@/lib/notify";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const u = await getUser();
  if (!u || u.is_guest) return bad("unauthorized", 401);
  const c = await one<{ user_id: string; starts_at: string; status: string }>(`select user_id, starts_at, status from calls where id=$1`, [id]);
  if (!c) return bad("not found", 404);
  const staff = isStaff(u);
  const b = await body<{ action: string; notes?: string }>(req);
  if (b.action === "cancel") {
    if (c.user_id !== u.id && !staff) return bad("forbidden", 403);
    if (c.status !== "booked") return bad("Only booked calls can be cancelled.");
    if (!staff && new Date(c.starts_at).getTime() - Date.now() < 12 * 3600 * 1000) return bad("Calls can be cancelled up to 12 hours before they start.");
    await q(`update calls set status='cancelled' where id=$1`, [id]);
    if (staff && c.user_id !== u.id) {
      await audit(u.id, "call.cancel", id);
      await notify(c.user_id, { kind: "call", title: "Your mentor call was cancelled", body: "Book another slot any time — it doesn't count against your allowance.", href: "/calls", email: true });
    }
    return json({ ok: true });
  }
  if (!staff) return bad("forbidden", 403);
  if (b.action === "done" || b.action === "no_show") {
    await q(`update calls set status=$2, notes=coalesce($3, notes) where id=$1`, [id, b.action, b.notes ?? null]);
  } else if (b.action === "notes") {
    await q(`update calls set notes=$2 where id=$1`, [id, (b.notes ?? "").slice(0, 8000)]);
  } else return bad("unknown action");
  await audit(u.id, `call.${b.action}`, id);
  return json({ ok: true });
}
