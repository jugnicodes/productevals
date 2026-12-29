"use client";
/**
 * Act 1 of case 13-0201 (Ask Ecomz, US search): "Read".
 * The case: your job → why natural-language search is hard → why an LLM → how search works → why it's critical →
 * why evals → how evals work → your plan. Get ready: why read outputs by hand → worked example.
 * Round 0 (10 searches end to end: the page → which layer broke → what went wrong) → break →
 * Round 1 (15 searches) → break + recap → round 2 (15 from the data, three of them "pick every wrong part") → break + recap → transfer check → result.
 * Answers are graded on the server (/api/play/larkbay/act1). Progress is kept in localStorage.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { APPROACHES, APPS, SAME_MISTAKES, TREND, MULTI, CHECKERS, CHECKS, EVAL_ACTS, EXAM, HOOK, MINI_EVAL, LEADERS, LENGTHS, RESULTS, ROUNDS, TRACES, TRAPS } from "@/content/play/larkbay/act1";
import { CONCEPTS, DASH, DATA, type LTrace, type View } from "@/content/play/larkbay/shared";
import { Confetti, FloatPts, FxButton, Roll } from "./fx";
import { Arrow, ConceptCard, Cta, Flame, Head, I, Label, Replayable } from "./kit";
import { BreakNudge, Fields, Nudge, QueryHead, ThinkCard } from "./larkbay-kit";
import { AppIcon, PatternScene, CoachScene, GaugesScene, LarkHowScene, LeaderAvatar, ApproachArt, ByEyeScene, EvalScene, LoudQuietScene, SwapScene, PileDrop, ReadScene, TrapIcon } from "./larkbay-scenes";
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
  { id: "critical", label: "Why it's critical", part: "The case" },
  { id: "whyevals", label: "Why evals", part: "The case" },
  { id: "evals", label: "What an eval is", part: "The case" },
  { id: "evaldo", label: "How it's done · your part", part: "The case" },
  { id: "traces", label: "Read outputs yourself", part: "Get ready" },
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
const STORE = "evals-play:larkbay-act1:v3";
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
    try { const v = localStorage.getItem(STORE); if (v) { const p = { ...fresh(), ...JSON.parse(v) } as State; if (p.step > 0) setSaved(p); } } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded && !saved) try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {} }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const scrollTop = () => top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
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
      setFx({ k: Date.now(), pts: res.points, ok: res.right });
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
    try { const res = await post<Result>(multi ? { id: cur.id, picks: a.picks } : { id: cur.id, pick: a.pick }); setA({ res }); setFx({ k: Date.now(), pts: res.points, ok: res.right }); }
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
    {screen === "job" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (step {saved.step + 1} of {SCREENS.length})</button>}
    {screen === "hard" && <Cta onClick={next}>Why an LLM</Cta>}
    {screen === "llm" && <Cta onClick={next}>See how search works</Cta>}
    {screen === "how" && <Cta onClick={next} disabled={s.seen.length < 2}>{s.seen.length < 2 ? "Try another search below first" : "Why it's critical"}</Cta>}
    {screen === "critical" && <Cta onClick={next}>Why evals</Cta>}
    {screen === "whyevals" && <Cta onClick={next}>What an eval is</Cta>}
    {screen === "evals" && <Cta onClick={next}>How it&apos;s done, and your part</Cta>}
    {screen === "evaldo" && <Cta onClick={next}>Get ready</Cta>}
    {screen === "traces" && <Cta onClick={next}>Why it’s worth it</Cta>}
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
    {screen === "b0" && <Cta onClick={next}>I&apos;m back · start round 1</Cta>}
    {round > 0 && cur && (!a.res
      ? <Cta onClick={lock} disabled={!ready || busy} className={ready ? "go" : ""}>{busy ? "Checking…" : !ready ? (multi ? "Pick every wrong part" : "Pick what broke first") : "Check my answer"}</Cta>
      : <Cta onClick={nextTrace}>{last ? `Finish round ${round}` : "Next search"}</Cta>)}
    {screen === "b1" && <Cta onClick={next}>I&apos;m back · start round 2</Cta>}
    {screen === "b2" && <Cta onClick={next}>I&apos;m back · one more idea</Cta>}
    {screen === "transfer" && <Cta onClick={next}>Try it on three new apps</Cta>}
    {screen === "end" && <>
      <Link href="/play/ask-larkbay/act-2" className="pl-btn"><span className="pl-btn-in">Next: Act 2, Define <Arrow /></span></Link>
      <FxButton className="ghost" onClick={restart}>Replay act 1</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link" onClick={() => {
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
      mini={<><span>Launch on hold</span><span>Eval Sense {pts}</span></>} cta={cta}>
      <div key={screen + (cur?.id ?? "") + (screen === "worked" ? s.wi : "") + (c0 ? c0.id + lph : "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "job" && <Job />}
        {screen === "hard" && <Hard s={s} up={up} />}
        {screen === "llm" && <Llm />}
        {screen === "how" && <How s={s} up={up} />}
        {screen === "critical" && <Critical />}
        {screen === "whyevals" && <WhyEvals />}
        {screen === "evals" && <Evals ran={s.ran} run={() => up({ ran: true })} />}
        {screen === "evaldo" && <EvalDo />}
        {screen === "traces" && <ByHand />}
        {screen === "byeye" && <ByEye />}
        {screen === "worked" && <Worked shown={s.worked} wi={s.wi} />}
        {c0 && isX && <XHead i={li} ph={lph} a={a0} />}
        {c0 && <Round0 i={li} ph={lph} c={c0} a={a0} set={set0} total={lst!.length} intro={!isX} />}
        {screen === "b0" && <Round0Break ans={s.r0} />}
        {round > 0 && cur && <Round n={round as 1 | 2} i={s.ri[round as 1 | 2]} t={cur} a={a} setA={setA} s={s} />}
        {screen === "b1" && <RoundBreak n={1} s={s} />}
        {screen === "b2" && <RoundBreak n={2} s={s} />}
        {screen === "transfer" && <Transfer s={s} up={up} />}
        {screen === "end" && <End s={s} pts={pts} />}
        {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
      </div>
    </Shell>
  );
}

/* ───────────────────────── the brief ───────────────────────── */

