"use client";
/**
 * Act 2 of case 13-0201 (Ask Ecomz): "Define". One chain runs through every screen:
 * error → group of similar errors → tag → metric → guideline → rubric row → judge prompt.
 * What Define is for → meet the errors → which errors are alike? (10) → tag the errors (10) → from metric to errors (10) →
 * write a metric and a guideline → one metric, start to finish → what you know → Assignment 1 (metrics, Markdown download) →
 * Assignment 2 (a first judge on 500 rows) → result.
 * Needs a free account: progress is saved to it. Every answer is graded on the server; the assignment is reviewed by Claude.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ALIKE, BACKWARD, BREAK_IT, JUDGE_EXAMPLE_M1, JUDGE_PARTS, BUCKETS, BUCKET_TOTAL, EXAMPLE_METRIC, TO_WRITE, draftFor, CHAIN, CHECK, COVER, DENOM, DONE_WHEN, EMPTY_METRIC, EXAMPLES, FAMILIES, FAMILY_ORDER, FOUR_LINES,
  GOOD_TAG, HABITS, HALF_DONE, IDEAS, JUDGE_MAP, JUDGE_SETS, MATCH, METRIC_TAGS, MIXUPS, NOT_YET, PATTERN, PATTERNS, QUALITY_CHECKS, REVIEWER_GUIDE,
  RUBRIC_ROW, SIMILAR, SIX, TAG, TEMPLATE, TRIO, VAGUE_CLEAR, WEAK_TAGS, WHO_CHECKS, WORKED_GUIDELINE, WORKED_JUDGE, WORKED_METRIC,
  WALK, WALK_QUERY, WORKED_ROWS, WORKED_STEPS, WRITE_ONE, type MetricDraft,
} from "@/content/play/larkbay/act2";
import { DATA } from "@/content/play/larkbay/shared";
import { Confetti, FloatPts, FxButton } from "./fx";
import { Arrow, Cta, Head, I, Label, toTop } from "./kit";
import { BreakNudge, Nudge, ThinkCard } from "./larkbay-kit";
import { ChainScene, CommonScene, COMMON_MIX, CoverScene, DropScene, FamiliesScene, FamilyIcon, GuideToJudgeScene, RareScene } from "./larkbay-define-scenes";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import "./play.css";

type ChkRes = { right: boolean; answer: number; why: string };
type SimRes = { right: boolean; answer: number; tags: string[]; points: number; why: string };
type BwRes = { right: boolean; answers: number[]; tags: string[]; points: number; why: string };
type MatchSt = { tries: number; tag: string | null; why: string; wrong: string | null };
type Review = {
  metrics: { checks: boolean[]; note: string }[]; coverage: Record<string, boolean>; guideline: { score: number; note: string }; summary: string;
  quality: number; coveragePts: number; guidelinePts: number; total: number; n: number; by: "claude" | "check"; fallback: string;
};
type JudgeRes = {
  set: string; n: number; tp: number; fn: number; tn: number; fp: number; catch: number; pass: number; score: number;
  byKind: { name: string; n: number; caught: number }[]; misses: { id: string; query: string; expert: string; judge: string; mistake: string | null; reason: string }[];
  by: "claude" | "sim" | "upload"; note: string; skippedFinal?: number;
};
type State = {
  step: number; max?: number;
  move: number; walk?: Record<number, number[]>; fam: string; famSeen: string[];
  chk: Record<string, { pick: number | null; res: ChkRes | null }>;
  sPh: number; sim: Record<string, { pick: number | null; res: SimRes | null }>;
  tPh: number; sel: string | null; mt: Record<string, MatchSt>; ownTag: string; ownShown: boolean;
  bPh: number; bw: Record<string, { picks: number[]; res: BwRes | null }>;
  denom: number | null; ws: number; own: string;
  guide: string; metrics: MetricDraft[]; review: Review | null; best: number; tries: number; sent?: string | null;
  prompt: string; runs: Record<string, JudgeRes>;
};

const STEPS: StepDef[] = [
  { id: "define", label: "What Define is for", part: "Start" },
  { id: "errors", label: "Meet the errors", part: "Learn the errors" },
  { id: "similar", label: "Which errors are alike?", part: "Learn the errors", mode: "quiz" },
  { id: "tags", label: "Tag the errors", part: "Learn the errors", mode: "quiz" },
  { id: "backward", label: "From metric to errors", part: "Learn the errors", mode: "quiz" },
  { id: "metric", label: "Write a metric and a guideline", part: "Metrics and guidelines" },
  { id: "worked", label: "One metric, start to finish", part: "Metrics and guidelines" },
  { id: "recap1", label: "What you know so far", part: "Metrics and guidelines" },
  { id: "task1", label: "Assignment 1 · Your metrics", part: "Assignments", mode: "task" },
  { id: "draft", label: "Assignment 2 · First judge", part: "Assignments", mode: "task" },
  { id: "dend", label: "Your result", part: "Wrap up", mode: "score" },
];
const SCREENS = STEPS.map((x) => x.id);
const SQ = SIMILAR.length, BQ = BACKWARD.length;
const blank = (): State => ({
  step: 0, move: 0, fam: "U", famSeen: ["U"], chk: {}, sPh: 0, sim: {}, tPh: 0, sel: null, mt: {}, ownTag: "", ownShown: false,
  bPh: 0, bw: {}, denom: null, ws: 1, own: "", guide: "", metrics: TO_WRITE.map((b) => draftFor(b, TAG)), review: null, best: 0, tries: 0, prompt: "", runs: {},
});

async function post<T>(url: string, body: object): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "Couldn't check that.");
  return r.json();
}
/** Renders **bold** from the content files. */
const md = (t: string) => t.split("**").map((x, k) => (k % 2 ? <b key={k}>{x}</b> : <span key={k}>{x}</span>));
const pctTxt = (x: number) => `${Math.round(x * 1000) / 10}%`;

