import { getUser } from "@/lib/auth";
import { json } from "@/lib/http";
import { doubtQuota } from "@/lib/mentoring";

export async function GET() {
  const u = await getUser();
  if (!u || u.is_guest) return json({ signedIn: false, plan: "free", used: 0, limit: 3, left: 3 });
  return json({ signedIn: true, plan: u.plan, ...(await doubtQuota(u)) });
}
