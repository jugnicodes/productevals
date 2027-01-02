/**
 * Square, softly animated illustrations for the Story mode page, in the style of an
 * infographic gallery: cream cards, navy ink, one red for mistakes, one green for passes.
 * Motion is CSS only and stops under prefers-reduced-motion (see story.css).
 */
const NAVY = "#1E2A44", RED = "#A8323E", GREEN = "#2F6B4F", BLUE = "#2A3F9E", SAND = "#F3EADA", SOFT = "#D8CDB8", MUTED = "#5C554A";
const SERIF = "Fraunces, Georgia, serif", SANS = "Inter, system-ui, sans-serif";

/** The case in three lines: what the shopper typed, what the AI understood, and the two scores that disagree. */
export function CaseCard() {
  return (
    <figure className="sm-card sm-hero sm-case">
      <h3>What went wrong</h3>
      <p className="sm-sub">One search, start to finish</p>
      <ol>
        <li>
          <span className="sm-n">1</span>
          <div><small>The shopper typed</small>
            <div className="sm-query">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>
              <span className="q"><mark>coach</mark> purse outlet brown leather crossbody<i className="sm-caret" aria-hidden="true" /></span>
              <span className="go" aria-hidden="true">Search</span>
            </div></div>
        </li>
        <li>
          <span className="sm-n">2</span>
          <div><small>The AI understood</small>
            <div className="sm-vs">
              <div className="bad"><b>AI read</b><span>product: <i>couch</i></span><span>brand: <i>none</i></span></div>
              <div className="ok"><b>Should be</b><span>product: <i>purse</i></span><span>brand: <i>Coach</i></span></div>
            </div></div>
        </li>
        <li>
          <span className="sm-n">3</span>
          <div><small>Two scores for the same AI</small>
            <div className="sm-score"><span>Dashboard</span><div className="t"><i className="sm-a-grow" style={{ width: "97.6%", background: NAVY }} /></div><b>97.6%</b></div>
            <p className="sm-why-s">counts answers it can read</p>
            <div className="sm-score"><span>Experts</span><div className="t"><i className="sm-a-grow" style={{ width: "67%", background: RED, animationDelay: ".3s" }} /></div><b className="r">67%</b></div>
            <p className="sm-why-s">counts answers that are right</p></div>
        </li>
      </ol>
      <p className="sm-foot">Your job: find the real number, and build the check that catches “couch”.</p>
    </figure>
  );
}

const FLOW = [
  { q: "What did the AI get wrong?", you: "Read 30 answers and name the first mistake in each.", out: "Your mistake notes" },
  { q: "What counts as wrong?", you: "Group the mistakes into five clear metrics.", out: "Metrics and a guideline" },
  { q: "Can an AI check the AI?", you: "Write an LLM judge and test it on expert verdicts.", out: "A judge, with its score" },
  { q: "Ship it or not?", you: "Pick fixes, set release gates, make the call.", out: "Your launch call" },
];

