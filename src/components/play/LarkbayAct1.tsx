"use client";
/**
 * Step 1 of case 13-0201 (Ask Ecomz, US search): "Read".
 * The case: your job → why natural-language search is hard → why an LLM → how search works →
 * why evals → how evals work → your plan. Get ready: why read outputs yourself → worked example.
 * Round 0 (10 searches end to end: the page → which layer broke → what went wrong) → break →
 * Round 1 (15 searches) → break + recap → round 2 (15 from the data, three of them "pick every wrong part") → break + recap → transfer check → result.
 * Answers are graded on the server (/api/play/larkbay/act1). Progress is kept in localStorage.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { APPROACHES, APP_BREAK, APPS, SAME_MISTAKES, TREND, MULTI, CHECKS, EVAL_ACTS, HOOK, MINI_EVAL, LEADERS, LENGTHS, RESULTS, ROUNDS, TRACES, TRAPS } from "@/content/play/larkbay/act1";
import { CONCEPTS, DASH, DATA, type LTrace, type View } from "@/content/play/larkbay/shared";
import { Confetti, FloatPts, FxButton, Roll } from "./fx";
import { Arrow, ConceptCard, Cta, Flame, Head, I, Label, Replayable, toBottom, toTop } from "./kit";
import { BreakHead, Fields, Learned, QueryHead } from "./larkbay-kit";
import { AppIcon, PatternScene, CoachScene, GaugesScene, LarkHowScene, LeaderAvatar, ApproachArt, ByEyeScene, EvalScene, LoudQuietScene, ReadScene, PileDrop, TrapIcon } from "./larkbay-scenes";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import { R0, R0_WORKED, XAPPS } from "@/content/play/larkbay/round0";
import { Round0, Round0Break, WorkedFlow, WORKED_STEPS, workedPhase, R0_BLANK, r0Points, type CauseRes, type ItemsRes, type LayerRes, type R0Ans } from "./larkbay-round0";
import { IcebergScene, SortScene } from "./scenes";
import "./play.css";

type Result = { right: boolean; answer: number; answerName: string; points: number; why: string; rule: string; metric: string | null; correct: View; answers?: number[]; multiWhy?: string };
type McqRes = { right: boolean; answer: number; points: number; why: string };
type Ans = { pick: number | null; picks?: number[]; res: Result | null };
type Mcq = { pick: number | null; res: McqRes | null };
type State = {
  step: number; max: number; hunch: number | null; hook: number; bad: boolean; seen: number[]; worked: number; wi: number;
  trap: number; traps: number[]; app: number; howBad: boolean; ran: boolean; ri: Record<1 | 2, number>; ans: Record<string, Ans>; mcq: Record<string, Mcq>;
  r0i: number; r0ph: number; r0: Record<string, R0Ans>; xi: number; xph: number;
};

const STEPS: StepDef[] = [
  { id: "job", label: "Your job", part: "The case" },
  { id: "hard", label: "Why natural-language search is hard", part: "The case" },
  { id: "llm", label: "Why an LLM", part: "The case" },
  { id: "how", label: "How search works", part: "The case" },
  { id: "whyevals", label: "Why evals", part: "The case" },
  { id: "evals", label: "What an eval is", part: "The case" },
  { id: "evaldo", label: "How it's done · your part", part: "The case" },
  { id: "byeye", label: "Boring but critical", part: "Get ready" },
  { id: "worked", label: "Worked example", part: "Get ready" },
  { id: "r0", label: "Round 0 · 10 searches, end to end", part: "Round 0", mode: "quiz" },
  { id: "b0", label: "Break and recap", part: "Round 0", mode: "score" },
  { id: "r1", label: "Round 1 · 15 searches", part: "Round 1", mode: "quiz" },
  { id: "b1", label: "Break and recap", part: "Round 1", mode: "score" },
  { id: "r2", label: "Round 2 · 15 searches", part: "Round 2", mode: "quiz" },
  { id: "b2", label: "Break and recap", part: "Round 2", mode: "score" },
  { id: "transfer", label: "Same job, other apps", part: "Wrap up" },
  { id: "check", label: "Your turn: three new apps", part: "Wrap up", mode: "quiz" },
  { id: "end", label: "Your result", part: "Wrap up", mode: "score" },
];
const SCREENS = STEPS.map((x) => x.id);
type Screen = string;
const STORE = "evals-play:larkbay-act1:v5";
/** Older saves: v3 had "Why it's critical" at index 4 (merged into "Why evals" in v4); v4 had "Read outputs yourself" at index 7 (removed in v5). */
const OLD_STORES: [string, (n: number) => number][] = [
  ["evals-play:larkbay-act1:v4", (n) => (n > 7 ? n - 1 : n)],
  ["evals-play:larkbay-act1:v3", (n) => { const m = n > 4 ? n - 1 : n; return m > 7 ? m - 1 : m; }],
];
const BLANK: Ans = { pick: null, picks: [], res: null };
const fresh = (): State => ({ step: 0, max: 0, hunch: null, hook: 0, bad: true, seen: [0], worked: 1, wi: 0, trap: 0, traps: [0], app: 0, howBad: false, ran: false, ri: { 1: 0, 2: 0 }, ans: {}, mcq: {}, r0i: 0, r0ph: 0, r0: {}, xi: 0, xph: 0 });
const roundOf = (n: 1 | 2) => TRACES.filter((t) => t.round === n);

