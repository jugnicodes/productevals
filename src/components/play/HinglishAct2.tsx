"use client";
/**
 * Act 2 of case 13-02 (Hinglish search): "Name". From notes to rubric definitions.
 * A · find the modes: query surgeon → file the notes → saturation → merge or split → expert taxonomy
 * B · rubric school: anatomy → six qualities → definition doctor → line builder + stress test → levels →
 *     lines you didn't see → criteria drift → write your own
 * C · apply it: edge-case court → reviewer room → label queue → dashboard autopsy → transfer check → result
 * Needs a free account: progress is saved to it (/api/play/progress). Answers are graded on the server.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ADDED_V2, AUTOPSY, BUILDER, CHECK2, COURT, DOCTOR, LABELLED, LEVELS, LINE, MERGE, MODES, PANEL, QUALITIES, QUEUE,
  PILES, REVIEWERS, SATURATION, SATURATION_Q, SORT_CARDS, SURGEON, V1, WALL_DEFAULT, WALL_PANEL, type Item,
} from "@/content/play/hinglish/act2";
import { CONCEPTS } from "@/content/play/hinglish/shared";
import { Confetti, FloatPts, FxButton } from "./fx";
import { Deck, type A, type Res } from "./deck";
import { Arrow, ConceptCard, Cta, Head, I, Label } from "./kit";
import { Road } from "./scenes";
import "./play.css";

type Part = "rule" | "sort" | "pass" | "fail" | "edge";
type BuildRes = { parts: Record<Part, boolean>; why: Record<Part, string>; stress: { id: string; yours: string; expert: string }[]; agree: number; points: number };
type State = {
  step: number;
  idx: Record<string, number>;
  ans: Record<string, A>;
  sort: { i: number; picks: Record<string, Res & { pick: number }> };
  build: { rule: number | null; sort: Record<string, "counts" | "doesnt">; pass: number | null; fail: number | null; edge: number | null; res: BuildRes | null; runs: number };
  own: { rule: string; counts: string; doesnt: string; edge: string; ticks: boolean[]; stage: 0 | 1 | 2 };
  opened: string[];
};

const SCREENS = ["intro", "surgeon", "wall", "saturation", "merge", "reveal", "metrics", "anatomy", "qualities", "doctor", "builder", "levels", "unseen", "drift", "write", "court", "reviewers", "queue", "autopsy", "check", "end"] as const;
type Screen = (typeof SCREENS)[number];
const DECKS: Partial<Record<Screen, { items: Item[]; title: string; lead: string; part: string }>> = {
  surgeon: { items: SURGEON, part: "A · Find the modes", title: "Query surgeon", lead: "Warm-up. Ten searches in five languages: tap the word the system lost or changed. Compare the words with the rewrite." },
  saturation: { items: [SATURATION_Q], part: "A · Find the modes", title: "When do you stop reading?", lead: "The panel kept reading after you. Each batch is 10 more failing traces." },
  merge: { items: MERGE, part: "A · Find the modes", title: "Merge or split?", lead: "Good failure modes are separate enough to fix separately. " },
  doctor: { items: DOCTOR, part: "B · Rubric school", title: "Definition doctor", lead: "A bad definition shows up as reviewers disagreeing. Each card has a weak rubric line and two reviewers who applied it to the same search. Pick the rewrite that would make them agree." },
  levels: { items: LEVELS, part: "B · Rubric school", title: "How hard is each line?", lead: "Must: it has to happen. Must never: a hard line. Should: nice to have." },
  court: { items: COURT, part: "C · Apply it", title: "Edge-case court", lead: "Ten hard cases, one per rubric line. Rule on each, " },
  reviewers: { items: REVIEWERS, part: "C · Apply it", title: "Reviewer room", lead: "Real round-1 disagreements between Asha, Imran and Revathi on O1. You decide, using the rule, not the vote." },
  queue: { items: QUEUE, part: "C · Apply it", title: "Label the queue", lead: "Ten fresh traces. Which line does each one fail, if any?" },
  autopsy: { items: AUTOPSY, part: "C · Apply it", title: "Dashboard autopsy", lead: "The team's dashboard says PASS. Find out why it's wrong." },
  check: { items: CHECK2, part: "Does it transfer?", title: "A different product", lead: "A food delivery app. Same skills, new words." },
};
const blank = (): State => ({
  step: 0, idx: {}, ans: {},
  sort: { i: 0, picks: {} },
  build: { rule: null, sort: {}, pass: null, fail: null, edge: null, res: null, runs: 0 },
  own: { rule: "", counts: "", doesnt: "", edge: "", ticks: [false, false, false, false, false, false], stage: 0 },
  opened: [],
});
const ACT1_STORE = "evals-play:hinglish-act1:v3";

async function grade<T>(body: object): Promise<T> {
  const r = await fetch("/api/play/hinglish/act2", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that answer.");
  return r.json();
}

/** Notes to file: the learner's own Act 1 note where they wrote one, the expert's otherwise, plus panel notes. */
type Note = { id: string; text: string; src: "mine" | "act1" | "panel"; lang: string; area: string };
function sortNotes(): Note[] {
  let a1: Record<string, { note?: string; noted?: boolean }> = {};
  try { a1 = JSON.parse(localStorage.getItem(ACT1_STORE) ?? "{}").ans ?? {}; } catch {}
  return SORT_CARDS.map((c) => {
    const panel = WALL_PANEL.find((p) => p.id === c.id);
    if (panel) return { ...c, text: panel.text, src: "panel" as const };
    const own = a1[c.id]?.noted && a1[c.id]?.note?.trim();
    return { ...c, text: own || WALL_DEFAULT[c.id], src: own ? "mine" as const : "act1" as const };
  });
}
/** A mode counts as found when both of its notes were filed where the experts filed them. */
const foundModes = (s: State) => PILES.map((p) => p.id).filter((id) => {
  const mine = Object.values(s.sort.picks).filter((r) => PILES[r.answer].id === id);
  return mine.length === 2 && mine.every((r) => r.right);
});

