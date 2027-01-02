"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/client";

// Socratic tutor (after janestreet/agent_skills socratic-tutor): diagnose first, one question at a
// time, narrower questions instead of answers, explain only after 2–3 real attempts, levels earned
// on 2+ independent checks (≥1 unprompted), Level 5 = edge case + teach-back, surprise reviews at
// 1/3/7/21 days, final mixed assessment. State is saved per learner and module.

type PQ = { id: string; sub: string; type: string; level: number; q: string; nudges: string[]; push: string | null };
type Sub = { id: string; name: string; skill: string };
type Mode = "diag" | "teach" | "push" | "review" | "final" | "l5";
type Msg = { who: "tutor" | "me" | "note" | "key"; text: string; tag?: string; tone?: "good" | "bad" | "warn" | "up" };
export type TutorState = {
  v: 1; n: number;
  phase: "idle" | "diag" | "teach" | "final" | "done";
  levels: Record<string, number>;
  checks: Record<string, { n: number; free: boolean }>;
  diagI: number; asked: string[]; told: string[]; retest: string[];
  focus: string | null; diff: number; target: 4 | 5;
  reviews: Record<string, { due: string; step: number; last?: string }>;
  l5: { edge: boolean; teach: boolean };
  final: { queue: string[]; fails: string[] };
  misses: Record<string, number>;
  cur: { qid: string; mode: Mode; attempts: number; pushOf?: string } | null;
  lastType?: string;
  log: Msg[];
};

const LEVELS = ["unaware", "heard of it", "can follow along", "can do with help", "can do independently", "can teach it"];
const TYPE: Record<string, string> = { diag: "Diagnostic", predict: "Predict", explain: "Explain why", flaw: "Find the flaw", apply: "Apply", connect: "Connect", edge: "Edge case", teach: "Teach-back" };
const LADDER = [1, 3, 7, 21];
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

function fresh(n: number, subs: Sub[]): TutorState {
  return {
    v: 1, n, phase: "idle", levels: Object.fromEntries(subs.map((s) => [s.id, 1])), checks: {}, diagI: 0, asked: [], told: [], retest: [],
    focus: null, diff: 0, target: 4, reviews: {}, l5: { edge: false, teach: false }, final: { queue: [], fails: [] }, misses: {}, cur: null, log: [],
  };
}

