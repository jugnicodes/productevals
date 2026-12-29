import { getUser } from "@/lib/auth";
import { q, one, id } from "@/lib/db";
import { json, bad } from "@/lib/http";
import { certificateCheck } from "@/lib/certificate";
import { getProgress } from "@/lib/progress";
import { notify } from "@/lib/notify";

export async function POST() {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  const existing = await one<{ id: string }>(`select id from certificates where user_id=$1 order by issued_at desc limit 1`, [u.id]);
  if (existing) return json({ id: existing.id });
  const check = await certificateCheck(u.id, u.plan);
  if (!check.ok) return bad("Not yet: " + check.items.filter((i) => !i.done).map((i) => i.label.toLowerCase()).join(", "), 403, { items: check.items });
  const p = await getProgress(u.id);
  const cid = "EL-" + id().slice(0, 10).toUpperCase();
  await q(`insert into certificates (id,user_id,title,evidence) values ($1,$2,$3,$4)`, [
    cid, u.id, "Certified in AI Product Evals",
    JSON.stringify({ cases: p.cases.filter((c) => c.done).map((c) => ({ id: c.id, title: c.title, scores: c.scores })), skills: p.skills }),
  ]);
  await notify(u.id, { kind: "billing", title: "Your certificate is ready", body: "Share its verification link with employers.", href: `/certificate/${cid}`, email: true });
  return json({ id: cid });
}
