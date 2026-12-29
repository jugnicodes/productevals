"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";

export function VisibilityToggles({ publicPortfolio, showHeatmap, handle }: { publicPortfolio: boolean; showHeatmap: boolean; handle: string | null }) {
  const [pub, setPub] = useState(publicPortfolio);
  const [heat, setHeat] = useState(showHeatmap);
  const set = async (k: "public_portfolio" | "show_heatmap", v: boolean) => {
    if (k === "public_portfolio") setPub(v); else setHeat(v);
    await api("/api/account", { action: "visibility", [k]: v }).catch(() => {});
  };
  return (
    <div className="col g8">
      <label className="row between" style={{ cursor: "pointer" }}><span className="small"><b>Public portfolio</b><br /><span className="hint">Skills, finished cases, badges and shared prototypes at a public link.</span></span><input type="checkbox" checked={pub} onChange={(e) => set("public_portfolio", e.target.checked)} style={{ width: 20, height: 20 }} /></label>
      <label className="row between" style={{ cursor: "pointer" }}><span className="small"><b>Show heatmap on portfolio</b></span><input type="checkbox" checked={heat} onChange={(e) => set("show_heatmap", e.target.checked)} style={{ width: 20, height: 20 }} disabled={!pub} /></label>
      {pub && handle && <Link className="btn alt sm" href={`/u/${handle}`} style={{ alignSelf: "flex-start" }}>View public page</Link>}
    </div>
  );
}

export function NotesList({ notes }: { notes: { id: string; ref_kind: string; ref: string; label: string; body: string; updated_at: string }[] }) {
  const [term, setTerm] = useState("");
  const list = useMemo(() => {
    const t = term.trim().toLowerCase();
    return t ? notes.filter((n) => (n.body + " " + n.label + " " + n.ref).toLowerCase().includes(t)) : notes;
  }, [notes, term]);
  return (
    <div className="col g8">
      <input className="in" placeholder="Search your notes" value={term} onChange={(e) => setTerm(e.target.value)} aria-label="Search notes" />
      {list.length === 0 && <p className="mut small">{notes.length ? "No notes match." : "No notes yet. Add a private note on any trace, station or Learn section."}</p>}
      {list.slice(0, 30).map((n) => (
        <div key={n.id} className="panel col g4" style={{ padding: 12 }}>
          <div className="row between wrap"><span className="mono xs mut">{n.ref_kind.toUpperCase()} · {n.label || n.ref}</span>{n.ref.startsWith("/") && <Link href={n.ref} className="xs">Open</Link>}</div>
          <p className="small" style={{ whiteSpace: "pre-wrap" }}>{n.body}</p>
        </div>
      ))}
    </div>
  );
}

export function CertificateButton() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="col g8">
      <button className="btn acc sm" disabled={busy} onClick={async () => {
        setBusy(true); setErr(null);
        try { const r = await api<{ id: string }>("/api/certificate", {}); window.location.assign(`/certificate/${r.id}`); }
        catch (e: any) { setErr(e.message); setBusy(false); }
      }}>Claim certificate</button>
      {err && <span className="notice bad small">{err}</span>}
    </div>
  );
}
