import { getUser } from "@/lib/auth";
import { q, one, id } from "@/lib/db";
import { rateLimit } from "@/lib/http";
import { notify } from "@/lib/notify";
import { recordActivity } from "@/lib/activity";

// Assignment 1 of the Ask Ecomz story: sends the learner's metrics to the mentor inbox for a human review.
// It rides on the doubts table (source "assignment"), so mentors reply from the inbox they already use.
// A resubmission adds to the same open thread instead of opening a new one. It doesn't count toward the doubt quota.

const KEY = "larkbay-a1";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return Response.json({ error: "Sign in or join as a guest to send this to a mentor. You can skip it and download your metrics instead." }, { status: 401 });
  let b: { markdown?: unknown; metrics?: unknown };
  try { b = await req.json(); } catch { return Response.json({ error: "Bad request." }, { status: 400 }); }
  const md = typeof b.markdown === "string" ? b.markdown.slice(0, 30000).trim() : "";
  const n = Math.max(0, Math.min(20, Number(b.metrics) || 0));
  if (md.length < 40) return Response.json({ error: "Write at least one metric first." }, { status: 400 });
  if (!(await rateLimit(`a1submit:${u.id}`, 10, 3600))) return Response.json({ error: "Too many submissions in an hour. Try again later." }, { status: 429 });

  const open = await one<{ id: string }>(`select id from doubts where user_id=$1 and case_id=$2 and status <> 'resolved' and context->>'source'='assignment' order by created_at desc limit 1`, [u.id, KEY]);
  const did = open?.id ?? id("dbt_");
  if (!open) {
    await q(`insert into doubts (id,user_id,case_id,context,title) values ($1,$2,$3,$4,$5)`,
      [did, u.id, KEY, JSON.stringify({ source: "assignment", caseTitle: "Ask Ecomz · Act 2 · Assignment 1" }), "Review my metrics: Ask Ecomz, Assignment 1"]);
  } else {
    await q(`update doubts set status='open', updated_at=now() where id=$1`, [did]);
  }
  await q(`insert into doubt_messages (id,doubt_id,author_id,body) values ($1,$2,$3,$4)`,
    [id("dm_"), did, u.id, `${open ? "Resubmitted" : "Submitted"} ${n} metrics for review.\n\n${md}`]);
  await recordActivity(u.id, "doubt", did).catch(() => {});
  const staff = await q<{ id: string }>(`select id from users where role in ('mentor','admin')`);
  for (const s of staff) {
    await notify(s.id, { kind: "doubt", title: `${open ? "Resubmitted" : "New"} assignment: ${u.name || "A learner"}'s metrics`, body: "Ask Ecomz · Act 2 · Assignment 1", href: `/admin/inbox?id=${did}` });
  }
  return Response.json({ ok: true, id: did, resubmitted: !!open, at: new Date().toISOString() });
}
