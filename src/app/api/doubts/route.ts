import { ensureUser, getUser } from "@/lib/auth";
import { q, id } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { doubtQuota, caseTitle, stationName } from "@/lib/mentoring";
import { recordActivity } from "@/lib/activity";
import { notify } from "@/lib/notify";

export async function GET() {
  const u = await getUser();
  if (!u) return json({ doubts: [] });
  const rows = await q(`select id,title,status,case_id,station,trace_id,is_public,created_at,updated_at from doubts where user_id=$1 order by updated_at desc`, [u.id]);
  return json({ doubts: rows });
}

export async function POST(req: Request) {
  const b = await body<{ caseId?: string; station?: number; traceId?: string; draft?: unknown; title?: string; body?: string; source?: string }>(req);
  const title = (b.title ?? "").trim().slice(0, 200);
  const text = (b.body ?? "").trim().slice(0, 8000);
  if (title.length < 5) return bad("Give your doubt a short title (5+ characters).");
  if (text.length < 10) return bad("Describe your doubt in a sentence or two.");
  const u = await ensureUser();
  if (u.is_guest) return bad("Sign up free to ask a mentor — your doubts and their answers are kept in your account.", 401, { signup: true });
  if (!(await rateLimit(`doubt:${u.id}`, 10, 3600))) return bad("Too many doubts in an hour. Try again later.", 429);
  const quota = await doubtQuota(u);
  if (quota.limit !== null && quota.left === 0)
    return bad(`You've used your ${quota.limit} free doubts this month. Pro includes unlimited doubts with a 48-hour reply target.`, 402, { upgrade: true });

  const did = id("dbt_");
  const context = { draft: b.draft ?? null, source: b.source ?? null, caseTitle: b.caseId ? caseTitle(b.caseId) : null };
  await q(
    `insert into doubts (id,user_id,case_id,station,trace_id,context,title) values ($1,$2,$3,$4,$5,$6,$7)`,
    [did, u.id, b.caseId || null, Number.isFinite(Number(b.station)) && b.station ? Number(b.station) : null, b.traceId || null, JSON.stringify(context), title],
  );
  await q(`insert into doubt_messages (id,doubt_id,author_id,body) values ($1,$2,$3,$4)`, [id("dm_"), did, u.id, text]);
  await recordActivity(u.id, "doubt", did);
  const staff = await q<{ id: string }>(`select id from users where role in ('mentor','admin')`);
  for (const s of staff) {
    await notify(s.id, {
      kind: "doubt",
      title: `New doubt: ${title}`,
      body: [caseTitle(b.caseId), stationName(b.station)].filter(Boolean).join(" · ") + ` · ${u.plan === "pro" ? "Pro" : "Free"}`,
      href: `/admin/inbox?id=${did}`,
    });
  }
  return json({ ok: true, id: did, quota: await doubtQuota(u) });
}
