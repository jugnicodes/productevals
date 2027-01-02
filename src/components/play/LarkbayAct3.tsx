"use client";
/**
 * Step 3 of case 13-0201 (Ask Ecomz): "Automate". Turn metrics into an LLM judge, and test the judge like a product.
 * intro → who checks it? → the golden set → split it three ways → five parts of a judge prompt → the judge loop →
 * predict three judges → can you trust it? → correct the number → Assignment 3: write the judge (practice and check; final once) → result.
 * Needs a free account. Questions are graded on the server; judge runs are scored there against expert verdicts.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ANATOMY, ANATOMY_EXTRA, JUDGE_REPLY, BLIND, CORRECT, FIX_JUDGE, FIX_STRICT, GOLDEN, JUDGES, MATH_EX, MATH_QUIZ, MATH_STEPS, MATH_TERMS, MATH_TILES, NOISE, PASS_BAR, PREDICT, ROUTE, SEAL, SETS, SETTLE, TEMPLATE, TRUST_Q, type Box4 } from "@/content/play/larkbay/act3";
import { CONCEPTS, DATA, pct, type View } from "@/content/play/larkbay/shared";
import { Deck, type A, type DeckSpec, type Res } from "./deck";
import { Confetti, FloatPts, FxButton } from "./fx";
import { CheapJudgeArt, EvalFlowArt, FinalTestArt, FixLoopArt, GoldenArt, JudgeFlowArt, ScoreArt, SplitArt, StepPath } from "./judge-art";
import { Arrow, ConceptCard, Cta, Head, I, Label, Lock, toBottom, toTop } from "./kit";
import { loadProgress, saveProgress } from "./progress";
import { PartsExplorer, PART_ICONS, type Part } from "./parts-explorer";
import { Fields, InlineQ, IqOptions, BreakNudge, ThinkCard } from "./larkbay-kit";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import "./play.css";

type Matrix = { tp: number; fn: number; tn: number; fp: number };
type Run = Matrix & {
  set: "practice" | "check" | "final"; n: number; catch: number; pass: number; score: number;
  byKind: { name: string; n: number; caught: number }[]; misses: { id: string; query: string; expert: string; judge: string; mistake: string | null }[];
  by: "claude" | "sim"; note: string; at: string; already?: boolean; prompt?: string; examples?: string[];
};
type State = { v?: number; max?: number; step: number; idx: Record<string, number>; ans: Record<string, A>; opened: string[]; prompt: string; ex: string[]; runs: Run[]; kindJ: string; ws?: number; mq?: number };
type Practice = { id: string; query: string; out: View; expert: string; mistake: string | null; reason: string };
const PRACTICE = (DATA as unknown as { practice: Practice[] }).practice;
const JM = DATA.judges as unknown as Record<string, Record<string, Matrix>>;
const BYKIND = DATA.byKind as unknown as Record<string, Record<string, number>>;

const STEPS: StepDef[] = [
  { id: "intro", label: "Step 3 brief", part: "Start" },
  { id: "learn", label: "LLM as a judge", part: "Start" },
  { id: "route", label: "Who checks what?", part: "Route", mode: "quiz" },
  { id: "golden", label: "The golden set", part: "Answer key" },
  { id: "sets", label: "Split it three ways", part: "Answer key" },
  { id: "anatomy", label: "Five parts of a judge", part: "Build the judge" },
  { id: "loop", label: "Make the judge better", part: "Build the judge" },
  { id: "fixq", label: "Fix the judge: 3 checks", part: "Build the judge", mode: "quiz" },
  { id: "predict", label: "Predict three judges", part: "Trust", mode: "quiz" },
  { id: "math", label: "Score a judge, step by step", part: "Trust" },
  { id: "mquiz", label: "Judge math quiz", part: "Trust", mode: "quiz" },
  { id: "trust", label: "How the judges did", part: "Trust" },
  { id: "correct", label: "Correct the number", part: "Trust" },
  { id: "assign", label: "Assignment 3", part: "Assignment", mode: "task" },
  { id: "end", label: "Result and break", part: "Wrap up", mode: "score" },
];
const SCREENS = ["intro", "learn", "route", "golden", "sets", "anatomy", "loop", "fixq", "predict", "math", "mquiz", "trust", "correct", "assign", "end"] as const;
type Screen = (typeof SCREENS)[number];
const DECKS: Partial<Record<Screen, DeckSpec>> = {
  route: { items: ROUTE, part: "Automate", title: "Who checks it?", lead: "Your five metrics hold 13 checks. Send each to code first, an LLM judge for meaning, and a person where neither can be trusted yet." },
  fixq: { items: [FIX_JUDGE, FIX_STRICT, NOISE], part: "Build the judge", title: "Fix the judge", lead: "Three cases from the loop. Decide what you change." },
  predict: { items: PREDICT, part: "Can you trust the judge?", title: "Three judge prompts", lead: "The team wrote three judges. Read each one and predict how it behaves." },
};
const blank = (): State => ({ v: 5, ws: 1, mq: 0, step: 0, idx: {}, ans: {}, opened: [], prompt: TEMPLATE, ex: [], runs: [], kindJ: "judge_v3" });
/** v2 added "golden" and "loop" and moved "anatomy" after "sets": map saved screen numbers from v1. */
const V1_TO_V2 = [0, 1, 4, 3, 6, 7, 8, 9, 10];
/** v3 added "learn" after "intro": every later screen moves up one. */
const to3 = (n: number) => (n >= 1 ? n + 1 : n);
/** v4 added "math" and "mquiz" after "predict" (screen 7): every later screen moves up two. */
const to4 = (n: number) => (n >= 8 ? n + 2 : n);
/** v5 added "fixq" after "loop" (screen 6). */
const to5 = (n: number) => (n >= 7 ? n + 1 : n);
const migrate = (st: State): State => {
  if (st.v === 5) return st;
  if (st.v === 4) return { ...st, v: 5, step: to5(st.step), max: st.max === undefined ? undefined : to5(st.max) };
  const v2 = (n: number) => (st.v === 2 ? n : V1_TO_V2[n] ?? n);
  const v3 = (n: number) => (st.v === 3 ? n : to3(v2(n)));
  return { ...st, v: 5, step: to5(to4(v3(st.step))), max: st.max === undefined ? undefined : to5(to4(v3(st.max))) };
};
const tpr = (m: Matrix) => m.tp / Math.max(1, m.tp + m.fn);
const tnr = (m: Matrix) => m.tn / Math.max(1, m.tn + m.fp);

