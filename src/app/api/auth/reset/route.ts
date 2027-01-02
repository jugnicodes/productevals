import { q } from "@/lib/db";
import { consumeEmailToken, hashPassword } from "@/lib/auth";
import { json, bad, body, rateLimit } from "@/lib/http";
import { passwordProblem, signInAs } from "@/lib/authflow";
import { audit } from "@/lib/notify";

export async function POST(req: Request) {
  const b = await body<{ token: string; password: string }>(req);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await rateLimit(`reset:${ip}`, 20, 3600))) return bad("Too many attempts.", 429);
  const p = passwordProblem(b.password);
  if (p) return bad(p, 400);
  const uid = await consumeEmailToken(String(b.token ?? ""), "reset");
  if (!uid) return bad("This reset link has expired or was already used. Ask for a new one.", 400);
  await q(`update users set password_hash=$2, email_verified=true where id=$1`, [uid, hashPassword(b.password)]);
  await q(`delete from sessions where user_id=$1`, [uid]); // old sessions end on password change
  await signInAs(uid);
  await audit(uid, "auth.password_reset", uid);
  return json({ ok: true, redirect: "/home" });
}
