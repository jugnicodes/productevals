import { getUser } from "@/lib/auth";
import { json, bad, rateLimit } from "@/lib/http";
import { sendVerifyEmail } from "@/lib/authflow";
import { originOf } from "@/lib/billing";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest || !u.email) return bad("unauthorized", 401);
  if (u.email_verified) return json({ ok: true, already: true });
  if (!(await rateLimit(`resend:${u.id}`, 5, 3600))) return bad("Too many emails. Try again in an hour.", 429);
  await sendVerifyEmail(u.id, u.email, originOf(req));
  return json({ ok: true });
}