/** The four steps as questions, each with what you do and what you hand in. */
export function PathCard({ steps }: { steps: { n: number; name: string }[] }) {
  return (
    <figure className="sm-card sm-hero sm-path">
      <h3>Your four steps</h3>
      <p className="sm-sub">Each one answers a question and ends with something you hand in</p>
      <ol>
        {steps.map((s, i) => (
          <li key={s.n}>
            <span className="sm-n">{s.n}</span>
            <div>
              <small>Step {s.n} · {s.name}</small>
              <b>{FLOW[i]?.q}</b>
              <span>{FLOW[i]?.you}</span>
              <em>Hand in: {FLOW[i]?.out}</em>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** One small scene per step. */
export function StepArt({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 400 240" aria-hidden="true">
      {n === 1 && <ReadArt />}
      {n === 2 && <DefineArt />}
      {n === 3 && <AutomateArt />}
      {n === 4 && <DecideArt />}
    </svg>
  );
}

function ReadArt() {
  const rows = [["query", 150], ["product", 110], ["brand", 80], ["limits", 130], ["exclude", 95]] as const;
  return <>
    <rect x="70" y="24" width="260" height="192" rx="14" fill="#fff" stroke={SOFT} />
    {rows.map(([k, w], i) => (
      <g key={k}>
        <rect className={i === 1 ? "sm-a-flag" : undefined} x="84" y={40 + i * 34} width="232" height="26" rx="6" fill={i === 1 ? "#F6D9D4" : SAND} style={i === 1 ? { animationDelay: "1.2s" } : undefined} />
        <text x="96" y={57 + i * 34} fontFamily={SANS} fontSize="11" fontWeight="700" fill={MUTED}>{k}</text>
        <rect x="160" y={49 + i * 34} width={w} height="8" rx="4" fill={i === 1 ? RED : NAVY} opacity={i === 1 ? 0.85 : 0.55} />
      </g>
    ))}
    <g className="sm-a-scan"><circle cx="300" cy="52" r="20" fill="rgba(255,255,255,.35)" stroke={NAVY} strokeWidth="3" /><path d="M314 66l16 16" stroke={NAVY} strokeWidth="5" strokeLinecap="round" /></g>
  </>;
}

function DefineArt() {
  const bins = [[NAVY, 45], [BLUE, 30], ["#C8643B", 15], [GREEN, 9], [RED, 1]] as const;
  const x0 = 40, bw = 56, gap = 8;
  return <>
    {Array.from({ length: 14 }, (_, i) => {
      const b = [0, 1, 0, 2, 0, 1, 3, 0, 1, 2, 0, 4, 1, 0][i];
      const cx = x0 + b * (bw + gap) + bw / 2 + ((i % 3) - 1) * 12;
      return <circle key={i} className="sm-a-drop" cx={cx} cy="150" r="7" fill={bins[b][0]} style={{ animationDelay: `${i * 0.28}s` }} />;
    })}
    {bins.map(([c], i) => (
      <g key={i}>
        <path d={`M${x0 + i * (bw + gap)} 120 v90 h${bw} v-90`} fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" />
        <rect x={x0 + i * (bw + gap) + 8} y="170" width={bw - 16} height="32" rx="4" fill={c} opacity=".14" />
      </g>
    ))}
    <text x="200" y="40" textAnchor="middle" fontFamily={SANS} fontSize="12.5" fontWeight="600" fill={MUTED}>14 tags → 5 metrics</text>
    <path d="M200 52v36" stroke={SOFT} strokeWidth="2" strokeDasharray="3 4" />
  </>;
}

function AutomateArt() {
  const v = [1, 1, 0, 1, 0, 1];
  return <>
    <rect x="40" y="24" width="120" height="192" rx="14" fill={NAVY} />
    <text x="100" y="62" textAnchor="middle" fontFamily={SANS} fontSize="11" fontWeight="700" letterSpacing="1.4" fill="#F5CF6B">JUDGE</text>
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="58" y={78 + i * 22} width={i === 4 ? 50 : 84} height="7" rx="3.5" fill="#FFFBF3" opacity=".45" />)}
    {v.map((ok, i) => (
      <g key={i} className="sm-a-tick" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
        <rect x="186" y={28 + i * 31} width="130" height="24" rx="6" fill="#fff" stroke={SOFT} />
        <rect x="198" y={37 + i * 31} width={60 + (i % 3) * 14} height="6" rx="3" fill={NAVY} opacity=".4" />
        <circle cx="338" cy={40 + i * 31} r="11" fill={ok ? GREEN : RED} />
        {ok ? <path d={`M333 ${40 + i * 31}l4 4 7-8`} stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          : <path d={`M334 ${36 + i * 31}l8 8M342 ${36 + i * 31}l-8 8`} stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />}
      </g>
    ))}
    <path d="M160 120h22" stroke={SOFT} strokeWidth="2" strokeDasharray="3 4" />
  </>;
}

function DecideArt() {
  const bars = [[176, 1], [150, 1], [112, 0], [128, 0]] as const;
  return <>
    <path d="M40 210h320" stroke={SOFT} strokeWidth="2" />
    {bars.map(([h, ok], i) => (
      <rect key={i} className="sm-a-bar" x={70 + i * 72} y={210 - h} width="46" height={h} rx="6" fill={ok ? GREEN : RED} opacity=".85" style={{ animationDelay: `${0.2 + i * 0.2}s` }} />
    ))}
    <path d="M40 66h320" stroke={NAVY} strokeWidth="2" strokeDasharray="7 6" />
    <text x="360" y="58" textAnchor="end" fontFamily={SANS} fontSize="11.5" fontWeight="700" fill={NAVY}>95% gate</text>
    <g className="sm-a-pulse" style={{ transformOrigin: "106px 30px" }}>
      <rect x="40" y="16" width="132" height="30" rx="15" fill="#F5CF6B" />
      <text x="106" y="36" textAnchor="middle" fontFamily={SANS} fontSize="12.5" fontWeight="700" fill={NAVY}>Ship to 5% first</text>
    </g>
  </>;
}
