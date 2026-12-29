import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const CHUNKS = [
  { t: "#1 Termination clause", ok: true },
  { t: "#2 Notice definitions", ok: true },
  { t: "#3 Payment terms", ok: false },
  { t: "#4 Amendment §2", ok: true },
  { t: "#5 Logo usage", ok: false },
];

const RET = [
  { name: "Precision@5", math: "3 ÷ 5", v: 0.6 },
  { name: "Recall@10", math: "6 ÷ 10", v: 0.6 },
  { name: "MRR", math: "(1 + ½ + ¼) ÷ 3", v: 0.583 },
];

const GEN = ["Correctness", "Faithfulness", "Relevance", "Completeness", "Citation accuracy", "Abstention"];

export default function D7() {
  return (
    <Diagram viewBox="0 0 960 500" title="Score retrieval and generation separately, so you fix the right part" caption="Module 7 at a glance · retrieval metrics, generation metrics and which part failed">
      <defs>
        <marker id="d7a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#8A8F99" /></marker>
      </defs>

      {/* lane labels */}
      <rect x="20" y="14" width="430" height="26" rx="4" fill="var(--c4b)" className="dg-rise" />
      <text x="34" y="32" fontSize="13" fontWeight="700" style={{ fill: "var(--c4)" }} className="dg-rise" letterSpacing=".08em">RETRIEVAL · DID IT FIND THE RIGHT TEXT?</text>
      <rect x="500" y="14" width="440" height="26" rx="4" fill="var(--c3b)" className="dg-rise" style={d(0.1)} />
      <text x="514" y="32" fontSize="13" fontWeight="700" style={{ ...d(0.1), fill: "var(--c3)" }} className="dg-rise" letterSpacing=".08em">GENERATION · DID IT USE IT CORRECTLY?</text>

      {/* question */}
      <g className="dg-pop" style={d(0.2)}>
        <rect x="20" y="64" width="190" height="74" rx="6" fill="#fff" stroke="var(--c8)" strokeWidth="1.5" />
        <text x="34" y="86" fontSize="13" fontWeight="700">Question</text>
        <text x="34" y="106" fontSize="13">What is the termination</text>
        <text x="34" y="124" fontSize="13">notice period?</text>
      </g>
      <path d="M212 101 L246 101" stroke="#8A8F99" strokeWidth="2" className="dg-flow" markerEnd="url(#d7a)" fill="none" />

      {/* top-5 chunks */}
      {CHUNKS.map((c, i) => (
        <g key={c.t} className="dg-rise" style={d(0.35 + i * 0.12)}>
          <rect x="252" y={52 + i * 34} width="198" height="28" rx="4" fill={c.ok ? "var(--c4b)" : "#F4F2EC"} stroke={c.ok ? "var(--c4)" : "#C9C5B8"} strokeWidth="1.2" />
          <text x="262" y={71 + i * 34} fontSize="13" style={{ fill: c.ok ? "var(--c4)" : "#6B7079" }} fontWeight={c.ok ? 600 : 400}>{c.t}</text>
          <text x="436" y={71 + i * 34} fontSize="14" textAnchor="end" fontWeight="700" style={{ fill: c.ok ? "var(--c4)" : "var(--c2)" }}>{c.ok ? "✓" : "✕"}</text>
        </g>
      ))}

      {/* to LLM */}
      <path d="M452 120 L516 120" stroke="#8A8F99" strokeWidth="2" className="dg-flow" markerEnd="url(#d7a)" fill="none" />
      <g className="dg-pop" style={d(1)}>
        <rect x="522" y="84" width="140" height="72" rx="8" fill="var(--c3)" className="dg-pulse" style={d(1)} />
        <text x="592" y="115" fontSize="15" fontWeight="700" textAnchor="middle" style={{ fill: "#fff" }}>LLM</text>
        <text x="592" y="136" fontSize="13" textAnchor="middle" style={{ fill: "#EFE7FC" }}>reads the chunks</text>
      </g>
      <path d="M664 120 L708 120" stroke="#8A8F99" strokeWidth="2" className="dg-flow" markerEnd="url(#d7a)" fill="none" />
      <g className="dg-pop" style={d(1.2)}>
        <rect x="714" y="72" width="226" height="96" rx="6" fill="#fff" stroke="var(--c6)" strokeWidth="1.5" />
        <text x="728" y="96" fontSize="13" fontWeight="700" style={{ fill: "var(--c6)" }}>Answer · grounded ✓</text>
        <text x="728" y="118" fontSize="13">Either party must give</text>
        <text x="728" y="136" fontSize="13">30 days' written notice.</text>
        <text x="728" y="156" fontSize="13" style={{ fill: "#5B606A" }}>Source: Termination clause</text>
      </g>

      {/* retrieval metrics */}
      <text x="20" y="246" fontSize="13" fontWeight="700" style={{ fill: "var(--c4)" }} className="dg-rise" letterSpacing=".06em">RETRIEVAL METRICS</text>
      {RET.map((m, i) => (
        <g key={m.name}>
          <text x="20" y={278 + i * 36} fontSize="14" fontWeight="600" className="dg-rise" style={d(1.3 + i * 0.15)}>{m.name}</text>
          <text x="20" y={295 + i * 36} fontSize="13" className="dg-rise" style={{ ...d(1.3 + i * 0.15), fill: "#5B606A" }}>{m.math}</text>
          <rect x="190" y={266 + i * 36} width="200" height="16" rx="3" fill="#EFEDE6" />
          <rect x="190" y={266 + i * 36} width={200 * m.v} height="16" rx="3" fill="var(--c4)" className="dg-grow" style={d(1.4 + i * 0.15)} />
          <text x="400" y={279 + i * 36} fontSize="14" fontWeight="700" className="dg-rise" style={{ ...d(1.6 + i * 0.15), fill: "var(--c4)" }}>{m.v.toFixed(m.v === 0.583 ? 3 : 2)}</text>
        </g>
      ))}

      {/* generation metrics */}
      <text x="500" y="246" fontSize="13" fontWeight="700" style={{ fill: "var(--c3)" }} className="dg-rise" letterSpacing=".06em">GENERATION METRICS</text>
      {GEN.map((g, i) => {
        const x = 500 + (i % 2) * 222;
        const y = 262 + Math.floor(i / 2) * 38;
        return (
          <g key={g} className="dg-pop" style={d(1.4 + i * 0.1)}>
            <rect x={x} y={y} width="210" height="30" rx="15" fill="var(--c3b)" stroke="var(--c3)" strokeWidth="1" />
            <circle cx={x + 18} cy={y + 15} r="5" fill="var(--c3)" />
            <text x={x + 32} y={y + 20} fontSize="13" fontWeight="600" style={{ fill: "var(--c3)" }}>{g}</text>
          </g>
        );
      })}

      {/* which part failed */}
      <line x1="20" y1="384" x2="940" y2="384" stroke="#D9D6CB" strokeDasharray="4 4" />
      <g className="dg-rise" style={d(2.1)}>
        <rect x="20" y="404" width="250" height="74" rx="6" fill="var(--c8)" />
        <text x="36" y="432" fontSize="14" fontWeight="700" style={{ fill: "#fff" }}>Answer is wrong.</text>
        <text x="36" y="454" fontSize="13" style={{ fill: "#D9D6CB" }}>Was the needed clause</text>
        <text x="36" y="470" fontSize="13" style={{ fill: "#D9D6CB" }}>in the retrieved context?</text>
      </g>
      <path d="M272 425 L330 425" stroke="var(--c2)" strokeWidth="2" pathLength={1} className="dg-draw" style={d(2.4)} fill="none" />
      <path d="M272 458 L640 458" stroke="var(--c3)" strokeWidth="2" pathLength={1} className="dg-draw" style={d(2.6)} fill="none" />
      <g className="dg-pop" style={d(2.6)}>
        <rect x="336" y="400" width="290" height="44" rx="6" fill="var(--c2b)" stroke="var(--c2)" strokeWidth="1.5" />
        <text x="350" y="418" fontSize="13" fontWeight="700" style={{ fill: "var(--c2)" }}>No → retrieval failed</text>
        <text x="350" y="436" fontSize="13" style={{ fill: "var(--c2)" }}>fix chunking, filters, ranking</text>
      </g>
      <g className="dg-pop" style={d(2.8)}>
        <rect x="646" y="436" width="294" height="44" rx="6" fill="var(--c3b)" stroke="var(--c3)" strokeWidth="1.5" />
        <text x="660" y="454" fontSize="13" fontWeight="700" style={{ fill: "var(--c3)" }}>Yes → generation failed</text>
        <text x="660" y="472" fontSize="13" style={{ fill: "var(--c3)" }}>fix the prompt and grounding</text>
      </g>
    </Diagram>
  );
}
