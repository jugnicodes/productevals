"use client";
import { useMemo, useState } from "react";
import Icon from "../Icon";
import TraceView, { type PubTrace } from "./TraceView";
import { useAutosave, SaveStatus } from "./useAutosave";
import { useSubmit, SubmitBar, ResultPanel, StationHeader, Pick, type Result } from "./Station";

interface Common { caseId: string; station: number; title: string; verb: string; draft: any; result: Result | null }

// ---------------- Station 1 ----------------
export function S1(p: Common & { prompt: string; pick: number; options: { id: string; text: string }[] }) {
  const [picks, setPicks] = useState<string[]>(p.draft?.picks ?? []);
  const [why, setWhy] = useState<string>(p.draft?.why ?? "");
  const save = useAutosave(p.caseId, 1, { picks, why }, !p.result);
  const s = useSubmit(p.caseId, 1, p.result);
  const reveal = s.result?.reveal?.options as { id: string; correct: boolean; why: string }[] | undefined;
  const toggle = (id: string) => setPicks((x) => (x.includes(id) ? x.filter((y) => y !== id) : x.length < p.pick ? [...x, id] : x));
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="card pad col g16">
        <h3>{p.prompt}</h3>
        <div className="col g8">
          {p.options.map((o, i) => {
            const rv = reveal?.find((r) => r.id === o.id);
            return <Pick key={o.id} on={picks.includes(o.id)} onClick={() => !s.result && toggle(o.id)} kbd={String(i + 1)} state={rv ? (rv.correct ? "right" : picks.includes(o.id) ? "wrong" : undefined) : undefined}>{o.text}</Pick>;
          })}
        </div>
        <label className="f">Why these three? <span className="hint">Optional, but writing it down is how the skill sticks. Your mentor sees it if you ask a doubt.</span>
          <textarea className="ta" value={why} onChange={(e) => setWhy(e.target.value)} disabled={!!s.result} placeholder="The only irreversible step is… The dashboard already checks…" />
        </label>
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={picks.length !== p.pick} hint={`${picks.length} of ${p.pick} picked.`} onSubmit={() => s.submit({ picks, why })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={1} onRetake={s.retake} />}
    </div>
  );
}

// ---------------- Station 2: rubric builder ----------------
type Sev = "low" | "medium" | "high" | "blocking";
interface Row { name: string; include: boolean; check?: string; severity?: Sev; pass?: string; fail?: string; custom?: boolean }
export function S2(p: Common & { candidates: string[] }) {
  const [rows, setRows] = useState<Row[]>(p.draft?.rows ?? p.candidates.map((name) => ({ name, include: false })));
  const [custom, setCustom] = useState("");
  const save = useAutosave(p.caseId, 2, { rows }, !p.result);
  const s = useSubmit(p.caseId, 2, p.result);
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const included = rows.filter((r) => r.include);
  const incomplete = included.filter((r) => !r.check || !r.severity).length;
  const expert = s.result?.reveal?.criteria as any[] | undefined;
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="notice">A rubric is the product spec, written so that a code check, an LLM judge or a human can apply it the same way every time. Include only criteria that could change the launch call. For each one, decide <b>who checks it</b> and <b>how bad a miss is</b>.</div>
      <div className="col g8">
        {rows.map((r, i) => (
          <div key={r.name} className="card pad-s col g8" style={{ borderColor: r.include ? "var(--ink)" : undefined, animation: "none" }}>
            <div className="row wrap between">
              <label className="row" style={{ gap: 10, cursor: "pointer", fontWeight: 600 }}>
                <input type="checkbox" checked={r.include} disabled={!!s.result} onChange={(e) => set(i, { include: e.target.checked })} style={{ width: 18, height: 18 }} />
                {r.name} {r.custom && <span className="chip">your criterion</span>}
              </label>
              {r.include && (
                <div className="row wrap" style={{ gap: 8 }}>
                  <div className="seg" role="group" aria-label="Who checks it">
                    {(["code", "judge", "human"] as const).map((c) => <button key={c} type="button" className={r.check === c ? "on" : ""} disabled={!!s.result} onClick={() => set(i, { check: c })}>{c === "code" ? "Code check" : c === "judge" ? "LLM judge" : "Human review"}</button>)}
                  </div>
                  <select className="in" style={{ width: 140, minHeight: 40 }} value={r.severity ?? ""} disabled={!!s.result} onChange={(e) => set(i, { severity: e.target.value as Sev })} aria-label="Severity">
                    <option value="">Severity…</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="blocking">Blocking</option>
                  </select>
                </div>
              )}
            </div>
            {r.include && (
              <div className="grid g2" style={{ gap: 8 }}>
                <label className="f xs">Pass example<input className="in" value={r.pass ?? ""} disabled={!!s.result} onChange={(e) => set(i, { pass: e.target.value })} placeholder="What a passing output looks like" /></label>
                <label className="f xs">Fail example<input className="in" value={r.fail ?? ""} disabled={!!s.result} onChange={(e) => set(i, { fail: e.target.value })} placeholder="What a failing output looks like" /></label>
              </div>
            )}
          </div>
        ))}
        {!s.result && (
          <form className="row" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) { setRows((r) => [...r, { name: custom.trim(), include: true, custom: true }]); setCustom(""); } }}>
            <input className="in" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add your own criterion (kept in your rubric; not graded)" aria-label="Custom criterion" />
            <button className="btn alt"><Icon name="plus" size={16} />Add</button>
          </form>
        )}
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={!included.length || incomplete > 0} hint={incomplete ? `${incomplete} included criteria still need a checker and severity.` : `${included.length} criteria in your rubric.`} onSubmit={() => s.submit({ rows })} />}
      {s.result && (
        <ResultPanel result={s.result} caseId={p.caseId} station={2} onRetake={s.retake}>
          {expert && (
            <div className="tbl-wrap card" style={{ animation: "none" }}>
              <table><thead><tr><th>Expert criterion</th><th>Checker</th><th>Severity</th><th>Pass</th><th>Fail</th></tr></thead>
                <tbody>{expert.map((c) => <tr key={c.id}><td className="b">{c.name}</td><td>{c.check}</td><td><span className={`chip ${c.severity === "blocking" ? "bad" : c.severity === "high" ? "warn" : ""}`}>{c.severity}</span></td><td className="small">{c.pass}</td><td className="small">{c.fail}</td></tr>)}</tbody></table>
            </div>
          )}
        </ResultPanel>
      )}
    </div>
  );
}

