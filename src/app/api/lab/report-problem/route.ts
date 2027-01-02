import { getUser } from "@/lib/auth";
import { json, bad, body, rateLimit } from "@/lib/http";
import { q, id } from "@/lib/db";

export async function POST(req: Request) {
  const b = await body<{ ref: string; body: string }>(req);
  if (!b.ref || !String(b.body ?? "").trim()) return bad("Describe the problem");
  const u = await getUser();
  if (!(await rateLimit(`report:${u?.id ?? "anon"}`, 10, 3600))) return bad("Too many reports", 429);
  await q(`insert into problem_reports (id,user_id,ref,body) values ($1,$2,$3,$4)`, [id("pr_"), u?.id ?? null, b.ref.slice(0, 200), String(b.body).slice(0, 3000)]);
  return json({ ok: true });
}