async function grade<T>(url: string, body: object): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that.");
  return r.json();
}

export default function LarkbayAct3({ name, local = false }: { name: string; local?: boolean }) {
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
    loadProgress<State>("larkbay", 3, local).then((st) => {
      if (st && st.step > 0) setSaved(migrate({ ...blank(), ...st }));
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { saveProgress("larkbay", 3, s, local); }, 700);
    return () => clearTimeout(t);
  }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); up({ step: n, max: reach(n, s.max ?? s.step) }); toTop(); };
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
    try { const res = await grade<Res>("/api/play/larkbay/act3", { id, pick }); setS((x) => ({ ...x, ans: { ...x.ans, [id]: { pick, res } } })); setSaved(null); setFx({ k: Date.now(), pts: res.points, ok: res.right }); toBottom(); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const nextItem = () => {
    if (!deck) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (di < deck.items.length - 1) { up({ idx: { ...s.idx, [screen]: di + 1 } }); toTop(); }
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
    {screen === "intro" && <Cta onClick={next}>Start: LLM as a judge</Cta>}
    {screen === "learn" && <Cta onClick={next} disabled={!inline("j0")?.res}>{inline("j0")?.res ? "Who checks what?" : "Answer first"}</Cta>}
    {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
    {deck && item && (!a.res
      ? <Cta onClick={() => lockOne(item.id, a.pick)} disabled={a.pick === null || !!busy} className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Check answer"}</Cta>
      : <Cta onClick={nextItem}>{di < deck.items.length - 1 ? "Next" : screen === "route" ? "Where the answer key comes from" : screen === "fixq" ? "Predict three judges" : "Learn to score a judge"}</Cta>)}
    {screen === "golden" && <Cta onClick={next} disabled={!inline("g1")?.res}>{inline("g1")?.res ? "Split it three ways" : "Answer first"}</Cta>}
    {screen === "sets" && <Cta onClick={next} disabled={!inline("x1")?.res}>{inline("x1")?.res ? "Five parts of a judge prompt" : "Answer first"}</Cta>}
    {screen === "anatomy" && <Cta onClick={next}>{s.opened.length < ANATOMY.length ? `Next (${s.opened.length}/${ANATOMY.length} parts opened)` : "Next: make the judge better"}</Cta>}
    {screen === "loop" && <Cta onClick={next}>Fix the judge: 3 checks</Cta>}
    {screen === "math" && ((s.ws ?? 1) < MATH_STEPS.length
      ? <Cta onClick={() => up({ ws: (s.ws ?? 1) + 1 })}>Show step {(s.ws ?? 1) + 1} of {MATH_STEPS.length}</Cta>
      : <Cta onClick={next}>Start the quiz: 10 questions</Cta>)}
    {screen === "mquiz" && (() => {
      const ph = s.mq ?? 0, q = MATH_QUIZ[ph - 1], qa = q ? s.ans[q.id] : undefined;
      if (ph === 0) return <Cta onClick={() => { up({ mq: 1 }); toTop(); }}>Start question 1</Cta>;
      if (!q) return <Cta onClick={next}>See how the three judges did</Cta>;
      if (!qa?.res) return <Cta onClick={() => lockOne(q.id, qa?.pick ?? null)} disabled={qa?.pick == null || !!busy} className={qa?.pick != null ? "go" : ""}>{busy ? "Checking…" : qa?.pick == null ? "Pick an answer" : "Check answer"}</Cta>;
      return <Cta onClick={() => { setFx((x) => ({ ...x, k: 0 })); up({ mq: ph + 1 }); toTop(); }}>{ph < MATH_QUIZ.length ? "Next question" : "See your score"}</Cta>;
    })()}
    {screen === "trust" && <Cta onClick={next} disabled={!inline("b1")?.res}>{inline("b1")?.res ? "Correct the judge's number" : "Answer first"}</Cta>}
    {screen === "correct" && <Cta onClick={next} disabled={!inline("c1")?.res}>{inline("c1")?.res ? "Assignment 3: write the judge" : "Answer first"}</Cta>}
    {screen === "assign" && <Cta onClick={next} disabled={!final}>{final ? "See your result" : "Score on the final set to finish"}</Cta>}
    {screen === "end" && <>
      <Link href="/play/ask-larkbay/act-4" className="pl-btn"><span className="pl-btn-in">Next: Step 4, Decide <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS({ ...blank(), prompt: s.prompt, ex: s.ex })}>Replay step 3</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link pl-back" onClick={() => {
      if (deck && di > 0) { up({ idx: { ...s.idx, [screen]: di - 1 } }); return; }
      if (screen === "mquiz" && (s.mq ?? 0) > 0) { up({ mq: (s.mq ?? 0) - 1 }); return; }
      go(s.step - 1);
    }}>Back</button>}
  </>;

  return (
    <Shell act={3} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={25} topRef={top}
      cta={cta}>
      <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "intro" && <Intro name={name} />}
        {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} />}
        {screen === "learn" && <Learn a={inline("j0")} pick={(k) => pick("j0", k)} lock={() => lockOne("j0", inline("j0")?.pick ?? null)} busy={busy === "j0"} />}
        {screen === "golden" && <Golden a={inline("g1")} pick={(k) => pick("g1", k)} lock={() => lockOne("g1", inline("g1")?.pick ?? null)} busy={busy === "g1"} />}
        {screen === "loop" && <Loop s={s} pick={pick} lockOne={lockOne} busy={busy} />}
        {screen === "anatomy" && <Anatomy opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
        {screen === "sets" && <Sets a={inline("x1")} pick={(k) => pick("x1", k)} lock={() => lockOne("x1", inline("x1")?.pick ?? null)} busy={busy === "x1"} />}
        {screen === "math" && <MathEx n={s.ws ?? 1} />}
        {screen === "mquiz" && <MathQuiz s={s} pick={pick} />}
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
      <div className="r"><span>Catch rate <b>{pct(tpr(m))}</b></span><span>Pass rate <b>{pct(tnr(m))}</b></span><span>Score <b>{Math.round(50 * (tpr(m) + tnr(m)))}</b></span></div>
      {verdict && <em>{verdict}</em>}
    </div>
  );
}

