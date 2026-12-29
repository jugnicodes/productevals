import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Logo from "@/components/Logo";
import { getUser } from "@/lib/auth";
import { q } from "@/lib/db";

export const metadata: Metadata = { title: "Dev mailbox" };
export const dynamic = "force-dynamic";

/** Local mail catcher: every email the app sends lands here when no mail provider is configured. */
export default async function DevMail({ searchParams }: { searchParams: Promise<{ to?: string }> }) {
  const u = await getUser();
  if (process.env.NODE_ENV === "production" && u?.role !== "admin") notFound();
  const { to } = await searchParams;
  const mails = await q<{ id: string; to_email: string; subject: string; body: string; kind: string; created_at: string }>(
    `select * from outbox ${to ? "where to_email=$1" : ""} order by created_at desc limit 100`, to ? [to] : [],
  );
  const linkify = (s: string) =>
    s.split(/(https?:\/\/\S+)/g).map((part, i) => (/^https?:\/\//.test(part) ? <a key={i} href={part}>{part}</a> : <span key={i}>{part}</span>));
  return (
    <div className="dots" style={{ minHeight: "100vh" }}>
      <header className="row between" style={{ padding: "18px 32px", borderBottom: "1px solid var(--line-2)", background: "var(--paper-2)" }}>
        <Logo /><span className="chip sim">Local mail catcher · not sent</span>
      </header>
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "32px 20px" }} className="col g16">
        <h1>Dev mailbox</h1>
        <p className="mut">Set <code>RESEND_API_KEY</code> to deliver real email. Until then, verification, reset and notification emails are stored here.{to ? <> Showing mail to <b>{to}</b>.</> : null}</p>
        {mails.length === 0 && <div className="empty">No mail yet.</div>}
        {mails.map((m) => (
          <article key={m.id} className="card pad-s col g8">
            <div className="row between wrap"><b>{m.subject}</b><span className="mono xs mut">{new Date(m.created_at).toLocaleString()}</span></div>
            <div className="row xs mut wrap"><span>To: {m.to_email}</span><span className="chip">{m.kind}</span></div>
            <pre className="code light" style={{ margin: 0 }}>{linkify(m.body)}</pre>
          </article>
        ))}
      </main>
    </div>
  );
}
