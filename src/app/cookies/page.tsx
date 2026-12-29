import type { Metadata } from "next";
import LegalPage from "@/components/public/LegalPage";

export const metadata: Metadata = { title: "Cookie notice" };

export default function Cookies() {
  return (
    <LegalPage title="Cookie notice" updated="21 December 2026">
      <div className="notice">We use a handful of strictly necessary cookies to keep you signed in and secure. No advertising cookies.</div>
      <div className="card tbl-wrap">
        <table>
          <thead><tr><th>Cookie</th><th>Purpose</th><th>Lasts</th><th>Type</th></tr></thead>
          <tbody>
            <tr><td className="mono small">el_session</td><td>Keeps you signed in, or keeps an anonymous trial&apos;s work on this browser until you sign up.</td><td>30 days</td><td>Strictly necessary</td></tr>
            <tr><td className="mono small">el_oauth</td><td>Protects Google and GitHub sign-in against forgery.</td><td>10 minutes</td><td>Strictly necessary</td></tr>
            <tr><td className="mono small">Stripe cookies</td><td>Set by Stripe on its checkout pages for fraud prevention.</td><td>Stripe&apos;s policy</td><td>Strictly necessary</td></tr>
            <tr><td className="mono small">Product analytics</td><td>If enabled, privacy-friendly analytics to measure which lessons help. Asked for before it&apos;s set.</td><td>Up to 12 months</td><td>Optional</td></tr>
          </tbody>
        </table>
      </div>
      <h2>Embedded videos</h2>
      <p>Solved-case videos use YouTube&apos;s privacy-enhanced mode (youtube-nocookie.com), which doesn&apos;t set cookies until you play a video.</p>
      <h2>Your choices</h2>
      <p>Strictly necessary cookies can&apos;t be switched off without breaking sign-in. You can clear cookies in your browser at any time; you&apos;ll simply be signed out.</p>
    </LegalPage>
  );
}
