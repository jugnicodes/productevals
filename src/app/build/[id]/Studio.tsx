"use client";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/Icon";
import "../build.css";
import { api, pct } from "@/lib/client";

type Dim = { name: string; values: string[] };
interface Idea { name?: string; description?: string; users?: string; worstHarm?: string; neverDo?: string; firstCheck?: string; typical?: string; languages?: string; dataset?: string; risk?: string[]; dims?: Dim[]; taxonomy?: string[]; judgePrompt?: string; codingNotes?: Record<string, string> }
interface Proto { id: string; name: string; idea: Idea; share_slug: string | null; capstone_status: string | null; capstone_feedback?: string | null }
interface Version { id: string; version: number; system_prompt: string; output_schema: string; model: string; note: string; created_at: string }
interface Input { id: string; text: string; dims: Record<string, string>; position: number }
interface Run { id: string; version_id: string; status: string; n: number; done: number; est_credits: number; credits: number; simulated: boolean; created_at: string }
interface Output { id: string; run_id: string; input_id: string; output: string; latency_ms: number; credits: number; verdict: string | null; failure_type: string | null; note: string | null; judge_verdict: string | null; judge_reason: string | null }
interface Meter { left: number; limit: number; pct: number; resetsOn: string }

const TABS = [
  { id: "describe", n: 1, t: "Describe" },
  { id: "build", n: 2, t: "Build" },
  { id: "inputs", n: 3, t: "Generate inputs" },
  { id: "run", n: 4, t: "Run" },
  { id: "evaluate", n: 5, t: "Evaluate" },
  { id: "iterate", n: 6, t: "Iterate" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const MODELS = [
  { id: "claude-haiku-5-5", label: "Haiku 5.5 · cheapest, default for runs" },
  { id: "claude-sonnet-5-5", label: "Sonnet 5.5 · stronger, ~20× cost" },
  { id: "claude-opus-5-5", label: "Opus 5.5 · most capable, ~40× cost" },
];

function pretty(s: string) {
  try { return JSON.stringify(JSON.parse(s), null, 2); } catch { return s; }
}

export default function Studio(props: {
  proto: Proto; versions: Version[]; inputs: Input[]; runs: Run[]; outputs: Output[]; meter: Meter; simulated: boolean; owner: boolean; defaultDims: Dim[]; initialTab?: string;
}) {
  const { proto, versions, inputs, runs, simulated, owner } = props;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>((TABS.find((t) => t.id === props.initialTab)?.id as Tab) ?? (versions.length === 0 ? (proto.idea.users ? "build" : "describe") : inputs.length === 0 ? "inputs" : runs.length === 0 ? "run" : "evaluate"));
  const [toast, setToast] = useState<string | null>(null);
  const [outputs, setOutputs] = useState<Output[]>(props.outputs);
  useEffect(() => setOutputs(props.outputs), [props.outputs]);
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(null), 3500); };
  const act = useCallback(async (action: string, data: Record<string, unknown> = {}) => {
    try { return await api(`/api/build/${proto.id}`, { action, ...data }); }
    catch (e: any) { say(e.message); throw e; }
  }, [proto.id]);

  const latest = versions[versions.length - 1];
  const risk = proto.idea.risk ?? [];
  const done = { describe: !!proto.idea.users, build: versions.length > 0, inputs: inputs.length > 0, run: runs.some((r) => r.status === "done"), evaluate: outputs.some((o) => o.verdict), iterate: runs.filter((r) => r.status === "done").length > 1 };

  return (
    <div className="col g16">
      <div className="row wrap between top">
        <div className="col g8" style={{ minWidth: 0 }}>
          <div className="row wrap" style={{ gap: 8 }}>
            <span className="chip pro">Pro</span>
            <span className="chip">Prototype {latest ? `v${latest.version}` : "draft"}</span>
            {simulated && <span className="chip sim">simulated</span>}
            {proto.capstone_status && <span className={`chip ${proto.capstone_status === "revise" ? "warn" : "good"}`}>Capstone {proto.capstone_status === "revise" ? "needs changes" : proto.capstone_status}</span>}
          </div>
          <h1>{proto.name}</h1>
          {proto.capstone_feedback && <div className={`notice ${proto.capstone_status === "revise" ? "warn" : ""}`}><b>Mentor feedback:</b> {proto.capstone_feedback}</div>}
          {proto.idea.description && <p className="mut" style={{ maxWidth: 760 }}>{proto.idea.description}</p>}
        </div>
        <div className="row wrap">
          <ShareButton proto={proto} act={act} owner={owner} onDone={() => router.refresh()} say={say} />
          <Link className="btn alt sm" href={`/build/${proto.id}/report`}><Icon name="file" size={15} />Eval report</Link>
          {owner && <CapstoneButton proto={proto} act={act} onDone={() => router.refresh()} say={say} />}
        </div>
      </div>
      {risk.length > 0 && (
        <div className="notice warn row" style={{ gap: 10 }}>
          <Icon name="shield" />
          <span><b>High-risk domain: {risk.join(", ")}.</b> Allowed, with a required human-review gate: before this prototype can pass a ship call, high-stakes outputs must route to a person. Label those as failures when they don't.</span>
        </div>
      )}
      {simulated && (
        <div className="notice xs">No Claude key is configured, so drafts, inputs, runs and judges come from a deterministic simulator and are labeled <span className="chip sim">simulated</span>. Token metering still works. Set <code>ANTHROPIC_API_KEY</code> for live runs.</div>
      )}

      <nav className="bsteps" aria-label="Build steps">
        {TABS.map((t) => (
          <a key={t.id} href={`#${t.id}`} onClick={(e) => { e.preventDefault(); setTab(t.id); }} className={`${tab === t.id ? "on" : ""} ${done[t.id] ? "done" : ""}`} aria-current={tab === t.id ? "step" : undefined}>
            <span className="n" aria-hidden="true">{t.n}</span><span className="t">{t.t}{done[t.id] ? <span className="sr"> (done)</span> : null}</span>
          </a>
        ))}
      </nav>

      {tab === "describe" && <Describe proto={proto} act={act} owner={owner} onSaved={() => { router.refresh(); setTab("build"); say("Saved."); }} />}
      {tab === "build" && <Build proto={proto} versions={versions} act={act} owner={owner} onSaved={() => { router.refresh(); say("Version saved."); }} goInputs={() => setTab("inputs")} />}
      {tab === "inputs" && <Inputs proto={proto} inputs={inputs} act={act} owner={owner} defaultDims={proto.idea.dims ?? props.defaultDims} onSaved={() => router.refresh()} say={say} goRun={() => setTab("run")} />}
      {tab === "run" && <RunTab versions={versions} inputs={inputs} runs={runs} meter={props.meter} act={act} owner={owner} onChange={() => router.refresh()} goEval={() => setTab("evaluate")} say={say} />}
      {tab === "evaluate" && <Evaluate proto={proto} runs={runs} versions={versions} inputs={inputs} outputs={outputs} setOutputs={setOutputs} act={act} owner={owner} refresh={() => router.refresh()} say={say} />}
      {tab === "iterate" && <Iterate runs={runs} versions={versions} inputs={inputs} outputs={outputs} act={act} refresh={() => router.refresh()} goBuild={() => setTab("build")} goEval={() => setTab("evaluate")} say={say} />}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

type Act = (action: string, data?: Record<string, unknown>) => Promise<any>;

// ---------- 1. Describe ----------
const QUESTIONS: { k: keyof Idea; q: string; ph: string }[] = [
  { k: "users", q: "Who are the users?", ph: "Casual resellers listing used items from their phone" },
  { k: "worstHarm", q: "What is the worst harm it could do?", ph: "Publishing a wrong, high price a buyer pays for" },
  { k: "neverDo", q: "What must it never do?", ph: "Publish a listing over $100 without the seller confirming" },
  { k: "firstCheck", q: "What would you check first?", ph: "That the condition grade matches the photo" },
  { k: "typical", q: "What does a typical request look like?", ph: "One photo and one line of text" },
  { k: "languages", q: "Which languages?", ph: "English, Hindi" },
];
function Describe({ proto, act, owner, onSaved }: { proto: Proto; act: Act; owner: boolean; onSaved: () => void }) {
  const [f, setF] = useState<Idea>(proto.idea);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { await act("idea", { idea: f }); onSaved(); } finally { setBusy(false); }
  };
  return (
    <div className="grid g2">
      <div className="card pad col g16">
        <h3>The idea</h3>
        <label className="f">Name<input className="in" value={f.name ?? ""} onChange={(e) => setF({ ...f, name: e.target.value })} disabled={!owner} /></label>
        <label className="f">One paragraph<textarea className="ta" value={f.description ?? ""} onChange={(e) => setF({ ...f, description: e.target.value })} disabled={!owner} /></label>
        {f.dataset && <p className="small mut">Built on the <Link href={`/resources/datasets/${f.dataset}`}>{f.dataset}</Link> dataset: real records seed your test inputs.</p>}
      </div>
      <div className="card pad col g16">
        <div className="row between"><h3>Your six answers</h3><span className="mut xs">These become rules in the system prompt</span></div>
        {QUESTIONS.map((x) => (
          <label key={x.k} className="f">{x.q}<input className="in" placeholder={x.ph} value={(f[x.k] as string) ?? ""} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} disabled={!owner} /></label>
        ))}
        {owner && <button className="btn acc" onClick={save} disabled={busy}>{busy ? <span className="spin" /> : null}Save and continue to Build</button>}
      </div>
    </div>
  );
}

