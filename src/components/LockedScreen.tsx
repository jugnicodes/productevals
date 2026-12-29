import Link from "next/link";
import AppShell from "./AppShell";
import Icon from "./Icon";

/** Shown in place of a section the account can't open yet. */
export default function LockedScreen({ label }: { label: string }) {
  return (
    <AppShell crumbs={[{ label }]}>
      <div className="card pad col g12" style={{ maxWidth: 520, margin: "48px auto", alignItems: "center", textAlign: "center", animation: "none" }}>
        <span style={{ width: 56, height: 56, borderRadius: "50%", background: "#EFEDE6", display: "grid", placeItems: "center", color: "var(--ink)" }}><Icon name="lock" size={26} /></span>
        <h2>{label} is locked</h2>
        <p className="mut small" style={{ maxWidth: 380 }}>It isn&apos;t open on your account yet. For now you can play Ask Ecomz in Story mode, work through Learn, and see your profile and plans.</p>
        <div className="row wrap" style={{ gap: 8, justifyContent: "center" }}>
          <Link className="btn acc sm" href="/play/ask-larkbay">Play Ask Ecomz <Icon name="arrow" size={13} /></Link>
          <Link className="btn alt sm" href="/home">Back home</Link>
        </div>
      </div>
    </AppShell>
  );
}
