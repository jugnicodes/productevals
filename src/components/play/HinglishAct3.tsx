"use client";
/**
 * Act 3 of case 13-02 (Hinglish search): "Automate". Route the checks, write the judges, validate them.
 * A · route: routing sorter → why those two → targeted inputs
 * B · judge workshop: anatomy of a judge prompt → J1 line-up (predict) → results → why D wins → spot the bug →
 *     J2 prompt builder → judge league
 * C · validate: dev / validation / test → sealed envelope → good enough? → repeat flip → transfer check → result
 * Needs a free account: progress is saved to it (/api/play/progress). Answers are graded on the server.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BUGS, CHECK3, ENOUGH, FLIP, INPUTS, J2_BLOCKS, JUDGES, JUDGE_ANATOMY, LEAGUE_JUDGES, LEAGUE_KINDS, LINEUP, LINEUP_Q,
  ROUTES, ROUTE_COST, ROUTE_LINES, SPLIT_Q, WHY, WHY_D, pct, tnr, tpr, type Matrix,
} from "@/content/play/hinglish/act3";
import { CONCEPTS } from "@/content/play/hinglish/shared";
import { Deck, type A, type DeckSpec, type Res } from "./deck";
import { Confetti, FloatPts, FxButton } from "./fx";
import { Arrow, ConceptCard, Cta, Head, I, Label, Lock } from "./kit";
import { Road } from "./scenes";
import "./play.css";

type Verdict = "PASS" | "FAIL";
type JV = "v1" | "v2" | "v3";
type RouteRes = { lines: { id: string; pick: number; answer: number; right: boolean; why: string }[]; right: number; points: number };
type BuildRes = { as: "leak" | "score" | JV; dev: Matrix | null; hurts: string[]; missing: string[]; points: number };
type LeagueRes = { key: Record<string, Record<JV, Verdict>>; right: number; points: number };
type State = {
  step: number;
  idx: Record<string, number>;
  ans: Record<string, A>;
  routes: Record<string, number>; routeRes: RouteRes | null;
  opened: string[];
  blocks: string[]; buildRes: BuildRes | null; runs: number; bestBuild: number;
  league: Record<string, Partial<Record<JV, Verdict>>>; leagueRes: LeagueRes | null;
  peeked: boolean; envelope: boolean;
};

const SCREENS = ["intro", "route", "why", "inputs", "janatomy", "lineup", "results", "whyd", "bugs", "builder", "league", "splits", "envelope", "enough", "flip", "check", "end"] as const;
type Screen = (typeof SCREENS)[number];
const DECKS: Partial<Record<Screen, DeckSpec>> = {
  why: { items: WHY, part: "A · Route", title: "Why those two?", lead: "Eight lines run as code. Two need a judge. Here's why." },
  inputs: { items: INPUTS, part: "A · Route", title: "Targeted inputs", lead: "A checker is only as good as what you test it on." },
  lineup: { items: LINEUP_Q, part: "B · Judge workshop", title: "Judge line-up: J1", lead: "Four prompts for the same check: does the rewrite keep what the shopper asked for? Predict before they run. " },
  bugs: { items: BUGS, part: "B · Judge workshop", title: "Spot the bug", lead: "Six snippets from judge prompts. The rest of each prompt is fine: each snippet has one bug." },
  enough: { items: [ENOUGH], part: "C · Validate", title: "Good enough?", lead: "The test numbers are in. A judge never reaches 100%. What you do about the gap is the decision." },
  flip: { items: [FLIP], part: "C · Validate", title: "Run it again", lead: "LLM judges aren't perfectly repeatable. That changes how you read a dashboard." },
  check: { items: CHECK3, part: "Does it transfer?", title: "A different product", lead: "A hotel booking app. Same skills, new words." },
};
const blank = (): State => ({
  step: 0, idx: {}, ans: {}, routes: {}, routeRes: null, opened: [],
  blocks: [], buildRes: null, runs: 0, bestBuild: 0, league: {}, leagueRes: null, peeked: false, envelope: false,
});

async function grade<T>(body: object): Promise<T> {
  const r = await fetch("/api/play/hinglish/act3", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that answer.");
  return r.json();
}

export default function HinglishAct3({ name }: { name: string }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  // Load saved progress from the account. Always open on the first screen and offer "Continue".
  useEffect(() => {
    fetch("/api/play/progress?story=hinglish&act=3").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.state && d.state.step > 0) setSaved({ ...blank(), ...d.state });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => {
      fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: "hinglish", act: 3, state: s }) }).catch(() => {});
    }, 700);
    return () => clearTimeout(t);
  }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); up({ step: n }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const next = () => go(Math.min(SCREENS.length - 1, s.step + 1));
  const screen = SCREENS[s.step];

  // ── decks
  const deck = DECKS[screen];
  const di = deck ? s.idx[screen] ?? 0 : 0;
  const item = deck?.items[di];
  const a: A = (item && s.ans[item.id]) || { pick: null, res: null };
  const setA = (p: Partial<A>) => item && up({ ans: { ...s.ans, [item.id]: { ...a, ...p } } });
  async function lockItem() {
    if (!item || a.pick === null) return;
    setBusy(true); setErr("");
    try { const res = await grade<Res>({ id: item.id, pick: a.pick }); setA({ res }); setFx({ k: Date.now(), pts: res.points, ok: res.right }); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const nextItem = () => {
    if (!deck) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (di < deck.items.length - 1) { up({ idx: { ...s.idx, [screen]: di + 1 } }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }
    else next();
  };

  // ── custom graded pieces
  async function run<T>(body: object, done: (r: T) => void) {
    setBusy(true); setErr("");
    try { done(await grade<T>(body)); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const checkRoutes = () => run<RouteRes>({ id: "route", routes: s.routes }, (r) => { up({ routeRes: r }); setFx({ k: Date.now(), pts: r.points, ok: r.right >= 8 }); });
  const runBuild = () => run<BuildRes>({ id: "j2builder", blocks: s.blocks }, (r) => {
    up({ buildRes: r, runs: s.runs + 1, bestBuild: Math.max(s.bestBuild, r.points) });
    setFx({ k: Date.now(), pts: Math.max(0, r.points - s.bestBuild), ok: r.as === "v3" });
  });
  const checkLeague = () => run<LeagueRes>({ id: "league", league: s.league }, (r) => { up({ leagueRes: r }); setFx({ k: Date.now(), pts: r.points, ok: r.right >= 13 }); });

  // ── score
  const mcqPts = Object.values(s.ans).reduce((t, x) => t + (x.res?.points ?? 0), 0);
  const rigor = s.peeked ? -2 : s.envelope ? 2 : 0;
  const pts = mcqPts + (s.routeRes?.points ?? 0) + s.bestBuild + (s.leagueRes?.points ?? 0) + rigor;
  const routed = ROUTE_LINES.every((l) => s.routes[l.id] !== undefined);
  const predicted = LEAGUE_KINDS.every((k) => LEAGUE_JUDGES.every((j) => s.league[k.kind]?.[j.k]));
  const nLeague = LEAGUE_KINDS.reduce((t, k) => t + LEAGUE_JUDGES.filter((j) => s.league[k.kind]?.[j.k]).length, 0);

  return (
    <div className="pl">
      <div className="pl-top" ref={top}>
        <Link href="/play"><Arrow left /> Story mode</Link>
        <span className="pl-case">Case 13-02 · Act 3 of 4 · Automate</span>
      </div>
      <div className="pl-wrap">
        <main className="pl-stage" aria-live="polite">
          <div className="pl-dots" aria-label={`Screen ${s.step + 1} of ${SCREENS.length}`}>
            {SCREENS.map((k, i) => <i key={k} className={i < s.step ? "done" : i === s.step ? "now" : ""} />)}
          </div>
          <div className="pl-mini"><span>Launch in 1 day</span><span>Eval Sense {pts}</span></div>

          <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
            {screen === "intro" && <Intro name={name} />}
            {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} extra={screen === "lineup" ? <Lineup /> : null} />}
            {screen === "route" && <Route s={s} up={up} />}
            {screen === "janatomy" && <JudgeAnatomy opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
            {screen === "results" && <Results />}
            {screen === "whyd" && <WhyD />}
            {screen === "builder" && <Builder s={s} up={up} />}
            {screen === "league" && <League s={s} up={up} />}
            {screen === "splits" && <Splits s={s} up={up} />}
            {screen === "envelope" && <Envelope s={s} />}
            {screen === "end" && <End s={s} pts={pts} />}
            {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
          </div>

          <div className="pl-cta">
            <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={44} />}</div>
            {screen === "intro" && <Cta onClick={next} wait>Start: route the checks</Cta>}
            {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
            {deck && item && (!a.res
              ? <Cta onClick={lockItem} disabled={a.pick === null || busy} wait className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Lock in"}</Cta>
              : <Cta onClick={nextItem} wait>{di < deck.items.length - 1 ? "Next" : screen === "lineup" ? "Run the four judges" : "Continue"}</Cta>)}
            {screen === "route" && (!s.routeRes
              ? <Cta onClick={checkRoutes} disabled={!routed || busy} wait className={routed ? "go" : ""}>{busy ? "Checking…" : routed ? "Compare with the experts" : `Route every line (${Object.keys(s.routes).length}/10)`}</Cta>
              : <Cta onClick={next} wait>Why those two?</Cta>)}
            {screen === "janatomy" && <Cta onClick={next} wait>{s.opened.length < JUDGE_ANATOMY.length ? `Next (${s.opened.length}/${JUDGE_ANATOMY.length} parts explored)` : "Next: the judge line-up"}</Cta>}
            {screen === "results" && <Cta onClick={next} wait>Why does D win?</Cta>}
            {screen === "whyd" && <Cta onClick={next} wait>Practise: spot the bug</Cta>}
            {screen === "builder" && (!s.buildRes
              ? <Cta onClick={runBuild} disabled={!s.blocks.length || busy} wait className={s.blocks.length ? "go" : ""}>{busy ? "Running on dev…" : s.blocks.length ? `Run on dev (${s.blocks.length} blocks)` : "Pick the blocks for your prompt"}</Cta>
              : <Cta onClick={next} wait>Next: the judge league</Cta>)}
            {screen === "builder" && s.buildRes && s.buildRes.as !== "v3" && <button className="pl-link" onClick={() => up({ buildRes: null })}>Edit the prompt and run again</button>}
            {screen === "league" && (!s.leagueRes
              ? <Cta onClick={checkLeague} disabled={!predicted || busy} wait className={predicted ? "go" : ""}>{busy ? "Checking…" : predicted ? "Reveal the verdicts" : `Predict every cell (${nLeague}/18)`}</Cta>
              : <Cta onClick={next} wait>Part C: validate</Cta>)}
            {screen === "splits" && <Cta onClick={next} disabled={!s.ans.v1?.res} wait>{s.ans.v1?.res ? "To the sealed envelope" : "Answer the question first"}</Cta>}
            {screen === "envelope" && (!s.envelope
              ? <Cta onClick={() => { up({ envelope: true }); setFx({ k: Date.now(), pts: s.peeked ? 0 : 2, ok: !s.peeked }); }} wait className="go">Open the test set, once</Cta>
              : <Cta onClick={next} wait>Is it good enough?</Cta>)}
            {screen === "end" && <>
              <Link href="/play" className="pl-btn wait"><span className="pl-btn-in">Back to story mode <Arrow /></span></Link>
              <FxButton className="ghost" onClick={() => setS(blank())}>Replay act 3</FxButton>
            </>}
            {s.step > 0 && screen !== "end" && <button className="pl-link" onClick={() => {
              if (deck && di > 0) { up({ idx: { ...s.idx, [screen]: di - 1 } }); return; }
              go(s.step - 1);
            }}>Back</button>}
          </div>
        </main>
        <CaseFile s={s} pts={pts} />
      </div>
    </div>
  );
}

/* ───────────────────────── part A ───────────────────────── */

