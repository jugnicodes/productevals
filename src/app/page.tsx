import Link from "next/link";
import Icon from "@/components/Icon";
import { PublicHeader, PublicFooter } from "@/components/public/PublicHeader";
import TypedTerminal from "@/components/public/TypedTerminal";
import HeroStream from "@/components/public/HeroStream";
import WaitlistForm from "@/components/public/WaitlistForm";
import { CATALOG, STATIONS } from "@/content/catalog";

const DATASETS = ["AMAZON BERKELEY OBJECTS", "OPEN FOOD FACTS", "CUAD CONTRACTS", "TAU-BENCH", "SPIDER", "CORD V2", "WIKIBOOKS COOKBOOK", "BITEXT SUPPORT", "AMAZON REVIEWS 2023"];

const FAQ: [string, string][] = [
  ["Is it really free to start?", "Yes. Four complete case labs with all ten stations, two solved cases with video, every dataset and three ready-made judges are free, forever. Pro adds all ten cases, Build Studio and mentor time."],
  ["Do I need to code?", "No. Every lab runs in the browser. You'll learn which failures belong to code checks, AI judges or human review, so you can lead quality alongside engineers. A product engineer track comes next."],
  ["What's the difference between model evals and product evals?", "Model evals test isolated prompts, JSON format or benchmarks. Product evals measure whether the whole experience works for real users on messy inputs, across tools, subjective quality, latency, cost and trust, and they end in a Ship, Canary or Hold call. Every lab shows you both."],
  ["Is the data real?", "Yes. Cases are built on open datasets such as Amazon Berkeley Objects, Open Food Facts, CUAD and tau-bench. Failures are planted at known rates on top of real records, so the answer key is exact. Every trace shows its source and license."],
  ["How are Claude tokens handled?", "Each plan has a monthly allowance shown as a meter. You see the estimated cost before every run and warnings at 50%, 80% and 100%. Labs that don't need Claude keep working."],
  ["Who answers my doubts?", "An expert mentor, from one inbox, within 48 hours. Your doubt carries its context automatically: the case, station, trace and your draft."],
  ["Can I get a refund?", "Pro starts with a 7-day free trial, and you can ask for a refund within 14 days of any charge."],
];

const ROAD: [string, string, string][] = [["01", "Trace", "real input, real output"], ["02", "Label", "failure type, severity"], ["03", "Judge", "calibrated on your labels"], ["04", "Gate", "thresholds by slice"], ["05", "Ship", "or canary"]];
const TICKER = "Founding beta open / discount for life / small cohorts / live launch reviews / four cases free";

