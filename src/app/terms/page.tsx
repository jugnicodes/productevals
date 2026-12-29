import type { Metadata } from "next";
import LegalPage from "@/components/public/LegalPage";

export const metadata: Metadata = { title: "Terms of service" };

export default function Terms() {
  return (
    <LegalPage title="Terms of service" updated="21 December 2026">
      <div className="notice">Use Evals Lab to learn, keep your account to yourself, respect the dataset licenses, and we&apos;ll keep your work safe and give refunds within 14 days.</div>
      <h2>The service</h2>
      <p>Evals Lab is an online course where you practice evaluating AI products on case studies, and (on Pro) build prototypes with Claude. Case outputs are produced by AI or simulated for teaching, and are labeled as such. Nothing here is professional, legal, medical or financial advice.</p>
      <h2>Your account</h2>
      <ul>
        <li>You must be 18 or over and give accurate information.</li>
        <li>An account is for one person. Sharing a Pro account isn&apos;t allowed; we limit active sessions and may ask you to verify sign-ins.</li>
        <li>Keep your password safe. You can sign out of all devices from Account at any time.</li>
      </ul>
      <h2>Plans, billing and refunds</h2>
      <ul>
        <li>Pro is billed monthly or yearly through Stripe and starts with a 7-day free trial. It renews until you cancel; cancelling keeps Pro until the end of the period you paid for.</li>
        <li>Refunds: ask within 14 days of a charge and we&apos;ll refund it in full.</li>
        <li>If a payment fails, Pro stays on for 7 days, then your account returns to Free. Your work is never deleted on a downgrade, only locked.</li>
        <li>Claude usage is metered in credits (1 credit = $0.001 of model spend). Allowances reset monthly and don&apos;t roll over. Top-ups expire at the end of the month you bought them.</li>
        <li>Prices may change for new periods with 30 days&apos; notice. Founding beta prices are kept for life while your subscription stays active.</li>
      </ul>
      <h2>Acceptable use</h2>
      <ul>
        <li>Don&apos;t use Build Studio to create anything illegal, harmful, deceptive or that targets real people. High-risk domains (health, money, legal, children) are allowed for learning only with a human-review gate.</li>
        <li>Don&apos;t scrape the service, attack it, try to read sealed answers, or resell access.</li>
        <li>Don&apos;t put other people&apos;s personal data into prototypes.</li>
      </ul>
      <h2>Content and licenses</h2>
      <p>You own what you create: labels, rubrics, memos, prototypes. You give us a license to store and process it to run the service, and, only if you allow it, to feature an anonymized submission as a solved case. Course content is ours. Case datasets come from third parties under their own licenses (shown on every trace and data card); you must follow those licenses when you reuse them.</p>
      <h2>Mentors and calls</h2>
      <p>Mentors aim to answer within 48 hours but this is a target, not a guarantee. Missed calls without 12 hours&apos; notice count as used.</p>
      <h2>Liability</h2>
      <p>The service is provided &quot;as is&quot;. To the extent the law allows, our total liability is limited to what you paid us in the 12 months before the claim. Nothing limits liability that can&apos;t legally be limited.</p>
      <h2>Ending</h2>
      <p>You can delete your account any time. We may suspend accounts that break these terms, and will tell you why.</p>
      <h2>Law</h2>
      <p>[CONFIRM GOVERNING LAW AND VENUE]. If you&apos;re a consumer, you keep the protections of the law where you live.</p>
    </LegalPage>
  );
}
