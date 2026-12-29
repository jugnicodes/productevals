import { getUser } from "@/lib/auth";
import { q, one, id as newId } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { isStaff } from "@/lib/mentoring";
import { notify, audit } from "@/lib/notify";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const u = await getUser();
  if (!u || u.is_guest) return bad("unauthorized", 401);
  const d = await one<{ user_id: string; title: string }>(`select user_id, title from doubts where id=$1`, [id]);
  if (!d) return bad("not found", 404);
  const staff = isStaff(u);
  if (d.user_id !== u.id && !staff) return bad("forbidden", 403);
  const b = await body<{ body: string; resolve?: boolean; makePublic?: boolean }>(req);
  const text = (b.body ?? "").trim().slice(0, 8000);
  if (text.length < 2) return bad("Write a reply first.");
  if (!(await rateLimit(`dm:${u.id}`, 60, 3600))) return bad("Slow down a little.", 429);
  await q(`insert into doubt_messages (id,doubt_id,author_id,body) values ($1,$2,$3,$4)`, [newId("dm_"), id, u.id, text]);

  if (staff && d.user_id !== u.id) {
    const status = b.resolve ? "resolved" : "answered";
    await q(`update doubts set status=$2, is_public = is_public or $3, updated_at=now() where id=$1`, [id, status, !!b.makePublic]);
    await notify(d.user_id, {
      kind: "mentor",
      title: `${u.name.split(" ")[0] || "Your mentor"} replied: ${d.title}`,
      body: text.slice(0, 140) + (text.length > 140 ? "…" : ""),
      href: `/doubts/${id}`,
      email: true,
    });
    await audit(u.id, "doubt.reply", id, { resolve: !!b.resolve, public: !!b.makePublic });
  } else {
    await q(`update doubts set status='open', updated_at=now() where id=$1`, [id]);
    const staffers = await q<{ id: string }>(`select id from users where role in ('mentor','admin')`);
    for (const s of staffers) await notify(s.id, { kind: "doubt", title: `Follow-up: ${d.title}`, body: text.slice(0, 120), href: `/admin/inbox?id=${id}` });
  }
  return json({ ok: true });
}
