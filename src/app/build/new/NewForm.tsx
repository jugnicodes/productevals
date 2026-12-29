"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";
import { screenIdea } from "@/lib/build/safety";

export default function NewForm({ datasets, initial }: { datasets: { id: string; name: string; short: string }[]; initial: { dataset: string; name: string; idea: string } }) {
  const r = useRouter();
  const [name, setName] = useState(initial.name);
  const [desc, setDesc] = useState(initial.idea);
  const [dataset, setDataset] = useState(initial.dataset);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const s = screenIdea(`${name} ${desc}`);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const res = await api("/api/build", { name, description: desc, dataset });
      r.push(`/build/${res.id}?tab=describe`);
    } catch (e: any) { setErr(e.message); setBusy(false); }
  };
  return (
    <form onSubmit={submit} className="card pad col g16" style={{ maxWidth: 780 }}>
      <label className="f">Name<input className="in" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Resale listing helper" maxLength={80} /></label>
      <label className="f">The idea, in one paragraph
        <textarea className="ta" required value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Who uses it, what they give it, what it gives back, and what would go wrong if it's wrong." />
      </label>
      <label className="f">Start from an open dataset <span className="hint">optional · real records seed your test inputs</span>
        <select className="in" value={dataset} onChange={(e) => setDataset(e.target.value)}>
          <option value="">No dataset — my own idea</option>
          {datasets.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.short}</option>)}
        </select>
      </label>
      {s.blocked && <div className="notice bad small">This touches a blocked topic ({s.blocked}). Evals Lab can't help build it.</div>}
      {!s.blocked && s.risk.length > 0 && (
        <div className="notice warn small"><b>High-risk domain: {s.risk.join(", ")}.</b> That's allowed, and it's great practice. Your prototype will need a human-review gate for high-stakes outputs before it can pass its ship call.</div>
      )}
      {err && <div className="notice bad small" role="alert">{err}</div>}
      <div className="row"><button className="btn acc" disabled={busy || !!s.blocked || !name.trim() || !desc.trim()}>{busy ? <span className="spin" /> : null}Create prototype</button></div>
    </form>
  );
}
