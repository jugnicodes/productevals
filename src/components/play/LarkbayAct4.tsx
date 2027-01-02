"use client";
/**
 * Step 4 of case 13-0201 (Ask Ecomz): "Decide". Spend engineering days, set gates, make the launch call.
 * intro → spend 10 days → worst group → three kinds of gate → the shape of a call → Assignment 4: the launch call →
 * after launch → answers, data and research → end of the case.
 * Needs a free account. Answers are graded on the server; the call's consequences come from the server too.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AFTER, BUDGET, CALL, CALL_SHORT, EXCL, FIXES, GATE_LEVELS, GATE_ROWS, GATES, GROUP_CHOICES, RC2, RESEARCH, ROUTINE, STOPS, WORST } from "@/content/play/larkbay/act4";
import { CONCEPTS, DATA, pct } from "@/content/play/larkbay/shared";
import { Deck, type A, type DeckSpec, type Res } from "./deck";
import { GateArt, StepPath } from "./judge-art";
import { PartsExplorer, PART_ICONS, type Part } from "./parts-explorer";
import { Confetti, FloatPts, FxButton, Roll } from "./fx";
import { Arrow, ConceptCard, Cta, Head, I, Label, toBottom, toTop } from "./kit";
import { loadProgress, saveProgress } from "./progress";
import { InlineQ, BreakNudge, ThinkCard, IqOptions } from "./larkbay-kit";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import "./play.css";

type PlanRes = Res & { saved: number; best: number; ratio: number; days: number; bestSet: string[]; common: string[]; commonSaved: number };
type Call = {
  score: number; best: number; parts: { groups: number; excl: number; gates: number; stops: number };
  groups: { name: string; rc2: number; pick: number; answer: number; right: boolean }[];
  excl: { pick: number; answer: number }; gates: { k: string; name: string; pick: number; answer: number; right: boolean }[];
  stops: { picks: number[]; answer: number[] }; consequences: { tone: "good" | "bad" | "mixed"; text: string }[]; feedback: string; by: string;
};
type Draft = { groups: Record<string, number>; excl: number | null; gates: Record<string, number>; stops: number[]; message: string };
type State = { max?: number; step: number; idx: Record<string, number>; ans: Record<string, A>; picks: string[]; sort: "n" | "week" | "day"; plan: PlanRes | null; opened: string[]; draft: Draft; call: Call | null; best: number };

const STEPS: StepDef[] = [
  { id: "intro", label: "Step 4 brief", part: "Start" },
  { id: "fix", label: "Spend 10 days", part: "Fix" },
  { id: "worst", label: "The average hides a group", part: "Gates" },
  { id: "gates", label: "Three kinds of gate", part: "Gates", mode: "quiz" },
  { id: "call", label: "Shape of a good call", part: "Gates" },
  { id: "assign", label: "Assignment 4", part: "Assignment", mode: "task" },
  { id: "after", label: "After launch", part: "After", mode: "quiz" },
  { id: "answers", label: "Answers and research", part: "Wrap up" },
  { id: "end", label: "Case complete", part: "Wrap up", mode: "score" },
];
const SCREENS = ["intro", "fix", "worst", "gates", "call", "assign", "after", "answers", "end"] as const;
type Screen = (typeof SCREENS)[number];
const DECKS: Partial<Record<Screen, DeckSpec>> = {
  gates: { items: GATES, part: "Set gates", title: "Three kinds of gate", lead: "Gates are written before the results come in, so nobody moves the line afterwards." },
  after: { items: AFTER, part: "After launch", title: "After launch", lead: "Shipping isn't the end of the eval. Four calls from the first months." },
};
const emptyDraft = (): Draft => ({ groups: {}, excl: null, gates: {}, stops: [], message: "" });
const blank = (): State => ({ step: 0, idx: {}, ans: {}, picks: [], sort: "n", plan: null, opened: [], draft: emptyDraft(), call: null, best: 0 });
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

async function grade<T>(url: string, body: object): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that.");
  return r.json();
}

export default function LarkbayAct4({ name, local = false }: { name: string; local?: boolean }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProgress<State>("larkbay", 4, local).then((st) => {
      if (st && st.step > 0) setSaved({ ...blank(), ...st });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { saveProgress("larkbay", 4, s, local); }, 700);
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
    try { const res = await grade<Res>("/api/play/larkbay/act4", { id, pick }); setSaved(null); setS((x) => ({ ...x, ans: { ...x.ans, [id]: { pick, res } } })); setFx({ k: Date.now(), pts: res.points, ok: res.right }); toBottom(); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const nextItem = () => {
    if (!deck) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (di < deck.items.length - 1) { up({ idx: { ...s.idx, [screen]: di + 1 } }); toTop(); }
    else next();
  };
  async function lockPlan() {
    setBusy("plan"); setErr("");
    try { const r = await grade<PlanRes>("/api/play/larkbay/act4", { id: "plan", picks: s.picks }); up({ plan: r }); setFx({ k: Date.now(), pts: r.points, ok: r.right }); toBottom(); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  async function submitCall() {
    setBusy("call"); setErr("");
    try {
      const r = await grade<Call>("/api/play/larkbay/call", s.draft);
      up({ call: r, best: Math.max(s.best, r.score) });
      setFx({ k: Date.now(), pts: Math.max(0, Math.round((r.score - s.best) / 10)), ok: r.score >= 70 });
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  }

  const d = s.draft;
  const [apg, setApg] = useState(0);
  const callReady = DATA.groups.every((g) => d.groups[g.name] !== undefined) && d.excl !== null && GATE_ROWS.every((g) => d.gates[g.k] !== undefined) && d.stops.length === 3;
  const mcqPts = Object.values(s.ans).reduce((t, x) => t + (x.res?.points ?? 0), 0);
  const pts = mcqPts + (s.plan?.points ?? 0) + Math.round(s.best / 10);
  const pick = (id: string, k: number) => up({ ans: { ...s.ans, [id]: { pick: k, res: null } } });

  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={60} />}</div>
    {screen === "intro" && <Cta onClick={next}>Start: spend 10 days</Cta>}
    {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
    {deck && item && (!a.res
      ? <Cta onClick={() => lockOne(item.id, a.pick)} disabled={a.pick === null || !!busy} className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Check answer"}</Cta>
      : <Cta onClick={nextItem}>{di < deck.items.length - 1 ? "Next" : screen === "gates" ? "The shape of a good call" : "Answers, data and research"}</Cta>)}
    {screen === "fix" && (!s.plan
      ? <Cta onClick={lockPlan} disabled={!s.picks.length || !!busy} className={s.picks.length ? "go" : ""}>{busy ? "Checking…" : s.picks.length ? "Check this plan" : "Pick fixes to spend your days"}</Cta>
      : <Cta onClick={next}>Which group does worst?</Cta>)}
    {screen === "fix" && s.plan && <button className="pl-link" onClick={() => up({ plan: null })}>Try another plan</button>}
    {screen === "worst" && <Cta onClick={next} disabled={!s.ans.g1?.res}>{s.ans.g1?.res ? "Three kinds of gate" : "Answer first"}</Cta>}
    {screen === "call" && <Cta onClick={next}>{s.opened.length < CALL.length ? `Next (${s.opened.length}/${CALL.length} parts opened)` : "Assignment 4: the launch call"}</Cta>}
    {screen === "assign" && (!s.call
      ? <Cta onClick={callReady ? submitCall : () => { setApg(partsDone(d).findIndex((x) => !x)); toTop(); }} disabled={!!busy} className={callReady ? "go" : ""}>{busy ? "Scoring your call…" : callReady ? "Make the call" : `Next: ${SECTIONS[partsDone(d).findIndex((x) => !x)].t} (${partsDone(d).slice(0, 4).filter(Boolean).length}/4 done)`}</Cta>
      : <Cta onClick={next}>After launch</Cta>)}
    {screen === "assign" && s.call && <button className="pl-link" onClick={() => up({ call: null })}>Revise the call</button>}
    {screen === "answers" && <Cta onClick={next}>Finish the case</Cta>}
    {screen === "end" && <>
      <Link href="/play" className="pl-btn"><span className="pl-btn-in">Back to story mode <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS(blank())}>Replay step 4</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link pl-back" onClick={() => {
      if (deck && di > 0) { up({ idx: { ...s.idx, [screen]: di - 1 } }); return; }
      go(s.step - 1);
    }}>Back</button>}
  </>;

  return (
    <Shell act={4} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={25} topRef={top}
      cta={cta}>
      <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "intro" && <Intro name={name} />}
        {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} extra={screen === "after" && di === 0 ? <Routine /> : undefined} />}
        {screen === "fix" && <Fix s={s} up={up} />}
        {screen === "worst" && <Worst a={s.ans.g1} pick={(k) => pick("g1", k)} lock={() => lockOne("g1", s.ans.g1?.pick ?? null)} busy={busy === "g1"} />}
        {screen === "call" && <CallShape opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
        {screen === "assign" && (s.call ? <CallResult c={s.call} /> : <Assign d={d} set={(p) => up({ draft: { ...d, ...p } })} best={s.best} pg={apg} setPg={setApg} />)}
        {screen === "answers" && <Answers s={s} />}
        {screen === "end" && <End s={s} pts={pts} />}
        {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
      </div>
    </Shell>
  );
}

/* ───────────────────────── screens ───────────────────────── */

