"use client";
import { useEffect, useRef, useState } from "react";
import { CASES, GATES, type Case, type Icon } from "@/content/home-cases";

/* Famous AI failures as an animated path: input → AI → output.
   Phase 1: the bad output lands. Phase 2: the missing check drops onto the path. Phase 3: the output turns safe. */

const PATHS: Record<Icon | "user" | "shield", string[]> = {
  image: ["M4 5h16v14H4z", "M4 16l5-5 4 4 3-3 4 4", "M15.5 8.5h.01"],
  db: ["M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z", "M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6", "M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"],
  search: ["M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z", "M20 20l-4.8-4.8"],
  bell: ["M6 16V11a6 6 0 0 1 12 0v5l2 2H4z", "M10 20a2 2 0 0 0 4 0"],
  chat: ["M4 5h16v11H9l-5 4z", "M8 9.5h8", "M8 12.5h5"],
  post: ["M4 10v4l11 5V5z", "M15 9a3 3 0 0 1 0 6", "M7 14l1.5 5"],
  user: ["M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M8.5 12l2.5 2.5 4.5-5"],
};
export function Ico({ n, size = 24 }: { n: keyof typeof PATHS; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[n].map((d) => <path key={d} d={d} />)}</svg>;
}

const T = [1100, 3300, 4700]; // when phases 1, 2, 3 start

function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => { setR(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  return r;
}

export default function CaseStage({ pick, onPick }: { pick: string; onPick: (id: string) => void }) {
  const cur: Case = CASES.find((c) => c.id === pick) ?? CASES[0];
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState(0);
  const [run, setRun] = useState(0);
  const [visible, setVisible] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(() => new Set([CASES[0].id]));
  const reduced = useReduced();

  useEffect(() => {
    const el = stage.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: .35 });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (reduced) { setPhase(3); return; }
    setPhase(0);
    const ids = T.map((t, i) => window.setTimeout(() => setPhase(i + 1), t));
    return () => ids.forEach(clearTimeout);
  }, [pick, run, visible, reduced]);

  useEffect(() => { setSeen((s) => (s.has(pick) ? s : new Set(s).add(pick))); }, [pick]);

  const idx = CASES.findIndex((c) => c.id === cur.id);
  const go = (d: number) => onPick(CASES[(idx + d + CASES.length) % CASES.length].id);

  return (
    <div className="cs">
      <div className="cs-tabs" role="tablist" aria-label="Pick a case">
        {CASES.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={c.id === cur.id} className={`cs-tab ${c.id === cur.id ? "on" : ""} ${seen.has(c.id) ? "seen" : ""}`} onClick={() => onPick(c.id)}>
            <span className="cs-ti"><Ico n={c.icon} size={22} /></span>
            <span className="cs-tt"><b>{c.name}</b><small>{c.when}</small></span>
          </button>
        ))}
      </div>

      <article className="cs-card" ref={stage} key={cur.id} data-phase={phase}>
        <header className="cs-head">
          <div>
            <h3>{cur.name}</h3>
            <p className="cs-loss">{cur.loss}</p>
          </div>
          <span className="cs-gate">Check {cur.gate + 1}: {GATES[cur.gate].t}</span>
        </header>

        {/* the animated diagram */}
        <div className="cs-stage" aria-hidden="true">
          <div className="cs-node in"><span className="cs-ic"><Ico n="user" /></span><small>Someone asks</small><p>“{cur.input}”</p></div>
          <div className="cs-wire w1"><i className="cs-pk" /></div>
          <div className="cs-node ai"><span className="cs-ic big"><Ico n={cur.icon} size={30} /></span><small>{cur.ai}</small></div>
          <div className="cs-wire w2">
            <i className="cs-pk" />
            <span className="cs-shield"><Ico n="shield" size={20} /><b>{cur.checkShort}</b></span>
          </div>
          <div className="cs-node out">
            <span className="cs-ic mark"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path className="x" d="M7 7l10 10M17 7L7 17" /><path className="v" d="M6 12.5l4 4 8-9" /></svg></span>
            <small>{phase >= 3 ? "With the check" : "What users got"}</small>
            <p className="bad">{cur.badOut}</p>
            <p className="ok">{cur.goodOut}</p>
          </div>
        </div>

        {/* the three steps, lit in sync with the diagram */}
        <ol className="cs-steps">
          <li className={`s bad ${phase >= 1 ? "lit" : ""}`}><span className="cs-n">1</span><div><h4>What went wrong</h4><p>{cur.bad}</p></div></li>
          <li className={`s chk ${phase >= 2 ? "lit" : ""}`}><span className="cs-n">2</span><div><h4>The missing check</h4><p>{cur.chk}</p></div></li>
          <li className={`s ok ${phase >= 3 ? "lit" : ""}`}><span className="cs-n">3</span><div><h4>What could have happened</h4><p>{cur.ok}</p></div></li>
        </ol>

        <footer className="cs-foot">
          <p className="cs-src">Sources: {cur.src.map(([l, u], i) => <span key={u}>{i > 0 && " · "}<a href={u} target="_blank" rel="noreferrer">{l} ↗</a></span>)}</p>
          <div className="cs-nav">
            <button type="button" className="cs-replay" onClick={() => setRun((r) => r + 1)}>↻ Replay</button>
            <button type="button" onClick={() => go(-1)} aria-label="Previous case">←</button>
            <span>{idx + 1} of {CASES.length}</span>
            <button type="button" onClick={() => go(1)} aria-label="Next case">→</button>
          </div>
        </footer>
      </article>
    </div>
  );
}