function Intro({ name }: { name: string }) {
  return <>
    <Head k="Act 3 · Automate" t="One day to launch" l={`Welcome back${name ? `, ${name.split(" ")[0]}` : ""}. You read 27 searches. Production does 1,000,000 a week. Nobody can read those.`} />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>THE QUESTION</Label>
      <p className="pl-note" style={{ margin: 0, fontFamily: "var(--serif)", fontSize: 18, lineHeight: 1.35 }}>How do we check a million searches without reading them, and how do we know the checker is right?</p>
      <div className="pl-scale" aria-hidden="true">
        <div><b>27</b><small>you read</small></div>
        <span>→</span>
        <div className="big"><b>1,000,000</b><small>a week, in production</small></div>
      </div>
    </div>
    <div className="pl-card soft" style={{ ...I(4), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THIS ACT, IN THREE PARTS</Label>
      {[["A", "Route", "Send each rubric line to code or an LLM judge, and pick the test inputs."], ["B", "Judge workshop", "Take a judge prompt apart, predict which judge wins, find bugs, build one yourself."], ["C", "Validate", "Dev, validation and a sealed test set. Decide when a judge is good enough."]].map(([k, t, d]) => (
        <div key={k} className="pl-step"><b>{k}</b><div><strong>{t}</strong><span>{d}</span></div></div>
      ))}
    </div>
    <div className="pl-card soft pl-note" style={I(5)}>
      <Label>THE CEO&apos;S QUESTIONS</Label>
      <div>1. How many fail? <b style={{ color: "var(--green)" }}>✓ Act 1</b></div>
      <div>2. How bad is it? <b style={{ color: "var(--green)" }}>✓ Act 2</b></div>
      <div>3. How will we know after launch? <b style={{ color: "var(--blue)" }}>← this act</b></div>
    </div>
  </>;
}

function Route({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const r = s.routeRes;
  const counts = [0, 1, 2].map((k) => Object.values(s.routes).filter((v) => v === k).length);
  return <>
    <div className="pl-roundbar" style={I(0)}><span>A · Route</span><span>{Object.keys(s.routes).length} of 10 routed</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Who checks each line?</h1>
    <p className="pl-lead" style={I(1)}>Your ten rubric lines. Send each one to the <b>cheapest checker that can do it</b>. Code is exact and free. A judge reads meaning. A person is slow and expensive.</p>
    <div className="pl-card soft" style={{ ...I(2), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>COST AT 1,000,000 SEARCHES A WEEK · ILLUSTRATIVE</Label>
      {ROUTES.map((name, k) => (
        <div key={name} className="pl-bar" style={{ gridTemplateColumns: "84px 1fr 64px" }}>
          <span style={{ fontFamily: "Inter, system-ui, sans-serif" }}><b>{name}</b> <small style={{ color: "var(--muted)" }}>×{counts[k]}</small></span>
          <span className="t"><i className={k === 0 ? "good" : ""} style={{ width: `${[3, 22, 100][k]}%` }} /></span>
          <b style={{ fontSize: 12 }}>{ROUTE_COST[k].week}</b>
        </div>
      ))}
      <small style={{ color: "var(--muted)" }}>Per line, per week. A person reading every search costs about ₹80 lakh a week, per line.</small>
    </div>
    <div style={{ display: "grid", gap: 8, ...I(3) }}>
      {ROUTE_LINES.map((l) => {
        const lr = r?.lines.find((x) => x.id === l.id);
        return (
          <div key={l.id} className={`pl-route ${lr ? (lr.right ? "ok" : "no") : ""}`}>
            <div><b>{l.id}</b> · {l.name}<small>{l.rule}</small></div>
            <div className="pl-seg" role="group" aria-label={`Checker for ${l.id}`}>
              {ROUTES.map((name, k) => (
                <button key={name} aria-pressed={s.routes[l.id] === k} disabled={!!r} className={lr && lr.answer === k ? "key" : ""} onClick={() => up({ routes: { ...s.routes, [l.id]: k } })}>{name === "LLM judge" ? "Judge" : name}</button>
              ))}
            </div>
            {lr && <em>{lr.right ? "✓ " : `✕ Experts: ${ROUTES[lr.answer]}. `}{lr.why}</em>}
          </div>
        );
      })}
    </div>
    {r && <div className={`pl-verdict ${r.right >= 8 ? "ok" : "no"}`}>
      <h3><span>{r.right} of 10 match the experts</span><span className="pl-pts">+{r.points}</span></h3>
      <div className="k">THE EXPERT PLAN</div>
      <p>Eight lines run as code. Only <b>O1</b> (product type) and <b>T2</b> (nothing added) need an LLM judge, because they need meaning. No line needs a person reading every search: people check the judges instead.</p>
    </div>}
  </>;
}

/* ───────────────────────── part B ───────────────────────── */

function JudgeAnatomy({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  return <>
    <Head k="B · Judge workshop" t="Anatomy of a judge prompt" l="The team's best J1 prompt: does the rewrite keep what the shopper asked for? Tap each part to see what it's for." />
    <div className="pl-anatomy" style={I(3)}>
      {JUDGE_ANATOMY.map((p) => {
        const on = opened.includes(p.k);
        return (
          <button key={p.k} className={`pl-part ${on ? "on" : ""}`} onClick={() => open(p.k)} aria-expanded={on}>
            <small>{p.label}</small>
            <span className="pl-mono">{p.text}</span>
            {on && <em>{p.why}</em>}
          </button>
        );
      })}
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
      Parts 3, 4 and 5 come straight from your rubric lines. <b>Your rubric line is most of your judge prompt.</b> That&apos;s why Act 2 came first.
    </div>
  </>;
}

function Lineup() {
  return (
    <div className="pl-lineup" style={I(2)}>
      {LINEUP.map((j) => (
        <div key={j.k} className="pl-judge">
          <div><span className="pl-av">{j.k}</span><b>{j.name}</b></div>
          <p className={j.k === "D" ? "pl-note" : "pl-mono"} style={j.k === "D" ? { margin: 0, fontStyle: "italic" } : undefined}>{j.text}</p>
        </div>
      ))}
    </div>
  );
}

function MatrixCard({ m, name, tag, verdict, best }: { m: Matrix; name: string; tag: string; verdict: string; best?: boolean }) {
  return (
    <div className={`pl-matrix ${best ? "best" : ""}`}>
      <div className="h"><b>{name}</b><span className="pl-tag grey">{tag}</span></div>
      <div className="g">
        <span className="c tp">{m.tp}<small>failures caught</small></span>
        <span className="c fn">{m.fn}<small>failures missed</small></span>
        <span className="c fp">{m.fp}<small>good ones flagged</small></span>
        <span className="c tn">{m.tn}<small>good ones passed</small></span>
      </div>
      <div className="r">
        <span>Catches <b>{pct(tpr(m))}</b></span><span>Passes <b>{pct(tnr(m))}</b></span>
      </div>
      <em>{verdict}</em>
    </div>
  );
}

function Results() {
  const v = JUDGES.J1.versions;
  return <>
    <Head k="B · Judge workshop" t="The four judges, on dev" l={`${JUDGES.J1.splits.dev} rewrites the experts labelled: 180 failures, 180 good. Each judge's verdicts against theirs.`} />
    <div className="pl-matrix na" style={I(3)}>
      <div className="h"><b>Judge A · the score</b><span className="pl-tag grey">illustrative</span></div>
      <p className="pl-note" style={{ margin: 0 }}>Scores of 4 to 8, mostly 6 and 7. Where&apos;s the line? Two runs on “vellai shirt gents ku” gave a 7 and a 5. <b>No verdict, so nothing to count.</b></p>
    </div>
    <div style={I(4)}><MatrixCard m={v.v1.dev} name="Judge B · the vibe check" tag="team's v1" verdict="Too lenient: lets most failures through." /></div>
    <div style={I(5)}><MatrixCard m={v.v2.dev} name="Judge C · the word counter" tag="team's v2" verdict="Better at catching, but flags good rewrites and still misses a lot." /></div>
    <div style={I(6)}><MatrixCard m={v.v3.dev} name="Judge D · the definition" tag="team's v3" verdict="Catches most failures and almost never flags a good rewrite." best /></div>
    <div className="pl-card soft pl-note" style={I(7)}>
      <b>You need both numbers.</b> A judge that passes everything has a perfect pass rate and catches nothing. One that fails everything catches every failure and is useless.
    </div>
  </>;
}

function WhyD() {
  const k = JUDGES.J1.byKind;
  const cell = (x: number) => <td className={x >= 0.9 ? "hi" : x < 0.5 ? "lo" : ""}>{pct(x)}</td>;
  return <>
    <Head k="B · Judge workshop" t="Why D wins" l="How often each judge agreed with the experts, by kind of rewrite. Every jump traces back to a part of the anatomy." />
    <div className="pl-card soft" style={{ ...I(3), overflowX: "auto" }}>
      <table className="pl-table pl-heat">
        <thead><tr><th>Kind of rewrite</th><th>B</th><th>C</th><th>D</th></tr></thead>
        <tbody>{WHY_D.map((r, i) => (
          <tr key={r.kind} style={{ animation: `plRise .35s ${0.08 * i}s both` }}>
            <td><b>{r.kind}</b><br /><small>{r.fix}</small></td>{cell(k[r.kind].v1)}{cell(k[r.kind].v2)}{cell(k[r.kind].v3)}
          </tr>
        ))}</tbody>
      </table>
    </div>
    <div className="pl-card pl-note" style={I(4)}>
      <b>The weak spot is still there.</b> D gets Tamil-English and Bengali-English losses right only {pct(k["Color or type lost (Tamil-English, Bengali-English)"].v3)} of the time. Remember that when you decide whether it&apos;s good enough.
    </div>
  </>;
}

const AS_LABEL: Record<BuildRes["as"], { t: string; d: string }> = {
  v3: { t: "Behaves like the team's v3", d: "Calibrated: it catches near neighbours and passes shades, unisex items and packs." },
  v2: { t: "Behaves like the team's v2", d: "Over-strict: it fails good results it should pass." },
  v1: { t: "Behaves like the team's v1", d: "Too lenient: near neighbours and add-ons slip through." },
  score: { t: "No verdict at all", d: "A score with no line can't be counted against the experts." },
  leak: { t: "Answer leak", d: "It copied the expert label: 100% on dev, useless in production." },
};
function Builder({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const r = s.buildRes;
  const toggle = (id: string) => !r && up({ blocks: s.blocks.includes(id) ? s.blocks.filter((x) => x !== id) : [...s.blocks, id] });
  return <>
    <div className="pl-roundbar" style={I(0)}><span>B · Judge workshop</span><span>{s.runs ? `Run ${s.runs}` : "Build it"}</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Build a judge: J2</h1>
    <p className="pl-lead" style={I(1)}>J2 asks: <b>is each result really what was asked for?</b> Tap the blocks that belong in the prompt. Some help, some hurt. Then run it on {JUDGES.J2.splits.dev} labelled results.</p>
    <div className="pl-blocks" style={I(2)}>
      {J2_BLOCKS.map((bk) => {
        const on = s.blocks.includes(bk.id);
        return <button key={bk.id} className={`pl-block ${on ? "on" : ""}`} aria-pressed={on} disabled={!!r} onClick={() => toggle(bk.id)}><span aria-hidden="true">{on ? "✓" : "+"}</span>{bk.text}</button>;
      })}
    </div>
    {s.blocks.length > 0 && !r && <div className="pl-prompt" style={I(3)}>
      <Label>YOUR PROMPT</Label>
      <pre>{J2_BLOCKS.filter((bk) => s.blocks.includes(bk.id)).map((bk) => bk.text).join("\n")}</pre>
    </div>}
    {r && <div className={`pl-verdict ${r.as === "v3" ? "ok" : "no"}`}>
      <h3><span>{AS_LABEL[r.as].t}</span><span className="pl-pts">{r.points ? `+${r.points}` : "0"}</span></h3>
      <p>{AS_LABEL[r.as].d}</p>
      {r.dev && <div className="pl-mini2"><span>Catches <b>{pct(tpr(r.dev))}</b> of failures</span><span>Passes <b>{pct(tnr(r.dev))}</b> of good results</span></div>}
      {r.hurts.length > 0 && <><div className="k">BLOCKS THAT HURT</div>{r.hurts.map((h) => <p key={h} style={{ margin: "2px 0" }}>✕ {h}</p>)}</>}
      {r.missing.length > 0 && <><div className="k">MISSING</div>{r.missing.map((h) => <p key={h} style={{ margin: "2px 0" }}>○ {h}</p>)}</>}
      {r.as === "v3" && <><div className="k">WHAT TO TAKE AWAY</div><p>Six blocks: one job, labelled inputs, the definition, what not to count, examples, reasoning then a fixed verdict. Same anatomy as J1.</p></>}
    </div>}
  </>;
}

function League({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const r = s.leagueRes;
  const set = (kind: string, j: JV, v: Verdict) => !r && up({ league: { ...s.league, [kind]: { ...s.league[kind], [j]: v } } });
  const acc = JUDGES.J2.byKind;
  return <>
    <div className="pl-roundbar" style={I(0)}><span>B · Judge workshop</span><span>{r ? `${r.right} of 18 right` : "Predict"}</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Judge league</h1>
    <p className="pl-lead" style={I(1)}>Three J2 judges face six tricky results. For each, predict what the judge says: <b>PASS or FAIL</b>. Then see what they really did.</p>
    <div className="pl-league" style={I(2)}>
      <div className="pl-league-h"><span />{LEAGUE_JUDGES.map((j) => <b key={j.k}>{j.name}<small>{j.note}</small></b>)}</div>
      {LEAGUE_KINDS.map((k, i) => (
        <div key={k.kind} className="pl-league-r" style={{ animation: `plRise .35s ${0.06 * i}s both` }}>
          <div><b>{k.kind}</b><small>Asked “{k.ask}”, got {k.got}. Experts: <i>{k.expert}</i></small></div>
          {LEAGUE_JUDGES.map((j) => {
            const mine = s.league[k.kind]?.[j.k], real = r?.key[k.kind]?.[j.k];
            return (
              <div key={j.k} className={`pl-cell ${r ? (mine === real ? "ok" : "no") : ""}`}>
                {r ? <><b>{real}</b><small>{mine === real ? "✓ you" : `✕ you: ${mine}`}<br />{pct(acc[k.kind][j.k])} match experts</small></>
                  : (["PASS", "FAIL"] as const).map((v) => <button key={v} aria-pressed={mine === v} onClick={() => set(k.kind, j.k, v)}>{v}</button>)}
              </div>
            );
          })}
        </div>
      ))}
    </div>
    {r && <div className={`pl-verdict ${r.right >= 13 ? "ok" : "no"}`}>
      <h3><span>{r.right} of 18 predictions right</span><span className="pl-pts">+{r.points}</span></h3>
      <div className="k">WHAT TO TAKE AWAY</div>
      <p>The lenient judge passes everything, so it misses the near neighbour and the blouse piece. The over-strict one fails shades, unisex items and ₹520 bedsheets: that&apos;s why v2 passed only {pct(tnr(JUDGES.J2.versions.v2.dev))} of good results. Only the calibrated judge gets all six right, because its prompt says what not to count.</p>
    </div>}
  </>;
}

/* ───────────────────────── part C ───────────────────────── */

function Splits({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const sp = JUDGES.J1.splits;
  const a: A = s.ans.v1 || { pick: null, res: null };
  const [busy, setBusy] = useState(false);
  async function lock() {
    if (a.pick === null) return;
    setBusy(true);
    try { const res = await grade<Res>({ id: "v1", pick: a.pick }); up({ ans: { ...s.ans, v1: { ...a, res } } }); } catch {}
    setBusy(false);
  }
  return <>
    <Head k="C · Validate" t="Three drawers" l="The 600 labelled items are split before anyone writes a prompt. Each drawer has one job." />
    <div className="pl-drawers" style={I(3)}>
      {([["dev", "Dev", "Tune here. Read the misses, fix the prompt, run again, as often as you like."], ["validation", "Validation", "Check here after tuning. You didn't tune on it, so it tells you if the fix is real."], ["test", "Test", "Sealed. Open once, at the very end, and report that number."]] as const).map(([k, t, d], i) => (
        <div key={k} className={`pl-drawer ${k}`} style={{ animationDelay: `${0.3 + i * 0.2}s` }}>
          <b>{t}{k === "test" && <span className="seal" aria-hidden="true"><Lock /></span>}</b><span className="n">{sp[k]}</span><small>{d}</small>
        </div>
      ))}
    </div>
    {!s.peeked && !s.envelope && <button className="pl-peek" style={I(4)} onClick={() => up({ peeked: true })}>Peek at the test numbers now</button>}
    {s.peeked && <div className="pl-verdict no" style={I(4)}><h3><span>You peeked</span><span className="pl-pts">−2</span></h3><p>The test set is now spent: anything you tune after seeing it fits the test set too, and its number stops meaning anything. In real work, you&apos;d need fresh test data.</p></div>}
    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 8 }}>
      <p className="pl-note" style={{ margin: 0, fontWeight: 700 }}>{SPLIT_Q.prompt}</p>
      <div className="pl-opts col">
        {SPLIT_Q.options.map((o, k) => {
          const ok = !!a.res && k === a.res.answer, no = !!a.res && k === a.pick && !a.res.right;
          return <button key={o} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={a.pick === k} disabled={!!a.res} onClick={() => up({ ans: { ...s.ans, v1: { ...a, pick: k } } })}>{ok ? "✓ " : no ? "✕ " : ""}{o}</button>;
        })}
      </div>
      {!a.res ? <button className="pl-opt" style={{ justifySelf: "start" }} disabled={a.pick === null || busy} onClick={lock}>{busy ? "Checking…" : "Lock in"}</button>
        : <p className="pl-note pl-why" style={{ margin: 0 }}>{a.res.right ? "✓ " : "✕ "}{a.res.why}</p>}
    </div>
  </>;
}

function Envelope({ s }: { s: State }) {
  const rows = (["J1", "J2"] as const).map((j) => ({ j, val: JUDGES[j].versions.v3.validation, test: JUDGES[j].versions.v3.test }));
  return <>
    <Head k="C · Validate" t="The sealed envelope" l="Both judges are tuned and checked on validation. One last step: the test set, opened exactly once." />
    <div className={`pl-envelope ${s.envelope ? "open" : ""}`} style={I(3)} aria-hidden="true">
      <div className="flap" /><div className="body"><span>TEST · {JUDGES.J1.splits.test} + {JUDGES.J2.splits.test} items</span></div>
    </div>
    {s.envelope && <div className="pl-card" style={{ animation: "plRise .5s .3s both" }}>
      <Label>V3 JUDGES · VALIDATION VS TEST</Label>
      <table className="pl-table">
        <thead><tr><th>Judge</th><th>Validation</th><th>Test</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.j}><td><b>{r.j}</b><br /><small>{r.j === "J1" ? "Rewrite keeps the ask" : "Result is what was asked"}</small></td>
            <td>Catches {pct(tpr(r.val))}<br />Passes {pct(tnr(r.val))}</td>
            <td><b>Catches {pct(tpr(r.test))}</b><br /><b>Passes {pct(tnr(r.test))}</b></td></tr>
        ))}</tbody>
      </table>
      <p className="pl-note" style={{ margin: "8px 0 0" }}>{s.peeked ? "You peeked earlier, so these numbers are less trustworthy: you may have tuned toward them. No Rigor bonus." : "+2 Rigor: you opened it once, at the end. J1 dropped a little from validation to test, which is normal. These are the numbers you report."}</p>
    </div>}
  </>;
}

/* ───────────────────────── end + case file ───────────────────────── */

function End({ s, pts }: { s: State; pts: number }) {
  const right = (ids: string[]) => ids.filter((id) => s.ans[id]?.res?.right).length;
  const routed = s.routeRes?.right ?? 0;
  const bugs = right(BUGS.map((b) => b.id));
  const built = s.bestBuild >= 5;
  const league = s.leagueRes?.right ?? 0;
  const builder = routed >= 8 && bugs >= 4 && built && league >= 13;
  const cards = CONCEPTS.filter((c) => c.act === 3);
  return <>
    <Head k="Act 3 complete" t={builder ? "You can build a checker you trust" : "You're close to Judge Builder"} l="Ten lines routed, two judges written, validated and opened once on test." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RANK</Label>
      <div style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 600 }}>{builder ? "Judge Builder" : "Judge Builder in training"}</div>
      <div className="pl-ranks">
        <span className={routed >= 8 ? "ok" : ""}>Lines routed <b>{routed}/10</b></span>
        <span className={bugs >= 4 ? "ok" : ""}>Bugs found <b>{bugs}/6</b></span>
        <span className={built ? "ok" : ""}>J2 built <b>{built ? "v3" : "not yet"}</b></span>
        <span className={league >= 13 ? "ok" : ""}>League <b>{league}/18</b></span>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!builder && " · the rank needs 8 routes, 4 bugs, a v3 build and 13 league calls"}</div>
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Send each rubric line to code or an LLM judge, and design targeted test inputs.</li>
        <li>Write a judge prompt: one job, labelled inputs, definition, what not to count, examples, reason first, fixed output.</li>
        <li>Read a judge by catch rate and pass rate, tune on dev, check on validation, open test once.</li>
      </ul>
    </div>
    <div className="pl-card soft pl-note" style={I(5)}>
      <Label>CEO QUESTION 3 · HOW WILL WE KNOW AFTER LAUNCH?</Label>
      Eight code checks and two validated judges run on every search. J1 catches {pct(tpr(JUDGES.J1.versions.v3.test))} of rewrite failures, J2 {pct(tpr(JUDGES.J2.versions.v3.test))} of wrong results, and a person samples Tamil-English and Bengali-English where J1 is weakest. Act 4 decides whether to ship.
    </div>
    <div className="pl-card soft" style={{ ...I(6), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>YOUR JUDGE PROMPT · J2</Label>
      {s.blocks.length ? <pre className="pl-mono" style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: 12 }}>{J2_BLOCKS.filter((b) => s.blocks.includes(b.id)).map((b) => b.text).join("\n")}</pre> : <span className="pl-note">Build it in the judge workshop.</span>}
    </div>
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(8)}><b>This week at work:</b> take one judge prompt your team uses and check it against the seven parts. Then label 30 outputs yourself and count its catch rate and pass rate.</div>
    <div className="pl-card soft" style={I(9)}><Label>YOUR ROAD TO LAUNCH</Label><Road at={3} /></div>
    <div className="pl-node" style={{ ...I(10), opacity: .7, animation: "none" }}>
      <span className="pl-ico" style={{ background: "var(--soft)" }}><Lock /></span>
      <div><b>Next · Act 4: Decide</b><small>Triage, a twist, the launch review and your ship memo. Opening next.</small></div>
      <span />
    </div>
  </>;
}

