"use client";
/**
 * Act 4 of case 13-0201 (Ask Ecomz): "Decide". Spend engineering days, set gates, make the launch call.
 * intro → spend 10 days → worst group → three kinds of gate → the shape of a call → Assignment 3: the launch call →
 * after launch → answers, data and research → end of the case.
 * Needs a free account. Answers are graded on the server; the call's consequences come from the server too.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AFTER, BUDGET, CALL, EXCL, FIXES, GATE_LEVELS, GATE_ROWS, GATES, GROUP_CHOICES, RC2, RESEARCH, ROUTINE, STOPS, WORST } from "@/content/play/larkbay/act4";
import { CONCEPTS, DATA, pct } from "@/content/play/larkbay/shared";
import { Deck, type A, type DeckSpec, type Res } from "./deck";
import { Confetti, FloatPts, FxButton, Roll } from "./fx";
import { Arrow, ConceptCard, Cta, Head, I, Label } from "./kit";
import { InlineQ, BreakNudge, ThinkCard } from "./larkbay-kit";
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
  { id: "intro", label: "Act 4 brief", part: "Start" },
  { id: "fix", label: "Spend 10 days", part: "Fix" },
  { id: "worst", label: "The average hides a group", part: "Gates" },
  { id: "gates", label: "Three kinds of gate", part: "Gates", mode: "quiz" },
  { id: "call", label: "Shape of a good call", part: "Gates" },
  { id: "assign", label: "Assignment 3", part: "Assignment", mode: "task" },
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

export default function LarkbayAct4({ name }: { name: string }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/play/progress?story=larkbay&act=4").then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d?.state && d.state.step > 0) setSaved({ ...blank(), ...d.state });
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: "larkbay", act: 4, state: s }) }).catch(() => {}); }, 700);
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
    try { const res = await grade<Res>("/api/play/larkbay/act4", { id, pick }); setSaved(null); setS((x) => ({ ...x, ans: { ...x.ans, [id]: { pick, res } } })); setFx({ k: Date.now(), pts: res.points, ok: res.right }); }
    catch (e) { setErr((e as Error).message); }
    setBusy("");
  }
  const nextItem = () => {
    if (!deck) return;
    setFx((f) => ({ ...f, k: 0 }));
    if (di < deck.items.length - 1) { up({ idx: { ...s.idx, [screen]: di + 1 } }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); }
    else next();
  };
  async function lockPlan() {
    setBusy("plan"); setErr("");
    try { const r = await grade<PlanRes>("/api/play/larkbay/act4", { id: "plan", picks: s.picks }); up({ plan: r }); setFx({ k: Date.now(), pts: r.points, ok: r.right }); }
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
  const callReady = DATA.groups.every((g) => d.groups[g.name] !== undefined) && d.excl !== null && GATE_ROWS.every((g) => d.gates[g.k] !== undefined) && d.stops.length === 3;
  const mcqPts = Object.values(s.ans).reduce((t, x) => t + (x.res?.points ?? 0), 0);
  const pts = mcqPts + (s.plan?.points ?? 0) + Math.round(s.best / 10);
  const pick = (id: string, k: number) => up({ ans: { ...s.ans, [id]: { pick: k, res: null } } });

  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "end" && <Confetti fire={1} n={60} />}</div>
    {screen === "intro" && <Cta onClick={next}>Start: spend 10 days</Cta>}
    {screen === "intro" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (step {saved.step + 1} of {SCREENS.length})</button>}
    {deck && item && (!a.res
      ? <Cta onClick={() => lockOne(item.id, a.pick)} disabled={a.pick === null || !!busy} className={a.pick !== null ? "go" : ""}>{busy ? "Checking…" : a.pick === null ? "Pick an answer" : "Check answer"}</Cta>
      : <Cta onClick={nextItem}>{di < deck.items.length - 1 ? "Next" : screen === "gates" ? "The shape of a good call" : "Answers, data and research"}</Cta>)}
    {screen === "fix" && (!s.plan
      ? <Cta onClick={lockPlan} disabled={!s.picks.length || !!busy} className={s.picks.length ? "go" : ""}>{busy ? "Checking…" : s.picks.length ? "Check this plan" : "Pick fixes to spend your days"}</Cta>
      : <Cta onClick={next}>Which group does worst?</Cta>)}
    {screen === "fix" && s.plan && <button className="pl-link" onClick={() => up({ plan: null })}>Try another plan</button>}
    {screen === "worst" && <Cta onClick={next} disabled={!s.ans.g1?.res}>{s.ans.g1?.res ? "Three kinds of gate" : "Answer first"}</Cta>}
    {screen === "call" && <Cta onClick={next}>{s.opened.length < CALL.length ? `Next (${s.opened.length}/${CALL.length} parts opened)` : "Assignment 3: the launch call"}</Cta>}
    {screen === "assign" && (!s.call
      ? <Cta onClick={submitCall} disabled={!callReady || !!busy} className={callReady ? "go" : ""}>{busy ? "Scoring your call…" : callReady ? "Make the call" : "Decide every part first"}</Cta>
      : <Cta onClick={next}>After launch</Cta>)}
    {screen === "assign" && s.call && <button className="pl-link" onClick={() => up({ call: null })}>Revise the call</button>}
    {screen === "answers" && <Cta onClick={next}>Finish the case</Cta>}
    {screen === "end" && <>
      <Link href="/play" className="pl-btn"><span className="pl-btn-in">Back to story mode <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS(blank())}>Replay act 4</FxButton>
    </>}
    {s.step > 0 && screen !== "end" && <button className="pl-link" onClick={() => {
      if (deck && di > 0) { up({ idx: { ...s.idx, [screen]: di - 1 } }); return; }
      go(s.step - 1);
    }}>Back</button>}
  </>;

  return (
    <Shell act={4} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={25} topRef={top}
      mini={<><span>Round two · decide and launch</span><span>Eval Sense {pts}</span></>} cta={cta}>
      <div key={screen + (item?.id ?? "")} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "intro" && <Intro name={name} />}
        {deck && item && <Deck deck={deck} i={di} item={item} a={a} setA={setA} extra={screen === "after" && di === 0 ? <Routine /> : undefined} />}
        {screen === "fix" && <Fix s={s} up={up} />}
        {screen === "worst" && <Worst a={s.ans.g1} pick={(k) => pick("g1", k)} lock={() => lockOne("g1", s.ans.g1?.pick ?? null)} busy={busy === "g1"} />}
        {screen === "call" && <CallShape opened={s.opened} open={(k) => !s.opened.includes(k) && up({ opened: [...s.opened, k] })} />}
        {screen === "assign" && (s.call ? <CallResult c={s.call} /> : <Assign d={d} set={(p) => up({ draft: { ...d, ...p } })} best={s.best} />)}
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
    <Head k="Act 4 · Decide" t="Ship, hold, or ship to some?" l={`${name ? `${name.split(" ")[0]}, you` : "You"} can now measure Ask Ecomz on every release. The last part of the job: decide what to fix, and whether it goes out.`} />
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THIS ACT, IN THREE PARTS</Label>
      {[["A", "Choose what to fix", "10 engineering days, 11 kinds of mistake, a live total of money saved."], ["B", "Set gates", "Find the worst group, learn three kinds of gate, see the shape of a good call."], ["C", "Assignment 3", "Make the launch call for release candidate 2, and see what happens because of it."]].map(([k, t, dd]) => (
        <div key={k} className="pl-step"><b>{k}</b><div><strong>{t}</strong><span>{dd}</span></div></div>
      ))}
    </div>
    <div className="pl-card soft pl-note" style={I(4)}>
      <Label>CFO ASKS</Label>
      &ldquo;Misreads cost us money every week. Which fixes pay back first?&rdquo; Costs and days in this act are teaching assumptions.
    </div>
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
    <Head k="Choose what to fix" t="Spend 10 engineering days" l="Each fix takes days and saves money every week. You can't fix everything. Pick the plan that saves the most." />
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
    <Head k="Set gates" t="The average hides a group" l="Release candidate 1 is 67% right overall. Split the 500 searches by what the shopper was doing." />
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

function CallShape({ opened, open }: { opened: string[]; open: (k: string) => void }) {
  return <>
    <Head k="Set gates" t="The shape of a good call" l="The team's call on release candidate 1. Tap each part to see why it's there." />
    <div className="pl-anatomy" style={I(3)}>
      {CALL.map((p) => {
        const on = opened.includes(p.k);
        return <button key={p.k} className={`pl-part ${on ? "on" : ""}`} onClick={() => open(p.k)} aria-expanded={on}><small>{p.label}</small><span>{p.text}</span>{on && <em>{p.why}</em>}</button>;
      })}
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>&ldquo;Ship to some&rdquo; is a real answer. A call can be different for each group.</div>
  </>;
}

function Assign({ d, set, best }: { d: Draft; set: (p: Partial<Draft>) => void; best: number }) {
  const toggleStop = (k: number) => set({ stops: d.stops.includes(k) ? d.stops.filter((x) => x !== k) : d.stops.length < 3 ? [...d.stops, k] : d.stops });
  return <>
    <div className="pl-roundbar" style={I(0)}><span>Assignment 3 · The launch call</span><span>{best ? `Best ${best}/100` : "Out of 100"}</span></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Make the launch call</h1>
    <p className="pl-lead" style={I(1)}>{RC2.setup}</p>
    <div className="pl-card soft pl-note" style={I(2)}>
      <Label>LEADERSHIP&apos;S RULES</Label>
      <ul style={{ margin: 0, paddingLeft: 18 }}>{RC2.rules.map((r) => <li key={r}>{r}</li>)}</ul>
    </div>
    <fieldset className="pl-card lb-call" style={I(3)}>
      <legend>1 · Each group (48 points)</legend>
      {DATA.groups.map((g) => (
        <div key={g.name} className="lb-grow">
          <div className="lb-gbar"><span>{g.name}</span><span className="t"><i style={{ width: `${g.rc2 * 100}%`, background: g.rc2 >= 0.95 ? "var(--green)" : "var(--blue)" }} /><em style={{ left: "95%" }} /></span><b>{pct(g.rc2, 2)}</b></div>
          <div className="lb-seg" role="radiogroup" aria-label={g.name}>
            {GROUP_CHOICES.map((c, k) => <button key={c} role="radio" aria-checked={d.groups[g.name] === k} onClick={() => set({ groups: { ...d.groups, [g.name]: k } })}>{c}</button>)}
          </div>
        </div>
      ))}
    </fieldset>
    <fieldset className="pl-card lb-call" style={I(4)}>
      <legend>2 · Searches that rule something out (17 points)</legend>
      <p className="pl-note" style={{ margin: 0 }}>{EXCL.prompt}</p>
      <div className="pl-opts col">{EXCL.options.map((o, k) => <button key={o} className="pl-opt" aria-pressed={d.excl === k} onClick={() => set({ excl: k })}>{o}</button>)}</div>
    </fieldset>
    <fieldset className="pl-card lb-call" style={I(5)}>
      <legend>3 · Four gates (20 points)</legend>
      {GATE_ROWS.map((g) => (
        <label key={g.k} className="lb-gate"><span>{g.name}</span>
          <select className="pl-input" value={d.gates[g.k] ?? ""} onChange={(e) => set({ gates: { ...d.gates, [g.k]: Number(e.target.value) } })}>
            <option value="" disabled>Pick a level…</option>{GATE_LEVELS.map((l, k) => <option key={l} value={k}>{l}</option>)}
          </select>
        </label>
      ))}
    </fieldset>
    <fieldset className="pl-card lb-call" style={I(6)}>
      <legend>4 · Three stop signals (15 points) · {d.stops.length}/3</legend>
      <p className="pl-note" style={{ margin: 0 }}>If any of these happens during the canary, it turns off.</p>
      <div className="lb-chips">{STOPS.map((x, k) => <button key={x} aria-pressed={d.stops.includes(k)} disabled={!d.stops.includes(k) && d.stops.length >= 3} onClick={() => toggleStop(k)}>{x}</button>)}</div>
    </fieldset>
    <fieldset className="pl-card soft lb-call" style={I(7)}>
      <legend>5 · Your message to leadership (not scored)</legend>
      <textarea className="pl-text" rows={5} value={d.message} onChange={(e) => set({ message: e.target.value })} placeholder="Decision first. Then the evidence, the worst case, the next step and what would change your mind." />
      <small className="pl-note" style={{ color: "var(--muted)" }}>Claude gives feedback on it when it&apos;s connected.</small>
    </fieldset>
  </>;
}

function CallResult({ c }: { c: Call }) {
  return <>
    <Head k="Assignment 3 · Your call" t={`${c.score} out of 100`} l={c.score >= 70 ? "A call leadership can act on." : "Close. See what happens because of it, then revise if you like."} />
    <div className="pl-card" style={{ ...I(3), display: "flex", gap: 14, alignItems: "center" }}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={c.score >= 70 ? "var(--green)" : "var(--blue)"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(c.score / 100) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--navy)">{c.score}</text>
      </svg>
      <div className="pl-note" style={{ display: "grid", gap: 2 }}>
        <span>Groups <b>{c.parts.groups}/48</b></span><span>Exclusions <b>{c.parts.excl}/17</b></span>
        <span>Gates <b>{c.parts.gates}/20</b></span><span>Stop signals <b>{c.parts.stops}/15</b></span>
      </div>
    </div>
    <div className="pl-card" style={{ ...I(4), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>WHAT HAPPENS NEXT</Label>
      <ol className="lb-timeline">{c.consequences.map((x, k) => <li key={k} className={x.tone} style={{ animationDelay: `${0.15 * k}s` }}>{x.text}</li>)}</ol>
      <small className="pl-note" style={{ color: "var(--muted)" }}>Outcomes are teaching assumptions.</small>
    </div>
    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>GROUPS</Label>
      {c.groups.map((g) => <div key={g.name} className="pl-note" style={{ color: g.right ? "var(--green)" : "var(--red)" }}>{g.right ? "✓" : "✕"} {g.name} ({pct(g.rc2, 2)}): you said {GROUP_CHOICES[g.pick].toLowerCase()}{g.right ? "" : `; experts: ${GROUP_CHOICES[g.answer].toLowerCase()}`}</div>)}
      <Label style={{ marginBottom: 0, marginTop: 6 }}>EXCLUSIONS</Label>
      <div className="pl-note" style={{ color: c.excl.pick === c.excl.answer ? "var(--green)" : "var(--red)" }}>{c.excl.pick === c.excl.answer ? "✓" : "✕"} {EXCL.options[c.excl.pick]}{c.excl.pick === c.excl.answer ? "" : `; experts: ${EXCL.options[c.excl.answer].toLowerCase()}`}</div>
      <Label style={{ marginBottom: 0, marginTop: 6 }}>GATES</Label>
      {c.gates.map((g) => <div key={g.k} className="pl-note" style={{ color: g.right ? "var(--green)" : "var(--red)" }}>{g.right ? "✓" : "✕"} {g.name}: {GATE_LEVELS[g.pick]}{g.right ? "" : `; experts: ${GATE_LEVELS[g.answer]}`}</div>)}
      <Label style={{ marginBottom: 0, marginTop: 6 }}>STOP SIGNALS</Label>
      {c.stops.picks.map((k) => <div key={k} className="pl-note" style={{ color: c.stops.answer.includes(k) ? "var(--green)" : "var(--red)" }}>{c.stops.answer.includes(k) ? "✓" : "✕"} {STOPS[k]}</div>)}
      {c.stops.answer.filter((k) => !c.stops.picks.includes(k)).map((k) => <div key={"m" + k} className="pl-note" style={{ color: "var(--muted)" }}>○ Missed: {STOPS[k]}</div>)}
    </div>
    {c.feedback && <div className="pl-card soft pl-note" style={I(6)}><Label>{c.by === "claude" ? "CLAUDE ON YOUR MESSAGE" : "ON YOUR MESSAGE"}</Label>{c.feedback}</div>}
  </>;
}

function Answers({ s }: { s: State }) {
  const done = !!s.call || s.best > 0;
  return <>
    <Head k="Wrap up" t="Answers, data and research" l="Everything behind the case: the best plan, the expert call, the data and what to read next." />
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
    <Head k="Case 13-0201 complete" t={captain ? "You made the call" : "You're close to Ship Captain"} l="From one misread purse to a launch call with gates, a canary and stop signals." />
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
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Rank fixes by money saved per day of work, not by how common they are.</li>
        <li>Split results by group, and set never rules, floors and no-step-back gates before you look.</li>
        <li>Make a call with a canary, stop signals and what would change your mind.</li>
      </ul>
    </div>
    <ThinkCard items={["Where in your own product does every later step trust one AI step without checking?", "What would your first 20 hand-read outputs tell you that your dashboard doesn't?"]} i={5} />
    <p className="pl-note" style={{ ...I(5), margin: 0, color: "var(--muted)" }}><b>Up next:</b> Try the “This week at work” step below, then come back for another case.</p>
    <details className="pl-card soft pl-note" style={I(6)}>
      <summary style={{ cursor: "pointer", fontWeight: 700 }}>Concept cards unlocked ({cards.length})</summary>
      <div style={{ display: "grid", gap: 8, marginTop: 8 }}>{cards.map((c) => <ConceptCard key={c.id} c={c} />)}</div>
    </details>
    <div className="pl-card pl-note" style={I(7)}><b>This week at work:</b> write the three gates for your next AI release before you see its results, and send them to the person who&apos;ll make the call.</div>
  </>;
}
