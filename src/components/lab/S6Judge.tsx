"use client";
import { useState } from "react";
import Icon from "../Icon";
import TraceView, { type PubTrace } from "./TraceView";
import { useAutosave, SaveStatus } from "./useAutosave";
import { useSubmit, SubmitBar, ResultPanel, StationHeader, type Result } from "./Station";
import { api } from "@/lib/client";

interface Stats {
  matrix: { hp_jp: number; hp_jf: number; hf_jp: number; hf_jf: number };
  n: number; agreement: number; kappa: number; recallVsMe: number; ciRecall: number;
  disagreements: { id: string; human: string; judge: string; reason: string; severity: string }[];
}
const pc = (x: number) => `${Math.round(x * 100)}%`;

export default function S6Judge(p: {
  caseId: string; title: string; verb: string; draft: any; result: Result | null; plan: string;
  labelsDone: number; total: number; traces: PubTrace[]; initialStats: Stats | null; failureTypes: { id: string; name: string }[];
  estCredits: number; metered: { left: number; limit: number }; live: boolean;
}) {
  const starter = `You are reviewing the output of an AI feature.\nFAIL the output if:\n- \nOtherwise PASS.\nReply: PASS or FAIL, then one short reason.`;
  const [prompt, setPrompt] = useState<string>(p.draft?.prompt ?? starter);
  const [versions, setVersions] = useState<{ prompt: string; at: string; agreement: number; recall: number }[]>(p.draft?.versions ?? []);
  const [stats, setStats] = useState<Stats | null>(p.initialStats);
  const [busy, setBusy] = useState<"" | "sim" | "live">("");
  const [err, setErr] = useState<string | null>(null);
  const [run, setRun] = useState<any>(p.draft?.run ? { simulated: p.draft.run.simulated, credits: p.draft.run.credits, mode: p.draft.mode } : null);
  const [open, setOpen] = useState<string | null>(null);
  const [verdicts, setVerdicts] = useState<Record<string, { v: string; reason: string }>>(p.draft?.run?.verdicts ?? {});
  const save = useAutosave(p.caseId, 6, { ...(p.draft ?? {}), prompt, versions }, !p.result);
  const s = useSubmit(p.caseId, 6, p.result);
  const blocked = p.labelsDone < p.total;

  const go = async (mode: "sim" | "live") => {
    setBusy(mode); setErr(null);
    try {
      const r = await api<{ stats: Stats; run: any; verdicts: any }>("/api/lab/judge", { caseId: p.caseId, prompt, mode });
      setStats(r.stats); setRun(r.run); setVerdicts(r.verdicts);
      setVersions((v) => [{ prompt, at: r.run.at, agreement: r.stats.agreement, recall: r.stats.recallVsMe }, ...v].slice(0, 8));
    } catch (e: any) { setErr(e.message); }
    finally { setBusy(""); }
  };
  const gold = s.result?.reveal?.stats as any;

  if (blocked) {
    return (
      <div className="col g16">
        <StationHeader caseId={p.caseId} station={6} title={p.title} verb={p.verb} submitted={false} />
        <div className="empty col g12" style={{ alignItems: "center" }}>
          <Icon name="lock" size={28} />
          <h3>Label the queue first</h3>
          <p>A judge is only as trustworthy as the human labels you check it against. You've labeled {p.labelsDone} of {p.total} traces in Station 5.</p>
          <a className="btn acc" href={`/cases/${p.caseId}/s/5`}>Go to Station 5</a>
        </div>
      </div>
    );
  }
  const m = stats?.matrix;
  return (
    <div className="col g16">
      <StationHeader caseId={p.caseId} station={6} title={p.title} verb={p.verb} submitted={!!s.result} save={!s.result && <SaveStatus s={save} />} />
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", alignItems: "start" }}>
        <div className="card pad col g12" style={{ animation: "none" }}>
          <div className="row between"><span className="lbl">Judge prompt · plain English · v{versions.length + 1}</span><span className="mut xs">{p.failureTypes.length} failure types in your taxonomy</span></div>
          <textarea className="ta mono" style={{ minHeight: 260 }} value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={!!s.result} aria-label="Judge prompt" />
          <div className="panel col g8" style={{ padding: 12 }}>
            <span className="b small">Cost before you run</span>
            <div className="row between small"><span>Built-in judge simulator</span><span className="mono">free · instant</span></div>
            <div className="row between small"><span>Live judge with Claude Haiku on {p.plan === "pro" ? p.total : 20} traces{p.plan === "pro" ? "" : " (Free taster)"}</span><span className="mono">≈ {p.estCredits.toLocaleString()} tokens</span></div>
            <span className="mut xs">You have {p.metered.left.toLocaleString()} of {p.metered.limit.toLocaleString()} tokens left this month. {p.live ? "" : "No Claude key is configured on this server, so the live run uses the labeled simulator but is still metered."}</span>
          </div>
          {err && <div className="notice bad">{err}</div>}
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn acc" onClick={() => go("sim")} disabled={!!busy || !!s.result}>{busy === "sim" ? <span className="spin" /> : <Icon name="play" size={14} />}Run judge simulator</button>
            <button className="btn alt" onClick={() => go("live")} disabled={!!busy || !!s.result}>{busy === "live" ? <span className="spin" /> : <Icon name="spark" size={14} />}Run live judge</button>
          </div>
          {versions.length > 0 && (
            <details>
              <summary className="small b" style={{ cursor: "pointer" }}>Prompt history ({versions.length})</summary>
              <table style={{ marginTop: 8 }}><thead><tr><th>Run</th><th className="num">Agreement</th><th className="num">Recall</th><th /></tr></thead>
                <tbody>{versions.map((v, i) => <tr key={i}><td className="mono xs">{new Date(v.at).toLocaleTimeString()}</td><td className="num">{pc(v.agreement)}</td><td className="num">{pc(v.recall)}</td><td><button className="btn ghost xs" onClick={() => setPrompt(v.prompt)}>Restore</button></td></tr>)}</tbody></table>
            </details>
          )}
        </div>

        <div className="col g12">
          <div className="card pad col g12" style={{ animation: "none" }}>
            <div className="row between"><h3>Judge vs your labels</h3>{run && <span className={`chip ${run.simulated ? "sim" : "ok"}`}>{run.simulated ? "simulated" : "live · Claude"}{run.credits ? ` · ${run.credits} tokens` : ""}</span>}</div>
            {!m ? <p className="mut">Run the judge to see how often it agrees with you — and, more importantly, which failures it misses.</p> : (
              <>
                <div className="matrix" role="table" aria-label="Confusion matrix">
                  <div className="h" /><div className="h">Judge: pass</div><div className="h">Judge: fail</div>
                  <div className="h">You: pass</div><div><span className="v">{m.hp_jp}</span><br /><span className="mut xs">agree</span></div><div style={{ background: m.hp_jf ? "#FFF8E6" : undefined }}><span className="v">{m.hp_jf}</span><br /><span className="mut xs">too strict</span></div>
                  <div className="h">You: fail</div><div style={{ background: m.hf_jp ? "#FFF1EC" : undefined }}><span className="v" style={{ color: m.hf_jp ? "var(--bad)" : undefined }}>{m.hf_jp}</span><br /><span className="mut xs">missed failures</span></div><div><span className="v">{m.hf_jf}</span><br /><span className="mut xs">caught</span></div>
                </div>
                <div className="grid g3" style={{ gap: 8 }}>
                  <div className="panel" style={{ padding: 12 }}><span className="lbl">Agreement</span><div className="num-l">{pc(stats!.agreement)}</div></div>
                  <div className="panel" style={{ padding: 12 }}><span className="lbl">Recall on your fails</span><div className="num-l" style={{ color: stats!.recallVsMe < 0.8 ? "var(--bad)" : "var(--ok)" }}>{pc(stats!.recallVsMe)}</div><span className="mut xs">±{Math.round(stats!.ciRecall * 100)} pts (95% CI)</span></div>
                  <div className="panel" style={{ padding: 12 }}><span className="lbl">Cohen's κ</span><div className="num-l">{stats!.kappa.toFixed(2)}</div></div>
                </div>
                {stats!.agreement - stats!.recallVsMe > 0.12 && <div className="notice warn"><b>Trap:</b> {pc(stats!.agreement)} agreement looks healthy, but the judge misses {m.hf_jp} of {m.hf_jp + m.hf_jf} failures you labeled. Agreement is dominated by easy passes — read the disagreements and tighten the rubric before you trust it as a gate.</div>}
              </>
            )}
          </div>
          {stats && stats.disagreements.length > 0 && (
            <div className="card pad col g8" style={{ animation: "none" }}>
              <div className="row between"><h3>Disagreements to review</h3><span className="mut xs">sorted by your severity</span></div>
              {stats.disagreements.map((d) => {
                const t = p.traces.find((x) => x.id === d.id);
                return (
                  <div key={d.id} className="col g8">
                    <button className={`opt ${open === d.id ? "on" : ""}`} onClick={() => setOpen(open === d.id ? null : d.id)}>
                      <span className="mono xs" style={{ width: 54 }}>#{(t?.n ?? 0)}</span>
                      <span className="small" style={{ flex: 1 }}>You: <b>{d.human}</b> · Judge: <b>{d.judge}</b> — <span className="mut">{d.reason.slice(0, 90)}</span></span>
                      {d.severity && <span className={`chip ${d.severity === "blocking" ? "bad" : d.severity === "high" ? "warn" : ""}`}>{d.severity}</span>}
                    </button>
                    {open === d.id && t && <TraceView t={t} compact />}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {!s.result && <SubmitBar busy={s.busy} error={s.error} disabled={!stats} hint={!stats ? "Run the judge at least once." : "Submitting grades your latest run against the answer key — and shows its real recall."} label="Submit this judge" onSubmit={() => s.submit({ prompt })} />}
      {s.result && (
        <ResultPanel result={s.result} caseId={p.caseId} station={6} onRetake={s.retake}>
          {gold?.gold && (
            <div className="grid g2">
              <div className="panel" style={{ padding: 14 }}><span className="lbl">Against the answer key</span><p style={{ marginTop: 6 }}>Recall <b>{pc(gold.recallGold)}</b> · precision <b>{pc(gold.precisionGold)}</b> · {gold.gold.fn} real failures missed, {gold.gold.fp} false alarms.</p></div>
              <div className="panel" style={{ padding: 14 }}><span className="lbl">Expert judge prompt</span><pre className="code light" style={{ marginTop: 6, maxHeight: 220 }}>{s.result.reveal.expertPrompt}</pre><p className="mut xs">Expert also moves {String((s.result.reveal.codeCheck ?? []).length)} failure type(s) out of the judge into a code check.</p></div>
            </div>
          )}
        </ResultPanel>
      )}
    </div>
  );
}
