"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "../Icon";
import AskMentor from "../AskMentor";
import { api } from "@/lib/client";
import "./lab.css";

export interface Result {
  score: number;
  headline: string;
  feedback: { tone: "good" | "bad" | "info"; text: string }[];
  reveal: any;
  blocking?: string;
  at: string;
}

export function useSubmit(caseId: string, station: number, initial: Result | null) {
  const [result, setResult] = useState<Result | null>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const submit = async (submission: unknown) => {
    setBusy(true); setError(null);
    try {
      const r = await api<{ result: Result }>("/api/lab/submit", { caseId, station, submission });
      setResult(r.result);
      router.refresh();
      setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e: any) {
      if (e?.data?.reason === "signup") router.push(`/signup?next=/cases/${caseId}/s/${station}`);
      setError(e.message);
    } finally { setBusy(false); }
  };
  const retake = async () => {
    await api("/api/lab/submit", { caseId, station, retake: true });
    setResult(null);
    router.refresh();
  };
  return { result, busy, error, submit, retake };
}

export function SubmitBar({ onSubmit, busy, disabled, error, label = "Submit station", hint }: { onSubmit: () => void; busy: boolean; disabled?: boolean; error?: string | null; label?: string; hint?: string }) {
  return (
    <div className="card pad-s row wrap between" style={{ position: "sticky", bottom: 12, zIndex: 10, boxShadow: "0 8px 30px rgba(0,0,0,.08)", animation: "none" }}>
      <span className="mut small">{error ? <span style={{ color: "var(--bad)" }}>{error}</span> : hint ?? "Answers unlock after you submit. You can retake any station."}</span>
      <button className="btn acc cb" onClick={onSubmit} disabled={busy || disabled}>{busy ? <span className="spin" /> : <Icon name="check" size={16} />}{label}</button>
    </div>
  );
}

// station → course module (mirrors STATION_MODULE in lib/course.ts; this file is a client component)
const stationModule: Record<number, number> = { 1: 1, 2: 1, 3: 3, 4: 5, 5: 3, 6: 5, 7: 11, 8: 12, 9: 9, 10: 9 };
const nextLearn: Record<number, string> = { 1: "why-pass-rates-lie", 2: "rubrics", 3: "slices", 4: "sample-size", 5: "error-analysis", 6: "judge-calibration", 7: "launch-memos", 8: "regressions", 9: "hitl", 10: "launch-memos" };

export function ResultPanel({ result, caseId, station, onRetake, children }: { result: Result; caseId: string; station: number; onRetake: () => void; children?: React.ReactNode }) {
  const pct = Math.round(result.score * 100);
  const tone = result.blocking ? "bad" : pct >= 80 ? "good" : pct >= 55 ? "warn" : "bad";
  return (
    <section id="result" className="card ink pad col g16" aria-live="polite" style={{ scrollMarginTop: 80 }}>
      <div className="row wrap between">
        <div className="col g4">
          <span className="lbl">Debrief · Station {station}</span>
          <h2 style={{ fontSize: 24, maxWidth: 820 }}>{result.headline}</h2>
        </div>
        <div className="col g4" style={{ alignItems: "flex-end" }}>
          <span className="num-xl" style={{ color: tone === "good" ? "var(--ok)" : tone === "bad" ? "var(--bad)" : "var(--warn-ink)" }}>{pct}%</span>
          <span className="mut xs mono">evidence for your skill level</span>
        </div>
      </div>
      {result.blocking && <div className="notice bad"><b>{result.blocking}</b> A missing gate on a high-stakes action is a blocking miss — it caps this station's score.</div>}
      <ul className="col g8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {result.feedback.map((f, i) => (
          <li key={i} className={`notice ${f.tone === "good" ? "good" : f.tone === "bad" ? "bad" : ""}`} style={{ animation: `rise .4s ${i * 0.04}s backwards` }}>{f.text}</li>
        ))}
      </ul>
      {children}
      <div className="row wrap" style={{ gap: 10 }}>
        {station < 10 ? (
          <Link className="btn acc" href={`/cases/${caseId}/s/${station + 1}`}>Next: Station {station + 1} <Icon name="arrow" size={16} /></Link>
        ) : (
          <Link className="btn acc" href={`/cases/${caseId}/report`}>Open your eval report <Icon name="file" size={16} /></Link>
        )}
        <Link className="btn alt" href={`/learn/${nextLearn[station]}`}><Icon name="grad" size={16} />Why this works</Link>
        <Link className="btn ghost" href={`/learn/m/${stationModule[station]}#tutor`}>Module {stationModule[station]} · tutor</Link>
        <button className="btn ghost" onClick={onRetake}><Icon name="refresh" size={16} />Retake</button>
      </div>
    </section>
  );
}