export default function Landing() {
  return (
    <div style={{ background: "var(--paper)" }}>
      <div className="lp-ticker" aria-label="Founding beta open, discount for life, small cohorts, live launch reviews, four cases free">
        <div aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <span key={i}>{TICKER.split(" / ").map((t, j) => <span key={j}>{j > 0 && <i>/</i>}{t}</span>)}</span>)}</div>
      </div>
      <PublicHeader />
      <div className="lp-ruler" aria-hidden="true" />
      <main>
        <section className="lp-hero bp">
          <div className="lp-art"><HeroStream /></div>
          <div className="lp-words">
            <Link className="lp-pill rise" href="/cases">All your evals, one lab <u>Try the first case</u> <Icon name="arrow" size={12} /></Link>
            <span className="lp-tag">We teach product evals, not model evals.</span>
            <h1 className="lp-h1 rise" style={{ animationDelay: ".08s" }}>Your pass rate says <span className="hl">94%</span>. Your product says <span className="hl rd">block the launch</span>.</h1>
            <p className="lp-lede rise" style={{ animationDelay: ".16s" }}>Learn AI evals by doing them: read real traces, label failures, calibrate a judge and make a ship call you can defend.</p>
            <div className="row wrap rise" style={{ gap: 22, justifyContent: "center", marginTop: 6, animationDelay: ".24s" }}>
              <a className="btn acc cb" href="#join">Join the founding beta</a>
              <Link className="btn alt cb" href="/cases/listing/s/1">Try station 1, no sign-up</Link>
            </div>
            <div className="cb lp-term-wrap">
              <TypedTerminal />
            </div>
          </div>
        </section>

        <section className="lp-glance">
          <div className="lp-center"><span className="lbl">The course at a glance</span></div>
          <div className="lp-glance-row">
            {[["case labs, easy to advanced", "10"], ["real traces in every case", "100–240"], ["stations, same at every rung", "10"], ["mentor reply target", "48 h"]].map(([l, n]) => (
              <div key={l}><span className="mono lp-glance-l">{l}</span><span className="mono lp-glance-n">{n}</span></div>
            ))}
          </div>
        </section>

        <div className="lp-center lp-data-l"><span className="lbl">Built on open, real data</span></div>
        <div className="marq" aria-label="Built on open, real data">
          <div aria-hidden="true">{[...DATASETS, ...DATASETS].map((d, i) => <span key={i}>{d} <i>/</i></span>)}</div>
        </div>

        <section className="lp-sec" id="gap" style={{ borderTop: 0 }}>
          <div className="lp-wrap row wrap" style={{ gap: 48, alignItems: "flex-start" }}>
            <div className="col g16" style={{ flex: "1 1 360px" }}>
              <span className="lbl">The gap</span>
              <h2 style={{ fontSize: 40 }}>A healthy dashboard hides the failures users feel.</h2>
              <p className="mut" style={{ fontSize: 17 }}>In the hero case, format checks pass while whole slices of listings are wrong. The average is fine. The people on the bad slice are not.</p>
            </div>
            <div className="card pad col g24" style={{ flex: "1 1 520px" }}>
              {[["Used items, dim photos", 46], ["Listings over $100", 38], ["Multi-color products", 21]].map(([s, v]) => (
                <div key={s as string} className="col g8">
                  <b>{s}</b>
                  <div className="slicebar"><span className="mut">Dashboard</span><div className="bar"><i className="ink" style={{ width: "6%" }} /></div><span className="mono xs">6%</span></div>
                  <div className="slicebar"><span className="mut">Product eval</span><div className="bar"><i className="bad" style={{ width: `${v}%` }} /></div><span className="mono xs" style={{ color: "var(--bad-ink)" }}>{v}%</span></div>
                </div>
              ))}
              <span className="hint">Failure rate by slice on the 60-trace labeled queue, Photo to listing case.</span>
            </div>
          </div>
        </section>

        <section className="lp-sec" id="how">
          <div className="lp-wrap col g24">
            <div className="col g8"><span className="lbl">How it works</span><h2 style={{ fontSize: 40 }}>Break, evaluate, calibrate, ship.</h2><p className="mut" style={{ fontSize: 17 }}>Theory arrives only when a failure makes it needed.</p></div>
            <div className="cells">
              {[["01", "Break", "Run ugly, real inputs through a working product before any theory."], ["02", "Evaluate", "Label traces, name failure types and write the rubric a judge can follow."], ["03", "Calibrate", "Build an LLM judge and check it against your own labels, not its vibes."], ["04", "Ship", "Set release gates and make a Ship, Canary or Hold call you can defend."]].map(([n, t, d]) => (
                <div className="cell col g8" key={n}><span className="num">{n}</span><h3 style={{ fontSize: 24 }}>{t}</h3><p className="mut">{d}</p></div>
              ))}
            </div>
            <details className="card pad-s">
              <summary style={{ cursor: "pointer", fontWeight: 600 }}>The ten stations every case runs through</summary>
              <ol className="grid g3" style={{ margin: "14px 0 0", paddingLeft: 20, gap: 8 }}>
                {STATIONS.map((s) => <li key={s.n}><b>{s.title}.</b> <span className="mut">{s.verb}.</span></li>)}
              </ol>
            </details>
            <div className="lp-road-scroll" style={{ marginTop: 16 }}>
              <div className="lp-road" role="img" aria-label="Trace, then label, then judge, then gate; the gate leads to ship or canary, or to hold, fix, re-run.">
                <svg width="1120" height="260" viewBox="0 0 1120 260" aria-hidden="true">
                  <g fill="none" strokeWidth="1.4" strokeDasharray="6 10">
                    <path className="ring" d="M150 105 H242" stroke="#8A8F99" /><path className="ring" d="M392 105 H484" stroke="#8A8F99" /><path className="ring" d="M634 105 H726" stroke="#8A8F99" />
                    <path className="ring" d="M876 105 H968" stroke="#3346D3" /><path className="ring" d="M876 105 C922 105 922 200 968 200" stroke="#C23B16" />
                  </g>
                </svg>
                {[0, 2, 4].map((d) => <i key={d} className="pk" style={{ offsetPath: "path('M0 105 H968')", animationDelay: `-${d}s` } as React.CSSProperties} />)}
                <i className="pk rd" style={{ offsetPath: "path('M0 105 H876 C922 105 922 200 968 200')", animationDelay: "-1s" } as React.CSSProperties} />
                {ROAD.map(([n, t, d], i) => <div key={n} className="cb lp-node" style={{ left: i * 242, top: 69 }}><span className="mono">{n}</span><b>{t}</b><span className="mut">{d}</span></div>)}
                <div className="cb lp-node hold" style={{ left: 968, top: 164 }}><span className="mono">05b</span><b>Hold</b><span className="mut">fix, re-run, regress</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap col g24">
            <div className="col g8"><span className="lbl">What you'll be able to do</span><h2 style={{ fontSize: 40 }}>Five PM skills, practiced until they're habit.</h2><p className="mut" style={{ fontSize: 17 }}>No code needed. Every skill is shown per station, from evidence, never from page views.</p></div>
            <div className="cells">
              {[
                ["01", "Evals as the living spec", "Stations 1 to 3. Evals are the spec and iteration engine, not post-launch QA."],
                ["02", "Error analysis on real traces", "Stations 4 and 5. Separate catalog gaps from hallucinations and UX friction before anyone touches a prompt."],
                ["03", "Building and calibrating judges", "Station 6. Catch the judge with 88% agreement that misses 40% of real failures."],
                ["04", "Human-in-the-loop design", "Station 9 and the HITL lab. Confidence gates, escalation, reviewer guidelines, golden sets."],
                ["05", "Launch and roadmap calls", "Stations 7, 8 and 10. Weigh slices, friction, latency and cost into one call."],
                ["06", "A mentor on every trace", "Doubts carry their context and get answered within 48 hours. Pro includes a call a month."],
              ].map(([n, t, d]) => <div className="cell col g8" key={n}><span className="num">{n}</span><h3>{t}</h3><p className="mut small">{d}</p></div>)}
            </div>
          </div>
        </section>

        <section className="lp-sec" id="cases">
          <div className="lp-wrap col g24">
            <div className="row wrap between" style={{ alignItems: "flex-end" }}>
              <div className="col g8"><span className="lbl">Ten cases</span><h2 style={{ fontSize: 40 }}>Easy to advanced. Four free.</h2></div>
              <Link className="btn alt" href="/cases">See the catalog</Link>
            </div>
            <div className="grid g4c">
              {CATALOG.map((c) => (
                <Link key={c.id} href={`/cases/${c.id}`} className="card lp-case" style={c.hero ? { borderColor: "var(--ink)" } : undefined}>
                  <div className="row between"><span className="mono xs mut">CASE {String(c.num).padStart(2, "0")}</span><span className={`chip ${c.plan === "free" ? "free" : "pro"}`}>{c.plan === "free" ? "Free" : "Pro"}</span></div>
                  <h3>{c.title}</h3>
                  <p className="mut small">{c.tagline}</p>
                  <div className="row wrap" style={{ marginTop: "auto", gap: 6 }}><span className="chip">{c.level}</span>{c.hero && <span className="chip ink">Hero case</span>}{c.solved && <span className="chip good">Solved</span>}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap row wrap" style={{ gap: 32, alignItems: "stretch" }}>
            <div className="card pad col g16" style={{ flex: "1 1 460px" }}>
              <span className="lbl">Watch an expert first</span>
              <h3 style={{ fontSize: 26 }}>Predict, then reveal.</h3>
              <p className="mut">Solved cases show every step an expert took, with a video per station. You commit to a prediction before each reveal, so you learn the judgment, not the answer.</p>
              <div className="panel col g8" style={{ padding: 16 }}>
                <span className="mono xs mut">STATION 6 · YOUR PREDICTION</span>
                <b>The judge agrees with the human labels 88% of the time. Can it gate the launch?</b>
                <div className="row wrap" style={{ gap: 8 }}><span className="chip">Yes, 88% is high</span><span className="chip ok">Check recall on real failures first</span></div>
                <span className="small mut">Revealed after you answer: it caught only 11 of 17 failures.</span>
              </div>
              <Link className="btn alt" href="/solved" style={{ alignSelf: "flex-start" }}>See solved cases</Link>
            </div>
            <div className="card pad col g16" style={{ flex: "1 1 460px" }}>
              <span className="lbl">Never stuck alone</span>
              <h3 style={{ fontSize: 26 }}>A mentor on every trace.</h3>
              <p className="mut">Press "Ask a mentor" on any trace, station or solved step. Your doubt carries the case, the trace and your draft, and similar answered doubts show first.</p>
              <div className="col g8">
                <div className="bubble me small">Is a creased dust jacket a condition failure or a photo-quality issue?</div>
                <div className="bubble mentor small">Both are real, but the owner differs. The model graded "Like New" from a dim photo: that's an invented condition grade. Classify the root cause before anyone tunes a prompt.</div>
              </div>
              <span className="hint">Replies within 48 hours. Pro includes one 30-minute call a month.</span>
            </div>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap col g24">
            <div className="col g8"><span className="lbl">Pricing</span><h2 style={{ fontSize: 40 }}>Free teaches the method. Pro sells depth.</h2></div>
            <div className="grid g3">
              <div className="card pad col g8"><span className="lbl">Free</span><span className="num-xl">$0</span><p className="mut small">4 complete cases, 2 solved cases, all datasets, 3 judges, 3 doubts a month, streaks and portfolio.</p><Link className="btn alt" href="/signup" style={{ marginTop: "auto" }}>Start free</Link></div>
              <div className="card pad col g8 ink"><span className="lbl">Pro</span><span className="num-xl">$29<span className="mut" style={{ fontSize: 16, fontWeight: 500 }}> / month</span></span><p className="mut small">All 10 cases, Build Studio with Claude, ≈ $6 of model spend a month, unlimited doubts, a mentor call a month, certificate. Or $249 a year.</p><Link className="btn acc" href="/pricing" style={{ marginTop: "auto" }}>Start a 7-day trial</Link></div>
              <div className="card pad col g8"><span className="lbl">Team</span><span className="num-xl">$199<span className="mut" style={{ fontSize: 16, fontWeight: 500 }}> / seat / yr</span></span><p className="mut small">For managers training 5 to 50 people. Shared cohort, pooled tokens, team progress report.</p><Link className="btn alt" href="/pricing" style={{ marginTop: "auto" }}>Learn more</Link></div>
            </div>
          </div>
        </section>

        <section className="lp-sec">
          <div className="lp-wrap col g16" style={{ maxWidth: 900 }}>
            <span className="lbl">FAQ</span><h2 style={{ fontSize: 40 }}>Frequently asked questions</h2>
            <div>{FAQ.map(([q, a]) => <details className="fq" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
        </section>

        <section className="lp-sec dots" id="join">
          <div className="lp-wrap row wrap" style={{ gap: 48, alignItems: "flex-start" }}>
            <div className="col g16" style={{ flex: "1 1 420px" }}>
              <span className="lbl">Founding beta</span>
              <h2 style={{ fontSize: 44 }}>Start on the hero case, at a price that stays.</h2>
              <p className="mut" style={{ fontSize: 17 }}>Founding learners get a discounted price for life in exchange for feedback, join small cohorts for blind rubric calibration, and join live launch reviews with the mentor.</p>
              <ul className="col g8" style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {["Photo to listing: a high-stakes multimodal agent", "Five stages: design and break, error analysis, judges, human in the loop, iterate and ship", "Live launch review of your own feature"].map((t) => <li key={t} className="row top"><Icon name="check" size={16} style={{ marginTop: 3, color: "var(--acc)" }} />{t}</li>)}
              </ul>
            </div>
            <div style={{ flex: "1 1 420px" }}><WaitlistForm /></div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
