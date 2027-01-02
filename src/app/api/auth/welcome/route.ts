import { q } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { json, bad, body } from "@/lib/http";
import { safeNext } from "@/lib/authflow";
import { sectionOff } from "@/lib/access";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("unauthorized", 401);
  const b = await body<{ role?: string; goal?: string; timezone?: string; confidence?: number; next?: string; company?: string }>(req);
  let tz = typeof b.timezone === "string" ? b.timezone : u.timezone;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "UTC"; }
  const conf = Math.max(1, Math.min(5, Math.round(Number(b.confidence) || 0)));
  const onboarding = { ...(u.onboarding ?? {}), done: true, role: b.role ?? null, goal: b.goal ?? null, at: new Date().toISOString() };
  const confidence = [...(u.confidence ?? [])];
  if (conf) confidence.push({ at: new Date().toISOString(), value: conf, when: "baseline" });
  await q(`update users set job_role=coalesce($2, job_role), timezone=$3, onboarding=$4, confidence=$5, company=coalesce($6, company) where id=$1`, [
    u.id, (b.role ?? "").slice(0, 80) || null, tz, JSON.stringify(onboarding), JSON.stringify(confidence), (b.company ?? "").slice(0, 80) || null,
  ]);
  const pick = b.goal === "build" ? "/build" : b.goal === "watch" ? "/solved" : "/home";
  const start = sectionOff(pick, u.role) ? "/home" : pick;
  return json({ ok: true, redirect: safeNext(b.next && b.next !== "/home" ? b.next : start, "/home") });
}
