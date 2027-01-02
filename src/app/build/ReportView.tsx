import { Fragment } from "react";
import { runMetrics, type Prototype, type Version, type Input, type Run, type Output } from "@/lib/build/engine";

const pct = (x: number | null, d = 0) => (x === null ? "—" : `${(x * 100).toFixed(d)}%`);

/** The prototype eval report. `publicView` hides private notes and the learner's raw labels detail. */
export default function ReportView({ p, versions, inputs, runs, outputs, publicView = false }: { p: Prototype; versions: Version[]; inputs: Input[]; runs: Run[]; outputs: Output[]; publicView?: boolean }) {
  const done = runs.filter((r) => r.status === "done");
  const perRun = done.map((r) => {
    const outs = outputs.filter((o) => o.run_id === r.id);
    return { r, v: versions.find((v) => v.id === r.version_id), m: runMetrics(outs, inputs), outs };
  });
  const best = [...perRun].reverse().find((x) => x.m.labeled > 0) ?? perRun[perRun.length - 1];
  const v = best?.v ?? versions[versions.length - 1];
  const m = best?.m;
  const risk = p.idea.risk ?? [];
  const inputById = new Map(inputs.map((i) => [i.id, i]));
  const samples = best ? [...best.outs.filter((o) => o.verdict === "fail").slice(0, 3), ...best.outs.filter((o) => o.verdict === "pass").slice(0, 3)] : [];
  const verdict = !m || m.labeled < 20 ? "Not enough evidence" : risk.length && !(p.idea.taxonomy ?? []).length ? "Hold" : m.failRate <= 0.08 ? (risk.length ? "Canary with human review" : "Ship candidate") : m.failRate <= 0.2 ? "Canary" : "Hold";

  return (
    <article className="col g24">
      <header className="col g8">
        <span className="lbl">Eval report · {new Date().toLocaleDateString()}</span>
        <h1>{p.name}{v ? ` · v${v.version}` : ""}</h1>
        <p className="mut" style={{ maxWidth: 760 }}>{p.idea.description}</p>
        <div className="row wrap" style={{ gap: 6 }}>
          {risk.map((r) => <span key={r} className="chip warn">High-risk: {r}</span>)}
          {v && <span className="chip mono">{v.model}</span>}
          {done.some((r) => r.simulated) && <span className="chip sim">simulated outputs</span>}
        </div>
      </header>

      <section className="grid g4c">
        <div className="card pad col g4"><span className="lbl">Failure rate</span><div className="num-xl" style={{ color: "var(--bad)" }}>{m && m.labeled ? pct(m.failRate) : "—"}</div><span className="xs mut">{m && m.labeled ? `95% CI ${pct(m.ci[0])}–${pct(m.ci[1])} · n=${m.labeled}` : "label outputs to measure"}</span></div>
        <div className="card pad col g4"><span className="lbl">Judge recall</span><div className="num-xl">{m ? pct(m.recall) : "—"}</div><span className="xs mut">{m?.judged ? `agreement ${pct(m.agreement)} · ${m.judged} judged` : "no judge run yet"}</span></div>
        <div className="card pad col g4"><span className="lbl">Latency p95</span><div className="num-xl">{m ? `${(m.p95 / 1000).toFixed(1)}s` : "—"}</div><span className="xs mut">{m ? `${m.total} outputs · ${m.credits} tokens` : ""}</span></div>
        <div className="card pad col g4 ink"><span className="lbl">Call</span><div className="num-l">{verdict}</div><span className="xs mut">{risk.length ? "High-risk domain: human review required for high-stakes outputs" : "Based on labeled failure rate"}</span></div>
      </section>

      {p.idea.report?.summary && <section className="card pad"><span className="lbl">Summary</span><p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{p.idea.report.summary}</p></section>}

      <section className="grid g2">
        <div className="card pad col g16">
          <h3>Failure taxonomy</h3>
          {m && m.fails ? Object.entries(m.byType).sort((a, b) => b[1] - a[1]).map(([t, n]) => (
            <div key={t} className="col g4">
              <div className="row between"><span className="small b">{t}</span><span className="mono xs">{n} · {pct(n / Math.max(1, m.labeled))} of outputs</span></div>
              <div className="bar thin"><i className="bad" style={{ width: `${(n / Math.max(1, m.fails)) * 100}%` }} /></div>
            </div>
          )) : <p className="mut small">No failures labeled yet.</p>}
        </div>
        <div className="card pad col g16">
          <h3>Rules it must follow</h3>
          <dl className="small" style={{ margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 14px" }}>
            {[["Users", p.idea.users], ["Worst harm", p.idea.worstHarm], ["Never", p.idea.neverDo], ["First check", p.idea.firstCheck], ["Typical", p.idea.typical], ["Languages", p.idea.languages]].filter(([, x]) => x).map(([k, x]) => (
              <Fragment key={k}><dt className="mut">{k}</dt><dd style={{ margin: 0 }}>{x}</dd></Fragment>
            ))}
          </dl>
        </div>
      </section>

      {m && Object.keys(m.slices).length > 0 && (
        <section className="card">
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-2)" }}><b>Failure rate by slice</b> <span className="xs mut">· v{v?.version}</span></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Slice</th><th className="num">n</th><th className="num">Failure rate</th><th>vs overall</th></tr></thead>
            <tbody>
              {Object.entries(m.slices).flatMap(([k, vals]) => Object.entries(vals).map(([val, s]) => {
                const r = s.fail / Math.max(1, s.n);
                return <tr key={k + val}><td className="small"><span className="mut">{k}:</span> {val}</td><td className="num">{s.n}</td><td className="num">{pct(r)}</td>
                  <td><div className="bar thin" style={{ width: 140 }}><i className={r > m.failRate * 1.5 ? "bad" : "ink"} style={{ width: `${Math.min(100, r * 100)}%` }} /></div></td></tr>;
              }))}
            </tbody>
          </table></div>
        </section>
      )}

      {perRun.length > 1 && (
        <section className="card">
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-2)" }}><b>Versions</b></div>
          <table>
            <thead><tr><th>Version</th><th>Change</th><th className="num">Labeled</th><th className="num">Failure rate</th><th className="num">Judge recall</th><th className="num">p95</th></tr></thead>
            <tbody>{perRun.map(({ r, v: vv, m: mm }) => (
              <tr key={r.id}><td className="mono small">v{vv?.version}</td><td className="small">{vv?.note || "—"}</td><td className="num">{mm.labeled}</td><td className="num">{mm.labeled ? pct(mm.failRate) : "—"}</td><td className="num">{pct(mm.recall)}</td><td className="num">{(mm.p95 / 1000).toFixed(1)}s</td></tr>
            ))}</tbody>
          </table>
        </section>
      )}

      {v && (
        <section className="card pad col g8">
          <h3>System prompt · v{v.version}</h3>
          <pre className="code light" style={{ margin: 0 }}>{v.system_prompt}</pre>
          {v.output_schema && <><span className="lbl">Output schema</span><pre className="code light" style={{ margin: 0 }}>{v.output_schema}</pre></>}
        </section>
      )}

      {samples.length > 0 && (
        <section className="col g16">
          <h3>Sample outputs</h3>
          <div className="grid g2">
            {samples.map((o) => (
              <div key={o.id} className="card pad-s col g8">
                <div className="row between"><span className="small">{inputById.get(o.input_id)?.text.slice(0, 120)}</span><span className={`chip ${o.verdict === "fail" ? "bad" : "good"}`}>{o.verdict}</span></div>
                <pre className="mono xs" style={{ margin: 0, whiteSpace: "pre-wrap", maxHeight: 160, overflow: "auto", background: "var(--paper-2)", padding: 8, borderRadius: 4 }}>{o.output.slice(0, 700)}</pre>
                {o.failure_type && <span className="xs"><b>Failure type:</b> {o.failure_type}</span>}
                {!publicView && o.note && <span className="xs mut">Note: {o.note}</span>}
              </div>
            ))}
          </div>
        </section>
      )}
      <p className="xs mut">Method: outputs labeled by hand by the builder{m?.judged ? "; an LLM judge was calibrated against those labels" : ""}. Intervals are 95% Wilson intervals. Generated in Evals Lab Build Studio.</p>
    </article>
  );
}