/* ───────────────────────── screens ───────────────────────── */

function Intro({ name }: { name: string }) {
  return <>
    <Head t="Check every release, not once a quarter" l={`${name ? `${name.split(" ")[0]}, experts` : "Experts"} took three weeks to check 500 searches. Releases ship every week. Let an LLM judge do the checking, once you can trust it.`} />
    <div className="ja-wrap" style={I(3)}><EvalFlowArt /></div>
    <div style={I(4)}><StepPath items={[["judge", "LLM as a judge"], ["key", "Answer key"], ["build", "Build the judge"], ["trust", "Can you trust it?"], ["task", "Assignment 3"]]} /></div>
  </>;
}

function Learn({ a, pick, lock, busy }: { a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  return <>
    <Head t="LLM as a judge, in one picture" l="A second model reads each output with your rule and says pass or fail. You trust it only once it agrees with experts." />
    <div className="ja-wrap" style={I(3)}><JudgeFlowArt /></div>
    <div className="ja-tiles" style={I(4)}>
      <div className="g"><b>Minutes</b><span>to check 500 searches, on every release</span></div>
      <div><b>One rule</b><span>per judge, with pass or fail, not a 1 to 10 score</span></div>
      <div className="r"><b>Fallible</b><span>it misses things too, so test it against experts</span></div>
    </div>
    <div style={I(5)}><InlineQ item={TRUST_Q} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

const JUDGE_PARTS: Part[] = ANATOMY.map((p) => ({
  k: p.k, label: p.label, say: ANATOMY_EXTRA[p.k].say, without: ANATOMY_EXTRA[p.k].without,
  icon: PART_ICONS[({ job: "target", fail: "cross", not: "shield", ex: "cards", format: "braces" } as const)[p.k as "job"]],
  bg: ({ job: "#F8E3A6", fail: "#F4CDB6", not: "#D3E8D6", ex: "#DCD3F2", format: "#DCE6F6" } as Record<string, string>)[p.k], mono: p.k === "format", dashed: p.k === "ex",
}));

function Anatomy({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  return <>
    <Head t="Five parts of a judge prompt" />
    <PartsExplorer title="judge · constraint fidelity" parts={JUDGE_PARTS} opened={opened} open={open} done={
      <div className="ap-reply">
        <div className="q"><span>Search</span>“{JUDGE_REPLY.query}”</div>
        <div className="bot" aria-hidden="true"><svg viewBox="-36 -52 72 76" width="44" height="46"><line x1="0" y1="-44" x2="0" y2="-32" stroke="#F5CF6B" strokeWidth="3" /><circle cx="0" cy="-47" r="5" fill="#F5CF6B" /><rect x="-34" y="-32" width="68" height="54" rx="14" fill="#3552C8" /><rect x="-24" y="-20" width="48" height="22" rx="8" fill="#1E2A44" /><circle cx="-10" cy="-9" r="5" fill="#F5CF6B" /><circle cx="10" cy="-9" r="5" fill="#F5CF6B" /></svg></div>
        <pre className="a">{"{"}<span className="l1">{"\n  "}&quot;reason&quot;: &quot;{JUDGE_REPLY.reason}&quot;,</span><span className="l2">{"\n  "}&quot;verdict&quot;: <b>&quot;{JUDGE_REPLY.verdict}&quot;</b></span>{"\n}"}</pre>
      </div>} />
  </>;
}

function Golden({ a, pick, lock, busy }: { a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  return <>
    <Head t="The golden set" l="The experts' labels are the answer key every judge is scored against." />
    <div className="ja-wrap" style={I(3)}><GoldenArt /><p className="ja-cap">{GOLDEN.join("  →  ")}</p></div>
    <div style={I(4)}><InlineQ item={SETTLE} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

function Loop({ s, pick, lockOne, busy }: { s: State; pick: (id: string, k: number) => void; lockOne: (id: string, p: number | null) => void; busy: string }) {
  return <>
    <Head t="Make the judge agree with experts" l="Run it, read where it disagrees, fix one thing, repeat." />
    <div className="ja-wrap" style={I(3)}><FixLoopArt /></div>
    <div className="ja-fixes" style={I(4)}>
      <div className="a"><i>Missed a mistake</i><span>Add it to <b>Fail if</b></span></div>
      <div className="b"><i>Failed a good one</i><span>Add it to <b>Do not fail for</b></span></div>
      <div className="c"><i>Guideline unclear</i><span>Fix the guideline, then the prompt</span></div>
    </div>
  </>;
}

function Sets({ a, pick, lock, busy }: { a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const total = SETS.reduce((t, x) => t + x.n, 0);
  return <>
    <Head t={`Split the ${total} verdicts three ways`} l="Keep some searches the judge is never tuned on." />
    <div className="ja-wrap" style={I(3)}><SplitArt n={[SETS[0].n, SETS[1].n, SETS[2].n]} /></div>
    <div style={I(5)}><InlineQ item={SEAL} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

function Trust({ s, up, a, pick, lock, busy }: { s: State; up: (p: Partial<State>) => void; a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const v = ["judge_v1", "judge_v2", "judge_v3"];
  const verdict = ["Too lenient: lets most mistakes through.", "Too strict: flags a third of the good answers.", "Usable: catches most mistakes, rarely flags good ones."];
  const sel = Math.max(0, v.indexOf(s.kindJ));
  const kinds = Object.entries(BYKIND).filter(([, x]) => x.n > 0).sort((p, q) => p[1][s.kindJ] - q[1][s.kindJ]);
  return <>
    <Head t="How the three judges did" l={`The final set: ${DATA.sets.final} searches the experts judged. Read each judge by its two rates.`} />
    <div className="jm-cmp" style={I(2)}>
      {v.map((k, i) => { const m = JM[k].final, sc = Math.round(50 * (tpr(m) + tnr(m))); return (
        <div key={k} className={i === 2 ? "best" : ""}>
          <div className="h"><b>{JUDGES[i].name}</b><span className={`sc ${sc >= PASS_BAR ? "ok" : ""}`}>{sc}</span></div>
          {[["Catch rate", tpr(m), "c"], ["Pass rate", tnr(m), "p"]].map(([l, x, c]) => (
            <div key={l as string} className="row"><span>{l as string}</span><span className="t"><i className={c as string} style={{ width: `${(x as number) * 100}%`, animationDelay: `${.2 + i * .15}s` }} /></span><b>{pct(x as number)}</b></div>
          ))}
          <small>{verdict[i]}</small>
        </div>); })}
      <p className="k">Score = (catch rate + pass rate) ÷ 2. The bar is {PASS_BAR}.</p>
    </div>
    <div className="pl-card" style={{ ...I(4), display: "grid", gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Label style={{ marginBottom: 0 }}>OPEN ONE JUDGE</Label>
        <div className="lb-tabs">{v.map((k, i) => <button key={k} aria-pressed={s.kindJ === k} onClick={() => up({ kindJ: k })}>V{i + 1}</button>)}</div>
      </div>
      <MatrixCard key={s.kindJ} m={JM[s.kindJ].final} name={JUDGES[sel].name} tag={["“is it good?”", "every word", "fail if + exceptions"][sel]} best={sel === 2} />
      <Label style={{ marginBottom: 0 }}>CATCH RATE, BY KIND OF MISTAKE</Label>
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
    <div style={I(6)}><InlineQ item={BLIND} a={a} pick={pick} lock={lock} busy={busy} /></div>
  </>;
}

/* ───────────────────────── Scoring a judge ───────────────────────── */

const rate = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;

function Box2({ m, i = 0 }: { m: Box4; i?: number }) {
  return (
    <div className="jm-box" style={I(i)}>
      <span /><small>Judge: fail</small><small>Judge: pass</small>
      <small className="r">Experts: mistake</small>
      <div className="tp"><b>{m.tp}</b><span>caught</span><em>true positive</em></div>
      <div className="fn"><b>{m.fn}</b><span>missed</span><em>false negative</em></div>
      <small className="r">Experts: good</small>
      <div className="fp"><b>{m.fp}</b><span>flagged</span><em>false positive</em></div>
      <div className="tn"><b>{m.tn}</b><span>passed</span><em>true negative</em></div>
    </div>
  );
}

function Formula({ f, calc, res, note, dots }: { f: string; calc: string; res: string; note: string; dots?: [number, number, string] }) {
  return (
    <div className="jm-fx">
      <div className="eq"><span className="f">{f}</span><span className="c">= {calc}</span><b>= {res}</b></div>
      {dots && <div className="jm-dots" aria-hidden="true">{Array.from({ length: dots[1] }, (_, k) => <i key={k} className={k < dots[0] ? dots[2] : ""} style={{ animationDelay: `${k * 60}ms` }} />)}</div>}
      <p>{note}</p>
    </div>
  );
}

function Cheat({ i = 0 }: { i?: number }) {
  return (
    <div className="jm-cheat" style={I(i)}>
      {MATH_TERMS.map((t) => <div key={t.k}><b>{t.k}</b><small>{t.alt}</small><span>{t.f}</span></div>)}
    </div>
  );
}

function MathEx({ n }: { n: number }) {
  const m = MATH_EX, total = MATH_STEPS.length;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const el = document.querySelector(n >= total ? ".jm-cheat" : ".d2-wk.now");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 86, behavior: "smooth" });
    }, 80);
    return () => clearTimeout(t);
  }, [n, total]);
  const body = (k: number): React.ReactNode => {
    switch (k) {
      case 1: return <>
        <div className="jm-tiles" aria-label="20 searches: each shows the experts' verdict on top and the judge's below">
          {[...MATH_TILES].map((c, j) => <span key={j} className={c} style={{ animationDelay: `${j * 40}ms` }}><i className={c === "C" || c === "M" ? "x" : "v"} /><i className={c === "C" || c === "F" ? "x" : "v"} /></span>)}
        </div>
        <p className="pl-note" style={{ margin: 0 }}>Top dot: experts. Bottom dot: judge. Red is fail. The experts found <b>{m.tp + m.fn} mistakes</b> and <b>{m.fp + m.tn} good answers</b>.</p>
      </>;
      case 2: return <>
        <Box2 m={m} />
        <p className="pl-note" style={{ margin: 0 }}>The judge hunts mistakes, so a <b>fail</b> is the “positive”. True means it agreed with the experts.</p>
      </>;
      case 3: return <Formula f="caught ÷ (caught + missed)" calc={`${m.tp} ÷ (${m.tp} + ${m.fn})`} res={rate(m.tp, m.tp + m.fn)} dots={[m.tp, m.tp + m.fn, "g"]} note="Also called the true positive rate or recall. Every miss here is a bad answer that reaches a shopper." />;
      case 4: return <Formula f="passed ÷ (passed + flagged)" calc={`${m.tn} ÷ (${m.tn} + ${m.fp})`} res={rate(m.tn, m.tn + m.fp)} dots={[m.tn, m.tn + m.fp, "b"]} note="Also called the true negative rate or specificity. Every flag here is a good answer someone has to re-check." />;
      case 5: return <>
        <Formula f="(caught + passed) ÷ all" calc={`(${m.tp} + ${m.tn}) ÷ 20`} res={rate(m.tp + m.tn, 20)} note="Looks fine here. Now try a judge that passes everything." />
        <div className="jm-trap"><b>“Always pass” on 500 searches, 25 of them mistakes</b><div><span>Accuracy</span><i><em style={{ width: "95%" }} /></i><b>95%</b></div><div><span>Catch rate</span><i><em className="r" style={{ width: "1%" }} /></i><b>0%</b></div><p>When mistakes are rare, accuracy praises a judge that catches nothing.</p></div>
      </>;
      case 6: return <Formula f="(catch rate + pass rate) ÷ 2" calc="(75% + 92%) ÷ 2" res="83" note={`The “always pass” judge scores (0% + 100%) ÷ 2 = 50. The bar for a usable judge in this step is ${PASS_BAR}.`} />;
      default: return <Formula f="caught ÷ (caught + flagged)" calc={`${m.tp} ÷ (${m.tp} + ${m.fp})`} res={rate(m.tp, m.tp + m.fp)} note="When this judge fails something, it's right 6 times in 7. Use it to plan how much review work the fails create." />;
    }
  };
  return <>
    <Head t="Score a judge, step by step" l="20 searches the experts checked, and the judge's verdict on each. Guess each answer before you open the next step." />
    <div className="ja-wrap" style={I(2)}><ScoreArt /></div>
    <div className="d2-wklist">
      {MATH_STEPS.map((t, j) => {
        const k = j + 1;
        if (k > n) return null;
        if (k < n) return <details key={k} className="d2-wk done"><summary><span className="n">✓</span><b>{t}</b></summary><div className="bd">{body(k)}</div></details>;
        return <div key={k} className="d2-wk now" style={{ animation: "lbIn .4s both" }}><div className="h"><span className="n">{k}</span><b>{t}</b></div><div className="bd">{body(k)}</div></div>;
      })}
    </div>
    {n >= total && <div style={{ display: "grid", gap: 8, animation: "lbIn .4s both" }}>
      <h2 className="lb-h2" style={{ margin: 0 }}>The cheat sheet</h2>
      <Cheat />
    </div>}
  </>;
}

function MathQuiz({ s, pick }: { s: State; pick: (id: string, k: number) => void }) {
  const ph = s.mq ?? 0, n = MATH_QUIZ.length;
  if (ph === 0) return <>
    <Head t="Judge math quiz" l={`${n} questions, one point each. Work each one out, then check.`} />
    <Cheat i={2} />
    <p className="pl-note" style={{ ...I(3), margin: 0, color: "var(--muted)" }}>The cheat sheet stays one tap away on every question.</p>
  </>;
  if (ph > n) {
    const got = MATH_QUIZ.filter((q) => s.ans[q.id]?.res?.right).length;
    return <>
      <Head t={`Judge math: ${got} of ${n}`} l={got >= 8 ? "You can read any judge's scorecard." : "Open the ones you missed and read the working."} />
      <div className="d2-review" style={I(2)}>
        {MATH_QUIZ.map((q, k) => { const r = s.ans[q.id]?.res; return <div key={q.id} className={r?.right ? "ok" : "no"}><span>{r?.right ? "✓" : "✕"}</span><div><b>{k + 1}. {q.topic}</b><small>{r ? `Answer: ${q.options[r.answer]}` : "Not answered"}</small></div></div>; })}
      </div>
      <div className="pl-card pl-note" style={{ ...I(3), background: "var(--sage)", borderColor: "var(--green)" }}><Label style={{ color: "var(--green)" }}>REMEMBER</Label>Read the <b>catch rate</b> and the <b>pass rate</b>, then the score. Plain accuracy hides rare mistakes.</div>
    </>;
  }
  const q = MATH_QUIZ[ph - 1], qa = s.ans[q.id], r = qa?.res;
  return <>
    <div className="d2-gamebar" style={I(0)}><span>Judge math quiz</span><span className="track"><i style={{ width: `${((ph - 1 + (r ? 1 : 0)) / n) * 100}%` }} /></span><b>{ph}<small>/{n}</small></b></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 21 }}>{q.prompt}</h1>
    {q.m && <Box2 m={q.m} i={2} />}
    <div style={I(3)}><IqOptions options={q.options} pick={qa?.pick ?? null} answer={r?.answer} right={r?.right} onPick={(k) => pick(q.id, k)} /></div>
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`}><h3><span>{r.right ? "✓ Right" : "✕ Not quite"}</span><span className="pl-pts">+{r.points}</span></h3><div className="k">THE WORKING</div><p>{r.why}</p></div>}
    <details className="jm-cheat-d" style={I(4)}><summary>Cheat sheet</summary><Cheat /></details>
  </>;
}

function Correct({ s, pick, lockOne, busy }: { s: State; pick: (id: string, k: number) => void; lockOne: (id: string, p: number | null) => void; busy: string }) {
  const c = s.ans.c1;
  return <>
    <Head t="Correct the judge's number" l="Version 3 passes 69.4% of outputs. Its own mistakes are inside that number." />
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
  </>;
}

function Assign({ s, up, final, busy, confirm, setConfirm, run }: { s: State; up: (p: Partial<State>) => void; final: Run | null; busy: string; confirm: boolean; setConfirm: (v: boolean) => void; run: (set: Run["set"]) => void }) {
  const last = (set: string) => [...s.runs].reverse().find((r) => r.set === set);
  const lp = last("practice"), lc = last("check");
  const ex = final?.examples ?? s.ex;
  const toggle = (id: string) => up({ ex: s.ex.includes(id) ? s.ex.filter((x) => x !== id) : s.ex.length < 4 ? [...s.ex, id] : s.ex });
  const ready = s.prompt.trim().length >= 40 && s.prompt.trim() !== TEMPLATE.trim();
  return <>
    <Head t="Assignment 3: improve your judge" l={`One judge for “was this search understood?”. It fails when any metric fails. Reach ${PASS_BAR} on the final set; you get one try there.`} />
    <div className="ja-wrap" style={I(2)}><FinalTestArt /></div>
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
  const route = right(ROUTE.map((r) => r.id)), predict = right(PREDICT.map((p) => p.id)), math = right(MATH_QUIZ.map((q) => q.id));
  const score = final?.score ?? 0;
  const builder = route >= 3 && predict >= 2 && score >= PASS_BAR;
  const cards = CONCEPTS.filter((c) => c.act === 3);
  const weak = final?.byKind[0];
  return <>
    <Head t={builder ? "Your judge can stand in for experts" : "You're close to Judge Builder"} l="A judge with both numbers, a sealed final score, and a known blind spot." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RANK</Label>
      <div style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 600 }}>{builder ? "Judge Builder" : "Judge Builder in training"}</div>
      <div className="pl-ranks">
        <span className={route >= 3 ? "ok" : ""}>Routing <b>{route}/4</b></span>
        <span className={predict >= 2 ? "ok" : ""}>Predictions <b>{predict}/3</b></span>
        <span className={math >= 7 ? "ok" : ""}>Judge math <b>{math}/10</b></span>
        <span className={score >= PASS_BAR ? "ok" : ""}>Final judge <b>{score}/100</b></span>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!builder && ` · the rank needs 3 routings, 2 predictions and ${PASS_BAR} on the final set`}</div>
    </div>
    {weak && <div className="pl-card soft pl-note" style={I(4)}><b>Your judge&apos;s blind spot:</b> {weak.name}, {weak.caught} of {weak.n} caught on the final set. Write it next to the number whenever you report it.</div>}
    <div className="pl-card" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>AT WORK: ONE MORE STEP</Label>
      <div className="ja-wrap"><CheapJudgeArt /></div>
      <span className="pl-note" style={{ color: "var(--muted)" }}>Scoring every live search with a strong model gets expensive. Tune a cheaper judge to match yours, then let it watch.</span>
    </div>
    <BreakNudge title="Step 3 done. Take a break." text="You've built and tested a judge. Rest before the launch decision: it needs a fresh head." i={4} />
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(8)}><b>This week at work:</b> take one LLM judge your team trusts and count, on 50 labelled examples, how many mistakes it catches and how many good answers it passes.</div>
  </>;
}
