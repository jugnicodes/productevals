import { one } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { normEmail, sendResetEmail } from "@/lib/authflow";
import { originOf } from "@/lib/billing";

// Always answers the same way, so it can't be used to find out who has an account.
export async function POST(req: Request) {
  const { email: raw } = await body<{ email: string }>(req);
  const email = normEmail(raw);
  if (!(await rateLimit(`forgot:${email}`, 5, 3600))) return bad("Too many requests. Try again later.", 429);
  const u = await one<{ id: string }>(`select id from users where email=$1 and not is_guest`, [email]);
  if (u) await sendResetEmail(u.id, email, originOf(req));
  return json({ ok: true });
}
