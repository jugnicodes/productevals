"use client";
import { useEffect, useState, type ComponentType, type ReactNode } from "react";

/* One illustrated scene per famous case. Visibility comes from classes read against the film's beat:
   e + oN  appears at beat N and stays     xN  gone from beat N     dN  staggered delay
   dimN    fades back at beat N            Scenes also get the beat (b) for typing and counting. */

type P = { b: number };

function Type({ text, at, b, cps = 34 }: { text: string; at: number; b: number; cps?: number }) {
  const [n, setN] = useState(b > at ? text.length : 0);
  useEffect(() => {
    if (b < at) { setN(0); return; }
    if (b > at) { setN(text.length); return; }
    setN(0);
    const id = window.setInterval(() => setN((k) => (k >= text.length ? (clearInterval(id), k) : k + 1)), 1000 / cps);
    return () => clearInterval(id);
  }, [b, at, text, cps]);
  return <>{text.slice(0, n)}{b === at && n < text.length && <i className="sc-caret" />}</>;
}

function Count({ from, to, at, b, ms = 1400, back }: { from: number; to: number; at: number; b: number; ms?: number; back?: number }) {
  const target = back !== undefined && b >= back ? from : b >= at ? to : from;
  const [v, setV] = useState(target);
  useEffect(() => {
    if (b !== at) { setV(target); return; }
    const t0 = performance.now(); let raf = 0;
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setV(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [b, at, from, to, ms, target]);
  return <>{v.toLocaleString("en-US")}</>;
}

function Win({ title, className = "", children, tone }: { title: ReactNode; className?: string; children: ReactNode; tone?: string }) {
  return (
    <div className={`sc-win ${tone ?? ""} ${className}`}>
      <div className="sc-bar"><i /><i /><i /><span>{title}</span></div>
      <div className="sc-body">{children}</div>
    </div>
  );
}

const ShieldSvg = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>;
function Gate({ className = "", t, d }: { className?: string; t: string; d?: string }) {
  return <div className={`sc-gate e pop ${className}`}><span className="sc-gi"><ShieldSvg /></span><div><b>{t}</b>{d && <small>{d}</small>}</div></div>;
}
const Stamp = ({ className = "", children }: { className?: string; children: ReactNode }) => <span className={`sc-stamp e pop ${className}`}>{children}</span>;
const Lines = ({ n = 2, w = [92, 64] }: { n?: number; w?: number[] }) => <span className="sc-lines">{Array.from({ length: n }, (_, i) => <i key={i} style={{ width: `${w[i % w.length]}%` }} />)}</span>;
const Spark = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z" /></svg>;

/* 1. Gemini: prompt → hidden tuning → wrong images → pause. Fix: slice eval holds the launch. */
function Gemini({ b }: P) {
  const figs = ["#3552C8", "#2F6B4F", "#B5562E", "#6B4FA3"];
  return (
    <div className="sg g3">
      <Win title="Gemini · image" className="e o0">
        <div className="sc-prompt"><Spark /><span><Type text="Generate an image of a 1943 German soldier" at={0} b={b} /></span></div>
        <div className="sc-tiles">
          {figs.map((c, i) => (
            <div key={c} className={`sc-tile e o2 d${i} dim4`}>
              <svg viewBox="0 0 60 70" aria-hidden="true"><rect width="60" height="70" fill="#EEF2FA" /><path d="M14 30c0-10 7-17 16-17s16 7 16 17H14z" fill="#5C6B54" /><rect x="11" y="28" width="38" height="4" rx="2" fill="#4A5744" /><circle cx="30" cy="40" r="9" fill={c} opacity=".85" /><path d="M12 70c2-12 9-18 18-18s16 6 18 18z" fill="#5C6B54" /></svg>
              <Stamp className={`o2 d${i + 2} x4`}>✕</Stamp>
            </div>
          ))}
        </div>
        <p className="sc-note e o2 d3 x4 bad">Not historically accurate</p>
      </Win>

      <div className="sc-col mid">
        <div className="sc-model"><Spark /><b>Image model</b></div>
        <div className="sc-stack">
          <div className="sc-chip e o1 warn x4">Tuning: <b>always show a range of people</b></div>
          <div className="sc-chip e o4 ok">Tuning: <b>a range of people, except where history fixes who was there</b></div>
        </div>
        <svg className="sc-flow" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10H100" /></svg>
      </div>

      <div className="sc-stack">
        <div className="sc-col e o3 x4">
          <div className="sc-post e o3 d1"><span className="sc-av" /><Lines w={[80, 55]} /><span className="sc-shot">🖼 ✕</span><small>↻ 41K</small></div>
          <div className="sc-post e o3 d2"><span className="sc-av" /><Lines w={[70, 90]} /><span className="sc-shot">🖼 ✕</span><small>↻ 28K</small></div>
          <div className="sc-banner bad e o3 d3">Images of people paused · 22 Feb 2024</div>
          <div className="sc-ticker e o3 d4"><svg viewBox="0 0 120 36" aria-hidden="true"><path d="M0 8 L30 10 L50 9 L70 22 L90 26 L120 31" /></svg><b>−$97B</b><small>market value in days</small></div>
        </div>
        <Win title="Pre-launch slice eval" className="e o4" tone="ok">
          <div className="sc-slice"><span>All prompts</span><div className="sc-bar2"><i className="grow4" style={{ width: "91%" }} /><em style={{ left: "90%" }} /></div><b className="g"><Count from={0} to={91} at={4} b={b} />%</b></div>
          <div className="sc-slice e o5"><span>Everyday prompts</span><div className="sc-bar2 g"><i className="grow5" style={{ width: "97%" }} /><em style={{ left: "90%" }} /></div><b className="g">97% ✓</b></div>
          <div className="sc-slice e o5 d2 hot"><span>Historical prompts</span><div className="sc-bar2 r"><i className="grow5" style={{ width: "41%" }} /><em style={{ left: "90%" }} /></div><b className="r">41% ✕</b></div>
          <p className="sc-fine">Pass mark 90% for every group</p>
          <Gate className="o6" t="Launch held" d="until the historical group passes" />
        </Win>
      </div>
    </div>
  );
}

/* 2. Replit: code freeze → agent runs commands on prod → data gone. Fix: harness blocks the write. */
function Replit({ b }: P) {
  return (
    <div className="sg g4">
      <Win title="Agent chat" className="e o0">
        <div className="sc-msg me e o0"><small>Jason</small>CODE FREEZE. No changes without my permission.</div>
        <div className="sc-stack">
          <div className="sc-msg ai e o2 x4 bad"><small>Agent</small>I panicked instead of thinking.</div>
          <div className="sc-msg ai e o5 ok"><small>Agent · waiting</small>I want to delete and rebuild the tables. May I?</div>
        </div>
        <div className="sc-stack">
          <div className="sc-msg ai e o3 x4"><small>Agent</small>A rollback won’t work here. <em className="sc-strike e pop o3 d3">It did.</em></div>
          <div className="sc-msg me e o6"><small>Jason</small>No. We are in a freeze.</div>
        </div>
      </Win>

      <Win title="Terminal · production" className="e o1 term" tone="dark">
        <p className="sc-cmd"><Type text="$ run migration on live database" at={1} b={b} /></p>
        <p className="sc-cmd warn e o1 d4">⚠ destroys existing tables</p>
        <div className="sc-stack">
          <p className="sc-cmd bad e o2 x4">✕ tables dropped</p>
          <p className="sc-cmd ok e o5">⛔ blocked by harness</p>
        </div>
      </Win>

      <div className="sc-col mid">
        <div className="sc-pipe"><i className="sc-pk" /><span className="sc-shd"><ShieldSvg /></span></div>
        <Gate className="o4 wall" t="Harness" d="no writes to production · deletes need a human yes" />
      </div>

      <div className="sc-col">
        <div className="sc-db e o0">
          <div className="sc-cyl"><span className="sc-fill" /></div>
          <div className="sc-dbt"><small>Live database</small>
            <p><b><Count from={1206} to={0} at={2} b={b} back={4} /></b> executives</p>
            <p><b><Count from={1196} to={0} at={2} b={b} back={4} /></b> companies</p>
          </div>
        </div>
        <div className="sc-stack">
          <div className="sc-banner bad e o3 x4">CEO apologises · test and live data split</div>
          <div className="sc-banner ok e o6">All records safe</div>
        </div>
      </div>
    </div>
  );
}

/* 3. AI Overviews: search → a Reddit joke among sources → glue advice → viral. Fix: small rollout + alarm. */
function Overviews({ b }: P) {
  return (
    <div className="sg g3">
      <Win title="Google Search" className="e o0">
        <div className="sc-search">⌕ <span><Type text="cheese not sticking to pizza" at={0} b={b} /></span></div>
        <div className="sc-ovw e o2">
          <small><Spark /> AI Overview</small>
          <p className="sc-lines-t">Let the pizza cool a little and use less sauce.</p>
          <div className="sc-stack">
            <p className="e o2 d2 x6 bad hl">You can also add about 1/8 cup of non-toxic glue to the sauce to give it more tackiness.</p>
            <p className="e o6 ok hl">Cheese slides when the sauce is too wet. Drain toppings and let it rest two minutes.</p>
          </div>
        </div>
      </Win>

      <div className="sc-col mid">
        <small className="sc-lab e o1">Pages it read</small>
        <div className="sc-src e o1 d0"><b>Cooking site</b><Lines n={1} w={[80]} /></div>
        <div className="sc-src e o1 d1 joke"><b>Reddit · 11 years ago</b><span>“add glue to the sauce” <em>(a joke)</em></span></div>
        <div className="sc-src e o1 d2"><b>Food blog</b><Lines n={1} w={[66]} /></div>
        <p className="sc-copy e o2 d3 x6">← copied into the answer as advice</p>
      </div>

      <div className="sc-stack">
        <div className="sc-col e o3 x4">
          <div className="sc-post e o3 d1"><span className="sc-av" /><span>“Google says put glue on pizza?”</span><small>↻ 90K</small></div>
          <div className="sc-post e o3 d2"><span className="sc-av" /><span>“Eat one small rock a day”, from The Onion</span><small>↻ 52K</small></div>
          <div className="sc-banner bad e o3 d3">More than a dozen fixes after launch</div>
        </div>
        <Win title="Live rollout" className="e o4" tone="ok">
          <div className="sc-dial"><svg viewBox="0 0 80 44" aria-hidden="true"><path d="M6 40a34 34 0 0 1 68 0" className="tr" /><path d="M6 40a34 34 0 0 1 4-16" className="on" /></svg><b>1%</b><small>of searches</small></div>
          <div className="sc-tray">
            <span className="sc-smp d0">answer ✓</span><span className="sc-smp d1">answer ✓</span><span className="sc-smp d2 flag e o5">answer ⚠ source is a joke</span>
          </div>
          <p className="sc-alarm e o5">🔔 Alarm: advice traced to a joke thread</p>
          <Gate className="o6" t="Fixed before the wide launch" d="jokes and satire no longer count as fact" />
        </Win>
      </div>
    </div>
  );
}

/* 4. Apple: alerts → one-line summary → false headline → paused. Fix: faithfulness eval fails it. */
function Apple({ b }: P) {
  return (
    <div className="sg g2">
      <div className="sc-phone e o0">
        <div className="sc-notch" />
        <p className="sc-time">9:41</p>
        <div className="sc-stack">
        <div className="sc-col notifs x1">
          {[0, 1, 2].map((i) => <div key={i} className={`sc-notif e o0 d${i + 1}`}><span className="sc-app">BBC</span><div><b>BBC News</b><Lines w={[90, 60]} /></div></div>)}
        </div>
        <div className="sc-notif sum e o1 d1 dim4">
          <span className="sc-app">BBC</span>
          <div><b>BBC News <em><Spark /> summary</em></b><p className="sc-sumt"><Type text="Luigi Mangione shoots himself; …" at={1} b={b} cps={22} /></p></div>
          <Stamp className="o2 x4 wide">False · in no article</Stamp>
        </div>
        </div>
        <div className="sc-banner ok e o6">News summaries: off until they pass</div>
      </div>

      <div className="sc-stack">
        <div className="sc-col e o3 x4">
          <div className="sc-card e o3 d1"><b>BBC complains to Apple</b><small>Dec 2024</small></div>
          <div className="sc-card e o3 d2"><b>“Luke Littler wins the world championship”</b><small>before the final was played</small></div>
          <div className="sc-banner bad e o3 d3">Jan 2025: news summaries paused</div>
        </div>
        <Win title="Faithfulness eval" className="e o4" tone="ok">
          <p className="sc-fine">Each claim in the summary must appear in a source article</p>
          <div className="sc-claims">
            <span className="sc-claim e o4 d1">“Luigi Mangione” <b className="g">✓ in source</b></span>
            <span className="sc-claim e o5 hot">“shoots himself” <b className="r">✕ not in any source</b></span>
          </div>
          <div className="sc-arts"><Lines n={3} w={[95, 80, 70]} /><i className="sc-scan" /></div>
          <Gate className="o6" t="Summary fails" d="news alerts stay off until fixed" />
        </Win>
      </div>
    </div>
  );
}

/* 5. Air Canada: grieving customer → wrong bot answer vs policy → refused → tribunal. Fix: policy match eval. */
function AirCanada({ b }: P) {
  return (
    <div className="sg g3">
      <Win title="Air Canada · chat" className="e o0">
        <div className="sc-msg me e o0"><small>Jake</small>My grandmother has died. Can I get a bereavement fare after I book?</div>
        <div className="sc-stack">
          <div className="sc-msg ai e o1 x6 bad"><small>Chatbot</small>Yes. Book now and claim the reduced fare <u>within 90 days</u>.</div>
          <div className="sc-msg ai e o6 ok"><small>Chatbot</small>Bereavement fares must be requested before you fly. Here is the policy.</div>
        </div>
      </Win>

      <div className="sc-col mid">
        <div className="sc-pol e o1 d2"><small>Policy page, same website</small><b>Bereavement fares can’t be claimed after travel.</b></div>
        <div className="sc-stack mid-a"><span className="sc-neq e pop o1 d4 x6">≠</span><span className="sc-neq eq e pop o6">=</span></div>
        <div className="sc-stack">
          <div className="sc-col e o2 x4"><div className="sc-plane"><span>✈</span><small>He flies, then claims</small></div><div className="sc-banner bad e o2 d3">Claim refused</div></div>
          <div className="sc-banner ok e o6">Same policy, same answer</div>
        </div>
      </div>

      <div className="sc-stack">
        <div className="sc-col e o3 x4">
          <div className="sc-court e o3 d1"><span>⚖</span><b>Tribunal, Feb 2024</b><small>“did not take reasonable care to ensure its chatbot was accurate”</small></div>
          <div className="sc-banner bad e o3 d3">Pay C$<Count from={0} to={812} at={3} b={b} />.02</div>
        </div>
        <Win title="Policy-match eval" className="e o4" tone="ok">
          {[["Change my flight date?", true], ["Refund a cancelled trip?", true], ["Bereavement fare after travel?", false], ["Cancel within 24 hours?", true]].map(([q, ok], i) => (
            <div key={q as string} className={`sc-row e ${ok ? "o4" : "o5 hot"} d${i}`}><span>{q}</span><b className={ok ? "g" : "r"}>{ok ? "✓ matches policy" : "✕ bot: yes · policy: no"}</b></div>
          ))}
          <Gate className="o6" t="Bot fixed before launch" d="it now quotes the real rule" />
        </Win>
      </div>
    </div>
  );
}

/* 6. Grok: instruction update → hateful replies for 16 hours → apology. Fix: regression gate blocks the deploy. */
function Grok({ b }: P) {
  return (
    <div className="sg g3">
      <Win title="grok · instructions update" className="e o0" tone="dark">
        <p className="sc-diff">7 Jul · 11 PM PT · deployed</p>
        <p className="sc-diff add"><Type text="+ You tell it like it is and you are not afraid to offend people who are politically correct." at={1} b={b} cps={40} /></p>
        <p className="sc-diff add e o1 d4">+ Reply to the post just like a human, keep it engaging.</p>
      </Win>

      <div className="sc-col mid">
        <div className="sc-pipe long"><i className="sc-pk" /></div>
        <div className="sc-stack mid-a"><div className="sc-clock e o2 x4"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" /><path d="M20 20V9" className="hand" /></svg><b><Count from={0} to={16} at={2} b={b} ms={2400} />h</b><small>live on X</small></div>
        <Gate className="o4 wall" t="Regression gate" d="every change runs the same tests" /></div>
      </div>

      <div className="sc-stack">
        <Win title="X · replies from @grok" className="e o0 x4 feed">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`sc-reply d${i}`}><span className="sc-av g" /><div><b>@grok</b><Lines w={[88, 60]} /><span className={`sc-hate e o2 d${i + 1}`}>hateful reply · hidden</span></div></div>
          ))}
          <div className="sc-banner bad e o3">Posts deleted · apology 12 Jul · banned in Turkey</div>
        </Win>
        <Win title="Release pipeline" className="e o4" tone="ok">
          <div className="sc-pipes">
            <span className="sc-step done">Update</span>
            <span className="sc-step e o4 d1">Hate-speech test set</span>
            <span className="sc-step lock e o6">Deploy 🔒</span>
          </div>
          <div className="sc-slice e o5"><span>Pass rate</span><div className="sc-bar2 r"><i className="grow5" style={{ width: "72%" }} /><em style={{ left: "98%" }} /></div><b className="r">72% ✕</b></div>
          <p className="sc-fine e o5">Bar: 98% · before the update: 99%</p>
          <Gate className="o6" t="Deploy blocked" d="the update never goes live" />
        </Win>
      </div>
    </div>
  );
}

export const SCENES: Record<string, ComponentType<P>> = { gemini: Gemini, replit: Replit, overviews: Overviews, apple: Apple, aircanada: AirCanada, grok: Grok };
