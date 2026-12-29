import { one } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { safeNext, signInAs } from "@/lib/authflow";

/**
 * "Join as a guest" on the sign-in page: for now every guest shares the demo learner (Maya),
 * so nothing to type. Set GUEST_SIGNIN=off to turn it off.
 */
const GUEST_ACCOUNT = "usr_demo";

export async function POST(req: Request) {
  if (process.env.GUEST_SIGNIN === "off") return bad("Guest entry is turned off.", 403);
  const b = await body<{ next?: string }>(req);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await rateLimit(`guest:${ip}`, 30, 900))) return bad("Too many attempts. Wait a few minutes.", 429);
  const u = await one<{ id: string }>(`select id from users where id=$1`, [GUEST_ACCOUNT]);
  if (!u) return bad("The guest account isn't set up on this server.", 404);
  await signInAs(u.id);
  return json({ ok: true, redirect: safeNext(b.next, "/home") });
}
