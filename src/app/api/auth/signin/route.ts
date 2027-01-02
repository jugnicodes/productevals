import { one } from "@/lib/db";
import { verifyPassword } from "@/lib/auth";
import { json, bad, body, rateLimit } from "@/lib/http";
import { normEmail, safeNext, signInAs } from "@/lib/authflow";

export async function POST(req: Request) {
  const b = await body<{ email: string; password: string; next?: string }>(req);
  const email = normEmail(b.email);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await rateLimit(`signin:${ip}`, 30, 900)) || !(await rateLimit(`signin:${email}`, 10, 900)))
    return bad("Too many attempts. Wait 15 minutes or reset your password.", 429);
  const u = await one<{ id: string; password_hash: string | null; role: string; onboarding: any }>(
    `select id, password_hash, role, onboarding from users where email=$1 and not is_guest`, [email]);
  if (!u || !verifyPassword(String(b.password ?? ""), u.password_hash)) {
    return bad(u && !u.password_hash ? "This account signs in with Google or GitHub." : "Email or password is wrong.", 401);
  }
  await signInAs(u.id);
  const fallback = u.role === "learner" ? "/home" : "/admin";
  return json({ ok: true, redirect: safeNext(b.next, fallback) });
}
