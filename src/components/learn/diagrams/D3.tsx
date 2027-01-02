import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const fill = (c: string) => ({ fill: c });

const ROWS = [60, 120, 180, 240];
const TRACES = [
  { id: "T001", t: "₹6,500 for “under ₹5k”" },
  { id: "T002", t: "₹7,200 for “under ₹6k”" },
  { id: "T003", t: "Forgot size 9 (turn 2)" },
  { id: "T004", t: "Invented battery life" },
];
const NOTES = ["“budget ignored”", "“max price not applied”", "“forgot size 9”", "“made-up battery life”"];
const GROUPS = [
  { name: "Constraint adherence", sub: "2 labels → 1 mode", y: 60, h: 110, c: "var(--c3)", b: "var(--c3b)", rows: [0, 1] },
  { name: "Conversational memory", sub: "1 label", y: 180, h: 50, c: "var(--c4)", b: "var(--c4b)", rows: [2] },
  { name: "Factual accuracy", sub: "1 label", y: 240, h: 50, c: "var(--c5)", b: "var(--c5b)", rows: [3] },
];
const CHAIN = [
  { a: "Extract budget  ✓", b: "₹5,000 found", c: "var(--c6)", bg: "var(--c6b)" },
  { a: "Retrieval request  ✗", b: "no max-price filter", c: "var(--c2)", bg: "var(--c2b)" },
  { a: "Final response", b: "₹6,500 = the symptom", c: "var(--c5)", bg: "var(--c5b)" },
];
const FLOW = [["Collect", "traces"], ["Define", "dimensions"], ["Generate", "queries"], ["Open", "coding"], ["Axial", "coding"], ["Structured", "labeling"], ["Iterate &", "refine"], ["Improve", "the app"]];

export default function D3() {
  return (
    <Diagram viewBox="0 0 960 490" title="One bad trace becomes a failure mode, then a cause you can fix" caption="Module 3 at a glance · open coding, axial coding, root cause and the full workflow">
      {[["1 · Traces", "var(--c8)", 20], ["2 · Open coding", "var(--c1)", 260], ["3 · Axial coding", "var(--c3)", 500], ["4 · Root cause (T001)", "var(--c2)", 740]].map(([t, c, x], i) => (
        <text key={t as string} x={x as number} y={40} fontSize={16} fontWeight={700} className="dg-rise" style={{ ...d(i * 0.5), fill: c as string }}>{t}</text>
      ))}

      {TRACES.map((t, i) => (
        <g key={t.id} className="dg-rise" style={d(0.1 + i * 0.1)}>
          <rect x={20} y={ROWS[i]} width={200} height={50} rx={8} fill="#fff" stroke={i === 0 ? "var(--c2)" : "#B9B5A8"} strokeWidth={i === 0 ? 2 : 1.5} />
          <text x={32} y={ROWS[i] + 21} fontSize={13} fontWeight={700} fontFamily="JetBrains Mono, monospace">{t.id}</text>
          <text x={32} y={ROWS[i] + 40} fontSize={13}>{t.t}</text>
        </g>
      ))}
      <text x={20} y={312} fontSize={13} className="dg-rise" style={{ ...d(0.5), fill: "var(--c6)" }}>+ read successes too, for contrast</text>

      {ROWS.map((y, i) => (
        <line key={`l1${i}`} x1={222} y1={y + 25} x2={258} y2={y + 25} stroke="var(--c1)" strokeWidth={2} className="dg-flow" />
      ))}
      {NOTES.map((n, i) => (
        <g key={n} className="dg-pop" style={d(0.6 + i * 0.12)}>
          <rect x={260} y={ROWS[i]} width={200} height={50} rx={8} style={fill("var(--c1b)")} stroke="var(--c1)" strokeWidth={1.5} />
          <text x={272} y={ROWS[i] + 21} fontSize={13} fontWeight={600}>{n}</text>
          <text x={272} y={ROWS[i] + 40} fontSize={13} style={fill("var(--mut)")}>evidence: {TRACES[i].id}</text>
        </g>
      ))}

      {GROUPS.map((g, gi) => (
        <g key={g.name}>
          {g.rows.map((r) => (
            <line key={r} x1={462} y1={ROWS[r] + 25} x2={498} y2={g.y + g.h / 2} stroke="var(--c3)" strokeWidth={2} className="dg-flow" />
          ))}
          <g className="dg-pop" style={d(1.2 + gi * 0.15)}>
            <rect x={500} y={g.y} width={200} height={g.h} rx={8} style={fill(g.b)} stroke={g.c} strokeWidth={2} />
            <text x={512} y={g.y + 21} fontSize={14} fontWeight={700} style={fill(g.c)}>{g.name}</text>
            <text x={512} y={g.y + 40} fontSize={13}>{g.sub}</text>
          </g>
        </g>
      ))}

      {CHAIN.map((c, i) => {
        const y = 60 + i * 80;
        return (
          <g key={c.a}>
            {i > 0 && <line x1={840} y1={y - 22} x2={840} y2={y - 2} stroke="var(--c8)" strokeWidth={2} className="dg-flow" />}
            <g className="dg-rise" style={d(1.8 + i * 0.3)}>
              <rect x={740} y={y} width={200} height={56} rx={8} style={fill(c.bg)} stroke={c.c} strokeWidth={2} className={i === 1 ? "dg-pulse" : undefined} />
              <text x={752} y={y + 23} fontSize={14} fontWeight={700} style={fill(c.c)}>{c.a}</text>
              <text x={752} y={y + 43} fontSize={13}>{c.b}</text>
            </g>
          </g>
        );
      })}
      <text x={740} y={312} fontSize={13} fontWeight={700} className="dg-rise" style={{ ...d(2.8), fill: "var(--c2)" }}>Fix retrieval, then re-run</text>

      <text x={36} y={356} fontSize={16} fontWeight={700} className="dg-rise" style={d(2.4)}>The whole workflow</text>
      {FLOW.map(([a, b], i) => {
        const x = 36 + i * 112;
        const hi = i === 3 ? ["var(--c1)", "var(--c1b)"] : i === 4 ? ["var(--c3)", "var(--c3b)"] : i === 7 ? ["var(--c6)", "var(--c6b)"] : ["#B9B5A8", "#fff"];
        return (
          <g key={a} className="dg-pop" style={d(2.5 + i * 0.08)}>
            <rect x={x} y={370} width={104} height={52} rx={8} style={fill(hi[1])} stroke={hi[0]} strokeWidth={1.5} />
            <text x={x + 52} y={392} fontSize={13} fontWeight={600} textAnchor="middle">{a}</text>
            <text x={x + 52} y={410} fontSize={13} textAnchor="middle">{b}</text>
          </g>
        );
      })}
      <path d="M924 430 Q924 446 900 446 L60 446 Q36 446 36 430" fill="none" stroke="var(--c8)" strokeWidth={1.5} className="dg-flow" />
      <path d="M30 434 L36 424 L42 434 Z" style={fill("var(--c8)")} />
      <text x={480} y={470} fontSize={13} textAnchor="middle" className="dg-rise" style={{ ...d(3), fill: "var(--mut)" }}>Repeat as the product, data and users change</text>
    </Diagram>
  );
}
