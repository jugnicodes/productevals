import { q } from "@/lib/db";
import { LIVE } from "@/lib/gateway";
import { json } from "@/lib/http";

export async function GET() {
  const r = await q<{ n: number }>("select count(*)::int n from users");
  return json({ ok: true, users: r[0].n, claude: LIVE ? "live" : "simulated", stripe: process.env.STRIPE_SECRET_KEY ? "live" : "simulated" });
}