// ---------------- Station 3: targeted inputs ----------------
export function S3(p: Common & { dimensions: { id: string; name: string; values: string[] }[]; budget: number }) {
  const blank = () => Object.fromEntries(p.dimensions.map((d) => [d.id, ""]));
  const [rows, setRows] = useState<Record<string, string>[]>(p.draft?.rows ?? [blank(), blank(), blank()]);
  const save = useAutosave(p.caseId, 3, { rows }, !p.result);
  const s = useSubmit(p.caseId, 3, p.result);
  const complete = rows.filter((r) => Object.values(r).some(Boolean));
  const set = (i: number, k: string, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const counts = useMemo(() => {
    const c: Record<string, Record<string, number>> = {};
    for (const d of p.dimensions) { c[d.id] = {}; for (const v of d.values) c[d.id][v] = complete.filter((r) => r[d.id] === v).length; }
    return c;
  }, [complete, p.dimensions]);
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="notice">You can afford <b>{p.budget} test cells</b> this sprint. Each cell is one combination of dimensions; the data team will generate 25 inputs per cell. Leave a dimension blank to mean "any". Random sampling rarely hits the expensive corners — design for them.</div>
      <div className="card tbl-wrap" style={{ animation: "none" }}>
        <table>
          <thead><tr><th>#</th>{p.dimensions.map((d) => <th key={d.id}>{d.name}</th>)}<th /></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="mono mut">{i + 1}</td>
                {p.dimensions.map((d) => (
                  <td key={d.id} style={{ minWidth: 150 }}>
                    <select className="in" style={{ minHeight: 38 }} value={r[d.id]} disabled={!!s.result} onChange={(e) => set(i, d.id, e.target.value)} aria-label={`${d.name}, cell ${i + 1}`}>
                      <option value="">Any</option>{d.values.map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </td>
                ))}
                <td>{!s.result && <button className="btn ghost xs" onClick={() => setRows((x) => x.filter((_, j) => j !== i))} aria-label={`Remove cell ${i + 1}`}><Icon name="x" size={14} /></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!s.result && rows.length < p.budget && <button className="btn alt" style={{ alignSelf: "flex-start" }} onClick={() => setRows((r) => [...r, blank()])}><Icon name="plus" size={16} />Add a cell ({rows.length}/{p.budget})</button>}
      <div className="grid g4c">
        {p.dimensions.map((d) => (
          <div key={d.id} className="card pad-s col g8" style={{ animation: "none" }}>
            <span className="lbl">{d.name} coverage</span>
            {d.values.map((v) => (
              <div key={v} className="col g4"><div className="row between xs"><span>{v}</span><span className="mono">{counts[d.id][v]}</span></div><div className="bar thin"><i style={{ width: `${Math.min(100, counts[d.id][v] * 34)}%` }} /></div></div>
            ))}
          </div>
        ))}
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={!complete.length} hint={`${complete.length} of ${p.budget} cells designed.`} onSubmit={() => s.submit({ rows: complete })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={3} onRetake={s.retake} />}
    </div>
  );
}

// ---------------- Station 4: doubt the number ----------------
export function S4(p: Common & { claim: string; pick: number; options: { id: string; text: string }[]; dashboard: any; sample: PubTrace[] }) {
  const [picks, setPicks] = useState<string[]>(p.draft?.picks ?? []);
  const [estimate, setEstimate] = useState<number>(p.draft?.estimate ?? 10);
  const [read, setRead] = useState<string[]>(p.draft?.read ?? []);
  const [open, setOpen] = useState<string | null>(null);
  const save = useAutosave(p.caseId, 4, { picks, estimate, read }, !p.result);
  const s = useSubmit(p.caseId, 4, p.result);
  const reveal = s.result?.reveal?.options as { id: string; correct: boolean }[] | undefined;
  const tr = s.result?.reveal?.trueRate as { rate: number; ci: number } | undefined;
  const d = p.dashboard;
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="grid g2">
        <div className="card pad col g12" style={{ animation: "none" }}>
          <span className="lbl">The team's dashboard</span>
          <h3>{d.title}</h3>
          <div className="row" style={{ alignItems: "baseline", gap: 10 }}><span className="num-xl" style={{ color: "var(--ok)" }}>{Math.round(d.passRate * 100)}%</span><span className="mut">pass · n = {d.n.toLocaleString()}</span></div>
          {d.checks.map((c: any) => <div key={c.name} className="col g4"><div className="row between small"><span>{c.name}</span><span className="mono">{(c.rate * 100).toFixed(1)}%</span></div><div className="bar thin"><i style={{ width: `${c.rate * 100}%`, background: "var(--ok)" }} /></div></div>)}
          <p className="mut xs">{d.note}</p>
        </div>
        <div className="card pad col g12" style={{ animation: "none" }}>
          <h3>{p.claim}</h3>
          {p.options.map((o) => {
            const rv = reveal?.find((r) => r.id === o.id);
            return <Pick key={o.id} on={picks.includes(o.id)} onClick={() => !s.result && setPicks((x) => (x.includes(o.id) ? x.filter((y) => y !== o.id) : x.length < p.pick ? [...x, o.id] : x))} state={rv ? (rv.correct ? "right" : picks.includes(o.id) ? "wrong" : undefined) : undefined}>{o.text}</Pick>;
          })}
        </div>
      </div>
      <div className="card pad col g12" style={{ animation: "none" }}>
        <div className="row wrap between"><h3>Read before you estimate · {read.length} of {p.sample.length} opened</h3><span className="mut small">A random sample of production traces. No labels — just look.</span></div>
        <div className="grid g4c" style={{ gap: 8 }}>
          {p.sample.map((t) => (
            <button key={t.id} className={`opt ${open === t.id ? "on" : ""}`} onClick={() => { setOpen(open === t.id ? null : t.id); if (!read.includes(t.id)) setRead((r) => [...r, t.id]); }} style={{ flexDirection: "column", alignItems: "flex-start" }}>
              <span className="mono xs mut">#{t.n} {read.includes(t.id) ? "· read" : ""}</span>
              <span className="small" style={{ fontWeight: 600 }}>{t.output.slice(0, 70)}</span>
            </button>
          ))}
        </div>
        {open && <TraceView t={p.sample.find((t) => t.id === open)!} compact />}
      </div>
      <div className="card pad col g12" style={{ animation: "none" }}>
        <label className="f" htmlFor="est">What share of listings do you think actually fail — on truth or safety, not format? <span className="hint">Drag. You'll see the real rate with its confidence interval after you submit.</span></label>
        <div className="row" style={{ gap: 16 }}>
          <input id="est" type="range" min={0} max={80} value={estimate} disabled={!!s.result} onChange={(e) => setEstimate(Number(e.target.value))} style={{ flex: 1 }} />
          <span className="num-l" style={{ width: 80, textAlign: "right" }}>{estimate}%</span>
        </div>
        {tr && (
          <div style={{ position: "relative", height: 34, background: "#E9E7DF", borderRadius: 3 }} aria-label="Estimate vs true rate">
            <div style={{ position: "absolute", left: `${((tr.rate - tr.ci) / 0.8) * 100}%`, width: `${((2 * tr.ci) / 0.8) * 100}%`, top: 0, bottom: 0, background: "var(--acc-bg)", borderLeft: "2px solid var(--acc)", borderRight: "2px solid var(--acc)" }} />
            <div style={{ position: "absolute", left: `${(tr.rate / 0.8) * 100}%`, top: -4, bottom: -4, width: 3, background: "var(--acc)" }} title="True rate" />
            <div style={{ position: "absolute", left: `${(estimate / 80) * 100}%`, top: -4, bottom: -4, width: 3, background: "var(--ink)" }} title="Your estimate" />
            <span className="xs mono" style={{ position: "absolute", left: `calc(${(tr.rate / 0.8) * 100}% + 6px)`, top: 8, color: "var(--acc-ink)" }}>true {Math.round(tr.rate * 100)}% ±{Math.round(tr.ci * 100)}</span>
          </div>
        )}
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={picks.length !== p.pick || read.length < 3} hint={read.length < 3 ? "Open at least 3 traces before you estimate." : `${picks.length} of ${p.pick} reasons picked.`} onSubmit={() => s.submit({ picks, estimate, read })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={4} onRetake={s.retake} />}
    </div>
  );
}