export function Tutor({ caseId, station, submitted }: { caseId: string; station: number; submitted: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<{ role: "me" | "tutor"; text: string; sim?: boolean }[]>([]);
  const [busy, setBusy] = useState(false);
  const ask = async (text: string) => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { role: "me", text }]); setQ(""); setBusy(true);
    try {
      const r = await api<{ answer: string; simulated: boolean }>("/api/lab/tutor", { caseId, station, question: text });
      setMsgs((m) => [...m, { role: "tutor", text: r.answer, sim: r.simulated }]);
    } catch (e: any) { setMsgs((m) => [...m, { role: "tutor", text: e.message }]); }
    finally { setBusy(false); }
  };
  return (
    <>
      <button className="btn alt sm" onClick={() => setOpen(true)}><Icon name="spark" size={15} />{submitted ? "Debrief with tutor" : "Ask the tutor"}</button>
      {open && (
        <>
          <div className="drawer-bg" onClick={() => setOpen(false)} />
          <aside className="drawer" role="dialog" aria-label="Tutor">
            <div className="hd"><div className="col g4"><b>Tutor</b><span className="mut xs">{submitted ? "Debrief: why the answers are what they are." : "Hints and methods. Answers unlock after you submit — \"just tell me\" never counts."}</span></div><button className="btn ghost sm" onClick={() => setOpen(false)} aria-label="Close"><Icon name="x" /></button></div>
            <div className="bd">
              {msgs.length === 0 && (
                <div className="col g8">
                  {(submitted ? ["Why did I lose points?", "How would a real team use this?", "What should I practise next?"] : ["Where should I start?", "What am I missing?", "How would an expert approach this?"]).map((s) => (
                    <button key={s} className="opt" onClick={() => ask(s)}>{s}</button>
                  ))}
                </div>
              )}
              {msgs.map((m, i) => (
                <div key={i} className={`bubble ${m.role === "me" ? "me" : ""}`} style={{ alignSelf: m.role === "me" ? "flex-end" : "flex-start", maxWidth: "92%" }}>
                  {m.text}{m.sim && <div style={{ marginTop: 6 }}><span className="chip sim">simulated tutor</span></div>}
                </div>
              ))}
              {busy && <span className="mut small"><span className="spin" /> thinking…</span>}
            </div>
            <form className="row" style={{ padding: 16, borderTop: "1px solid var(--line-2)" }} onSubmit={(e) => { e.preventDefault(); ask(q); }}>
              <input className="in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about this station…" aria-label="Question for the tutor" />
              <button className="btn" disabled={busy}>Ask</button>
            </form>
          </aside>
        </>
      )}
    </>
  );
}

export function StationHeader({ caseId, station, title, verb, submitted, save, extra }: { caseId: string; station: number; title: string; verb: string; submitted: boolean; save?: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div className="row wrap between top station-head">
      <div className="col g4">
        <span className="lbl">Station {station}{submitted ? " · submitted" : ""}</span>
        <h1 style={{ fontSize: 28 }}>{title}</h1>
        <p className="mut">{verb}</p>
      </div>
      <div className="row wrap" style={{ gap: 8 }}>
        {save}
        {extra}
        <Tutor caseId={caseId} station={station} submitted={submitted} />
        <AskMentor caseId={caseId} station={station} />
      </div>
    </div>
  );
}

export function Pick({ on, onClick, children, kbd, state }: { on: boolean; onClick: () => void; children: React.ReactNode; kbd?: string; state?: "right" | "wrong" }) {
  return (
    <button type="button" className={`opt ${on ? "on" : ""} ${state ?? ""}`} onClick={onClick} aria-pressed={on}>
      <span style={{ width: 18, height: 18, borderRadius: 4, border: "1.5px solid " + (on ? "var(--acc)" : "#B9B5A8"), background: on ? "var(--acc)" : "#fff", display: "grid", placeItems: "center", flex: "none" }}>
        {on && <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden><path d="M4 12l5 5L20 6" stroke="#fff" strokeWidth="3" fill="none" /></svg>}
      </span>
      <span style={{ flex: 1 }}>{children}</span>
      {kbd && <kbd>{kbd}</kbd>}
    </button>
  );
}
