import Diagram from "../Diagram";

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

export default function D10() {
  const rows = ["T041 · Whitefield", "T042 · Indiranagar", "T043 · Whitefield", "T044 · HSR Layout", "T045 · Whitefield", "T046 · Hebbal"];
  const samples = [
    { name: "Random", note: "honest overall picture", w: 150, c: "var(--c4)" },
    { name: "Uncertainty", note: "sharpens the judge", w: 96, c: "var(--c3)" },
    { name: "Failure-driven", note: "debugs known issues", w: 96, c: "var(--c2)" },
  ];
  const growth = [
    { t: "Spreadsheet", s: "Start here: cheap, familiar", c: "var(--c5)", b: "var(--c5b)" },
    { t: "Simple review UI", s: "When the sheet slows you down", c: "var(--c1)", b: "var(--c1b)" },
    { t: "Advanced platform", s: "Volume, agents, many teams", c: "var(--c3)", b: "var(--c3b)" },
  ];
  return (
    <Diagram viewBox="0 0 960 540" title="A review screen puts the evidence, the rubric and the label in one place" caption="Module 10 at a glance · a three-panel review screen, sampling strategies and how the tool grows">
      {/* the review screen */}
      <text x={20} y={26} fontSize={15} fontWeight={700}>The review screen</text>
      <g className="dg-rise" style={d(0)}>
        <rect x={20} y={40} width={600} height={300} rx={10} fill="#fff" stroke="var(--c8)" strokeWidth={1.5} />
        <rect x={20} y={40} width={600} height={26} rx={10} fill="var(--c8b)" />
        <circle cx={38} cy={53} r={5} fill="var(--c2)" /><circle cx={54} cy={53} r={5} fill="var(--c5)" /><circle cx={70} cy={53} r={5} fill="var(--c6)" />
        <text x={92} y={58} fontSize={13} style={{ fill: "var(--mut)" }}>review · real estate email assistant</text>
      </g>
      {/* left: trace list */}
      <g className="dg-rise" style={d(0.25)}>
        <rect x={32} y={78} width={156} height={250} rx={6} fill="var(--c1b)" />
        <text x={44} y={100} fontSize={13} fontWeight={700} style={{ fill: "var(--c1)" }}>Trace list</text>
        {rows.map((r, i) => (
          <g key={r}>
            <rect x={42} y={112 + i * 34} width={136} height={26} rx={4} fill={i === 2 ? "var(--c1)" : "#fff"} className={i === 2 ? "dg-blink" : undefined} />
            <text x={50} y={130 + i * 34} fontSize={13} style={{ fill: i === 2 ? "#fff" : "var(--c8)" }}>{r}</text>
          </g>
        ))}
      </g>
      {/* main: input + output */}
      <g className="dg-rise" style={d(0.5)}>
        <rect x={198} y={78} width={256} height={250} rx={6} fill="#fff" stroke="var(--line)" />
        <text x={210} y={100} fontSize={13} fontWeight={700}>Input and output</text>
        <rect x={210} y={110} width={232} height={74} rx={5} fill="var(--c8b)" />
        <text x={220} y={130} fontSize={13} style={{ fill: "var(--mut)" }}>Enquiry</text>
        <text x={220} y={150} fontSize={13}>2-bed near Whitefield,</text>
        <text x={220} y={170} fontSize={13} fontWeight={700}>under ₹80 lakh</text>
        <rect x={210} y={194} width={232} height={92} rx={5} fill="var(--c2b)" />
        <text x={220} y={214} fontSize={13} style={{ fill: "var(--mut)" }}>Draft reply</text>
        <text x={220} y={234} fontSize={13}>Here are three properties</text>
        <text x={220} y={254} fontSize={13}>in Whitefield. One costs</text>
        <g className="dg-pulse" style={d(1.2)}>
          <rect x={218} y={262} width={86} height={20} rx={3} fill="var(--c2)" />
          <text x={226} y={277} fontSize={13} fontWeight={700} style={{ fill: "#fff" }}>₹95 lakh</text>
        </g>
        <text x={210} y={312} fontSize={13} style={{ fill: "var(--mut)" }}>+ retrieved listings, tool calls</text>
      </g>
      {/* right: rubric */}
      <g className="dg-rise" style={d(0.75)}>
        <rect x={464} y={78} width={144} height={250} rx={6} fill="var(--c6b)" />
        <text x={476} y={100} fontSize={13} fontWeight={700} style={{ fill: "var(--c6)" }}>Rubric + label</text>
        {[["Budget", false], ["Location", true], ["Accuracy", true], ["Tone", true]].map(([k, ok], i) => (
          <g key={String(k)} className="dg-pop" style={d(1 + i * 0.15)}>
            <circle cx={484} cy={122 + i * 28} r={8} fill={ok ? "var(--c6)" : "var(--c2)"} />
            <text x={480} y={127 + i * 28} fontSize={12} fontWeight={700} style={{ fill: "#fff" }}>{ok ? "✓" : "✗"}</text>
            <text x={498} y={127 + i * 28} fontSize={13}>{String(k)}</text>
          </g>
        ))}
        <g className="dg-pop" style={d(1.7)}>
          <rect x={474} y={236} width={124} height={24} rx={12} fill="var(--c2)" />
          <text x={484} y={253} fontSize={13} fontWeight={700} style={{ fill: "#fff" }}>budget ignored</text>
        </g>
        <text x={476} y={284} fontSize={13} style={{ fill: "var(--mut)" }}>Evidence:</text>
        <text x={476} y={304} fontSize={13}>asked ≤ ₹80 lakh</text>
      </g>

      {/* sampling mix */}
      <text x={656} y={26} fontSize={15} fontWeight={700}>Which traces to review</text>
      {samples.map((s, i) => (
        <g key={s.name}>
          <text x={656} y={66 + i * 78} fontSize={14} fontWeight={700} style={{ fill: s.c }}>{s.name}</text>
          <rect x={656} y={76 + i * 78} width={280} height={16} rx={8} fill="var(--c8b)" />
          <rect x={656} y={76 + i * 78} width={s.w} height={16} rx={8} fill={s.c} className="dg-grow" style={d(0.4 + i * 0.25)} />
          <text x={656} y={112 + i * 78} fontSize={13} style={{ fill: "var(--mut)" }}>{s.note}</text>
        </g>
      ))}
      <g className="dg-pop" style={d(1.4)}>
        <rect x={656} y={290} width={280} height={44} rx={8} fill="var(--c8)" />
        <text x={672} y={317} fontSize={13} fontWeight={700} style={{ fill: "#fff" }}>Mix all three: each misses something</text>
      </g>

      {/* growth path */}
      <text x={20} y={384} fontSize={15} fontWeight={700}>How the tool grows</text>
      {growth.map((g, i) => {
        const x = 20 + i * 318;
        return (
          <g key={g.t}>
            <g className="dg-rise" style={d(1 + i * 0.3)}>
              <rect x={x} y={400} width={276} height={96} rx={8} fill={g.b} stroke={g.c} strokeWidth={1.5} />
              <text x={x + 16} y={432} fontSize={15} fontWeight={700} style={{ fill: g.c }}>{g.t}</text>
              <text x={x + 16} y={458} fontSize={13}>{g.s}</text>
              <text x={x + 16} y={480} fontSize={13} style={{ fill: "var(--mut)" }}>{["Trace ID · input · label · evidence", "Trace list · viewer · rubric panel", "Multi-turn · clustering · analytics"][i]}</text>
            </g>
            {i < 2 && <path d={`M ${x + 282} 448 L ${x + 312} 448`} stroke={g.c} strokeWidth={2.5} className="dg-flow" />}
          </g>
        );
      })}
      <text x={20} y={526} fontSize={13} style={{ fill: "var(--mut)" }}>Every reviewed failure → engineering issue → regression test</text>
    </Diagram>
  );
}