export default function Tutor({ n, subs, diagnostic, bank, edge, teachBack, initial }: { n: number; subs: Sub[]; diagnostic: PQ[]; bank: PQ[]; edge: PQ; teachBack: PQ; initial: TutorState | null }) {
  const byId = useMemo(() => new Map([...diagnostic, ...bank, edge, teachBack].map((q) => [q.id, q])), [diagnostic, bank, edge, teachBack]);
  const [s, setS] = useState<TutorState>(() => (initial && initial.v === 1 && initial.n === n ? initial : fresh(n, subs)));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [panel, setPanel] = useState<null | "save" | "resume">(null);
  const [paste, setPaste] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const subName = (id: string) => subs.find((x) => x.id === id)?.name ?? id;

  // persist (debounced)
  const persist = useCallback((st: TutorState) => {
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = setTimeout(() => { api("/api/learn/tutor", { action: "save", n, state: { ...st, log: st.log.slice(-60) } }).catch(() => {}); }, 600);
  }, [n]);
  const commit = (st: TutorState) => { st.log = st.log.slice(-60); setS(st); persist(st); };

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [s.log.length]);

  // ---- engine (pure-ish: mutate a draft) -------------------------------------------------
  const ask = (d: TutorState, q: PQ, mode: Mode, lead?: string) => {
    d.cur = { qid: q.id, mode, attempts: 0 };
    if (mode === "teach" || mode === "review") { if (!d.asked.includes(q.id)) d.asked.push(q.id); d.lastType = q.type; }
    const tag = mode === "review" ? "Review" : mode === "final" ? `Final · ${TYPE[q.type] ?? q.type}` : TYPE[q.type] ?? q.type;
    d.log.push({ who: "tutor", text: (lead ? lead + "\n\n" : "") + q.q, tag });
  };

  const pick = (d: TutorState, sub: string, avoid: string[] = []): PQ | undefined => {
    const lvl = d.levels[sub] ?? 1;
    const want = Math.min(5, lvl + 1 + d.diff);
    let pool = bank.filter((q) => q.sub === sub && !d.asked.includes(q.id) && !avoid.includes(q.id));
    if (!pool.length) pool = bank.filter((q) => q.sub === sub && !avoid.includes(q.id) && !d.asked.slice(-2).includes(q.id));
    if (!pool.length) pool = bank.filter((q) => q.sub === sub);
    return [...pool].sort((a, b) => (Math.abs(a.level - want) - Math.abs(b.level - want)) || ((a.type === d.lastType ? 1 : 0) - (b.type === d.lastType ? 1 : 0)))[0];
  };

  const next = (d: TutorState) => {
    d.cur = null;
    // 1. surprise review: one due subskill, once a day
    if (d.phase === "teach" || d.phase === "done") {
      const due = subs.find((x) => d.reviews[x.id] && d.reviews[x.id].due <= today() && d.reviews[x.id].last !== today());
      if (due) {
        const prev = bank.filter((q) => q.sub === due.id && d.asked.includes(q.id) && !d.told.includes(q.id));
        const q = (prev.length ? prev[(d.asked.length) % prev.length] : pick(d, due.id))!;
        d.reviews[due.id].last = today();
        d.log.push({ who: "note", text: `Review, no warning: ${due.name}.`, tone: "warn" });
        ask(d, q, "review");
        return;
      }
    }
    if (d.phase === "done") return;
    if (d.phase === "final") {
      const qid = d.final.queue.shift();
      if (qid) { ask(d, byId.get(qid)!, "final"); return; }
      if (!d.final.fails.length) {
        d.phase = "done";
        const weak = [...subs].sort((a, b) => (d.misses[b.id] ?? 0) - (d.misses[a.id] ?? 0))[0];
        d.log.push({ who: "note", tone: "up", text: `Final assessment passed. Every subskill is at ${d.target}/5 or higher.` });
        d.log.push({ who: "tutor", text: `Weakest area along the way: ${weak.name} (${d.misses[weak.id] ?? 0} missed attempts). Reviews will come back without warning after 1, 3, 7 and 21 days. Miss one and the level drops.` });
        return;
      }
      const failed = [...new Set(d.final.fails)];
      failed.forEach((id) => { d.levels[id] = Math.min(d.levels[id], 3); if (!d.retest.includes(id)) d.retest.push(id); });
      d.log.push({ who: "note", tone: "bad", text: `Final assessment not passed: ${failed.map(subName).join(", ")}. Back to practice there.` });
      d.final = { queue: [], fails: [] };
      d.phase = "teach";
    }
    // 2. level 5 (only when asked for full mastery)
    const all4 = subs.every((x) => (d.levels[x.id] ?? 0) >= 4);
    if (all4 && d.target === 5 && !(d.l5.edge && d.l5.teach)) {
      if (!d.l5.edge) { ask(d, edge, "l5", "Level 5 needs an edge case and a teach-back. Edge case first."); return; }
      ask(d, teachBack, "l5", "Now teach it back. Write it the way you'd explain it to a new PM."); return;
    }
    // 3. final mixed assessment
    if (all4) {
      d.phase = "final";
      const queue = subs.map((x) => (bank.filter((q) => q.sub === x.id && !d.told.includes(q.id)).sort((a, b) => b.level - a.level).find((q) => d.asked.indexOf(q.id) < d.asked.length - 3) ?? pick(d, x.id))!.id);
      queue.push(edge.id);
      d.final = { queue, fails: [] };
      d.log.push({ who: "note", tone: "up", text: "Every subskill is at 4/5. Final mixed assessment: one question per subskill and one integrative problem. No hints." });
      next(d);
      return;
    }
    // 4. teaching loop: retest first, then the chosen focus, else the weakest subskill
    const focus = d.retest.find((id) => d.levels[id] < 4) ?? (d.focus && d.levels[d.focus] < 4 ? d.focus : [...subs].filter((x) => d.levels[x.id] < 4).sort((a, b) => d.levels[a.id] - d.levels[b.id])[0].id);
    const q = pick(d, focus);
    if (q) ask(d, q, "teach");
  };

  const clone = (): TutorState => JSON.parse(JSON.stringify(s));

  const start = (target: 4 | 5) => {
    const d = fresh(n, subs);
    d.target = target;
    d.phase = "diag";
    d.log.push({ who: "tutor", text: "I'll start with three questions, one at a time, easy to hard, to see what you already know. I won't teach until they're done. Answer in your own words. A guess is fine." });
    ask(d, diagnostic[0], "diag");
    commit(d);
  };

  const reveal = async (d: TutorState, qid: string, why: string) => {
    const r = await api<{ key: string }>("/api/learn/tutor", { action: "reveal", n, qid });
    d.log.push({ who: "key", text: r.key, tag: why });
    if (!d.told.includes(qid)) d.told.push(qid);
    const sub = byId.get(qid)!.sub;
    if (!d.retest.includes(sub)) d.retest.push(sub);
  };

  const submit = async () => {
    const answer = text.trim();
    if (!answer || !s.cur || busy) return;
    setBusy(true); setErr("");
    const d = clone();
    const cur = d.cur!;
    const q = byId.get(cur.qid)!;
    d.log.push({ who: "me", text: answer });
    try {
      const g = await api<{ verdict: "correct" | "partial" | "wrong"; followup: string | null }>("/api/learn/tutor", { action: "grade", n, qid: cur.mode === "push" ? cur.pushOf : cur.qid, answer, mode: cur.mode === "push" ? "push" : cur.mode, attempt: cur.attempts });
      const v = g.verdict;
      if (cur.mode === "diag") {
        if (v === "correct") d.levels[q.sub] = Math.max(d.levels[q.sub], Math.min(3, q.level));
        else if (v === "partial") d.levels[q.sub] = Math.max(d.levels[q.sub], 2);
        d.diagI++;
        if (d.diagI < diagnostic.length) { d.log.push({ who: "note", text: "Noted." }); ask(d, diagnostic[d.diagI], "diag"); }
        else {
          d.phase = "teach";
          const low = [...subs].sort((a, b) => d.levels[a.id] - d.levels[b.id])[0];
          d.focus = low.id;
          d.log.push({ who: "tutor", text: `That's the diagnostic. Your starting map is on the left: the diagnostic can place you at Level 3 at most, and higher levels have to be earned. I suggest starting with ${low.name}. Click another row to change the focus.` });
          next(d);
        }
      } else if (cur.mode === "push") {
        if (v === "correct") d.log.push({ who: "note", tone: "good", text: "You defended it with a reason. That's the habit." });
        else { d.log.push({ who: "note", tone: "warn", text: "You had it right the first time. When challenged, go back to the evidence before you change your answer." }); d.misses[q.sub] = (d.misses[q.sub] ?? 0) + 1; }
        next(d);
      } else if (cur.mode === "final") {
        if (v === "correct") d.log.push({ who: "note", tone: "good", text: "Correct." });
        else { d.final.fails.push(q.sub); d.misses[q.sub] = (d.misses[q.sub] ?? 0) + 1; d.log.push({ who: "note", tone: "bad", text: v === "partial" ? "Partly right. In an assessment that counts as a miss." : "Not right." }); }
        next(d);
      } else if (v === "correct") {
        const free = !d.told.includes(q.id) && cur.attempts === 0;
        if (cur.mode === "review") {
          const r = d.reviews[q.sub];
          r.step = Math.min(LADDER.length - 1, r.step + 1); r.due = addDays(LADDER[r.step]);
          d.log.push({ who: "note", tone: "good", text: `Review passed. ${subName(q.sub)} comes back in ${LADDER[r.step]} days.` });
          next(d);
        } else if (cur.mode === "l5") {
          if (q.id === edge.id) d.l5.edge = true; else d.l5.teach = true;
          d.log.push({ who: "note", tone: "good", text: q.id === edge.id ? "Edge case handled." : "I'd trust you to teach this." });
          if (d.l5.edge && d.l5.teach) { subs.forEach((x) => (d.levels[x.id] = 5)); d.log.push({ who: "note", tone: "up", text: "Level 5 on every subskill: you can teach it and handle edge cases." }); }
          next(d);
        } else {
          const c = (d.checks[q.sub] ??= { n: 0, free: false });
          c.n++; c.free ||= free;
          d.retest = d.retest.filter((x) => x !== q.sub || !free);
          let up = false;
          if (c.n >= 2 && c.free && d.levels[q.sub] < 4) {
            const from = d.levels[q.sub];
            d.levels[q.sub] = from + 1; d.checks[q.sub] = { n: 0, free: false }; up = true;
            d.reviews[q.sub] = { due: addDays(1), step: 0, last: today() };
            d.log.push({ who: "note", tone: "up", text: `${subName(q.sub)}: ${from} → ${from + 1} (${LEVELS[from + 1]}).` });
          }
          if (q.push && !up && Math.random() < 0.5) {
            d.log.push({ who: "note", tone: "good", text: "Correct." });
            d.cur = { qid: q.id, mode: "push", attempts: 0, pushOf: q.id };
            d.log.push({ who: "tutor", text: q.push, tag: "Defend it" });
          } else {
            if (!up) d.log.push({ who: "note", tone: "good", text: free ? "Correct." : "Correct, but you'd just seen the answer, so it doesn't count as unprompted recall yet." });
            next(d);
          }
        }
      } else {
        // wrong or partial: narrower question, never the answer, until the 3rd miss
        d.misses[q.sub] = (d.misses[q.sub] ?? 0) + 1;
        if (cur.mode === "review" && cur.attempts === 0) {
          const from = d.levels[q.sub];
          d.levels[q.sub] = Math.max(1, from - 1);
          d.reviews[q.sub] = { due: addDays(1), step: 0, last: today() };
          if (!d.retest.includes(q.sub)) d.retest.push(q.sub);
          d.log.push({ who: "note", tone: "bad", text: `Missed review: ${subName(q.sub)} drops ${from} → ${d.levels[q.sub]}.` });
          cur.mode = "teach";
        }
        cur.attempts++;
        if (cur.attempts < 3) {
          const nudge = g.followup || q.nudges[Math.min(cur.attempts - 1, q.nudges.length - 1)] || "What evidence would show you're right?";
          d.log.push({ who: "tutor", text: `${v === "partial" ? "Partly. Something important is missing." : "Not quite."} ${nudge}`, tag: "Narrower" });
        } else {
          d.log.push({ who: "tutor", text: "Three real attempts, so here's the idea. I'll come back to it from a different angle." });
          await reveal(d, q.id, "Explanation");
          next(d);
        }
      }
      setText("");
      commit(d);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const justTell = async () => {
    if (!s.cur || busy) return;
    if (s.cur.mode === "diag" || s.cur.mode === "final") {
      setErr(s.cur.mode === "diag" ? "No explanations during the diagnostic: give your best guess, even \"I don't know\"." : "No hints in the final assessment.");
      return;
    }
    setBusy(true);
    try {
      const d = clone();
      const qid = d.cur!.mode === "push" ? d.cur!.pushOf! : d.cur!.qid;
      d.log.push({ who: "me", text: "Just tell me." });
      await reveal(d, qid, "Just tell me · doesn't count as recall");
      next(d);
      commit(d);
    } finally { setBusy(false); }
  };

  const harder = (delta: number) => {
    const d = clone();
    d.diff = Math.max(-1, Math.min(1, d.diff + delta));
    d.log.push({ who: "note", text: d.diff > 0 ? "Harder questions from here." : d.diff < 0 ? "Easier questions from here." : "Back to normal difficulty." });
    commit(d);
  };
  const setFocus = (id: string) => {
    if (s.phase !== "teach") return;
    const d = clone();
    d.focus = id;
    d.log.push({ who: "note", text: `Focus: ${subName(id)}.` });
    if (d.cur?.mode === "teach" && byId.get(d.cur.qid)!.sub !== id) { const q = pick(d, id); if (q) ask(d, q, "teach"); }
    commit(d);
  };
  const reset = () => { if (confirm("Start this module's tutoring from scratch? Your levels will reset.")) commit(fresh(n, subs)); };
  const saveBlock = useMemo(() => {
    const { log: _log, cur: _cur, ...rest } = s;
    return `evals-tutor:${btoa(unescape(encodeURIComponent(JSON.stringify(rest))))}`;
  }, [s]);
  const resume = () => {
    try {
      const raw = paste.trim().replace(/^evals-tutor:/, "");
      const st = JSON.parse(decodeURIComponent(escape(atob(raw)))) as TutorState;
      if (st.v !== 1 || st.n !== n) throw new Error(`That block is for module ${st.n ?? "?"}.`);
      const d: TutorState = { ...fresh(n, subs), ...st, cur: null, log: [{ who: "note", text: "Resumed from your saved state." }] };
      if (d.phase === "diag") { d.phase = "diag"; ask(d, diagnostic[Math.min(d.diagI, diagnostic.length - 1)], "diag"); } else next(d);
      commit(d); setPanel(null); setPaste(""); setErr("");
    } catch (e) { setErr(e instanceof Error ? e.message : "Couldn't read that block."); }
  };

  // on open: a due review interrupts whatever was next
  useEffect(() => {
    if ((s.phase === "teach" || s.phase === "done") && (!s.cur || s.cur.mode === "teach")) {
      const due = subs.some((x) => s.reviews[x.id] && s.reviews[x.id].due <= today() && s.reviews[x.id].last !== today());
      if (due) { const d = clone(); next(d); commit(d); }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const overall = Math.round((subs.reduce((a, x) => a + Math.min(s.levels[x.id] ?? 0, s.target), 0) / (subs.length * s.target)) * 100);
  const curQ = s.cur ? byId.get(s.cur.mode === "push" ? s.cur.pushOf! : s.cur.qid) : null;
  const focusId = s.cur ? curQ?.sub : s.focus;

  if (s.phase === "idle") {
    return (
      <div className="tu-start">
        <div className="col g8">
          <p>The tutor teaches by asking. It starts with three questions to place you, then asks one question at a time. When you're wrong it asks a narrower question rather than giving the answer. Levels go up only on evidence.</p>
          <ul className="tu-rules">
            <li><b>Diagnose first:</b> three questions, easy to hard, and the most they can place you at is Level 3.</li>
            <li><b>Explain after effort:</b> hints first. The explanation comes after three real attempts, or whenever you say "just tell me" (that answer doesn't count as recall).</li>
            <li><b>Earn the level:</b> it takes two independent checks, at least one unprompted. Level 5 needs an edge case and a teach-back.</li>
            <li><b>Come back later:</b> reviews return without warning after 1, 3, 7 and 21 days.</li>
          </ul>
        </div>
        <div className="row wrap g8">
          <button className="btn acc" onClick={() => start(4)}>Tutor me on this module</button>
          <button className="btn alt" onClick={() => start(5)}>Aim for full mastery (5/5)</button>
        </div>
        <div className="tu-mapmini">{subs.map((x) => <span key={x.id} className="chip">{x.name}</span>)}</div>
      </div>
    );
  }

  return (
    <div className="tu">
      <aside className="tu-map" aria-label="Skill map">
        <div className="row between"><span className="lbl">Skill map</span><span className="mono xs">{overall}%</span></div>
        <div className="tu-bar big"><i style={{ width: `${overall}%` }} /></div>
        {subs.map((x) => {
          const L = s.levels[x.id] ?? 0;
          return (
            <button key={x.id} className={`tu-row ${focusId === x.id ? "on" : ""}`} onClick={() => setFocus(x.id)} disabled={s.phase !== "teach"} title={s.phase === "teach" ? "Focus here" : undefined}>
              <span className="row between" style={{ width: "100%" }}><b>{x.name}</b><span className="mono xs">{L}/5</span></span>
              <span className="tu-pips" aria-hidden>{[1, 2, 3, 4, 5].map((p) => <i key={p} className={p <= L ? "f" : ""} />)}</span>
              <span className="xs mut">{LEVELS[L]}{focusId === x.id ? " · current focus" : ""}{s.reviews[x.id] ? ` · review ${s.reviews[x.id].due <= today() ? "due" : s.reviews[x.id].due.slice(5)}` : ""}</span>
            </button>
          );
        })}
        <div className="xs mut">Target {s.target}/5 · {s.phase === "diag" ? `diagnostic ${s.diagI + 1}/3` : s.phase === "final" ? "final assessment" : s.phase === "done" ? "complete" : "practice"}{s.diff ? ` · ${s.diff > 0 ? "harder" : "easier"}` : ""}</div>
        <div className="tu-cmds">
          <button className="btn ghost sm" onClick={() => harder(1)} disabled={s.diff >= 1}>Harder</button>
          <button className="btn ghost sm" onClick={() => harder(-1)} disabled={s.diff <= -1}>Easier</button>
          <button className="btn ghost sm" onClick={() => setPanel(panel === "save" ? null : "save")}>Save state</button>
          <button className="btn ghost sm" onClick={() => setPanel(panel === "resume" ? null : "resume")}>Resume from…</button>
          <button className="btn ghost sm" onClick={reset}>Restart</button>
        </div>
        {panel === "save" && <div className="col g4"><span className="xs mut">Copy this block. Paste it into "Resume from…" on any device.</span><textarea readOnly className="tu-block" value={saveBlock} onFocus={(e) => e.currentTarget.select()} /><button className="btn alt sm" onClick={() => navigator.clipboard?.writeText(saveBlock)}>Copy</button></div>}
        {panel === "resume" && <div className="col g4"><textarea className="tu-block" placeholder="evals-tutor:…" value={paste} onChange={(e) => setPaste(e.target.value)} /><button className="btn alt sm" onClick={resume} disabled={!paste.trim()}>Resume</button></div>}
      </aside>
      <div className="tu-main">
        <div className="tu-log" ref={logRef} aria-live="polite">
          {s.log.map((m, i) => (
            <div key={i} className={`tu-msg ${m.who} ${m.tone ?? ""}`}>
              {m.tag && <span className="tu-tag">{m.tag}</span>}
              <span style={{ whiteSpace: "pre-wrap" }}>{m.text}</span>
            </div>
          ))}
          {busy && <div className="tu-msg tutor typing"><i /><i /><i /></div>}
        </div>
        {s.cur ? (
          <form className="tu-in" data-qid={s.cur.mode === "push" ? s.cur.pushOf : s.cur.qid} data-mode={s.cur.mode} onSubmit={(e) => { e.preventDefault(); submit(); }}>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={s.cur.mode === "push" ? "Defend your answer, or change it with a reason…" : s.cur.mode === "l5" && curQ?.type === "teach" ? "Teach it to a new PM…" : "Your answer, in your own words…"} rows={3} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); submit(); } }} aria-label="Your answer" disabled={busy} />
            <div className="row between wrap g8">
              <button type="button" className="btn ghost sm" onClick={justTell} disabled={busy}>Just tell me</button>
              <span className="row g8"><span className="xs mut">Ctrl+Enter</span><button className="btn acc" disabled={busy || !text.trim()}>Answer</button></span>
            </div>
            {err && <p className="small" style={{ color: "var(--bad-ink)" }}>{err}</p>}
          </form>
        ) : (
          <div className="notice good small">{s.phase === "done" ? "Module complete. Reviews will come back on their own. Restart from the map if you want another round." : "Nothing to answer right now."}</div>
        )}
      </div>
    </div>
  );
}