async function post<T>(body: object): Promise<T> {
  const r = await fetch("/api/play/larkbay/act1", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that answer.");
  return r.json();
}

export default function LarkbayAct1() {
  const [s, setS] = useState<State>(fresh);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  // Always open on the first screen; saved progress is offered as "Continue", never auto-resumed.
  useEffect(() => {
    try {
      let raw = localStorage.getItem(STORE), move: ((n: number) => number) | null = null;
      for (const [key, f] of OLD_STORES) { if (raw) break; raw = localStorage.getItem(key); if (raw) move = f; }
      if (raw) {
        const p = { ...fresh(), ...JSON.parse(raw) } as State;
        if (move) { p.step = move(p.step); p.max = move(p.max); }
        if (p.step > 0) setSaved(p);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded && !saved) try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {} }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const scrollTop = () => toTop();
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); setSaved(null); setS((x) => ({ ...x, step: n, max: reach(n, x.max) })); scrollTop(); };
  const next = () => go(Math.min(SCREENS.length - 1, s.step + 1));
  const restart = () => { setS(fresh()); setErr(""); };
  const screen = SCREENS[s.step];
  const round = (screen === "r1" ? 1 : screen === "r2" ? 2 : 0) as 0 | 1 | 2;

  const answered = TRACES.filter((t) => s.ans[t.id]?.res);
  const pts = answered.reduce((a, t) => a + s.ans[t.id].res!.points, 0) + Object.entries(s.mcq).reduce((a, [id, m]) => a + (/^k\d$/.test(id) ? 0 : m.res?.points ?? 0), 0) + r0Points(s.r0) + r0Points(s.r0, XAPPS);

  // ── round 0, and the three new apps at the end: one search, end to end (page → layers → mistake)
  const isX = screen === "check";
  const lst = screen === "r0" ? R0 : isX ? XAPPS : null;
  const li = isX ? s.xi ?? 0 : s.r0i, lph = isX ? s.xph ?? 0 : s.r0ph;
  const upL = (i: number, ph: number) => up(isX ? { xi: i, xph: ph } : { r0i: i, r0ph: ph });
  const c0 = lst ? lst[li] ?? lst[0] : null;
  const a0: R0Ans = c0 ? s.r0[c0.id] ?? R0_BLANK : R0_BLANK;
  const set0 = (p: Partial<R0Ans>) => c0 && up({ r0: { ...s.r0, [c0.id]: { ...a0, ...p } } });
  async function check0(kind: "items" | "layer" | "cause") {
    if (!c0) return;
    setBusy(true); setErr("");
    try {
      const body = kind === "items" ? { id: c0.id, kind, picks: a0.picks } : { id: c0.id, kind, pick: kind === "layer" ? a0.layer : a0.cause };
      const res = await post<ItemsRes & LayerRes & CauseRes>(body);
      set0(kind === "items" ? { items: res } : kind === "layer" ? { layerRes: res } : { causeRes: res });
      setFx({ k: Date.now(), pts: res.points, ok: res.right }); toBottom();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const next0 = () => {
    setFx((f) => ({ ...f, k: 0 }));
    if (!lst || li >= lst.length - 1) return next();
    upL(li + 1, 0); scrollTop();
  };
  const last0 = !lst || li >= lst.length - 1;
  const next0Label = isX ? (last0 ? "See your result" : `Next app (${li + 2} of ${XAPPS.length})`) : last0 ? "Finish round 0" : `Next search (${li + 2} of ${R0.length})`;

  // ── one search in a round
  const cur = round ? roundOf(round)[s.ri[round]] : null;
  const a: Ans = cur ? s.ans[cur.id] ?? BLANK : BLANK;
  const setA = (p: Partial<Ans>) => cur && up({ ans: { ...s.ans, [cur.id]: { ...a, ...p } } });
  const multi = cur ? MULTI[cur.id] : undefined;
  const ready = multi ? (a.picks?.length ?? 0) > 0 : a.pick !== null;
  async function lock() {
    if (!cur || !ready) return;
    setBusy(true); setErr("");
    try { const res = await post<Result>(multi ? { id: cur.id, picks: a.picks } : { id: cur.id, pick: a.pick }); setA({ res }); setFx({ k: Date.now(), pts: res.points, ok: res.right }); toBottom(); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const last = round ? s.ri[round] === roundOf(round).length - 1 : false;
  const nextTrace = () => {
    if (!round) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (last) return next();
    up({ ri: { ...s.ri, [round]: s.ri[round] + 1 } }); scrollTop();
  };

  // ── single questions (w1, e1) and the transfer check
  const setM = (id: string, p: Partial<Mcq>) => up({ mcq: { ...s.mcq, [id]: { ...(s.mcq[id] ?? { pick: null, res: null }), ...p } } });
  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={44} />}</div>
    {screen === "job" && <Cta onClick={next}>Why natural-language search is hard</Cta>}
    {screen === "job" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
    {screen === "hard" && <Cta onClick={next}>Why an LLM</Cta>}
    {screen === "llm" && <Cta onClick={next}>See how search works</Cta>}
    {screen === "how" && <Cta onClick={next}>Why evals</Cta>}
    {screen === "whyevals" && <Cta onClick={next}>What an eval is</Cta>}
    {screen === "evals" && <Cta onClick={next}>How it&apos;s done, and your part</Cta>}
    {screen === "evaldo" && <Cta onClick={next}>Get ready</Cta>}
    {screen === "byeye" && <Cta onClick={next}>Watch one first</Cta>}
    {screen === "worked" && (s.worked < wSteps(s.wi)
      ? <Cta onClick={() => { up({ worked: s.worked + 1 }); if (wJump(s.wi, s.worked)) scrollTop(); }}>{wNext(s.wi, s.worked)}</Cta>
      : s.wi < WORKED.length - 1
      ? <Cta onClick={() => { up({ wi: s.wi + 1, worked: 1 }); scrollTop(); }}>Next example ({s.wi + 2} of {WORKED.length})</Cta>
      : <Cta onClick={next}>Start round 0</Cta>)}
    {c0 && lph === 0 && (!a0.items
      ? <Cta onClick={() => check0("items")} disabled={!a0.picks.length || busy} className={a0.picks.length ? "go" : ""}>{busy ? "Checking…" : a0.picks.length ? `Check the page (${a0.picks.length} picked)` : `Tap the ${c0.noun ?? "products"} that are wrong`}</Cta>
      : <Cta onClick={() => { upL(li, 1); scrollTop(); }}>Investigate the layers</Cta>)}
    {c0 && lph === 1 && (!a0.layerRes
      ? <Cta onClick={() => check0("layer")} disabled={a0.layer == null || busy} className={a0.layer != null ? "go" : ""}>{busy ? "Checking…" : a0.opened.length < 3 ? "Open all three layers" : a0.layer == null ? "Pick the layer that broke first" : "Check my answer"}</Cta>
      : a0.layerRes.answer === 0 ? <Cta onClick={() => { upL(li, 2); scrollTop(); }}>Name the mistake</Cta>
      : <Cta onClick={next0}>{next0Label}</Cta>)}
    {c0 && lph === 2 && (!a0.causeRes
      ? <Cta onClick={() => check0("cause")} disabled={a0.cause == null || busy} className={a0.cause != null ? "go" : ""}>{busy ? "Checking…" : a0.cause == null ? "Pick what broke first" : "Check my answer"}</Cta>
      : <Cta onClick={next0}>{next0Label}</Cta>)}
    {screen === "b0" && <Cta onClick={next}>Start Round 1: fields only</Cta>}
    {round > 0 && cur && (!a.res
      ? <Cta onClick={lock} disabled={!ready || busy} className={ready ? "go" : ""}>{busy ? "Checking…" : !ready ? (multi ? "Pick every wrong part" : "Pick what broke first") : "Check my answer"}</Cta>
      : <Cta onClick={nextTrace}>{last ? `Finish round ${round}` : "Next search"}</Cta>)}
    {screen === "b1" && <Cta onClick={next}>Start Round 2</Cta>}
    {screen === "b2" && <Cta onClick={next}>Next: same job, other apps</Cta>}
    {screen === "transfer" && <Cta onClick={next}>Try three new apps</Cta>}
    {screen === "end" && <>
      <Link href="/play/ask-larkbay/act-2" className="pl-btn"><span className="pl-btn-in">Next: Step 2, Define <Arrow /></span></Link>
      <FxButton className="ghost" onClick={restart}>Replay step 1</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link pl-back" onClick={() => {
      if (round && s.ri[round] > 0) { up({ ri: { ...s.ri, [round]: s.ri[round] - 1 } }); return; }
      if (lst && lph > 0) { upL(li, lph - 1); return; }
      if (lst && li > 0) { upL(li - 1, 0); return; }
      if (screen === "worked" && s.worked > 1) { up({ worked: s.worked - 1 }); return; }
      if (screen === "worked" && s.wi > 0) { up({ wi: s.wi - 1, worked: wSteps(s.wi - 1) }); return; }
      go(s.step - 1);
    }}>Back</button>}
  </>;

  return (
    <Shell act={1} steps={STEPS} step={s.step} max={s.max} jump={go} minutes={70} topRef={top}
      cta={cta}>
      <div key={screen + (cur?.id ?? "") + (screen === "worked" ? s.wi : "") + (c0 ? c0.id + lph : "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "job" && <Job />}
        {screen === "hard" && <Hard s={s} up={up} />}
        {screen === "llm" && <Llm />}
        {screen === "how" && <How s={s} up={up} />}
        {screen === "whyevals" && <WhyEvals />}
        {screen === "evals" && <Evals ran={s.ran} run={() => { up({ ran: true }); toBottom(); }} />}
        {screen === "evaldo" && <EvalDo />}
        {screen === "byeye" && <ByEye />}
        {screen === "worked" && <Worked shown={s.worked} wi={s.wi} />}
        {c0 && isX && <XHead i={li} ph={lph} a={a0} />}
        {c0 && <Round0 i={li} ph={lph} c={c0} a={a0} set={set0} total={lst!.length} intro={!isX} />}
        {screen === "b0" && <Round0Break ans={s.r0} />}
        {round > 0 && cur && <Round n={round as 1 | 2} i={s.ri[round as 1 | 2]} t={cur} a={a} setA={setA} s={s} />}
        {screen === "b1" && <RoundBreak n={1} s={s} />}
        {screen === "b2" && <RoundBreak n={2} s={s} />}
        {screen === "transfer" && <Transfer s={s} up={up} />}
        {screen === "end" && <End s={s} />}
        {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
      </div>
    </Shell>
  );
}

/* ───────────────────────── the brief ───────────────────────── */

function Job() {
  return <>
    <Head t="You're the AI PM for Ecomz search" l="Ecomz is a US shopping site. About 2 million searches a week." />
    <div className="lb-brief" style={I(3)}>
      <div><Label style={{ marginBottom: 4 }}>HOW ASK ECOMZ WORKS</Label>
        <ol className="lb-how3">
          <li><span><b>The shopper types a sentence</b>, like “queen mattress, under $700, no memory foam”.</span></li>
          <li><span><b>An LLM turns it into <mark className="lb-hl">17 fields</mark></b>: product, brand, price limit, what to leave out…</span></li>
          <li><span><b>The search engine</b> uses those fields to find and rank products.</span></li>
        </ol></div>
    </div>
    <div className="pl-scene" style={I(4)}><CoachScene /></div>
    <p className="pl-note" style={{ ...I(4), margin: 0 }}>They wanted a <b>Coach bag</b>. The LLM read <b>couch</b>, so the page showed sofas.</p>
    <div className="lb-brief" style={I(5)}>
      <div><Label style={{ marginBottom: 2 }}>THE PROBLEM</Label>
        The engineering dashboard shows a <mark className="lb-hl">{Math.round(DASH.readable * 1000) / 10}% success rate</mark>. It only checks that the LLM returned the 17 fields in a format the search engine can read.
        <br />Experts checked whether the fields were actually right: only <mark className="lb-hl red">{Math.round(DASH.right * 100)}%</mark> were.</div>
    </div>
    <div className="pl-card pl-note" style={{ ...I(6), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>YOUR JOB</Label>
      <div>The launch is <mark className="lb-hl">on hold</mark>. Leadership wants three answers from you:</div>
      {["How often is it wrong?", "How bad are the mistakes?", "Is it safe to ship?"].map((q, n) => (
        <div key={q} className="pl-step"><b>{n + 1}</b><div><strong>{q}</strong></div></div>
      ))}
    </div>
    <p className="pl-note" style={{ ...I(7), margin: 0, color: "var(--muted)", fontSize: 12 }}>Ecomz is made up for teaching. The searches and expert verdicts come from realistic case data.</p>
  </>;
}

function Hard({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const t = TRAPS[s.trap], total = LENGTHS.reduce((x, l) => x + l.n, 0), long = total - LENGTHS[0].n, pct = Math.round((long / total) * 100);
  const pick = (k: number) => up({ trap: k, traps: s.traps.includes(k) ? s.traps : [...s.traps, k] });
  return <>
    <Head t="Shoppers now search in full sentences" l="Search used to be two or three keywords. Now people say exactly what they want, and expect the store to get it." />
    <h2 className="lb-h2" style={I(3)}>The trend</h2>
    <div className="lb-trend" style={I(3)}>
      {TREND.map((x, k) => (
        <div key={x.big} style={{ animationDelay: `${0.25 + k * 0.12}s` }}>
          <b>{x.big}</b>
          <p>{x.text}</p>
          <a href={x.url} target="_blank" rel="noopener noreferrer">{x.src} ↗</a>
        </div>
      ))}
    </div>
    <p className="pl-note" style={{ ...I(4), margin: 0 }}>At Ecomz, <mark className="lb-hl">{pct}% of searches</mark> are 4 words or more.</p>
    <h2 className="lb-h2" style={I(5)}>Why it&apos;s hard</h2>
    <p className="pl-note" style={{ ...I(5), margin: "-6px 0 0", color: "var(--muted)" }}>Keyword search matches words, not meaning. Tap each trap ({s.traps.length} of 6 seen).</p>
    <div className="lb-traps" style={I(5)} role="group" aria-label="Pick a challenge">
      {TRAPS.map((x, k) => <button key={x.k} aria-pressed={s.trap === k} className={s.traps.includes(k) ? "seen" : ""} onClick={() => pick(k)}><TrapIcon k={x.k} /><span>{x.name}</span></button>)}
    </div>
    <div key={t.k} className="lb-trap" style={{ animation: "plRise .35s both" }}>
      <div className="q">“{t.query}”</div>
      <div className="row no"><span>Keyword search shows</span>{t.keyword}</div>
      <div className="row ok"><span>The shopper meant</span>{t.needs}</div>
    </div>
  </>;
}

const LLM_Q = "queen mattress firm, under $700, no memory foam";

/** A shop-style search bar that types the query once it's on screen. */
function SearchBar({ q }: { q: string }) {
  const [ref, on] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="lb-sbar" role="img" aria-label={`A shopper searches: ${q}`}>
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>
      <span className="q"><Typed text={q} on={on} /></span>
      <span className="go" aria-hidden="true">Search</span>
    </div>
  );
}

/** Three ways to read the search, played one after another. */
function ThreeWays() {
  const [t, setT] = useState(0);
  const play = () => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setT(3); return; }
    setT(1); setTimeout(() => setT(2), 1900); setTimeout(() => setT(3), 3800);
  };
  return (
    <div className="pl-card lb-3w" style={I(4)}>
      <Label style={{ marginBottom: 0 }}>THREE WAYS TO READ IT</Label>
      {APPROACHES.map((x, k) => {
        const shown = t > k;
        return (
          <div key={x.k} className={`row ${shown ? "in" : ""} ${x.ok ? "pick" : ""}`}>
            <div className="h"><span className="n">{k + 1}</span><b>{x.name}</b>{shown && x.ok && <em>Ecomz picked this</em>}</div>
            {shown
              ? <>
                  <div className="art"><ApproachArt k={x.k as "kw" | "rules" | "llm"} /></div>
                  <p className={x.ok ? "g" : "b"}>{x.ok ? "✓" : "✕"} {x.line}</p>
                </>
              : <div className="wait" aria-hidden="true" />}
          </div>
        );
      })}
      {t === 0 && <button className="lb-run" onClick={play}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor" /></svg> Play all three</button>}
    </div>
  );
}

function Llm() {
  return <>
    <Head t="Why an LLM? It reads the request, not just the words" />
    <div style={I(3)}><SearchBar q={LLM_Q} /></div>
    <div className="pl-scene" style={{ ...I(3), marginTop: -8 }}><ReadScene /></div>
    <ThreeWays />
    <div className="pl-card" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0, color: "var(--red)" }}>THE CATCH</Label>
      <LoudQuietScene />
      <p className="pl-note" style={{ margin: 0 }}>When an LLM is wrong, the page still looks tidy. You only catch it if you <mark className="lb-hl">measure it</mark>.</p>
    </div>
  </>;
}

function WhyEvals() {
  return <>
    <Head t="Why evals? Most wrong answers go unnoticed" l="One shopper complains. Many more just leave. An eval finds those mistakes before launch." />
    <div className="pl-scene" style={I(3)}><IcebergScene /></div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)", display: "grid", gap: 4 }}>
      <Label style={{ color: "var(--green)", marginBottom: 0 }}>AN EVAL INSTEAD</Label>
      <div>The same 500 real searches, checked the same way on every release. “Seems fine” becomes “{Math.round(DASH.right * 100)}% right, and here are the worst mistakes”.</div>
    </div>
    <div style={{ ...I(5), display: "grid", gap: 8 }}>
      <h2 className="lb-h2">Four leaders, four questions</h2>
      <p className="pl-note" style={{ margin: "-4px 0 2px", color: "var(--muted)" }}>Each needs a different number from the eval before saying yes.</p>
      <div className="lb-leaders">
        {LEADERS.map((l, k) => (
          <div key={l.who} style={{ animationDelay: `${0.2 + k * 0.12}s` }}>
            <LeaderAvatar k={k} />
            <div><b>{l.who}</b><p>{l.asks}</p></div>
          </div>
        ))}
      </div>
    </div>
  </>;
}

function ByEye() {
  return <>
    <Head t="Yes, it’s boring. But reading outputs yourself is critical." l="A quick check can say PASS while the shopper is annoyed. Your eyes catch it." />
    <div className="pl-scene" style={I(3)}><ByEyeScene /></div>
    <div className="pl-card soft" style={I(4)}>
      <Replayable><SortScene counts={[7, 7, 9, 7]} labels={["Limits", "Wrong item", "Other", "Passed"]} caption="Read 30 searches, note the first mistake" fills={["#E08F68", "#C2703F", "#D9A441", "#8A7F6C"]} inks={["#9A4A28", "#9A4A28", "#8A6A1F", "#5C554A"]} /></Replayable>
    </div>
    <div className="lb-rule" style={I(5)}><span aria-hidden="true">1</span><div><b>Stop at the first mistake.</b><small>What follows from it isn&apos;t a separate one.</small></div></div>
    <div className="lb-tips" style={I(6)}>
      <div><span aria-hidden="true">🐢</span><p>Slow at first. That&apos;s normal.</p></div>
      <div><span aria-hidden="true">🙈</span><p>Most teams skip it. Don&apos;t.</p></div>
      <div><span aria-hidden="true">🤖</span><p>Your judge learns from this.</p></div>
      <div><span aria-hidden="true">☕</span><p>30 searches, with a break.</p></div>
    </div>
  </>;
}

/** The fields that differ between two readings: [field, wrong value, right value]. */
const diffOf = (w: View, r: View) => {
  const a = new Map(w.fields), b = new Map(r.fields);
  return [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).map((k) => [k, a.get(k) ?? "", b.get(k) ?? ""] as const);
};

const HOW = HOOK.filter((h) => h.id === "q357");

/** True once the element has scrolled into view (stays true). */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { set(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/** Types the text out once it's on screen. */
function Typed({ text, on }: { text: string; on: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setN(text.length); return; }
    const t = setInterval(() => setN((x) => (x >= text.length ? (clearInterval(t), x) : x + 1)), 28);
    return () => clearInterval(t);
  }, [on, text]);
  return <span className="lb-typed" aria-label={text}><span aria-hidden="true">{text.slice(0, n)}</span>{n < text.length && <i className="caret" aria-hidden="true" />}</span>;
}

/** One real misread, in three parts that play as they scroll into view. */
function Misread({ h }: { h: (typeof HOW)[number] }) {
  const [r1, on1] = useInView<HTMLDivElement>();
  const [r2, on2] = useInView<HTMLDivElement>();
  const [r3, on3] = useInView<HTMLDivElement>();
  const diff = diffOf(h.wrong, h.right);
  return (
    <div className="lb-mis" style={I(4)}>
      <div className="lb-mis-h"><b>A real misread</b></div>
      <div ref={r1} className={`lb-mis-sec ${on1 ? "in" : ""}`}>
        <div className="lb-mis-step"><span>1</span>The shopper typed</div>
        <div className="pl-query" style={{ margin: 0 }}><Typed text={h.query} on={on1} /></div>
      </div>
      <div ref={r2} className={`lb-mis-sec ${on2 ? "in" : ""}`}>
        <div className="lb-mis-step"><span>2</span>The model misread <em className="pl-tag red" style={{ marginLeft: "auto" }}>{h.mistake}</em></div>
        <div className="lb-diff" role="table" aria-label="Fields that went wrong">
          <div className="hd" role="row"><span role="columnheader">Field</span><span role="columnheader">Model wrote</span><span role="columnheader">Should be</span></div>
          {diff.map(([f, w, r], k) => (
            <div key={f} className="r" role="row" style={{ ["--d" as string]: `${0.25 + k * 0.35}s` }}>
              <span role="cell">{f}</span><span role="cell" className="w">{w || "missing"}</span><span role="cell" className="ok">{r || "none"}</span>
            </div>
          ))}
        </div>
      </div>
      <div ref={r3} className={`lb-mis-sec ${on3 ? "in" : ""}`}>
        <div className="lb-mis-step"><span>3</span>So the page showed</div>
        <div className="lb-pages">
          <div className="bad"><small>What they saw</small>{RESULTS[h.id].wrong.map((r, k) => <div key={r} style={{ ["--d" as string]: `${0.2 + k * 0.25}s` }}>{r}</div>)}</div>
          <div className="good"><small>What they wanted</small>{RESULTS[h.id].right.map((r, k) => <div key={r} style={{ ["--d" as string]: `${1 + k * 0.25}s` }}>{r}</div>)}</div>
        </div>
        <p className="lb-mis-why">{h.reason}</p>
      </div>
    </div>
  );
}

function How({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  return <>
    <Head t="How search works: one wrong field, one wrong page" l="Follow one search to the results page. Then tap “Read wrong”." />
    <div className="lb-toggle" style={I(2)} role="group" aria-label="Which reading">
      <button aria-pressed={!s.howBad} onClick={() => up({ howBad: false })}>Read right</button>
      <button className="bad" aria-pressed={s.howBad} onClick={() => up({ howBad: true })}>Read wrong</button>
    </div>
    <div key={String(s.howBad)} className="pl-scene lb-howscene" style={I(3)}><LarkHowScene bad={s.howBad} /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0, color: s.howBad ? "var(--red)" : undefined, fontWeight: s.howBad ? 700 : undefined }}>
      {s.howBad ? "One wrong field, and every later step works perfectly on the wrong thing. The page still looks normal." : "The LLM only writes the fields. Find, filter and rank are Ecomz's existing search engine."}
    </p>
    <Misread h={HOW[0]} />
  </>;
}

/** Tiny vector icons for the four mini-eval searches. */
function MeIcon({ k }: { k: number }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    {k === 0 && <><path {...p} d="M6 21h8M10 21v-6l6-6" /><path {...p} d="M13 4l6 2-2 6-6-2z" /><path d="M14 12l1 3" {...p} stroke="#D9A441" /></>}
    {k === 1 && <><path {...p} d="M5 9h14l-1 11H6z" /><path {...p} d="M9 9V7a3 3 0 0 1 6 0v2" /><rect x="10.5" y="12" width="3" height="2" rx=".5" fill="#D9A441" /></>}
    {k === 2 && <><rect {...p} x="3" y="4" width="18" height="11" rx="1.5" /><path {...p} d="M12 15v3M8 21h8M12 18v3" /></>}
    {k === 3 && <><path {...p} d="M2 15V9h10v6M12 11h5l3 3v1H2" /><circle {...p} cx="6.5" cy="16.5" r="2" /><circle {...p} cx="16.5" cy="16.5" r="2" /></>}
  </svg>;
}

/** The mini eval: the fields Ask Ecomz wrote, and what the judge says about each search. */
const JUDGE_RUN: { q: string; fields: [string, string, boolean][]; says: string; cause?: string }[] = [
  { q: "desk lamp warm light dimmable", fields: [["product", "desk lamp", true], ["light", "warm, dimmable", true]], says: "Every field matches what they asked for." },
  { q: "coach purse brown leather crossbody", fields: [["product", "couch", false], ["brand", "none", false], ["colour", "brown", true]], says: "“Coach” is a brand. It read it as “couch”.", cause: "Brand read as a word" },
  { q: "lg c4 55 inch wall mount", fields: [["product", "TV wall mount", true], ["fits", "LG C4 55 inch", true]], says: "They want the mount, not the TV. Right." },
  { q: "used toyota tacoma under 80k miles", fields: [["model", "Toyota Tacoma", true], ["price max", "$80,000", false]], says: "“80k miles” is mileage, not a price.", cause: "Number misread" },
];
/** Per search: show it, inspect each field, the judge speaks, the stamp, a short hold. */
const JUDGE_SEQ = JUDGE_RUN.flatMap((x, i) => Array.from({ length: x.fields.length + 4 }, (_, r) => ({ i, r })));

/** The LLM judge: a small robot that inspects and gives a verdict. */
function JudgeBot({ mood }: { mood: "idle" | "look" | "ok" | "no" }) {
  return (
    <svg className={`bot ${mood}`} width="64" height="70" viewBox="0 0 64 70" aria-hidden="true">
      <path d="M32 4v8" stroke="#1E2A44" strokeWidth="2.5" strokeLinecap="round" /><circle cx="32" cy="4" r="3.5" className="ant" />
      <rect x="8" y="12" width="48" height="38" rx="12" fill="#1E2A44" />
      <rect x="14" y="19" width="36" height="22" rx="8" fill="#FFFBF3" />
      <g className="eyes"><circle cx="25" cy="29" r="3.6" fill="#1E2A44" /><circle cx="39" cy="29" r="3.6" fill="#1E2A44" /></g>
      <path className="mouth" d={mood === "no" ? "M26 37 q6 -4 12 0" : "M26 35 q6 4 12 0"} fill="none" stroke={mood === "no" ? "#A8323E" : "#1E2A44"} strokeWidth="2" strokeLinecap="round" />
      <rect x="20" y="52" width="24" height="12" rx="4" fill="#C2703F" />
      <text x="32" y="61" textAnchor="middle" fontSize="7" fontWeight="800" fill="#FFFBF3" fontFamily="Inter, sans-serif">JUDGE</text>
    </svg>
  );
}

/** Run the eval: the LLM judge inspects each field Ask Ecomz wrote, explains what broke, and names the root cause. */
function MiniEval({ ran, run, pct }: { ran: boolean; run: () => void; pct: number }) {
  const [t, setT] = useState(-1);
  const END = JUDGE_SEQ.length;
  useEffect(() => {
    if (!ran) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setT(END); return; }
    setT(0);
    const id = setInterval(() => setT((x) => (x >= END ? (clearInterval(id), x) : x + 1)), 750);
    return () => clearInterval(id);
  }, [ran, END]);
  const done = t >= END;
  useEffect(() => { if (ran && done) toBottom(); }, [ran, done]);
  const cur = !ran || t < 0 ? { i: 0, r: 0 } : done ? null : JUDGE_SEQ[t];
  const it = cur ? JUDGE_RUN[cur.i] : null, n = it?.fields.length ?? 0;
  // r: 0 shown · 1..n inspecting field r-1 · n+1 judge speaks · n+2 stamp · n+3 hold
  const inspecting = !!cur && ran && cur.r >= 1 && cur.r <= n ? cur.r - 1 : -1;
  const speaks = !!cur && ran && cur.r >= n + 1, stamp = !!cur && ran && cur.r >= n + 2;
  const finished = done ? JUDGE_RUN.length : cur ? cur.i + (stamp ? 1 : 0) : 0;
  const mood = !ran || !cur ? "idle" : stamp || speaks ? (it?.cause ? "no" : "ok") : inspecting >= 0 ? "look" : "idle";
  const pass = JUDGE_RUN.filter((x) => !x.cause).length;
  return (
    <div className={`pl-card lb-jd ${ran ? "run" : ""}`} style={I(5)}>
      <div className="top">
        <Label style={{ marginBottom: 0 }}>TRY IT · RUN THE LLM JUDGE</Label>
        <div className="dots" aria-hidden="true">{JUDGE_RUN.map((x, k) => <i key={k} className={k < finished ? (x.cause ? "no" : "ok") : cur && k === cur.i ? "now" : ""} />)}</div>
      </div>
      {/* Every example sits in the same grid cell; the finished versions of the others stay invisible,
          so the card keeps the height of the tallest one and the page never jumps while the judge runs. */}
      {!done && (
        <div className="items">
          {JUDGE_RUN.map((x, k) => {
            const live = !!cur && k === cur.i;
            const sp = live ? speaks : true, st = live ? stamp : true;
            return (
              <div key={live ? `live-${k}` : `ghost-${k}`} className={`item ${live ? "" : "ghost"}`} aria-hidden={!live}>
                <div className="q"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg>{x.q}</div>
                <div className="flow" aria-hidden="true">↓ Ask Ecomz wrote</div>
                <div className="stage">
                  <div className="out">
                    {x.fields.map(([f, v, ok], j) => {
                      const seen = live ? ran && (cur.r > j + 1 || speaks) : false;
                      return (
                        <div key={f} className={`fld ${live && inspecting === j ? "look" : ""} ${seen ? (ok ? "ok" : "no") : ""}`}>
                          <small>{f}</small><b>{v}</b>
                          {live && inspecting === j && <span className="lens" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C2703F" strokeWidth="2.4" strokeLinecap="round"><circle cx="10" cy="10" r="6.5" fill="rgba(245,207,107,.35)" /><path d="M15 15 21 21" /></svg></span>}
                          {seen && <i className="mk">{ok ? "✓" : "✕"}</i>}
                        </div>
                      );
                    })}
                  </div>
                  <div className="judge">{live ? <JudgeBot mood={mood} /> : null}</div>
                </div>
                <div className={`say ${x.cause ? "no" : "ok"} ${sp ? "" : "wait"}`}>{x.says}</div>
                <div className={`vd ${x.cause ? "no" : "ok"} ${st ? "" : "wait"}`}><b>{x.cause ? "✕ Fail" : "✓ Pass"}</b>{x.cause && <span>Root cause: <em>{x.cause}</em></span>}</div>
              </div>
            );
          })}
        </div>
      )}
      {!ran && <button className="lb-run" onClick={run}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor" /></svg> Run the judge</button>}
      {done && (
        <div className="sum" aria-live="polite">
          <div className="line"><span className="track"><i style={{ width: `${(pass / JUDGE_RUN.length) * 100}%` }} /></span><b>{pass}/{JUDGE_RUN.length} pass</b></div>
          <ul className="res">{JUDGE_RUN.map((x) => <li key={x.q} className={x.cause ? "no" : "ok"}><span>{x.q}</span><b>{x.cause ? `✕ ${x.cause}` : "✓ Pass"}</b></li>)}</ul>
          <p>On all 500 searches the judge says <b>{pct}% right</b>, and groups every failure by its root cause.</p>
        </div>
      )}
    </div>
  );
}

function Evals({ ran, run }: { ran: boolean; run: () => void }) {
  const pct = Math.round(DASH.right * 100);
  return <>
    <Head t="An eval checks every output, on every release" l="An LLM judge reads each answer, finds what broke, and names why." />
    <div className="pl-scene" style={I(3)}><EvalScene right={DASH.right} /></div>
    <MiniEval ran={ran} run={run} pct={pct} />
  </>;
}

/** Vector icons for the four steps: read, define, automate, decide. */
function StepIcon({ k }: { k: number }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
    {k === 0 && <><rect {...p} x="4" y="3" width="11" height="15" rx="1.5" /><path {...p} d="M7 7h5M7 10h5M7 13h3" /><circle {...p} cx="16" cy="16" r="3.2" /><path {...p} d="M18.4 18.4 21 21" /></>}
    {k === 1 && <><path {...p} d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" /><path {...p} d="M11 15l2 2 4-4" /></>}
    {k === 2 && <><rect {...p} x="5" y="8" width="14" height="11" rx="3" /><path {...p} d="M12 8V5M10 4h4" /><circle cx="9.5" cy="13" r="1.3" fill="currentColor" /><circle cx="14.5" cy="13" r="1.3" fill="currentColor" /><path {...p} d="M9.5 16.5h5M3 12v3M21 12v3" /></>}
    {k === 3 && <><path {...p} d="M5 21V4" /><path {...p} d="M5 4h12l-2.5 4L17 12H5" /><path {...p} d="M14 18l2 2 4-4" /></>}
  </svg>;
}

function EvalDo() {
  const [ref, on] = useInView<HTMLOListElement>();
  let n = 0;
  return <>
    <Head t="How it's done: four steps, one eval" l="Each step ends with something you hand in." />
    <ol ref={ref} className={`lb-sf ${on ? "in" : ""}`} style={I(3)} aria-label="The four steps">
      {EVAL_ACTS.map((a, k) => (
        <li key={a.act} className={k === 0 ? "now" : ""} style={{ ["--d" as string]: `${k * 0.7}s` }}>
          <span className="ic"><StepIcon k={k} /></span>
          <div className="tx">
            <div className="h"><span>Step {a.act}</span><b>{a.name}</b>{k === 0 && <em>You start here</em>}</div>
            <div className="sk">{a.words.map((x) => <i key={x}><u>{++n}</u>{x}</i>)}</div>
            <div className="out">→ {a.out}</div>
          </div>
        </li>
      ))}
      <li className="loop" style={{ ["--d" as string]: `${EVAL_ACTS.length * 0.7}s` }}>
        <span className="ic"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" /></svg></span>
        <div className="tx"><b>Run it again on every release</b></div>
      </li>
    </ol>
  </>;
}

/** Three worked examples: a brand mix-up and a misread number, walked the Round 0 way (page → layers → mistake), then one where nothing broke. */
const WP = DATA.workedPass;
const WORKED = [
  { query: HOOK[0].query, group: HOOK[0].group, v: HOOK[0].wrong, right: HOOK[0].right as View | undefined, look: "TWO THINGS LOOK WRONG",
    notes: [["Brand", "missing. “Coach” is a handbag brand."], ["Product type", "couch, not a crossbody bag."]],
    flow: R0_WORKED[0], ok: false, cause: "Brand mix-up", why: "The model read the brand “Coach” as the word “couch”. The wrong product type follows from that. Count the first cause once: fixing it fixes both." },
  { query: HOOK[3].query, group: HOOK[3].group, v: { ...HOOK[3].wrong, fields: HOOK[3].wrong.fields.map(([k, x]) => [k, k === "price max" ? "$20,000" : x] as [string, string]) }, right: HOOK[3].right as View | undefined, look: "ONE THING LOOKS WRONG",
    notes: [["Price max", "$20,000. The shopper typed “under 2k”, which means $2,000."]],
    flow: R0_WORKED[1], ok: false, cause: "Number misread", why: "The number got the wrong size: “2k” became $20,000, not $2,000. Jerseys the shopper can't afford stay on the page next to the ones they can. Everything else in the output is right, so this is the first and only cause." },
  { query: WP.query, group: WP.group, v: WP.out, right: undefined as View | undefined, look: "CHECK EACH FIELD",
    notes: WP.out.fields.map(([k, v]) => [k.charAt(0).toUpperCase() + k.slice(1), `${v} ✓`]),
    flow: undefined, ok: true, cause: "Nothing broke", why: "Every field matches the words. The product is the brush heads, and the Oral-B toothbrush is what they fit, not what they're buying. Saying “nothing broke” when it's true is a skill too: passes tell you how often the model is right." },
];

/** Round 0-style examples have four steps; the field-only one has three. */
const wSteps = (wi: number) => (WORKED[wi].flow ? WORKED_STEPS : 3);
const wJump = (wi: number, shown: number) => !!WORKED[wi].flow && workedPhase(shown + 1) !== workedPhase(shown);
const wNext = (wi: number, shown: number) => !WORKED[wi].flow ? "Next step" : shown === 1 ? "Mark the wrong products" : shown === 2 ? "Open the layers" : "Name the mistake";

function Worked({ shown, wi }: { shown: number; wi: number }) {
  const w = WORKED[wi];
  if (w.flow) {
    const ph = workedPhase(shown);
    return <>
      <Head t={`Watch one: ${ph === 0 ? "what's wrong with these search results?" : ph === 1 ? "which layer broke first?" : "what went wrong in Understand?"}`} l={wi === 0 && ph === 0 ? "The page, then the layers, then the mistake. Just like Round 0." : undefined} />
      <QueryHead query={w.query} />
      <WorkedFlow w={w.flow} shown={shown} v={w.v} right={w.right} look={w.look} notes={w.notes} cause={w.cause} why={w.why} />
    </>;
  }
  return <>
    <Head t={w.ok ? "Watch one: sometimes nothing broke" : "Watch one: find the first mistake"} l="Read each field against the search." />
    <QueryHead query={w.query} />
    <div style={I(3)}><Fields v={w.v} vs={shown >= 2 ? w.right : undefined} /></div>
    {shown >= 2 && <div className="pl-card pl-note" style={{ animation: "plRise .4s both", display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>{w.look}</Label>
      {w.notes.map(([k, v]) => <div key={k}><b>{k}:</b> {v}</div>)}
    </div>}
    {shown >= 3 && <div className={`pl-verdict ${w.ok ? "ok" : "no"}`} style={{ animation: "plRise .4s both" }}>
      <h3><span>{w.ok ? "✓ Verdict: " : "First cause: "}{w.cause}</span></h3>
      <div className="k">WHY</div>
      <p>{w.why}</p>
    </div>}
  </>;
}

/* ───────────────────────── rounds ───────────────────────── */

function Choices({ t, pick, res, set }: { t: LTrace; pick: number | null; res: Result | null; set: (k: number) => void }) {
  return (
    <div className="pl-opts col">
      {t.options.map((c, k) => {
        const ok = !!res && k === res.answer, no = !!res && k === pick && !res.right;
        return <button key={c} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={pick === k} disabled={!!res} onClick={() => set(k)}>{ok ? "✓ " : no ? "✕ " : ""}{c}</button>;
      })}
    </div>
  );
}

/** "Pick every wrong part": tap to toggle; after checking, wrong parts are marked and missed or extra picks shown. */
function MultiChoices({ options, picks, res, set }: { options: string[]; picks: number[]; res: Result | null; set: (p: number[]) => void }) {
  return (
    <div className="pl-opts col lb-multi" role="group" aria-label="Pick every part that's wrong">
      {options.map((c, k) => {
        const on = picks.includes(k), bad = !!res?.answers?.includes(k);
        const cls = !res ? "" : bad ? (on ? "ok" : "miss") : on ? "no" : "";
        return <button key={c} className={`pl-opt ${cls}`} aria-pressed={on} disabled={!!res} onClick={() => set(on ? picks.filter((x) => x !== k) : [...picks, k])}>
          <span className="box" aria-hidden="true">{on ? "✓" : ""}</span>{c}{res && bad && <em>{on ? "wrong part, found" : "wrong part, missed"}</em>}{res && !bad && on && <em>this one was fine</em>}
        </button>;
      })}
    </div>
  );
}

const streakOf = (s: State) => {
  let n = 0;
  for (const t of roundOf(2)) { const r = s.ans[t.id]?.res; if (!r) break; n = r.right ? n + 1 : 0; }
  return n;
};

function Round({ n, i, t, a, setA, s }: { n: 1 | 2; i: number; t: LTrace; a: Ans; setA: (p: Partial<Ans>) => void; s: State }) {
  const info = ROUNDS[n - 1], total = roundOf(n).length, streak = n === 2 ? streakOf(s) : 0, m = MULTI[t.id];
  return <>
    {i === 0 && !a.res && <p className="lb-rintro" style={I(1)}><b>{info.blurb}</b> {info.rule}</p>}
    {i === Math.floor(total / 2) && !a.res && <p className="lb-rintro" style={I(1)}><span aria-hidden="true">{n === 1 ? "💪" : "🔍"}</span> <b>Halfway.</b> {n === 1 ? "This is the part most teams skip." : "Each one you read makes your Step 3 judge better."}</p>}
    <div className="lb-qhead" style={I(1)}>
      <h1 className="pl-h1" style={{ fontSize: 22, margin: 0 }}>{m ? "Which parts are wrong?" : "What broke first?"}</h1>
      <span className="lb-count" aria-label={`Search ${i + 1} of ${total}`}>{n === 2 && streak > 1 && <b className="pl-streak"><Flame /> {streak}</b>}{i + 1}<small>/{total}</small></span>
    </div>
    <QueryHead query={t.query} english={t.out.english} lang={t.out.lang} />
    <div style={I(3)}><Fields v={t.out} vs={a.res?.correct} /></div>
    {t.broken && !a.res && <p className="pl-note" style={{ ...I(3), margin: 0, color: "var(--muted)" }}>The search engine expects JSON: double quotes, null and false.</p>}
    {m && <div className="lb-multitag" style={I(3)}><b>{m.wrong} of these 4 are wrong.</b> Pick all that apply.</div>}
    <div style={I(4)}>{m
      ? <MultiChoices options={m.options} picks={a.picks ?? []} res={a.res} set={(p) => setA({ picks: p })} />
      : <Choices t={t} pick={a.pick} res={a.res} set={(k) => setA({ pick: k })} />}</div>
    {a.res && <>
      <div className={`pl-verdict ${a.res.right ? "ok" : "no"}`}>
        <h3><span>{m ? (a.res.right ? `✓ Right: all ${m.wrong} found` : "✕ Not quite") : <>{a.res.right ? "✓ Right: " : "✕ Not quite. It was "}{a.res.answerName}</>}</span><span className="pl-pts">{a.res.points > 0 ? "+" : ""}{a.res.points}</span></h3>
        {m && a.res.multiWhy && <><div className="k">THE WRONG PARTS</div><p>{a.res.multiWhy}</p><div className="k">FIRST CAUSE</div><p><b>{a.res.answerName}.</b></p></>}
        <div className="k">THE EXPERTS&apos; READING</div><p>{a.res.why}</p>
        <div className="k">THE RULE</div><p>{a.res.rule}</p>
        {a.res.metric && <><div className="k">CAUGHT BY THE METRIC</div><p>{a.res.metric}</p></>}
      </div>
      {!t.broken && a.res.answerName !== "Nothing broke" && <Fields v={a.res.correct} vs={t.out} mode="gold" label="THE RIGHT READING" />}
    </>}
  </>;
}

const pilesOf = (rs: Result[]) => {
  const m = new Map<string, number>();
  rs.forEach((r) => m.set(r.answerName, (m.get(r.answerName) ?? 0) + 1));
  return [...m.entries()].sort((x, y) => (x[0] === "Nothing broke" ? 1 : y[0] === "Nothing broke" ? -1 : y[1] - x[1])).map(([name, n]) => ({ name: name === "Nothing broke" ? "Passed" : name, n, pass: name === "Nothing broke" }));
};

const RECAP: Record<1 | 2, string[]> = {
  1: [
    "Read each field against the words typed.",
    "Stop at the first mistake. Count it once.",
    "“Nothing broke” is a real answer.",
  ],
  2: [
    "Real data has noise, broken outputs and passes.",
    "Several wrong parts usually share one first cause.",
    "Some calls are close. Two people can disagree.",
  ],
};

function RoundBreak({ n, s }: { n: 1 | 2; s: State }) {
  const rs = roundOf(n).map((t) => s.ans[t.id]?.res).filter(Boolean) as Result[];
  const right = rs.filter((r) => r.right).length;
  const kinds = pilesOf(rs).filter((p) => !p.pass).length;
  const fresh = n === 1 ? CONCEPTS.filter((c) => c.act === 1 && c.at === "b1") : [];
  return <>
    <BreakHead t={rs.length ? `Round ${n} done: ${right} of ${rs.length} right` : `Round ${n} done`} />
    {rs.length > 0 && <div className="pl-card soft" style={I(3)}>
      <Label>BY FIRST MISTAKE</Label>
      <PileDrop piles={pilesOf(rs)} />
      <p className="pl-note" style={{ margin: "6px 0 0", color: "var(--muted)" }}>{kinds} different first mistakes. One fix never covers them all.</p>
    </div>}
    <Learned items={RECAP[n]} />
    {fresh.map((c) => <div key={c.id} style={I(6)}><ConceptCard c={c} fresh /></div>)}
  </>;
}

const STEPS4 = ["List what they asked for", "Find each in the fields", "Look for extras", "Name the first break"];

/** "Same mistakes, new names": one mistake at a time, Ecomz beside another app, cycling on its own. */
function SameSwap() {
  const [k, setK] = useState(0);
  const [ref, on] = useInView<HTMLDivElement>();
  useEffect(() => {
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setK((x) => (x + 1) % SAME_MISTAKES.length), 2800);
    return () => clearInterval(t);
  }, [on]);
  const m = SAME_MISTAKES[k];
  return (
    <div ref={ref} className="lb-swap" style={I(5)}>
      <div key={k} className="card" aria-live="polite">
        <b>{m.name}</b>
        <span><AppIcon k="shop" size={22} />{m.ecomz}</span>
        <span><AppIcon k={m.app} size={22} />{m.other}</span>
      </div>
      <div className="sw-dots" role="group" aria-label="Pick a mistake">{SAME_MISTAKES.map((x, j) => <button key={x.name} aria-label={x.name} aria-pressed={j === k} onClick={() => setK(j)} />)}</div>
    </div>
  );
}

const PAIR = ["#F8E3A6", "#F4CDB6", "#D3E8D6", "#DCD3F2", "#DCE6F6"];
/** The sentence with each asked-for phrase marked in its pair colour. */
function Marked({ said, words }: { said: string; words: string[] }) {
  const out: React.ReactNode[] = []; let rest = said, k = 0;
  words.forEach((w, i) => { const at = rest.toLowerCase().indexOf(w.toLowerCase()); if (at < 0) return;
    if (at) out.push(<span key={k++}>{rest.slice(0, at)}</span>);
    out.push(<mark key={k++} style={{ background: PAIR[i % PAIR.length], animationDelay: `${i * 90}ms` }}>{rest.slice(at, at + w.length)}</mark>);
    rest = rest.slice(at + w.length); });
  if (rest) out.push(<span key={k++}>{rest}</span>);
  return <>{out}</>;
}

function Transfer({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const x = APPS[s.app] ?? APPS[0], br = APP_BREAK[x.k];
  return <>
    <Head t="Same job, every app" l="A sentence becomes fields, then the app acts. The job is called query understanding." />
    <div className="sj-tabs" role="tablist" aria-label="Pick an app" style={I(2)}>
      {APPS.map((a, k) => <button key={a.k} role="tab" aria-selected={s.app === k} className={s.app === k ? "on" : ""} onClick={() => up({ app: k })}><AppIcon k={a.k} size={22} /><span>{a.app.split(" ")[0]}</span></button>)}
    </div>
    <div key={x.k} className="sj-card" style={I(3)}>
      <div className="said"><small>They type</small><p>“<Marked said={x.said} words={x.asked.map(([w]) => w)} />”</p></div>
      <div className="llm" aria-hidden="true"><i /><b>LLM</b><i /></div>
      <div className="fields"><small>It writes</small>
        <div>{x.asked.map(([w, fl], i) => { const [k, v] = fl.split(": "); return <span key={w} style={{ background: PAIR[i % PAIR.length], animationDelay: `${.25 + i * .12}s` }}><em>{k}</em>{v}</span>; })}</div>
      </div>
      <div className="act"><AppIcon k={x.k} size={18} /><span>Then it <b>{x.then.charAt(0).toLowerCase() + x.then.slice(1)}</b></span></div>
    </div>
    <div key={"b" + x.k} className="sj-break" style={I(4)}>
      <span className="tg">{br.tag}</span><p><b>What breaks:</b> {br.what}</p>
    </div>
    <p className="sj-foot" style={I(5)}>Same mistakes as Ecomz, new names. Your tags still work.</p>
  </>;
}

/** Header for "Your turn: three new apps": which app this is, and (first screen only) how it works. */
function XHead({ i, ph, a }: { i: number; ph: number; a: R0Ans }) {
  const x = XAPPS[i] ?? XAPPS[0];
  return <>
    {i === 0 && ph === 0 && !a.items && <p className="lb-rintro" style={I(0)}><b>Your turn: three new apps.</b> Same steps as Round 0. Nothing here is about shopping.</p>}
    <div className="lb-xapp" style={I(0)}><AppIcon k={x.k} size={30} /><b>{x.app}</b><span>A new app</span></div>
    {ph === 2 && <ol className="lb-four2" style={I(0)} aria-label="Read it in four steps">{STEPS4.map((t, k) => <li key={t}><span>{k + 1}</span>{t}</li>)}</ol>}
  </>;
}

function End({ s }: { s: State }) {
  const rs = TRACES.map((t) => s.ans[t.id]?.res).filter(Boolean) as Result[];
  const score = rs.filter((r) => r.right).length;
  const r2 = roundOf(2).filter((t) => s.ans[t.id]?.res?.right).length;
  const reader = score >= 22 && r2 >= 11;
  const cards = CONCEPTS.filter((c) => c.act === 1);
  return <>
    <Head t={reader ? "Step 1 done: you can read an output" : "Step 1 done: nearly there"} />
    <div className="pl-card" style={{ ...I(3), display: "flex", gap: 14, alignItems: "center" }}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={reader ? "var(--green)" : "var(--blue)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / TRACES.length) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--navy)">{score}/{TRACES.length}</text>
      </svg>
      <div>
        <Label>RANK</Label>
        <div style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 600 }}>{reader ? "Output Reader" : "Output Reader in training"}</div>
        {!reader && <div className="pl-note" style={{ color: "var(--muted)" }}>The rank needs 22 of 30, and 11 of 15 in Round 2.</div>}
      </div>
    </div>
    {rs.length > 0 && <div className="pl-card soft" style={I(4)}>
      <Label>EVERY SEARCH YOU READ</Label>
      <PileDrop piles={pilesOf(rs)} />
    </div>}
    <Label style={{ ...I(5), marginBottom: -6 }}>YOU CAN NOW</Label>
    <Learned i={5} items={["Read an output field by field.", "Name the first cause, once.", "Do it in any app that turns a sentence into fields."]} />
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <p className="pl-note" style={{ ...I(8), margin: 0 }}><b>Try at work:</b> read 20 of your model&apos;s outputs with a teammate.</p>
    <Link href="/play/ask-larkbay/act-2" className="pl-node" style={{ ...I(9), textDecoration: "none", color: "inherit" }}>
      <span className="pl-ico" style={{ background: "var(--sage)" }}><Arrow /></span>
      <div><b>Next · Step 2: Define</b><small>Turn mistakes into metrics and guidelines.</small></div>
      <span />
    </Link>
  </>;
}