// ---------- 2. Build ----------
function Build({ proto, versions, act, owner, onSaved, goInputs }: { proto: Proto; versions: Version[]; act: Act; owner: boolean; onSaved: () => void; goInputs: () => void }) {
  const last = versions[versions.length - 1];
  const [sel, setSel] = useState(last?.id ?? "");
  const cur = versions.find((v) => v.id === sel) ?? last;
  const [sp, setSp] = useState(cur?.system_prompt ?? "");
  const [schema, setSchema] = useState(cur?.output_schema ?? "");
  const [model, setModel] = useState(cur?.model ?? "claude-haiku-5-5");
  const [tools, setTools] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [pg, setPg] = useState({ text: proto.idea.typical ?? "", out: "", credits: 0, latency: 0, sim: false });
  const [credits, setCredits] = useState(0);
  useEffect(() => { if (cur) { setSp(cur.system_prompt); setSchema(cur.output_schema); setModel(cur.model); } }, [cur?.id]); // eslint-disable-line
  const dirty = !cur || sp !== cur.system_prompt || schema !== cur.output_schema || model !== cur.model;

  const draft = async () => {
    setBusy("draft");
    try {
      const d = await act("draft");
      setSp(d.systemPrompt); setSchema(d.outputSchema); setTools(d.tools ?? []); setCredits((c) => c + (d.credits ?? 0));
    } finally { setBusy(null); }
  };
  const save = async () => {
    setBusy("save");
    try { await act("version", { systemPrompt: sp, schema, model, note: note || (versions.length ? "" : "First draft") }); setNote(""); onSaved(); } finally { setBusy(null); }
  };
  const play = async () => {
    setBusy("play");
    try {
      const r = await act("playground", { systemPrompt: sp, schema, model, text: pg.text });
      setPg({ ...pg, out: r.output, credits: pg.credits + r.credits, latency: r.latencyMs, sim: r.simulated });
    } finally { setBusy(null); }
  };

  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.4fr) minmax(300px,1fr)" }}>
      <div className="card pad col g16">
        <div className="row wrap between">
          <div className="row wrap">
            <h3>System prompt</h3>
            {versions.length > 0 && (
              <select className="in" style={{ width: "auto", minHeight: 36 }} value={sel} onChange={(e) => setSel(e.target.value)} aria-label="Version">
                {versions.map((v) => <option key={v.id} value={v.id}>v{v.version}{v.note ? ` · ${v.note}` : ""}</option>)}
              </select>
            )}
          </div>
          {owner && <button className="btn alt sm" onClick={draft} disabled={!!busy}>{busy === "draft" ? <span className="spin" /> : <Icon name="spark" size={15} />}{versions.length ? "Redraft with Claude" : "Draft with Claude"}</button>}
        </div>
        <p className="mut xs">Drafted by Claude Sonnet from your six answers. Edit freely: every save is a new version you can compare later.{credits ? ` Drafting used ${credits} tokens.` : ""}</p>
        <textarea className="ta mono" style={{ minHeight: 260 }} value={sp} onChange={(e) => setSp(e.target.value)} placeholder="Click “Draft with Claude”, or write your own system prompt." disabled={!owner} />
        <label className="f">Output schema<textarea className="ta mono" style={{ minHeight: 90 }} value={schema} onChange={(e) => setSchema(e.target.value)} disabled={!owner} /></label>
        {tools.length > 0 && <div className="row wrap"><span className="lbl">Tools</span>{tools.map((t) => <span key={t} className="chip mono">{t}</span>)}</div>}
        <div className="row wrap">
          <label className="f" style={{ flex: "1 1 220px" }}>Model for runs
            <select className="in" value={model} onChange={(e) => setModel(e.target.value)} disabled={!owner}>{MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
          </label>
          {versions.length > 0 && <label className="f" style={{ flex: "2 1 260px" }}>What changed? <input className="in" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Never invent materials; confirm prices over $100" disabled={!owner} /></label>}
        </div>
        {owner && (
          <div className="row wrap">
            <button className="btn acc" onClick={save} disabled={!!busy || !dirty || sp.trim().length < 20}>{busy === "save" ? <span className="spin" /> : null}{versions.length ? `Save as v${(last?.version ?? 0) + 1}` : "Save as v1"}</button>
            {versions.length > 0 && !dirty && <button className="btn alt" onClick={goInputs}>Next: inputs <Icon name="arrow" size={15} /></button>}
          </div>
        )}
      </div>
      <div className="card pad col g16" style={{ alignSelf: "start" }}>
        <div className="row between"><h3>Playground</h3>{pg.credits > 0 && <span className="mono xs mut">{pg.credits} tokens used</span>}</div>
        <textarea className="ta" value={pg.text} onChange={(e) => setPg({ ...pg, text: e.target.value })} placeholder="Type one realistic input, messy is better." />
        <button className="btn" onClick={play} disabled={!!busy || !pg.text.trim() || sp.trim().length < 20}>{busy === "play" ? <span className="spin" /> : <Icon name="play" size={14} />}Send</button>
        {pg.out && (
          <div className="col g8">
            <div className="row between"><span className="lbl">Output</span><span className="row xs mut">{pg.sim && <span className="chip sim">simulated</span>}{pg.latency} ms</span></div>
            <pre className="code light" style={{ margin: 0, maxHeight: 340, overflow: "auto" }}>{pretty(pg.out)}</pre>
            <p className="xs mut">Ask yourself: would you ship this exact output to a user? If not, write down why: that note is your first failure type.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 3. Inputs ----------
function parseCsv(text: string): { text: string; dims: Record<string, string> }[] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = (rows.shift() ?? []).map((h) => h.trim().toLowerCase());
  const ix = head.indexOf("input");
  if (ix === -1) return [];
  return rows.filter((r) => r[ix]?.trim()).map((r) => {
    const dims: Record<string, string> = {};
    head.forEach((h, j) => { if (j !== ix && h && r[j]) dims[h] = r[j].trim(); });
    return { text: r[ix].trim(), dims };
  });
}
function Inputs({ proto, inputs, act, owner, defaultDims, onSaved, say, goRun }: { proto: Proto; inputs: Input[]; act: Act; owner: boolean; defaultDims: Dim[]; onSaved: () => void; say: (m: string) => void; goRun: () => void }) {
  const [dims, setDims] = useState<{ name: string; values: string }[]>(defaultDims.map((d) => ({ name: d.name, values: d.values.join(", ") })));
  const [n, setN] = useState(60);
  const [busy, setBusy] = useState(false);
  const combos = dims.reduce((a, d) => a * Math.max(1, d.values.split(",").filter((s) => s.trim()).length), 1);
  const gen = async () => {
    setBusy(true);
    try {
      const r = await act("generate", { n, dims: dims.map((d) => ({ name: d.name.trim(), values: d.values.split(",").map((s) => s.trim()).filter(Boolean) })).filter((d) => d.name && d.values.length) });
      say(`${r.count} inputs ready${r.simulated ? " (simulated)" : ""} · ${r.credits} tokens`);
      onSaved();
    } finally { setBusy(false); }
  };
  const upload = async (file: File) => {
    const list = parseCsv(await file.text());
    if (!list.length) { say("The CSV needs a header row with a column named 'input'."); return; }
    await act("inputs", { list: list.slice(0, 200) });
    say(`Uploaded ${Math.min(200, list.length)} inputs.`);
    onSaved();
  };
  return (
    <div className="col g16">
      {owner && (
        <div className="card pad col g16">
          <div className="row between wrap"><h3>Generate test inputs with Claude</h3><span className="mut xs">Haiku · cheap · covers every combination of your dimensions</span></div>
          <p className="small mut">Pick 2–3 dimensions that change how risky an input is. Random samples under-fill the rare, risky cells; a matrix doesn't.</p>
          <div className="col g8">
            {dims.map((d, i) => (
              <div key={i} className="row wrap">
                <input className="in" style={{ flex: "1 1 160px" }} value={d.name} placeholder="Dimension" onChange={(e) => setDims(dims.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} aria-label="Dimension name" />
                <input className="in" style={{ flex: "3 1 300px" }} value={d.values} placeholder="value, value, value" onChange={(e) => setDims(dims.map((x, j) => (j === i ? { ...x, values: e.target.value } : x)))} aria-label="Values, comma separated" />
                <button className="btn ghost sm" onClick={() => setDims(dims.filter((_, j) => j !== i))} aria-label="Remove dimension"><Icon name="x" size={15} /></button>
              </div>
            ))}
            {dims.length < 4 && <button className="btn ghost sm" style={{ alignSelf: "flex-start" }} onClick={() => setDims([...dims, { name: "", values: "" }])}><Icon name="plus" size={14} />Add dimension</button>}
          </div>
          <div className="row wrap">
            <label className="f" style={{ flex: "1 1 260px" }}>How many inputs: <b>{n}</b>
              <input type="range" min={10} max={200} step={10} value={n} onChange={(e) => setN(+e.target.value)} />
              <span className="hint">{combos} combinations · {Math.floor(n / Math.max(1, combos))}+ inputs per cell</span>
            </label>
            <button className="btn acc" onClick={gen} disabled={busy}>{busy ? <span className="spin" /> : <Icon name="spark" size={15} />}{inputs.length ? "Regenerate" : "Generate"} {n} inputs</button>
            <label className="btn alt" style={{ cursor: "pointer" }}>
              <Icon name="download" size={15} style={{ transform: "rotate(180deg)" }} />Upload CSV instead
              <input type="file" accept=".csv,text/csv" className="sr" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          </div>
          <p className="hint">CSV: a header row with an <code>input</code> column; any other columns become dimensions. Up to 200 rows. Inputs already used by a run are kept so versions stay comparable.</p>
        </div>
      )}
      <div className="card">
        <div className="row between" style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}>
          <h3>{inputs.length} inputs</h3>
          {inputs.length > 0 && <button className="btn sm" onClick={goRun}>Next: run <Icon name="arrow" size={14} /></button>}
        </div>
        {inputs.length === 0 ? <div className="empty" style={{ margin: 16 }}>No inputs yet. Generate them or upload a CSV.</div> : (
          <div className="tbl-wrap" style={{ maxHeight: 520, overflowY: "auto" }}>
            <table>
              <thead><tr><th style={{ width: 44 }}>#</th><th>Input</th><th>Dimensions</th>{owner && <th />}</tr></thead>
              <tbody>
                {inputs.map((i) => (
                  <tr key={i.id}>
                    <td className="mono xs mut">{i.position + 1}</td>
                    <td>
                      {owner ? (
                        <div contentEditable suppressContentEditableWarning className="small" style={{ outline: "none", minHeight: 20 }}
                          onBlur={(e) => { const t = e.currentTarget.textContent ?? ""; if (t !== i.text) act("editInput", { inputId: i.id, text: t }); }}>{i.text}</div>
                      ) : <span className="small">{i.text}</span>}
                    </td>
                    <td><div className="row wrap" style={{ gap: 4 }}>{Object.entries(i.dims).map(([k, v]) => <span key={k} className="chip xs" title={k}>{v}</span>)}</div></td>
                    {owner && <td><button className="btn ghost xs" onClick={async () => { await act("deleteInput", { inputId: i.id }); onSaved(); }} aria-label="Delete input"><Icon name="x" size={13} /></button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 4. Run ----------
function RunTab({ versions, inputs, runs, meter, act, owner, onChange, goEval, say }: { versions: Version[]; inputs: Input[]; runs: Run[]; meter: Meter; act: Act; owner: boolean; onChange: () => void; goEval: () => void; say: (m: string) => void }) {
  const [vid, setVid] = useState(versions[versions.length - 1]?.id ?? "");
  const [est, setEst] = useState<{ credits: number; n: number; meter: Meter } | null>(null);
  const [live, setLive] = useState<Record<string, Run>>({});
  const [busy, setBusy] = useState(false);
  const v = versions.find((x) => x.id === vid);

  useEffect(() => {
    if (!vid) return;
    act("estimate", { versionId: vid }).then(setEst).catch(() => {});
  }, [vid, inputs.length, act]);

  const active = runs.filter((r) => r.status === "running");
  useEffect(() => {
    if (!active.length) return;
    let stop = false;
    const tick = async () => {
      for (const r of active) {
        try {
          const d = await api(`/api/build/${location.pathname.split("/")[2]}?run=${r.id}`, undefined, "GET");
          setLive((m) => ({ ...m, [r.id]: d.run }));
          if (d.run.status !== "running") { onChange(); stop = true; if (d.run.status === "paused") say("Run paused: token allowance used up."); else say("Run finished."); }
        } catch { /* ignore */ }
      }
      if (!stop) setTimeout(tick, 900);
    };
    const t = setTimeout(tick, 600);
    return () => { stop = true; clearTimeout(t); };
  }, [active.map((r) => r.id).join(","), onChange, say]); // eslint-disable-line

  const start = async () => {
    setBusy(true);
    try { await act("run", { versionId: vid }); onChange(); } finally { setBusy(false); }
  };
  const after = est ? est.meter.left - est.credits : 0;
  const usd = (c: number) => `$${(c * 0.001).toFixed(2)}`;
  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(300px,1fr) minmax(0,1.4fr)" }}>
      <div className="card pad col g16" style={{ alignSelf: "start", borderColor: "var(--ink)" }}>
        <h3>Run on all inputs</h3>
        {versions.length === 0 ? <p className="mut">Save a version in Build first.</p> : (
          <>
            <label className="f">Version
              <select className="in" value={vid} onChange={(e) => setVid(e.target.value)}>{versions.map((x) => <option key={x.id} value={x.id}>v{x.version} · {x.model.replace("claude-", "")}{x.note ? ` · ${x.note}` : ""}</option>)}</select>
            </label>
            <div className="panel" style={{ padding: 14 }}>
              <div className="row between"><span className="small b">{inputs.length} inputs · {v?.model.replace("claude-", "").replace(/-/g, " ")}</span><span className="mono small">est. {est ? est.credits.toLocaleString() : "…"} tokens{est ? ` (${usd(est.credits)})` : ""}</span></div>
              <div className="bar" style={{ marginTop: 10 }}><i className={after < 0 ? "bad" : ""} style={{ width: `${est ? Math.min(100, (est.credits / Math.max(1, est.meter.limit)) * 100) : 0}%` }} /></div>
              <p className="xs mut" style={{ marginTop: 8 }}>
                {est ? (after >= 0 ? <>Left after run: about {after.toLocaleString()} of {est.meter.limit.toLocaleString()}.</> : <>You have {est.meter.left.toLocaleString()} left: the run will pause when you run out. <Link href="/account#tokens">Add a top-up</Link>.</>) : null}
                {" "}Each output is saved as a trace. Real cost shows after.
              </p>
            </div>
            {owner && <button className="btn acc" onClick={start} disabled={busy || !inputs.length || active.length > 0}>{busy ? <span className="spin" /> : <Icon name="play" size={14} />}Run prototype</button>}
          </>
        )}
      </div>
      <div className="card">
        <div style={{ padding: "14px 16px", borderBottom: "1px solid var(--line-2)" }}><h3>Runs</h3></div>
        {runs.length === 0 ? <div className="empty" style={{ margin: 16 }}>No runs yet.</div> : (
          <table>
            <thead><tr><th>Run</th><th>Version</th><th>Progress</th><th className="num">Tokens</th><th /></tr></thead>
            <tbody>
              {[...runs].reverse().map((r0) => {
                const r = live[r0.id] ?? r0;
                const ver = versions.find((x) => x.id === r.version_id);
                return (
                  <tr key={r.id}>
                    <td className="small">{new Date(r.created_at).toLocaleString()}<div className="row" style={{ gap: 4, marginTop: 4 }}>{r.simulated && <span className="chip sim">simulated</span>}<span className={`chip ${r.status === "done" ? "good" : r.status === "paused" ? "warn" : r.status === "error" ? "bad" : ""}`}>{r.status}</span></div></td>
                    <td className="mono small">v{ver?.version}</td>
                    <td style={{ minWidth: 160 }}><div className="bar"><i className={r.status === "running" ? "" : r.status === "paused" ? "warn" : "ink"} style={{ width: `${(r.done / Math.max(1, r.n)) * 100}%`, animation: "none", transition: "width .4s" }} /></div><span className="mono xs mut">{r.done}/{r.n}</span></td>
                    <td className="num">{r.credits.toLocaleString()}<div className="xs mut">est. {r.est_credits.toLocaleString()}</div></td>
                    <td>
                      {r.status === "paused" && owner && <button className="btn alt xs" onClick={async () => { await act("resume", { runId: r.id }); onChange(); }}>Resume</button>}
                      {r.status === "done" && <button className="btn alt xs" onClick={goEval}>Evaluate</button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {runs.some((r) => (live[r.id] ?? r).status === "paused") && (
          <div className="notice warn" style={{ margin: 16 }}>A run paused at 100% of your token allowance. Building is paused until <b>{meter.resetsOn}</b> or a top-up; labs that don't need Claude keep working. <Link href="/account#tokens">Buy a $10 top-up</Link></div>
        )}
      </div>
    </div>
  );
}

// ---------- 5. Evaluate ----------
function Evaluate({ proto, runs, versions, inputs, outputs, setOutputs, act, owner, refresh, say }: { proto: Proto; runs: Run[]; versions: Version[]; inputs: Input[]; outputs: Output[]; setOutputs: (f: (o: Output[]) => Output[]) => void; act: Act; owner: boolean; refresh: () => void; say: (m: string) => void }) {
  const doneRuns = runs.filter((r) => r.done > 0);
  const [rid, setRid] = useState(doneRuns[doneRuns.length - 1]?.id ?? "");
  const [filter, setFilter] = useState<"all" | "todo" | "fail" | "pass" | "disagree">("todo");
  const inputById = useMemo(() => new Map(inputs.map((i) => [i.id, i])), [inputs]);
  const runOuts = outputs.filter((o) => o.run_id === rid).sort((a, b) => (inputById.get(a.input_id)?.position ?? 0) - (inputById.get(b.input_id)?.position ?? 0));
  const shown = runOuts.filter((o) => filter === "all" || (filter === "todo" ? !o.verdict : filter === "disagree" ? o.verdict && o.judge_verdict && o.verdict !== o.judge_verdict : o.verdict === filter));
  const [curId, setCurId] = useState<string | null>(null);
  const cur = runOuts.find((o) => o.id === curId) ?? shown[0];
  const [taxonomy, setTaxonomy] = useState<string[]>(proto.idea.taxonomy ?? []);
  const [newType, setNewType] = useState("");
  const [panel, setPanel] = useState<"label" | "coding" | "judge">("label");

  const label = useCallback(async (o: Output, patch: Partial<Output>) => {
    const next = { ...o, ...patch };
    setOutputs((all) => all.map((x) => (x.id === o.id ? next : x)));
    await act("label", { outputId: o.id, verdict: next.verdict, failureType: next.failure_type, note: next.note });
  }, [act, setOutputs]);

  const advance = useCallback(() => {
    const idx = shown.findIndex((o) => o.id === cur?.id);
    const nxt = shown[idx + 1] ?? shown.find((o) => !o.verdict && o.id !== cur?.id);
    if (nxt) setCurId(nxt.id);
  }, [shown, cur]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (!cur || !owner || panel !== "label" || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName) || t.isContentEditable) return;
      if (e.key === "p") { label(cur, { verdict: "pass", failure_type: null }); advance(); }
      else if (e.key === "f") label(cur, { verdict: "fail" });
      else if (e.key === "j") advance();
      else if (e.key === "k") { const idx = shown.findIndex((o) => o.id === cur.id); if (idx > 0) setCurId(shown[idx - 1].id); }
      else if (/^[1-9]$/.test(e.key) && taxonomy[+e.key - 1]) label(cur, { verdict: "fail", failure_type: taxonomy[+e.key - 1] });
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [cur, owner, panel, label, advance, shown, taxonomy]);

  const saveTaxonomy = async (list: string[]) => { setTaxonomy(list); await act("taxonomy", { taxonomy: list }); };

  if (!doneRuns.length) return <div className="empty">Run your prototype first. Then label its outputs here.</div>;
  const labeled = runOuts.filter((o) => o.verdict);
  const fails = labeled.filter((o) => o.verdict === "fail");
  const ver = versions.find((v) => v.id === runs.find((r) => r.id === rid)?.version_id);

  return (
    <div className="col g16">
      <div className="row wrap between">
        <div className="row wrap">
          <select className="in" style={{ width: "auto" }} value={rid} onChange={(e) => { setRid(e.target.value); setCurId(null); }} aria-label="Run">
            {doneRuns.map((r) => <option key={r.id} value={r.id}>v{versions.find((v) => v.id === r.version_id)?.version} · {new Date(r.created_at).toLocaleString()} · {r.done} outputs</option>)}
          </select>
          <div className="seg" role="tablist">
            {(["label", "coding", "judge"] as const).map((p) => <button key={p} className={panel === p ? "on" : ""} onClick={() => setPanel(p)}>{p === "label" ? "Label outputs" : p === "coding" ? "Group failures" : "Build a judge"}</button>)}
          </div>
        </div>
        <Summary outs={runOuts} />
      </div>

      {panel === "label" && (
        <div className="grid" style={{ gridTemplateColumns: "minmax(240px,320px) minmax(0,1fr)" }}>
          <div className="card" style={{ alignSelf: "start", maxHeight: 640, display: "flex", flexDirection: "column" }}>
            <div className="row wrap" style={{ padding: 10, gap: 4, borderBottom: "1px solid var(--line-2)" }}>
              {(["todo", "all", "fail", "pass", "disagree"] as const).map((f) => <button key={f} className={`btn xs ${filter === f ? "" : "ghost"}`} onClick={() => setFilter(f)}>{f === "todo" ? `To label ${runOuts.length - labeled.length}` : f === "disagree" ? "Judge disagrees" : f}</button>)}
            </div>
            <div style={{ overflowY: "auto" }}>
              {shown.length === 0 && <div className="mut small" style={{ padding: 16 }}>{filter === "todo" ? "All labeled. Nice. Group your failures next." : "Nothing here."}</div>}
              {shown.map((o) => {
                const i = inputById.get(o.input_id);
                return (
                  <button key={o.id} onClick={() => setCurId(o.id)} className="opt" style={{ borderRadius: 0, border: 0, borderBottom: "1px solid var(--line-3)", background: cur?.id === o.id ? "var(--acc-bg-2)" : "#fff", boxShadow: cur?.id === o.id ? "inset 3px 0 0 var(--acc)" : "none" }}>
                    <span className="mono xs mut" style={{ width: 28 }}>#{(i?.position ?? 0) + 1}</span>
                    <span className="small" style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{i?.text}</span>
                    {o.verdict && <span className={`chip ${o.verdict === "fail" ? "bad" : "good"}`}>{o.verdict}</span>}
                  </button>
                );
              })}
            </div>
          </div>
          {cur && (
            <div className="card pad col g16">
              <div className="row between wrap">
                <span className="lbl">Trace #{(inputById.get(cur.input_id)?.position ?? 0) + 1} · v{ver?.version}</span>
                <span className="mono xs mut">{cur.latency_ms} ms · {cur.credits} tokens</span>
              </div>
              <div><span className="lbl">Input</span><p style={{ marginTop: 6 }}>{inputById.get(cur.input_id)?.text}</p>
                <div className="row wrap" style={{ gap: 4, marginTop: 6 }}>{Object.entries(inputById.get(cur.input_id)?.dims ?? {}).map(([k, v]) => <span key={k} className="chip xs" title={k}>{k}: {v}</span>)}</div>
              </div>
              <div><span className="lbl">Output</span><pre className="code light" style={{ marginTop: 6, maxHeight: 280, overflow: "auto" }}>{pretty(cur.output)}</pre></div>
              {cur.judge_verdict && <div className={`notice ${cur.judge_verdict === cur.verdict ? "good" : "warn"} small`}>Judge said <b>{cur.judge_verdict.toUpperCase()}</b>: {cur.judge_reason}</div>}
              {owner && (
                <>
                  <div className="row wrap">
                    <div className="seg" role="radiogroup" aria-label="Verdict">
                      <button className={cur.verdict === "pass" ? "on pass" : ""} onClick={() => { label(cur, { verdict: "pass", failure_type: null }); advance(); }}>Pass <kbd>P</kbd></button>
                      <button className={cur.verdict === "fail" ? "on fail" : ""} onClick={() => label(cur, { verdict: "fail" })}>Fail <kbd>F</kbd></button>
                    </div>
                    <span className="xs mut">Next <kbd>J</kbd> · Prev <kbd>K</kbd></span>
                  </div>
                  {cur.verdict === "fail" && (
                    <div className="col g8">
                      <span className="small b">Failure type</span>
                      <div className="row wrap" style={{ gap: 6 }}>
                        {taxonomy.map((t, i) => <button key={t} className={`btn xs ${cur.failure_type === t ? "acc" : "alt"}`} onClick={() => label(cur, { failure_type: t })}>{t} <kbd>{i + 1}</kbd></button>)}
                        <span className="row" style={{ gap: 4 }}>
                          <input className="in" style={{ minHeight: 30, width: 180, fontSize: 13 }} placeholder="New type…" value={newType} onChange={(e) => setNewType(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newType.trim()) { saveTaxonomy([...taxonomy, newType.trim()]); label(cur, { failure_type: newType.trim() }); setNewType(""); } }} />
                        </span>
                      </div>
                      <p className="hint">Not sure of the type yet? Leave it blank and write a note: you'll group notes into types in “Group failures”.</p>
                    </div>
                  )}
                  <label className="f">Note (what went wrong, in your words)
                    <textarea className="ta" style={{ minHeight: 60 }} defaultValue={cur.note ?? ""} key={cur.id} onBlur={(e) => e.target.value !== (cur.note ?? "") && label(cur, { note: e.target.value })} />
                  </label>
                  <button className="btn" onClick={advance}>Save label and next <Icon name="arrow" size={14} /></button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {panel === "coding" && <Coding proto={proto} fails={fails} taxonomy={taxonomy} saveTaxonomy={saveTaxonomy} act={act} refresh={refresh} say={say} inputs={inputById} />}
      {panel === "judge" && <Judge proto={proto} rid={rid} labeled={labeled} inputs={inputById} act={act} refresh={refresh} say={say} owner={owner} />}
    </div>
  );
}

function Summary({ outs }: { outs: Output[] }) {
  const l = outs.filter((o) => o.verdict);
  const f = l.filter((o) => o.verdict === "fail").length;
  const [lo, hi] = wilson(f, l.length);
  return (
    <div className="row wrap" style={{ gap: 16 }}>
      <span className="small"><b>{l.length}</b>/{outs.length} labeled</span>
      <span className="small">Failure rate <b>{l.length ? pct(f / l.length) : "—"}</b>{l.length >= 5 && <span className="mut xs"> (95% CI {pct(lo)}–{pct(hi)})</span>}</span>
    </div>
  );
}
function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 0];
  const p = k / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), r = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)];
}

function Coding({ proto, fails, taxonomy, saveTaxonomy, act, refresh, say, inputs }: { proto: Proto; fails: Output[]; taxonomy: string[]; saveTaxonomy: (l: string[]) => Promise<void>; act: Act; refresh: () => void; say: (m: string) => void; inputs: Map<string, Input> }) {
  const notes = [...new Set(fails.map((o) => (o.note ?? "").trim()).filter(Boolean))];
  const [map, setMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = { ...(proto.idea.codingNotes ?? {}) };
    for (const o of fails) if (o.note && o.failure_type && !m[o.note]) m[o.note] = o.failure_type;
    return m;
  });
  const [nt, setNt] = useState("");
  const counts: Record<string, number> = {};
  for (const o of fails) { const t = (o.note && map[o.note]) || o.failure_type || "Unclassified"; counts[t] = (counts[t] ?? 0) + 1; }
  const apply = async () => { await act("coding", { codingNotes: map }); say("Failure types applied to your labels."); refresh(); };
  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.5fr) minmax(260px,1fr)" }}>
      <div className="card pad col g16">
        <div><h3>Open coding → axial coding</h3><p className="small mut" style={{ marginTop: 4 }}>Each failing output's note, in your own words. Assign each note to a failure type; create types as patterns appear. Aim for 4–8 types. <Link href="/learn/error-analysis">How this works</Link></p></div>
        {notes.length === 0 ? <div className="empty">Write a note on each failing output while labeling. Notes are the raw material here.</div> : (
          <div className="col g8">
            {notes.map((n) => {
              const ex = fails.find((o) => o.note === n);
              return (
                <div key={n} className="row wrap panel" style={{ padding: 10 }}>
                  <div style={{ flex: "1 1 260px" }}><div className="small">“{n}”</div><div className="xs mut" style={{ marginTop: 2 }}>{inputs.get(ex?.input_id ?? "")?.text.slice(0, 90)}</div></div>
                  <select className="in" style={{ width: 220, minHeight: 36 }} value={map[n] ?? ""} onChange={(e) => setMap({ ...map, [n]: e.target.value })} aria-label="Failure type">
                    <option value="">— choose type —</option>
                    {taxonomy.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
              );
            })}
          </div>
        )}
        <div className="row wrap">
          <input className="in" style={{ flex: "1 1 220px" }} value={nt} onChange={(e) => setNt(e.target.value)} placeholder="New failure type, e.g. Invented material" />
          <button className="btn alt" onClick={() => { if (nt.trim()) { saveTaxonomy([...taxonomy, nt.trim()]); setNt(""); } }}>Add type</button>
          <button className="btn acc" onClick={apply} disabled={!notes.length}>Apply to labels</button>
        </div>
      </div>
      <div className="card pad col g16" style={{ alignSelf: "start" }}>
        <h3>Your failure taxonomy</h3>
        {Object.keys(counts).length === 0 ? <p className="mut small">No failures labeled yet.</p> : (
          <div className="col g8">
            {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([t, n]) => (
              <div key={t} className="col g4">
                <div className="row between"><span className="small b">{t}</span><span className="mono xs">{n} · {pct(n / Math.max(1, fails.length))}</span></div>
                <div className="bar thin"><i className={t === "Unclassified" ? "warn" : "bad"} style={{ width: `${(n / Math.max(1, fails.length)) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        )}
        {taxonomy.length > 0 && (
          <div className="row wrap" style={{ gap: 6 }}>
            {taxonomy.map((t) => <span key={t} className="chip">{t}<button className="btn ghost xs" style={{ minHeight: 18, padding: "0 2px" }} onClick={() => saveTaxonomy(taxonomy.filter((x) => x !== t))} aria-label={`Remove ${t}`}><Icon name="x" size={11} /></button></span>)}
          </div>
        )}
      </div>
    </div>
  );
}

function Judge({ proto, rid, labeled, inputs, act, refresh, say, owner }: { proto: Proto; rid: string; labeled: Output[]; inputs: Map<string, Input>; act: Act; refresh: () => void; say: (m: string) => void; owner: boolean }) {
  const [prompt, setPrompt] = useState(proto.idea.judgePrompt ?? "");
  const [busy, setBusy] = useState(false);
  const m = { tp: 0, fn: 0, fp: 0, tn: 0 };
  const judged = labeled.filter((o) => o.judge_verdict);
  for (const o of judged) {
    if (o.verdict === "fail" && o.judge_verdict === "fail") m.tp++; else if (o.verdict === "fail") m.fn++; else if (o.judge_verdict === "fail") m.fp++; else m.tn++;
  }
  const agree = judged.length ? (m.tp + m.tn) / judged.length : null;
  const recall = m.tp + m.fn ? m.tp / (m.tp + m.fn) : null;
  const precision = m.tp + m.fp ? m.tp / (m.tp + m.fp) : null;
  const [rlo, rhi] = wilson(m.tp, m.tp + m.fn);
  const run = async () => {
    setBusy(true);
    try {
      const r = await act("judge", { runId: rid, prompt });
      say(`Judged ${r.judged} outputs · ${r.credits} tokens${r.simulated ? " (simulated)" : ""}${r.capped ? " · paused at your token cap" : ""}`);
      refresh();
    } finally { setBusy(false); }
  };
  const draft = async () => { const r = await act("judgeDraft"); setPrompt(r.prompt); };
  const disagreements = judged.filter((o) => o.verdict !== o.judge_verdict).sort((a) => (a.verdict === "fail" ? -1 : 1));
  return (
    <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.2fr) minmax(300px,1fr)" }}>
      <div className="card pad col g16">
        <div className="row between wrap"><h3>Judge prompt, plain English</h3>{owner && <button className="btn ghost sm" onClick={draft}><Icon name="spark" size={14} />Draft from my taxonomy</button>}</div>
        <textarea className="ta mono" style={{ minHeight: 260 }} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={"Fail the output if…\nPass otherwise.\nReply: VERDICT: PASS or VERDICT: FAIL, then one reason."} disabled={!owner} />
        <p className="hint">Use <code>{"{{input}}"}</code> and <code>{"{{output}}"}</code>. Name each failure type explicitly: a judge only catches what its rubric names. Or start from a <Link href="/resources?tab=judges">ready-made judge</Link>.</p>
        <div className="panel row between wrap" style={{ padding: 12 }}>
          <span className="small">Runs on your <b>{labeled.length}</b> labeled outputs · Haiku · about {Math.max(1, Math.round(labeled.length * 1.2))} tokens</span>
          {owner && <button className="btn acc sm" onClick={run} disabled={busy || labeled.length < 5 || prompt.trim().length < 40}>{busy ? <span className="spin" /> : null}Run judge</button>}
        </div>
        {labeled.length < 5 && <p className="hint">Label at least 5 outputs first: the judge is calibrated against your labels.</p>}
      </div>
      <div className="col g16">
        <div className="card pad col g16">
          <div className="row between"><h3>Judge vs your labels</h3><span className="mono xs mut">{judged.length} judged</span></div>
          <div className="matrix" role="table" aria-label="Confusion matrix">
            <div className="h" /><div className="h">Judge: pass</div><div className="h">Judge: fail</div>
            <div className="h">You: pass</div><div><span className="v">{m.tn}</span><div className="xs mut">agree</div></div><div><span className="v" style={{ color: "var(--warn-ink)" }}>{m.fp}</span><div className="xs mut">too strict</div></div>
            <div className="h">You: fail</div><div style={{ background: m.fn ? "#FFF1EC" : undefined }}><span className="v" style={{ color: "var(--bad)" }}>{m.fn}</span><div className="xs mut">missed failures</div></div><div><span className="v">{m.tp}</span><div className="xs mut">caught</div></div>
          </div>
          <div className="grid g4c" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div><span className="lbl">Agreement</span><div className="num-l">{agree === null ? "—" : pct(agree)}</div></div>
            <div><span className="lbl">Recall</span><div className="num-l" style={{ color: recall !== null && recall < 0.8 ? "var(--bad)" : undefined }}>{recall === null ? "—" : pct(recall)}</div>{recall !== null && <div className="xs mut">CI {pct(rlo)}–{pct(rhi)}</div>}</div>
            <div><span className="lbl">Precision</span><div className="num-l">{precision === null ? "—" : pct(precision)}</div></div>
          </div>
          {agree !== null && recall !== null && agree - recall > 0.12 && (
            <div className="notice bad small"><b>Trap:</b> {pct(agree)} agreement hides that the judge misses {m.fn} of {m.tp + m.fn} real failures. Name the missed failure types in the prompt and re-run before you trust it as a gate.</div>
          )}
        </div>
        {disagreements.length > 0 && (
          <div className="card">
            <div className="row between" style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-2)" }}><b>Disagreements</b><span className="xs mut">missed failures first</span></div>
            {disagreements.slice(0, 12).map((o) => (
              <div key={o.id} style={{ padding: "10px 16px", borderBottom: "1px solid var(--line-3)" }}>
                <div className="row between"><span className="mono xs">#{(inputs.get(o.input_id)?.position ?? 0) + 1} · You: {o.verdict} · Judge: {o.judge_verdict}</span>{o.failure_type && <span className="chip bad">{o.failure_type}</span>}</div>
                <div className="xs mut" style={{ marginTop: 4 }}>{o.judge_reason}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 6. Iterate ----------
function Iterate({ runs, versions, inputs, outputs, act, refresh, goBuild, goEval, say }: { runs: Run[]; versions: Version[]; inputs: Input[]; outputs: Output[]; act: Act; refresh: () => void; goBuild: () => void; goEval: () => void; say: (m: string) => void }) {
  const done = runs.filter((r) => r.status === "done");
  const [a, setA] = useState(done[done.length - 2]?.id ?? done[0]?.id ?? "");
  const [b, setB] = useState(done[done.length - 1]?.id ?? "");
  if (done.length < 2) {
    return (
      <div className="card pad col g16">
        <h3>Change the prompt, re-run, compare</h3>
        <p className="mut">You need two finished runs to compare. Save a new version in Build that addresses your top failure type, run it on the same inputs, label it, and come back.</p>
        <div className="row"><button className="btn acc" onClick={goBuild}>Write v{(versions[versions.length - 1]?.version ?? 0) + 1}</button></div>
      </div>
    );
  }
  const vOf = (rid: string) => versions.find((v) => v.id === runs.find((r) => r.id === rid)?.version_id);
  const oa = new Map(outputs.filter((o) => o.run_id === a).map((o) => [o.input_id, o]));
  const ob = new Map(outputs.filter((o) => o.run_id === b).map((o) => [o.input_id, o]));
  const stats = (m: Map<string, Output>) => {
    const l = [...m.values()].filter((o) => o.verdict);
    const f = l.filter((o) => o.verdict === "fail").length;
    const lat = [...m.values()].map((o) => o.latency_ms).sort((x, y) => x - y);
    return { n: l.length, f, rate: l.length ? f / l.length : 0, p95: lat[Math.floor(lat.length * 0.95)] ?? 0, credits: [...m.values()].reduce((s, o) => s + o.credits, 0) };
  };
  const sa = stats(oa), sb = stats(ob);
  const rows = inputs.map((i) => ({ i, x: oa.get(i.id), y: ob.get(i.id) })).filter((r) => r.x && r.y);
  const fixed = rows.filter((r) => r.x!.verdict === "fail" && r.y!.verdict === "pass");
  const regressed = rows.filter((r) => r.x!.verdict === "pass" && r.y!.verdict === "fail");
  const unlabeled = rows.filter((r) => !r.y!.verdict);
  const dimNames = [...new Set(inputs.flatMap((i) => Object.keys(i.dims)))];
  const slice = (m: Map<string, Output>, k: string, v: string) => {
    const l = inputs.filter((i) => i.dims[k] === v).map((i) => m.get(i.id)).filter((o): o is Output => !!o?.verdict);
    return l.length ? l.filter((o) => o.verdict === "fail").length / l.length : null;
  };
  const copy = async () => { const r = await act("copyLabels", { runId: b }); say(`Copied ${r.copied} labels for identical outputs.`); refresh(); };
  return (
    <div className="col g16">
      <div className="row wrap">
        <label className="f">Compare<select className="in" value={a} onChange={(e) => setA(e.target.value)}>{done.map((r) => <option key={r.id} value={r.id}>v{vOf(r.id)?.version} · {new Date(r.created_at).toLocaleString()}</option>)}</select></label>
        <label className="f">with<select className="in" value={b} onChange={(e) => setB(e.target.value)}>{done.map((r) => <option key={r.id} value={r.id}>v{vOf(r.id)?.version} · {new Date(r.created_at).toLocaleString()}</option>)}</select></label>
        <span className="spacer" />
        <button className="btn alt" onClick={goBuild}><Icon name="plus" size={14} />New version</button>
      </div>
      {unlabeled.length > 0 && (
        <div className="notice warn row wrap" style={{ gap: 12 }}>
          <span>{unlabeled.length} outputs of v{vOf(b)?.version} are unlabeled, so the comparison is partial.</span>
          <button className="btn alt sm" onClick={copy}>Copy labels where the output is identical</button>
          <button className="btn sm" onClick={goEval}>Label the rest</button>
        </div>
      )}
      <div className="grid g4c">
        {[{ s: sa, r: a }, { s: sb, r: b }].map(({ s, r }, k) => (
          <div key={k} className="card pad col g8" style={k ? { borderColor: "var(--ink)" } : undefined}>
            <span className="lbl">v{vOf(r)?.version}{vOf(r)?.note ? ` · ${vOf(r)?.note}` : ""}</span>
            <div className="num-xl">{s.n ? pct(1 - s.rate) : "—"}</div>
            <span className="small mut">pass rate · {s.f} failures in {s.n} labeled</span>
            <span className="xs mono mut">p95 {s.p95} ms · {s.credits} tokens</span>
          </div>
        ))}
        <div className="card pad col g8"><span className="lbl">Fixed</span><div className="num-xl" style={{ color: "var(--ok)" }}>{fixed.length}</div><span className="small mut">failed before, pass now</span></div>
        <div className="card pad col g8" style={regressed.length ? { borderColor: "var(--bad)" } : undefined}><span className="lbl">Regressed</span><div className="num-xl" style={{ color: "var(--bad)" }}>{regressed.length}</div><span className="small mut">passed before, fail now</span></div>
      </div>
      {regressed.length > 0 && <div className="notice bad small"><b>Look here first.</b> Totals can hide equal numbers of fixes and new breaks. Check which slice the regressions sit in before you call v{vOf(b)?.version} better. <Link href="/learn/regressions">Why this matters</Link></div>}
      {dimNames.length > 0 && (
        <div className="card">
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-2)" }}><b>Failure rate by slice</b></div>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Slice</th><th className="num">v{vOf(a)?.version}</th><th className="num">v{vOf(b)?.version}</th><th className="num">Change</th></tr></thead>
            <tbody>
              {dimNames.flatMap((k) => [...new Set(inputs.map((i) => i.dims[k]).filter(Boolean))].map((v) => {
                const x = slice(oa, k, v), y = slice(ob, k, v);
                const d = x !== null && y !== null ? y - x : null;
                return (
                  <tr key={k + v}><td className="small"><span className="mut">{k}:</span> {v}</td><td className="num">{x === null ? "—" : pct(x)}</td><td className="num">{y === null ? "—" : pct(y)}</td>
                    <td className="num" style={{ color: d === null ? undefined : d > 0.001 ? "var(--bad)" : d < -0.001 ? "var(--ok)" : undefined }}>{d === null ? "—" : `${d > 0 ? "+" : ""}${(d * 100).toFixed(0)} pts`}</td></tr>
                );
              }))}
            </tbody>
          </table></div>
        </div>
      )}
      <div className="card">
        <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--line-2)" }}><b>Per-input diff</b> <span className="xs mut">· changed verdicts first</span></div>
        {[...regressed, ...fixed, ...rows.filter((r) => r.x!.output !== r.y!.output && !fixed.includes(r) && !regressed.includes(r))].slice(0, 40).map(({ i, x, y }) => (
          <div key={i.id} className="grid" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: 0, borderBottom: "1px solid var(--line-3)" }}>
            <div style={{ gridColumn: "1 / -1", padding: "10px 16px 4px" }} className="row between wrap">
              <span className="small"><span className="mono xs mut">#{i.position + 1}</span> {i.text.slice(0, 120)}</span>
              <span className={`chip ${x!.verdict === "fail" && y!.verdict === "pass" ? "good" : x!.verdict === "pass" && y!.verdict === "fail" ? "bad" : ""}`}>{x!.verdict ?? "?"} → {y!.verdict ?? "?"}</span>
            </div>
            <pre className="mono xs" style={{ margin: "0 8px 10px 16px", whiteSpace: "pre-wrap", maxHeight: 120, overflow: "auto", background: "var(--paper-2)", padding: 8, borderRadius: 4 }}>{x!.output.slice(0, 600)}</pre>
            <pre className="mono xs" style={{ margin: "0 16px 10px 8px", whiteSpace: "pre-wrap", maxHeight: 120, overflow: "auto", background: "var(--paper-2)", padding: 8, borderRadius: 4 }}>{y!.output.slice(0, 600)}</pre>
          </div>
        ))}
        {rows.length > 0 && fixed.length + regressed.length === 0 && rows.every((r) => r.x!.output === r.y!.output) && <div className="empty" style={{ margin: 16 }}>No differences between these runs.</div>}
      </div>
    </div>
  );
}

// ---------- header actions ----------
function ShareButton({ proto, act, owner, onDone, say }: { proto: Proto; act: Act; owner: boolean; onDone: () => void; say: (m: string) => void }) {
  const [slug, setSlug] = useState(proto.share_slug);
  if (!owner) return slug ? <a className="btn alt sm" href={`/p/${slug}`}>Demo link</a> : null;
  const toggle = async () => {
    const r = await act("share", { on: !slug });
    setSlug(r.slug);
    if (r.slug) { await navigator.clipboard?.writeText(`${location.origin}/p/${r.slug}`).catch(() => {}); say("Read-only demo link copied."); } else say("Demo link turned off.");
    onDone();
  };
  return (
    <div className="row" style={{ gap: 6 }}>
      <button className="btn alt sm" onClick={toggle}><Icon name="share" size={15} />{slug ? "Stop sharing" : "Share demo link"}</button>
      {slug && <a className="btn ghost sm" href={`/p/${slug}`} target="_blank" rel="noreferrer">/p/{slug}</a>}
    </div>
  );
}
function CapstoneButton({ proto, act, onDone, say }: { proto: Proto; act: Act; onDone: () => void; say: (m: string) => void }) {
  if (proto.capstone_status && proto.capstone_status !== "revise") return null;
  const submit = async () => {
    if (!confirm("Submit this prototype and its eval report as your capstone? A mentor reviews it against the published rubric.")) return;
    await act("capstone");
    say("Capstone submitted. A mentor will review it.");
    onDone();
  };
  return <button className="btn sm" onClick={submit}><Icon name="grad" size={15} />Submit capstone</button>;
}
