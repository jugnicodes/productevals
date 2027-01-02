import { PublicHeader, PublicFooter } from "./PublicHeader";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "var(--paper)", minHeight: "100vh" }}>
      <PublicHeader />
      <main className="lp-wrap" style={{ maxWidth: 780, padding: "56px 20px 80px" }}>
        <article className="col g16 legal">
          <span className="lbl">Legal</span>
          <h1 style={{ fontSize: 40 }}>{title}</h1>
          <p className="mut small">Last updated {updated}. Plain-English summary first; the details follow.</p>
          <style>{`.legal h2{font-size:22px;margin-top:20px}.legal p,.legal li{color:var(--ink-3);font-size:15px;line-height:1.65}.legal ul{padding-left:20px;display:flex;flex-direction:column;gap:6px}`}</style>
          {children}
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}
