import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const SCALE = [
  { r: "0.00–0.20", n: "Slight", c: "var(--c2)" },
  { r: "0.21–0.40", n: "Fair", c: "var(--c5)" },
  { r: "0.41–0.60", n: "Moderate", c: "var(--c3)" },
  { r: "0.61–0.80", n: "Substantial", c: "var(--c4)" },
  { r: "0.81–1.00", n: "Almost perfect", c: "var(--c6)" },
];
const METRICS = [
  { who: "2 reviewers · categories", m: "Cohen's κ" },
  { who: "2 reviewers · ordinal 1–5", m: "Weighted κ" },
  { who: "Many reviewers · categories", m: "Fleiss' κ" },
  { who: "Many · any scale · gaps", m: "Krippendorff's α" },
];
const LOOP = ["Label alone", "Measure κ", "Align on splits", "Refine rubric"];

export default function D4() {
  return (
    <Diagram viewBox="0 0 960 470" title="85% agreement can be only moderate once chance is removed" caption="Module 4 at a glance · percent agreement, kappa and which agreement metric to use">
      <text x="30" y="34" fontSize="20" fontWeight="700">85% agreement can be only moderate once chance is removed</text>

      {/* left: bars */}
      <text x="30" y="78" fontSize="14" fontWeight="600">Observed agreement</text>
      <rect x="30" y="88" width="500" height="28" rx="4" fill="var(--c8b)" />
      <rect className="dg-grow" style={d(0.1)} x="30" y="88" width="425" height="28" rx="4" fill="var(--c1)" />
      <text className="dg-pop" style={d(0.9)} x="440" y="107" fontSize="14" fontWeight="700" textAnchor="end" fill="#fff">85%</text>

      <text x="30" y="148" fontSize="14" fontWeight="600">Agreement expected by chance (most labels are Pass)</text>
      <rect x="30" y="158" width="500" height="28" rx="4" fill="var(--c8b)" />
      <rect className="dg-grow" style={d(0.5)} x="30" y="158" width="350" height="28" rx="4" fill="var(--c5)" />
      <text className="dg-pop" style={d(1.3)} x="366" y="177" fontSize="14" fontWeight="700" textAnchor="end" fill="#fff">70%</text>

      <text x="30" y="218" fontSize="14" fontWeight="600">Room above chance: 30 points. Reached: 15.</text>
      <rect x="30" y="228" width="500" height="28" rx="4" fill="var(--c8b)" />
      <rect x="30" y="228" width="350" height="28" rx="4" fill="var(--c5)" opacity=".25" />
      <rect className="dg-pop" style={d(1.0)} x="380" y="228" width="150" height="28" fill="var(--c3b)" stroke="var(--c3)" strokeDasharray="4 3" />
      <rect className="dg-grow" style={d(1.4)} x="380" y="228" width="75" height="28" fill="var(--c3)" />
      <text className="dg-pop" style={d(2.0)} x="417" y="247" fontSize="13" fontWeight="700" textAnchor="middle" fill="#fff">15</text>
      <text className="dg-pop" style={d(2.0)} x="492" y="247" fontSize="13" fontWeight="600" textAnchor="middle" fill="var(--c3)">15</text>

      <g className="dg-rise" style={d(2.2)}>
        <rect x="30" y="272" width="500" height="44" rx="6" fill="#fff" stroke="var(--c3)" />
        <text x="46" y="300" fontSize="15" fontFamily="JetBrains Mono, monospace">κ = (0.85 − 0.70) ÷ (1 − 0.70) =</text>
        <text className="dg-pulse" style={d(2.6)} x="455" y="302" fontSize="22" fontWeight="800" fill="var(--c3)">0.50</text>
      </g>

      {/* left bottom: alignment loop */}
      <text x="30" y="352" fontSize="14" fontWeight="600">Low agreement? Turn disagreement into a better rubric</text>
      {LOOP.map((t, i) => (
        <g key={t} className="dg-pop" style={d(2.6 + i * 0.2)}>
          <rect x={30 + i * 130} y="366" width="112" height="36" rx="18" fill={["var(--c1b)", "var(--c3b)", "var(--c5b)", "var(--c6b)"][i]} stroke={["var(--c1)", "var(--c3)", "var(--c5)", "var(--c6)"][i]} />
          <text x={86 + i * 130} y="389" fontSize="13" fontWeight="600" textAnchor="middle">{t}</text>
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <path key={i} className="dg-flow" d={`M${144 + i * 130} 384 L${158 + i * 130} 384`} stroke="var(--c8)" strokeWidth="2" fill="none" />
      ))}
      <path className="dg-flow" d="M476 404 C476 440, 86 440, 86 406" stroke="var(--c6)" strokeWidth="2" fill="none" />
      <text x="281" y="452" fontSize="13" textAnchor="middle" fill="var(--mut)">re-label a fresh sample · keep calibrating to catch drift</text>

      {/* right: kappa scale */}
      <line x1="580" y1="60" x2="580" y2="450" stroke="var(--line)" strokeDasharray="3 4" />
      <text x="606" y="78" fontSize="14" fontWeight="600">Kappa scale (a guide, not a pass mark)</text>
      {SCALE.map((s, i) => (
        <g key={s.n} className="dg-rise" style={d(0.3 + i * 0.12)}>
          <rect x="606" y={92 + i * 30} width="22" height="22" rx="3" fill={s.c} />
          <text x="638" y={108 + i * 30} fontSize="13" fontFamily="JetBrains Mono, monospace" fill="var(--mut)">{s.r}</text>
          <text x="730" y={108 + i * 30} fontSize="14" fontWeight={i === 2 ? 700 : 500}>{s.n}</text>
        </g>
      ))}
      <rect className="dg-pop dg-blink" style={d(2.4)} x="600" y="148" width="330" height="30" rx="5" fill="none" stroke="var(--c3)" strokeWidth="2" />
      <text className="dg-pop" style={d(2.5)} x="922" y="168" fontSize="13" fontWeight="700" textAnchor="end" fill="var(--c3)">κ = 0.50</text>

      {/* right: metric chooser */}
      <text x="606" y="268" fontSize="14" fontWeight="600">Which agreement metric?</text>
      {METRICS.map((m, i) => (
        <g key={m.m} className="dg-rise" style={d(1.0 + i * 0.15)}>
          <rect x="606" y={280 + i * 40} width="324" height="32" rx="5" fill="var(--c8b)" />
          <text x="618" y={301 + i * 40} fontSize="13">{m.who}</text>
          <text x="920" y={301 + i * 40} fontSize="13" fontWeight="700" textAnchor="end" fill="var(--c1)">{m.m}</text>
        </g>
      ))}
    </Diagram>
  );
}
