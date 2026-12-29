"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "../Icon";
import AskMentor from "../AskMentor";
import TraceView, { type PubTrace } from "./TraceView";
import { useSubmit, SubmitBar, ResultPanel, StationHeader, type Result } from "./Station";
import { api } from "@/lib/client";

type L = { verdict: "pass" | "fail" | null; failure_type: string | null; severity: string | null; note: string };
interface Gold { verdict: string; failure?: string; severity?: string; step?: number; which?: string; impact?: string; next?: string }

export default function S5Label(p: {
  caseId: string; title: string; verb: string; result: Result | null;
  traces: PubTrace[]; failureTypes: { id: string; name: string; desc: string }[];
  labels: Record<string, L>; startAt?: string; golds?: Record<string, Gold> | null; bookmarks: string[]; notes: Record<string, string>;
}) {
  const router = useRouter();
  const [labels, setLabels] = useState<Record<string, L>>(p.labels);
  const startIdx = Math.max(0, p.startAt ? p.traces.findIndex((t) => t.id === p.startAt) : p.traces.findIndex((t) => !p.labels[t.id]?.verdict));
  const [idx, setIdx] = useState(startIdx < 0 ? 0 : startIdx);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [marks, setMarks] = useState<string[]>(p.bookmarks);
  const [filter, setFilter] = useState<"all" | "todo" | "fail" | "marked" | "wrong">("all");
  const s = useSubmit(p.caseId, 5, p.result);
  const locked = !!s.result;
  const t = p.traces[idx];
  const cur: L = labels[t.id] ?? { verdict: null, failure_type: null, severity: null, note: "" };
  const done = p.traces.filter((x) => labels[x.id]?.verdict).length;
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const gold = p.golds?.[t.id];

  const persist = useCallback(async (id: string, l: L) => {
    setSaving(true); setErr(null);
    try { await api("/api/lab/label", { caseId: p.caseId, traceId: id, ...l }); }
    catch (e: any) { setErr(e.message); if (e?.data?.reason === "signup") router.push(`/signup?next=/cases/${p.caseId}/s/5`); }
    finally { setSaving(false); }
  }, [p.caseId, router]);

  const update = (patch: Partial<L>, save = false) => {
    if (locked) return;
    const next = { ...cur, ...patch };
    if (next.verdict === "pass") { next.failure_type = null; next.severity = null; }
    setLabels((x) => ({ ...x, [t.id]: next }));
    if (save) persist(t.id, next);
  };
  const go = (d: number) => setIdx((i) => Math.min(p.traces.length - 1, Math.max(0, i + d)));
  const saveNext = async () => {
    if (!locked && cur.verdict) await persist(t.id, cur);
    const nextTodo = p.traces.findIndex((x, i) => i > idx && !labels[x.id]?.verdict);
    setIdx(nextTodo >= 0 ? nextTodo : Math.min(idx + 1, p.traces.length - 1));
  };
  const toggleMark = async () => {
    const on = !marks.includes(t.id);
    setMarks((m) => (on ? [...m, t.id] : m.filter((x) => x !== t.id)));
    await api("/api/lab/bookmark", { kind: "trace", ref: `${p.caseId}/${t.id}`, label: `Trace #${t.n} · ${t.output.slice(0, 60)}`, on }).catch(() => {});
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") { if (e.key === "Escape") (e.target as HTMLElement).blur(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "p") update({ verdict: "pass" });
      else if (k === "f") update({ verdict: "fail" });
      else if (k === "j" || e.key === "ArrowRight") go(1);
      else if (k === "k" || e.key === "ArrowLeft") go(-1);
      else if (k === "b") toggleMark();
      else if (k === "n") { e.preventDefault(); noteRef.current?.focus(); }
      else if (e.key === "Enter") saveNext();
      else if (/^[1-9]$/.test(k) && cur.verdict === "fail") { const f = p.failureTypes[Number(k) - 1]; if (f) update({ failure_type: f.id }); else if (Number(k) === p.failureTypes.length + 1) update({ failure_type: "other" }); }
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const visible = useMemo(() => p.traces.map((x, i) => ({ x, i })).filter(({ x }) => {
    const l = labels[x.id];
    if (filter === "todo") return !l?.verdict;
    if (filter === "fail") return l?.verdict === "fail";
    if (filter === "marked") return marks.includes(x.id);
    if (filter === "wrong") return p.golds && l?.verdict && p.golds[x.id]?.verdict !== l.verdict;
    return true;
  }), [filter, labels, marks, p.traces, p.golds]);

  const ftName = (id: string | null | undefined) => p.failureTypes.find((f) => f.id === id)?.name ?? (id === "other" ? "Other" : "—");

  return (
    <div className="col g16">
      <StationHeader caseId={p.caseId} station={5} title={p.title} verb={p.verb} submitted={locked}
        save={<span className="mut xs mono">{saving ? "Saving…" : err ? <span style={{ color: "var(--bad)" }}>{err}</span> : "Every label saves instantly"}</span>} />
      <div className="row wrap" style={{ gap: 10 }}>
        <div className="bar grow" style={{ height: 10, minWidth: 200 }}><i className="live" style={{ width: `${(done / p.traces.length) * 100}%` }} /></div>
        <span className="mono small">{done}/{p.traces.length} labeled</span>
        <span className="mut xs hide-m">Keys: <kbd>P</kbd> pass <kbd>F</kbd> fail <kbd>1</kbd>–<kbd>{p.failureTypes.length + 1}</kbd> type <kbd>J</kbd>/<kbd>K</kbd> next/prev <kbd>Enter</kbd> save &amp; next <kbd>B</kbd> bookmark <kbd>N</kbd> note</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(150px, 190px) minmax(0, 1fr) minmax(280px, 340px)", gap: 16, alignItems: "start" }} className="label-grid">
        <style>{`@media (max-width: 1100px){ .label-grid{ grid-template-columns: 1fr !important; } .queue-list{ max-height: 180px !important; } }`}</style>
        <nav aria-label="Trace queue" className="card" style={{ padding: 8, position: "sticky", top: 76, animation: "none" }}>
          <select className="in" style={{ minHeight: 34, fontSize: 12, marginBottom: 6 }} value={filter} onChange={(e) => setFilter(e.target.value as any)} aria-label="Filter queue">
            <option value="all">All {p.traces.length}</option><option value="todo">To do</option><option value="fail">My fails</option><option value="marked">Bookmarked</option>{p.golds && <option value="wrong">Disagree with key</option>}
          </select>
          <div className="queue-list" style={{ maxHeight: "calc(100vh - 220px)", overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
            {visible.map(({ x, i }) => {
              const l = labels[x.id];
              const g = p.golds?.[x.id];
              const wrong = g && l?.verdict && g.verdict !== l.verdict;
              return (
                <button key={x.id} onClick={() => setIdx(i)} className="row queue-item" aria-current={i === idx}
                  style={{ gap: 8, padding: "6px 8px", border: 0, borderRadius: 4, background: i === idx ? "var(--ink)" : "transparent", color: i === idx ? "#fff" : "var(--ink-3)", cursor: "pointer", font: "500 12px var(--mono)", textAlign: "left" }}>
                  <span style={{ width: 8, height: 8, borderRadius: 4, flex: "none", background: l?.verdict === "fail" ? "var(--bad)" : l?.verdict === "pass" ? "var(--acc)" : "#CFCCC2" }} />
                  #{String(i + 1).padStart(2, "0")}
                  {marks.includes(x.id) && <Icon name="bookmark" size={11} />}
                  {wrong && <span className="chip bad" style={{ height: 16, padding: "0 5px", fontSize: 10, marginLeft: "auto" }}>≠ key</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <div className="col g12" style={{ minWidth: 0 }}>
          <div className="row between wrap">
            <div className="row" style={{ gap: 6 }}>
              <button className="btn alt sm" onClick={() => go(-1)} disabled={idx === 0} aria-label="Previous trace"><Icon name="back" size={15} /></button>
              <button className="btn alt sm" onClick={() => go(1)} disabled={idx === p.traces.length - 1} aria-label="Next trace"><Icon name="arrow" size={15} /></button>
              <span className="mono small">Trace {idx + 1} of {p.traces.length}</span>
            </div>
            <button className={`btn ${marks.includes(t.id) ? "" : "alt"} sm`} onClick={toggleMark} aria-pressed={marks.includes(t.id)}><Icon name="bookmark" size={14} />{marks.includes(t.id) ? "Bookmarked" : "Bookmark"}</button>
          </div>
          <TraceView t={t} label={`Trace #${idx + 1}`} hlStep={gold?.verdict === "fail" ? gold.step : undefined} />
          {gold && (
            <div className={`card pad col g8 ${gold.verdict === cur.verdict ? "" : "ink"}`} style={{ animation: "rise .3s", borderColor: gold.verdict === "fail" ? "var(--bad)" : "var(--acc)" }}>
              <div className="row wrap between"><span className="lbl">Answer key</span>
                <span className={`chip ${gold.verdict === cur.verdict && (gold.verdict === "pass" || gold.failure === cur.failure_type) ? "ok" : "bad"}`}>{gold.verdict === cur.verdict ? (gold.verdict === "pass" || gold.failure === cur.failure_type ? "You matched the key" : "Right verdict, different failure type") : "You disagreed with the key"}</span></div>
              {gold.verdict === "pass" ? <p><b>PASS.</b> Nothing in this trace breaks a criterion — the listing is true to the photo, the note and the catalog facts.</p> : (
                <>
                  <p><b>FAIL · {ftName(gold.failure)}</b> <span className={`chip ${gold.severity === "blocking" ? "bad" : "warn"}`}>{gold.severity}</span></p>
                  <div className="grid g3" style={{ gap: 10 }}>
                    <div><span className="lbl">Which step failed</span><p className="small" style={{ marginTop: 4 }}>{gold.which}</p></div>
                    <div><span className="lbl">Product impact</span><p className="small" style={{ marginTop: 4 }}>{gold.impact}</p></div>
                    <div><span className="lbl">Next right move</span><p className="small" style={{ marginTop: 4 }}>{gold.next}</p></div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <aside className="card pad col g12" style={{ position: "sticky", top: 76, animation: "none" }} aria-label="Your label">
          <span className="lbl">Your label</span>
          <div className="seg" role="group" aria-label="Verdict" style={{ width: "100%" }}>
            <button className={`pass ${cur.verdict === "pass" ? "on" : ""}`} style={{ flex: 1 }} disabled={locked} onClick={() => update({ verdict: "pass" })}>Pass <kbd>P</kbd></button>
            <button className={`fail ${cur.verdict === "fail" ? "on" : ""}`} style={{ flex: 1 }} disabled={locked} onClick={() => update({ verdict: "fail" })}>Fail <kbd>F</kbd></button>
          </div>
          {cur.verdict === "fail" && (
            <>
              <span className="b small">Failure type <span className="mut xs">(the first step that went wrong)</span></span>
              <div className="col g4">
                {[...p.failureTypes, { id: "other", name: "Other", desc: "Something the taxonomy doesn't cover — describe it in the note." }].map((f, i) => (
                  <button key={f.id} className={`opt ${cur.failure_type === f.id ? "on" : ""}`} style={{ minHeight: 38, padding: "6px 10px", fontSize: 13 }} disabled={locked} onClick={() => update({ failure_type: f.id })} title={f.desc}>
                    {f.name}<kbd>{i + 1}</kbd>
                  </button>
                ))}
              </div>
              <span className="b small">Severity</span>
              <div className="seg" role="group" aria-label="Severity" style={{ width: "100%" }}>
                {["low", "medium", "high", "blocking"].map((sv) => <button key={sv} className={cur.severity === sv ? "on" : ""} style={{ flex: 1, padding: "0 6px", fontSize: 12 }} disabled={locked} onClick={() => update({ severity: sv })}>{sv[0].toUpperCase() + sv.slice(1)}</button>)}
              </div>
            </>
          )}
          <label className="f small">Note <span className="hint">Open coding: describe what you see. Notes become your taxonomy.</span>
            <textarea ref={noteRef} className="ta" style={{ minHeight: 70 }} value={cur.note ?? ""} disabled={locked} onChange={(e) => update({ note: e.target.value })} placeholder="e.g. photo shows scuffs; draft says Like New" />
          </label>
          {!locked && <button className="btn acc block" onClick={saveNext} disabled={!cur.verdict || (cur.verdict === "fail" && !cur.failure_type)}>Save label &amp; next <kbd style={{ background: "transparent", color: "#fff", borderColor: "#7d8be6" }}>↵</kbd></button>}
          <AskMentor caseId={p.caseId} station={5} traceId={t.id} draft={cur} label="Ask a mentor about this trace" variant="link" />
        </aside>
      </div>
      {!locked && <SubmitBar busy={s.busy} error={s.error} disabled={done < p.traces.length} hint={done < p.traces.length ? `${p.traces.length - done} traces to go. Submitting unlocks the answer key for every trace.` : "All labeled. Submit to see the answer key for every trace."} label="Submit labels" onSubmit={() => s.submit({})} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={5} onRetake={s.retake}><p className="small mut">Review mode: open any trace above to see the answer key — which step failed, the product impact and the next right move. Filter the queue by "Disagree with key".</p></ResultPanel>}
    </div>
  );
}