function Job() {
  return <>
    <Head k="Case 13-0201 · Ask Ecomz" t="Problem statement" l="You're the AI PM for search at Ecomz, a US marketplace that sells everything from sneakers to spark plugs, with about 2 million searches a week." />
    <div className="lb-brief" style={I(3)}>
      <div><Label style={{ marginBottom: 2 }}>THE PRODUCT</Label>
        Ask Ecomz lets shoppers <mark className="lb-hl">search the way they talk</mark>: whole sentences with limits (“under $700”), exceptions (“no memory foam”) and things a product must fit (“for a 2014 Honda Accord”).</div>
      <div><Label style={{ marginBottom: 4 }}>HOW IT WORKS</Label>
        <ol className="lb-how3">
          <li><span><b>The shopper types</b> a sentence, the way they&apos;d ask a store clerk.</span></li>
          <li><span><b>An LLM reads it</b> and fills in <mark className="lb-hl">17 fields</mark>: product, brand, model, price limit, exclusions and more.</span></li>
          <li><span><b>The search engine</b> Ecomz already had finds, filters and ranks products using those fields.</span></li>
        </ol></div>
      <div><Label style={{ marginBottom: 2 }}>THE PROBLEM</Label>
        The dashboard says <mark className="lb-hl">{Math.round(DASH.readable * 1000) / 10}%</mark> of outputs are fine. Experts who checked by hand found only <mark className="lb-hl red">{Math.round(DASH.right * 100)}% right</mark>. When the LLM misreads a search, the page still looks tidy, so <b>nobody notices</b>.</div>
    </div>
    <div className="pl-scene" style={I(4)}><CoachScene /></div>
    <div className="pl-query" style={I(4)}>coach purse outlet brown leather crossbody</div>
    <p className="pl-note" style={{ ...I(5), margin: 0 }}>The shopper wants a Coach bag. The model understood a <b>couch</b>, and every step after it faithfully showed sofas.</p>
    <div className="pl-card pl-note" style={{ ...I(5), display: "grid", gap: 4 }}>
      <Label style={{ marginBottom: 0 }}>THE ASK</Label>
      <div>Leadership has put the launch <mark className="lb-hl">on hold</mark> until someone can answer three questions: <b>how often</b> is it wrong, <b>how bad</b> are the mistakes, and <b>is it safe to ship</b>? That someone is you.</div>
    </div>
    <div className="pl-card soft" style={{ ...I(6), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>WHAT YOU&apos;LL HAND IN, OVER FOUR ACTS</Label>
      {[["1", "Read", "Find the first mistake in real outputs."], ["2", "Guidelines and metrics", "So any reviewer gives the same verdict."], ["3", "An LLM judge", "Checked against expert verdicts."], ["4", "A launch call", "With gates and a plan to turn it off."]].map(([k, t, d]) => (
        <div key={k} className="pl-step"><b>{k}</b><div><strong>{t}</strong><span>{d}</span></div></div>
      ))}
    </div>
    <p className="pl-note" style={{ ...I(7), margin: 0, color: "var(--muted)", fontSize: 12 }}>Ecomz is invented for teaching. The 500 searches, outputs and expert verdicts are realistic and come from the case data.</p>
  </>;
}

function Hard({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const t = TRAPS[s.trap], total = LENGTHS.reduce((x, l) => x + l.n, 0), long = total - LENGTHS[0].n, pct = Math.round((long / total) * 100);
  const pick = (k: number) => up({ trap: k, traps: s.traps.includes(k) ? s.traps : [...s.traps, k] });
  return <>
    <Head k="Why natural-language search is hard" t="Shoppers have started talking to search" l="Search used to mean typing two or three keywords. Now people describe what they want in full sentences, and expect the store to understand." />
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
    <h2 className="lb-h2" style={I(4)}>Ecomz sees the same</h2>
    <div className="lb-len" style={I(4)} role="img" aria-label={`Of ${total} Ecomz test searches, ${100 - pct}% are 1 to 3 words and ${pct}% are 4 words or more.`}>
      <div className="bar"><i className="short" style={{ width: `${100 - pct}%` }} /><i className="long" style={{ width: `${pct}%` }} /></div>
      <div className="keys">
        <div><b>{100 - pct}%</b><span>1 to 3 words</span><q>carhartt beanie</q></div>
        <div className="r"><b>{pct}%</b><span>4 words or more</span><q>queen mattress firm, under $700, no memory foam</q></div>
      </div>
      <small className="src">Ecomz&apos;s {total} test searches</small>
    </div>
    <h2 className="lb-h2" style={I(5)}>Why it&apos;s hard</h2>
    <p className="pl-note" style={{ ...I(5), margin: "-6px 0 0", color: "var(--muted)" }}>A sentence carries meaning that single words don&apos;t. Six things trip search up. Tap each one ({s.traps.length} of 6 seen).</p>
    <div className="lb-traps" style={I(5)} role="group" aria-label="Pick a challenge">
      {TRAPS.map((x, k) => <button key={x.k} aria-pressed={s.trap === k} className={s.traps.includes(k) ? "seen" : ""} onClick={() => pick(k)}><TrapIcon k={x.k} /><span>{x.name}</span></button>)}
    </div>
    <div key={t.k} className="lb-trap" style={{ animation: "plRise .35s both" }}>
      <div className="q">“{t.query}”</div>
      <div className="row no"><span>Keyword search</span>{t.keyword}</div>
      <div className="row ok"><span>Should understand</span>{t.needs}</div>
    </div>
    <p className="pl-note" style={{ ...I(6), margin: 0, color: "var(--muted)", fontSize: 12.5 }}>And stores already struggle: <b style={{ color: "var(--navy)" }}>39%</b> of ecommerce sites have trouble with searches that name a feature, and <b style={{ color: "var(--navy)" }}>43%</b> with ones that describe a use (<a href="https://baymard.com/blog/ecommerce-search-query-types" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>Baymard Institute, 2026</a>).</p>
  </>;
}

function Llm() {
  return <>
    <Head k="Why an LLM" t="Read the request, not the words" l="Ecomz had three ways to understand a search. Watch each one handle the same kind of request." />
    <div className="pl-scene" style={I(3)}><ReadScene /></div>
    <h2 className="lb-h2" style={I(4)}>Three ways to understand a search</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>Ecomz could keep matching words, write rules, or let an LLM read the sentence.</p>
    {APPROACHES.map((x, k) => (
      <div key={x.k} className={`lb-opt3 ${x.k === "llm" ? "pick" : ""}`} style={I(4 + k)}>
        <div className="art"><ApproachArt k={x.k as "kw" | "rules" | "llm"} /></div>
        <div className="txt">
          <div className="h"><span className="n">{k + 1}</span><b>{x.name}</b></div>
          <span className="tag">{x.tag}</span>
          <p>{x.how}</p>
          <div className="g">✓ {x.good}</div>
          <div className="b">✕ {x.bad}</div>
        </div>
      </div>
    ))}
    <div className="pl-card" style={{ ...I(7), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>WHY THE PM CHOSE THE LLM</Label>
      <SwapScene />
      <div className="lb-why3">
        <div><span aria-hidden="true">🎯</span><p><b>One small job.</b> Sentence in, 17 fields out. Nothing else in search changes.</p></div>
        <div><span aria-hidden="true">🔍</span><p><b>Easy to check.</b> Each output can be compared field by field with the right answer.</p></div>
        <div><span aria-hidden="true">🗣️</span><p><b>Fits how people talk.</b> Limits, “no”, “fits my car”, other languages, with no new rules to write.</p></div>
      </div>
    </div>
    <div className="pl-card" style={{ ...I(8), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0, color: "var(--red)" }}>THE CATCH</Label>
      <LoudQuietScene />
      <p className="pl-note" style={{ margin: 0 }}>Keyword search fails <b>loudly</b>: a messy page anyone can see is wrong. An LLM fails <b>quietly</b>: a tidy, confident page of the wrong things. You can&apos;t see its mistakes unless you <mark className="lb-hl">measure them</mark>. That&apos;s what this case is about.</p>
    </div>
  </>;
}

function WhyEvals() {
  return <>
    <Head k="Why evals" t="“It looks fine” isn't an answer" l="Leadership needs a number they can trust. Here's how teams usually check a launch, and why each one misses." />
    <div style={{ ...I(3), display: "grid", gap: 8 }}>
      {CHECKS.map((c, k) => (
        <div key={c.k} className="lb-approach" style={{ animation: `plRise .4s ${0.2 + k * 0.12}s both` }}>
          <div className="h"><b>{c.name}</b></div>
          <div style={{ fontStyle: "italic" }}>{c.says}</div>
          <div className="b">✕ {c.miss}</div>
        </div>
      ))}
    </div>
    <div className="pl-scene" style={I(4)}><IcebergScene /></div>
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)", display: "grid", gap: 4 }}>
      <Label style={{ color: "var(--green)", marginBottom: 0 }}>AN EVAL INSTEAD</Label>
      <div>The same 500 real searches, checked the same way, on every release. It turns “seems fine” into “{Math.round(DASH.right * 100)}% right, and here are the mistakes that hurt most”.</div>
      <div>That number is what unblocks the launch, and what tells you if the next release got better or worse.</div>
    </div>
    <Nudge icon="📌">A demo shows what you thought to try. An eval shows what shoppers actually do. Leadership can sign off on the second one.</Nudge>
  </>;
}

const FLOW = [
  { t: "Read outputs by hand", d: "One by one. Name the first mistake in each, and the passes.", act: "Act 1" },
  { t: "Name and count the mistakes", d: "Group them by the fix. Write metrics a team can apply.", act: "Act 2" },
  { t: "Automate the checks", d: "Code for rules, an LLM judge for meaning. Test the judge against experts.", act: "Act 3" },
  { t: "Gate the launch", d: "Rules every release must pass before it ships.", act: "Act 4" },
];
function EvalFlow() {
  return (
    <div className="lb-flowwrap" style={I(3)}>
      <ol className="lb-flow" aria-label="How evals get built, in four stages">
        {FLOW.map((f, k) => (
          <li key={f.t} className={k === 0 ? "here" : ""} style={{ animationDelay: `${0.15 + k * 0.12}s` }}>
            <span className="dot" aria-hidden="true">{k + 1}</span>
            <div className="txt"><b>{f.t}</b><small>{f.d}</small></div>
            <span className="act">{k === 0 ? "You are here" : f.act}</span>
          </li>
        ))}
      </ol>
      <div className="lb-flowloop"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4" /></svg>After launch, new searches arrive. Read a fresh batch and the loop starts again.</div>
    </div>
  );
}

function ByEye() {
  return <>
    <Head k="Before you start" t="Yes, it’s boring. But reading traces yourself is critical." l="A quick check can say PASS while your shopper is annoyed. Only your eyes catch that." />
    <div className="pl-scene" style={I(3)}><ByEyeScene /></div>
    <p className="pl-note" style={{ ...I(4), margin: 0 }}>A quick check only asks what it was built to ask. Your eyes read what the shopper actually meant. That&apos;s where the mistakes you didn&apos;t plan for show up.</p>
    <div className="pl-card soft" style={I(5)}>
      <Replayable><SortScene counts={[7, 7, 9, 7]} labels={["Limits", "Wrong item", "Other", "Passed"]} caption="Read 30 searches, note the first mistake" fills={["#E08F68", "#C2703F", "#D9A441", "#8A7F6C"]} inks={["#9A4A28", "#9A4A28", "#8A6A1F", "#5C554A"]} /></Replayable>
    </div>
    <p className="pl-note" style={{ ...I(6), margin: 0 }}>PMs know what the shopper meant. Engineers know where it can break. Read together, start near 100 outputs, and stop when nothing new appears. In this act you&apos;ll read 30.</p>
    <div className="pl-card pl-note" style={I(7)}><b>The one rule:</b> read the fields top to bottom and stop at the <b>first</b> thing that went wrong. What follows from it isn&apos;t a separate mistake.</div>
    <Nudge icon="🧩" i={8}>The first few will feel slow. By the tenth you&apos;ll spot a lost “no” or a swapped brand in seconds.</Nudge>
  </>;
}

function ByHand() {
  return <>
    <Head k="Before you start" t="Read the outputs yourself" l="Before any metric, judge or dashboard, someone has to look at real outputs, one by one. In this case, that's you." />
    <EvalFlow />
    <div className="pl-card soft pl-note" style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>WHY BY HAND</Label>
      <div><b>You can&apos;t measure a mistake you haven&apos;t named.</b> The categories in Act 2 come from reading, not from guessing.</div>
      <div><b>Judges copy your understanding.</b> An LLM judge built before anyone read the outputs checks the wrong things, confidently.</div>
      <div><b>Surprises live here.</b> In the {DATA.total}, {DATA.failures} outputs had a mistake, spread over many different kinds. You only see that spread by reading.</div>
    </div>
    <div className="lb-meter" style={I(5)} role="img" aria-label="How it feels: a bit boring. How much it matters: critical.">
      <div><span>How it feels</span><span className="track"><i className="dull" style={{ width: "38%" }} /></span><b>a bit boring</b></div>
      <div><span>How much it matters</span><span className="track"><i className="hot" style={{ width: "100%" }} /></span><b>critical</b></div>
    </div>
    <div className="lb-nudges" style={I(6)}>
      <div><span aria-hidden="true">😐</span><p><b>Honest warning:</b> this part is slow, and it feels repetitive. That&apos;s normal.</p></div>
      <div><span aria-hidden="true">🙈</span><p><b>Most teams skip it,</b> and then wonder why their evals miss the problems shoppers actually hit.</p></div>
      <div><span aria-hidden="true">🔍</span><p><b>Every output you read</b> is one you understand. The judge in Act 3 is only as good as what you notice now.</p></div>
      <div><span aria-hidden="true">☕</span><p><b>30 searches, two rounds of 15,</b> with a break in between. At work, aim for 50 to 100 before you write a single metric.</p></div>
    </div>
  </>;
}

function Critical() {
  return <>
    <Head k="Why it's critical" t={`The dashboard says ${Math.round(DASH.readable * 1000) / 10}%`} l="And leadership still won't launch." />
    <div className="pl-scene" style={I(3)}><GaugesScene readable={DASH.readable} right={DASH.right} /></div>
    <p className="pl-note" style={{ ...I(4), margin: 0 }}>The dashboard only counts outputs that can be <b>read</b>. Experts checked whether they were <b>right</b>.</p>
    <div className="lb-num" style={I(4)}>
      <Roll value={DASH.misreadsWeek} size={36} locale="en-US" />
      <div><div style={{ fontWeight: 700, fontSize: 14 }}>misreads every week</div><div style={{ fontSize: 11.5, opacity: .75, marginTop: 3 }}>at 2 million searches a week</div></div>
    </div>
    <div style={{ ...I(5), display: "grid", gap: 8 }}>
      <h2 className="lb-h2">Four leaders, four questions</h2>
      <p className="pl-note" style={{ margin: "-4px 0 2px", color: "var(--muted)" }}>Each one needs a different number before saying yes.</p>
      <div className="lb-leaders">
        {LEADERS.map((l, k) => (
          <div key={l.who} style={{ animationDelay: `${0.2 + k * 0.12}s` }}>
            <LeaderAvatar k={k} />
            <div><b>{l.who}</b><p>{l.asks}</p></div>
          </div>
        ))}
      </div>
    </div>
    <Nudge icon="🤔">Whenever you see a big success number, ask: <b>a percentage of what?</b> Readable isn&apos;t the same as right.</Nudge>
  </>;
}

/** The fields that differ between two readings: [field, wrong value, right value]. */
const diffOf = (w: View, r: View) => {
  const a = new Map(w.fields), b = new Map(r.fields);
  return [...new Set([...a.keys(), ...b.keys()])].filter((k) => a.get(k) !== b.get(k)).map((k) => [k, a.get(k) ?? "", b.get(k) ?? ""] as const);
};

const HOW = HOOK.filter((h) => h.id === "q376" || h.id === "q357");

function How({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const h = HOW[s.hook] ?? HOW[0];
  const pick = (k: number) => up({ hook: k, bad: true, seen: s.seen.includes(k) ? s.seen : [...s.seen, k] });
  return <>
    <Head k="How search works" t="Everything after step one trusts step one" l="Follow one search from the phone to the results page. Then break it." />
    <div className="lb-toggle" style={I(2)} role="group" aria-label="Which reading">
      <button aria-pressed={!s.howBad} onClick={() => up({ howBad: false })}>Read right</button>
      <button className="bad" aria-pressed={s.howBad} onClick={() => up({ howBad: true })}>Read wrong</button>
    </div>
    <div key={String(s.howBad)} className="pl-scene lb-howscene" style={I(3)}><LarkHowScene bad={s.howBad} /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0, color: s.howBad ? "var(--red)" : undefined, fontWeight: s.howBad ? 700 : undefined }}>
      {s.howBad ? "One wrong field, and every later step does its job perfectly, on the wrong thing. The page looks normal." : "The LLM only writes the fields. Find, filter and rank are the same engine Ecomz already had."}
    </p>
    <div className="lb-mis" style={I(4)}>
      <div className="lb-mis-h">
        <b>Two real misreads</b>
        <span>{s.seen.length} of {HOW.length} tried</span>
      </div>
      <p className="lb-mis-sub">Tap a search to see what went wrong.</p>
      <div className="lb-picks" role="group" aria-label="Pick a search">
        {HOW.map((x, k) => (
          <button key={x.id} aria-pressed={s.hook === k} className={s.seen.includes(k) ? "seen" : ""} onClick={() => pick(k)}>
            <span className="n" aria-hidden="true">{s.seen.includes(k) && s.hook !== k ? "✓" : k + 1}</span>
            <span className="t">{x.label}</span>
            <span className="go" aria-hidden="true">{s.hook === k ? "Showing" : "Tap"} <Arrow /></span>
          </button>
        ))}
      </div>
      <div key={s.hook} className="lb-mis-body">
        <div className="lb-mis-step"><span>1</span>The shopper typed</div>
        <div className="pl-query" style={{ margin: 0 }}>{h.query}</div>
        <div className="lb-mis-step"><span>2</span>The model misread <em className="pl-tag red" style={{ marginLeft: "auto" }}>{h.mistake}</em></div>
        <div className="lb-diff" role="table" aria-label="Fields that went wrong">
          <div className="hd" role="row"><span role="columnheader">Field</span><span role="columnheader">Model wrote</span><span role="columnheader">Should be</span></div>
          {diffOf(h.wrong, h.right).map(([f, w, r]) => (
            <div key={f} className="r" role="row"><span role="cell">{f}</span><span role="cell" className="w">{w || "missing"}</span><span role="cell" className="ok">{r || "none"}</span></div>
          ))}
        </div>
        <div className="lb-mis-step"><span>3</span>So the page showed</div>
        <div className="lb-pages">
          <div className="bad"><small>What they saw</small>{RESULTS[h.id].wrong.map((r) => <div key={r}>{r}</div>)}</div>
          <div className="good"><small>What they wanted</small>{RESULTS[h.id].right.map((r) => <div key={r}>{r}</div>)}</div>
        </div>
        <p className="lb-mis-why">{h.reason}</p>
      </div>
    </div>
  </>;
}

function Evals({ ran, run }: { ran: boolean; run: () => void }) {
  const pass = MINI_EVAL.filter((m) => m.pass).length, pct = Math.round(DASH.right * 100);
  return <>
    <Head k="What an eval is" t="An exam your AI sits on every release" l="Fixed questions, an answer key, clear marking rules and a grade. Run it again after every change, and you can tell better from worse with a number instead of a feeling." />
    <div className="pl-scene" style={I(3)}><EvalScene right={DASH.right} /></div>
    <div className="lb-exam" style={I(4)}>
      <div className="hd"><span>In a school exam</span><span>In an eval</span></div>
      {EXAM.map(([a, b, c], k) => (
        <div key={a} className="row" style={{ animationDelay: `${0.3 + k * 0.12}s` }}>
          <span className="a">{a}</span>
          <div><b>{b}</b><small>{c}</small></div>
        </div>
      ))}
    </div>
    <div className="pl-card" style={{ ...I(5), display: "grid", gap: 10 }}>
      <div>
        <Label style={{ marginBottom: 2 }}>TRY IT · A TINY EVAL OF FOUR SEARCHES</Label>
        <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>One check: do the fields match the answer key?</p>
      </div>
      <div className="lb-mini">
        {MINI_EVAL.map((m, k) => (
          <div key={m.q} className="row">
            <div className="q">“{m.q}”</div>
            <div className="cmp"><span><i>Wrote</i>{m.wrote}</span><span><i>Key</i>{m.key}</span></div>
            {ran
              ? <div className={`v ${m.pass ? "ok" : "no"}`} style={{ animationDelay: `${k * 0.45}s` }}><b>{m.pass ? "✓ Pass" : "✕ Fail"}</b><small>{m.why}</small></div>
              : <div className="v wait"><b>?</b></div>}
          </div>
        ))}
      </div>
      {!ran
        ? <button className="lb-run" onClick={run}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1 L11 6 L2 11 Z" fill="currentColor" /></svg> Run the eval</button>
        : <div className="lb-score" style={{ animationDelay: "1.9s" }}>
            <div className="line"><b>{pass} of {MINI_EVAL.length} pass</b><span className="track"><i style={{ width: `${(pass / MINI_EVAL.length) * 100}%` }} /></span><b>{Math.round((pass / MINI_EVAL.length) * 100)}%</b></div>
            <p>That&apos;s an eval. The real one runs 500 searches through nine checks on every release. For the current release it says <b>{pct}% right</b>.</p>
          </div>}
    </div>
    <div style={{ ...I(6), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>WHO DOES THE CHECKING</Label>
      <div className="lb-checkers">
        {CHECKERS.map((c) => <div key={c.k}><b>{c.name}</b><span>{c.does}</span><small>{c.eg}</small></div>)}
      </div>
    </div>
    <div className="pl-card pl-note" style={I(7)}>
      <Label>ONE TRAP</Label>
      Don&apos;t compare text letter by letter. Exact match with the answer key said <b>49.6%</b> right; the experts passed <b>{pct}%</b>. Good answers can be worded differently, so good checks look at meaning, field by field.
    </div>
  </>;
}

function EvalDo() {
  let n = 0;
  return <>
    <Head k="How it's done" t="Seven steps, four acts. You do every one." l="Building an eval is a sequence of seven steps. Each act of this case covers one or two of them, and ends with something you hand in." />
    <ol className="lb-tl" style={I(4)}>
      {EVAL_ACTS.map((a, k) => (
        <li key={a.act} className={k === 0 ? "now" : ""} style={{ animationDelay: `${0.2 + k * 0.12}s` }}>
          <span className="dot" aria-hidden="true" />
          <div>
            <div className="h"><span className="act">Act {a.act}</span><b>{a.name}</b>{k === 0 && <em>Starts now</em>}</div>
            <div className="steps">{a.words.map((x) => <span key={x}><i>{++n}</i>{x}</span>)}</div>
            <p>{a.you}</p>
            <small>Hand in: {a.out.charAt(0).toLowerCase() + a.out.slice(1)}</small>
          </div>
        </li>
      ))}
    </ol>
    <div style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>FOUR WORDS YOU&apos;LL USE</Label>
      <div className="lb-gloss">
        <div><b>Golden dataset</b><span>500 real searches, each with the expert&apos;s right answer.</span></div>
        <div><b>Metric</b><span>One pass-or-fail question, and what it&apos;s divided by.</span></div>
        <div><b>LLM judge</b><span>A model that checks one thing and says pass or fail.</span></div>
        <div><b>Release gate</b><span>A rule a release must pass before it ships.</span></div>
      </div>
    </div>
    <div className="pl-card soft pl-note" style={I(5)}><b>Time:</b> about four hours across the four acts, in as many sittings as you like. Progress saves as you go, and the step list takes you back to any screen.</div>
  </>;
}

/** Three worked examples: a brand mix-up and a misread number, walked the Round 0 way (page → layers → mistake), then one where nothing broke. */
const WP = DATA.workedPass;
const WORKED = [
  { query: HOOK[0].query, group: HOOK[0].group, v: HOOK[0].wrong, right: HOOK[0].right as View | undefined, look: "TWO THINGS LOOK WRONG",
    notes: [["Brand", "missing. “Coach” is a handbag brand."], ["Product type", "couch, not a crossbody bag."]],
    flow: R0_WORKED[0], ok: false, cause: "Brand mix-up", why: "The model read the brand “Coach” as the word “couch”. The wrong product type follows from that. Count the first cause once: fixing it fixes both." },
  { query: HOOK[3].query, group: HOOK[3].group, v: HOOK[3].wrong, right: HOOK[3].right as View | undefined, look: "ONE THING LOOKS WRONG",
    notes: [["Price max", "$2. The shopper typed “under 2k”, which means $2,000."]],
    flow: R0_WORKED[1], ok: false, cause: "Number misread", why: "The number kept its digit but lost its meaning. With a $2 limit, every real signed jersey is filtered out. Everything else in the output is right, so this is the first and only cause." },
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
      <Head k={`Worked example · ${wi + 1} of ${WORKED.length}`} t={ph === 0 ? "What's wrong on this page?" : ph === 1 ? "Which layer broke first?" : "What went wrong in Understand?"} l="Watch one search end to end, the way Round 0 works: the page, then the layers, then the mistake." />
      <div className="lb-wdots" style={I(1)} aria-hidden="true">{WORKED.map((_, k) => <i key={k} className={k < wi ? "done" : k === wi ? "now" : ""} />)}</div>
      <QueryHead query={w.query} group={w.group} />
      <WorkedFlow w={w.flow} shown={shown} v={w.v} right={w.right} look={w.look} notes={w.notes} cause={w.cause} why={w.why} />
      <Nudge icon="🐢">Slow is fine here. Read the search first, then the page, then each layer. Speed comes on its own.</Nudge>
    </>;
  }
  return <>
    <Head k={`Worked example · ${wi + 1} of ${WORKED.length}`} t={w.ok ? "Sometimes nothing broke" : "Find the first mistake"} l="Read the search, then each field against it. Stop at the first thing that broke." />
    <div className="lb-wdots" style={I(1)} aria-hidden="true">{WORKED.map((_, k) => <i key={k} className={k < wi ? "done" : k === wi ? "now" : ""} />)}</div>
    <QueryHead query={w.query} group={w.group} />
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
    <Nudge icon="🐢">Slow is fine here. Read the search first, then each field against it. Speed comes on its own.</Nudge>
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
    {i === 0 && !a.res && <div className="pl-card soft pl-note" style={I(1)}><b>{info.blurb}</b><br /><span style={{ color: "var(--muted)" }}>{info.rule}</span></div>}
    {i === Math.floor(total / 2) && !a.res && <div className="lb-nudge" style={I(1)}><span aria-hidden="true">{n === 1 ? "💪" : "🔍"}</span><p>{n === 1
      ? <><b>Halfway.</b> Yes, it&apos;s repetitive. This is the part most teams skip, and why their evals miss what shoppers actually hit.</>
      : <><b>Halfway through the real data.</b> Slow and careful beats fast here. Every search you read now makes the judge in Act 3 better.</>}</p></div>}
    <div className="lb-qhead" style={I(1)}>
      <h1 className="pl-h1" style={{ fontSize: 22, margin: 0 }}>{m ? "Which parts are wrong?" : "What broke first?"}</h1>
      <span className="lb-count" aria-label={`Search ${i + 1} of ${total}`}>{n === 2 && streak > 1 && <b className="pl-streak"><Flame /> {streak}</b>}{i + 1}<small>/{total}</small></span>
    </div>
    <QueryHead query={t.query} group={t.group} english={t.out.english} lang={t.out.lang} />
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

const RECAP: Record<1 | 2, { learned: string[]; think: string[]; next: string }> = {
  1: {
    learned: [
      "Read the fields against the words the shopper typed, one field at a time.",
      "Stop at the first mistake. Count the first cause once, even when two fields look wrong.",
      "“Nothing broke” is a real answer. Passes tell you how often the model is right.",
    ],
    think: [
      "Which of these mistakes would a shopper notice, and which would just make them leave?",
      "If you could fix only one kind, which would you pick, and why?",
    ],
    next: "Round 2: fifteen searches straight from the 500. Three of them have more than one wrong part: pick them all.",
  },
  2: {
    learned: [
      "Real data is messier: noise, other languages, and searches that are fine.",
      "Broken output is its own mistake: the search engine can't read it at all.",
      "When several parts are wrong, they usually share one first cause. Fix that, and they all go.",
      "Calling a pass a pass is as important as catching a mistake.",
      "Some calls felt close. Two careful people could disagree on them.",
    ],
    think: [
      "On the close calls, how would you get a teammate to land on the same answer as you?",
      "If you checked 500 of these, how would you count them so the number means something?",
    ],
    next: "How this skill works in any app that turns a sentence into fields, then a quick try on three new apps. Act 2 answers the questions above: guidelines and metrics.",
  },
};

function RoundBreak({ n, s }: { n: 1 | 2; s: State }) {
  const rs = roundOf(n).map((t) => s.ans[t.id]?.res).filter(Boolean) as Result[];
  const right = rs.filter((r) => r.right).length;
  const r = RECAP[n];
  const fresh = n === 1 ? CONCEPTS.filter((c) => c.act === 1 && c.at === "b1") : [];
  return <>
    <Head k={`Round ${n} done`} t={`${right} of ${rs.length} right. Take a break.`} l="Stand up, get some water. Your progress is saved, and the step list brings you back here." />
    <BreakNudge text="Reading outputs is tiring in a way that sneaks up on you. A short break keeps the next round sharp." />
    <div className="pl-card soft" style={I(3)}>
      <Label>YOUR SEARCHES, BY FIRST MISTAKE</Label>
      <PileDrop piles={pilesOf(rs)} />
      <p className="pl-note" style={{ margin: "6px 0 0", color: "var(--muted)" }}>{rs.length} searches, {pilesOf(rs).filter((p) => !p.pass).length} different first mistakes. That&apos;s why one fix never covers everything.</p>
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU LEARNED</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>{r.learned.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
    <ThinkCard items={r.think} />
    {fresh.length > 0 && <div style={{ ...I(6), display: "grid", gap: 8 }}>
      <Label>NEW CONCEPT CARD</Label>
      {fresh.map((c) => <ConceptCard key={c.id} c={c} fresh />)}
    </div>}
    <p className="pl-note" style={{ ...I(7), margin: 0, color: "var(--muted)" }}><b>Up next:</b> {r.next}</p>
  </>;
}

const STEPS4 = [
  { t: "List what they asked for", d: "Things, numbers, limits, every “no”, every name." },
  { t: "Find each one in the fields", d: "Is it there, in the right field, with the right meaning?" },
  { t: "Look for extras", d: "Anything the app added that nobody asked for." },
  { t: "Name the first thing that broke", d: "Or say nothing broke. Everything after it follows from it." },
];

function Transfer({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const x = APPS[s.app] ?? APPS[0];
  return <>
    <Head k="Beyond shopping" t="It's the same job in every app" l="Ask Ecomz turns a sentence into fields, and then a system acts on them. Booking apps, food apps, travel apps and assistants do exactly the same, so they break in the same ways." />
    <div className="pl-scene" style={I(3)}><PatternScene /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0 }}>This job has a name: <mark className="lb-hl">query understanding</mark>. Whenever an LLM reads what a person typed and fills in fields for another system, what you practised here applies.</p>

    <h2 className="lb-h2" style={I(4)}>Where each word should land</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>Tap an app. Every part of the request needs a home in the fields.</p>
    <div className="lb-apps" role="group" aria-label="Pick an app" style={I(4)}>
      {APPS.map((a, k) => <button key={a.k} aria-pressed={s.app === k} onClick={() => up({ app: k })}><AppIcon k={a.k} size={30} /><span>{a.app}</span></button>)}
    </div>
    <div key={x.k} className="lb-land" style={{ animation: "plRise .35s both" }}>
      <div className="said"><small>They typed</small>“{x.said}”</div>
      <ol>
        {x.asked.map(([w, f], k) => (
          <li key={w} style={{ animationDelay: `${0.1 + k * 0.12}s` }}>
            <mark>{w}</mark>
            <svg width="26" height="10" viewBox="0 0 26 10" aria-hidden="true"><path d="M1 5 H22 M18 1.5 L22.5 5 L18 8.5" fill="none" stroke="#9A4A28" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className="pl-chip">{f}</span>
          </li>
        ))}
      </ol>
      <div className="then"><span>Then the app</span><b>{x.then.toLowerCase()}</b></div>
      <div className="risk"><span aria-hidden="true">⚠</span><p><b>What could break:</b> {x.risk}</p></div>
    </div>

    <h2 className="lb-h2" style={I(5)}>Same mistakes, new names</h2>
    <p className="pl-note" style={{ ...I(5), margin: "-6px 0 0", color: "var(--muted)" }}>The kinds of mistake you named in Ecomz show up everywhere.</p>
    <div className="lb-same" style={I(5)}>
      {SAME_MISTAKES.map((m, k) => (
        <div key={m.name} style={{ animationDelay: `${0.2 + k * 0.1}s` }}>
          <b>{m.name}</b>
          <div className="pair">
            <span><AppIcon k="shop" size={22} />{m.ecomz}</span>
            <span><AppIcon k={m.app} size={22} />{m.other}</span>
          </div>
        </div>
      ))}
    </div>

    <div className="pl-card" style={{ ...I(6), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>READ ANY APP IN FOUR STEPS</Label>
      <ol className="lb-four">
        {STEPS4.map((x, k) => <li key={x.t}><span>{k + 1}</span><div><b>{x.t}</b><small>{x.d}</small></div></li>)}
      </ol>
    </div>
    <Nudge icon="🧭" i={7}>The app changes, the fields change, the skill doesn&apos;t. Next: three apps you haven&apos;t seen, end to end like Round 0. The four steps are how you read the fields on the last screen.</Nudge>
  </>;
}

/** Header for "Your turn: three new apps": which app this is, and (first screen only) how it works. */
function XHead({ i, ph, a }: { i: number; ph: number; a: R0Ans }) {
  const x = XAPPS[i] ?? XAPPS[0];
  return <>
    {i === 0 && ph === 0 && !a.items && <div className="pl-card soft pl-note" style={{ ...I(0), display: "grid", gap: 4 }}>
      <b>Your turn · three new apps, end to end.</b>
      <span style={{ color: "var(--muted)" }}>Same three screens as Round 0: spot what&apos;s wrong on the app&apos;s page, open the layers in order, then name the mistake in the fields. Nothing here is about shopping.</span>
    </div>}
    <div className="lb-xapp" style={I(0)}><AppIcon k={x.k} size={30} /><b>{x.app}</b><span>A new app</span></div>
  </>;
}

function End({ s, pts }: { s: State; pts: number }) {
  const rs = TRACES.map((t) => s.ans[t.id]?.res).filter(Boolean) as Result[];
  const score = rs.filter((r) => r.right).length;
  const r2 = roundOf(2).filter((t) => s.ans[t.id]?.res?.right).length;
  const reader = score >= 22 && r2 >= 11;
  const cards = CONCEPTS.filter((c) => c.act === 1);
  return <>
    <Head k="Act 1 complete" t={reader ? "You can read an output" : "You're getting the hang of it"} l={`${TRACES.length} searches read field by field, passes included.`} />
    <div className="pl-card" style={{ ...I(3), display: "flex", gap: 14, alignItems: "center" }}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={reader ? "var(--green)" : "var(--blue)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / TRACES.length) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--navy)">{score}/{TRACES.length}</text>
      </svg>
      <div>
        <Label>RANK</Label>
        <div style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 600 }}>{reader ? "Output Reader" : "Output Reader in training"}</div>
        <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!reader && " · the rank needs 22 of 30 right, and 11 of 15 in round 2"}</div>
      </div>
    </div>
    <div className="pl-card soft" style={I(4)}>
      <Label>EVERY SEARCH YOU READ</Label>
      <PileDrop piles={pilesOf(rs)} />
    </div>
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Read a structured output field by field against what the shopper typed.</li>
        <li>Name the first cause once, even when two fields look wrong.</li>
        <li>Spot broken outputs and noise, and say “nothing broke” when it&apos;s true.</li>
        <li>Use the same four steps on any app that turns a sentence into fields: bookings, food orders, travel, assistants.</li>
      </ul>
    </div>
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(8)}><b>This week at work:</b> pull 20 real outputs from your own model and read each one field by field with a teammate. Note the first cause, and count the passes.</div>
    <Link href="/play/ask-larkbay/act-2" className="pl-node" style={{ ...I(9), textDecoration: "none", color: "inherit" }}>
      <span className="pl-ico" style={{ background: "var(--sage)" }}><Arrow /></span>
      <div><b>Next · Act 2: Define</b><small>Group the mistakes, build metrics with the right denominator, write the guidelines. Free account.</small></div>
      <span />
    </Link>
  </>;
}
