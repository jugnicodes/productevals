import { getUser } from "@/lib/auth";
import { createCheckout, originOf, type CheckoutKind } from "@/lib/billing";
import { json, bad, body, rateLimit } from "@/lib/http";

const KINDS: CheckoutKind[] = ["pro_monthly", "pro_yearly", "topup", "call"];

export async function POST(req: Request) {
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401, { redirect: "/signup?next=/pricing" });
  const b = await body<{ kind: CheckoutKind; coupon?: string }>(req);
  if (!KINDS.includes(b.kind)) return bad("Unknown product");
  if (!(await rateLimit(`checkout:${u.id}`, 20, 3600))) return bad("Too many attempts, try again later", 429);
  if ((b.kind === "pro_monthly" || b.kind === "pro_yearly") && u.plan === "pro") return bad("You're already on Pro. Manage it from your account.", 409, { redirect: "/account#billing" });
  if (b.kind === "topup" && u.plan !== "pro") return bad("Top-ups are for Pro members", 403);
  try {
    const url = await createCheckout({ userId: u.id, email: u.email, kind: b.kind, coupon: b.coupon ?? null, origin: originOf(req) });
    return json({ url });
  } catch (e: any) {
    return bad(e?.message ?? "Checkout failed", 502);
  }
}
