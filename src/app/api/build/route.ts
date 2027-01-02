import { getUser } from "@/lib/auth";
import { q, id } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { entitlements } from "@/lib/plans";
import { screenIdea } from "@/lib/build/safety";
import { recordActivity } from "@/lib/activity";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in to build a prototype.", 401);
  if (!entitlements(u.plan).buildStudio && u.role === "learner") return bad("Build Studio is part of Pro.", 402, { upgrade: "/pricing" });
  if (!(await rateLimit(`proto:${u.id}`, 20, 3600))) return bad("Too many new prototypes this hour.", 429);
  const b = await body<{ name?: string; description?: string; dataset?: string }>(req);
  const name = (b.name ?? "").trim().slice(0, 80);
  const description = (b.description ?? "").trim().slice(0, 2000);
  if (!name || !description) return bad("Give your prototype a name and a one-paragraph idea.");
  const s = screenIdea(`${name} ${description}`);
  if (s.blocked) return bad(`This idea touches a blocked topic (${s.blocked}). Evals Lab can't help build it. Try a different idea.`, 422, { blocked: s.blocked });
  const pid = id("pr_");
  await q(`insert into prototypes (id,user_id,name,idea) values ($1,$2,$3,$4)`, [
    pid, u.id, name, JSON.stringify({ name, description, dataset: b.dataset || undefined, risk: s.risk }),
  ]);
  await recordActivity(u.id, "build", pid);
  return json({ id: pid, risk: s.risk });
}
