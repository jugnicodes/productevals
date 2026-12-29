"use client";
/**
 * Act 3 of case 13-0201 (Ask Ecomz): "Automate". Turn metrics into an LLM judge, and test the judge like a product.
 * intro → who checks it? → five parts of a judge prompt → three data sets → predict three judges → can you trust it? →
 * correct the number → Assignment 2: write the judge (run on practice and check; final once) → result.
 * Needs a free account. Questions are graded on the server; judge runs are scored there against expert verdicts.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ANATOMY, BLIND, CORRECT, JUDGES, NOISE, PASS_BAR, PREDICT, ROUTE, SEAL, SETS, TEMPLATE } from "@/content/play/larkbay/act3";
import { CONCEPTS, DATA, pct, type View } from "@/content/play/larkbay/shared";
import { Deck, type A, type DeckSpec, type Res } from "./deck";
import { Confetti, FloatPts, FxButton } from "./fx";
import { Arrow, ConceptCard, Cta, Head, I, Label, Lock } from "./kit";
import { Fields, InlineQ, BreakNudge, ThinkCard } from "./larkbay-kit";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import "./play.css";

type Matrix = { tp: number; fn: number; tn: number; fp: number };
type Run = Matrix & {
  set: "practice" | "check" | "final"; n: number; catch: number; pass: number; score: number;
  byKind: { name: string; n: number; caught: number }[]; misses: { id: string; query: string; expert: string; judge: string; mistake: string | null }[];
  by: "claude" | "sim"; note: string; at: string; already?: boolean; prompt?: string; examples?: string[];
};
type State = { max?: number; step: number; idx: Record<string, number>; ans: Record<string, A>; opened: string[]; prompt: string; ex: string[]; runs: Run[]; kindJ: string };
type Practice = { id: string; query: string; out: View; expert: string; mistake: string | null; reason: string };
const PRACTICE = (DATA as unknown as { practice: Practice[] }).practice;
const JM = DATA.judges as unknown as Record<string, Record<string, Matrix>>;
const BYKIND = DATA.byKind as unknown as Record<string, Record<string, number>>;

const STEPS: StepDef[] = [
  { id: "intro", label: "Act 3 brief", part: "Start" },
  { id: "route", label: "Who checks what?", part: "Build", mode: "quiz" },
  { id: "anatomy", label: "Five parts of a judge", part: "Build" },
  { id: "sets", label: "Three data sets", part: "Build" },
  { id: "predict", label: "Predict three judges", part: "Trust", mode: "quiz" },
  { id: "trust", label: "How the judges did", part: "Trust" },
  { id: "correct", label: "Correct the number", part: "Trust" },
  { id: "assign", label: "Assignment 2", part: "Assignment", mode: "task" },
  { id: "end", label: "Result and break", part: "Wrap up", mode: "score" },
];
const SCREENS = ["intro", "route", "anatomy", "sets", "predict", "trust", "correct", "assign", "end"] as const;
type Screen = (typeof SCREENS)[number];
const DECKS: Partial<Record<Screen, DeckSpec>> = {
  route: { items: ROUTE, part: "Automate", title: "Who checks it?", lead: "Code first, an LLM judge for meaning, a person where neither can be trusted yet." },
  predict: { items: PREDICT, part: "Can you trust the judge?", title: "Three judge prompts", lead: "The team wrote three judges. Read each one and predict how it behaves." },
};
const blank = (): State => ({ step: 0, idx: {}, ans: {}, opened: [], prompt: TEMPLATE, ex: [], runs: [], kindJ: "judge_v3" });
const tpr = (m: Matrix) => m.tp / Math.max(1, m.tp + m.fn);
const tnr = (m: Matrix) => m.tn / Math.max(1, m.tn + m.fp);

async function grade<T>(url: string, body: object): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that.");
  return r.json();
}

export default function LarkbayAct3({ name }: { name: string }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [final, setFinal] = useState<Run | null>(null);
  const [busy, setBusy] = useState<string>("");
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/play/larkbay/judge").then((r) => r.json()).then((d) => d?.final && setFinal(d.final)).catch(() => {});
    fetch("/api/play/progress?story=larkbay&act=3").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.state && d.state.step > 0) setSaved({ ...blank(), ...d.state });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: "larkbay", act: 3, state: s }) }).catch(() => {}); }, 700);
    return () => clearTimeout(t);
  }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); up({ step: n, max: reach(n, s.max ?? s.step) }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const next = () => go(Math.min(SCREENS.length - 1, s.step + 1));
  const screen = SCREENS[s.step];

  const deck = DECKS[screen];
  const di = deck ? s.idx[screen] ?? 0 : 0;
  const item = deck?.items[di];
  const a: A = (item && s.ans[item.id]) || { pick: null, res: null };
  const setA = (p: Partial<A>) => item && up({ ans: { ...s.ans, [item.id]: { ...a, ...p } } });
  async function lockOne(id: string, pick: number | null) {
    if (pick === null) return;
    setBusy(id); setErr("");
    try { const res = await grade<Res>("/api/play/larkbay/act3", { id, pick }); setS((x) => ({ ...x, ans: { ...x.ans, [id]: { pick, res } } })); setSaved(null); setFx({ k: Date.now(), pts: res.points, ok: res.right }); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const nextItem = () => {
    if (!deck) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (di < deck.items.length - 1) { up({ idx: { ...s.idx, [screen]: di + 1 } }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }
    else next();
  };

  async function run(set: Run["set"]) {
    setBusy(set); setErr(""); setConfirm(false);
    try {
      const r = await grade<Run>("/api/play/larkbay/judge", { prompt: s.prompt, examples: s.ex, set });
      if (set === "final") { setFinal(r); setFx({ k: Date.now(), pts: Math.round(r.score / 10), ok: r.score >= PASS_BAR }); }
      else up({ runs: [...s.runs, r].slice(-12) });
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  }

  const mcqPts = Object.values(s.ans).reduce((t, x) => t + (x.res?.points ?? 0), 0);
  const pts = mcqPts + (final ? Math.round(final.score / 10) : 0);
  const inline = (id: string) => s.ans[id];
  const pick = (id: string, k: number) => up({ ans: { ...s.ans, [id]: { pick: k, res: null } } });

  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={44} />}</div>
    {screen === "intro" && <Cta onClick={next}>Start: who checks what?</Cta>}
    {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (step {saved.step + 1} of {SCREENS.length})</button>}
    {deck && item && (!a.res
      ? <Cta onClick={() => lockOne(item.id, a.pick)} disabled={a.pick === null || !!busy} className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Check answer"}</Cta>
      : <Cta onClick={nextItem}>{di < deck.items.length - 1 ? "Next" : screen === "route" ? "Five parts of a judge prompt" : "See how they did"}</Cta>)}
    {screen === "anatomy" && <Cta onClick={next}>{s.opened.length < ANATOMY.length ? `Next (${s.opened.length}/${ANATOMY.length} parts opened)` : "Next: three data sets"}</Cta>}
    {screen === "sets" && <Cta onClick={next} disabled={!inline("x1")?.res}>{inline("x1")?.res ? "Predict three judges" : "Answer first"}</Cta>}
    {screen === "trust" && <Cta onClick={next} disabled={!inline("b1")?.res}>{inline("b1")?.res ? "Correct the judge's number" : "Answer first"}</Cta>}
    {screen === "correct" && <Cta onClick={next} disabled={!inline("c1")?.res || !inline("n1")?.res}>{inline("c1")?.res && inline("n1")?.res ? "Assignment 2: write the judge" : "Answer both first"}</Cta>}
    {screen === "assign" && <Cta onClick={next} disabled={!final}>{final ? "See your result" : "Score on the final set to finish"}</Cta>}
    {screen === "end" && <>
      <Link href="/play/ask-larkbay/act-4" className="pl-btn"><span className="pl-btn-in">Next: Act 4, Decide <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS({ ...blank(), prompt: s.prompt, ex: s.ex })}>Replay act 3</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link" onClick={() => {
      if (deck && di > 0) { up({ idx: { ...s.idx, [screen]: di - 1 } }); return; }
      go(s.step - 1);
    }}>Back</button>}
  </>;

  return (
    <Shell act={3} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={25} topRef={top}
      mini={<><span>Round one · automate the checks</span><span>Eval Sense {pts}</span></>} cta={cta}>
      <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "intro" && <Intro name={name} />}
        {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} />}
        {screen === "anatomy" && <Anatomy opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
        {screen === "sets" && <Sets a={inline("x1")} pick={(k) => pick("x1", k)} lock={() => lockOne("x1", inline("x1")?.pick ?? null)} busy={busy === "x1"} />}
        {screen === "trust" && <Trust s={s} up={up} a={inline("b1")} pick={(k) => pick("b1", k)} lock={() => lockOne("b1", inline("b1")?.pick ?? null)} busy={busy === "b1"} />}
        {screen === "correct" && <Correct s={s} pick={pick} lockOne={lockOne} busy={busy} />}
        {screen === "assign" && <Assign s={s} up={up} final={final} busy={busy} confirm={confirm} setConfirm={setConfirm} run={run} />}
        {screen === "end" && <End s={s} final={final} pts={pts} />}
        {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
      </div>
    </Shell>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function MatrixCard({ m, name, tag, verdict, best }: { m: Matrix; name: string; tag: string; verdict?: string; best?: boolean }) {
  return (
    <div className={`pl-matrix ${best ? "best" : ""}`}>
      <div className="h"><b>{name}</b><span className="pl-tag grey">{tag}</span></div>
      <div className="g">
        <span className="c tp">{m.tp}<small>mistakes caught</small></span>
        <span className="c fn">{m.fn}<small>mistakes missed</small></span>
        <span className="c fp">{m.fp}<small>good ones flagged</small></span>
        <span className="c tn">{m.tn}<small>good ones passed</small></span>
      </div>
      <div className="r"><span>Catches <b>{pct(tpr(m))}</b></span><span>Passes <b>{pct(tnr(m))}</b></span><span>Score <b>{Math.round(50 * (tpr(m) + tnr(m)))}</b></span></div>
      {verdict && <em>{verdict}</em>}
    </div>
  );
}

/* ───────────────────────── screens ───────────────────────── */

