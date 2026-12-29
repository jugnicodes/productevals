import { getUser } from "@/lib/auth";
import { createPortal, originOf } from "@/lib/billing";
import { json, bad } from "@/lib/http";

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  try {
    return json({ url: await createPortal(u.id, originOf(req)) });
  } catch (e: any) {
    return bad(e?.message ?? "Portal unavailable", 502);
  }
}
