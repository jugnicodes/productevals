"use client";
/**
 * Step 2 of case 13-0201 (Ask Ecomz): "Define". One chain runs through every screen:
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
  SORT_CAPS, SORT_EX, SORT_GROUPS, SORT_STEPS, WORKED_ROWS, WORKED_STEPS, WRITE_ONE, type MetricDraft,
} from "@/content/play/larkbay/act2";
import { DATA } from "@/content/play/larkbay/shared";
import { Confetti, FloatPts, FxButton } from "./fx";
import { Arrow, Cta, Head, I, Label, Replayable, toBottom, toTop } from "./kit";
import { loadProgress, saveProgress } from "./progress";
import { Learned } from "./larkbay-kit";
import { IqOptions } from "./deck";
import { SortArt, TagMovesArt } from "./judge-art";
import { ChainScene, VerdictScene, CommonScene, COMMON_MIX, CoverScene, DropScene, FamiliesScene, FamilyIcon, GuideToJudgeScene, RareScene } from "./larkbay-define-scenes";
import { reach, Shell, type StepDef } from "./larkbay-shell";
import "./play.css";

type ChkRes = { right: boolean; answer: number; why: string };
type SimRes = { right: boolean; answer: number; tags: string[]; points: number; why: string };
type BwRes = { right: boolean; answers: number[]; tags: string[]; points: number; why: string };
type MatchSt = { tries: number; tag: string | null; why: string; wrong: string | null; ws?: string[] };
/** The ten tagging questions, one error each, with the five tags of its old table as the options. */
const TAG_QS = MATCH.flatMap((t) => t.errors.map((e) => ({ ...e, tags: t.tags })));
const TQ = TAG_QS.length;
/** Right on the one tap (older saves with retries count only if the first try was right). */
const firstRight = (m?: MatchSt) => !!m?.tag && m.tries === 1 && !m.wrong;

/** The error being asked about: what the shopper searched, and what the model did. */
function ErrCard({ query, did, style }: { query: string; did: string; style?: React.CSSProperties }) {
  return <div className="d2-err" style={style}>
    <div className="r"><span className="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="M16 16l4 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></span><div><small>The shopper searched</small><b>“{query}”</b></div></div>
    <div className="r bad"><span className="ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><rect x="4" y="7" width="16" height="12" rx="3.5" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="9.5" cy="13" r="1.4" fill="currentColor" /><circle cx="14.5" cy="13" r="1.4" fill="currentColor" /><path d="M12 7V4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg></span><div><small>The model</small><p>{did}</p></div></div>
  </div>;
}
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
  step: number; max?: number; v?: number;
  move: number; walk?: Record<number, number[]>; fam: string; famSeen: string[];
  chk: Record<string, { pick: number | null; res: ChkRes | null }>;
  sPh: number; sim: Record<string, { pick: number | null; res: SimRes | null }>;
  tPh: number; sel: string | null; mt: Record<string, MatchSt>; ownTag: string; ownShown: boolean;
  bPh: number; bw: Record<string, { picks: number[]; res: BwRes | null }>;
  denom: number | null; ws: number; own: string;
  guide: string; metrics: MetricDraft[]; review: Review | null; best: number; tries: number; sent?: string | null;
  prompt: string; runs: Record<string, JudgeRes>;
  dg?: number; gq?: number; hq?: number;
};