function Intro({ name }: { name: string }) {
  return <>
    <Head k="Act 3 · Automate" t="Check every release, not once a quarter" l={`${name ? `${name.split(" ")[0]}, your` : "Your"} nine metrics took experts three weeks to apply to 500 searches. Releases ship every week. Now automate the checks, and find out whether to trust them.`} />
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THIS ACT, IN THREE PARTS</Label>
      {[["A", "Automate", "Route each check to code, a judge or a person. Learn the five parts of a judge prompt."], ["B", "Can you trust the judge?", "Predict three judges, read their results by kind of mistake, correct their number."], ["C", "Assignment 2", "Write your own judge. Run it on practice and check as often as you like; final once."]].map(([k, t, d]) => (
        <div key={k} className="pl-step"><b>{k}</b><div><strong>{t}</strong><span>{d}</span></div></div>
      ))}
    </div>
    <div className="pl-card soft pl-note" style={I(4)}>
      <Label>HEAD OF ENGINEERING ASKS</Label>
      &ldquo;Can I get a number on every release without waiting three weeks for experts?&rdquo; Yes, if the judge agrees with the experts. That&apos;s what you&apos;ll test.
    </div>
  </>;
}

function Anatomy({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  return <>
    <Head k="Automate" t="Five parts of a judge prompt" l="The team's judge for “Constraint Preservation”. Tap each part to see why it's there." />
    <div className="pl-anatomy" style={I(3)}>
      {ANATOMY.map((p) => {
        const on = opened.includes(p.k);
        return <button key={p.k} className={`pl-part ${on ? "on" : ""}`} onClick={() => open(p.k)} aria-expanded={on}><small>{p.label}</small><span className={p.k === "format" ? "pl-mono" : ""}>{p.text}</span>{on && <em>{p.why}</em>}</button>;
      })}
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>Your metric already wrote most of this. <b>Fails when</b> becomes <b>Fail if</b>; <b>doesn&apos;t count</b> becomes <b>Do not fail for</b>.</div>
  </>;
}

function Sets({ a, pick, lock, busy }: { a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const total = SETS.reduce((t, x) => t + x.n, 0);
  return <>
    <Head k="Automate" t={`${total} expert verdicts, three piles`} l="The experts' verdicts are the answer key. Split them before you write a single prompt." />
    <div className="lb-split" style={I(3)} aria-hidden="true">
      {SETS.map((x, k) => <i key={x.k} className={x.k} style={{ flexGrow: x.n, animationDelay: `${0.25 * k}s` }}><b>{x.n}</b></i>)}
    </div>
    <div style={{ ...I(4), display: "grid", gap: 8 }}>
      {SETS.map((x) => (
        <div key={x.k} className={`pl-card soft lb-set ${x.k}`}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}><b>{x.label} · {x.n}</b><span className="pl-tag grey" style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>{x.k === "final" && <Lock />}{x.tag}</span></div>
          <span className="pl-note">{x.use}</span>
        </div>
      ))}
    </div>
    <div style={I(5)}><InlineQ item={SEAL} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

function Trust({ s, up, a, pick, lock, busy }: { s: State; up: (p: Partial<State>) => void; a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const v = ["judge_v1", "judge_v2", "judge_v3"];
  const verdict = ["Too lenient: lets most mistakes through.", "Too strict: flags a third of the good answers.", "Usable: catches most mistakes, rarely flags good ones."];
  const kinds = Object.entries(BYKIND).filter(([, x]) => x.n > 0).sort((p, q) => p[1][s.kindJ] - q[1][s.kindJ]);
  return <>
    <Head k="Can you trust the judge?" t="The three judges, on the final set" l={`${DATA.sets.final} searches the experts judged: 81 mistakes, 171 good answers. Each judge's verdicts against theirs.`} />
    {v.map((k, i) => <div key={k} style={I(3 + i)}><MatrixCard m={JM[k].final} name={JUDGES[i].name} tag={["“is it good?”", "every word", "fail if + exceptions"][i]} verdict={verdict[i]} best={i === 2} /></div>)}
    <div className="pl-card soft pl-note" style={I(6)}><b>You need both numbers.</b> A judge that passes everything scores 100% on passes and catches nothing. The score is their average, so passing everything scores 50.</div>
    <div className="pl-card" style={{ ...I(7), display: "grid", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Label style={{ marginBottom: 0 }}>MISTAKES CAUGHT, BY KIND</Label>
        <div className="lb-tabs">{v.map((k, i) => <button key={k} aria-pressed={s.kindJ === k} onClick={() => up({ kindJ: k })}>V{i + 1}</button>)}</div>
      </div>
      {kinds.map(([kind, x], k) => {
        const r = x[s.kindJ], flag = kind === '"No" turned into "yes"';
        return (
          <div key={kind + s.kindJ} className="pl-bar" style={{ gridTemplateColumns: "150px 1fr 40px" }}>
            <span style={{ fontFamily: "Inter, system-ui, sans-serif", fontWeight: flag ? 700 : 400 }}>{kind}</span>
            <span className="t"><i style={{ width: `${r * 100}%`, background: r < 0.85 ? "var(--red)" : "var(--green)", ...I(k) }} /></span><b>{pct(r)}</b>
          </div>
        );
      })}
      <small className="pl-note" style={{ color: "var(--muted)" }}>All 488 judged searches. Judge results are simulated for teaching.</small>
    </div>
    <div style={I(8)}><InlineQ item={BLIND} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

function Correct({ s, pick, lockOne, busy }: { s: State; pick: (id: string, k: number) => void; lockOne: (id: string, p: number | null) => void; busy: string }) {
  const c = s.ans.c1;
  return <>
    <Head k="Can you trust the judge?" t="The judge's number is off by its own mistakes" l="Version 3 passes 69.4% of outputs. That isn't the pass rate. It's the pass rate plus the judge's errors." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 10 }}>
      {[["Judge says", 0.694, "var(--blue)"], ["Corrected", c?.res ? 0.674 : null, "var(--green)"], ["Experts say", c?.res ? 0.679 : null, "var(--navy)"]].map(([l, v, col]) => (
        <div key={l as string} className="pl-bar" style={{ gridTemplateColumns: "100px 1fr 52px" }}>
          <span style={{ fontFamily: "Inter, system-ui, sans-serif" }}>{l as string}</span>
          <span className="t"><i style={{ width: v ? `${(v as number) * 100}%` : "0%", background: col as string, transition: "width .9s cubic-bezier(.3,.9,.3,1)", animation: "none" }} /></span>
          <b>{v ? pct(v as number, 2) : "?"}</b>
        </div>
      ))}
    </div>
    <div style={I(4)}><InlineQ item={CORRECT} a={c} pick={(k) => pick("c1", k)} lock={() => lockOne("c1", c?.pick ?? null)} busy={busy === "c1"} /></div>
    {c?.res && <div style={{ animation: "plRise .4s both" }}><InlineQ item={NOISE} a={s.ans.n1} pick={(k) => pick("n1", k)} lock={() => lockOne("n1", s.ans.n1?.pick ?? null)} busy={busy === "n1"} /></div>}
  </>;
}

function Assign({ s, up, final, busy, confirm, setConfirm, run }: { s: State; up: (p: Partial<State>) => void; final: Run | null; busy: string; confirm: boolean; setConfirm: (v: boolean) => void; run: (set: Run["set"]) => void }) {
  const last = (set: string) => [...s.runs].reverse().find((r) => r.set === set);
  const lp = last("practice"), lc = last("check");
  const ex = final?.examples ?? s.ex;
  const toggle = (id: string) => up({ ex: s.ex.includes(id) ? s.ex.filter((x) => x !== id) : s.ex.length < 4 ? [...s.ex, id] : s.ex });
  const ready = s.prompt.trim().length >= 40 && s.prompt.trim() !== TEMPLATE.trim();
  return <>
    <div className="pl-roundbar" style={I(0)}><span>Assignment 2 · LLM judge</span><span>{final ? `Final ${final.score}/100` : `Bar: ${PASS_BAR}`}</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Write the judge</h1>
    <p className="pl-lead" style={I(1)}>One judge for the question &ldquo;was this search understood?&rdquo;. Score = the average of mistakes caught and good answers passed. A usable judge reaches {PASS_BAR}. Tune on practice and check as often as you like; the first final score is the one that counts.</p>
    <div className="pl-card soft" style={{ ...I(2), display: "grid", gap: 6 }}>
      <label htmlFor="jp"><Label style={{ marginBottom: 0 }}>YOUR JUDGE PROMPT</Label></label>
      <textarea id="jp" className="pl-text pl-mono" rows={14} value={final?.prompt ?? s.prompt} onChange={(e) => up({ prompt: e.target.value })} disabled={!!final} />
      {final && <small className="pl-note" style={{ color: "var(--muted)" }}>Locked: this is the prompt that was scored on the final set.</small>}
      {!final && <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <button className="pl-link" onClick={() => up({ prompt: JUDGES[2].text })}>Start from the team&apos;s version 3</button>
        <button className="pl-link" onClick={() => up({ prompt: TEMPLATE })}>Reset to the blank template</button>
      </div>}
    </div>
    <details className="pl-card soft" style={I(3)} open={!final && !s.ex.length}>
      <summary style={{ cursor: "pointer", fontWeight: 700, fontSize: 14 }}>Practice set: {final ? "examples used" : "pick up to 4 examples"} ({ex.length}/4)</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
        {PRACTICE.map((p) => {
          const on = ex.includes(p.id);
          return (
            <div key={p.id} className={`lb-ex ${on ? "on" : ""}`}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "start" }}>
                <b style={{ fontSize: 13.5 }}>{p.query}</b>
                <span className={`pl-tag ${p.expert === "fail" ? "red" : "green"}`}>{p.expert}</span>
              </div>
              <small>{p.mistake ? `${p.mistake}. ` : ""}{p.reason}</small>
              <details><summary style={{ cursor: "pointer", fontSize: 12, color: "var(--blue)" }}>See the output</summary><Fields v={p.out} mode="model" /></details>
              <button className="pl-opt" style={{ justifySelf: "start", padding: "6px 12px" }} aria-pressed={on} disabled={!!final || (!on && s.ex.length >= 4)} onClick={() => toggle(p.id)}>{on ? "✓ Used as an example" : "Use as an example"}</button>
            </div>
          );
        })}
      </div>
    </details>
    {!final && <div className="pl-card" style={{ ...I(4), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RUN IT</Label>
      <div className="pl-opts col">
        <button className="pl-opt" disabled={!ready || !!busy} onClick={() => run("practice")}>{busy === "practice" ? "Running on practice…" : `Run on practice (${SETS[0].n}): see every miss`}</button>
        <button className="pl-opt" disabled={!ready || !!busy} onClick={() => run("check")}>{busy === "check" ? "Running on check…" : `Run on check (${SETS[1].n}): score only`}</button>
        {!confirm ? <button className="pl-opt" disabled={!ready || !!busy || !lc} onClick={() => setConfirm(true)}><Lock /> {lc ? `Score on final (${SETS[2].n}): once` : "Score on check first to unlock final"}</button>
          : <div className="pl-verdict no" style={{ display: "grid", gap: 8 }}>
            <p style={{ margin: 0 }}>Your prompt and examples lock, and this score is the one that counts. Sure?</p>
            <div style={{ display: "flex", gap: 8 }}><button className="pl-opt" onClick={() => run("final")} disabled={!!busy}>{busy === "final" ? "Scoring…" : "Yes, score on final"}</button><button className="pl-link" onClick={() => setConfirm(false)}>Not yet</button></div>
          </div>}
      </div>
      {!ready && <small className="pl-note" style={{ color: "var(--muted)" }}>Fill in the template first.</small>}
    </div>}
    {final && <RunCard r={final} />}
    {!final && lc && <RunCard r={lc} />}
    {!final && lp && <RunCard r={lp} />}
    {s.runs.length > 1 && <div className="pl-card soft pl-note" style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
      <b>Runs:</b>{s.runs.map((r, k) => <span key={k} className="pl-tag grey">{r.set[0].toUpperCase()} {r.score}</span>)}
    </div>}
  </>;
}

function RunCard({ r }: { r: Run }) {
  const ok = r.score >= PASS_BAR;
  return (
    <div className="pl-card" style={{ display: "grid", gap: 10, animation: "plRise .4s both", borderColor: r.set === "final" ? (ok ? "var(--green)" : "var(--red)") : undefined }}>
      <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
        <svg className="pl-ring" viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
          <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={ok ? "var(--green)" : "var(--blue)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(r.score / 100) * 214} 214`} transform="rotate(-90 40 40)" />
          <text x="40" y="46" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--navy)">{r.score}</text>
        </svg>
        <div className="pl-note" style={{ display: "grid", gap: 2 }}>
          <b>{SETS.find((x) => x.k === r.set)?.label} set · {r.n} searches{r.already ? " · already scored" : ""}</b>
          <span>Mistakes caught <b>{pct(r.catch)}</b> ({r.tp} of {r.tp + r.fn})</span>
          <span>Good answers passed <b>{pct(r.pass)}</b> ({r.tn} of {r.tn + r.fp})</span>
        </div>
      </div>
      <div style={{ display: "grid", gap: 5 }}>
        {r.byKind.map((k) => (
          <div key={k.name} className="pl-bar" style={{ gridTemplateColumns: "140px 1fr 44px" }}>
            <span style={{ fontFamily: "Inter, system-ui, sans-serif", fontSize: 12 }}>{k.name}</span>
            <span className="t"><i style={{ width: `${(k.caught / k.n) * 100}%`, background: k.caught / k.n < 0.85 ? "var(--red)" : "var(--green)" }} /></span><b style={{ fontSize: 12 }}>{k.caught}/{k.n}</b>
          </div>
        ))}
      </div>
      {r.misses.length > 0 && <details className="pl-note"><summary style={{ cursor: "pointer", fontWeight: 700 }}>Where it disagreed with the experts ({r.misses.length})</summary>
        <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>{r.misses.map((m) => <li key={m.id}>&ldquo;{m.query}&rdquo;: experts <b>{m.expert}</b>{m.mistake ? ` (${m.mistake})` : ""}, your judge <b>{m.judge}</b></li>)}</ul>
      </details>}
      <small className="pl-note" style={{ color: "var(--muted)" }}>{r.note}</small>
    </div>
  );
}

function End({ s, final, pts }: { s: State; final: Run | null; pts: number }) {
  const right = (ids: string[]) => ids.filter((id) => s.ans[id]?.res?.right).length;
  const route = right(ROUTE.map((r) => r.id)), predict = right(PREDICT.map((p) => p.id));
  const score = final?.score ?? 0;
  const builder = route >= 3 && predict >= 2 && score >= PASS_BAR;
  const cards = CONCEPTS.filter((c) => c.act === 3);
  const weak = final?.byKind[0];
  return <>
    <Head k="Act 3 complete" t={builder ? "Your judge can stand in for experts" : "You're close to Judge Builder"} l="A judge with both numbers, a sealed final score, and a known blind spot." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RANK</Label>
      <div style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 600 }}>{builder ? "Judge Builder" : "Judge Builder in training"}</div>
      <div className="pl-ranks">
        <span className={route >= 3 ? "ok" : ""}>Routing <b>{route}/4</b></span>
        <span className={predict >= 2 ? "ok" : ""}>Predictions <b>{predict}/3</b></span>
        <span className={score >= PASS_BAR ? "ok" : ""}>Final judge <b>{score}/100</b></span>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!builder && ` · the rank needs 3 routings, 2 predictions and ${PASS_BAR} on the final set`}</div>
    </div>
    {weak && <div className="pl-card soft pl-note" style={I(4)}><b>Your judge&apos;s blind spot:</b> {weak.name}, {weak.caught} of {weak.n} caught on the final set. Write it next to the number whenever you report it.</div>}
    <BreakNudge title="Act 3 done. Take a break." text="You've built and tested a judge. Rest before the launch decision: it needs a fresh head." i={4} />
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Send each check to code, a judge or a person.</li>
        <li>Write a judge prompt with a job, fail-ifs, exceptions, examples and a format.</li>
        <li>Score a judge on both numbers, by kind of mistake, on data you didn&apos;t tune on.</li>
      </ul>
    </div>
    <ThinkCard items={["Your judge's number is good, not perfect. Is it good enough to block a launch on?", "Which mistakes cost Ecomz the most money, and which ones hurt people?"]} i={5} />
    <p className="pl-note" style={{ ...I(5), margin: 0, color: "var(--muted)" }}><b>Up next:</b> Act 4: choose what to fix with 10 days, set gates, and make the launch call.</p>
    <div className="pl-card soft pl-note" style={I(6)}>
      <Label>HEAD OF ENGINEERING · A NUMBER EVERY RELEASE?</Label>
      Yes. The judge runs on all 500 searches in minutes. Report the corrected rate, the judge&apos;s blind spot, and send disagreements between two runs to a person. Act 4 uses it to make the launch call.
    </div>
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(8)}><b>This week at work:</b> take one LLM judge your team trusts and count, on 50 labelled examples, how many mistakes it catches and how many good answers it passes.</div>
  </>;
}
