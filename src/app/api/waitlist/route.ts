import { q, id } from "@/lib/db";
import { json, bad, body, rateLimit } from "@/lib/http";
import { normEmail, validEmail } from "@/lib/authflow";
import { sendMail } from "@/lib/notify";

const ROLES = ["Consumer PM moving into AI", "AI PM", "AI engineer", "Career switcher", "Founder or student", "Team lead"];

export async function POST(req: Request) {
  const b = await body<{ email: string; role?: string; building?: string }>(req);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await rateLimit(`waitlist:${ip}`, 8, 3600))) return bad("Too many sign-ups from this network. Try later.", 429);
  const email = normEmail(b.email);
  if (!validEmail(email)) return bad("Enter a valid work email.");
  const role = ROLES.includes(String(b.role)) ? String(b.role) : null;
  const building = String(b.building ?? "").trim().slice(0, 300);
  const r = await q(`insert into waitlist (id,email,role,building) values ($1,$2,$3,$4) on conflict (email) do nothing returning id`, [id("w_"), email, role, building]);
  if (r.length) {
    await sendMail(email, "You're on the Evals Lab founding beta list",
      "Thanks for joining. Invites go out in small batches, starting with the hero case (Photo to listing).\n\nWhile you wait, you can try Station 1 without an account: " +
      (process.env.APP_URL ?? "http://localhost:3100") + "/cases/listing/s/1", "waitlist");
  }
  const pos = await q<{ n: number }>(`select count(*)::int n from waitlist`);
  return json({ ok: true, already: r.length === 0, position: pos[0]?.n ?? 0 });
}
