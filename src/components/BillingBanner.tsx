import Link from "next/link";
import { headers } from "next/headers";
import { getBilling, expireGrace } from "@/lib/billing";
import Icon from "./Icon";

/**
 * Shows the payment-failed grace banner (and trial / cancellation notices).
 * Usage: <BillingBanner userId={user.id} /> in any server component.
 */
export default async function BillingBanner({ userId, compact = false }: { userId: string; compact?: boolean }) {
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3100"}`;
  await expireGrace(userId, origin);
  const b = await getBilling(userId);
  const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");
  if (b.status === "past_due" && b.graceUntil) {
    return (
      <div className="notice bad row wrap" role="alert" style={{ gap: 12, margin: compact ? 0 : undefined }}>
        <Icon name="alert" />
        <span><b>Payment failed.</b> We couldn't charge your card. Pro stays on until {fmt(b.graceUntil)}, then your plan returns to Free. Your work is never deleted, only locked.</span>
        <Link href="/account#billing" className="btn bad sm" style={{ marginLeft: "auto" }}>Update card</Link>
      </div>
    );
  }
  if (b.plan === "pro" && b.cancelAtPeriodEnd && b.periodEnd) {
    return (
      <div className="notice warn row wrap" style={{ gap: 12 }}>
        <Icon name="calendar" /><span>Pro ends on {fmt(b.periodEnd)}. You keep everything you made.</span>
        <Link href="/account#billing" className="btn alt sm" style={{ marginLeft: "auto" }}>Keep Pro</Link>
      </div>
    );
  }
  if (b.status === "trialing" && b.periodEnd && !compact) {
    return (
      <div className="notice row wrap" style={{ gap: 12 }}>
        <Icon name="spark" /><span>Pro trial: {Math.max(0, Math.ceil((new Date(b.periodEnd).getTime() - Date.now()) / 86400e3))} days left. Your card is charged on {fmt(b.periodEnd)} unless you cancel.</span>
      </div>
    );
  }
  return null;
}
