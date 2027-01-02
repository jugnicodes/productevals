"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CASES, GATES, LOOP, QUOTES, RESEARCH } from "@/content/home-cases";
import CaseStage, { Ico } from "./CaseStage";
import BandFx from "./BandFx";
import Hi from "./Hi";
import "./home.css";

/* Home page below the hero: concept blocks, four checks, 19 real failures, research, quotes, the loop. */

const Arrow = ({ cls = "hm-ar" }: { cls?: string }) => (
  <svg className={cls} viewBox="0 0 40 20" aria-hidden="true"><path d="M1 10H32" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" fill="none" /><path d="M30 4l8 6-8 6z" fill="currentColor" /></svg>
);

/* ---------- concept scenes (animate once the card scrolls into view) ---------- */
function SceneAverage() {
  // One headline score splits into slices; the rare, risky slice is the one that fails.
  const rows: [string, number, boolean][] = [["Simple requests", 98, false], ["Multi-step tasks", 92, false], ["Rare but risky", 54, true]];
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      <rect x="6" y="44" width="84" height="62" rx="10" style={{ fill: "#1E2A44" }} />
      <text x="48" y="64" textAnchor="middle" className="t-s inv">Overall</text>
      <text x="48" y="90" textAnchor="middle" className="t-n inv" style={{ fontSize: 22 }}>94%</text>
      {rows.map(([l, v, bad], i) => {
        const y = 22 + i * 46;
        return (
          <g key={l}>
            <path d={`M90 75 C104 75 104 ${y + 6} 118 ${y + 6}`} fill="none" stroke={bad ? "#A8323E" : "#B9B0A0"} strokeWidth={bad ? 2 : 1.5} strokeDasharray={bad ? "none" : "3 3"} className="pop" style={{ animationDelay: `${.3 + i * .25}s` }} />
            {bad && <rect x="114" y={y - 12} width="182" height="31" rx="8" fill="rgba(168,50,62,.07)" stroke="#A8323E" strokeDasharray="4 3" className="pop" style={{ animationDelay: "1.6s" }} />}
            <text x="124" y={y + 2} className={`t-s b ${bad ? "bad" : ""}`}>{l}</text>
            <text x="288" y={y + 2} textAnchor="end" className={`t-s b ${bad ? "bad" : "ok"}`}>{v}%</text>
            <rect x="124" y={y + 8} width="164" height="8" rx="4" className="trk" />
            <rect x="124" y={y + 8} width={164 * v / 100} height="8" rx="4" className={`bar ${bad ? "bad" : "ok"}`} style={{ animationDelay: `${.5 + i * .3}s` }} />
          </g>
        );
      })}
      <text x="48" y="124" textAnchor="middle" className="t-s mut pop" style={{ animationDelay: "1.9s" }}>looks fine</text>
      <text x="205" y="148" textAnchor="middle" className="t-s b bad pop" style={{ animationDelay: "1.9s" }}>the average hides this</text>
    </svg>
  );
}
function SceneTags() {
  const bins = ["Ignored a limit", "Made it up", "Wrong intent"];
  const dots = [0, 1, 0, 2, 1, 0, 2, 0, 1];
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      {dots.map((b, i) => (
        <circle key={i} r="6" cx={40 + b * 110} cy={88 - (dots.slice(0, i).filter((x) => x === b).length) * 14} className={`dot f${b}`} style={{ animationDelay: `${.2 + i * .18}s` }} />
      ))}
      {bins.map((l, i) => (
        <g key={l}>
          <rect x={6 + i * 100} y="100" width="88" height="40" rx="8" className={`bin f${i}`} />
          <text x={50 + i * 100} y="124" textAnchor="middle" className="t-s b">{l}</text>
        </g>
      ))}
    </svg>
  );
}
function SceneMetric() {
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      <rect x="20" y="18" width="260" height="34" rx="10" className="card-b" />
      <text x="150" y="40" textAnchor="middle" className="t-s b">Fail if the answer breaks the rule</text>
      <text x="150" y="82" textAnchor="middle" className="t-n pop" style={{ animationDelay: ".4s" }}>Right answers</text>
      <rect x="60" y="92" width="180" height="3" rx="1.5" className="line grow" style={{ animationDelay: ".8s" }} />
      <text x="150" y="122" textAnchor="middle" className="t-n pop" style={{ animationDelay: "1.1s" }}>Cases the rule applies to</text>
      <text x="150" y="144" textAnchor="middle" className="t-s pop mut" style={{ animationDelay: "1.5s" }}>not every case</text>
    </svg>
  );
}
function SceneJudge() {
  const h = [1, 0, 1, 1, 0, 1, 1, 0];
  const j = [1, 0, 1, 0, 0, 1, 1, 0];
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      <text x="14" y="38" className="t-s b">People</text>
      <text x="14" y="98" className="t-s b">LLM judge</text>
      {h.map((v, i) => (
        <g key={i}>
          <circle cx={108 + i * 24} cy="34" r="9" className={`mk ${v ? "ok" : "bad"} pop`} style={{ animationDelay: `${.1 + i * .08}s` }} />
          <line x1={108 + i * 24} y1="46" x2={108 + i * 24} y2="82" className={`link ${h[i] === j[i] ? "ok" : "bad"} grow-y`} style={{ animationDelay: `${1 + i * .1}s` }} />
          <circle cx={108 + i * 24} cy="94" r="9" className={`mk ${j[i] ? "ok" : "bad"} pop`} style={{ animationDelay: `${.5 + i * .08}s` }} />
        </g>
      ))}
      <text x="150" y="136" textAnchor="middle" className="t-s b pop" style={{ animationDelay: "2s" }}>7 of 8 agree. Check the one that doesn’t.</text>
    </svg>
  );
}
function SceneGate() {
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      <path d="M20 66 H150" className="road" />
      <path d="M170 66 H280" className="road ok" />
      <path d="M160 76 C160 110 200 118 280 118" className="road bad" />
      <rect x="146" y="38" width="26" height="56" rx="6" className="gate-r" />
      <text x="159" y="30" textAnchor="middle" className="t-s b">Gate</text>
      <text x="280" y="56" textAnchor="end" className="t-s b ok">Ship</text>
      <text x="280" y="140" textAnchor="end" className="t-s b bad">Hold</text>
      {[0, 1, 2, 3].map((i) => <circle key={i} r="7" className={`pk ${i === 2 ? "bad" : "ok"}`} style={{ offsetPath: i === 2 ? "path('M20 66 H159 C160 110 200 118 272 118')" : "path('M20 66 H272')", animationDelay: `${i * 1.1}s` } as React.CSSProperties} />)}
    </svg>
  );
}
function SceneLoop() {
  const pts: [number, number][] = [[150, 22], [232, 75], [150, 128], [68, 75]];
  return (
    <svg viewBox="0 0 300 150" className="hm-sc" aria-hidden="true">
      <ellipse cx="150" cy="75" rx="82" ry="53" className="ring" />
      <circle r="6" className="orbit" style={{ offsetPath: "path('M150 22 A82 53 0 1 1 149.9 22')" } as React.CSSProperties} />
      {LOOP.map((s, i) => (
        <g key={s.t} className="pop" style={{ animationDelay: `${.2 + i * .25}s` }}>
          <rect x={pts[i][0] - 62} y={pts[i][1] - 13} width="124" height="26" rx="13" className="node" />
          <text x={pts[i][0]} y={pts[i][1] + 4} textAnchor="middle" className="t-s b inv">{s.t}</text>
        </g>
      ))}
    </svg>
  );
}

