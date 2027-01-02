import { getUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { STRIPE_LIVE, ensureSimTables, originOf, postSignedEvent, simEvent, simSubscription } from "@/lib/billing";
import { json, bad, body } from "@/lib/http";

// TEST MODE ONLY: completes a simulated checkout by emitting the signed events Stripe would send.
export async function POST(req: Request) {
  if (STRIPE_LIVE) return bad("Simulator is disabled when Stripe is configured", 404);
  const u = await getUser();
  if (!u) return bad("Sign in first", 401);
  const { session, outcome } = await body<{ session: string; outcome?: "success" | "decline" }>(req);
  await ensureSimTables();
  const s = await one<{ id: string; user_id: string; kind: string; amount_usd: string; status: string }>(`select * from sim_checkouts where id=$1`, [session]);
  if (!s || s.user_id !== u.id) return bad("Checkout session not found", 404);
  if (s.status !== "open") return bad("This checkout is already complete", 409);
  if (outcome === "decline") return bad("Your card was declined (test card 4000 0000 0000 0002).", 402);

  const origin = originOf(req);
  const amountCents = Math.round(Number(s.amount_usd) * 100);
  const isSub = s.kind === "pro_monthly" || s.kind === "pro_yearly";
  const sub = isSub ? simSubscription(u.id, s.kind as "pro_monthly" | "pro_yearly", { items: { data: [{ price: { unit_amount: amountCents, recurring: { interval: s.kind === "pro_yearly" ? "year" : "month" } } }] } }) : null;

  await postSignedEvent(origin, simEvent("checkout.session.completed", {
    id: s.id, object: "checkout.session", mode: isSub ? "subscription" : "payment",
    client_reference_id: u.id, customer: `cus_sim_${u.id}`, amount_total: isSub ? 0 : amountCents,
    metadata: { userId: u.id, kind: s.kind }, subscription: isSub ? sub!.id : null,
  }));
  if (isSub) {
    await postSignedEvent(origin, simEvent("customer.subscription.created", sub));
    await postSignedEvent(origin, simEvent("invoice.paid", { id: `in_sim_${Date.now()}`, customer: `cus_sim_${u.id}`, amount_paid: 0, metadata: { userId: u.id } }));
  }
  await q(`update sim_checkouts set status='complete' where id=$1`, [s.id]);
  return json({ ok: true, redirect: s.kind === "call" ? "/calls?purchased=1" : s.kind === "topup" ? "/account?checkout=success#tokens" : "/home?welcome=pro" });
}
