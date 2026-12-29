"use client";
/**
 * Act 0 + Act 1 of case 13-02 (Hinglish search): "Read".
 * hook → how search works → hunch → follow the search → how big → launch blocked → path → why by hand →
 * worked trace → round 1 (8, hints free) → breather → round 2 (9, streak, hint costs 1) → breather →
 * round 3 (9, no hints) → transfer check → result.
 * Every answer is graded on the server (/api/play/hinglish/act1). Progress is kept in localStorage.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHECK, CHOICES, HOOK, HOOK_RESULTS, ROUNDS, STEPS, TRACES, WORKED, WORKED_NOTE, WORKED_NOTES, WORKED_WORDS, type PlayTrace } from "@/content/play/hinglish/act1";
import { CONCEPTS, SPREAD, STORE_NAME, VOLUME } from "@/content/play/hinglish/shared";
import { Confetti, FloatPts, FxButton, Roll } from "./fx";
import { Arrow, Bars, ConceptCard, Cta, Flame, Head, I, Label, Replayable, SearchIcon, Talk } from "./kit";
import { HowScene, SortScene, HunchScene, IcebergScene, KurtaArt, LeadersScene, LoopScene, Road, ShopperScene, WhyScene } from "./scenes";
import "./play.css";

type Result = { right: boolean; answer: number; answerName: string; points: number; what: string; test: string; note: string; rule: string };
type CheckResult = { right: boolean; answer: number; points: number; what: string };
type Ans = { pick: number | null; conf?: string | null; hint: boolean; res: Result | null; note: string; noted: boolean };
type State = {
  step: number;
  hunch: number | null;
  opened: number[];
  probed: boolean;
  workedShown: number;
  ri: Record<1 | 2 | 3, number>;
  ans: Record<string, Ans>;
  chk: Record<string, { pick: number | null; res: CheckResult | null }>;
};

const SCREENS = ["hook", "how", "hunch", "probe", "spread", "stakes", "path", "why", "worked", "r1", "b1", "r2", "b2", "r3", "check", "end"] as const;
type Screen = (typeof SCREENS)[number];
// Bump the version when the flow changes so old saved progress is dropped.
const STORE = "evals-play:hinglish-act1:v3";
const OLD_STORES = ["evals-play:hinglish-act1", "evals-play:hinglish-act1:v2"];
const BLANK: Ans = { pick: null, conf: null, hint: false, res: null, note: "", noted: false };
const fresh = (): State => ({ step: 0, hunch: null, opened: [], probed: false, workedShown: 1, ri: { 1: 0, 2: 0, 3: 0 }, ans: {}, chk: {} });
const roundOf = (n: 1 | 2 | 3) => TRACES.filter((t) => t.round === n);
const GRADED = TRACES.length;

async function post<T>(body: object): Promise<T> {
  const r = await fetch("/api/play/hinglish/act1", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that answer.");
  return r.json();
}

/** Which concept cards are unlocked once the learner has reached `screen`. */
const unlockedAt = (step: number) => {
  const at: Record<string, Screen> = { worked: "worked", r1: "b1", r2: "b2", r3: "end" };
  return CONCEPTS.filter((c) => c.act === 1 && step >= SCREENS.indexOf(at[c.at]));
};