const CONCEPTS = [
  { q: "Does a high score mean it works?", d: "An [r:average hides] the group that fails. Split results [m:by type of request] and read each one.", S: SceneAverage },
  { q: "What kind of mistake is it?", d: "Read the failures and give each [u:a tag]. Tags group into [m:a few families] you can fix.", S: SceneTags },
  { q: "What counts as wrong?", d: "[m:One rule anyone applies the same way.] Then a [b:metric] built on it.", S: SceneMetric },
  { q: "Can an LLM grade it?", d: "A judge is [u:a prompt plus your rule]. Trust it [m:once it agrees with people].", S: SceneJudge },
  { q: "Ship, canary or hold?", d: "Every release passes [m:the same gate]. [r:One failing group] can hold it.", S: SceneGate },
  { q: "Is it still good live?", d: "Sample [u:real answers]. Every new failure [m:becomes a test].", S: SceneLoop },
];

export default function HomeBlocks() {
  const root = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState(CASES[0].id);

  useEffect(() => {
    const els = root.current?.querySelectorAll(".hm-io");
    if (!els) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: .25 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const openCase = (id: string) => {
    setPick(id);
    requestAnimationFrame(() => document.getElementById("cases")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="hm" ref={root}>
      {/* 3. Famous cases */}
      <section className="hm-band hm-sand" id="cases">
        <BandFx kind="flow" />
        <div className="hm-head">
          <h2>Six famous AI failures, and the check that could have caught each</h2>
          <p><Hi t="Watch each one [r:break], then watch the check [g:stop it]." /></p>
        </div>
        <CaseStage pick={pick} onPick={setPick} />
        <details className="hm-note">
          <summary>How to read these</summary>
          <ul>
            <li><Hi t="The first half of each story [b:comes from the sources]." /> The “How robust evals could have captured this?” half is <span className="hl-m">our illustration</span>, and its scores are made up to show how the check works. Sources report the failures, not that an eval would have prevented them.</li>
            <li>Share-price drops are what the market did after the failure. Other news can move a share price too.</li>
            <li>Air Canada’s bad advice was in 2022. The ruling came in 2024.</li>
          </ul>
        </details>
      </section>

      {/* 4. Research */}
      <section className="hm-band hm-blue">
        <BandFx kind="rise" />
        <div className="hm-head">
          <h2>Why this matters more every year</h2>
          <p><Hi t="AI is moving from [u:answering] to [m:acting]. The same mistake now [r:costs more]." /></p>
        </div>
        <ul className="hm-why">
          {RESEARCH.map((r, i) => (
            <li key={r.num} className="hm-io" style={{ transitionDelay: `${(i % 4) * .08}s` }}>
              <span className="hm-num">{r.num}</span>
              <p><Hi t={r.t} /></p>
              <a className="hm-src" href={r.src[1]} target="_blank" rel="noreferrer">{r.src[0]}</a>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Quotes */}
      <section className="hm-band hm-navy">
        <BandFx kind="log" dark />
        <div className="hm-head">
          <h2>What AI companies say about evals</h2>
          <p><Hi t="OpenAI, Anthropic and Google have each admitted [m:their own tests missed a problem]. An independent report warns [u:a passed test is not proof]." /></p>
        </div>
        <ul className="hm-quotes">
          {QUOTES.map((q) => (
            <li key={q.url} className="hm-io">
              <span className="hm-who">{q.who}</span>
              <blockquote>{q.q}</blockquote>
              <a href={q.url} target="_blank" rel="noreferrer">{q.t} ↗</a>
            </li>
          ))}
        </ul>
      </section>

      {/* 1. Concept blocks */}
      <section className="hm-band hm-blue" id="how">
        <BandFx kind="graph" />
        <div className="hm-head">
          <h2>Evals, one block at a time</h2>
          <p><Hi t="[b:Six ideas] behind every eval that [m:catches real failures], for any AI product." /></p>
        </div>
        <div className="hm-grid3">
          {CONCEPTS.map(({ q, d, S }) => (
            <article key={q} className="hm-card hm-io">
              <div className="hm-art"><S /></div>
              <div className="hm-cbody">
                <h3>{q}</h3>
                <p><Hi t={d} /></p>
              </div>
            </article>
          ))}
        </div>
        <div className="hm-cta"><Link className="hm-btn" href="/play">Play Ask Ecomz <span className="hm-btn-ar" aria-hidden="true">→</span></Link><span><Hi t="[g:No sign-up.] About [u:20 minutes] a step." /></span></div>
      </section>

      {/* 6. The loop + CTA */}
      <section className="hm-band hm-gold">
        <BandFx kind="orbit" />
        <div className="hm-head">
          <h2>Every failure becomes a test</h2>
          <p><Hi t="That is [m:the whole habit]. Ask Ecomz walks you through it on [u:one real shopping app]." /></p>
        </div>
        <div className="hm-loop hm-io">
          {LOOP.map((s, i) => (
            <div key={s.t} className="hm-gwrap">
              {i > 0 && <Arrow />}
              <div className="hm-lstep" style={{ animationDelay: `${i * .15}s` }}><span className="hm-gn">{i + 1}</span><b>{s.t}</b><span><Hi t={s.d} /></span></div>
            </div>
          ))}
        </div>
        <div className="hm-cta"><Link className="hm-btn dark" href="/play">Start Step 1 <span className="hm-btn-ar" aria-hidden="true">→</span></Link></div>
      </section>
      {/* 2. Four checks */}
      <section className="hm-band hm-blue">
        <BandFx kind="gates" />
        <div className="hm-head">
          <h2>Four checks between the AI and the public</h2>
          <p><Hi t="The failures above [u:did not need a smarter model]. They needed [m:one of these]. Tap a case to see it again." /></p>
        </div>
        <div className="hm-gates hm-io">
          {GATES.map((g, i) => (
            <div key={g.t} className="hm-gwrap">
              {i > 0 && <Arrow />}
              <div className="hm-gate" style={{ animationDelay: `${i * .15}s` }}>
                <span className="hm-gn">{i + 1}</span>
                <b>{g.t}</b>
                <span className="hm-gd"><Hi t={g.d} /></span>
                <span className="hm-gc">
                  {CASES.filter((c) => c.gate === i).map((c) => <button key={c.id} type="button" onClick={() => openCase(c.id)}><Ico n={c.icon} size={16} />{c.name}</button>)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
