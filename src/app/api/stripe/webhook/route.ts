import { verifySignature, handleStripeEvent, WEBHOOK_SECRET, type StripeEvent } from "@/lib/billing";
import { json, bad } from "@/lib/http";

// Stripe webhook: the only code path that changes a user's plan.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("stripe-signature"), WEBHOOK_SECRET)) return bad("invalid signature", 400);
  let ev: StripeEvent;
  try { ev = JSON.parse(raw); } catch { return bad("invalid payload", 400); }
  if (!ev?.id || !ev?.type) return bad("invalid event", 400);
  const result = await handleStripeEvent(ev);
  return json({ received: true, result });
}
