import { getUser } from "@/lib/auth";
import { q, id } from "@/lib/db";
import { json, bad, body } from "@/lib/http";
import { openSlots, callAllowance } from "@/lib/calls";
import { notify } from "@/lib/notify";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in to book a call.", 401);
  const b = await body<{ startsAt: string; topic: string }>(req);
  const topic = (b.topic ?? "").trim().slice(0, 300);
  if (topic.length < 5) return bad("Tell the mentor what you'd like to cover.");
  const slots = await openSlots();
  const t = new Date(b.startsAt ?? "");
  const iso = isNaN(t.getTime()) ? "" : t.toISOString();
  if (!iso || !slots.includes(iso)) return bad("That slot isn't available any more. Pick another.", 409);
  const allow = await callAllowance(u.id, u.plan);
  let paid = false;
  if (allow.includedLeft > 0) paid = false;
  else if (allow.paidLeft > 0) paid = true;
  else
    return bad(
      u.plan === "pro" ? "You've used this month's included call. Extra calls are $79 for 45 minutes." : "Mentor calls are included with Pro, or $79 for a single 45-minute call.",
      402,
      { upgrade: true, href: "/pricing#calls" },
    );
  const cid = id("call_");
  const meet = `https://meet.jit.si/evals-lab-${cid.slice(5)}`;
  await q(`insert into calls (id,user_id,starts_at,minutes,topic,status,meet_url,paid) values ($1,$2,$3,$4,$5,'booked',$6,$7)`, [
    cid, u.id, iso, paid ? 45 : 30, topic, meet, paid,
  ]);
  const when = new Date(iso).toUTCString().replace(":00 GMT", " UTC");
  await notify(u.id, { kind: "call", title: `Call booked for ${when}`, body: `Topic: ${topic}. Join link: ${meet}`, href: "/calls", email: true });
  const staff = await q<{ id: string }>(`select id from users where role in ('mentor','admin')`);
  for (const s of staff) await notify(s.id, { kind: "call", title: `New call booked: ${u.name || u.email}`, body: `${when} · ${topic}`, href: "/admin/calls" });
  return json({ ok: true, id: cid, meetUrl: meet });
}
