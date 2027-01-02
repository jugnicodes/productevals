import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/public/LegalPage";

export const metadata: Metadata = { title: "Privacy notice" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy notice" updated="21 December 2026">
      <div className="notice">We collect what we need to teach you and run the service, we don&apos;t sell it, and you can download or delete all of it from your account at any time.</div>
      <h2>Who we are</h2>
      <p>Evals Lab (&quot;we&quot;) runs productevals.co [CONFIRM LEGAL ENTITY AND ADDRESS]. We are the data controller (a &quot;data fiduciary&quot; under India&apos;s Digital Personal Data Protection Act, 2023) for the personal data described here. Contact: privacy@productevals.co.</p>
      <h2>What we collect</h2>
      <ul>
        <li><b>Account data:</b> name, email, password hash (never the password), optional role, company and timezone, and logins you connect (Google, GitHub).</li>
        <li><b>Learning data:</b> your drafts, labels, rubrics, judges, notes, bookmarks, station results, debrief and tutor messages, doubts, and prototypes you build.</li>
        <li><b>Usage data:</b> qualifying actions for your streak, token usage per model call, pages you use (product analytics, if enabled), and error reports.</li>
        <li><b>Billing data:</b> plan, invoices and subscription status from Stripe. Card details go straight to Stripe and never touch our servers.</li>
        <li><b>Waitlist data:</b> email, role and, if you choose, what you&apos;re building.</li>
      </ul>
      <h2>Why we use it (and our legal basis)</h2>
      <ul>
        <li>To provide the course and save your work across devices (contract).</li>
        <li>To meter and cap model usage, prevent abuse and keep the service secure (legitimate interests).</li>
        <li>To bill you and meet tax obligations (contract, legal obligation).</li>
        <li>To send product emails you can turn off per type, and marketing only if you opt in (consent).</li>
      </ul>
      <h2>What we send to AI providers</h2>
      <p>When you use features powered by Claude (live judges, Build Studio, the tutor), the text needed for that request is sent to Anthropic through our metered gateway. We don&apos;t send your name or email with it. Don&apos;t paste personal or confidential data into prototypes.</p>
      <h2>Who we share with</h2>
      <p>Processors that run the service for us under contract: hosting and database, Stripe (payments, tax), an email provider, Anthropic (model calls), a scheduling tool for mentor calls, and error monitoring and analytics. We never sell personal data. Public doubts you mark public appear without your name. Your portfolio is public only if you turn it on.</p>
      <h2>How long we keep it</h2>
      <p>For as long as you have an account. When you delete your account, we erase your data immediately from the live database and from backups within 30 days, except invoices we must keep for tax law.</p>
      <h2>Your rights</h2>
      <p>Under the GDPR (EU/UK) and India&apos;s DPDP Act you can access, correct, port and erase your data, withdraw consent, object to processing, and nominate someone to exercise your rights if you can&apos;t. Most of this is self-serve:</p>
      <ul>
        <li><Link href="/account#data">Download everything</Link> as one JSON file.</li>
        <li><Link href="/account#profile">Correct your profile</Link>, and <Link href="/account#notifications">change notification choices</Link>.</li>
        <li><Link href="/account#data">Delete your account</Link>.</li>
      </ul>
      <p>For anything else, or to raise a grievance, email privacy@productevals.co. We reply within 30 days. You can also complain to your data protection authority or, in India, the Data Protection Board.</p>
      <h2>Security</h2>
      <p>Passwords are hashed with scrypt, sessions use httpOnly cookies, admin actions are audit-logged, and backups are encrypted and tested monthly.</p>
      <h2>Children</h2>
      <p>Evals Lab is for people aged 18 and over. We don&apos;t knowingly collect data from children.</p>
      <h2>Changes</h2>
      <p>If we change this notice in a meaningful way we&apos;ll email you before it takes effect.</p>
    </LegalPage>
  );
}
