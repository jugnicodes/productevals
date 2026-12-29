import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import BillingBanner from "@/components/BillingBanner";
import PricingTable from "@/components/billing/PricingTable";
import { getUser } from "@/lib/auth";
import { getBilling, STRIPE_LIVE } from "@/lib/billing";

export const metadata: Metadata = { title: "Plans and pricing" };

const FAQ = [
  ["Is Free really enough to learn?", "Yes. Four complete cases with all ten stations, two solved cases with video, every dataset, three ready-made judges, the tutor, Daily Trace and spaced reviews. Pro sells depth, building and mentor time, not the basics."],
  ["What counts as a token?", "One credit is $0.001 of model spend. Pro includes 6,000 credits a month (about $6 of Claude), enough for two or three full build-and-evaluate cycles on Haiku. You see the cost before every run, and warnings at 50%, 80% and 100%."],
  ["What happens when I run out?", "Building pauses until your allowance resets on the 1st, or you add a $10 top-up. Labs that don't need Claude keep working."],
  ["What if a payment fails?", "Pro stays on for 7 days while you update your card. After that you return to Free. Your work is never deleted on a downgrade, only locked."],
  ["Can I get a refund?", "Pro starts with a 7-day free trial. After that, ask within 14 days of a charge and we refund it in full."],
  ["Do you have regional or student prices?", "Yes. Prices in India start at ₹999 a month, and students get 50% off with a coupon. Tax (VAT, GST) is calculated by Stripe Tax at checkout."],
];

export default async function Pricing({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const sp = await searchParams;
  const u = await getUser();
  const billing = u && !u.is_guest ? await getBilling(u.id) : null;
  return (
    <AppShell user={u} crumbs={[{ label: "Plans" }]}>
      {u && !u.is_guest && <BillingBanner userId={u.id} />}
      {sp.checkout === "cancelled" && <div className="notice warn">Checkout was cancelled. Nothing was charged.</div>}
      <div className="col g8">
        <span className="lbl">Plans</span>
        <h1 style={{ fontSize: 40, maxWidth: 760 }}>Free teaches the method. Pro sells depth.</h1>
        <p className="mut" style={{ maxWidth: 640 }}>Four complete cases free, forever. Pro adds all ten, Build Studio with Claude and mentor time. Prices are founding-beta proposals we're testing with learners.</p>
      </div>
      <PricingTable
        signedIn={!!u && !u.is_guest}
        plan={u?.plan ?? "free"}
        status={billing?.status ?? null}
        interval={billing?.interval ?? null}
        live={STRIPE_LIVE}
      />
      <section className="col g16">
        <h2>Frequently asked</h2>
        <div className="card" style={{ padding: "0 22px" }}>
          {FAQ.map(([q, a]) => (
            <details key={q} style={{ borderBottom: "1px solid var(--line-2)" }}>
              <summary style={{ cursor: "pointer", padding: "18px 0", fontWeight: 600, fontSize: 16, fontFamily: "var(--display)" }}>{q}</summary>
              <p className="mut" style={{ paddingBottom: 18, maxWidth: 680 }}>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
