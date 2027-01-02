import { getUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { STRIPE_LIVE, originOf, postSignedEvent, simEvent, simSubscription } from "@/lib/billing";
import { json, bad, body } from "@/lib/http";

/**
 * Simulated Customer Portal (test mode). Each action emits the signed webhook Stripe would send,
 * so plan changes still only happen in the webhook handler. With live Stripe, use /api/billing/portal.
 */
type Action = "cancel" | "resume" | "switch_yearly" | "switch_monthly" | "fail_payment" | "pay_now" | "end_now";
export async function POST(req: Request) {
  if (STRIPE_LIVE) return bad("Use the Stripe billing portal", 400);
  const u = await getUser();
  if (!u || u.is_guest) return bad("Sign in first", 401);
  const { action } = await body<{ action: Action }>(req);
  const s = await one<any>(`select * from subscriptions where user_id=$1`, [u.id]);
  if (!s || !s.subscription_id) return bad("No subscription", 404);
  const origin = originOf(req);
  const kind = s.interval === "year" ? "pro_yearly" : "pro_monthly";
  const base = (over: Record<string, any>) =>
    simSubscription(u.id, kind, {
      id: s.subscription_id, status: s.status, cancel_at_period_end: s.cancel_at_period_end,
      current_period_end: s.current_period_end ? Math.floor(new Date(s.current_period_end).getTime() / 1000) : undefined,
      ...over,
    });
  const cents = (k: string) => (k === "pro_yearly" ? 24900 : 2900);
  switch (action) {
    case "cancel":
      await postSignedEvent(origin, simEvent("customer.subscription.updated", base({ cancel_at_period_end: true })));
      break;
    case "resume":
      await postSignedEvent(origin, simEvent("customer.subscription.updated", base({ cancel_at_period_end: false })));
      break;
    case "switch_yearly":
    case "switch_monthly": {
      const k = action === "switch_yearly" ? "pro_yearly" : "pro_monthly";
      await postSignedEvent(origin, simEvent("customer.subscription.updated", base({
        items: { data: [{ price: { unit_amount: cents(k), recurring: { interval: k === "pro_yearly" ? "year" : "month" } } }] },
        metadata: { userId: u.id, kind: k },
      })));
      break;
    }
    case "fail_payment":
      await postSignedEvent(origin, simEvent("invoice.payment_failed", { id: `in_sim_${Date.now()}`, customer: `cus_sim_${u.id}`, metadata: { userId: u.id } }));
      break;
    case "pay_now":
      await postSignedEvent(origin, simEvent("invoice.paid", { id: `in_sim_${Date.now()}`, customer: `cus_sim_${u.id}`, amount_paid: Math.round(Number(s.amount_usd || 29) * 100), metadata: { userId: u.id } }));
      await postSignedEvent(origin, simEvent("customer.subscription.updated", base({ status: "active" })));
      break;
    case "end_now":
      await postSignedEvent(origin, simEvent("customer.subscription.deleted", { id: s.subscription_id, customer: `cus_sim_${u.id}`, status: "canceled", metadata: { userId: u.id } }));
      break;
    default:
      return bad("Unknown action");
  }
  return json({ ok: true });
}
