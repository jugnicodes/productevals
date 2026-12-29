"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import "@/components/lab/lab.css";

type Step = { station: number; title: string; looked: string; did: string; found: string; mistake: string; video?: { youtubeId: string; start: number } };
type Teaser = { station: number; title: string };

export default function Walkthrough({ caseId, teasers, initial }: { caseId: string; teasers: Teaser[]; initial: { step: number; prediction: string | null; reveal: Step }[] }) {
  const [revealed, setRevealed] = useState<Record<number, { prediction: string; s: Step }>>(Object.fromEntries(initial.map((i) => [i.step, { prediction: i.prediction ?? "", s: i.reveal }])));
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);
  const reveal = async (i: number) => {
    setBusy(i);
    try { const r = await api<{ step: Step }>("/api/solved", { caseId, step: i, prediction: drafts[i] ?? "" }); setRevealed((m) => ({ ...m, [i]: { prediction: drafts[i] ?? "", s: r.step } })); }
    finally { setBusy(null); }
  };
  const next = teasers.findIndex((_, i) => !revealed[i]);
  return (
    <ol className="col g16 lab-fx" style={{ listStyle: "none", padding: 0, margin: 0 }}>
      {teasers.map((t, i) => {
        const r = revealed[i];
        const open = r || i === next;
        return (
          <li key={i} className="card pad col g12" style={{ animation: "none", opacity: open ? 1 : 0.55 }} id={`step-${i + 1}`}>
            <div className="row between"><span className="lbl">Station {t.station}</span>{r ? <span className="chip good">Revealed</span> : i === next ? <span className="chip acc">Your turn</span> : null}</div>
            <h3>{t.title}</h3>
            {!r && i === next && (
              <>
                <label className="small b" htmlFor={`p-${i}`}>Before you look: what would you do here, and what do you expect to find?</label>
                <textarea id={`p-${i}`} className="in" rows={3} value={drafts[i] ?? ""} onChange={(e) => setDrafts((d) => ({ ...d, [i]: e.target.value }))} placeholder="Two sentences is enough." />
                <div className="row wrap">
                  <button className="btn acc" disabled={busy === i || !(drafts[i] ?? "").trim()} onClick={() => reveal(i)}>{busy === i ? <span className="spin" /> : "Lock prediction & reveal"}</button>
                  <button className="btn ghost sm" disabled={busy === i} onClick={() => reveal(i)}>Skip prediction</button>
                </div>
              </>
            )}
            {r && (
              <div className="col g12" style={{ animation: "rise .3s" }}>
                {r.prediction && <div className="panel small" style={{ padding: 12 }}><span className="lbl">You predicted</span><p style={{ margin: "4px 0 0" }}>{r.prediction}</p></div>}
                {r.s.video && <div style={{ position: "relative", paddingTop: "56.25%" }}><iframe title={`Walkthrough video: ${r.s.title}`} src={`https://www.youtube-nocookie.com/embed/${r.s.video.youtubeId}?start=${r.s.video.start}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }} allowFullScreen loading="lazy" /></div>}
                <div className="grid g2" style={{ gap: 12 }}>
                  <div><span className="lbl">What the expert looked at</span><p className="small" style={{ marginTop: 4 }}>{r.s.looked}</p></div>
                  <div><span className="lbl">What they did</span><p className="small" style={{ marginTop: 4 }}>{r.s.did}</p></div>
                  <div><span className="lbl">What they found</span><p className="small" style={{ marginTop: 4 }}><b>{r.s.found}</b></p></div>
                  <div><span className="lbl" style={{ color: "var(--bad)" }}>Common mistake</span><p className="small" style={{ marginTop: 4 }}>{r.s.mistake}</p></div>
                </div>
                <Link className="small" href={`/cases/${caseId}/s/${r.s.station}`}>Try Station {r.s.station} yourself →</Link>
              </div>
            )}
          </li>
        );
      })}
      {next === -1 && <li className="notice">Walkthrough complete. <Link href={`/cases/${caseId}/report`}>Compare with your own eval report →</Link></li>}
    </ol>
  );
}
