import { one } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { createAccount, normEmail, passwordProblem, safeNext, sendVerifyEmail, validEmail } from "@/lib/authflow";
import { originOf } from "@/lib/billing";

export async function POST(req: Request) {
  const b = await body<{ email: string; name: string; password: string; next?: string }>(req);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await rateLimit(`signup:${ip}`, 10, 3600))) return bad("Too many sign-ups from this network. Try again in an hour.", 429);
  const email = normEmail(b.email);
  const name = (b.name ?? "").trim().slice(0, 80);
  if (!validEmail(email)) return bad("Enter a valid email address.", 400, { field: "email" });
  if (!name) return bad("Tell us your name.", 400, { field: "name" });
  const pw = passwordProblem(b.password);
  if (pw) return bad(pw, 400, { field: "password" });
  if (await one(`select 1 from users where email=$1`, [email])) return bad("That email already has an account. Sign in instead.", 409, { field: "email" });
  const { user, upgradedGuest } = await createAccount({ email, name, password: b.password });
  await sendVerifyEmail(user.id, email, originOf(req));
  const next = safeNext(b.next, "/home");
  return json({ ok: true, upgradedGuest, redirect: `/welcome?next=${encodeURIComponent(next)}` });
}
