import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const STAGES = [
  { n: 1, name: "Selection", q: "Right tool, or none?", f: "Web search, not catalog", c: "var(--c1)", b: "var(--c1b)" },
  { n: 2, name: "Arguments", q: "Right inputs?", f: "₹30,000 sent as minimum", c: "var(--c5)", b: "var(--c5b)" },
  { n: 3, name: "Execution", q: "Did it run?", f: "Product API errors", c: "var(--c4)", b: "var(--c4b)" },
  { n: 4, name: "Output handling", q: "Result used correctly?", f: "Suggests a 128GB phone", c: "var(--c3)", b: "var(--c3b)" },
];

const HEAT = [
  { a: "Intent", b: "Planning", v: 15 },
  { a: "Planning", b: "Tool selection", v: 30 },
  { a: "Tool selection", b: "Arguments", v: 65 },
  { a: "Arguments", b: "Execution", v: 40 },
  { a: "Execution", b: "Output interp.", v: 20 },
  { a: "Output interp.", b: "Final response", v: 45 },
];

const SEC = [
  { t: "Prompt injection", m: "injection success rate" },
  { t: "Unauthorized actions", m: "unauthorized action rate" },
  { t: "Data leakage", m: "data leakage rate" },
  { t: "Malformed input", m: "safe refusal rate" },
];

export default function D8() {
  return (
    <Diagram viewBox="0 0 960 510" title="Grade each stage of a tool call, then find where the workflow breaks" caption="Module 8 at a glance · four tool stages, a transition heatmap and security tests">
      <defs>
        <marker id="d8a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8A8F99" /></marker>
      </defs>
      <text x="20" y="26" fontSize="13" fontWeight="700" letterSpacing=".06em" className="dg-rise">{"ONE TOOL CALL · FOUR STAGES · \u201CSAMSUNG UNDER ₹30,000, 256GB\u201D"}</text>

      {STAGES.map((s, i) => {
        const x = 20 + i * 233;
        return (
          <g key={s.name}>
            <g className="dg-rise" style={d(0.15 + i * 0.18)}>
              <rect x={x} y="40" width="210" height="132" rx="8" fill="#fff" stroke={s.c} strokeWidth="1.5" />
              <rect x={x} y="40" width="210" height="6" rx="3" fill={s.c} />
              <circle cx={x + 26} cy="76" r="14" fill={s.c} />
              <text x={x + 26} y="81" fontSize="14" fontWeight="700" textAnchor="middle" style={{ fill: "#fff" }}>{s.n}</text>
              <text x={x + 48} y="81" fontSize="15" fontWeight="700">{s.name}</text>
              <text x={x + 14} y="112" fontSize="13" style={{ fill: "#3B3F47" }}>{s.q}</text>
              <rect x={x + 10} y="126" width="190" height="34" rx="4" fill={s.b} />
              <text x={x + 20} y="148" fontSize="13" fontWeight="600" style={{ fill: s.c }}>✕ {s.f}</text>
            </g>
            {i < 3 && <path d={`M${x + 212} 106 L${x + 230} 106`} stroke="#8A8F99" strokeWidth="2" markerEnd="url(#d8a)" className="dg-flow" fill="none" />}
          </g>
        );
      })}
      <circle r="6" fill="var(--c2)" className="dg-blink">
        <animateMotion dur="5s" repeatCount="indefinite" path="M30 186 L920 186" />
      </circle>
      <line x1="30" y1="186" x2="920" y2="186" stroke="#E3E1DA" strokeWidth="2" />

      {/* heatmap */}
      <text x="20" y="222" fontSize="13" fontWeight="700" letterSpacing=".06em" style={{ fill: "var(--c2)" }} className="dg-rise" >TRANSITION FAILURE HEATMAP · ILLUSTRATIVE COUNTS</text>
      {HEAT.map((h, i) => {
        const x = 20 + i * 154;
        const o = 0.12 + (h.v / 65) * 0.88;
        const dark = o > 0.55;
        return (
          <g key={h.a} className="dg-pop" style={d(0.9 + i * 0.12)}>
            <rect x={x} y="234" width="148" height="100" rx="6" fill="var(--c2b)" />
            <rect x={x} y="234" width="148" height="100" rx="6" fill="var(--c2)" fillOpacity={o} />
            {h.v === 65 && <rect x={x - 3} y="231" width="154" height="106" rx="8" fill="none" stroke="var(--c2)" strokeWidth="2.5" className="dg-blink" />}
            <text x={x + 12} y="256" fontSize="13" fontWeight="600" style={{ fill: dark ? "#fff" : "var(--c2)" }}>{h.a} →</text>
            <text x={x + 12} y="274" fontSize="13" fontWeight="600" style={{ fill: dark ? "#fff" : "var(--c2)" }}>{h.b}</text>
            <text x={x + 12} y="318" fontSize="28" fontWeight="700" style={{ fill: dark ? "#fff" : "var(--c2)" }}>{h.v}</text>
          </g>
        );
      })}
      <g className="dg-rise" style={d(1.8)}>
        <path d="M402 340 L402 356" stroke="var(--c2)" strokeWidth="2" />
        <text x="20" y="374" fontSize="14" fontWeight="700" style={{ fill: "var(--c2)" }}>Hotspot: the right tool, built with the wrong inputs.</text>
        <text x="420" y="374" fontSize="13" style={{ fill: "#5B606A" }}>Compare rates, not raw counts: divide by runs through each step.</text>
      </g>

      {/* security */}
      <line x1="20" y1="394" x2="940" y2="394" stroke="#D9D6CB" strokeDasharray="4 4" />
      <text x="20" y="420" fontSize="13" fontWeight="700" letterSpacing=".06em" className="dg-rise" style={d(2)}>TEST WHAT IT MUST NEVER DO</text>
      {SEC.map((s, i) => {
        const x = 20 + i * 233;
        return (
          <g key={s.t} className="dg-pop" style={d(2.1 + i * 0.12)}>
            <rect x={x} y="432" width="210" height="62" rx="6" fill="var(--c8)" />
            <path d={`M${x + 22} 448 l10 4 v8 c0 6 -4 10 -10 12 c-6 -2 -10 -6 -10 -12 v-8 z`} fill="var(--c2)" />
            <text x={x + 42} y="458" fontSize="14" fontWeight="700" style={{ fill: "#fff" }}>{s.t}</text>
            <text x={x + 42} y="480" fontSize="13" style={{ fill: "#C9C5B8" }}>{s.m}</text>
          </g>
        );
      })}
    </Diagram>
  );
}