function CaseFile({ s, pts }: { s: State; pts: number }) {
  const at = (sc: Screen) => s.step >= SCREENS.indexOf(sc);
  const cards = CONCEPTS.filter((c) => c.act === 3 && at(c.at as Screen));
  const code = Object.values(s.routes).filter((v) => v === 0).length, judge = Object.values(s.routes).filter((v) => v === 1).length;
  const lines = [
    s.routeRes && `Routing: ${code} code, ${judge} judge (${s.routeRes.right}/10 match)`,
    s.buildRes && `J2 prompt: ${AS_LABEL[s.buildRes.as].t.replace("Behaves like the team's ", "")}`,
    s.leagueRes && `League: ${s.leagueRes.right}/18`,
    s.envelope && `Test opened once${s.peeked ? " (after a peek)" : ""}`,
  ].filter(Boolean) as string[];
  return (
    <aside className="pl-file" aria-label="Case file">
      <div className="pl-card">
        <h4>CASE FILE · HINGLISH SEARCH</h4>
        <div className="row"><span>Launch in</span><span className="num">1 day</span></div>
        <div className="row" style={{ fontSize: 12, color: "var(--muted)" }}><span>Act</span><span>3 of 4 · Automate</span></div>
      </div>
      <div className="pl-card">
        <h4>EVAL SENSE</h4>
        <div className="row"><span>Points</span><span className="num"><span key={pts} className={pts ? "pl-bump" : ""}>{pts}</span></span></div>
      </div>
      <div className="pl-card">
        <h4>YOUR CHECKS SO FAR</h4>
        {lines.length ? <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <div className="empty">Your routing plan and judges appear here.</div>}
      </div>
      <div className="pl-card">
        <h4>CONCEPT DECK · {cards.length}</h4>
        {cards.length ? <ul>{cards.map((c) => <li key={c.id}><b>{c.term}</b>: {c.plain}</li>)}</ul> : <div className="empty">Cards unlock as you play.</div>}
      </div>
      <div className="pl-card">
        <h4>HOW SCORING WORKS</h4>
        <ul><li>+1 per right answer or route</li><li>J2 build: v3 +5 · v2 +2 · v1 +1</li><li>League: +1 per 3 right</li><li>Rigor: open test once +2, peek −2</li></ul>
      </div>
    </aside>
  );
}