function Intro({ name }: { name: string }) {
  return <>
    <Head t="Ship, hold, or ship to some?" l={`${name ? `${name.split(" ")[0]}, your` : "Your"} judge now scores every release in minutes. Decide what to fix, and whether it goes out.`} />
    <div className="ja-wrap" style={I(3)}><GateArt /></div>
    <div style={I(4)}><StepPath items={[["fix", "Spend 10 days"], ["gate", "Set gates"], ["call", "Make the call"], ["live", "After launch"]]} /></div>
    <p className="pl-note" style={{ ...I(5), margin: 0, color: "var(--muted)" }}>Costs and days here are teaching assumptions.</p>
  </>;
}

function Fix({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const days = s.picks.reduce((t, n) => t + (FIXES.find((f) => f.name === n)?.days ?? 0), 0);
  const savedNow = s.picks.reduce((t, n) => t + (FIXES.find((f) => f.name === n)?.perWeek ?? 0), 0);
  const order = [...FIXES].sort((a, b) => s.sort === "n" ? b.n - a.n : s.sort === "week" ? b.perWeek - a.perWeek : b.perWeek / b.days - a.perWeek / a.days);
  const r = s.plan;
  const toggle = (n: string, dd: number) => {
    if (r) return;
    up({ picks: s.picks.includes(n) ? s.picks.filter((x) => x !== n) : days + dd <= BUDGET ? [...s.picks, n] : s.picks });
  };
  return <>
    <Head t="Spend 10 engineering days" l="Pick the fixes that save the most money a week." />
    <div className="pl-card" style={{ ...I(2), display: "grid", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 10 }}>
        <div><Label style={{ marginBottom: 2 }}>SAVED A WEEK</Label><div className="lb-num" style={{ color: "var(--green)" }}>$<Roll value={savedNow} size={34} locale="en-US" /></div></div>
        <div style={{ textAlign: "right" }}><Label style={{ marginBottom: 2 }}>DAYS USED</Label><b style={{ fontFamily: "var(--serif)", fontSize: 26 }}>{days}/{BUDGET}</b></div>
      </div>
      <div className="lb-days" aria-hidden="true">{Array.from({ length: BUDGET }, (_, k) => <i key={k} className={k < days ? "on" : ""} />)}</div>
    </div>
    <div className="lb-tabs" style={I(3)} aria-label="Sort fixes">
      {([["n", "Most common"], ["week", "Cost a week"], ["day", "Saved per day"]] as const).map(([k, l]) => <button key={k} aria-pressed={s.sort === k} onClick={() => up({ sort: k })}>{l}</button>)}
    </div>
    <div style={{ ...I(4), display: "grid", gap: 6 }}>
      {order.map((f) => {
        const on = s.picks.includes(f.name), full = !on && days + f.days > BUDGET;
        const best = r?.bestSet.includes(f.name);
        return (
          <button key={f.name} className={`lb-fix ${on ? "on" : ""} ${r ? (best ? "best" : on ? "miss" : "") : ""}`} disabled={!!r || full} aria-pressed={on} onClick={() => toggle(f.name, f.days)}>
            <span className="nm"><b>{f.name}</b><small>{f.n} in 500 · {usd(f.perWeek / f.days)} saved per day of work</small></span>
            <span className="d">{Array.from({ length: f.days }, (_, k) => <i key={k} />)}</span>
            <span className="v">{usd(f.perWeek)}</span>
          </button>
        );
      })}
    </div>
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`} style={{ animation: "plRise .4s both" }}>
      <h3><span>{r.right ? "The best plan" : `${pct(Math.min(r.ratio, 0.999), 2)} of the best plan`}</span><span className="pl-tag grey">+{r.points}</span></h3>
      <p>{r.why}</p>
    </div>}
    {r && <div className="pl-card" style={{ display: "grid", gap: 7, animation: "plRise .4s .1s both" }}>
      <Label style={{ marginBottom: 0 }}>SAVED A WEEK</Label>
      {[["Your plan", r.saved, "var(--blue)"], ["Best plan", r.best, "var(--green)"], ["Most common first", r.commonSaved, "var(--muted)"]].map(([l, v, col], k) => (
        <div key={l as string} className="lb-gbar" style={{ gridTemplateColumns: "minmax(100px, 1fr) 1fr 76px" }}>
          <span>{l as string}</span>
          <span className="t"><i style={{ width: `${((v as number) / r.best) * 100}%`, background: col as string, ...I(k) }} /></span><b>{usd(v as number)}</b>
        </div>
      ))}
      <small className="pl-note" style={{ color: "var(--muted)" }}>Fixing the most common mistakes first is what most teams do. Costs and days are teaching assumptions.</small>
    </div>}
  </>;
}

function Worst({ a, pick, lock, busy }: { a?: A; pick: (k: number) => void; lock: () => void; busy: boolean }) {
  const done = !!a?.res;
  return <>
    <Head t="The average hides a group" l="67% right overall. Now split it by what the shopper was doing." />
    <InlineQ item={WORST} a={a} pick={pick} lock={lock} busy={busy} />
    {done && <div className="pl-card" style={{ display: "grid", gap: 7, animation: "plRise .4s both" }}>
      <Label style={{ marginBottom: 0 }}>RELEASE CANDIDATE 1, BY GROUP</Label>
      {DATA.groups.map((g, k) => (
        <div key={g.name} className="lb-gbar">
          <span>{g.name} <small>({g.n})</small></span>
          <span className="t"><i style={{ width: `${g.rc1 * 100}%`, background: g.rc1 < 0.5 ? "var(--red)" : "var(--blue)", ...I(k) }} /><em style={{ left: "95%" }} /></span>
          <b>{pct(g.rc1)}</b>
        </div>
      ))}
      <small className="pl-note" style={{ color: "var(--muted)" }}>The line marks 95%, the floor leadership wants for every group.</small>
    </div>}
  </>;
}

function Routine() {
  return (
    <div className="pl-card soft" style={{ display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>THE ROUTINE AFTER LAUNCH</Label>
      <div className="lb-routine">{ROUTINE.map((r, k) => <span key={r} style={I(k)}>{r}</span>)}</div>
    </div>
  );
}

const CALL_PARTS: Part[] = CALL.map((p) => ({
  k: p.k, label: p.label, say: CALL_SHORT[p.k].say, without: CALL_SHORT[p.k].without,
  icon: PART_ICONS[({ decision: "flag", evidence: "chart", worst: "alert", next: "next", mind: "scale" } as const)[p.k as "decision"]],
  bg: ({ decision: "#DCE6F6", evidence: "#F8E3A6", worst: "#F4CDB6", next: "#D3E8D6", mind: "#DCD3F2" } as Record<string, string>)[p.k],
}));

function CallShape({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  return <>
    <Head t="The shape of a good call" />
    <PartsExplorer title="launch call · to leadership" parts={CALL_PARTS} opened={opened} open={open} done={
      <div className="ap-memo">
        <small>As leadership reads it</small>
        {CALL_PARTS.map((p, k) => <p key={p.k} style={{ animationDelay: `${k * .15}s`, "--bg": p.bg } as React.CSSProperties}>{p.say}</p>)}
        <span>“Ship to some” is a real answer too: a call can differ by group.</span>
      </div>} />
  </>;
}

const CHOICE_ICON = ["M5 12l4 4 10-10", "M12 4a8 8 0 1 0 0 16 M12 4v16", "M9 6v12 M15 6v12"];
const CHOICE_SHORT = ["Ship", "Canary", "Hold"];
const GATE_SHORT = ["80%+", "90%+", "95–99%", "≈100%"];
const RULE_ICON = [PART_ICONS.chart, PART_ICONS.shield, PART_ICONS.flag];
const SECTIONS = [
  { k: "groups", t: "Groups", pts: 48 }, { k: "excl", t: "Exclusions", pts: 17 },
  { k: "gates", t: "Gates", pts: 20 }, { k: "stops", t: "Stop signals", pts: 15 }, { k: "msg", t: "Message", pts: 0 },
];
const Ico = ({ d, s = 16 }: { d: string; s?: number }) => <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const partsDone = (d: Draft) => [
  DATA.groups.every((g) => d.groups[g.name] !== undefined), d.excl !== null,
  GATE_ROWS.every((g) => d.gates[g.k] !== undefined), d.stops.length === 3, d.message.trim().length > 0,
];

function Assign({ d, set, best, pg, setPg }: { d: Draft; set: (p: Partial<Draft>) => void; best: number; pg: number; setPg: (k: number) => void }) {
  const done = partsDone(d);
  const go = (k: number) => { setPg(k); toTop(); };
  const toggleStop = (k: number) => set({ stops: d.stops.includes(k) ? d.stops.filter((x) => x !== k) : d.stops.length < 3 ? [...d.stops, k] : d.stops });
  const sec = SECTIONS[pg];
  return <>
    <Head t="Assignment 4: make the launch call" l="Release candidate 2 is 92.8% right. Two “no”s still flip. Who gets it?" />
    <div className="lc-rules" style={I(1)}>
      {RC2.rules.map((r, k) => <span key={r}><Ico d={RULE_ICON[k]} s={18} /><small>{r}</small></span>)}
      {best > 0 && <em>Best so far {best}/100</em>}
    </div>
    <nav className="lc-tabs" style={I(2)} aria-label="Parts of the call">
      {SECTIONS.map((x, k) => <button key={x.k} className={`${k === pg ? "on" : ""} ${done[k] ? "ok" : ""}`} onClick={() => go(k)} aria-current={k === pg}>
        <i>{done[k] ? "✓" : k + 1}</i><span>{x.t}</span><small>{x.pts ? `${x.pts} pts` : "optional"}</small>
      </button>)}
    </nav>
    <section key={sec.k} className="lc-pane">
      {sec.k === "groups" && <>
        <p className="lc-q">Each group: ship, 5% canary or hold? The line is the 95% floor.</p>
        {DATA.groups.map((g, gi) => { const pass = g.rc2 >= 0.95, v = d.groups[g.name];
          return <div key={g.name} className="lc-group" style={{ animationDelay: `${gi * 60}ms` }}>
            <div className="info"><div className="top"><b>{g.name}</b><span className={pass ? "ok" : "bad"}>{pct(g.rc2, 2)}</span></div>
            <div className="bar"><i style={{ width: `${Math.max(0, (g.rc2 - 0.6) / 0.4) * 100}%`, background: pass ? "#2F6B4F" : "#C9725A" }} /><em style={{ left: "87.5%" }} /></div></div>
            <div className="seg" role="radiogroup" aria-label={g.name}>
              {GROUP_CHOICES.map((c, k) => <button key={c} role="radio" aria-checked={v === k} className={`c${k} ${v === k ? "on" : ""}`} onClick={() => set({ groups: { ...d.groups, [g.name]: k } })}><Ico d={CHOICE_ICON[k]} s={14} />{CHOICE_SHORT[k]}</button>)}
            </div>
          </div>; })}
      </>}
      {sec.k === "excl" && <>
        <div className="lc-alert"><Ico d={PART_ICONS.alert} s={20} /><span><b>2 in 500</b> still flip a “no”: latex and peanuts come back.</span></div>
        <p className="lc-q">{EXCL.prompt}</p>
        <IqOptions options={EXCL.options} pick={d.excl} onPick={(k) => set({ excl: k })} />
      </>}
      {sec.k === "gates" && <>
        <p className="lc-q">How high must each metric be before a release ships?</p>
        {GATE_ROWS.map((g, gi) => <div key={g.k} className="lc-gate" style={{ animationDelay: `${gi * 60}ms` }}>
          <b>{g.name}</b>
          <div className="scale" role="radiogroup" aria-label={g.name}>
            {GATE_LEVELS.map((l, k) => <button key={l} role="radio" title={l} aria-checked={d.gates[g.k] === k} className={d.gates[g.k] === k ? "on" : d.gates[g.k] !== undefined && k < d.gates[g.k] ? "fill" : ""} onClick={() => set({ gates: { ...d.gates, [g.k]: k } })}>{GATE_SHORT[k]}</button>)}
          </div>
        </div>)}
      </>}
      {sec.k === "stops" && <>
        <p className="lc-q">Pick 3 signals that switch the canary off. <b>{d.stops.length}/3</b></p>
        <div className="lc-stops">{STOPS.map((x, k) => { const on = d.stops.includes(k);
          return <button key={x} aria-pressed={on} className={on ? "on" : ""} disabled={!on && d.stops.length >= 3} onClick={() => toggleStop(k)}><i>{on ? "✓" : ""}</i>{x}</button>; })}</div>
      </>}
      {sec.k === "msg" && <>
        <p className="lc-q">Write it for leadership. Not scored.</p>
        <div className="lc-chips">{CALL_PARTS.map((p) => <span key={p.k} style={{ background: p.bg }}><Ico d={p.icon} s={13} />{p.label}</span>)}</div>
        <textarea className="pl-text" rows={5} value={d.message} onChange={(e) => set({ message: e.target.value })} placeholder="Canary at 5% for… Hold… because…" />
        {done.slice(0, 4).every(Boolean)
          ? <div className="lc-ready ok"><Ico d="M5 12l4 4 10-10" s={18} />All four scored parts are done. Press <b>Make the call</b> below.</div>
          : <div className="lc-ready"><span>Still to do:</span>{SECTIONS.slice(0, 4).map((x, k) => !done[k] && <button key={x.k} onClick={() => go(k)}>{x.t} →</button>)}</div>}
      </>}
      <div className="lc-nav">
        <button disabled={pg === 0} onClick={() => go(pg - 1)}>← {pg > 0 ? SECTIONS[pg - 1].t : ""}</button>
        {pg < SECTIONS.length - 1 && <button className="fw" onClick={() => go(pg + 1)}>{SECTIONS[pg + 1].t} →</button>}
      </div>
    </section>
  </>;
}

const TONE_ICON = { good: "M5 12l4 4 10-10", bad: "M12 7v6 M12 17v.5", mixed: "M5 12h14" };
const PARTS_MAX = [["Groups", "groups", 48], ["Exclusions", "excl", 17], ["Gates", "gates", 20], ["Stop signals", "stops", 15]] as const;
const Pick = ({ k, t, kind }: { k: number; t: string; kind?: "grp" }) => <span className={`cr-pick ${kind === "grp" ? "c" + k : ""}`}>{t}</span>;

function CallResult({ c }: { c: Call }) {
  const good = c.score >= 70;
  const mark = (ok: boolean) => <i className={`cr-mk ${ok ? "ok" : "no"}`} aria-label={ok ? "right" : "wrong"}>{ok ? "✓" : "✕"}</i>;
  return <>
    <Head t="Your launch call, scored" />
    <div className={`cr-hero ${good ? "good" : ""}`} style={I(2)}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="96" height="96" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={good ? "#7FD1A4" : "#F5CF6B"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(c.score / 100) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">{c.score}</text>
      </svg>
      <div className="txt">
        <b>{good ? "A call leadership can act on." : "Close. Read what happens, then revise."}</b>
        {PARTS_MAX.map(([t, k, m], i) => { const v = c.parts[k]; return <div key={k} className="mt"><span>{t}</span><span className="bar"><i style={{ width: `${(v / m) * 100}%`, animationDelay: `${.2 + i * .1}s` }} /></span><em>{v}/{m}</em></div>; })}
      </div>
    </div>
    <div className="cr-sec" style={I(3)}>
      <h3>What happens next</h3>
      {c.consequences.map((x, k) => <div key={k} className={`cr-next ${x.tone}`} style={{ animationDelay: `${.15 * k}s` }}><span className="ic"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={TONE_ICON[x.tone]} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg></span><p>{x.text}</p></div>)}
      <small>Outcomes are teaching assumptions.</small>
    </div>
    <div className="cr-sec" style={I(4)}>
      <h3>Your call vs the experts</h3>
      <div className="cr-block"><div className="hd">Groups <em>{c.parts.groups}/48</em></div>
        {c.groups.map((g) => <div key={g.name} className={`cr-row ${g.right ? "" : "miss"}`}>{mark(g.right)}<span className="nm">{g.name} <small>{pct(g.rc2, 2)}</small></span><span className="pk"><Pick k={g.pick} t={GROUP_CHOICES[g.pick]} kind="grp" />{!g.right && <><span className="ar">expert</span><Pick k={g.answer} t={GROUP_CHOICES[g.answer]} kind="grp" /></>}</span></div>)}
      </div>
      <div className="cr-block"><div className="hd">Searches that rule something out <em>{c.parts.excl}/17</em></div>
        <div className={`cr-row ${c.excl.pick === c.excl.answer ? "" : "miss"}`}>{mark(c.excl.pick === c.excl.answer)}<span className="nm">{EXCL.options[c.excl.pick]}{c.excl.pick !== c.excl.answer && <small className="ex">Expert: {EXCL.options[c.excl.answer]}</small>}</span></div>
      </div>
      <div className="cr-block"><div className="hd">Gates <em>{c.parts.gates}/20</em></div>
        {c.gates.map((g) => <div key={g.k} className={`cr-row ${g.right ? "" : "miss"}`}>{mark(g.right)}<span className="nm">{g.name}</span><span className="pk"><Pick k={g.pick} t={GATE_SHORT[g.pick]} />{!g.right && <><span className="ar">expert</span><Pick k={g.answer} t={GATE_SHORT[g.answer]} /></>}</span></div>)}
      </div>
      <div className="cr-block"><div className="hd">Stop signals <em>{c.parts.stops}/15</em></div>
        <div className="cr-stops">
          {c.stops.picks.map((k) => { const ok = c.stops.answer.includes(k); return <span key={k} className={ok ? "ok" : "no"}>{ok ? "✓" : "✕"} {STOPS[k]}</span>; })}
          {c.stops.answer.filter((k) => !c.stops.picks.includes(k)).map((k) => <span key={"m" + k} className="miss">○ Missed: {STOPS[k]}</span>)}
        </div>
      </div>
    </div>
    {c.feedback && <div className="cr-sec" style={I(5)}><h3>{c.by === "claude" ? "Claude on your message" : "On your message"}</h3><p className="cr-fb">{c.feedback}</p></div>}
  </>;
}

function Answers({ s }: { s: State }) {
  const done = !!s.call || s.best > 0;
  return <>
    <Head t="Answers, data and research" />
    <details className="pl-card soft pl-note" style={I(3)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>The best fix plan</summary>
      <p style={{ margin: "8px 0 0" }}>Broken output, brand mix-up, model number changed, &ldquo;no&rdquo; turned into &ldquo;yes&rdquo;, and guess on gibberish: 10 days, about $195,833 a week. Fixing the most common first saves only $86,739.</p>
    </details>
    <details className="pl-card soft pl-note" style={I(4)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>The expert launch call</summary>
      <ul style={{ margin: "8px 0 0", paddingLeft: 18, display: "grid", gap: 3 }}>
        <li>Canary at 5%: product with details (95.6%) and exact item (98.4%).</li>
        <li>Hold: broad ideas and gifts (90.8%, next in line), must fit something (72.4%), not in English (78.1%), noise (94.7%).</li>
        <li>Searches that rule something out stay on keyword search until none are reversed.</li>
        <li>Gates: readable output at or near 100%; 95% to 99% for limits, brand and nothing invented.</li>
        <li>Stop signals: ignored exclusions, shoppers retyping searches, unreadable outputs.</li>
      </ul>
    </details>
    <div className="pl-card" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THE DATA</Label>
      <a className="pl-opt" href="/api/play/larkbay/files/learner" download>Learner data: 500 searches and outputs (.xlsx)</a>
      {done ? <a className="pl-opt" href="/api/play/larkbay/files/golden" download>Golden dataset and answer key (.xlsx)</a>
        : <span className="pl-note" style={{ color: "var(--muted)" }}>The golden dataset unlocks after you make the launch call: it holds every answer.</span>}
      <small className="pl-note" style={{ color: "var(--muted)" }}>The golden answers follow written reading rules: the first cause only, exact identifiers copied exactly, exclusions never searched for.</small>
    </div>
    <div className="pl-card soft" style={{ ...I(6), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>RESEARCH TO READ</Label>
      {RESEARCH.map((g) => (
        <div key={g.group} className="pl-note">
          <b>{g.group}</b>
          <ul style={{ margin: "4px 0 0", paddingLeft: 18, display: "grid", gap: 2 }}>{g.items.map((x) => <li key={x.t}>{x.href ? <a href={x.href} target="_blank" rel="noreferrer">{x.t}</a> : x.t}</li>)}</ul>
        </div>
      ))}
      <div className="pl-note"><b>From the course:</b> <Link href="/learn">Modules 3, 4, 5 and 9</Link></div>
    </div>
  </>;
}

function End({ s, pts }: { s: State; pts: number }) {
  const ratio = s.plan?.ratio ?? 0, worst = !!s.ans.g1?.res?.right;
  const captain = ratio >= 0.9 && worst && s.best >= 70;
  const cards = CONCEPTS.filter((c) => c.act === 4);
  return <>
    <Head t={captain ? "You made the call" : "You're close to Ship Captain"} l="From one misread purse to a launch call with gates, a canary and stop signals." />
    <div className="pl-card" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>RANK</Label>
      <div style={{ fontFamily: "var(--serif)", fontSize: 24, fontWeight: 600 }}>{captain ? "Ship Captain" : "Ship Captain in training"}</div>
      <div className="pl-ranks">
        <span className={ratio >= 0.9 ? "ok" : ""}>Fix plan <b>{s.plan ? (s.plan.right ? "best" : pct(Math.min(ratio, 0.999), 2)) : "not yet"}</b></span>
        <span className={worst ? "ok" : ""}>Worst group <b>{worst ? "found" : "not yet"}</b></span>
        <span className={s.best >= 70 ? "ok" : ""}>Launch call <b>{s.best}/100</b></span>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>Eval Sense <b style={{ color: "var(--navy)" }}>{pts}</b>{!captain && " · the rank needs 90% of the best plan, the worst group and 70 on the call"}</div>
    </div>
    <div className="pl-card" style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>THE WHOLE CASE</Label>
      <div className="lb-road">{[["1", "Read", "Output Reader"], ["2", "Define", "Metric Writer"], ["3", "Automate", "Judge Builder"], ["4", "Decide", "Ship Captain"]].map(([n, t, r]) => <div key={n}><b>{n}</b><span>{t}</span><small>{r}</small></div>)}</div>
    </div>
    <BreakNudge title="Case complete. Take a real break." text="You went from one misread purse to a launch call. Let it settle before you try it at work." i={4} />
    <details className="pl-card soft pl-note" style={I(6)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(7)}><b>This week at work:</b> write the three gates for your next AI release before you see its results, and send them to the person who&apos;ll make the call.</div>
  </>;
}
