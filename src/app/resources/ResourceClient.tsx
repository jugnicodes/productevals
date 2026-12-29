"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/Icon";
import { api } from "@/lib/client";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="btn alt sm" onClick={async () => { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1800); }}>
      <Icon name={ok ? "check" : "copy"} size={14} />{ok ? "Copied" : label}
    </button>
  );
}

export function DownloadButton({ text, filename }: { text: string; filename: string }) {
  const dl = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <button className="btn alt sm" onClick={dl}><Icon name="download" size={14} />Download .md</button>;
}

export function UseJudge({ prompt, protos, pro }: { prompt: string; protos: { id: string; name: string }[]; pro: boolean }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!pro) return <Link href="/pricing" className="btn alt sm"><Icon name="lock" size={13} />Use in my prototype</Link>;
  if (!protos.length) return <Link href="/build/new" className="btn alt sm">Use in my prototype</Link>;
  return (
    <div style={{ position: "relative" }}>
      <button className="btn alt sm" onClick={() => setOpen(!open)} aria-expanded={open}>Use in my prototype</button>
      {open && (
        <div className="card" style={{ position: "absolute", right: 0, top: 40, zIndex: 30, minWidth: 240, boxShadow: "0 10px 30px rgba(0,0,0,.12)", animation: "none" }}>
          {protos.map((p) => (
            <button key={p.id} className="opt" style={{ border: 0, borderBottom: "1px solid var(--line-3)", borderRadius: 0 }} onClick={async () => {
              await api(`/api/build/${p.id}`, { action: "setJudge", prompt });
              setMsg(p.id); setOpen(false);
            }}>{p.name}</button>
          ))}
        </div>
      )}
      {msg && <div className="xs" style={{ marginTop: 6 }}>Copied. <Link href={`/build/${msg}?tab=evaluate`}>Open the judge</Link></div>}
    </div>
  );
}

export function GlossarySearch({ items }: { items: { term: string; def: string; learn?: string }[] }) {
  const [qq, setQ] = useState("");
  const f = items.filter((i) => (i.term + " " + i.def).toLowerCase().includes(qq.toLowerCase()));
  return (
    <div className="col g16">
      <label className="row" style={{ maxWidth: 420 }}><span className="sr">Search the glossary</span>
        <input className="in" placeholder="Search terms…" value={qq} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="card">
        {f.map((g) => (
          <div key={g.term} id={g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")} style={{ padding: "14px 18px", borderBottom: "1px solid var(--line-3)", display: "grid", gridTemplateColumns: "minmax(160px,240px) 1fr", gap: 16 }}>
            <b>{g.term}</b>
            <span className="small">{g.def}{g.learn && <> <Link href={`/learn/${g.learn}`} className="xs">Learn more</Link></>}</span>
          </div>
        ))}
        {f.length === 0 && <div className="empty" style={{ margin: 16 }}>No match.</div>}
      </div>
    </div>
  );
}
