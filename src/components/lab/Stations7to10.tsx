"use client";
import { useState } from "react";
import Link from "next/link";
import Icon from "../Icon";
import { useAutosave, SaveStatus } from "./useAutosave";
import { useSubmit, SubmitBar, ResultPanel, StationHeader, Pick, type Result } from "./Station";
import { api } from "@/lib/client";

interface Common { caseId: string; station: number; title: string; verb: string; draft: any; result: Result | null }
const pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;

// ---------------- Station 7: rank by rate × cost ----------------
export function S7(p: Common & { items: { id: string; name: string; desc: string; myRate: number; cost: number; costWhy: string }[] }) {
  const [order, setOrder] = useState<string[]>(p.draft?.order ?? p.items.map((i) => i.id));
  const save = useAutosave(p.caseId, 7, { order }, !p.result);
  const s = useSubmit(p.caseId, 7, p.result);
  const move = (i: number, d: number) => setOrder((o) => { const a = [...o]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; });
  const exp = s.result?.reveal?.expected as { id: string; rate: number; cost: number; score: number }[] | undefined;
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="notice">Engineering can fix one thing this sprint. Order the failures from <b>fix first</b> to <b>fix last</b>. Rates come from <b>your own labels</b> in Station 5; costs come from the business (support tickets, refunds, churn per incident).</div>
      <ol className="col g8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {order.map((id, i) => {
          const it = p.items.find((x) => x.id === id)!;
          const e = exp?.find((x) => x.id === id);
          return (
            <li key={id} className="card pad-s row wrap" style={{ gap: 14, animation: "none", borderColor: i === 0 ? "var(--ink)" : undefined }}>
              <span className="num-l mono" style={{ width: 36, color: "var(--mut)" }}>{i + 1}</span>
              <div className="col g4 grow"><b>{it.name}</b><span className="mut small">{it.desc}</span></div>
              <div className="col g4" style={{ width: 120 }}><span className="lbl">Your rate</span><span className="mono">{pc(it.myRate, 1)}</span></div>
              <div className="col g4" style={{ width: 150 }} title={it.costWhy}><span className="lbl">Cost / incident</span><span className="row" style={{ gap: 2 }}>{Array.from({ length: 10 }, (_, k) => <i key={k} style={{ width: 9, height: 12, borderRadius: 1, background: k < it.cost ? "var(--bad)" : "#E9E7DF", display: "inline-block" }} />)}<span className="mono xs" style={{ marginLeft: 6 }}>{it.cost}/10</span></span></div>
              {e && <div className="col g4" style={{ width: 120 }}><span className="lbl">Key rank</span><span className="mono">#{exp!.findIndex((x) => x.id === id) + 1} · {(e.score * 100).toFixed(0)}</span></div>}
              {!s.result && <div className="row" style={{ gap: 4 }}><button className="btn alt xs" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${it.name} up`}>▲</button><button className="btn alt xs" onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={`Move ${it.name} down`}>▼</button></div>}
            </li>
          );
        })}
      </ol>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} onSubmit={() => s.submit({ order })} label="Submit ranking" />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={7} onRetake={s.retake} />}
    </div>
  );
}

// ---------------- Station 8: fixes and regression ----------------
interface FixPub { id: string; name: string; desc: string; latencyMs: number; costDelta: number }
interface Run { before: number; after: number; sliceRows: { id: string; name: string; n: number; before: number; after: number }[]; typeRows: { id: string; name: string; before: number; after: number }[]; latency: number; cost: number; n: number }
export function S8(p: Common & { fixes: FixPub[]; budget: number; slices: { id: string; name: string }[] }) {
  const [chosen, setChosen] = useState<string[]>(p.draft?.fixes ?? []);
  const [run, setRun] = useState<Run | null>(null);
  const [busy, setBusy] = useState(false);
  const [reg, setReg] = useState<string>(p.draft?.regressionSlice ?? "");
  const save = useAutosave(p.caseId, 8, { fixes: chosen, regressionSlice: reg }, !p.result);
  const s = useSubmit(p.caseId, 8, p.result);
  const rerun = async () => { setBusy(true); try { setRun(await api<Run>("/api/lab/fixes", { caseId: p.caseId, fixes: chosen })); setReg(""); } finally { setBusy(false); } };
  const shown = run ?? (s.result?.reveal?.result as Run | undefined) ?? null;
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="notice">Pick up to <b>{p.budget} fixes</b>, re-run the eval on all traces, then read the results <b>by slice</b>. One of the fixes on this list quietly breaks something.</div>
      <div className="grid g3">
        {p.fixes.map((f) => (
          <Pick key={f.id} on={chosen.includes(f.id)} onClick={() => !s.result && setChosen((c) => (c.includes(f.id) ? c.filter((x) => x !== f.id) : c.length < p.budget ? [...c, f.id] : c))}>
            <span className="col g4"><b>{f.name}</b><span className="mut small">{f.desc}</span><span className="mono xs mut">+{f.latencyMs} ms · +${f.costDelta.toFixed(2)} / 1k</span></span>
          </Pick>
        ))}
      </div>
      {!s.result && <button className="btn acc" style={{ alignSelf: "flex-start" }} onClick={rerun} disabled={busy || !chosen.length}>{busy ? <span className="spin" /> : <Icon name="refresh" size={15} />}Re-run eval with {chosen.length} fix{chosen.length === 1 ? "" : "es"}</button>}
      {shown && (
        <div className="grid g2" style={{ alignItems: "start" }}>
          <div className="card pad col g12" style={{ animation: "none" }}>
            <h3>Overall</h3>
            <div className="row" style={{ gap: 24 }}>
              <div><span className="lbl">Before</span><div className="num-xl" style={{ color: "var(--bad)" }}>{pc(shown.before, 1)}</div></div>
              <Icon name="arrow" size={24} />
              <div><span className="lbl">After</span><div className="num-xl" style={{ color: "var(--ok)" }}>{pc(shown.after, 1)}</div></div>
            </div>
            <span className="mut small">failing on {shown.n ?? "all"} traces · latency +{shown.latency} ms · cost +${shown.cost.toFixed(2)} per 1k</span>
            <table><thead><tr><th>Failure type</th><th className="num">Before</th><th className="num">After</th></tr></thead>
              <tbody>{shown.typeRows.map((r) => <tr key={r.id}><td className="small">{r.name}</td><td className="num">{pc(r.before, 1)}</td><td className="num" style={{ color: r.after > r.before ? "var(--bad)" : undefined }}>{pc(r.after, 1)}</td></tr>)}</tbody></table>
          </div>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <h3>By slice</h3>
            <div className="tbl-wrap" style={{ maxHeight: 420, overflowY: "auto" }}>
              <table><thead><tr><th>Slice</th><th className="num">n</th><th className="num">Before</th><th className="num">After</th><th>Δ</th></tr></thead>
                <tbody>{shown.sliceRows.map((r) => {
                  const d = r.after - r.before;
                  return <tr key={r.id}><td className="small">{r.name}</td><td className="num">{r.n}</td><td className="num">{pc(r.before)}</td><td className="num">{pc(r.after)}</td>
                    <td style={{ width: 110 }}><div style={{ display: "flex", alignItems: "center", gap: 4 }}><div style={{ height: 8, width: Math.min(80, Math.abs(d) * 200), background: d > 0 ? "var(--bad)" : "var(--ok)", borderRadius: 2 }} /><span className="mono xs">{d > 0 ? "+" : ""}{Math.round(d * 100)}</span></div></td></tr>;
                })}</tbody></table>
            </div>
          </div>
        </div>
      )}
      {shown && (
        <div className="card pad col g8" style={{ animation: "none" }}>
          <label className="f" htmlFor="reg">Did any slice get worse? Name it — that's the regression you'd flag to the team.</label>
          <select id="reg" className="in" value={reg} disabled={!!s.result} onChange={(e) => setReg(e.target.value)} style={{ maxWidth: 420 }}>
            <option value="">Choose…</option><option value="none">No slice got worse</option>
            {p.slices.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </div>
      )}
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={!run || !reg} hint={!run ? "Re-run the eval first." : !reg ? "Name the slice that regressed (or 'none')." : "Ready."} onSubmit={() => s.submit({ fixes: chosen, regressionSlice: reg })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={8} onRetake={s.retake} />}
    </div>
  );
}

// ---------------- Station 9: gates, drift and HITL ----------------
interface Metric { id: string; name: string; unit: string; direction: "max" | "min"; current: number }
export function S9(p: Common & { metrics: Metric[]; weeks: { week: number; label: string; metrics: Record<string, number>; event?: string }[]; hitl: { id: string; name: string; risk: string }[] }) {
  const [thr, setThr] = useState<Record<string, string>>(p.draft?.thresholds ?? {});
  const [hitl, setHitl] = useState<Record<string, boolean>>(p.draft?.hitl ?? {});
  const save = useAutosave(p.caseId, 9, { thresholds: thr, hitl }, !p.result);
  const s = useSubmit(p.caseId, 9, p.result);
  const fmt = (m: Metric, v: number) => (m.unit === "%" ? `${v}%` : m.unit === "ms" ? `${v.toLocaleString()} ms` : `$${v}`);
  const fires = (m: Metric, v: number) => { const t = Number(thr[m.id]); return thr[m.id] !== undefined && thr[m.id] !== "" && Number.isFinite(t) && (m.direction === "max" ? v > t : v < t); };
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="card pad col g12" style={{ animation: "none" }}>
        <h3>1 · Release gates and drift alerts</h3>
        <p className="mut small">Set the threshold that should block a release or page someone. Then watch four weeks of production replay against your gates — a good gate fires in the bad week and stays quiet otherwise.</p>
        <div className="tbl-wrap">
          <table>
            <thead><tr><th>Metric</th><th>Alert when above</th>{p.weeks.map((w) => <th key={w.week} className="num">W{w.week} · {w.label}</th>)}</tr></thead>
            <tbody>{p.metrics.map((m) => (
              <tr key={m.id}>
                <td className="small b">{m.name}</td>
                <td><input className="in" style={{ width: 110, minHeight: 36 }} inputMode="decimal" value={thr[m.id] ?? ""} disabled={!!s.result} onChange={(e) => setThr((t) => ({ ...t, [m.id]: e.target.value }))} placeholder={m.unit} aria-label={`Threshold for ${m.name}`} /></td>
                {p.weeks.map((w) => { const v = w.metrics[m.id]; const f = v !== undefined && fires(m, v); return <td key={w.week} className="num" style={{ background: f ? "#FFF1EC" : undefined, color: f ? "var(--bad)" : undefined, fontWeight: f ? 700 : 400 }}>{v !== undefined ? fmt(m, v) : "—"}{f ? " ●" : ""}</td>; })}
              </tr>
            ))}</tbody>
          </table>
        </div>
        {p.weeks.filter((w) => w.event).map((w) => <div key={w.week} className="notice warn small"><b>Week {w.week}:</b> {w.event}</div>)}
      </div>
      <div className="card pad col g12" style={{ animation: "none" }}>
        <h3>2 · Human in the loop</h3>
        <p className="mut small">Which actions must wait for a person (the seller or a reviewer) before they go live? Gate the irreversible and the high-stakes; don't add friction where a mistake is cheap.</p>
        <div className="col g8">
          {p.hitl.map((h) => (
            <div key={h.id} className="row wrap between card pad-s" style={{ animation: "none" }}>
              <div className="col g4"><b>{h.name}</b><span className="mut xs">Risk: {h.risk}</span></div>
              <div className="seg" role="group" aria-label={h.name}>
                <button className={hitl[h.id] === true ? "on fail" : ""} disabled={!!s.result} onClick={() => setHitl((x) => ({ ...x, [h.id]: true }))}>Needs a human</button>
                <button className={hitl[h.id] === false ? "on pass" : ""} disabled={!!s.result} onClick={() => setHitl((x) => ({ ...x, [h.id]: false }))}>Auto</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={p.hitl.some((h) => hitl[h.id] === undefined) || p.metrics.some((m) => !thr[m.id])} hint="Set every threshold and decide every action." onSubmit={() => s.submit({ thresholds: Object.fromEntries(Object.entries(thr).map(([k, v]) => [k, Number(v)])), hitl })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={9} onRetake={s.retake} />}
    </div>
  );
}

// ---------------- Station 10: the ship call ----------------
export function S10(p: Common & { evidence: { label: string; value: string; tone?: string }[]; stakeholder: { from: string; message: string } }) {
  const [call, setCall] = useState<string>(p.draft?.call ?? "");
  const [memo, setMemo] = useState<string>(p.draft?.memo ?? "");
  const save = useAutosave(p.caseId, 10, { call, memo }, !p.result);
  const s = useSubmit(p.caseId, 10, p.result);
  const words = memo.split(/\s+/).filter(Boolean).length;
  const template = `Recommendation: [SHIP / CANARY / HOLD]\n\nWhy the dashboard number is misleading:\n\nWhat we measured (n, failure rate ± CI, by slice):\n\nWhat we fixed, and what got worse:\n\nResidual risk and who carries it:\n\nGates, monitoring and human review after launch:\n\nRollout plan and rollback trigger:`;
  return (
    <div className="col g16">
      <StationHeader {...p} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", alignItems: "start" }}>
        <div className="col g12">
          <div className="card pad col g8" style={{ animation: "none" }}>
            <span className="lbl">The ask</span>
            <p><b>{p.stakeholder.from}:</b> “{p.stakeholder.message}”</p>
          </div>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <span className="lbl">Your evidence so far</span>
            {p.evidence.map((e) => <div key={e.label} className="row between small" style={{ borderBottom: "1px solid var(--line-3)", padding: "6px 0" }}><span>{e.label}</span><span className="mono b" style={{ color: e.tone === "bad" ? "var(--bad)" : e.tone === "good" ? "var(--ok)" : undefined }}>{e.value}</span></div>)}
          </div>
        </div>
        <div className="card pad col g12" style={{ animation: "none" }}>
          <span className="b">Your call</span>
          <div className="grid g3" style={{ gap: 8 }}>
            {[{ id: "ship", t: "Ship", d: "Roll out to everyone." }, { id: "canary", t: "Canary", d: "Small % with gates, expand on evidence." }, { id: "hold", t: "Hold", d: "Don't launch until X is fixed." }].map((c) => (
              <button key={c.id} className={`opt ${call === c.id ? "on" : ""}`} disabled={!!s.result} onClick={() => setCall(c.id)} style={{ flexDirection: "column", alignItems: "flex-start" }} aria-pressed={call === c.id}>
                <span className="verdict" style={{ fontSize: 26 }}>{c.t}</span><span className="mut xs">{c.d}</span>
              </button>
            ))}
          </div>
          <div className="row between"><label className="b" htmlFor="memo">Launch memo</label>{!s.result && !memo && <button className="btn ghost xs" onClick={() => setMemo(template)}>Use the memo template</button>}</div>
          <textarea id="memo" className="ta" style={{ minHeight: 320 }} value={memo} disabled={!!s.result} onChange={(e) => setMemo(e.target.value)} placeholder="Write it for the VP who has to say yes or no by Friday." />
          <span className="mut xs mono">{words} words · aim for 120–300</span>
        </div>
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={!call || words < 30} hint={!call ? "Make a call." : words < 30 ? "Write at least a few sentences of evidence." : "Submitting finishes the case and builds your eval report."} label="Make the call" onSubmit={() => s.submit({ call, memo })} />}
      {s.result && <ResultPanel result={s.result} caseId={p.caseId} station={10} onRetake={s.retake}><Link href={`/cases/${p.caseId}/report`} className="notice good" style={{ textDecoration: "none", color: "inherit" }}><b>Case complete.</b> Your eval report — taxonomy, metrics with confidence intervals, judge agreement and your memo — is ready to export.</Link></ResultPanel>}
    </div>
  );
}