const STEPS: StepDef[] = [
  { id: "define", label: "What Define is for", part: "Start" },
  { id: "errors", label: "Meet the errors", part: "Learn the errors" },
  { id: "rare", label: "Common and rare errors", part: "Learn the errors" },
  { id: "similar", label: "Which errors are alike?", part: "Learn the errors", mode: "quiz" },
  { id: "tags", label: "Tag the errors", part: "Learn the errors", mode: "quiz" },
  { id: "backward", label: "From metric to errors", part: "Learn the errors", mode: "quiz" },
  { id: "metric", label: "Tag, metric, guideline", part: "Metrics and guidelines" },
  { id: "guide", label: "Write a guideline", part: "Metrics and guidelines" },
  { id: "guideq", label: "Guideline checks", part: "Metrics and guidelines", mode: "quiz" },
  { id: "worked", label: "One metric, start to finish", part: "Metrics and guidelines" },
  { id: "half", label: "Your turn: finish one", part: "Metrics and guidelines", mode: "quiz" },
  { id: "recap1", label: "What you know so far", part: "Metrics and guidelines" },
  { id: "task1", label: "Assignment 1 · Your metrics", part: "Assignments", mode: "task" },
  { id: "draft", label: "Assignment 2 · First judge", part: "Assignments", mode: "task" },
  { id: "dend", label: "Your result", part: "Wrap up", mode: "score" },
];
const SCREENS = STEPS.map((x) => x.id);
const SQ = SIMILAR.length, BQ = BACKWARD.length;
/** v2 split two screens: old 0–1 stay, 2–5 move up one, 6+ move up two. */
const moveV1 = (n: number) => (n <= 1 ? n : n <= 5 ? n + 1 : n + 2);
/** v3 added "guideq" after "guide" (7) and "half" after "worked" (8). */
const moveV2 = (n: number) => (n <= 7 ? n : n === 8 ? 9 : n + 2);
const GUIDE_Q = ["m2", "mg1", "m1", "mg2"];
const blank = (): State => ({
  v: 4, dg: 1, gq: 0, hq: 0, step: 0, move: 0, fam: "U", famSeen: ["U"], chk: {}, sPh: 0, sim: {}, tPh: 0, sel: null, mt: {}, ownTag: "", ownShown: false,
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

export default function LarkbayAct2({ name, local = false }: { name: string; local?: boolean }) {
  const [s, setS] = useState<State>(blank);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<State | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [fx, setFx] = useState({ k: 0, pts: 0, ok: false });
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProgress("larkbay", 2, local).then((st) => {
      const d = st ? { state: st as any } : null;
      // older saves (the 12-step act) don't have the new fields: start fresh for those
      if (d?.state && d.state.step > 0 && "sPh" in d.state) {
        // metrics are now the four groups after the example; fill names and tags into older blank drafts
        const ms: MetricDraft[] = TO_WRITE.map((b, k) => { const m = d.state.metrics?.[k]; return m?.name?.trim() ? { ...EMPTY_METRIC, ...m } : { ...(m ?? EMPTY_METRIC), ...draftFor(b, TAG), ...(m ? { applies: m.applies, fails: m.fails, doesnt: m.doesnt, failEx: m.failEx, passEx: m.passEx, by: m.by, target: m.target, sev: m.sev } : {}) }; });
        const extra: MetricDraft[] = (d.state.metrics ?? []).slice(TO_WRITE.length).map((m: MetricDraft) => ({ ...EMPTY_METRIC, ...m }));
        const mv = (n: number) => (d.state.v >= 3 ? n : moveV2(d.state.v === 2 ? n : moveV1(n)));
        // v4: the two tag tables became ten questions (table 1 → q1, table 2 → q6, results → after q10)
        const tPh = (d.state.v ?? 0) >= 4 ? d.state.tPh : ({ 1: 1, 2: 6, 3: TQ + 1 } as Record<number, number>)[d.state.tPh] ?? 0;
        setSaved({ ...blank(), ...d.state, tPh, v: 4, metrics: [...ms, ...extra], step: mv(d.state.step), max: d.state.max == null ? undefined : mv(d.state.max) });
      }
    }).catch(() => {}).finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (!loaded || saved) return;
    const t = setTimeout(() => { saveProgress("larkbay", 2, s, local); }, 700);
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
    try { const res = await post<ChkRes>("/api/play/larkbay/act2", { kind: "check", id, pick: c.pick }); setS((x) => ({ ...x, chk: { ...x.chk, [id]: { pick: c.pick, res } } })); toBottom(); }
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
    try { const res = await post<SimRes>("/api/play/larkbay/act2", { kind: "similar", id: sq.id, pick: sa.pick }); up({ sim: { ...s.sim, [sq.id]: { pick: sa.pick, res } } }); boom(res.points, res.right); toBottom(); }
    catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── game 2: tag the errors (match the table)
  const tq = s.tPh >= 1 && s.tPh <= TQ ? TAG_QS[s.tPh - 1] : null;
  async function matchTag(code: string) {
    const id = tq?.id; if (!id || s.mt[id]?.tag) return;
    setBusy(true); setErr("");
    try {
      const res = await post<{ right: boolean; answer: string; why: string }>("/api/play/larkbay/act2", { kind: "match", id, tag: code });
      const prev = s.mt[id] ?? { tries: 0, tag: null, why: "", wrong: null };
      const st: MatchSt = { tries: prev.tries + 1, tag: res.answer, why: res.why, wrong: res.right ? null : code, ws: res.right ? [] : [code] };
      up({ mt: { ...s.mt, [id]: st } });
      boom(res.right && prev.tries === 0 ? 10 : 0, res.right);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  // ── game 3: from metric to errors
  const bq = s.bPh >= 1 && s.bPh <= BQ ? BACKWARD[s.bPh - 1] : null;
  const ba = bq ? s.bw[bq.id] ?? { picks: [], res: null } : null;
  async function checkBw() {
    if (!bq || !ba?.picks.length) return;
    setBusy(true); setErr("");
    try { const res = await post<BwRes>("/api/play/larkbay/act2", { kind: "backward", id: bq.id, picks: ba.picks }); up({ bw: { ...s.bw, [bq.id]: { picks: ba.picks, res } } }); boom(res.points, res.right); toBottom(); }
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
  const tagFirst = MATCH.flatMap((t) => t.errors).filter((e) => firstRight(s.mt[e.id])).length;
  const bwPts = BACKWARD.reduce((t, q) => t + (s.bw[q.id]?.res?.points ?? 0), 0);
  const pts = simPts + tagFirst * 10 + bwPts;

  const back = () => {
    if (screen === "similar" && s.sPh > 0) return up({ sPh: s.sPh - 1 });
    if (screen === "tags" && s.tPh > 0) return up({ tPh: s.tPh - 1, sel: null });
    if (screen === "backward" && s.bPh > 0) return up({ bPh: s.bPh - 1 });
    if (screen === "worked" && s.ws > 1) return up({ ws: s.ws - 1 });
    if (screen === "guideq" && (s.gq ?? 0) > 0) return up({ gq: (s.gq ?? 0) - 1 });
    if (screen === "half" && (s.hq ?? 0) > 0) return up({ hq: (s.hq ?? 0) - 1 });
    go(s.step - 1);
  };

  const cta = <>
    <div className="pl-fx"><Confetti fire={fx.ok ? fx.k : 0} /><FloatPts k={fx.k} value={fx.pts} />{screen === "dend" && <Confetti fire={1} n={44} />}</div>
    {screen === "define" && ((s.dg ?? 1) < SORT_STEPS.length
      ? <Cta onClick={() => up({ dg: (s.dg ?? 1) + 1 })}>Show step {(s.dg ?? 1) + 1} of {SORT_STEPS.length}</Cta>
      : <Cta onClick={next}>Meet the five families</Cta>)}
    {screen === "define" && saved && <button className="pl-link" onClick={() => { const v = saved; setSaved(null); setS(v); }}>Continue where you left off (screen {saved.step + 1} of {SCREENS.length})</button>}
    {screen === "errors" && <Cta onClick={next}>Common and rare errors</Cta>}
    {screen === "rare" && <Cta onClick={next}>Start sorting</Cta>}
    {screen === "similar" && (s.sPh === 0 ? <Cta onClick={() => { up({ sPh: 1 }); scrollTop(); }}>Start round 1</Cta>
      : sq ? (!sa?.res ? <Cta onClick={checkSim} disabled={sa?.pick == null || busy} className={sa?.pick != null ? "go" : ""}>{busy ? "Checking…" : sa?.pick == null ? "Pick the one with the same cause" : "Check my answer"}</Cta>
        : <Cta onClick={() => { up({ sPh: s.sPh + 1 }); scrollTop(); }}>{s.sPh < SQ ? `Next round (${s.sPh + 1} of ${SQ})` : "See how you did"}</Cta>)
      : <Cta onClick={next}>Next: tag the errors</Cta>)}
    {screen === "tags" && (s.tPh === 0 ? <Cta onClick={() => { up({ tPh: 1 }); scrollTop(); }}>Start question 1</Cta>
      : tq ? (s.mt[tq.id]?.tag ? <Cta onClick={() => { up({ tPh: s.tPh + 1 }); scrollTop(); }}>{s.tPh < TQ ? `Next question (${s.tPh + 1} of ${TQ})` : "See how you did"}</Cta>
        : <Cta onClick={() => {}} disabled>Pick the tag that names the cause</Cta>)
      : <Cta onClick={next}>Next: from metric to errors</Cta>)}
    {screen === "backward" && (s.bPh === 0 ? <Cta onClick={() => { up({ bPh: 1 }); scrollTop(); }}>Start question 1</Cta>
      : bq ? (!ba?.res ? <Cta onClick={checkBw} disabled={!ba?.picks.length || busy} className={ba?.picks.length ? "go" : ""}>{busy ? "Checking…" : !ba?.picks.length ? (bq.pick > 1 ? `Pick ${bq.pick} outputs` : "Pick one output") : "Check my answer"}</Cta>
        : <Cta onClick={() => { up({ bPh: s.bPh + 1 }); scrollTop(); }}>{s.bPh < BQ ? `Next question (${s.bPh + 1} of ${BQ})` : "See how you did"}</Cta>)
      : <Cta onClick={next}>Next: write a metric</Cta>)}
    {screen === "metric" && <Cta onClick={next}>Write the guideline</Cta>}
    {screen === "guide" && <Cta onClick={next}>Four quick checks</Cta>}
    {screen === "guideq" && (() => { const i = s.gq ?? 0, r = s.chk[GUIDE_Q[i]]?.res;
      if (!r) return <Cta onClick={() => {}} disabled>Answer first</Cta>;
      return i < GUIDE_Q.length - 1 ? <Cta onClick={() => { up({ gq: i + 1 }); scrollTop(); }}>Next question</Cta> : <Cta onClick={next}>See one built start to finish</Cta>; })()}
    {screen === "half" && (() => { const i = s.hq ?? 0, r = s.chk[HALF_DONE[i]]?.res;
      if (!r) return <Cta onClick={() => {}} disabled>Answer first</Cta>;
      return i < HALF_DONE.length - 1 ? <Cta onClick={() => { up({ hq: i + 1 }); scrollTop(); }}>Next part</Cta> : <Cta onClick={next}>What you know so far</Cta>; })()}
    {screen === "worked" && (s.ws < WORKED_STEPS.length ? <Cta onClick={() => up({ ws: s.ws + 1 })}>Next: {WORKED_STEPS[s.ws].toLowerCase()}</Cta> : <Cta onClick={next}>Your turn: finish one</Cta>)}
    {screen === "recap1" && <Cta onClick={next}>Write your own</Cta>}
    {screen === "task1" && (!submitted(s)
      ? <Cta onClick={submit} disabled={busy} className="go">{busy ? "Submitting…" : "Submit for mentor review"}</Cta>
      : <Cta onClick={next}>Go to Assignment 2</Cta>)}
    {screen === "task1" && submitted(s) && <button className="pl-link" onClick={() => up({ review: null, sent: null })}>Edit and resubmit</button>}
    {screen === "task1" && !submitted(s) && <button className="pl-link" onClick={next}>Skip for now, go to Assignment 2</button>}
    {screen === "draft" && <Cta onClick={next}>See your result</Cta>}
    {screen === "dend" && <>
      <Link href="/play/ask-larkbay/act-3" className="pl-btn"><span className="pl-btn-in">Next: Step 3, Automate <Arrow /></span></Link>
      <FxButton className="ghost" onClick={() => setS(blank())}>Replay step 2</FxButton>
    </>}
    {s.step > 0 && screen !== "dend" && <button className="pl-link pl-back" onClick={back}>Back</button>}
  </>;

  const chkProps = { s, pick: pickChk, check, busy };
  return (
    <Shell act={2} steps={STEPS} step={s.step} max={s.max ?? s.step} jump={go} minutes={122} topRef={top} view={`${s.sPh}.${s.tPh}.${s.bPh}.${submitted(s) ? 1 : 0}`}
      cta={cta}>
      <div key={screen + s.sPh + "-" + s.tPh + "-" + s.bPh} className="pl-body pl-rise" style={{ flex: 1 }}>
        {screen === "define" && <Define n={s.dg ?? 1} />}
        {screen === "errors" && <Errors s={s} up={up} />}
        {screen === "rare" && <Rare />}
        {screen === "similar" && <Similar s={s} up={up} />}
        {screen === "tags" && <Tags s={s} up={up} matchTag={matchTag} busy={busy} />}
        {screen === "backward" && <Backward s={s} up={up} />}
        {screen === "metric" && <Metric s={s} up={up} />}
        {screen === "guide" && <Guide />}
        {screen === "guideq" && <CheckSet ids={GUIDE_Q} i={s.gq ?? 0} c={chkProps} title="Guideline checks" lead="Four questions on writing rules two people score the same." />}
        {screen === "half" && <CheckSet ids={HALF_DONE} i={s.hq ?? 0} c={chkProps} title="Your turn: finish one" lead="Policy Compliance, for the tag Policy breach. Pick each missing part." part />}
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
function InlineCheck({ id, c, label = "Quick check" }: { id: string; c: ChkProps; label?: string; i?: number }) {
  const q = CHECK(id), st = c.s.chk[id] ?? { pick: null, res: null }, r = st.res;
  return (
    <div className={`iq ${r ? (r.right ? "is-ok" : "is-no") : ""}`}>
      <div className="iq-h"><span className="iq-ic" aria-hidden="true">?</span><span>{label}</span></div>
      <p className="iq-q">{md(q.prompt)}</p>
      <IqOptions options={q.options} pick={st.pick} answer={r?.answer} right={r?.right} onPick={(k) => c.pick(id, k)} />
      {!r ? <button className="iq-go" disabled={st.pick == null || c.busy} onClick={() => c.check(id)}>{c.busy ? "Checking…" : st.pick == null ? "Pick an answer" : "Check answer"}</button>
        : <div className="iq-why"><b>{r.right ? "✓ Right" : "✕ Not quite"}</b><p>{r.why}</p></div>}
    </div>
  );
}

/** Several questions, one screen each: a progress line, then one quick check at a time. */
function CheckSet({ ids, i, c, title, lead, part }: { ids: string[]; i: number; c: ChkProps; title: string; lead: string; part?: boolean }) {
  const id = ids[Math.min(i, ids.length - 1)];
  return <>
    <GameBar i={i + 1} n={ids.length} label={title} />
    <Head t={title} l={i === 0 ? lead : undefined} />
    <div key={id} style={{ animation: "plRise .35s both" }}><InlineCheck id={id} c={c} label={part ? `Part ${i + 1} of ${ids.length}` : `Question ${i + 1} of ${ids.length}`} /></div>
  </>;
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

/** The shell's bar already shows progress, so quiz screens carry no second bar. */
function GameBar(_: { i: number; n: number; label: string }) {
  return null;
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

/** Same cause → one group → one tag → a family, walked through one real example. */
function SortFlow() {
  const g = SORT_GROUPS[0], ex = SORT_EX.filter((r) => r.g === 0);
  const steps: [string, React.ReactNode][] = [
    ["Same cause", <>The model {g.note}</>],
    ["One group", <>{ex.map((r) => <span key={r.q} className="q">“{r.q}”</span>)}</>],
    ["One tag", <span className="tg" style={{ background: g.c }}>{g.tag}</span>],
    ["A family", <b>{FAMILIES[g.fam as "D"]}</b>],
  ];
  return <ol className="sf" style={I(3)} aria-label="From cause to family">
    {steps.map(([h, body], k) => <li key={h} style={{ animationDelay: `${.2 + k * .25}s` }}><small><i>{k + 1}</i>{h}</small><div>{body}</div></li>)}
  </ol>;
}

function Define({ n }: { n: number }) {
  const [replay, setReplay] = useState(0);
  const [view, setView] = useState(n);
  useEffect(() => { setView(n); }, [n]);
  const G = SORT_GROUPS, k = view;
  const card = (r: (typeof SORT_EX)[number], i: number) => {
    const grp = G[r.g];
    return <div key={r.q} className={`sb-card ${k >= 2 ? "tint" : ""}`} style={{ "--c": grp.c, animationDelay: `${i * 60}ms` } as React.CSSProperties}>
      <b>“{r.q}”</b>
      {k === 1 ? <span className="did">{r.did}</span> : <span className="say">The model {grp.note}</span>}
    </div>;
  };
  return <>
    <Head t="Step 2: decide what “wrong” means" l="Sort a pile of bad answers into a few groups you can name and count." />
    <div className="ja-wrap sa-wrap" style={I(2)}>
      <SortArt key={replay} groups={SORT_GROUPS} />
      <button className="sa-replay" onClick={() => setReplay((x) => x + 1)} aria-label="Replay the animation">↻ Replay</button>
    </div>
    <SortFlow />
    <h2 className="lb-h2" style={I(3)}>Solved example: sort six bad answers</h2>
    <div className="sb" style={I(4)}>
      <nav className="sb-steps" aria-label="Steps">
        {SORT_STEPS.map((t, j) => <button key={t} disabled={j + 1 > n} aria-current={j + 1 === k} className={`${j + 1 === k ? "on" : ""} ${j + 1 < n ? "ok" : ""}`} onClick={() => setView(j + 1)}><i>{j + 1 < n && j + 1 !== k ? "✓" : j + 1}</i><span>{t}</span></button>)}
      </nav>
      <p key={"c" + k} className="sb-cap">{SORT_CAPS[k - 1]}</p>
      <div key={"b" + k} className="sb-board">
        {k <= 2 && <div className="sb-grid">{SORT_EX.map(card)}</div>}
        {k === 3 && <div className="sb-cols">{G.map((grp, gi) => <div key={grp.tag} className="sb-col" style={{ "--c": grp.c, animationDelay: `${gi * 120}ms` } as React.CSSProperties}>
          <span className="hd">The model {grp.note}</span>
          {SORT_EX.filter((r) => r.g === gi).map((r) => <span key={r.q} className="q">“{r.q}”</span>)}
        </div>)}</div>}
        {k === 4 && <div className="sb-fams">{(["D", "U"] as const).map((f, fi) => <div key={f} className="sb-fam" style={{ animationDelay: `${fi * 150}ms` }}>
          <small>Family</small><b>{FAMILIES[f]}</b>
          <div className="tags">{G.map((grp, gi) => grp.fam === f && <span key={grp.tag} style={{ "--c": grp.c } as React.CSSProperties}><em>Tag</em>{grp.tag}<small>{SORT_EX.filter((r) => r.g === gi).length} answers</small></span>)}</div>
        </div>)}</div>}
      </div>
    </div>
  </>;
}

/** What each block holds once built: a few words, not a paragraph. */
const SHORT = ["Memory foam was ruled out, and asked for", "Same cause: mattress · gum · dog food", "“No” turned into “yes”", "Right ÷ searches that rule something out", "Fail if a ruled-out item is missing or asked for"];

/** One small line icon per block: error, group, tag, metric, guideline, judge. */
function BlockIcon({ k }: { k: number }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g = [
    <g key="e" {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15 L20 20 M8.5 8.5 L12.5 12.5 M12.5 8.5 L8.5 12.5" /></g>,
    <g key="g" {...p}><circle cx="7" cy="9" r="3" /><circle cx="15" cy="7.5" r="3" /><circle cx="12" cy="15.5" r="3" /><path d="M3.5 20.5 H20.5" strokeDasharray="2 2.5" /></g>,
    <g key="t" {...p}><path d="M3.5 12.5 L12.5 3.5 H20.5 V11.5 L11.5 20.5 Z" /><circle cx="16.3" cy="7.7" r="1.4" /></g>,
    <g key="m" {...p}><path d="M4 20 H20 M7 20 V13 M12 20 V7 M17 20 V10" /></g>,
    <g key="r" {...p}><path d="M6 3.5 H15 L19 7.5 V20.5 H6 Z M15 3.5 V7.5 H19 M9 11.5 H16 M9 15 H16 M9 18 H13" /></g>,
    <g key="j" {...p}><path d="M12 4 V20 M7 20 H17 M5 7 H19 M5 7 L2.5 13 H7.5 Z M19 7 L16.5 13 H21.5 Z" /></g>,
  ][k];
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style={{ display: "block" }}>{g}</svg>;
}

/** The five blocks the walk builds, then the judge that applies them. Lights up as each one is built. */
function ChainBlocks({ done, i }: { done: number; i: number }) {
  const names = [...CHAIN.slice(0, 5), "Judge"];
  return (
    <ol className="d2-blocks" style={I(i)} aria-label={`${done} of 5 blocks built`}>
      {names.map((n, k) => <li key={n} className={k === 5 ? (done === 5 ? "judge on" : "judge") : k < done ? "done" : k === done ? "now" : ""}>
        <span><BlockIcon k={k} />{k < done && <em aria-hidden="true">✓</em>}</span><b>{n}</b>
      </li>)}
    </ol>
  );
}

/* ───────────────────────── 2 · Meet the errors ───────────────────────── */


function Errors({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const list = PATTERNS.filter((p) => p.family === s.fam);
  return <>
    <Head t="Five families of mistakes" l="Every tag sits in one family. Tap a family to see its tags." />
    <div className="pl-scene" style={I(2)}><FamiliesScene names={FAMILIES} /></div>
    <div className="d2-fams" role="group" aria-label="Pick a family" style={I(3)}>
      {FAMILY_ORDER.map((f) => <button key={f} aria-pressed={s.fam === f} className={s.famSeen.includes(f) ? "seen" : ""} onClick={() => up({ fam: f, famSeen: s.famSeen.includes(f) ? s.famSeen : [...s.famSeen, f] })}>
        <FamilyIcon f={f} size={28} /><span>{FAMILIES[f]}</span>{f === "S" && <em>new</em>}
      </button>)}
    </div>
    <div key={s.fam} className="d2-tags2">
      {list.map((p, k) => (
        <div key={p.code} className={`d2-tg ${p.family === "S" ? "safe" : ""}`} style={{ animationDelay: `${k * .06}s` }}>
          <b>{p.tag}</b><span className="q">“{p.query}”</span><span className="d">→ {p.did}</span>
        </div>
      ))}
    </div>
    <h2 className="lb-h2" style={I(4)}>Solved example: tag one in three moves</h2>
    <div className="ja-wrap" style={I(4)}><TagMovesArt /></div>
    <div className="d2-rules2" style={I(5)}>
      <div><i>1</i><span>Cover the product. Look only at what the model did.</span></div>
      <div><i>2</i><span>Several problems? Tag the first cause only.</span></div>
    </div>
  </>;
}

/* ───────────────────────── 2b · Common and rare ───────────────────────── */

function Rare() {
  return <>
    <Head t="Common errors show up. Rare ones need probes." />
    <div className="pl-card soft d2-freqcard" style={I(2)}>
      <Label style={{ marginBottom: 0 }}>EVERY 100 SEARCHES</Label>
      <CommonScene />
      <div className="d2-freqkey">
        {COMMON_MIX.map((m) => <span key={m.f}><i style={{ background: m.colour }} />{FAMILIES[m.f]} <b>~{m.n}</b></span>)}
      </div>
      <p>About a third go wrong, mostly the same few ways. A few hundred shows you them all.</p>
    </div>
    <div className="pl-card soft d2-freqcard" style={I(3)}>
      <Label style={{ marginBottom: 0 }}>THE RARE ONES</Label>
      <RareScene />
      <p>Unfair or private-data errors may hit once in thousands. A random sample misses them.</p>
      <p><b>So write <mark className="lb-hl">probes</mark></b>: searches made to trigger them. “Toys for a 6 year old girl” checks for pink-doll guesses.</p>
    </div>
  </>;
}

/* ───────────────────────── 3 · Which errors are alike? ───────────────────────── */

function Similar({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  if (s.sPh === 0) return <>
    <Head t="Alike means one fix helps both" l="Ignore the products. Look at what the model did." />
    <div className="pl-scene" style={I(3)}><CoverScene /></div>
    <div className="lb-rule" style={I(4)}><span>✓</span><div><b>Finish “The model…”</b><small>Same ending, same group.</small></div></div>
    <div className="d2-alike" style={I(5)}>
      <div className="ok"><small>✓ Alike</small><Out {...ALIKE.yes.a} /><Out {...ALIKE.yes.b} /><p>{ALIKE.yes.why}</p></div>
      <div className="no"><small>✕ Not alike</small><Out {...ALIKE.no.a} /><Out {...ALIKE.no.b} /><p>{ALIKE.no.why}</p></div>
    </div>
    <p className="lb-rintro" style={I(6)}>10 rounds · 10 points each. Matching by product won&apos;t work.</p>
  </>;
  if (s.sPh > SQ) {
    const got = SIMILAR.filter((q) => s.sim[q.id]?.res?.right).length;
    return <>
      <Head t={`Alike: ${got} of ${SQ} matched by cause`} />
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
    <ErrCard query={q.anchor.query} did={q.anchor.did} style={I(2)} />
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
    <Head t="A good tag names the cause" l="Same cause, same name, whoever reviews." />
    <div className="d2-goodtag" style={I(3)}>{GOOD_TAG.slice(0, 3).map((x) => <span key={x}>✓ {x.split(",")[0]}</span>)}</div>
    <h2 className="lb-h2" style={I(4)}>Weak tag → better tag</h2>
    <div className="d2-weak2" style={I(4)}>
      {[0, 2, 4].map((k) => WEAK_TAGS[k]).map((w, k) => <div key={w.weak} style={{ animationDelay: `${0.3 + k * 0.5}s` }}><s>{w.weak}</s><Arrow /><b>{w.better}</b><small>{w.wrong.split(".")[0]}</small></div>)}
    </div>
    <p className="lb-rintro" style={I(5)}>{TQ} questions · 10 points if right first time.</p>
  </>;
  if (s.tPh > TQ) {
    const all = TAG_QS, first = all.filter((e) => firstRight(s.mt[e.id])).length;
    return <>
      <Head t={`Tags: ${first} of 10 right first time`} />
      <ResultRing got={first} of={10} label="TAG THE ERRORS" />
      <div className="d2-review" style={I(3)}>
        {all.map((e) => { const m = s.mt[e.id]; return <div key={e.id} className={firstRight(m) ? "ok" : "no"}><span>{firstRight(m) ? "✓" : "✕"}</span><div><b>“{e.query}” · {m?.tag ? TAG(m.tag) : "?"}</b><small>{m?.why}</small></div></div>; })}
      </div>
      <div className="pl-card" style={{ ...I(4), display: "grid", gap: 8 }}>
        <Label style={{ marginBottom: 0 }}>THEN WRITE ONE · NOT SCORED</Label>
        <p className="pl-note" style={{ margin: 0 }}><b>“{WRITE_ONE.query}”</b> → {WRITE_ONE.did}. None of the tags fits. What would you call it?</p>
        <input className="pl-input" placeholder="Two to five plain words" value={s.ownTag} onChange={(e) => up({ ownTag: e.target.value })} />
        {!s.ownShown ? <button className="pl-opt d2-checkbtn" disabled={s.ownTag.trim().length < 3} onClick={() => up({ ownShown: true })}>Compare with the team</button>
          : <p className="pl-note" style={{ margin: 0 }}>The team chose <b>{WRITE_ONE.team}</b>. {WRITE_ONE.why}</p>}
      </div>
      <div className="pl-card soft pl-note" style={{ ...I(6), display: "grid", gap: 6 }}>
        <Label style={{ marginBottom: 0 }}>EXTRA PRACTICE</Label>
        <span>37 more real errors to tag, with answers.</span>
        <div className="d2-dl"><a href="/api/play/larkbay/files/tagpractice">⬇ Errors to tag (CSV)</a><a href="/api/play/larkbay/files/taganswers">⬇ Answers (CSV)</a></div>
      </div>
    </>;
  }
  const q = TAG_QS[s.tPh - 1], m = s.mt[q.id], got = !!m?.tag, ws = m?.ws ?? (m?.wrong ? [m.wrong] : []);
  return <>
    <Head t="Which tag names the cause?" l={s.tPh === 1 ? "One tap. Read what the model did, then pick its tag." : undefined} />
    <ErrCard query={q.query} did={q.saw} style={I(1)} />
    <div className={`iq ${got ? (m!.wrong ? "is-no" : "is-ok") : ""}`} style={I(2)}>
      <div className="iq-h"><span className="iq-ic" aria-hidden="true">?</span><span>Question {s.tPh} of {TQ}</span></div>
      <div className="iq-opts" role="radiogroup">
        {q.tags.map((code, k) => { const st = m?.tag === code ? "ok" : ws.includes(code) ? "no" : got ? "dim" : "";
          return <button key={code} role="radio" aria-checked={m?.tag === code} className={`iq-opt ${st}`} disabled={got || busy} onClick={() => matchTag(code)} style={{ animationDelay: `${k * 50}ms` }}>
            <span className="l">{st === "ok" ? "✓" : st === "no" ? "✕" : "ABCDE"[k]}</span><span className="t">{TAG(code)}</span>
          </button>; })}
      </div>
      {got && <div className="iq-why"><b>{m!.wrong ? `✕ It's ${TAG(m!.tag!)}` : firstRight(m) ? "✓ Right · +10" : "✓ Right"}</b><p>{m!.why}</p></div>}
    </div>
  </>;
}

/* ───────────────────────── 5 · From metric to errors ───────────────────────── */

function Backward({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  if (s.bPh === 0) return <>
    <Head t="A number drops: find the outputs behind it" l="When a metric falls, name the outputs that did it." />
    <div className="pl-scene" style={I(3)}><DropScene /></div>
    <details className="pl-card soft d2-more" style={I(4)}>
      <summary>See all {METRIC_TAGS.length} checks and their tags</summary>
      <div className="d2-mt">{METRIC_TAGS.map(([m, tags]) => <div key={m}><b>{m}</b><span>{tags.map(TAG).join(", ")}</span></div>)}</div>
    </details>
    <p className="lb-rintro" style={I(5)}>10 questions. Some have more than one right answer.</p>
  </>;
  if (s.bPh > BQ) {
    const got = BACKWARD.filter((q) => s.bw[q.id]?.res?.right).length;
    return <>
      <Head t={`Backward: ${got} of ${BQ} traced back`} />
      <ResultRing got={got} of={BQ} label="FROM METRIC TO ERRORS" />
      <div className="d2-review" style={I(3)}>
        {BACKWARD.map((q, k) => { const r = s.bw[q.id]?.res; return <div key={q.id} className={r?.right ? "ok" : "no"}><span>{r?.right ? "✓" : "✕"}</span><div><b>{k + 1}. {md(q.prompt)}</b><small>{r ? r.answers.map((a) => `“${q.options[a].query}”`).join(" and ") : "Not answered"}</small></div></div>; })}
      </div>
      <Label style={{ ...I(4), marginBottom: -6 }}>THREE HABITS</Label>
      <Learned items={HABITS.map((h) => h.split(". If")[0])} />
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

function Metric({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  const d = s.denom == null ? null : DENOM[s.denom];
  return <>
    <Head t="Tag → metric → guideline" l="Each one is built from the one before." />
    <div className="d2-trio" style={I(3)}>
      {TRIO.map((t, k) => <div key={t.w} style={{ animationDelay: `${0.2 + k * 0.12}s` }}><b>{t.w}</b><small>{t.does}</small><p>{t.eg}</p></div>)}
    </div>

    <h2 className="lb-h2" style={I(4)}>Six parts of a metric</h2>
    <p className="pl-note" style={{ ...I(4), margin: "-6px 0 0", color: "var(--muted)" }}>For <b>Brand Recognition Accuracy</b>.</p>
    <div className="d2-six" style={I(4)}>
      {SIX.map((x, k) => <div key={x.part} style={{ animationDelay: `${0.25 + k * 0.18}s` }}><span className="n">{k + 1}</span><div><b>{x.part}</b><small>{x.q}</small><p>{x.eg}</p></div></div>)}
    </div>

    <div className={`iq ${d ? (s.denom === 2 ? "is-ok" : "is-no") : ""}`} style={I(5)}>
      <div className="iq-h"><span className="iq-ic" aria-hidden="true">?</span><span>Quick check · try each</span></div>
      <p className="iq-q">22 brand mix-ups. What should you divide by?</p>
      <div className="d2-denom">
        <div className="frac"><b>22</b><small>brand mix-ups</small><i /><b>{d ? d.n : "?"}</b><small>{d ? d.by.toLowerCase() : "divide by…"}</small></div>
        <div className="eq">=</div>
        <div className={`rate ${s.denom === 2 ? "ok" : ""}`} key={s.denom ?? -1}>{d ? pctTxt(22 / d.n) : "?"}</div>
      </div>
      <div className="iq-opts" role="radiogroup">
        {DENOM.map((x, k) => { const st = s.denom === k ? (k === 2 ? "ok" : "no") : "";
          return <button key={x.by} role="radio" aria-checked={s.denom === k} className={`iq-opt ${st}`} onClick={() => up({ denom: k })} style={{ animationDelay: `${k * 50}ms` }}>
            <span className="l">{st === "ok" ? "✓" : st === "no" ? "✕" : "ABC"[k]}</span><span className="t">{x.by}</span>
          </button>; })}
      </div>
      {d && <div key={s.denom} className="iq-why"><b>{s.denom === 2 ? "✓ Right" : "✕ Not this one"}</b><p>{d.says}</p></div>}
    </div>
  </>;
}

/* ───────────────────────── 6b · Write a guideline ───────────────────────── */

function Guide() {
  return <>
    <Head t="Write a guideline two people score the same" l="Four lines. Nothing left to taste." />
    <div className="d2-four" style={I(3)}>{FOUR_LINES.map(([a, b]) => <div key={a}><b>{a}</b> <span>[{b}]</span></div>)}</div>
    <h2 className="lb-h2" style={I(4)}>Vague → clear</h2>
    <div className="d2-vc2" style={I(4)}>
      {VAGUE_CLEAR.map((v, k) => <div key={v.vague} style={{ animationDelay: `${0.3 + k * 0.5}s` }}><s className="v">{v.vague}</s><span className="c">✓ {v.clear}</span></div>)}
    </div>
  </>;
}

/* ───────────────────────── 7 · One metric, start to finish ───────────────────────── */

function Worked({ s, c }: { s: State; c: ChkProps }) {
  const n = s.ws, M = WORKED_METRIC, total = WORKED_STEPS.length;
  const first = useRef(true);
  // every new step opens below the last one: bring it into view
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => {
      const el = document.querySelector(n > total ? ".d2-halfdone" : ".d2-wk.now");
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 86, behavior: "smooth" });
    }, 80);
    return () => clearTimeout(t);
  }, [n, total]);
  const body = (k: number): React.ReactNode => {
    switch (k) {
      case 1: return <div className="d2-rows">{WORKED_ROWS.map((r) => <div key={r.id}><span className="q">“{r.query}”</span><span className="w">→ {r.wrong}</span></div>)}</div>;
      case 2: return <div className="d2-notes">{WORKED_ROWS.map((r) => <p key={r.id}><span aria-hidden="true">✎</span>{r.note}</p>)}</div>;
      case 3: return <div className="d2-group"><div className="g"><b>Didn&apos;t respect a “no”</b><span>mattress · snacks · gift</span></div><div className="o"><b>Different cause</b><span>camera: a brand was made up</span></div></div>;
      case 4: return <div className="d2-tagcard"><b>“No” turned into “yes”</b><span><i>This:</i> something ruled out is ignored, or asked for.</span><span><i>Not this:</i> a wanted detail got lost.</span></div>;
      case 5: return <div className="d2-count">
        <div className="nums"><div><b>50</b><small>rule something out</small></div><div><b>18</b><small>went wrong</small></div><div className="ok"><b>64%</b><small>right</small></div></div>
        <div className="bar"><i style={{ width: "64%" }} /></div>
        <p>Divide by every search instead and it reads 96%: a problem hidden.</p>
      </div>;
      case 6: return <div className="d2-parts">{[["Applies to", M.applies], ["Fails when", M.fails], ["Doesn't count", M.doesnt], ["Checked by", M.by], ["Target", M.target], ["Severity", M.sev]].map(([x, y]) => <div key={x}><small>{x}</small><span>{y}</span></div>)}</div>;
      case 7: return <>
        <blockquote className="d2-quote">{WORKED_GUIDELINE}</blockquote>
        <Label style={{ margin: "4px 0 0" }}>TRY TO BREAK IT</Label>
        <div className="d2-break">{BREAK_IT.map((b) => <div key={b.c}><span>{b.c}</span><em className={b.v}>{b.v}</em></div>)}</div>
      </>;
      case 8: return <div className="d2-rubric">{RUBRIC_ROW.map((r) => <div key={r.col}><b>{r.col}</b><span>{r.what}</span></div>)}</div>;
      default: return <>
        <div className="pl-scene" style={{ margin: 0 }}><GuideToJudgeScene /></div>
        <details className="d2-more"><summary>Read the full judge prompt</summary><pre className="d2-prompt">{WORKED_JUDGE}</pre></details>
        <p className="pl-note" style={{ margin: 0 }}>Every line came from the guideline. A vague judge means a vague guideline.</p>
      </>;
    }
  };
  return <>
    <Head t="How does one mistake become a judge?" l="Follow Exclusion Compliance in 9 steps. Guess each before you open it." />
    <div className="r0-steps2" style={I(2)} aria-label={`Step ${Math.min(n, total)} of ${total}`}>
      {WORKED_STEPS.map((x, k) => <i key={x} className={k + 1 < n ? "done" : k + 1 === n ? "now" : ""} />)}
      <span>{Math.min(n, total)} of {total}</span>
    </div>
    <div className="d2-wklist">
      {WORKED_STEPS.map((t, i) => {
        const k = i + 1;
        if (k > n) return null;
        if (k < n) return <details key={k} className="d2-wk done"><summary><span className="n">✓</span><b>{t}</b></summary><div className="bd">{body(k)}</div></details>;
        return <div key={k} className="d2-wk now" style={{ animation: "lbIn .4s both" }}><div className="h"><span className="n">{k}</span><b>{t}</b></div><div className="bd">{body(k)}</div></div>;
      })}
    </div>
  </>;
}

/* ───────────────────────── 8 · What you know so far ───────────────────────── */

function Recap({ s, up }: { s: State; up: (p: Partial<State>) => void }) {
  return <>
    <Head t="Five metrics cover every error" l="One per family. Each error counts once: nothing twice, nothing left out." />
    <div className="d2-buckets" style={I(3)}>{BUCKETS.map((b) => <BucketCard key={b.f} b={b} />)}</div>
    <p className="pl-note" style={{ ...I(6), margin: 0, color: "var(--muted)" }}>Outside evidence: <a href="https://careersatdoordash.com/blog/doordash-llm-as-a-judge-evaluating-natural-language-search/" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>DoorDash moved its search judge</a> to yes-or-no checks, and results varied less.</p>
    <details className="pl-card soft d2-more" style={I(5)}>
      <summary>Example guideline for reviewers</summary>
      <ol style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 4 }} className="pl-note">{REVIEWER_GUIDE.map((g) => <li key={g}>{g}</li>)}</ol>
    </details>
    <details className="pl-card soft d2-more" style={I(7)} open={!!s.own}>
      <summary>Optional: say it in your own words</summary>
      <textarea id="own" className="pl-text" rows={3} value={s.own} onChange={(e) => up({ own: e.target.value })} placeholder="Define turns…" aria-label="In your own words" />
    </details>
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
  return <div className="d2-four4">{TEMPLATE.filter((t) => m[t.f] && !t.optional).map((t) => <div key={t.f} className={t.f}><small>{t.label}</small><p>{m[t.f]}</p></div>)}
    {TEMPLATE.filter((t) => m[t.f] && t.optional).map((t) => <details key={t.f} className={`d2-more ${t.f}`}><summary>{t.label} · optional</summary><p>{m[t.f]}</p></details>)}</div>;
}

function Task1({ s, up, onNext }: { s: State; up: (p: Partial<State>) => void; onNext: () => void }) {
  if (submitted(s)) return <Submitted s={s} onNext={onNext} />;
  const setM = (k: number, p: Partial<MetricDraft>) => up({ metrics: s.metrics.map((m, i) => (i === k ? { ...m, ...p } : m)), review: null });
  const text = s.metrics.map((m) => `${m.applies} ${m.fails} ${m.failEx} ${m.passEx}`).join(" ");
  const req = ["applies", "fails", "passEx", "failEx"] as const;
  const filled = (m: MetricDraft) => req.filter((x) => m[x].trim().length > 5).length;
  const doneN = s.metrics.slice(0, TO_WRITE.length).filter((m) => filled(m) === 4).length;
  const goTo = (k: number) => document.getElementById(`mform-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return <>
    <Head t="Assignment 1: write four metrics" l="Constraint Fidelity is done for you as an example. Write the other four the same way." />
    <div className="d2-mstrip" style={I(2)}>
      {BUCKETS.map((b, k) => {
        const m = k ? s.metrics[k - 1] : null, n = m ? filled(m) : 4;
        const st = !k ? "ex" : n === 4 ? "done" : n ? "part" : "";
        return <button key={b.f} className={st} onClick={() => goTo(k)} aria-label={`${b.name}: ${!k ? "example" : `${n} of 4 boxes`}`}>
          <FamilyIcon f={b.f} size={24} /><b>{b.f === "D" ? "Limits" : b.name.split(" ")[0]}</b><em>{!k ? "Example" : n === 4 ? "✓ Done" : `${n}/4`}</em>
          <i style={{ width: `${(n / 4) * 100}%` }} />
        </button>;
      })}
    </div>
    <p className="d2-mcount" style={I(2)}><b>{doneN} of 4</b> written{s.tries ? ` · best review ${s.best}/100` : ""}</p>

    <details id="mform-0" className="pl-card d2-example d2-ex2" style={I(3)}>
      <summary><FamilyIcon f="D" size={28} /><div><small>Example · tap to read</small><b>{EXAMPLE_METRIC.name}</b></div></summary>
      <small className="tags"><b>Tags:</b> {EXAMPLE_METRIC.tags}</small>
      <FilledMetric m={EXAMPLE_METRIC} />
    </details>

    {s.metrics.map((m, k) => {
      const b = TO_WRITE[k], cov = b ? COVER[k] : null, on = !!cov && cov.rx.every((r) => r.test(text)), n = filled(m);
      return (
        <section key={k} id={`mform-${k + 1}`} className="pl-card soft lb-mform d2-mform d2-mform2" style={I(4)}>
          <header>
            {b && <FamilyIcon f={b.f} size={28} />}
            <div><h2>{b ? b.name : m.name.trim() || "Your own metric"}</h2>{b ? <p>{b.q}</p> : <p>Something the five don&apos;t measure. Name it and fill in the same parts.</p>}</div>
            {b && <em className={n === 4 ? "ok" : ""}>{n === 4 ? "✓" : `${n}/4`}</em>}
          </header>
          {b && <div className="d2-chips">{b.tags.map((t) => <span key={t}>{TAG(t)}</span>)}</div>}
          {!b && <div className="d2-ownhead">
            <label><small>Name</small><input className="pl-input" placeholder="Name the good outcome, e.g. Price Accuracy" value={m.name} onChange={(e) => setM(k, { name: e.target.value })} /></label>
            <label><small>Error tags it counts</small><input className="pl-input" placeholder="Which mistakes lower it?" value={m.tags} onChange={(e) => setM(k, { tags: e.target.value })} /></label>
          </div>}
          {TEMPLATE.map((t) => <label key={t.f} className={`d2-box ${t.f}`}><small>{t.label}{t.optional && <em> · optional</em>}</small><textarea className="pl-text" rows={t.rows} placeholder={t.hint} value={m[t.f]} onChange={(e) => setM(k, { [t.f]: e.target.value })} /></label>)}
          {cov && b && <p className={`d2-cov ${on ? "ok" : ""}`}>{on ? "✓" : "○"} {cov.label.slice(b.name.length + 1).replace(/^./, (c) => c.toUpperCase())}</p>}
          {!b && <button className="pl-link" style={{ justifySelf: "start" }} onClick={() => up({ metrics: s.metrics.filter((_, i) => i !== k), review: null })}>Remove this metric</button>}
        </section>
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

Written in Step 2 (Define) of case 13-0201. ${new Date().toISOString().slice(0, 10)}.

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
## The error tags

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
    <p className="pl-lead" style={I(1)}>Turn your metrics into a judge prompt and run it on real rows. You improve it in Step 3.</p>
    <p className="lb-rintro" style={I(2)}>New to judges? Read <Link href="/learn/m/5" target="_blank">Module 5 ↗</Link> first.</p>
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
    <Head t={submitted(s) ? "Step 2 done: you can define quality" : "Step 2 done: nearly there"} l={submitted(s) ? undefined : "Submit Assignment 1 to finish. Everything else is saved."} />
    <div className="pl-card" style={{ ...I(2), display: "grid", gap: 10 }}>
      <div className="d2-score"><div><small>Points</small><b>{pts}<span>/300</span></b></div><div><small>Assignment 1</small><b>{submitted(s) ? "Sent" : "–"}{submitted(s) && <span> to mentors</span>}</b></div><div><small>First judge</small><b>{judge ? judge.score : "–"}<span>/100</span></b></div></div>
      <div className="d2-games"><span>Alike <b>{sim}/10</b></span><span>Tags <b>{tagFirst}/10</b></span><span>Backward <b>{bw}/10</b></span></div>
    </div>
    <div className="d2-badges2" style={I(3)}>{badges.map((b) => <div key={b.k} className={b.on ? "on" : ""} title={b.how}><span aria-hidden="true">{b.icon}</span><b>{b.k}</b></div>)}</div>
    {hasWritten(s) && <DownloadCard s={s} i={4} title="Your metrics and guideline" note="Download them again any time." />}
    <p className="lb-brk" style={I(4)}><span aria-hidden="true">☕</span> Take 5. Your progress is saved.</p>
    <Label style={{ ...I(5), marginBottom: -6 }}>YOU CAN NOW</Label>
    <Learned i={5} items={["Group errors by cause, and tag them.", "Trace a dropped metric to its outputs.", "Write a metric and a guideline two people agree on."]} />
    <p className="pl-note" style={{ ...I(6), margin: 0 }}><b>Try at work:</b> tag one of your product&apos;s mistakes and write its guideline.</p>
    <p className="pl-note" style={{ ...I(7), margin: 0, color: "var(--muted)" }}><b>Up next:</b> two reviewers disagree. Whose verdict does the judge copy?</p>
  </>;
}