export default function HinglishAct2({ name }: { name: string }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const [notes, setNotes] = useState<Note[]>([]);
  const [hunch, setHunch] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);

  // Load saved progress from the account. Always open on the first screen and offer "Continue".
  useEffect(() => {
    setNotes(sortNotes());
    try { const h = JSON.parse(localStorage.getItem(ACT1_STORE) ?? "{}").hunch; if (typeof h === "number") setHunch(["Understand", "Retrieve", "Rank & show", "Not sure"][h]); } catch {}
    fetch("/api/play/progress?story=hinglish&act=2").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.state && d.state.step > 0) setSaved({ ...blank(), ...d.state, sort: d.state.sort ?? blank().sort });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  // Save to the account, debounced. While a saved run is on offer, don't overwrite it.
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => {
      fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: "hinglish", act: 2, state: s }) }).catch(() => {});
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

  // ── file the notes, builder
  const card = notes[s.sort.i];
  async function file(pick: number) {
    if (!card || s.sort.picks[card.id] || busy) return;
    setBusy(true); setErr("");
    try {
      const res = await grade<Res>({ id: "sort", note: card.id, pick });
      setSaved(null);
      setS((x) => ({ ...x, sort: { ...x.sort, picks: { ...x.sort.picks, [card.id]: { ...res, pick } } } }));
      setFx({ k: Date.now(), pts: res.points, ok: res.right });
      // A right call moves on by itself; a wrong one waits so the reason can be read.
      if (res.right) setTimeout(() => setS((x) => (x.sort.i === s.sort.i ? { ...x, sort: { ...x.sort, i: x.sort.i + 1 } } : x)), 1100);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  async function runBuilder() {
    const b = s.build;
    setBusy(true); setErr("");
    try { const res = await grade<BuildRes>({ id: "builder", parts: { rule: b.rule, sort: b.sort, pass: b.pass, fail: b.fail, edge: b.edge } }); up({ build: { ...b, res, runs: b.runs + 1 } }); setFx({ k: Date.now(), pts: res.points, ok: res.agree === 6 }); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── score
  const mcqPts = Object.values(s.ans).reduce((t, x) => t + (x.res?.points ?? 0), 0);
  const pts = mcqPts + Object.values(s.sort.picks).filter((r) => r.right).length + (s.build.res?.points ?? 0) + (s.own.stage === 2 ? 2 : 0);
  const b = s.build;
  const buildReady = b.rule !== null && b.pass !== null && b.fail !== null && b.edge !== null && BUILDER.phrases.every((p) => b.sort[p.id]);
  const own = s.own;
  const ownReady = own.rule.trim().length > 12 && own.counts.trim().length > 4 && own.doesnt.trim().length > 4;

  return (
    <div className="pl">
      <div className="pl-top" ref={top}>
        <Link href="/play"><Arrow left /> Story mode</Link>
        <span className="pl-case">Case 13-02 · Act 2 of 4 · Name</span>
      </div>
      <div className="pl-wrap">
        <main className="pl-stage" aria-live="polite">
          <div className="pl-dots" aria-label={`Screen ${s.step + 1} of ${SCREENS.length}`}>
            {SCREENS.map((k, i) => <i key={k} className={i < s.step ? "done" : i === s.step ? "now" : ""} />)}
          </div>
          <div className="pl-mini"><span>Launch in 2 days</span><span>Eval Sense {pts}</span></div>

          <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
            {screen === "intro" && <Intro name={name} />}
            {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} extra={screen === "saturation" ? <SatChart /> : screen === "reviewers" ? <AgreeMeter /> : screen === "autopsy" ? <Dashboard /> : null} />}
            {screen === "wall" && <FileNotes s={s} notes={notes} file={file} busy={busy} />}
            {screen === "reveal" && <Reveal found={foundModes(s)} />}
            {screen === "metrics" && <Metrics />}
            {screen === "anatomy" && <Anatomy opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
            {screen === "qualities" && <Qualities />}
            {screen === "builder" && <Builder s={s} up={up} />}
            {screen === "unseen" && <Unseen />}
            {screen === "drift" && <Drift />}
            {screen === "write" && <WriteOwn s={s} up={up} />}
            {screen === "end" && <End s={s} pts={pts} hunch={hunch} />}
            {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
          </div>

          <div className="pl-cta">
            <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={44} />}</div>
            {screen === "intro" && <Cta onClick={next} wait>Start: the query surgeon</Cta>}
            {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
            {deck && item && (!a.res
              ? <Cta onClick={lockItem} disabled={a.pick === null || busy} wait className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Lock in"}</Cta>
              : <Cta onClick={nextItem} wait>{di < deck.items.length - 1 ? "Next" : "Continue"}</Cta>)}
            {screen === "wall" && card && s.sort.picks[card.id] && !s.sort.picks[card.id].right && <Cta onClick={() => up({ sort: { ...s.sort, i: s.sort.i + 1 } })} wait>{s.sort.i < notes.length - 1 ? "Next note" : "See your piles"}</Cta>}
            {screen === "wall" && notes.length > 0 && !card && <Cta onClick={next} wait>When do you stop reading?</Cta>}
            {screen === "reveal" && <Cta onClick={next} wait>Turn them into metrics</Cta>}
            {screen === "metrics" && <Cta onClick={next} wait>Start rubric school: define a metric</Cta>}
            {screen === "anatomy" && <Cta onClick={next} wait>{s.opened.length < 10 ? `Next (${s.opened.length}/10 parts explored)` : "Next: what good looks like"}</Cta>}
            {screen === "qualities" && <Cta onClick={next} wait>Practise: the definition doctor</Cta>}
            {screen === "builder" && (!b.res
              ? <Cta onClick={runBuilder} disabled={!buildReady || busy} wait className={buildReady ? "go" : ""}>{busy ? "Running…" : buildReady ? "Run the stress test" : "Finish all five parts"}</Cta>
              : <Cta onClick={next} wait>Next: how hard is each line?</Cta>)}
            {screen === "builder" && b.res && b.res.agree < 6 && <button className="pl-link" onClick={() => up({ build: { ...b, res: null } })}>Fix it and run again</button>}
            {screen === "unseen" && <Cta onClick={next} wait>See how the rubric drifted</Cta>}
            {screen === "drift" && <Cta onClick={next} wait>Write one yourself</Cta>}
            {screen === "write" && (own.stage === 0
              ? <Cta onClick={() => up({ own: { ...own, stage: 1 } })} disabled={!ownReady} wait>{ownReady ? "Check it against the six qualities" : "Write the rule, a counts and a doesn't count"}</Cta>
              : own.stage === 1
                ? <Cta onClick={() => { up({ own: { ...own, stage: 2 } }); setFx({ k: Date.now(), pts: 2, ok: true }); }} wait>Compare with the expert line</Cta>
                : <Cta onClick={next} wait>Part C: apply it</Cta>)}
            {screen === "end" && <>
              <Link href="/play" className="pl-btn wait"><span className="pl-btn-in">Back to story mode <Arrow /></span></Link>
              <FxButton className="ghost" onClick={() => setS(blank())}>Replay act 2</FxButton>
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
    <Head k="Act 2 · Name" t="Two days to launch" l={`Welcome back${name ? `, ${name.split(" ")[0]}` : ""}. You read 27 searches. Now turn what you saw into something a whole team can check the same way.`} />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>MEET THE EXPERT PANEL</Label>
      <div style={{ display: "flex", gap: 10 }}>
        {["Asha", "Imran", "Revathi"].map((n, k) => (
          <div key={n} className="pl-person" style={{ animationDelay: `${0.3 + k * 0.15}s` }}><span className="pl-av big">{n[0]}</span><b>{n}</b></div>
        ))}
      </div>
      <p className="pl-note" style={{ margin: 0 }}>They labelled 600 traces, three rounds each. In round 1 they disagreed a lot. By round 3 they agreed on everything. What changed was the <b>definitions</b>. You&apos;ll see why.</p>
    </div>
    <div className="pl-card soft" style={{ ...I(4), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THIS ACT, IN THREE PARTS</Label>
      {[["A", "Find the modes", "Group notes into named failure modes, and know when to stop reading."], ["B", "Rubric school", "Turn each error pattern into a metric, and define it in enough detail that two strangers apply it the same way."], ["C", "Apply it", "Rule on hard cases, settle reviewer fights, label a queue, and catch a lying dashboard."]].map(([k, t, d]) => (
        <div key={k} className="pl-step"><b>{k}</b><div><strong>{t}</strong><span>{d}</span></div></div>
      ))}
    </div>
    <div className="pl-card soft pl-note" style={I(5)}>
      <Label>THE CEO&apos;S QUESTIONS</Label>
      <div>1. How many fail? <b style={{ color: "var(--green)" }}>✓ First answer from Act 1</b></div>
      <div>2. How bad is it? <b style={{ color: "var(--blue)" }}>← this act</b></div>
      <div style={{ color: "var(--muted)" }}>3. How will we know after launch? Act 3</div>
    </div>
  </>;
}

function FileNotes({ s, notes, file, busy }: { s: State; notes: Note[]; file: (k: number) => void; busy: boolean }) {
  const card = notes[s.sort.i];
  const r = card ? s.sort.picks[card.id] : undefined;
  const inPile = (k: number) => notes.filter((n) => s.sort.picks[n.id]?.pick === k);
  const right = Object.values(s.sort.picks).filter((x) => x.right).length;
  const done = notes.length > 0 && !card;
  return <>
    <div className="pl-roundbar" style={I(0)}><span>A · Find the modes</span><span>{done ? `${right} of ${notes.length} like the experts` : `Note ${Math.min(s.sort.i + 1, notes.length)} of ${notes.length}`}</span></div>
    <div className="pl-progress" style={I(0)}><i style={{ width: `${(Object.keys(s.sort.picks).length / Math.max(1, notes.length)) * 100}%` }} /></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>{done ? "Six piles, six fixes" : "File the notes"}</h1>
    {!done && s.sort.i === 0 && <p className="pl-lead" style={I(1)}>Your Act 1 notes, plus a few from the panel. Put each one in the pile for <b>what caused it</b>. Same cause, same fix. Ignore the language and the product: they&apos;re there to tempt you.</p>}
    {card && <div key={card.id} className={`pl-filecard ${r ? (r.right ? "ok" : "no") : ""}`}>
      <div className="pl-tags"><span>{card.lang}</span><span className="area">{card.area}</span><small>{card.src === "mine" ? "your note" : card.src === "act1" ? "from act 1" : "from the panel"}</small></div>
      <p>{card.text}</p>
      {r && <div className="pl-fileres">{r.right ? <b>✓ {PILES[r.answer].name}</b> : <><b>✕ The experts put this in “{PILES[r.answer].name}”</b><br /></>}<span>{r.why}</span></div>}
    </div>}
    <div className="pl-piles" role="group" aria-label="Piles">
      {PILES.map((p, k) => {
        const n = inPile(k);
        const hot = r && (k === r.answer ? "key" : k === r.pick && !r.right ? "miss" : "");
        return (
          <button key={p.id} className={`pl-pile ${hot || ""}`} disabled={!card || !!r || busy} onClick={() => file(k)}>
            <b>{p.name}</b>
            <small>{p.cause}</small>
            <span className="stack" aria-label={`${n.length} filed`}>{n.map((x) => <i key={x.id} className={s.sort.picks[x.id].right ? "" : "x"} />)}</span>
            {done && <ul className="pl-pilenotes">{notes.filter((x) => s.sort.picks[x.id]?.answer === k).map((x) => <li key={x.id}>{x.text}<em>{x.lang} · {x.area}</em></li>)}</ul>}
          </button>
        );
      })}
    </div>
    {done && <div className={`pl-verdict ${right >= 9 ? "ok" : "no"}`}>
      <h3><span>{right} of {notes.length} filed like the experts</span><span className="pl-pts">+{right}</span></h3>
      <div className="k">WHAT YOU JUST DID</div>
      <p>That&apos;s axial coding: turning one-off notes into a few named failure modes. Notice that every pile mixes languages and products. A pile named by cause tells an engineer what to fix; a pile named “Hinglish problems” doesn&apos;t.</p>
      <p style={{ marginTop: 6 }}>In real work you&apos;d name the piles yourself. You&apos;ll practise that next, with merge or split.</p>
    </div>}
  </>;
}

function SatChart() {
  return (
    <div className="pl-card soft" style={I(2)}>
      <Label>NEW FAILURE MODES FOUND, PER BATCH OF 10 FAILURES</Label>
      <div className="pl-satbars">
        {SATURATION.map((v, k) => (
          <div key={k}><i style={{ height: `${8 + v * 18}px`, animationDelay: `${0.2 + k * 0.15}s` }} /><b>{v}</b><small>{k + 1}</small></div>
        ))}
      </div>
    </div>
  );
}

function Reveal({ found }: { found: string[] }) {
  const two = LABELLED.failsPerTrace["2"], one = LABELLED.failsPerTrace["1"];
  return <>
    <Head k="A · The expert taxonomy" t="Six failure modes in 2,000 traces" l="What the experts counted after labelling every trace. Yours are ticked." />
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 8 }}>
      {MODES.map((m, k) => {
        const hit = found.includes(m.id);
        return (
          <div key={m.id} className="pl-bar" style={{ gridTemplateColumns: "1fr 90px 36px", ...I(k) }}>
            <span>{hit ? "✓ " : ""}<b>{m.id}</b> · {m.name}</span>
            <span className="t"><i className={hit ? "good" : ""} style={{ width: `${(m.count / 139) * 100}%`, ...I(k + 6) }} /></span><b>{m.count}</b>
          </div>
        );
      })}
    </div>
    <div className="pl-card pl-note" style={I(4)}>
      <Label>{LABELLED.fail} OF {LABELLED.n.toLocaleString("en-IN")} TRACES FAIL</Label>
      {one} fail one way, and <b>{two} fail two ways at once</b>, like “golapi saree kam daam” in Act 1. So: <b>first failure is for blame</b> (what to fix), <b>all failures are for counting</b> (how big each mode is).
    </div>
    <div className="pl-card soft pl-note" style={I(5)}>Every one of these modes happens inside <b>Understand</b>. That&apos;s why the codes start with a letter for the job: O for the output fields, T for language, G for names.</div>
  </>;
}

/* ───────────────────────── part B ───────────────────────── */

/** Bridge: each error pattern becomes a metric (a pass/fail rubric line) that can be measured on every search. */
function Metrics() {
  const n = LABELLED.n;
  return <>
    <Head k="B · Rubric school" t="From error patterns to a rubric" l="A rubric is a set of metrics, one for each error pattern you found. Each metric is a pass/fail check, defined in enough detail that anyone checking a search gives the same verdict." />
    <div className="pl-metricmap" style={I(3)}>
      <div className="h"><span>Error pattern you filed</span><span>Metric that measures it</span></div>
      {MODES.map((m, k) => {
        const l = LINE(m.id);
        return (
          <div key={m.id} className="row" style={{ animationDelay: `${0.25 + k * 0.12}s` }}>
            <div className="pat">{PILES.find((p) => p.id === m.id)?.name}</div>
            <span className="arrow" aria-hidden="true">→</span>
            <div className="met"><b>{m.id} · {l.name}</b><small>{l.rule}</small><em>Failed in {m.count} of {n.toLocaleString("en-IN")} labelled searches</em></div>
          </div>
        );
      })}
    </div>
    <div className="pl-card soft pl-note" style={I(4)}>
      <Label>WHY A NAME ISN&apos;T ENOUGH</Label>
      “Brand translated” is a pattern. To <b>measure</b> it on a million searches, you need a check with a clear pass and fail: what exactly counts, what doesn&apos;t, and how to rule on the hard cases. Writing that down is defining the metric.
    </div>
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <b>What&apos;s next:</b> take one metric apart, learn what makes a definition good, fix bad ones, then build and write your own. Later you&apos;ll add four metrics your notes didn&apos;t show.
    </div>
  </>;
}

const ANATOMY: { k: string; label: string; field: string; why: string }[] = [
  { k: "id", label: "ID and level", field: "O2 · Must", why: "A short code so notes, judges and dashboards can point at one line. The level says how hard it is." },
  { k: "name", label: "Name", field: "name", why: "Plain words anyone can say in a meeting." },
  { k: "rule", label: "Rule", field: "rule", why: "The check itself: binary, observable, one thing." },
  { k: "counts", label: "Counts as failure", field: "counts_as_failure", why: "Draws the failing side of the line." },
  { k: "doesnt", label: "Doesn't count", field: "doesnt_count", why: "Draws the passing side. Most disagreements live here." },
  { k: "pass", label: "Pass example", field: "pass_example", why: "A real example of a pass, in the shopper's language." },
  { k: "fail", label: "Fail example", field: "fail_example", why: "A real example of a fail." },
  { k: "edge", label: "Edge case and ruling", field: "edge_case_and_ruling", why: "The hard case, decided once, so nobody argues it again." },
  { k: "evidence", label: "Evidence to note", field: "evidence_to_note", why: "What a reviewer writes down, so every verdict can be checked." },
  { k: "sev", label: "Severity and who grades", field: "sev", why: "How much it hurts (1–4), and whether code, a judge or a person checks it. That's Act 3." },
];
function Anatomy({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  const o2 = LINE("O2") as unknown as Record<string, string | number>;
  return <>
    <Head k="B · Rubric school" t="Anatomy of a metric definition" l="One metric from the experts' rubric, O2, written out in full. Each metric is one rubric line. Tap each part to see what it's for." />
    <div className="pl-anatomy" style={I(3)}>
      {ANATOMY.map((p) => {
        const on = opened.includes(p.k);
        const val = p.field === "O2 · Must" ? "O2 · Must" : p.field === "sev" ? `Severity ${o2.severity} · graded by ${o2.graded_by}` : String(o2[p.field]);
        return (
          <button key={p.k} className={`pl-part ${on ? "on" : ""}`} onClick={() => open(p.k)} aria-expanded={on}>
            <small>{p.label}</small>
            <span>{val}</span>
            {on && <em>{p.why}</em>}
          </button>
        );
      })}
    </div>
  </>;
}

function Qualities() {
  return <>
    <Head k="B · Rubric school" t="Six qualities of a good definition" l="Every bad example below is the kind of line teams really write." />
    {QUALITIES.map((q, k) => (
      <div key={q.name} className="pl-quality" style={I(3 + k)}>
        <b>{k + 1}. {q.name}</b>
        <div className="bad"><span>✕</span>{q.bad}</div>
        <div className="good"><span>✓</span>{q.good}</div>
        <em>{q.why}</em>
      </div>
    ))}
  </>;
}

function Builder({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const b = s.build, r = b.res;
  const set = (p: Partial<State["build"]>) => !r && up({ build: { ...b, ...p } });
  const mark = (part: Part) => r ? <span className={`pl-tag ${r.parts[part] ? "" : "red"}`} style={{ marginLeft: 6, background: r.parts[part] ? "var(--green)" : undefined, color: r.parts[part] ? "#fff" : undefined }}>{r.parts[part] ? "✓" : "✕"}</span> : null;
  const Pick = ({ opts, val, on }: { opts: string[]; val: number | null; on: (k: number) => void }) => (
    <div className="pl-opts col">{opts.map((o, k) => <button key={o} className="pl-opt" aria-pressed={val === k} disabled={!!r} onClick={() => on(k)}>{o}</button>)}</div>
  );
  return <>
    <div className="pl-roundbar" style={I(0)}><span>B · Rubric school</span><span>{b.runs ? `Run ${b.runs}` : "Build it"}</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Build a line: T1</h1>
    <p className="pl-lead" style={I(1)}>“Mixed language is called mixed.” Assemble the definition from parts, then run it on six real queries.</p>
    <div className="pl-card soft" style={I(2)}><Label>1 · THE RULE {mark("rule")}</Label><Pick opts={BUILDER.rules} val={b.rule} on={(k) => set({ rule: k })} />{r && !r.parts.rule && <p className="pl-note pl-why">{r.why.rule}</p>}</div>
    <div className="pl-card soft" style={I(3)}>
      <Label>2 · COUNTS AS FAILURE, OR DOESN&apos;T COUNT? {mark("sort")}</Label>
      <div style={{ display: "grid", gap: 8 }}>
        {BUILDER.phrases.map((p) => (
          <div key={p.id} className="pl-sortrow">
            <span>{p.text}</span>
            <div>
              <button className="pl-opt" aria-pressed={b.sort[p.id] === "counts"} disabled={!!r} onClick={() => set({ sort: { ...b.sort, [p.id]: "counts" } })}>Counts</button>
              <button className="pl-opt" aria-pressed={b.sort[p.id] === "doesnt"} disabled={!!r} onClick={() => set({ sort: { ...b.sort, [p.id]: "doesnt" } })}>Doesn&apos;t</button>
            </div>
          </div>
        ))}
      </div>
      {r && !r.parts.sort && <p className="pl-note pl-why">{r.why.sort}</p>}
    </div>
    <div className="pl-card soft" style={I(4)}><Label>3 · A PASS EXAMPLE {mark("pass")}</Label><Pick opts={BUILDER.pass} val={b.pass} on={(k) => set({ pass: k })} /></div>
    <div className="pl-card soft" style={I(5)}><Label>4 · A FAIL EXAMPLE {mark("fail")}</Label><Pick opts={BUILDER.fail} val={b.fail} on={(k) => set({ fail: k })} /></div>
    <div className="pl-card soft" style={I(6)}><Label>5 · THE EDGE CASE {mark("edge")}</Label><Pick opts={BUILDER.edges} val={b.edge} on={(k) => set({ edge: k })} />{r && !r.parts.edge && <p className="pl-note pl-why">{r.why.edge}</p>}</div>
    {r && <div className="pl-card" style={{ animation: "plRise .4s both" }}>
      <Label>STRESS TEST · YOUR DEFINITION ON SIX QUERIES</Label>
      <table className="pl-table">
        <thead><tr><th>Query</th><th>Label</th><th>Yours</th><th>Experts</th></tr></thead>
        <tbody>{r.stress.map((x, k) => {
          const q = BUILDER.stress.find((y) => y.id === x.id)!;
          const off = x.yours !== x.expert;
          return <tr key={x.id} className={off ? "off" : ""} style={{ animation: `plRise .35s ${0.15 * k}s both` }}><td lang={/[\u0900-\u097F]/.test(q.query) ? "hi" : undefined}>{q.query}</td><td>{q.label}</td><td>{x.yours === "unclear" ? "?" : x.yours}</td><td>{x.expert}</td></tr>;
        })}</tbody>
      </table>
      <p className="pl-note" style={{ margin: "8px 0 0" }}><b>{r.agree} of 6 match the experts.</b> {r.agree === 6 ? "Your definition gives the same verdicts as the expert panel. That's what “two strangers apply it the same way” looks like." : r.stress.some((x) => x.yours === "unclear") ? "A vague rule gives no verdict at all: every reviewer would guess differently." : "The rows in red are where one word of your definition changed the verdict. Fix that part and run again."}</p>
    </div>}
  </>;
}

const UNSEEN: Record<string, string> = {
  O5: "An empty page looks like “we don't sell that”. You only know it's a failure if you check the catalog had a match.",
  T2: "Added words look helpful (“cotton kurti for women”). You only catch them by comparing word by word.",
  G2: "The results were right; only the page header was wrong. Easy to miss when you look at results.",
  X1: "Typos are rare in a small sample. You need targeted test inputs to measure them (Act 3).",
};
function Unseen() {
  return <>
    <Head k="B · Rubric school" t="Four lines your notes didn't give you" l="The expert rubric has ten lines, not six. Reading traces finds what breaks often. Some lines come from knowing the product." />
    {(["O5", "T2", "G2", "X1"] as const).map((id, k) => {
      const l = LINE(id);
      return <div key={id} className="pl-defcard" style={I(3 + k)}>
        <span className="pl-tagline">{l.level} · severity {l.severity}</span>
        <Label>{id} · {l.name}</Label>
        <p>{l.rule}</p>
        <em className="pl-why" style={{ display: "block" }}>Why it hid: {UNSEEN[id]}</em>
      </div>;
    })}
  </>;
}

function Drift() {
  return <>
    <Head k="B · Rubric school" t="The rubric changed after people read" l="The team's first rubric, written before anyone read outputs, next to the final one." />
    <div className="pl-card soft" style={I(3)}>
      <table className="pl-table">
        <thead><tr><th>v1 (before reading)</th><th>Final</th></tr></thead>
        <tbody>{V1.map((r, k) => <tr key={r.id} style={{ animation: `plRise .35s ${0.1 * k}s both` }}><td>{r.v1}</td><td><b>{r.id}</b> {r.final}</td></tr>)}
          {ADDED_V2.map((r, k) => <tr key={r.id} className="new" style={{ animation: `plRise .35s ${0.8 + 0.15 * k}s both` }}><td>(nothing)</td><td><b>{r.id}</b> {r.name} <span className="pl-tag" style={{ background: "var(--peach)" }}>added in v2</span></td></tr>)}
        </tbody>
      </table>
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
      Price words, mixed language and brand names are three of the six modes you just found. <b>Nobody predicted them at the whiteboard.</b> Definitions get better after you read traces, which is why Act 1 came before this act.
    </div>
  </>;
}

const CHECKS = ["Binary: pass or fail", "One thing only", "Observable in the trace", "Both sides drawn", "Examples in several languages", "An edge case ruled"];
function WriteOwn({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const o = s.own, set = (p: Partial<State["own"]>) => up({ own: { ...o, ...p } });
  const o3 = LINE("O3");
  const field = (k: "rule" | "counts" | "doesnt" | "edge", label: string, ph: string) => (
    <label className="pl-field">{label}<textarea className="pl-text" rows={2} value={o[k]} disabled={o.stage > 0} onChange={(e) => set({ [k]: e.target.value } as Partial<State["own"]>)} placeholder={ph} /></label>
  );
  return <>
    <Head k="B · Rubric school" t="Write your own: price words" l="O3 was added after reading. Write it yourself, as if the experts hadn't. Plain words are fine." />
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 10 }}>
      {field("rule", "Rule", "A price, as a number or a word, …")}
      {field("counts", "Counts as failure", "e.g. a cheap word that…")}
      {field("doesnt", "Doesn't count", "e.g. …")}
      {field("edge", "Edge case and your ruling (optional)", "e.g. “value pack”: …")}
    </div>
    {o.stage >= 1 && <div className="pl-card" style={{ animation: "plRise .4s both" }}>
      <Label>SELF-CHECK · TICK WHAT YOUR LINE DOES</Label>
      <div style={{ display: "grid", gap: 6 }}>{CHECKS.map((c, k) => (
        <label key={c} className="pl-checkrow"><input type="checkbox" checked={o.ticks[k]} disabled={o.stage === 2} onChange={() => set({ ticks: o.ticks.map((t, j) => (j === k ? !t : t)) })} />{c}</label>
      ))}</div>
    </div>}
    {o.stage === 2 && <div className="pl-defcard" style={{ animation: "plRise .4s both" }}>
      <span className="pl-tagline">The expert line · {o3.level} · severity {o3.severity}</span>
      <Label>O3 · {o3.name}</Label>
      <p>{o3.rule}</p>
      <div className="pl-note"><b>Counts:</b> {o3.counts_as_failure}<br /><b>Doesn&apos;t count:</b> {o3.doesnt_count}<br /><b>Edge:</b> {o3.edge_case_and_ruling}</div>
      <em className="pl-why" style={{ display: "block" }}>You ticked {o.ticks.filter(Boolean).length} of 6. Compare your wording side by side. Did you allow “any sensible cut-off for cheap”? That's the boundary that saves the most arguments.</em>
    </div>}
  </>;
}

/* ───────────────────────── part C extras ───────────────────────── */

function AgreeMeter() {
  const ag = PANEL.agreement as Record<string, number>;
  return (
    <div className="pl-card soft" style={I(2)}>
      <Label>PANEL AGREEMENT · ALL THREE GIVE THE SAME VERDICT</Label>
      {["1", "2", "3"].map((r, k) => (
        <div key={r} className="pl-bar" style={{ gridTemplateColumns: "70px 1fr 48px", ...I(k) }}>
          <span>Round {r}</span><span className="t"><i className={ag[r] >= 0.99 ? "good" : ""} style={{ width: `${ag[r] * 100}%`, ...I(k + 4) }} /></span><b>{Math.round(ag[r] * 1000) / 10}%</b>
        </div>
      ))}
      <p className="pl-note" style={{ margin: "6px 0 0", color: "var(--muted)" }}>Round-1 disagreements clustered on brand names ({(PANEL.disagreeRound1 as Record<string, number>).G1}) and product type ({(PANEL.disagreeRound1 as Record<string, number>).O1}), where the definitions were fuzziest.</p>
    </div>
  );
}

function Dashboard() {
  return (
    <div className="pl-dash" style={I(2)}>
      <div><small>Team dashboard · search quality</small><b>Category accuracy</b></div>
      <strong>93%</strong>
      <span className="pl-pass" style={{ animationDelay: ".6s" }}>PASS</span>
    </div>
  );
}

/* ───────────────────────── end + case file ───────────────────────── */

function End({ s, pts, hunch }: { s: State; pts: number; hunch: string | null }) {
  const right = (ids: string[]) => ids.filter((id) => s.ans[id]?.res?.right).length;
  const doctor = right(DOCTOR.map((d) => d.id));
  const court = right(COURT.map((c) => c.id));
  const matched = foundModes(s).length;
  const finder = matched >= 5 && doctor >= 5 && court >= 7;
  const cards = CONCEPTS.filter((c) => c.act === 2);
  return <>
    <Head k="Act 2 complete" t={finder ? "You can name what breaks" : "You're close to Pattern Finder"} l="Your notes became six named modes and a ten-line rubric your whole team can apply." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RANK</Label>
      <div style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 600 }}>{finder ? "Pattern Finder" : "Pattern Finder in training"}</div>
      <div className="pl-ranks">
        <span className={matched >= 5 ? "ok" : ""}>Modes matched <b>{matched}/6</b></span>
        <span className={doctor >= 5 ? "ok" : ""}>Lines fixed <b>{doctor}/6</b></span>
        <span className={court >= 7 ? "ok" : ""}>Court rulings <b>{court}/10</b></span>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!finder && " · the rank needs 5 modes, 5 fixed lines and 7 rulings"}</div>
    </div>
    {hunch && <div className="pl-card soft pl-note" style={I(4)}>
      <Label>YOUR ACT 1 HUNCH, REVEALED</Label>
      You guessed <b>{hunch}</b>. Across 2,000 expert-labelled traces, <b>every one of the six failure modes starts in Understand</b>. {hunch === "Understand" ? "Spot on." : "Retrieve and Rank & show do break, but far less often."}
    </div>}
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Group trace notes into failure modes named by cause, and stop reading at saturation.</li>
        <li>Write a rubric definition: binary, one thing, observable, both sides drawn, examples, an edge ruling.</li>
        <li>Settle reviewer disagreements with the rule, not the vote, and spot a one-line dashboard.</li>
      </ul>
    </div>
    <div className="pl-card soft pl-note" style={I(6)}>
      <Label>CEO QUESTION 2 · HOW BAD IS IT?</Label>
      Now you can answer by severity: two <b>Must never</b> lines are breaking (product type changes, brands translated), and the most common failures are all severity 3. Act 3 makes these checks run on every search.
    </div>
    <details className="pl-card soft pl-note" style={I(7)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(8)}><b>This week at work:</b> take one vague line from your own team&apos;s rubric and rewrite it with the six qualities. Ask two teammates to apply it to the same five outputs.</div>
    <div className="pl-card soft" style={I(9)}><Label>YOUR ROAD TO LAUNCH</Label><Road at={2} /></div>
    <Link href="/play/hinglish-search/act-3" className="pl-node" style={{ ...I(10), textDecoration: "none", color: "inherit" }}>
      <span className="pl-ico" style={{ background: "var(--sage)" }}><Arrow /></span>
      <div><b>Next · Act 3: Automate</b><small>Route each line to code or a judge, and learn to write and validate an LLM judge prompt. About 25 min.</small></div>
      <span />
    </Link>
  </>;
}

function CaseFile({ s, pts }: { s: State; pts: number }) {
  const at = (sc: Screen) => s.step >= SCREENS.indexOf(sc);
  const cards = CONCEPTS.filter((c) => c.act === 2 && at(c.at as Screen));
  const lines = [Object.keys(s.sort.picks).length > 0 && `Notes filed: ${Object.values(s.sort.picks).filter((r) => r.right).length}/${Object.keys(s.sort.picks).length} like the experts`, s.build.res && `T1 built: ${s.build.res.agree}/6 agree`, s.own.stage === 2 && "O3 written in your words"].filter(Boolean) as string[];
  return (
    <aside className="pl-file" aria-label="Case file">
      <div className="pl-card">
        <h4>CASE FILE · HINGLISH SEARCH</h4>
        <div className="row"><span>Launch in</span><span className="num">2 days</span></div>
        <div className="row" style={{ fontSize: 12, color: "var(--muted)" }}><span>Act</span><span>2 of 4 · Name</span></div>
      </div>
      <div className="pl-card">
        <h4>EVAL SENSE</h4>
        <div className="row"><span>Points</span><span className="num"><span key={pts} className={pts ? "pl-bump" : ""}>{pts}</span></span></div>
      </div>
      <div className="pl-card">
        <h4>YOUR RUBRIC SO FAR</h4>
        {lines.length ? <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul> : <div className="empty">Your taxonomy and rubric lines appear here.</div>}
      </div>
      <div className="pl-card">
        <h4>CONCEPT DECK · {cards.length}</h4>
        {cards.length ? <ul>{cards.map((c) => <li key={c.id}><b>{c.term}</b>: {c.plain}</li>)}</ul> : <div className="empty">Cards unlock as you play.</div>}
      </div>
      <div className="pl-card">
        <h4>HOW SCORING WORKS</h4>
        <ul><li>+1 per right answer</li><li>Filing notes: +1 per note in the experts' pile</li><li>Builder: +1 per right part</li></ul>
      </div>
    </aside>
  );
}