export default function HinglishAct1() {
  const [s, setS] = useState<State>(fresh);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  const [saved, setSaved] = useState<State | null>(null);
  // Always open on the first screen; saved progress is offered as "Continue", never auto-resumed.
  useEffect(() => {
    try {
      OLD_STORES.forEach((k) => localStorage.removeItem(k));
      const v = localStorage.getItem(STORE);
      if (v) { const p = { ...fresh(), ...JSON.parse(v) } as State; if (p.step > 0) setSaved(p); }
    } catch {}
    setLoaded(true);
  }, []);
  // While a saved run is still on offer, don't overwrite it with the fresh first screen.
  useEffect(() => { if (loaded && !saved) try { localStorage.setItem(STORE, JSON.stringify(s)); } catch {} }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const scrollTop = () => top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); up({ step: n }); scrollTop(); };
  const next = () => go(Math.min(SCREENS.length - 1, s.step + 1));
  const restart = () => { setS(fresh()); setErr(""); };
  const screen = SCREENS[s.step];
  const round = (screen === "r1" ? 1 : screen === "r2" ? 2 : screen === "r3" ? 3 : 0) as 0 | 1 | 2 | 3;

  const answered = TRACES.filter((t) => s.ans[t.id]?.res);
  const pts = answered.reduce((a, t) => a + s.ans[t.id].res!.points, 0) + Object.values(s.chk).reduce((a, c) => a + (c.res?.points ?? 0), 0);
  const tests = answered.map((t) => s.ans[t.id].res!.test);
  const read = (s.workedShown >= 3 ? 1 : 0) + answered.length;
  const trust = s.step >= 5 ? Math.min(92, 38 + Math.round(answered.filter((t) => s.ans[t.id].res!.right).length * 2.1)) : s.step >= 4 ? 64 : 100;

  // ── one trace in a round
  const cur = round ? roundOf(round)[s.ri[round]] : null;
  const a: Ans = cur ? s.ans[cur.id] ?? BLANK : BLANK;
  const setA = (p: Partial<Ans>) => cur && up({ ans: { ...s.ans, [cur.id]: { ...a, ...p } } });
  async function lock() {
    if (!cur || a.pick === null) return;
    setBusy(true); setErr("");
    try {
      const res = await post<Result>({ id: cur.id, pick: a.pick, hint: a.hint });
      setA({ res });
      setFx({ k: Date.now(), pts: res.points, ok: res.right });
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const lastInRound = round ? s.ri[round] === roundOf(round).length - 1 : false;
  const nextTrace = () => {
    if (!round) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (lastInRound) return next();
    up({ ri: { ...s.ri, [round]: s.ri[round] + 1 } }); scrollTop();
  };

  // ── transfer check
  const allPicked = CHECK.every((c) => s.chk[c.id]?.pick != null);
  const checked = CHECK.every((c) => s.chk[c.id]?.res);
  async function gradeCheck() {
    setBusy(true); setErr("");
    try {
      const out = await Promise.all(CHECK.map((c) => post<CheckResult>({ id: c.id, pick: s.chk[c.id].pick })));
      const chk = { ...s.chk }; CHECK.forEach((c, k) => { chk[c.id] = { ...chk[c.id], res: out[k] }; });
      up({ chk });
      const got = out.filter((r) => r.right).length;
      setFx({ k: Date.now(), pts: got, ok: got >= 2 });
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  return (
    <div className="pl">
      <div className="pl-top" ref={top}>
        <Link href="/play"><Arrow left /> Story mode</Link>
        <span className="pl-case">Case 13-02 · Act 1 of 4 · Read</span>
      </div>
      <div className="pl-wrap">
        <main className="pl-stage" aria-live="polite">
          <div className="pl-dots" aria-label={`Screen ${s.step + 1} of ${SCREENS.length}`}>
            {SCREENS.map((k, i) => <i key={k} className={i < s.step ? "done" : i === s.step ? "now" : ""} />)}
          </div>
          <div className="pl-mini"><span>Launch in 3 days</span><span>Eval Sense {pts}</span></div>

          {/* key = screen + trace so entrance animations replay */}
          <div key={screen + (cur?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
            {screen === "hook" && <Hook />}
            {screen === "how" && <How />}
            {screen === "hunch" && <Hunch hunch={s.hunch} set={(h) => up({ hunch: h })} />}
            {screen === "probe" && <Probe s={s} up={up} />}
            {screen === "spread" && <Spread />}
            {screen === "stakes" && <Stakes />}
            {screen === "path" && <Path />}
            {screen === "why" && <Why />}
            {screen === "worked" && <Worked shown={s.workedShown} />}
            {round > 0 && cur && <Round n={round as 1 | 2 | 3} i={s.ri[round as 1 | 2 | 3]} t={cur} a={a} setA={setA} s={s} />}
            {screen === "b1" && <Breather n={1} s={s} />}
            {screen === "b2" && <Breather n={2} s={s} />}
            {screen === "check" && <Check s={s} up={up} />}
            {screen === "end" && <End s={s} pts={pts} tests={tests} />}
            {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
          </div>

          <div className="pl-cta">
            <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={44} />}</div>
            {screen === "hook" && <Cta onClick={next} wait>See how search works</Cta>}
            {screen === "hook" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
            {screen === "how" && <Cta onClick={next} wait>Lock in a hunch</Cta>}
            {screen === "hunch" && <Cta onClick={next} disabled={s.hunch === null} wait>Follow the search</Cta>}
            {screen === "probe" && (!s.probed
              ? <Cta onClick={() => up({ probed: true })} disabled={s.opened.length < 3} wait>{s.opened.length < 3 ? `Open every step (${s.opened.length}/3)` : "Show what broke first"}</Cta>
              : <Cta onClick={next} wait>How big is this?</Cta>)}
            {screen === "spread" && <Cta onClick={next} wait>Take it to the CEO</Cta>}
            {screen === "stakes" && <Cta onClick={next} wait>How evals catch this</Cta>}
            {screen === "path" && <Cta onClick={next} wait>Start stage 1</Cta>}
            {screen === "why" && <Cta onClick={next} wait>Watch one first</Cta>}
            {screen === "worked" && (s.workedShown < 3
              ? <Cta onClick={() => up({ workedShown: s.workedShown + 1 })} wait>Next step</Cta>
              : <Cta onClick={next} wait>Start round 1</Cta>)}
            {round > 0 && cur && (!a.res
              ? <Cta onClick={lock} disabled={a.pick === null || busy} wait className={a.pick !== null ? "go" : ""}>
                  {busy ? "Checking…" : a.pick === null ? "Pick the first break" : "Lock in"}
                </Cta>
              : <Cta onClick={nextTrace} wait>{lastInRound ? `Finish round ${round}` : "Next trace"}</Cta>)}
            {screen === "b1" && <Cta onClick={next} wait>Start round 2</Cta>}
            {screen === "b2" && <Cta onClick={next} wait>Start the final round</Cta>}
            {screen === "check" && (!checked
              ? <Cta onClick={gradeCheck} disabled={!allPicked || busy} wait className={allPicked ? "go" : ""}>{busy ? "Checking…" : allPicked ? "Check my answers" : "Answer all three"}</Cta>
              : <Cta onClick={next} wait>See your result</Cta>)}
            {screen === "end" && <>
              <Link href="/play" className="pl-btn wait"><span className="pl-btn-in">Back to story mode <Arrow /></span></Link>
              <FxButton className="ghost" onClick={restart}>Replay act 1</FxButton>
            </>}
            {s.step > 0 && screen !== "end" && <button className="pl-link" onClick={() => {
              if (round && s.ri[round] > 0) { up({ ri: { ...s.ri, [round]: s.ri[round] - 1 } }); return; }
              go(s.step - 1);
            }}>Back</button>}
          </div>
        </main>

        <CaseFile s={s} pts={pts} trust={trust} read={read} tests={tests} restart={restart} />
      </div>
    </div>
  );
}

/* ───────────────────────── opening screens ───────────────────────── */

function Hook() {
  return <>
    <Head k="Case 13-02 · Hinglish search" t="When search loses the words" l={`A shopper searched ${STORE_NAME} and got this.`} />
    <div className="pl-scene" style={I(3)}><ShopperScene /></div>
    <div style={I(4)}><div className="pl-query"><SearchIcon /> {HOOK.query}</div></div>
    <div className="pl-gloss" style={I(4)}>{HOOK.gloss}</div>
    <div className="pl-grid2" style={{ ...I(5), animation: "none" }}>
      {HOOK_RESULTS.map((p, k) => (
        <div key={p.name} className="pl-item" style={{ animationDelay: `${0.5 + k * 0.12}s` }}>
          <KurtaArt colour={p.colour} />
          <b>{p.name}</b><span>{p.meta}</span><em style={{ animationDelay: `${1.1 + k * 0.12}s` }}>{p.flag}</em>
        </div>
      ))}
    </div>
    <p className="pl-note" style={I(6)}>The automated check scored this search <span className="pl-pass" style={{ animationDelay: "1.7s" }}>PASS</span>: it only checked that the results were kurtas. {STORE_NAME}&apos;s new AI search launches in 3 days.</p>
  </>;
}

const ICONS = [<Talk key="t" />, <SearchIcon key="s" />, <Bars key="b" />];

function How() {
  return <>
    <Head k="How search works" t="From phone to results" l="Three steps, each with one job. Understand has four jobs inside it." />
    <div className="pl-scene" style={I(3)}><HowScene /></div>
    <div className="pl-card soft" style={I(4)}>
      <Label>INSIDE UNDERSTAND</Label>
      <div className="pl-inside-list">
        {[["Language", "Which language is this? Hinglish, Tamil-English and Bengali-English are “mixed”."], ["Rewrite", "The query in plain catalog English."], ["Fields", "The filters the page actually uses: type, colour, gender, price, brand."], ["Category", "Which shelf of the store to search."]].map(([k, v], i) => (
          <div key={k} style={{ animation: `plRise .4s ${0.3 + i * 0.12}s both` }}><b>{i + 1}. {k}</b><span>{v}</span></div>
        ))}
      </div>
    </div>
  </>;
}

function Hunch({ hunch, set }: { hunch: number | null; set: (h: number) => void }) {
  return <>
    <Head k="Before you look" t="Which step broke?" l="Guess now. A wrong guess costs nothing, and it helps you remember what you find." />
    <div className="pl-scene" style={I(3)}><HunchScene pick={hunch} /></div>
    <div className="pl-query" style={I(4)}><SearchIcon /> {HOOK.query}</div>
    <div className="pl-opts" style={I(5)}>
      {["Understand", "Retrieve", "Rank & show", "Not sure"].map((c, k) => (
        <button key={c} className="pl-opt" aria-pressed={hunch === k} onClick={() => set(k)}>{c}</button>
      ))}
    </div>
    {hunch !== null && <p key={hunch} className="pl-note" style={{ color: "var(--muted)", margin: 0, animation: "plRise .35s both" }}>Locked in. We&apos;ll check it against what the traces show, after 27 of them.</p>}
  </>;
}

function Probe({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const open = (k: number) => { if (!s.opened.includes(k)) up({ opened: [...s.opened, k] }); };
  const hunchName = s.hunch === null ? null : ["Understand", "Retrieve", "Rank & show", "Not sure"][s.hunch];
  return <>
    <Head k="Follow the search" t={s.probed ? "Understand broke first" : "Tap each step"} l={s.probed ? "Retrieve and Rank & show only followed what it told them." : "Compare what each step did with what the shopper asked."} />
    <div className="pl-card soft" style={I(3)}>
      <Label>THE SHOPPER TYPED</Label>
      <div className="pl-words">
        {[["safed → white", true], ["kurta", false], ["gents → men", true], ["1000 ke andar", false]].map(([w, lose]) => (
          <span key={w as string} className={s.probed ? (lose ? "lost" : "ok") : ""} style={{ animationDelay: lose ? ".5s" : undefined }}>{w as string}</span>
        ))}
      </div>
      {s.probed && <div className="pl-note" style={{ marginTop: 12, color: "var(--red)", fontWeight: 700, animation: "plRise .4s 1s both" }}>Two words fell out of the fields before search even began.</div>}
    </div>
    <div className="pl-pipe" style={I(4)}>
      {STEPS.map((st, k) => {
        const isOpen = s.opened.includes(k);
        const bad = s.probed && k === 0, calm = s.probed && k > 0;
        const ready = !isOpen && (k === 0 || s.opened.includes(k - 1));
        return (
          <div key={st.name}>
            {k > 0 && <div className={`pl-wire ${s.probed ? "red" : ""}`}>{isOpen && <span key={`t${k}`} className="pl-travel" />}</div>}
            <button className={`pl-node ${bad ? "bad" : calm ? "calm" : isOpen ? "open" : ready ? "ready" : ""}`} onClick={() => open(k)} aria-expanded={isOpen}>
              <span className="pl-ico">{ICONS[k]}</span>
              <div><b>{k + 1} · {st.name}</b><small>{st.does}</small></div>
              {bad ? <span className="pl-tag red" style={{ animation: "plStamp .45s both" }}>Broke first</span> : calm ? <span className="pl-tag grey">Did as told</span> : <span style={{ fontSize: 12, color: "var(--muted)" }}>{isOpen ? "" : "Tap"}</span>}
              {isOpen && <StepOut t={HOOK} k={k} mark />}
              {calm && <div className="pl-after">↳ {k === 1 ? "Fetched what the filters said" : "Ranked what it was given, as told"}</div>}
            </button>
          </div>
        );
      })}
    </div>
    {s.probed && <>
      <div className="pl-card pl-note" style={{ animation: "plRise .4s .6s both", borderColor: "var(--green)" }}>
        The automated check only asked: <i>&ldquo;Are the results kurtas?&rdquo;</i> <span className="pl-pass" style={{ animationDelay: "1s" }}>PASS</span><br />
        <span style={{ color: "var(--muted)" }}>It missed all of this. You only know because this shopper complained.</span>
      </div>
      {hunchName && <p className="pl-note" style={{ animation: "plRise .4s .9s both", margin: 0 }}>Your hunch: <b>{hunchName}</b>. {s.hunch === 0 ? "Spot on for this one. 🎯" : "It was Understand, this time."} One trace proves nothing, though. You&apos;ll read 27 more.</p>}
    </>}
  </>;
}

function Spread() {
  const perWeek = Math.round(VOLUME.perWeek * SPREAD.rate);
  return <>
    <Head k="How big is this?" t="One complaint. Thousands of searches." l="You traced one search. The business sees a bigger risk." />
    <div className="pl-scene" style={I(3)}><IcebergScene /></div>
    <div className="pl-card" style={{ ...I(4), background: "var(--navy)", color: "var(--cream)", border: 0, display: "flex", alignItems: "center", gap: 14 }}>
      <Roll value={perWeek} size={42} />
      <div>
        <div style={{ fontWeight: 700, fontSize: 14 }}>searches a week lose a colour or gender word</div>
        <div style={{ fontSize: 11.5, opacity: .7, marginTop: 3 }}>{Math.round(SPREAD.rate * 1000) / 10}% of {VOLUME.perWeek.toLocaleString("en-IN")} searches a week</div>
      </div>
    </div>
    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label>SAME INTENT, TYPED FIVE WAYS · SEARCHES THAT WORK</Label>
      {SPREAD.slices.map((x, k) => (
        <div key={x.name} className="pl-bar" style={I(k)}>
          <span>{x.name}</span><span className="t"><i className={x.pass > 0.9 ? "good" : ""} style={{ width: `${x.pass * 100}%`, ...I(k + 6) }} /></span><b>{Math.round(x.pass * 1000) / 10}%</b>
        </div>
      ))}
    </div>
    <p className="pl-note" style={{ ...I(6), margin: 0 }}>English works. The shoppers who type the way they speak are the ones who get let down.</p>
  </>;
}

function Stakes() {
  return <>
    <Head k="Launch review" t="Your CEO blocks the launch" l="You explained one search. The review is about all the others." />
    <div className="pl-scene" style={I(3)}><LeadersScene /></div>
    <div className="pl-card" style={{ ...I(4), position: "relative" }}>
      <p className="pl-note" style={{ margin: 0 }}><b>CEO:</b> &ldquo;Shoppers typed <b>white</b> and we showed them <b>pink</b>. Why would they search with us again?&rdquo;</p>
    </div>
    <div style={I(5)}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10.5, fontWeight: 800, letterSpacing: ".1em", color: "var(--muted)", marginBottom: 6 }}><span>SHOPPER TRUST IN SEARCH</span><span style={{ color: "var(--red)" }}>↓ 38%</span></div>
      <div className="pl-trust"><i style={{ width: "38%" }} /></div>
    </div>
    <div style={{ ...I(6), position: "relative", background: "var(--navy)", color: "var(--cream)", borderRadius: 18, padding: "12px 16px 34px", marginBottom: 14, display: "grid", gap: 9 }}>
      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: ".1em", color: "var(--peach)" }}>LEADERS ASK YOU</div>
      {["How many searches fail?", "How bad is it?", "How will we know after launch?"].map((q, k) => (
        <div key={q} className="pl-note" style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
          <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><b style={{ width: 18, height: 18, borderRadius: 9, background: "var(--peach)", color: "var(--navy)", display: "grid", placeItems: "center", fontSize: 10 }}>{k + 1}</b>{q}</span>
          <b style={{ color: "#F59AA4", animation: `plStamp .35s ${0.9 + k * 0.25}s both` }}>No idea</b>
        </div>
      ))}
      <span className="pl-stamp" style={{ bottom: -20, animationDelay: "1.9s" }}>LAUNCH BLOCKED</span>
    </div>
    <p className="pl-note" style={{ ...I(7), margin: "10px 0 0", fontWeight: 600 }}>Evals turn each &ldquo;No idea&rdquo; into a number. Over four acts, you&apos;ll answer all three.</p>
  </>;
}

function Path() {
  return <>
    <Head k="Your learning path" t="Get your launch unblocked" l="An eval is a repeatable test of whether your AI did the right thing. It runs as a loop, and it starts with reading traces: saved records of each step." />
    <div className="pl-scene" style={I(3)}><LoopScene /></div>
  </>;
}

function Why() {
  return <>
    <Head k="Stage 1 · Before you start" t="Why read traces by hand?" l="Because a score can say PASS while your shopper is furious." />
    <div className="pl-scene" style={I(3)}><WhyScene /></div>
    <div className="pl-card soft" style={I(4)}>
      <Replayable><SortScene counts={[11, 7, 4, 8]} labels={BUCKETS} checks caption="Read 30 searches, note the first failure" /></Replayable>
    </div>
    <p className="pl-note" style={{ ...I(5), margin: 0 }}>PMs know what the shopper meant. Engineers know where it can break. Read together, start near 100 traces, and stop when nothing new appears. (The 30 above is an example.)</p>
    <div className="pl-card soft pl-note" style={I(6)}><b>The one rule for this stage:</b> read top to bottom and stop at the <b>first</b> step that went wrong. Later steps that faithfully followed a bad input aren&apos;t to blame.</div>
    <div className="pl-card pl-note" style={{ ...I(7), background: "var(--sage)", borderColor: "var(--green)" }}><b>What&apos;s ahead:</b> 1 worked trace, then 26 more in three rounds, across five languages and eight parts of the store.</div>
  </>;
}

/* ───────────────────────── traces ───────────────────────── */

const isLost = (o: string) => /—|←/.test(o);

/** What one step put out. Understand shows its four inside jobs. `mark` highlights what went missing. */
function StepOut({ t, k, mark }: { t: PlayTrace; k: number; mark?: boolean }) {
  if (k === 0) {
    const rows: [string, React.ReactNode][] = [
      ["Language", <span key="l" className={`pl-chip ${mark && t.u.language === "Hindi" ? "lost" : ""}`}>{t.u.language}</span>],
      ["Rewrite", <span key="r" className="pl-chip" lang={/[\u0900-\u097F]/.test(t.u.rewrite) ? "hi" : undefined}>{t.u.rewrite}</span>],
      ["Fields", <span key="f" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{t.u.fields.map((f) => <span key={f} className={`pl-chip ${mark && isLost(f) ? "lost" : ""}`}>{mark && isLost(f) ? f.replace("—", "— lost") : f}</span>)}</span>],
      ["Category", <span key="c" className={`pl-chip ${mark && isLost(t.u.category) ? "lost" : ""}`}>{t.u.category}</span>],
    ];
    return <div className="pl-inside">{rows.map(([h, v]) => <div key={h}><small>{h}</small>{v}</div>)}</div>;
  }
  const out = k === 1 ? t.retrieve : t.rank;
  return <div className="pl-out">{out.map((o) => <span key={o} className="pl-chip">{o}</span>)}</div>;
}

function TracePipe({ t }: { t: PlayTrace }) {
  return (
    <div className="pl-pipe">
      {STEPS.map((st, k) => (
        <div key={st.name}>
          {k > 0 && <div className="pl-wire" />}
          <div className="pl-node open">
            <span className="pl-ico">{ICONS[k]}</span>
            <div><b>{k + 1} · {st.name}</b><small>{st.does}</small></div><span />
            <StepOut t={t} k={k} />
          </div>
        </div>
      ))}
    </div>
  );
}

function TraceHead({ t }: { t: PlayTrace }) {
  const deva = /[\u0900-\u097F]/.test(t.query);
  return <>
    <div className="pl-tags" style={I(1)}><span>{t.lang}</span><span>{t.area}</span></div>
    <div className="pl-query" style={I(2)} lang={deva ? "hi" : undefined}><SearchIcon /> {t.query}</div>
    {t.gloss && <div className="pl-gloss" style={I(2)}>{t.gloss}</div>}
  </>;
}

function Worked({ shown }: { shown: number }) {
  return <>
    <Head k="Worked example" t="Watch the words get lost" l="Read in order. Stop at the first break." />
    <TraceHead t={WORKED} />
    <div className="pl-card soft" style={I(4)}>
      <Label>WHAT UNDERSTAND DID WITH THE WORDS</Label>
      <div className="pl-words">
        {WORKED_WORDS.map((w) => <span key={w.w} className={w.lost ? "lost" : "ok"} style={{ animationDelay: w.lost ? ".9s" : undefined }}>{w.w}</span>)}
      </div>
      <div className="pl-note" style={{ marginTop: 12, color: "var(--muted)", animation: "plRise .4s 1.6s both" }}>“vellai” never made it into the rewrite or the fields.</div>
    </div>
    <div className="pl-pipe">
      {STEPS.slice(0, shown).map((st, k) => {
        const n = WORKED_NOTES[k];
        return (
          <div key={st.name} style={{ animation: "plRise .45s both" }}>
            {k > 0 && <div className={`pl-wire ${shown > 1 ? "red" : ""}`} />}
            <div className={`pl-node ${k === 0 ? "bad" : "calm"}`}>
              <span className="pl-ico">{ICONS[k]}</span>
              <div><b>{k + 1} · {st.name}</b><small>{n.text}</small></div>
              <span className={`pl-tag ${k === 0 ? "red" : "grey"}`}>{n.verdict}</span>
              <StepOut t={WORKED} k={k} mark />
            </div>
          </div>
        );
      })}
    </div>
    {shown >= 3 && <div className="pl-card pl-note" style={{ animation: "plRise .45s both .1s" }}>
      <Label>THE NOTE YOU&apos;D WRITE</Label><b>{WORKED_NOTE}</b>
      <div style={{ color: "var(--muted)", marginTop: 6 }}>A good note names the step and what it did wrong, in plain words. You can write one for each trace if you like.</div>
    </div>}
  </>;
}

function Verdict({ r }: { r: Result }) {
  return (
    <div className={`pl-verdict ${r.right ? "ok" : "no"}`}>
      <h3><span>{r.right ? "✓ Right: " : "✕ Not quite. It was "}{r.answerName}</span><span className="pl-pts">{r.points > 0 ? "+" : ""}{r.points}{r.points === 1 ? " pt" : " pts"}</span></h3>
      <div className="k">WHAT HAPPENED</div><p>{r.what}</p>
      <div className="k">THE RULE IT BREAKS</div><p>{r.rule}</p>
      <div className="k">TEST TO ADD</div><p>{r.test}</p>
    </div>
  );
}

function Choices({ pick, res, set }: { pick: number | null; res: Result | null; set: (k: number) => void }) {
  return (
    <div className="pl-opts">
      {CHOICES.map((c, k) => {
        const ok = !!res && k === res.answer, no = !!res && k === pick && !res.right;
        return <button key={c} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={pick === k} disabled={!!res} onClick={() => set(k)}>{ok ? "✓ " : no ? "✕ " : ""}{c}</button>;
      })}
    </div>
  );
}

const streakOf = (s: State) => {
  let n = 0;
  for (const t of roundOf(2)) { const r = s.ans[t.id]?.res; if (!r) break; n = r.right ? n + 1 : 0; }
  return n;
};

function Round({ n, i, t, a, setA, s }: { n: 1 | 2 | 3; i: number; t: PlayTrace; a: Ans; setA: (p: Partial<Ans>) => void; s: State }) {
  const info = ROUNDS[n - 1], total = roundOf(n).length;
  const streak = n === 2 ? streakOf(s) : 0;
  return <>
    <div className="pl-roundbar" style={I(0)}>
      <span>Round {n} · {info.name}</span>
      <span>{n === 2 && streak > 1 ? <b className="pl-streak"><Flame /> {streak} in a row</b> : `Trace ${i + 1} of ${total}`}</span>
    </div>
    <div className="pl-progress" style={I(0)}><i style={{ width: `${((i + (a.res ? 1 : 0)) / total) * 100}%` }} /></div>
    {i === 0 && !a.res && <div className="pl-card soft pl-note" style={I(1)}><b>{info.blurb}</b><br /><span style={{ color: "var(--muted)" }}>{info.rule}</span></div>}
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 22 }}>{t.guided ? "Guided: what broke first?" : "What broke first?"}</h1>
    <TraceHead t={t} />
    <div style={I(3)}><TracePipe t={t} /></div>
    <div className="pl-note" style={{ ...I(4), color: "var(--muted)" }}>The shopper saw: <b style={{ color: "var(--navy)" }}>{t.saw}</b></div>
    <div style={I(5)}><Choices pick={a.pick} res={a.res} set={(k) => setA({ pick: k })} /></div>
    {!a.res && n < 3 && t.hint && (a.hint
      ? <div className="pl-card soft pl-note" style={{ animation: "plRise .35s both" }}><b>Hint:</b> {t.hint}</div>
      : <button className="pl-link" onClick={() => setA({ hint: true })}>{n === 1 ? "Show a hint" : "Show a hint (costs 1 point)"}</button>)}
    {a.res && <>
      <Verdict r={a.res} />
      <label className="pl-note" htmlFor={`note-${t.id}`} style={{ fontWeight: 600 }}>
        {t.guided ? "Write the note in your own words (optional). Typing it is the real skill." : "Your note, in one line (optional, but it feeds Act 2)."}
      </label>
      <textarea id={`note-${t.id}`} className="pl-text" rows={2} value={a.note} onChange={(e) => setA({ note: e.target.value })} placeholder={`${a.res.answerName}: …`} disabled={a.noted} />
      {!a.noted
        ? <button className="pl-btn ghost" onClick={() => setA({ noted: true })}>{a.note.trim().length >= 6 ? "Save and compare with the expert" : "Skip: show the expert note"}</button>
        : <div className="pl-card pl-note" style={{ animation: "plRise .35s both" }}><Label>EXPERT NOTE</Label><b>{a.res.note}</b></div>}
    </>}
  </>;
}

const BUCKETS = ["Understand", "Retrieve", "Rank", "Passed"] as const;
const countBreaks = (answers: number[]) => [0, 1, 2, 3].map((k) => answers.filter((x) => x === k).length);

function Breather({ n, s }: { n: 1 | 2; s: State }) {
  const done = TRACES.filter((t) => t.round <= n && s.ans[t.id]?.res);
  const mine = roundOf(n).filter((t) => s.ans[t.id]?.res);
  const right = mine.filter((t) => s.ans[t.id].res!.right).length;
  const counts = countBreaks(done.map((t) => s.ans[t.id].res!.answer));
  const kinds = new Map<string, number>();
  done.forEach((t) => { const r = s.ans[t.id].res!.rule; if (!/^Pass/.test(r)) kinds.set(r, (kinds.get(r) ?? 0) + 1); });
  const notes = done.map((t) => (s.ans[t.id].noted && s.ans[t.id].note.trim()) || null).filter(Boolean) as string[];
  const fresh = CONCEPTS.filter((c) => c.act === 1 && c.at === `r${n}`);
  return <>
    <Head k={`Round ${n} done`} t={`${right} of ${mine.length} right`} l={n === 1 ? "You know the moves. Next: more languages, more of the store, and breaks further down the line." : "Last round: no hints, and you bet on every call."} />
    <div className="pl-card soft" style={I(3)}>
      <Label>WHERE THE BREAKS WERE · {done.length} TRACES SO FAR</Label>
      <Replayable><SortScene counts={counts} labels={BUCKETS} caption={`${done.length} traces, sorted by first failure`} /></Replayable>
    </div>
    <div className="pl-card soft" style={I(4)}>
      <Label>KINDS OF FAILURE YOU&apos;VE MET</Label>
      <div className="pl-kinds">{[...kinds.entries()].sort((x, y) => y[1] - x[1]).map(([k, v]) => <span key={k}>{k} <b>×{v}</b></span>)}</div>
      <p className="pl-note" style={{ margin: "8px 0 0", color: "var(--muted)" }}>{n === 1 ? "Notice how some kinds already repeat. In Act 2 you'll group notes like these into named failure modes." : "Are new kinds still appearing, or the same ones again? When nothing new shows up, you can stop reading. That's called saturation."}</p>
    </div>
    {notes.length > 0 && <div className="pl-card soft" style={I(5)}>
      <Label>YOUR NOTES SO FAR</Label>
      <ul className="pl-notes">{notes.slice(-6).map((x, k) => <li key={k}>{x}</li>)}</ul>
    </div>}
    {fresh.length > 0 && <div style={{ ...I(6), display: "grid", gap: 8 }}>
      <Label>NEW CONCEPT {fresh.length > 1 ? "CARDS" : "CARD"} UNLOCKED</Label>
      {fresh.map((c) => <ConceptCard key={c.id} c={c} fresh />)}
    </div>}
  </>;
}

function Check({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  return <>
    <Head k="Does it transfer?" t="Three new situations" l="Different products, same skill." />
    {CHECK.map((c, qi) => {
      const st = s.chk[c.id] ?? { pick: null, res: null };
      return (
        <div key={c.id} className="pl-card soft" style={I(3 + qi)}>
          <p className="pl-note" style={{ margin: "0 0 10px", fontWeight: 600 }}>{qi + 1}. {c.q}</p>
          <div className="pl-opts col">
            {c.options.map((o, k) => {
              const ok = !!st.res && k === st.res.answer, no = !!st.res && k === st.pick && !st.res.right;
              return <button key={o} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={st.pick === k} disabled={!!st.res} onClick={() => up({ chk: { ...s.chk, [c.id]: { pick: k, res: null } } })}>{ok ? "✓ " : no ? "✕ " : ""}{o}</button>;
            })}
          </div>
          {st.res && <p className="pl-note" style={{ margin: "10px 0 0", color: st.res.right ? "var(--green)" : "var(--red)" }}><b>{st.res.right ? "Right." : "Not quite."}</b> <span style={{ color: "var(--navy)" }}>{st.res.what}</span></p>}
        </div>
      );
    })}
  </>;
}

function End({ s, pts, tests }: { s: State; pts: number; tests: string[] }) {
  const rs = TRACES.map((t) => s.ans[t.id]?.res).filter(Boolean) as Result[];
  const score = rs.filter((r) => r.right).length;
  const r3 = roundOf(3).filter((t) => s.ans[t.id]?.res?.right).length;
  const reader = score >= 21 && r3 >= 7;
  const counts = countBreaks([0, 0, ...rs.map((r) => r.answer)]); // hook + worked, then the 26
  const hunch = s.hunch === null ? null : ["Understand", "Retrieve", "Rank & show", "Not sure"][s.hunch];
  return <>
    <Head k="Act 1 complete" t={reader ? "You can read a trace" : "You're getting the hang of it"} l="One complaint has become a pattern you can act on." />
    <div className="pl-card" style={{ ...I(3), display: "flex", gap: 14, alignItems: "center" }}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={reader ? "var(--green)" : "var(--blue)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(score / GRADED) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--navy)">{score}/{GRADED}</text>
      </svg>
      <div>
        <Label>RANK</Label>
        <div style={{ fontFamily: "var(--serif)", fontSize: 22, fontWeight: 600 }}>{reader ? "Trace Reader" : "Trace Reader in training"}</div>
        <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!reader && " · the rank needs 21 of 26 right, and 7 of 9 in the final round"}</div>
      </div>
    </div>
    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 7 }}>
      <Label>THE PATTERN IN YOUR 28 TRACES</Label>
      <Replayable><SortScene counts={counts} labels={BUCKETS} caption="Every trace you read, sorted by first failure" /></Replayable>
      <p className="pl-note" style={{ margin: "4px 0 0" }}><b>Fix first: Understand.</b> It broke first in {counts[0]} of 28. {hunch && <>Your hunch was <b>{hunch}</b>. </>}Retrieve and Rank & show broke too, but far less often.</p>
    </div>
    <div className="pl-card pl-note" style={{ ...I(6), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Open a trace and blame the right step, even across five languages.</li>
        <li>Know that a later step that followed bad input isn&apos;t at fault.</li>
        <li>Record passes too, including the tricky ones that look like failures.</li>
      </ul>
    </div>
    <div className="pl-card soft pl-note" style={I(7)}>
      <Label>CEO QUESTION 1 · HOW MANY FAIL?</Label>
      Now you have a first answer: in these hard searches, about {Math.round(((28 - counts[3]) / 28) * 100)}% failed somewhere, mostly in Understand. Act 2 turns that into named, countable failure modes.
    </div>
    {tests.length > 0 && <details className="pl-card soft pl-note" style={I(8)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Tests you&apos;ve earned ({new Set(tests).size})</summary>
      <ul style={{ margin: "6px 0 0", paddingLeft: 18, display: "grid", gap: 4 }}>{[...new Set(tests)].map((t) => <li key={t}>{t}</li>)}</ul>
    </details>}
    <div className="pl-card pl-note" style={I(9)}><b>This week at work:</b> read 20 real searches with a teammate, in every language your users type, and note the first failure in each.</div>
    <div className="pl-card soft" style={I(10)}>
      <Label>YOUR ROAD TO LAUNCH</Label>
      <Road />
    </div>
    <Link href="/play/hinglish-search/act-2" className="pl-node" style={{ ...I(11), textDecoration: "none", color: "inherit" }}>
      <span className="pl-ico" style={{ background: "var(--sage)" }}><Arrow /></span>
      <div><b>Next · Act 2: Name</b><small>Group your notes into failure modes and learn to write rubric definitions. Free account, about 20 min.</small></div>
      <span />
    </Link>
  </>;
}

/* ───────────────────────── case file (desktop) ───────────────────────── */

function CaseFile({ s, pts, trust, read, tests, restart }: { s: State; pts: number; trust: number; read: number; tests: string[]; restart: () => void }) {
  const hunch = s.hunch === null ? null : ["Understand", "Retrieve", "Rank & show", "Not sure"][s.hunch];
  const cards = unlockedAt(s.step);
  const uniq = [...new Set(tests)];
  return (
    <aside className="pl-file" aria-label="Case file">
      <div className="pl-card">
        <h4>CASE FILE · HINGLISH SEARCH</h4>
        <div className="row"><span>Launch in</span><span className="num">3 days</span></div>
        <div style={{ marginTop: 8 }}>
          <div className="row" style={{ fontSize: 12, color: "var(--muted)" }}><span>Shopper trust</span><span>{trust}%</span></div>
          <div className="pl-trust" style={{ marginTop: 4 }}><i style={{ width: `${trust}%`, animation: "none", transition: "width 1.2s", background: trust > 70 ? "var(--green)" : undefined }} /></div>
        </div>
      </div>
      <div className="pl-card">
        <h4>EVAL SENSE</h4>
        <div className="row"><span>Points</span><span className="num"><span key={pts} className={pts ? "pl-bump" : ""}>{pts}</span></span></div>
        <div className="row" style={{ fontSize: 12, color: "var(--muted)" }}><span>Traces read</span><span>{read} of 27</span></div>
        <div className="row" style={{ fontSize: 12, color: "var(--muted)" }}><span>Your hunch</span><span>{hunch ?? "not yet"}</span></div>
      </div>
      <div className="pl-card">
        <h4>TESTS TO ADD · {uniq.length}</h4>
        {uniq.length ? <ul>{uniq.slice(-4).map((t) => <li key={t}>{t}</li>)}</ul> : <div className="empty">Each trace you solve adds a test here.</div>}
        {uniq.length > 4 && <div style={{ marginTop: 6, fontSize: 12, color: "var(--muted)" }}>+{uniq.length - 4} more</div>}
      </div>
      <div className="pl-card">
        <h4>CONCEPT DECK · {cards.length}</h4>
        {cards.length ? <ul>{cards.map((c) => <li key={c.id} title={c.plain}><b>{c.term}</b>: {c.plain}</li>)}</ul> : <div className="empty">Cards unlock as you play.</div>}
      </div>
      <div className="pl-card">
        <h4>HOW SCORING WORKS</h4>
        <ul>
          <li>Round 1: +1 right</li>
          <li>Round 2: +1 right, a hint costs 1</li>
          <li>Round 3: +1 right, no hints</li>
        </ul>
      </div>
      <button className="pl-link" onClick={restart} style={{ alignSelf: "flex-start" }}>Restart act 1</button>
    </aside>
  );
}