export default function LarkbayAct2({ name }: { name: string }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/play/progress?story=larkbay&act=2").then((r) => (r.ok ? r.json() : null)).then((d) => {
      // older saves (the 12-step act) don't have the new fields: start fresh for those
      if (d?.state && d.state.step > 0 && "sPh" in d.state) {
        // metrics are now the four groups after the example; fill names and tags into older blank drafts
        const ms: MetricDraft[] = TO_WRITE.map((b, k) => { const m = d.state.metrics?.[k]; return m?.name?.trim() ? { ...EMPTY_METRIC, ...m } : { ...(m ?? EMPTY_METRIC), ...draftFor(b, TAG), ...(m ? { applies: m.applies, fails: m.fails, doesnt: m.doesnt, failEx: m.failEx, passEx: m.passEx, by: m.by, target: m.target, sev: m.sev } : {}) }; });
        const extra: MetricDraft[] = (d.state.metrics ?? []).slice(TO_WRITE.length).map((m: MetricDraft) => ({ ...EMPTY_METRIC, ...m }));
        setSaved({ ...blank(), ...d.state, metrics: [...ms, ...extra] });
      }
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { fetch("/api/play/progress", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: "larkbay", act: 2, state: s }) }).catch(() => {}); }, 700);
    return () => clearTimeout(t);
  }, [s, loaded, saved]);

  const up = (p: Partial<State>) => { setSaved(null); setS((x) => ({ ...x, ...p })); };
  const scrollTop = () => toTop();
  const go = (n: number) => { setErr(""); setFx((f) => ({ ...f, k: 0 })); setSaved(null); setS((x) => ({ ...x, step: n, max: reach(n, x.max ?? x.step) })); scrollTop(); };
  const next = () => go(Math.min(SCREENS.length - 1, s.step + 1));
  const screen = SCREENS[s.step];
  const boom = (pts: number, ok: boolean) => setFx({ k: Date.now(), pts, ok });

  // ── teaching checks (no points)
  async function check(id: string) {
    const c = s.chk[id]; if (c?.pick == null) return;
    setBusy(true); setErr("");
    try { const res = await post<ChkRes>("/api/play/larkbay/act2", { kind: "check", id, pick: c.pick }); setS((x) => ({ ...x, chk: { ...x.chk, [id]: { pick: c.pick, res } } })); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const pickChk = (id: string, k: number) => up({ chk: { ...s.chk, [id]: { pick: k, res: null } } });

  // ── game 1: which errors are alike
  const sq = s.sPh >= 1 && s.sPh <= SQ ? SIMILAR[s.sPh - 1] : null;
  const sa = sq ? s.sim[sq.id] ?? { pick: null, res: null } : null;
  async function checkSim() {
    if (!sq || sa?.pick == null) return;
    setBusy(true); setErr("");
    try { const res = await post<SimRes>("/api/play/larkbay/act2", { kind: "similar", id: sq.id, pick: sa.pick }); up({ sim: { ...s.sim, [sq.id]: { pick: sa.pick, res } } }); boom(res.points, res.right); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── game 2: tag the errors (match the table)
  const table = s.tPh === 1 || s.tPh === 2 ? MATCH[s.tPh - 1] : null;
  async function matchTag(code: string) {
    const id = s.sel; if (!id || s.mt[id]?.tag) return;
    setBusy(true); setErr("");
    try {
      const res = await post<{ right: boolean; why: string }>("/api/play/larkbay/act2", { kind: "match", id, tag: code });
      const prev = s.mt[id] ?? { tries: 0, tag: null, why: "", wrong: null };
      const st: MatchSt = res.right ? { tries: prev.tries + 1, tag: code, why: res.why, wrong: null } : { ...prev, tries: prev.tries + 1, wrong: code };
      up({ mt: { ...s.mt, [id]: st }, sel: res.right ? null : id });
      if (res.right) boom(prev.tries === 0 ? 10 : 0, prev.tries === 0);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  const tableDone = (t: (typeof MATCH)[number]) => t.errors.every((e) => s.mt[e.id]?.tag);

  // ── game 3: from metric to errors
  const bq = s.bPh >= 1 && s.bPh <= BQ ? BACKWARD[s.bPh - 1] : null;
  const ba = bq ? s.bw[bq.id] ?? { picks: [], res: null } : null;
  async function checkBw() {
    if (!bq || !ba?.picks.length) return;
    setBusy(true); setErr("");
    try { const res = await post<BwRes>("/api/play/larkbay/act2", { kind: "backward", id: bq.id, picks: ba.picks }); up({ bw: { ...s.bw, [bq.id]: { picks: ba.picks, res } } }); boom(res.points, res.right); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── assignment 1
  async function submit() {
    setBusy(true); setErr("");
    try {
      // a person reviews it: the metrics go to the mentor inbox as Markdown
      const md = buildMarkdown({ ...s, review: null });
      const r = await post<{ at: string }>("/api/play/larkbay/submit", { markdown: md, metrics: s.metrics.filter((m) => m.name.trim()).length + 1 });
      up({ sent: r.at, review: null, tries: s.tries + 1 });
      boom(0, true);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── assignment 2
  async function runJudge(body: object, key: string) {
    setBusy(true); setErr("");
    try { const r = await post<JudgeRes>("/api/play/larkbay/draft", body); up({ runs: { ...s.runs, [key]: r } }); boom(0, r.score >= 85); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── points
  const simPts = SIMILAR.reduce((t, q) => t + (s.sim[q.id]?.res?.points ?? 0), 0);
  const tagFirst = MATCH.flatMap((t) => t.errors).filter((e) => s.mt[e.id]?.tag && s.mt[e.id].tries === 1).length;
  const bwPts = BACKWARD.reduce((t, q) => t + (s.bw[q.id]?.res?.points ?? 0), 0);
  const pts = simPts + tagFirst * 10 + bwPts;

  const back = () => {
    if (screen === "similar" && s.sPh > 0) return up({ sPh: s.sPh - 1 });
    if (screen === "tags" && s.tPh > 0) return up({ tPh: s.tPh - 1, sel: null });
    if (screen === "backward" && s.bPh > 0) return up({ bPh: s.bPh - 1 });
    if (screen === "worked" && s.ws > 1) return up({ ws: s.ws - 1 });
    go(s.step - 1);
  };

  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "dend" && <Confetti fire={1} n={44} />}</div>
    {screen === "define" && <Cta onClick={next}>Meet the errors</Cta>}
    {screen === "define" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (step {saved.step + 1} of {SCREENS.length})</button>}
    {screen === "errors" && <Cta onClick={next}>Start sorting</Cta>}
    {screen === "similar" && (s.sPh === 0 ? <Cta onClick={() => { up({ sPh: 1 }); scrollTop(); }}>Start round 1</Cta>
      : sq ? (!sa?.res ? <Cta onClick={checkSim} disabled={sa?.pick == null || busy} className={sa?.pick != null ? "go" : ""}>{busy ? "Checking…" : sa?.pick == null ? "Pick the one with the same cause" : "Check my answer"}</Cta>
        : <Cta onClick={() => { up({ sPh: s.sPh + 1 }); scrollTop(); }}>{s.sPh < SQ ? `Next round (${s.sPh + 1} of ${SQ})` : "See how you did"}</Cta>)
      : <Cta onClick={next}>Next: tag the errors</Cta>)}
    {screen === "tags" && (s.tPh === 0 ? <Cta onClick={() => { up({ tPh: 1 }); scrollTop(); }}>Open table 1</Cta>
      : table ? <Cta onClick={() => { up({ tPh: s.tPh + 1, sel: null }); scrollTop(); }} disabled={!tableDone(table)}>{!tableDone(table) ? `Match all five (${table.errors.filter((e) => s.mt[e.id]?.tag).length} of 5)` : s.tPh === 1 ? "Open table 2" : "See how you did"}</Cta>
      : <Cta onClick={next}>Next: from metric to errors</Cta>)}
    {screen === "backward" && (s.bPh === 0 ? <Cta onClick={() => { up({ bPh: 1 }); scrollTop(); }}>Start question 1</Cta>
      : bq ? (!ba?.res ? <Cta onClick={checkBw} disabled={!ba?.picks.length || busy} className={ba?.picks.length ? "go" : ""}>{busy ? "Checking…" : !ba?.picks.length ? (bq.pick > 1 ? `Pick ${bq.pick} outputs` : "Pick one output") : "Check my answer"}</Cta>
        : <Cta onClick={() => { up({ bPh: s.bPh + 1 }); scrollTop(); }}>{s.bPh < BQ ? `Next question (${s.bPh + 1} of ${BQ})` : "See how you did"}</Cta>)
      : <Cta onClick={next}>Next: write a metric</Cta>)}
    {screen === "metric" && <Cta onClick={next}>See one built from start to finish</Cta>}
    {screen === "worked" && (s.ws < WORKED_STEPS.length ? <Cta onClick={() => up({ ws: s.ws + 1 })}>Open step {s.ws + 1}: {WORKED_STEPS[s.ws].toLowerCase()}</Cta> : <Cta onClick={next}>What you know so far</Cta>)}
    {screen === "recap1" && <Cta onClick={next}>Write your own</Cta>}
    {screen === "task1" && (!submitted(s)
      ? <Cta onClick={submit} disabled={busy} className="go">{busy ? "Submitting…" : "Submit for mentor review"}</Cta>
      : <Cta onClick={next}>Go to Assignment 2</Cta>)}
    {screen === "task1" && submitted(s) && <button className="pl-link" onClick={() => up({ review: null, sent: null })}>Edit and resubmit</button>}
    {screen === "task1" && !submitted(s) && <button className="pl-link" onClick={next}>Skip for now, go to Assignment 2</button>}
    {screen === "draft" && <Cta onClick={next}>See your result</Cta>}
    {screen === "dend" && <>
      <Link href="/play/ask-larkbay/act-3" className="pl-btn"><span className="pl-btn-in">Next: Act 3, Automate <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS(blank())}>Replay act 2</FxButton>
    </>}
    {s.step > 0 && screen !== "dend" && <button className="pl-link" onClick={back}>Back</button>}
  </>;

  const chkProps = { s, pick: pickChk, check, busy };
  return (
    <Shell act={2} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={122} topRef={top} view={`${s.sPh}.${s.tPh}.${s.bPh}.${submitted(s) ? 1 : 0}`}
      mini={<><span>Define what “wrong” means</span><span>Eval Sense {pts}/300</span></>} cta={cta}>
      <div key={screen + s.sPh + "-" + s.tPh + "-" + s.bPh} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "define" && <Define name={name} s={s} up={up} c={chkProps} />}
        {screen === "errors" && <Errors s={s} up={up} c={chkProps} />}
        {screen === "similar" && <Similar s={s} up={up} />}
        {screen === "tags" && <Tags s={s} up={up} matchTag={matchTag} busy={busy} />}
        {screen === "backward" && <Backward s={s} up={up} />}
        {screen === "metric" && <Metric s={s} up={up} c={chkProps} />}
        {screen === "worked" && <Worked s={s} c={chkProps} />}
        {screen === "recap1" && <Recap s={s} up={up} />}
        {screen === "task1" && <Task1 s={s} up={up} onNext={next} />}
        {screen === "draft" && <Draft s={s} up={up} run={runJudge} busy={busy} />}
        {screen === "dend" && <End s={s} pts={pts} tagFirst={tagFirst} />}
        {err && <p role="alert" style={{ color: "var(--red)", fontSize: 13, margin: 0 }}>{err}</p>}
      </div>
    </Shell>
  );
}

/* ───────────────────────── shared bits ───────────────────────── */

type ChkProps = { s: State; pick: (id: string, k: number) => void; check: (id: string) => void; busy: boolean };

/** A short check inside a teaching screen: pick, check, see why. No points. */
function InlineCheck({ id, c, label = "QUICK CHECK", i = 6 }: { id: string; c: ChkProps; label?: string; i?: number }) {
  const q = CHECK(id), st = c.s.chk[id] ?? { pick: null, res: null };
  return (
    <div className="pl-card soft d2-check" style={I(i)}>
      <Label style={{ marginBottom: 2 }}>{label}</Label>
      <p className="q">{md(q.prompt)}</p>
      <div className="pl-opts col">
        {q.options.map((o, k) => {
          const ok = !!st.res && k === st.res.answer, no = !!st.res && k === st.pick && !st.res.right;
          return <button key={o} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={st.pick === k} disabled={!!st.res} onClick={() => c.pick(id, k)}>{ok ? "✓ " : no ? "✕ " : ""}{o}</button>;
        })}
      </div>
      {!st.res ? <button className="pl-opt d2-checkbtn" disabled={st.pick == null || c.busy} onClick={() => c.check(id)}>{c.busy ? "Checking…" : "Check answer"}</button>
        : <p className="why"><b className={st.res.right ? "ok" : "no"}>{st.res.right ? "Right." : "Not quite."}</b> {st.res.why}</p>}
    </div>
  );
}

function Out({ query, did, tag, state }: { query: string; did: string; tag?: string; state?: "ok" | "no" | "miss" | "" }) {
  return (
    <div className={`d2-out ${state ?? ""}`}>
      <span className="q">“{query}”</span>
      <span className="did">{did}</span>
      {tag && <em className="tg">{tag}</em>}
    </div>
  );
}

function GameBar({ i, n, label }: { i: number; n: number; label: string }) {
  return (
    <div className="d2-gamebar" style={I(0)}>
      <span>{label}</span>
      <span className="track"><i style={{ width: `${(i / n) * 100}%` }} /></span>
      <b>{i}<small>/{n}</small></b>
    </div>
  );
}

function ResultRing({ got, of, label }: { got: number; of: number; label: string }) {
  return (
    <div className="pl-card" style={{ ...I(2), display: "flex", gap: 14, alignItems: "center" }}>
      <svg className="pl-ring" viewBox="0 0 80 80" width="84" height="84" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--soft)" strokeWidth="8" />
        <circle className="v" cx="40" cy="40" r="34" fill="none" stroke={got / of >= 0.8 ? "var(--green)" : "#C2703F"} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(got / of) * 214} 214`} transform="rotate(-90 40 40)" />
        <text x="40" y="46" textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--navy)">{got}/{of}</text>
      </svg>
      <div><Label>{label}</Label><div className="pl-note" style={{ color: "var(--muted)" }}>{got * 10} of {of * 10} points</div></div>
    </div>
  );
}

/* ───────────────────────── 1 · What Define is for ───────────────────────── */

function Define({ name, s, up }: { name: string; s: State; up: (p: Partial<State>) => void; c: ChkProps }) {
  const walk = s.walk ?? {};
  const solved = (k: number) => (walk[k] ?? []).includes(WALK[k].answer);
  const done = WALK.filter((_, k) => solved(k)).length;
  const tap = (k: number, o: number) => {
    if (solved(k)) return;
    const picks = [...(walk[k] ?? []), o];
    up({ walk: { ...walk, [k]: picks }, move: o === WALK[k].answer ? Math.min(WALK.length - 1, k + 1) : k });
  };
  const open = WALK.map((_, k) => k === 0 || solved(k - 1));
  return <>
    <Head k="Act 2 · Define" t="Define decides what “wrong” means" l={`${name ? `Welcome back, ${name.split(" ")[0]}. ` : ""}Right now ten people at Ecomz would grade the same answer ten ways. You can't measure that, and you can't automate it. In this act you turn a pile of bad answers into rules anyone can apply.`} />
    <div className="pl-scene" style={I(3)}><ChainScene labels={CHAIN} at={Math.min(done, 4)} /></div>

    <h2 className="lb-h2" style={I(4)}>Follow one mistake down the chain</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>A shopper searched for this. Five quick taps take it from one bad answer to a rule anyone can apply. Each tap builds the next link ({done} of 5 built).</p>
    <div className="pl-query" style={{ ...I(4), margin: 0 }}>{WALK_QUERY}</div>
    <div className="d2-walk" style={I(5)}>
      {WALK.map((m, k) => {
        if (!open[k]) return null;
        const ok = solved(k), picks = walk[k] ?? [], last = picks[picks.length - 1];
        const miss = !ok && last != null ? m.options[last] : null;
        return (
          <div key={m.k} className={`d2-wstep ${ok ? "ok" : "now"}`} style={{ animation: "plRise .35s both" }}>
            <div className="h"><span className="n">{ok ? "✓" : k + 1}</span><b>{m.t}</b>{ok && <em>{CHAIN[k]}</em>}</div>
            {!ok ? <>
              <p className="ask">{m.ask}</p>
              <div className={`d2-wopts ${m.kind}`}>
                {m.options.map((o, oi) => (
                  <button key={o.label} className={`pl-opt ${picks.includes(oi) ? "no" : ""}`} disabled={picks.includes(oi)} onClick={() => tap(k, oi)}>
                    {m.kind === "outs" ? <><span className="q">“{o.label}”</span><span className="d">{o.sub}</span></> : o.label}
                  </button>
                ))}
              </div>
              {miss?.hint && <p className="hint"><b>Not that one.</b> {miss.hint}</p>}
            </> : <>
              <div className="built"><small>{m.builtLabel}</small><p>{m.built}</p></div>
              <p className="why">{m.why}</p>
            </>}
          </div>
        );
      })}
      {done === WALK.length && (
        <div className="pl-card pl-note" style={{ animation: "plRise .35s both" }}>
          <b>That&apos;s the whole act, in small.</b> Next you meet all 14 tags, sort real answers into them, and write metrics and guidelines of your own. The last two links, rubric and judge, are your guidelines stacked up and then handed to an LLM.
        </div>
      )}
    </div>

    <div className="d2-two" style={I(6)}>
      <div className="pl-card soft">
        <Label>WHAT YOU&apos;RE NOT DOING YET</Label>
        <div className="d2-chips">{NOT_YET.map((x) => <span key={x}>✕ {x}</span>)}</div>
      </div>
      <div className="pl-card soft">
        <Label>YOU&apos;RE DONE WHEN</Label>
        <ul className="d2-ticks">{DONE_WHEN.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </div>
  </>;
}

/* ───────────────────────── 2 · Meet the errors ───────────────────────── */


function Errors({ s, up, c }: { s: State; up: (p: Partial<State>) => void; c: ChkProps }) {
  const list = PATTERNS.filter((p) => p.family === s.fam);
  return <>
    <Head k="Meet the errors" t="Fourteen ways to get a shopper wrong" l="Search assistants fail in patterns. Once you can recognize the patterns, a messy pile of outputs starts to sort itself." />
    <div className="pl-scene" style={I(3)}><FamiliesScene names={FAMILIES} /></div>
    <h2 className="lb-h2" style={I(4)}>Five families</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>Open each one ({s.famSeen.length} of 5 opened). The first 11 tags are the ones you used in Act 1. The three in “Not safe or not fair” are new.</p>
    <div className="d2-fams" role="group" aria-label="Pick a family" style={I(4)}>
      {FAMILY_ORDER.map((f) => <button key={f} aria-pressed={s.fam === f} className={s.famSeen.includes(f) ? "seen" : ""} onClick={() => up({ fam: f, famSeen: s.famSeen.includes(f) ? s.famSeen : [...s.famSeen, f] })}>
        <FamilyIcon f={f} size={28} /><span>{FAMILIES[f]}</span>{f === "S" && <em>new</em>}
      </button>)}
    </div>
    <div key={s.fam} className="d2-pats" style={{ animation: "plRise .35s both" }}>
      {list.map((p) => (
        <div key={p.code} className={`d2-pat ${p.family === "S" ? "safe" : ""}`}>
          <div className="h"><b>{p.tag}</b><span className="m">{p.metric}</span></div>
          <p>{p.means}</p>
          <div className="eg"><span className="q">“{p.query}”</span> <span>→ {p.did}</span></div>
          <small>Not this: {p.not_this}</small>
        </div>
      ))}
    </div>

    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>THREE PAIRS PEOPLE MIX UP</Label>
      {MIXUPS.map((x) => <div key={x.a + x.b} className="d2-mix"><span>{x.a}</span><i>vs</i><span>{x.b}</span><p>{x.ask}</p></div>)}
    </div>
    <div className="pl-card pl-note" style={I(5)}><b>One answer, several problems.</b> Tag the first cause only. “Brake pads for a 2014 Honda Accord” came back as a car, so the brand, the department and the searches are wrong too. It's one Wrong product.</div>

    <h2 className="lb-h2" style={I(6)}>Common errors and rare ones</h2>
    <div className="pl-card soft d2-freqcard" style={I(6)}>
      <Label style={{ marginBottom: 0 }}>EVERY 100 SEARCHES</Label>
      <CommonScene />
      <div className="d2-freqkey">
        {COMMON_MIX.map((m) => <span key={m.f}><i style={{ background: m.colour }} />{FAMILIES[m.f]} <b>~{m.n}</b></span>)}
      </div>
      <p><b>Common errors show up every day.</b> About a third of searches go wrong, mostly in the same few ways. Look at a few hundred and you&apos;ll find them all, and see which to fix first.</p>
    </div>
    <div className="pl-card soft d2-freqcard" style={I(7)}>
      <Label style={{ marginBottom: 0 }}>THE RARE ONES</Label>
      <RareScene />
      <p><b>Rare errors hide.</b> An unfair assumption or exposed private data might happen once in thousands of searches. A random handful almost never catches one, and not seeing it doesn&apos;t mean it never happens.</p>
      <p><b>So you go looking.</b> Teams write <mark className="lb-hl">probes</mark>: searches made to trigger a rare, serious error on purpose. “Toys for a 6 year old girl” checks whether the app assumes pink dolls.</p>
    </div>
    <InlineCheck id="er1" c={c} i={8} />
  </>;
}

/* ───────────────────────── 3 · Which errors are alike? ───────────────────────── */

function Similar({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  if (s.sPh === 0) return <>
    <Head k="Which errors are alike?" t="Alike means one fix helps both" l="It doesn't matter if the products match. Look at what the model did wrong." />
    <div className="pl-scene" style={I(3)}><CoverScene /></div>
    <div className="pl-card soft" style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>HOW TO DECIDE</Label>
      <p className="pl-note" style={{ margin: 0 }}>Cover up the product names. Finish the sentence “The model…”. If both sentences end the same way, they belong together.</p>
    </div>
    <div className="d2-alike" style={I(5)}>
      <div className="ok"><small>✓ Alike</small><Out {...ALIKE.yes.a} /><Out {...ALIKE.yes.b} /><p>{ALIKE.yes.why}</p></div>
      <div className="no"><small>✕ Not alike</small><Out {...ALIKE.no.a} /><Out {...ALIKE.no.b} /><p>{ALIKE.no.why}</p></div>
    </div>
    <Nudge icon="🎯" i={6}>Ten rounds. In each one, a wrong option shares a product or a word with the error, so guessing by topic won&apos;t work. 10 points a round.</Nudge>
  </>;
  if (s.sPh > SQ) {
    const got = SIMILAR.filter((q) => s.sim[q.id]?.res?.right).length;
    return <>
      <Head k="Which errors are alike?" t={`${got} of ${SQ} matched by cause`} l="Every round, with its answer." />
      <ResultRing got={got} of={SQ} label="WHICH ERRORS ARE ALIKE" />
      <div className="d2-review" style={I(3)}>
        {SIMILAR.map((q, k) => { const r = s.sim[q.id]?.res; return <div key={q.id} className={r?.right ? "ok" : "no"}><span>{r?.right ? "✓" : "✕"}</span><div><b>{k + 1}. “{q.anchor.query}”</b><small>{r ? `Same cause: “${q.options[r.answer].query}” · ${TAG(r.tags[r.answer])}` : "Not answered"}</small></div></div>; })}
      </div>
      <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}><Label style={{ color: "var(--green)" }}>REMEMBER</Label>Same product, different cause: <b>keep them apart</b>. Different product, same cause: <b>put them together</b>.</div>
    </>;
  }
  const q = SIMILAR[s.sPh - 1], st = s.sim[q.id] ?? { pick: null, res: null }, r = st.res;
  return <>
    <GameBar i={s.sPh} n={SQ} label="Which errors are alike?" />
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 22 }}>Which one has the same cause?</h1>
    <div className="d2-anchor" style={I(2)}><small>THIS ERROR</small><Out {...q.anchor} /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0, color: "var(--muted)" }}>Pick one. Cover the products, finish “The model…”.</p>
    <div className="d2-opts" style={I(3)}>
      {q.options.map((o, k) => {
        const state = r ? (k === r.answer ? "ok" : k === st.pick ? "no" : "") : "";
        return <button key={o.query} className={`d2-optbtn ${state}`} aria-pressed={st.pick === k} disabled={!!r} onClick={() => up({ sim: { ...s.sim, [q.id]: { pick: k, res: null } } })}>
          <span className="l">{"ABC"[k]}</span><Out {...o} tag={r ? TAG(r.tags[k]) : undefined} />
        </button>;
      })}
    </div>
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`}><h3><span>{r.right ? "✓ Same cause" : "✕ Not quite"}</span><span className="pl-pts">+{r.points}</span></h3><div className="k">WHY</div><p>{r.why}</p></div>}
  </>;
}

/* ───────────────────────── 4 · Tag the errors ───────────────────────── */

function Tags({ s, up, matchTag, busy }: { s: State; up: (p: Partial<State>) => void; matchTag: (c: string) => void; busy: boolean }) {
  if (s.tPh === 0) return <>
    <Head k="Tag the errors" t="A tag is a name anyone can use" l="A tag names a group of errors with one cause. Give the same name to the same cause, every time, whoever is reviewing." />
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>A GOOD TAG</Label>
      <ul className="d2-ticks">{GOOD_TAG.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
    <h2 className="lb-h2" style={I(4)}>Weak tags, and better ones</h2>
    <div className="d2-weak" style={I(4)}>
      {WEAK_TAGS.map((w) => <div key={w.weak}><span className="w">{w.weak}</span><Arrow /><span className="b">{w.better}</span><p>{w.wrong}</p></div>)}
    </div>
    <Nudge icon="🧩" i={5}>Two tables of five. Pick an error, then its tag. A wrong pick tells you what that tag means, and you try again. 10 points for each one right first time.</Nudge>
  </>;
  if (s.tPh === 3) {
    const all = MATCH.flatMap((t) => t.errors), first = all.filter((e) => s.mt[e.id]?.tries === 1).length;
    return <>
      <Head k="Tag the errors" t={`${first} of 10 tagged first time`} l="Every error, with its tag and why." />
      <ResultRing got={first} of={10} label="TAG THE ERRORS" />
      <div className="d2-review" style={I(3)}>
        {all.map((e) => { const m = s.mt[e.id]; return <div key={e.id} className={m?.tries === 1 ? "ok" : "no"}><span>{m?.tries === 1 ? "✓" : "↻"}</span><div><b>“{e.query}” · {m?.tag ? TAG(m.tag) : "?"}</b><small>{m?.why}</small></div></div>; })}
      </div>
      <div className="pl-card" style={{ ...I(4), display: "grid", gap: 8 }}>
        <Label style={{ marginBottom: 0 }}>THEN WRITE ONE · NOT SCORED</Label>
        <p className="pl-note" style={{ margin: 0 }}><b>“{WRITE_ONE.query}”</b> → {WRITE_ONE.did}. None of the 14 tags fits. What would you call it?</p>
        <input className="pl-input" placeholder="Two to five plain words" value={s.ownTag} onChange={(e) => up({ ownTag: e.target.value })} />
        {!s.ownShown ? <button className="pl-opt d2-checkbtn" disabled={s.ownTag.trim().length < 3} onClick={() => up({ ownShown: true })}>Compare with the team</button>
          : <p className="pl-note" style={{ margin: 0 }}>The team chose <b>{WRITE_ONE.team}</b>. {WRITE_ONE.why}</p>}
      </div>
      <BreakNudge text="Sorting errors is tiring in a quiet way. Take five minutes. Your progress is saved." i={5} />
      <div className="pl-card soft pl-note" style={{ ...I(6), display: "grid", gap: 6 }}>
        <Label style={{ marginBottom: 0 }}>EXTRA PRACTICE</Label>
        <span>37 real errors from the 500 with the tags left blank. Tag them yourself, then check.</span>
        <div className="d2-dl"><a href="/api/play/larkbay/files/tagpractice">⬇ Errors to tag (CSV)</a><a href="/api/play/larkbay/files/taganswers">⬇ Answers (CSV)</a></div>
      </div>
    </>;
  }
  const t = MATCH[s.tPh - 1], sel = s.sel, cur = sel ? s.mt[sel] : null;
  const done = t.errors.filter((e) => s.mt[e.id]?.tag).length;
  return <>
    <GameBar i={(s.tPh - 1) * 5 + done} n={10} label={`Tag the errors · table ${s.tPh} of 2`} />
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 22 }}>Match each error to its tag</h1>
    <p className="pl-note" style={{ ...I(1), margin: 0, color: "var(--muted)" }}>1. Pick an error. 2. Pick its tag.</p>
    <div className="d2-match" style={I(2)}>
      <div className="errs" role="group" aria-label="Errors">
        {t.errors.map((e) => { const m = s.mt[e.id]; return (
          <button key={e.id} className={`${m?.tag ? "done" : ""} ${sel === e.id ? "on" : ""}`} disabled={!!m?.tag} aria-pressed={sel === e.id} onClick={() => up({ sel: e.id })}>
            <span className="q">“{e.query}”</span><span className="did">{e.saw}</span>
            {m?.tag && <em>{m.tries === 1 ? "✓ " : "↻ "}{TAG(m.tag)}</em>}
          </button>
        ); })}
      </div>
      <div className="tags" role="group" aria-label="Tags">
        {t.tags.map((code) => <button key={code} disabled={!sel || busy} className={cur?.wrong === code ? "no" : t.errors.some((e) => s.mt[e.id]?.tag === code) ? "used" : ""} onClick={() => matchTag(code)}>{TAG(code)}</button>)}
      </div>
    </div>
    {sel && cur?.wrong && <div className="pl-card soft pl-note" style={{ animation: "plRise .3s both" }}><b style={{ color: "var(--red)" }}>Not that one.</b> {TAG(cur.wrong)} means: {PATTERN(cur.wrong)?.means} Try another tag.</div>}
    {(() => { const last = t.errors.map((e) => s.mt[e.id]).filter((m) => m?.tag).pop(); return last && !sel ? <div className="pl-card soft pl-note" style={{ animation: "plRise .3s both" }}><b style={{ color: "var(--green)" }}>✓ {TAG(last.tag!)}.</b> {last.why}</div> : null; })()}
  </>;
}

/* ───────────────────────── 5 · From metric to errors ───────────────────────── */

function Backward({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  if (s.bPh === 0) return <>
    <Head k="From metric to errors" t="A number drops. Which outputs did it?" l="A metric counts how often a tag does not happen. So when it falls, you should be able to say what kind of output did it." />
    <div className="pl-scene" style={I(3)}><DropScene /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0 }}><b>Constraint Preservation</b> fell from 97% to 88%. “stroller under 20 lb” became a $20 limit, and “stroller” had the brand Graco added. The first one did it. The second lowers <b>Unsupported Attribute Prevention</b>.</p>
    <div className="pl-card soft" style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>EACH METRIC, AND THE TAGS IT COUNTS</Label>
      <div className="d2-mt">{METRIC_TAGS.map(([m, tags]) => <div key={m}><b>{m}</b><span>{tags.map(TAG).join(", ")}</span></div>)}</div>
    </div>
    <Nudge icon="🔎" i={5}>Ten questions, using every family: hallucination, safety, privacy, fairness and more. When more than one answer is right, the question says how many to pick.</Nudge>
  </>;
  if (s.bPh > BQ) {
    const got = BACKWARD.filter((q) => s.bw[q.id]?.res?.right).length;
    return <>
      <Head k="From metric to errors" t={`${got} of ${BQ} traced back`} l="Every question, with its answer." />
      <ResultRing got={got} of={BQ} label="FROM METRIC TO ERRORS" />
      <div className="d2-review" style={I(3)}>
        {BACKWARD.map((q, k) => { const r = s.bw[q.id]?.res; return <div key={q.id} className={r?.right ? "ok" : "no"}><span>{r?.right ? "✓" : "✕"}</span><div><b>{k + 1}. {md(q.prompt)}</b><small>{r ? r.answers.map((a) => `“${q.options[a].query}”`).join(" and ") : "Not answered"}</small></div></div>; })}
      </div>
      <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
        <Label style={{ color: "var(--green)" }}>THREE HABITS TO KEEP</Label>
        <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>{HABITS.map((h) => <li key={h}>{h}</li>)}</ul>
      </div>
    </>;
  }
  const q = BACKWARD[s.bPh - 1], st = s.bw[q.id] ?? { picks: [], res: null }, r = st.res;
  const toggle = (k: number) => up({ bw: { ...s.bw, [q.id]: { picks: st.picks.includes(k) ? st.picks.filter((x) => x !== k) : q.pick === 1 ? [k] : [...st.picks, k], res: null } } });
  return <>
    <GameBar i={s.bPh} n={BQ} label="From metric to errors" />
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 21 }}>{md(q.prompt)}</h1>
    <div className="lb-multitag" style={I(2)}><b>{q.pick === 1 ? "Pick one." : `Pick ${q.pick === 2 ? "two" : q.pick}.`}</b>{q.pick > 1 ? " More than one output is right." : " Only one output is right."}</div>
    <div className="pl-opts col lb-multi" style={I(3)}>
      {q.options.map((o, k) => {
        const on = st.picks.includes(k), good = !!r?.answers.includes(k);
        const cls = !r ? "" : good ? (on ? "ok" : "miss") : on ? "no" : "";
        return <button key={o.query} className={`pl-opt ${cls}`} aria-pressed={on} disabled={!!r} onClick={() => toggle(k)}>
          <span className="box" aria-hidden="true">{on ? "✓" : ""}</span>
          <span className="d2-optxt"><b>“{o.query}”</b><span>{o.did}</span>{r && <small>{TAG(r.tags[k])}</small>}</span>
          {r && good && !on && <em>missed</em>}
        </button>;
      })}
    </div>
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`}><h3><span>{r.right ? "✓ Right" : "✕ Not quite"}</span><span className="pl-pts">+{r.points}</span></h3><div className="k">WHY</div><p>{r.why}</p></div>}
  </>;
}

/* ───────────────────────── 6 · Write a metric and a guideline ───────────────────────── */

function Metric({ s, up, c }: { s: State; up: (p: Partial<State>) => void; c: ChkProps }) {
  const d = s.denom == null ? null : DENOM[s.denom];
  return <>
    <Head k="Write a metric and a guideline" t="Turn a tag into a metric, then a guideline" l="Three words, three jobs. Each one is built from the one before it." />
    <div className="d2-trio" style={I(3)}>
      {TRIO.map((t, k) => <div key={t.w} style={{ animationDelay: `${0.2 + k * 0.12}s` }}><b>{t.w}</b><small>{t.does}</small><p>{t.eg}</p></div>)}
    </div>

    <h2 className="lb-h2" style={I(4)}>Six parts of a metric</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>Each part answers one question. Here they are for <b>Brand Recognition Accuracy</b>.</p>
    <div className="d2-six" style={I(4)}>
      {SIX.map((x, k) => <div key={x.part}><span className="n">{k + 1}</span><div><b>{x.part}</b><small>{x.q}</small><p>{x.eg}</p></div></div>)}
    </div>

    <div className="pl-card" style={{ ...I(5), display: "grid", gap: 10 }}>
      <Label style={{ marginBottom: 0 }}>CHOOSE WHAT YOU DIVIDE BY · TAP EACH</Label>
      <div className="d2-denom">
        <div className="frac"><b>22</b><small>brand mix-ups</small><i /><b>{d ? d.n : "?"}</b><small>{d ? d.by.toLowerCase() : "divide by…"}</small></div>
        <div className="eq">=</div>
        <div className={`rate ${s.denom === 2 ? "ok" : ""}`} key={s.denom ?? -1}>{d ? pctTxt(22 / d.n) : "?"}</div>
      </div>
      <div className="pl-opts col">{DENOM.map((x, k) => <button key={x.by} className={`pl-opt ${s.denom === k ? (k === 2 ? "ok" : "") : ""}`} aria-pressed={s.denom === k} onClick={() => up({ denom: k })}>Divide by {x.by.toLowerCase()}</button>)}</div>
      {d && <p className="pl-note" style={{ margin: 0, color: s.denom === 2 ? "var(--green)" : "var(--muted)", fontWeight: s.denom === 2 ? 700 : 400 }}>{d.says}</p>}
    </div>

    <div style={{ ...I(5), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>USE THE CHEAPEST CHECKER THAT WORKS</Label>
      <div className="lb-checkers">{WHO_CHECKS.map((w) => <div key={w.k}><b>{w.who}</b><span>{w.when}</span><small>{w.eg}</small></div>)}</div>
    </div>

    <h2 className="lb-h2" style={I(6)}>The four-line guideline</h2>
    <div className="d2-four" style={I(6)}>{FOUR_LINES.map(([a, b]) => <div key={a}><b>{a}</b> <span>[{b}]</span></div>)}</div>
    <div className="d2-vc" style={I(6)}>
      {VAGUE_CLEAR.map((v) => <div key={v.vague}><span className="v">✕ {v.vague}</span><span className="c">✓ {v.clear}</span><small>{v.change}</small></div>)}
    </div>
    <h2 className="lb-h2" style={I(7)}>Your turn: four questions</h2>
    {["m2", "mg1", "m1", "mg2"].map((id, k) => <InlineCheck key={id} id={id} c={c} label={`QUESTION ${k + 1} OF 4`} i={7} />)}
  </>;
}

/* ───────────────────────── 7 · One metric, start to finish ───────────────────────── */

function Worked({ s, c }: { s: State; c: ChkProps }) {
  const n = s.ws, M = WORKED_METRIC;
  const stepCard = (k: number, body: React.ReactNode) => k <= n && (
    <div key={k} className={`d2-wstep ${k === n ? "now" : ""}`} style={{ animation: k === n ? "plRise .4s both" : undefined }}>
      <div className="h"><span>{k}</span><b>{WORKED_STEPS[k - 1]}</b></div>{body}
    </div>
  );
  return <>
    <Head k="One metric, start to finish" t="Exclusion Compliance" l="Nine short steps, from raw outputs to a judge. Before you open each step, say what you think comes next." />
    <div className="pl-scene" style={I(2)}><ChainScene labels={CHAIN} at={n <= 2 ? 0 : n === 3 ? 1 : n === 4 ? 2 : n <= 6 ? 3 : n === 7 ? 4 : n === 8 ? 5 : 6} /></div>
    <div className="lb-wdots" aria-hidden="true">{WORKED_STEPS.map((_, k) => <i key={k} className={k + 1 < n ? "done" : k + 1 === n ? "now" : ""} />)}</div>
    {stepCard(1, <div className="d2-rows">{WORKED_ROWS.map((r) => <div key={r.id}><small>{r.id}</small><span className="q">“{r.query}”</span><span className="w">{r.wrong}</span>{n >= 2 && <em>{r.note}</em>}</div>)}</div>)}
    {stepCard(2, <p className="pl-note" style={{ margin: 0 }}>The notes above, in plain words. No tags yet. Write what you see, not what you think caused it.</p>)}
    {stepCard(3, <div className="d2-group"><div className="g"><b>Didn&apos;t respect a “no”</b><span>Q010 · Q357 · Q300</span></div><div className="o"><b>Different cause</b><span>Q052: a brand was made up</span></div></div>)}
    {stepCard(4, <div className="d2-tagcard"><b>“No” turned into “yes”</b><span><i>This:</i> something the shopper ruled out is ignored, or asked for.</span><span><i>Not this:</i> a detail the shopper wanted that got lost.</span></div>)}
    {stepCard(5, <div className="d2-count">
      <div className="nums"><div><b>50</b><small>searches rule something out</small></div><div><b>18</b><small>went wrong</small></div><div className="ok"><b>64%</b><small>right</small></div></div>
      <div className="bar"><i style={{ width: "64%" }} /></div>
      <p>Divide by all 500 and it reads <b>96.4%</b>, which would have passed a launch review. Three of the 18 were first tagged Limit lost, and moved once the tag had a clear definition.</p>
    </div>)}
    {stepCard(6, <div className="d2-parts">{[["Name", M.name], ["Applies to", M.applies], ["Fails when", M.fails], ["Doesn't count", M.doesnt], ["Checked by", M.by], ["Target", M.target], ["Severity", M.sev], ["Error tag", M.tag]].map(([a, b]) => <div key={a}><small>{a}</small><span>{b}</span></div>)}</div>)}
    {stepCard(7, <>
      <blockquote className="d2-quote">{WORKED_GUIDELINE}</blockquote>
      <Label style={{ margin: "4px 0 0" }}>THEN TRY TO BREAK IT</Label>
      <div className="d2-break">{BREAK_IT.map((b) => <div key={b.c}><span>{b.c}</span><em className={b.v}>{b.v}</em><small>{b.because}</small></div>)}</div>
      <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>The last case changed the guideline. The first draft only looked for the word “no”.</p>
    </>)}
    {stepCard(8, <div className="d2-rubric">{RUBRIC_ROW.map((r) => <div key={r.col}><b>{r.col}</b><span>{r.what}</span><small>from: {r.from}</small></div>)}</div>)}
    {stepCard(9, <>
      <div className="pl-scene" style={{ margin: 0 }}><GuideToJudgeScene /></div>
      <div className="d2-map">{JUDGE_MAP.map(([a, b]) => <div key={a}><span>{a}</span><Arrow /><span>{b}</span></div>)}</div>
      <pre className="d2-prompt">{WORKED_JUDGE}</pre>
      <p className="pl-note" style={{ margin: 0 }}>Every line of the judge came from the guideline. Nothing was invented on the way down, so if the judge is vague, the guideline was vague first.</p>
    </>)}
    {n >= 9 && <div className="pl-card" style={{ display: "grid", gap: 8, animation: "plRise .4s both" }}>
      <Label style={{ marginBottom: 0 }}>NOW FINISH ONE THAT&apos;S HALF DONE</Label>
      <p className="pl-note" style={{ margin: 0 }}>The metric is <b>Policy Compliance</b>, for the tag Policy breach. Choose the four missing parts.</p>
    </div>}
    {n >= 9 && HALF_DONE.map((id, k) => <InlineCheck key={id} id={id} c={c} label={`PART ${k + 1} OF 4 · ${CHECK(id).prompt.toUpperCase()}`} i={k} />)}
  </>;
}

/* ───────────────────────── 8 · What you know so far ───────────────────────── */

function Recap({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  return <>
    <Head k="What you know so far" t="Six ideas, one guideline, five metrics" l="Pull it together. Then you write the metrics yourself." />
    <div className="d2-ideas" style={I(3)}>{IDEAS.map(([a, b], k) => <div key={a} style={{ animationDelay: `${0.15 + k * 0.08}s` }}><span>{k + 1}</span><div><b>{a}</b><small>{b}</small></div></div>)}</div>
    <div className="pl-card" style={{ ...I(4), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>EXAMPLE GUIDELINE FOR REVIEWERS</Label>
      <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 4 }} className="pl-note">{REVIEWER_GUIDE.map((g) => <li key={g}>{g}</li>)}</ol>
    </div>
    <h2 className="lb-h2" style={I(5)}>Fourteen tags, five metrics</h2>
    <p className="pl-note" style={{ ...I(5), margin: "-6px 0 0", color: "var(--muted)" }}>One small metric per tag is too many to watch, and they overlap. So group them by family. Each wrong answer has one first-cause tag, so it counts in exactly one metric: nothing is counted twice, and nothing is left out.</p>
    <div className="d2-buckets" style={I(5)}>{BUCKETS.map((b) => <BucketCard key={b.f} b={b} />)}</div>
    <p className="pl-note" style={{ ...I(6), margin: 0, color: "var(--muted)" }}>Outside evidence: <a href="https://careersatdoordash.com/blog/doordash-llm-as-a-judge-evaluating-natural-language-search/" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>DoorDash moved its search judge</a> from one graded score to yes-or-no checks, and its results varied less.</p>
    <label className="pl-note" htmlFor="own" style={{ ...I(7), fontWeight: 600 }}>In your own words, in two or three sentences (not scored)</label>
    <textarea id="own" className="pl-text" rows={3} value={s.own} onChange={(e) => up({ own: e.target.value })} placeholder="Define turns…" style={I(7)} />
  </>;
}

function BucketCard({ b }: { b: (typeof BUCKETS)[number] }) {
  const share = BUCKET_TOTAL ? b.errs / BUCKET_TOTAL : 0;
  return (
    <details className="d2-bucket">
      <summary>
        <FamilyIcon f={b.f} size={30} />
        <div className="t"><b>{b.name}</b><small>{b.q}</small></div>
        <div className="sh"><span className="bar"><i style={{ width: `${Math.max(2, share * 100)}%` }} /></span><small>{b.note ? "rare" : `${Math.round(share * 100)}% of errors`}</small></div>
      </summary>
      <div className="d2-bline"><small>Error tags</small><div className="d2-chips">{b.tags.map((t) => <span key={t}>{TAG(t)}</span>)}</div></div>
      <div className="d2-bline"><small>Checks inside it</small><div className="d2-chips chk">{b.checks.map((n) => <span key={n}>{n}</span>)}</div></div>
      {b.note && <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>{b.note}</p>}
    </details>
  );
}

function MetricCard({ m, open }: { m: (typeof EXAMPLES)[number]; open?: boolean }) {
  return (
    <details className="d2-mcard" open={open}>
      <summary><b>{m.name}</b><span className={`pl-tag ${/critical/i.test(m.sev) ? "red" : "grey"}`}>{m.sev.split(".")[0]}</span></summary>
      <div className="d2-parts">{[["Error tag", m.tag], ["Applies to", m.applies], ["Fails when", m.fails], ["Doesn't count", m.doesnt], ["Checked by", m.by], ["Target", m.target], ["Result so far", m.result]].map(([a, b]) => <div key={a}><small>{a}</small><span>{b}</span></div>)}</div>
    </details>
  );
}

/* ───────────────────────── 9 · Assignment 1 ───────────────────────── */

/** One filled metric, shown in the same layout the learner fills in. */
/** True once the learner has written something real in at least one metric. */
const submitted = (s: State) => !!(s.sent || s.review);
const hasWritten = (s: State) => s.metrics.some((m) => m.name.trim() && m.fails.trim().length > 10);

/** Download card for the learner's metrics, shown before and after submitting. */
function DownloadCard({ s, i, title, note }: { s: State; i: number; title: string; note: string }) {
  const ok = hasWritten(s);
  return (
    <div className="d2-download" style={I(i)}>
      <div><b>{title}</b><small>{ok ? note : "Write “Fails when” for at least one metric to download."}</small></div>
      <button className="pl-btn" disabled={!ok} onClick={() => download(s)}><span className="pl-btn-in">⬇ Download as Markdown</span></button>
    </div>
  );
}

function FilledMetric({ m }: { m: MetricDraft }) {
  return <div className="d2-four4">{TEMPLATE.filter((t) => m[t.f]).map((t) => <div key={t.f} className={t.f}><small>{t.label}{t.optional && <em> · optional</em>}</small><p>{m[t.f]}</p></div>)}</div>;
}

function Task1({ s, up, onNext }: { s: State; up: (p: Partial<State>) => void; onNext: () => void }) {
  if (submitted(s)) return <Submitted s={s} onNext={onNext} />;
  const setM = (k: number, p: Partial<MetricDraft>) => up({ metrics: s.metrics.map((m, i) => (i === k ? { ...m, ...p } : m)), review: null });
  const text = s.metrics.map((m) => `${m.applies} ${m.fails} ${m.failEx} ${m.passEx}`).join(" ");
  return <>
    <div className="d2-gamebar" style={I(0)}><span>Assignment 1 · Your metrics</span><span /><b>{s.tries ? `Best ${s.best}` : "Out of"}<small>/100</small></b></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Write the other four metrics</h1>
    <p className="pl-lead" style={I(1)}>Five metrics cover all 14 tags, one per family. The first is filled in below as an example. Write the other four in your own words, in the same four boxes. Edge cases are optional. Think something is missing? Add your own metric at the end. When you submit, you get a review and a Markdown file to take to work.</p>
    <div className="d2-bmap" style={I(2)}>
      {BUCKETS.map((b, k) => <span key={b.f} className={k === 0 ? "ex" : ""}><FamilyIcon f={b.f} size={22} />{b.name}<em>{k === 0 ? "example" : "you"}</em></span>)}
    </div>

    <div className="pl-card d2-example" style={I(2)}>
      <div className="h"><Label style={{ marginBottom: 0 }}>EXAMPLE · METRIC 1 OF 5</Label><b>{EXAMPLE_METRIC.name}</b><small><b>Tags:</b> {EXAMPLE_METRIC.tags}</small></div>
      <FilledMetric m={EXAMPLE_METRIC} />
      <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>Four boxes, plus optional edge cases. The definition says what it measures and where it applies. The guideline says when it fails. The two examples show a close call either side. Edge cases settle the tricky ones before anyone argues about them. Exclusion Compliance, the metric you built earlier, is one check inside it.</p>
    </div>

    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>EACH OF YOURS SHOULD REACH EVERY ERROR IN ITS GROUP</Label>
      {COVER.map((c) => { const on = c.rx.every((r) => r.test(text)); return <div key={c.k} className="pl-note" style={{ color: on ? "var(--green)" : "var(--muted)" }}>{on ? "✓" : "○"} {c.label}</div>; })}
    </div>

    {s.metrics.map((m, k) => {
      const b = TO_WRITE[k];
      return (
        <fieldset key={k} className="pl-card soft lb-mform d2-mform" style={I(4)}>
          <legend>{b ? `Metric ${k + 2} of 5 · ${b.name}` : `Your own metric${m.name.trim() ? ` · ${m.name}` : ""}`}</legend>
          {!b && <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>Something the five don&apos;t measure that you think matters. Give it a name and fill in the same parts.</p>}
          {b && <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>{b.q} <b style={{ color: "var(--navy)" }}>Tags:</b> {b.tags.map(TAG).join(", ")}.</p>}
          {!b && <div className="d2-ownhead">
            <label><small>Name</small><input className="pl-input" placeholder="Name the good outcome, e.g. Price Accuracy" value={m.name} onChange={(e) => setM(k, { name: e.target.value })} /></label>
            <label><small>Error tags it counts</small><input className="pl-input" placeholder="Which mistakes lower it?" value={m.tags} onChange={(e) => setM(k, { tags: e.target.value })} /></label>
          </div>}
          {TEMPLATE.map((t) => <label key={t.f} className={`d2-box ${t.f}`}><small>{t.label}{t.optional && <em> · optional</em>}</small><textarea className="pl-text" rows={t.rows} placeholder={t.hint} value={m[t.f]} onChange={(e) => setM(k, { [t.f]: e.target.value })} /></label>)}
          {!b && <button className="pl-link" style={{ justifySelf: "start" }} onClick={() => up({ metrics: s.metrics.filter((_, i) => i !== k), review: null })}>Remove this metric</button>}
        </fieldset>
      );
    })}
    {s.metrics.length < 8 && <button className="d2-addm" style={I(4)} onClick={() => up({ metrics: [...s.metrics, { ...EMPTY_METRIC }], review: null })}><span>+</span>Add your own metric<small>optional</small></button>}

    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 6 }}>
      <label htmlFor="guide"><Label style={{ marginBottom: 0 }}>YOUR GUIDELINE FOR REVIEWERS</Label></label>
      <small style={{ color: "var(--muted)" }}>Short rules every reviewer follows. Settle pass or fail, rough prices, brands implied by the product, and unsure cases.</small>
      <textarea id="guide" className="pl-text" rows={5} value={s.guide} onChange={(e) => up({ guide: e.target.value, review: null })} placeholder={"1. Read the query first and say what you'd want back.\n2. …"} />
    </div>
  </>;
}

function Submitted({ s }: { s: State; onNext: () => void }) {
  const names = [EXAMPLE_METRIC.name, ...s.metrics.filter((m) => m.name.trim()).map((m) => m.name)];
  const when = s.sent ? new Date(s.sent).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "";
  return <>
    <div className="d2-ack" style={I(0)}>
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#E6F0E8" stroke="var(--green)" strokeWidth="2.5" /><path className="tick" d="M19 33 L28 42 L45 23" fill="none" stroke="var(--green)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div><small>Assignment 1{when ? ` · sent ${when}` : ""}</small><h1 className="pl-h1" style={{ fontSize: 26, margin: 0 }}>Submitted</h1><p>Mentors will review your metrics and share feedback soon, usually within 48 hours. You&apos;ll get a notification when they reply.</p></div>
    </div>
    <div className="pl-card soft d2-sentlist" style={I(1)}>
      <Label style={{ marginBottom: 0 }}>WHAT YOU SENT</Label>
      <div className="d2-chips chk">{names.map((n) => <span key={n}>{n}</span>)}</div>
      <small>{s.guide.trim() ? "Plus your guideline for reviewers." : "No reviewer guideline this time. You can add one and resubmit."}</small>
    </div>
    <div className="pl-card soft d2-sentlist" style={I(1)}>
      <Label style={{ marginBottom: 0 }}>WHAT MENTORS LOOK FOR</Label>
      <ul className="d2-ticks">{QUALITY_CHECKS.map((q) => <li key={q}>{q}</li>)}</ul>
    </div>
    <div className="d2-download" style={I(2)}>
      <div><b>Your metrics, as Markdown</b><small>All {names.length} metrics{s.guide.trim() ? ", your guideline" : ""} and a first judge prompt built from them.</small></div>
      <button className="pl-btn" onClick={() => download(s)}><span className="pl-btn-in">⬇ Download</span></button>
    </div>
  </>;
}

/** A first judge prompt built from the learner's own metrics: one check per metric, their exceptions, their examples. */
function buildJudge(ms: MetricDraft[]) {
  const list = ms.filter((m) => m.name.trim());
  if (!list.length) return "";
  return `You check one search output from Ask Ecomz, a US shopping assistant. You get the shopper's query and the model's output as JSON.

Check each rule below, in order. Stop at the first one that fails.

${list.map((m, k) => `${k + 1}. ${m.name}${m.tags ? ` (counts: ${m.tags})` : ""}
   What it checks: ${m.applies || "…"} If it doesn't apply to this search, skip it.
   How to decide: ${m.fails || "…"}${m.doesnt ? `\n   Edge cases: ${m.doesnt}` : ""}${m.failEx ? `\n   Example, fail: ${m.failEx}` : ""}${m.passEx ? `\n   Example, pass: ${m.passEx}` : ""}`).join("\n\n")}

Answer pass or fail. If it fails, name the first rule that failed and write one sentence of evidence.`;
}

function buildMarkdown(s: State) {
  const r = s.review, ms = s.metrics.filter((m) => m.name.trim());
  const metricMd = (m: MetricDraft, k: number) => `### ${k + 2}. ${m.name}

| Part | Detail |
|---|---|
| Error tags it counts | ${m.tags || "-"} |
${TEMPLATE.map((t) => `| ${t.label} | ${(m[t.f] || "-").replace(/\n/g, " ")} |`).join("\n")}
${r?.metrics[k] ? `\n**Review: ${r.metrics[k].checks.filter(Boolean).length} of 8 checks.** ${QUALITY_CHECKS.filter((_, i) => !r.metrics[k].checks[i]).length ? `Missing: ${QUALITY_CHECKS.filter((_, i) => !r.metrics[k].checks[i]).join("; ").toLowerCase()}. ` : ""}${r.metrics[k].note}\n` : ""}`;
  const ex = (m: (typeof EXAMPLES)[number]) => `#### ${m.name}

| Part | Detail |
|---|---|
| Error tag | ${m.tag} |
| Applies to | ${m.applies} |
| Fails when | ${m.fails} |
| Doesn't count | ${m.doesnt} |
| Checked by | ${m.by} |
| Target | ${m.target} |
| Severity | ${m.sev} |
| Result so far | ${m.result} |
`;
  return `# My eval guidelines: Ask Ecomz search

Written in Act 2 (Define) of case 13-0201. ${new Date().toISOString().slice(0, 10)}.

The chain: error → group of similar errors → tag → metric → guideline → rubric row → judge prompt.

## 1. My guideline and metrics

${r ? `**Review: ${r.total} out of 100** (metrics ${r.quality}/60, coverage ${r.coveragePts}/20, guideline ${r.guidelinePts}/20). ${r.by === "claude" ? "Reviewed by Claude." : r.fallback}${r.summary ? `\n\n${r.summary}` : ""}\n` : ""}
### Guideline for reviewers

${s.guide.trim()}
${r ? `\n*Review:* ${r.guideline.note}\n` : ""}
### 1. ${EXAMPLE_METRIC.name} (the example)

| Part | Detail |
|---|---|
| Error tags it counts | ${EXAMPLE_METRIC.tags} |
${TEMPLATE.map((t) => `| ${t.label} | ${EXAMPLE_METRIC[t.f].replace(/\n/g, " ")} |`).join("\n")}

${ms.map(metricMd).join("\n")}
## 2. A first judge prompt, built from the five metrics

\`\`\`text
${buildJudge([EXAMPLE_METRIC, ...ms])}
\`\`\`

## 3. Worked example: ${WORKED_METRIC.name}

${ex(WORKED_METRIC)}
**Guideline**

> ${WORKED_GUIDELINE}

**Rubric row**

| Column | What goes in | Where it came from |
|---|---|---|
${RUBRIC_ROW.map((x) => `| ${x.col} | ${x.what} | ${x.from} |`).join("\n")}

**Judge prompt**

\`\`\`text
${WORKED_JUDGE}
\`\`\`

## 4. Example reviewer guideline

${REVIEWER_GUIDE.map((g, k) => `${k + 1}. ${g}`).join("\n")}

## 5. The five metrics and the checks inside them

${BUCKETS.map((b) => `### ${b.name}\n\n${b.q} Tags: ${b.tags.map(TAG).join(", ")}.\n\n${b.checks.map((n) => EXAMPLES.find((e) => e.name === n)).filter(Boolean).map((m) => ex(m!)).join("\n")}`).join("\n")}
## The 14 error tags

| Tag | What it means | Not this | Metric |
|---|---|---|---|
${PATTERNS.map((p) => `| ${p.tag} | ${p.means} | ${p.not_this} | ${p.metric} |`).join("\n")}
`;
}

function download(s: State) {
  const blob = new Blob([buildMarkdown(s)], { type: "text/markdown;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "my-evals-guidelines.md";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ───────────────────────── 10 · Assignment 2 ───────────────────────── */

function Draft({ s, up, run, busy }: { s: State; up: (p: Partial<State>) => void; run: (body: object, key: string) => void; busy: boolean }) {
  const res = s.runs.check ?? s.runs.upload ?? s.runs.practice;
  const order = ["practice", "check", "upload"].filter((k) => s.runs[k]);
  async function onFile(f: File | undefined) {
    if (!f) return;
    const text = await f.text();
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
    const head = lines[0].toLowerCase().split(",").map((x) => x.trim().replace(/"/g, ""));
    const qi = head.indexOf("query_id"), vi = head.findIndex((h) => h === "verdict" || h === "your_verdict" || h === "judge_verdict");
    const rows = lines.slice(1).map((l) => l.split(",")).map((c) => [String(c[qi < 0 ? 0 : qi] ?? "").replace(/"/g, ""), String(c[vi < 0 ? c.length - 1 : vi] ?? "").replace(/"/g, "")]);
    run({ upload: rows }, "upload");
  }
  return <>
    <div className="d2-gamebar" style={I(0)}><span>Assignment 2 · First judge</span><span /><b>{res ? res.score : "–"}<small>/100</small></b></div>
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>Build a first judge</h1>
    {hasWritten(s) && <DownloadCard s={s} i={1} title="Your metrics from Assignment 1" note={submitted(s) ? "Sent to mentors for review. Download them any time." : "Not submitted yet. You can go back and send them to a mentor any time."} />}
    <p className="pl-lead" style={I(1)}>Turn your metrics into a judge prompt while they&apos;re fresh, and see how it does on real rows. Act 3 teaches you why it goes wrong, and you improve this same prompt there.</p>
    <div className="pl-card soft pl-note" style={{ ...I(2), display: "grid", gap: 6 }}>
      <Label style={{ marginBottom: 0 }}>LEARN HOW FIRST</Label>
      <span>In Learn: <Link href="/learn/m/5" target="_blank">Module 5, Implementing automated evaluators ↗</Link>. Start with <Link href="/learn/m/5#s3" target="_blank">5.4 Write a judge prompt</Link>, <Link href="/learn/m/5#s4" target="_blank">5.5 Split the data</Link> and <Link href="/learn/m/5#s5" target="_blank">5.6 Refine the judge</Link>.</span>
      <span>In this case, Act 3: build a judge, fix a broken judge, and measure how good it is.</span>
    </div>
    <div className="pl-card soft" style={{ ...I(3), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>1 · GET THE DATA</Label>
      <div className="d2-sets">{JUDGE_SETS.map((x) => <div key={x.set} className={x.set === "Final" ? "lock" : ""}><b>{x.set}</b><span>{x.rows} rows · {x.fail} fail</span><small>Verdicts shown: {x.shown}. {x.use}.</small></div>)}</div>
      <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>The 500 are 488 readable outputs from the test set, plus 12 probes for policy, privacy and unfair assumptions.</p>
      <div className="d2-dl"><a href="/api/play/larkbay/files/judge500">⬇ judge-500.csv</a></div>
    </div>
    <div className="pl-card d2-jex" style={I(4)}>
      <Label style={{ marginBottom: 0 }}>EXAMPLE · A DETAILED JUDGE FOR METRIC 1, CONSTRAINT FIDELITY</Label>
      <p className="pl-note" style={{ margin: 0 }}>A good judge checks one metric and leaves nothing to taste. Six parts make it work:</p>
      <div className="d2-jparts">{JUDGE_PARTS.map(([a, b], k) => <div key={a}><span>{k + 1}</span><b>{a}</b><small>{b}</small></div>)}</div>
      <details><summary>Read the full prompt</summary><pre className="d2-prompt">{JUDGE_EXAMPLE_M1}</pre></details>
      <button className="pl-opt" style={{ justifySelf: "start" }} onClick={() => up({ prompt: JUDGE_EXAMPLE_M1 })}>Start from this example</button>
      <small style={{ color: "var(--muted)" }}>It checks one metric. To catch every kind of error, write one like it for each of your metrics, or join them as steps in one prompt.</small>
    </div>
    <div className="pl-card soft" style={{ ...I(4), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>2 · WRITE THE JUDGE</Label>
      <button className="pl-opt" style={{ justifySelf: "start" }} onClick={() => up({ prompt: buildJudge([EXAMPLE_METRIC, ...s.metrics]) })}>Build the prompt from the five metrics</button>
      <textarea className="pl-text d2-promptbox" rows={12} value={s.prompt} onChange={(e) => up({ prompt: e.target.value })} placeholder="You check one search output from Ask Ecomz…" />
      <small style={{ color: "var(--muted)" }}>Edit it freely. A judge can&apos;t catch what your metrics leave out: if none of them covers policy or privacy, add a line.</small>
    </div>
    <div className="pl-card soft" style={{ ...I(5), display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>3 · RUN IT AND GET A SCORE</Label>
      <div className="d2-runs">
        <button className="pl-opt" disabled={busy || s.prompt.trim().length < 40} onClick={() => run({ prompt: s.prompt, set: "practice" }, "practice")}>{busy ? "Running…" : "Run on practice"}</button>
        <button className="pl-opt" disabled={busy || s.prompt.trim().length < 40} onClick={() => run({ prompt: s.prompt, set: "check" }, "check")}>{busy ? "Running…" : "Run on check"}</button>
        <label className="pl-opt d2-upload">Upload query_id,verdict<input type="file" accept=".csv,text/csv" onChange={(e) => onFile(e.target.files?.[0])} /></label>
      </div>
      <small style={{ color: "var(--muted)" }}>Score = the average of mistakes caught and good answers passed. Passing everything scores 50. A usable judge reaches 85% on both. Final rows in a file are skipped, so nobody spends the final set early.</small>
    </div>
    {order.map((k) => <JudgeCard key={k} r={s.runs[k]} label={k === "upload" ? "YOUR FILE" : `${k.toUpperCase()} SET`} />)}
  </>;
}

function JudgeCard({ r, label }: { r: JudgeRes; label: string }) {
  return (
    <div className="pl-card d2-judge" style={{ animation: "plRise .4s both" }}>
      <div className="top"><Label style={{ marginBottom: 0 }}>{label}</Label><b>{r.score}<small>/100</small></b></div>
      <div className="two">
        <div><small>Mistakes caught</small><b className={r.catch >= 0.85 ? "ok" : ""}>{pctTxt(r.catch)}</b><span>{r.tp} of {r.tp + r.fn}</span></div>
        <div><small>Good answers passed</small><b className={r.pass >= 0.85 ? "ok" : ""}>{pctTxt(r.pass)}</b><span>{r.tn} of {r.tn + r.fp}</span></div>
      </div>
      <div className="kinds">{r.byKind.map((k) => <div key={k.name}><span>{k.name}</span><i><em style={{ width: `${(k.caught / k.n) * 100}%` }} /></i><b>{k.caught}/{k.n}</b></div>)}</div>
      {r.misses.length > 0 && <details><summary>Where it disagreed with the experts (practice)</summary>{r.misses.map((m) => <p key={m.id}><b>“{m.query}”</b>: experts {m.expert}, judge {m.judge}. {m.reason}</p>)}</details>}
      <small className="note">{r.note}{r.skippedFinal ? ` ${r.skippedFinal} final rows were skipped.` : ""}</small>
    </div>
  );
}

/* ───────────────────────── 11 · Result ───────────────────────── */

function End({ s, pts, tagFirst }: { s: State; pts: number; tagFirst: number }) {
  const sim = SIMILAR.filter((q) => s.sim[q.id]?.res?.right).length, bw = BACKWARD.filter((q) => s.bw[q.id]?.res?.right).length;
  const judge = s.runs.check ?? s.runs.upload ?? s.runs.practice;
  const badges = [
    { k: "Sharp eye", how: "Match 9 of 10 errors by cause", on: sim >= 9, icon: "🔍" },
    { k: "Clear tagger", how: "Tag all 10 errors on the first try", on: tagFirst === 10, icon: "🏷️" },
    { k: "Backward thinker", how: "Trace 9 of 10 metrics to their errors", on: bw >= 9, icon: "↩️" },
    { k: "Guideline author", how: "Submit your own guidelines and metrics", on: submitted(s), icon: "✍️" },
  ];
  return <>
    <Head k="Act 2 complete" t={submitted(s) ? "You can define quality" : "Nearly there"} l={submitted(s) ? "Error tags, metrics, a guideline two people would apply the same way, and a first judge built from them." : "Submit Assignment 1 to finish the act. Everything else is saved."} />
    <div className="pl-card" style={{ ...I(2), display: "grid", gap: 10 }}>
      <div className="d2-score"><div><small>Points</small><b>{pts}<span>/300</span></b></div><div><small>Assignment 1</small><b>{submitted(s) ? "Sent" : "–"}{submitted(s) && <span> to mentors</span>}</b></div><div><small>First judge</small><b>{judge ? judge.score : "–"}<span>/100</span></b></div></div>
      <div className="d2-games"><span>Alike <b>{sim}/10</b></span><span>Tags <b>{tagFirst}/10</b></span><span>Backward <b>{bw}/10</b></span></div>
    </div>
    <div className="d2-badges" style={I(3)}>{badges.map((b) => <div key={b.k} className={b.on ? "on" : ""}><span aria-hidden="true">{b.icon}</span><b>{b.k}</b><small>{b.how}</small></div>)}</div>
    {hasWritten(s) && <DownloadCard s={s} i={4} title="Your metrics and guideline" note="Download them again any time." />}
    <BreakNudge title="Act 2 done. Take a break." text="Defining quality is the hardest thinking in the case. Step away before Act 3." i={5} />
    <div className="pl-card pl-note" style={{ ...I(5), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU CAN DO NOW</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>Group errors by cause, and give each group a tag anyone can use.</li>
        <li>Go from a metric that dropped to the outputs behind it, and spot a missing metric.</li>
        <li>Write a metric in six parts and a four-line guideline, and turn them into a rubric row and a judge.</li>
      </ul>
    </div>
    <div className="pl-card pl-note" style={I(6)}><b>This week at work:</b> take one mistake your own product makes. Tag it, write the six parts of its metric, and give the guideline to a teammate with ten outputs. See where the two of you disagree.</div>
    <ThinkCard items={["If you and that teammate disagree on 2 of the 10, whose verdict should the judge copy? Act 3 starts there."]} i={7} />
  </>;
}
