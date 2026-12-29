import Link from "next/link";
import Logo from "@/components/Logo";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { guestWorkSummary } from "@/lib/authflow";

/** Two-column auth layout from the Auth board: the form on the left, what happens to your work on the right. */
export default async function AuthFrame({ children, aside = true }: { children: React.ReactNode; aside?: boolean }) {
  const u = await getUser();
  const guest = u?.is_guest ? await guestWorkSummary(u.id) : null;
  return (
    <div className="dots" style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <header className="row between" style={{ padding: "18px 32px", borderBottom: "1px solid var(--line-2)", background: "var(--paper-2)" }}>
        <Logo />
        <Link href="/cases/listing/s/1" className="small">Try station 1 without an account</Link>
      </header>
      <main style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "center", alignItems: "flex-start", padding: "48px 20px" }}>
        <div className="card" style={{ flex: "0 1 440px", padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>{children}</div>
        {aside && (
          <aside className="col g16 hide-m" style={{ flex: "0 1 400px", paddingTop: 8 }}>
            <span className="lbl">After you sign in</span>
            <h2 style={{ fontSize: 28 }}>Your anonymous work moves with you.</h2>
            {guest && (guest.stations + guest.labels + guest.notes > 0) ? (
              <div className="card pad-s col g8">
                <span className="lbl">Found on this browser · will be merged</span>
                {guest.stations > 0 && <span className="row small"><Icon name="check" size={16} /> {guest.stations} station draft{guest.stations === 1 ? "" : "s"} saved</span>}
                {guest.labels > 0 && <span className="row small"><Icon name="tag" size={16} /> {guest.labels} labeled trace{guest.labels === 1 ? "" : "s"} kept</span>}
                {guest.notes > 0 && <span className="row small"><Icon name="note" size={16} /> {guest.notes} note{guest.notes === 1 ? "" : "s"}</span>}
              </div>
            ) : null}
            <ul className="col g8 mut" style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
              <li className="row top"><Icon name="check" size={16} style={{ marginTop: 2, color: "var(--ok)" }} /> Every draft, label, rubric and note is saved to your account.</li>
              <li className="row top"><Icon name="check" size={16} style={{ marginTop: 2, color: "var(--ok)" }} /> Resume on any device, at the exact trace you stopped.</li>
              <li className="row top"><Icon name="check" size={16} style={{ marginTop: 2, color: "var(--ok)" }} /> Four complete cases, two solved walkthroughs and every dataset are free.</li>
              <li className="row top"><Icon name="check" size={16} style={{ marginTop: 2, color: "var(--ok)" }} /> Sign out of all devices any time from Account.</li>
            </ul>
          </aside>
        )}
      </main>
    </div>
  );
}
