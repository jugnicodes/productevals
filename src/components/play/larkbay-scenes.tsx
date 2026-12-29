"use client";
/**
 * Illustrated scenes for the Ask Ecomz story, in the same visual language as the Hinglish scenes:
 * flat shapes, navy ink, warm paper, peach chips, dashed live wires. Every scene says what it shows in aria-label.
 */
import type { CSSProperties } from "react";
import { useReduced } from "./fx";

const NAVY = "#1E2A44", BLUE = "#2A3F9E", BRIGHT = "#3552C8", GREEN = "#2F6B4F", RED = "#A8323E", PEACH = "#F2C4A8",
  SAGE = "#BFD8C2", CREAM = "#FFFBF3", SAND = "#F3EADA", MUTED = "#5C554A", EDGE = "#8A7F6C", SKIN = "#C98A5E", BROWN = "#8A5A3C";
const font: CSSProperties = { display: "block", fontFamily: "Inter, sans-serif", overflow: "visible" };
const d = (s: number, a = "plRise .45s"): CSSProperties => ({ animation: `${a} ${s}s both`, transformBox: "fill-box", transformOrigin: "center" });

function Packet({ path, colour = "#E08F68", dur = 2.2, delay = 0, r = 3.5 }: { path: string; colour?: string; dur?: number; delay?: number; r?: number }) {
  const reduced = useReduced();
  if (reduced) return null;
  return (
    <circle r={r} fill={colour} stroke={CREAM} strokeWidth="1" opacity="0">
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .5 1" />
      <animate attributeName="opacity" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.1;.85;1" />
    </circle>
  );
}

function Head({ x, y, s = 1, hair = NAVY, body = BLUE, mood = "calm" }: { x: number; y: number; s?: number; hair?: string; body?: string; mood?: "calm" | "think" | "cross" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-24 40 C-24 18 -12 10 0 10 C12 10 24 18 24 40 Z" fill={body} />
      <circle cx="0" cy="-8" r="15" fill={SKIN} />
      <path d="M-15 -6 C-18 -28 16 -28 15 -9 C8 -14 0 -16 -4 -20 C-6 -12 -10 -8 -15 -6 Z" fill={hair} />
      <circle cx="-5" cy="-6" r="1.8" fill={NAVY} /><circle cx="5" cy="-6" r="1.8" fill={NAVY} />
      {mood === "cross" && <path d="M-9 -12 L-3 -9 M9 -12 L3 -9" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />}
      {mood === "cross" ? <path d="M-5 3 Q0 -1 5 3" fill="none" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
        : mood === "think" ? <path d="M-3 2 H4" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
        : <path d="M-4 1 Q0 4 4 1" fill="none" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />}
    </g>
  );
}

/* ───────── Screen 1: a Coach bag in mind, a couch on screen ───────── */
export function CoachScene() {
  return (
    <svg viewBox="0 0 346 170" width="100%" style={font} role="img" aria-label="A shopper pictures a brown Coach crossbody bag. Ask Ecomz understood a couch, and the phone shows a brown leather sofa.">
      <ellipse cx="62" cy="164" rx="50" ry="5" fill="#DCD1BC" />
      <Head x={62} y={124} s={1.15} body={GREEN} mood="cross" />
      {/* thought bubble with the bag */}
      <g className="pl-pop" style={{ transformOrigin: "60px 60px", animationDelay: ".3s" }}>
        <circle cx="86" cy="92" r="4" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
        <circle cx="96" cy="80" r="6" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
        <rect x="14" y="4" width="112" height="70" rx="22" fill={CREAM} stroke={NAVY} strokeWidth="1.8" />
        <path d="M48 24 Q70 4 92 24" fill="none" stroke={BROWN} strokeWidth="3" />
        <rect x="42" y="24" width="56" height="34" rx="9" fill="#B07A52" stroke={NAVY} strokeWidth="1.6" />
        <path d="M42 36 H98" stroke={NAVY} strokeWidth="1.2" opacity=".5" />
        <rect x="64" y="32" width="12" height="8" rx="2" fill="#E9B44C" stroke={NAVY} strokeWidth="1" />
        <text x="70" y="69" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={NAVY} letterSpacing=".5">COACH BAG</text>
      </g>
      {/* query wire */}
      <path className="pl-svgwire" d="M132 112 H186" stroke={BRIGHT} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      <path d="M186 106 L194 112 L186 118 Z" fill={BRIGHT} />
      <Packet path="M130 112 H192" dur={1.4} />
      <text x="160" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill={BRIGHT}>“coach purse…”</text>
      {/* phone with a couch */}
      <g className="pl-shake" style={{ transformOrigin: "270px 100px" }}>
        <rect x="216" y="22" width="104" height="146" rx="14" fill={NAVY} />
        <rect x="222" y="30" width="92" height="130" rx="8" fill={CREAM} />
        <rect x="228" y="36" width="80" height="16" rx="8" fill={SAND} stroke={EDGE} />
        <text x="234" y="47.5" fontSize="8" fontWeight="700" fill={NAVY}>coach purse outlet…</text>
        <g style={d(0.9, "plDropIn .5s cubic-bezier(.3,1.4,.5,1)")}>
          <rect x="232" y="78" width="72" height="22" rx="7" fill="#9C6644" stroke={NAVY} strokeWidth="1.5" />
          <rect x="228" y="70" width="12" height="32" rx="5" fill="#B07A52" stroke={NAVY} strokeWidth="1.5" />
          <rect x="296" y="70" width="12" height="32" rx="5" fill="#B07A52" stroke={NAVY} strokeWidth="1.5" />
          <rect x="240" y="64" width="56" height="18" rx="6" fill="#B07A52" stroke={NAVY} strokeWidth="1.5" />
          <path d="M236 102 V108 M300 102 V108" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <text x="268" y="126" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={NAVY}>Leather sofa</text>
        <text x="268" y="139" textAnchor="middle" fontSize="8.5" fill={MUTED}>$1,299 · outlet</text>
      </g>
      <g style={d(1.4, "plStamp .45s")}>
        <rect x="200" y="2" width="136" height="22" rx="11" fill={RED} />
        <text x="268" y="17" textAnchor="middle" fontSize="10" fontWeight="800" fill={CREAM}>understood: couch</text>
      </g>
    </svg>
  );
}

/* ───────── Screen 2: two numbers on the dashboard ───────── */
export function GaugesScene({ readable, right }: { readable: number; right: number }) {
  const C = 2 * Math.PI * 38;
  const ring = (x: number, v: number, c: string, label: string, sub: string, delay: number) => (
    <g>
      <circle cx={x} cy="56" r="38" fill="none" stroke={SAND} strokeWidth="12" />
      <circle cx={x} cy="56" r="38" fill="none" stroke={c} strokeWidth="12" strokeLinecap="round" transform={`rotate(-90 ${x} 56)`}
        strokeDasharray={`${v * C} ${C}`} style={{ ["--len" as string]: `${v * C}`, animation: `plRing 1.2s ${delay}s cubic-bezier(.3,.9,.3,1) both` }} />
      <text x={x} y="62" textAnchor="middle" fontSize="19" fontWeight="800" fill={NAVY}>{Math.round(v * 1000) / 10}%</text>
      <text x={x} y="114" textAnchor="middle" fontSize="11" fontWeight="800" fill={NAVY}>{label}</text>
      <text x={x} y="129" textAnchor="middle" fontSize="10" fill={MUTED}>{sub}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 346 136" width="100%" style={font} role="img" aria-label={`The dashboard says ${Math.round(readable * 1000) / 10}% because it counts outputs that can be read. Experts found ${Math.round(right * 100)}% right.`}>
      {ring(86, readable, GREEN, "Dashboard", "outputs that can be read", 0.2)}
      {ring(260, right, RED, "Experts", "outputs that are right", 0.7)}
      <text x="173" y="62" textAnchor="middle" fontSize="22" fontWeight="800" fill={EDGE}>≠</text>
    </svg>
  );
}

/* ───────── Screen 2: four leaders ───────── */
export function Leaders4Scene() {
  const people: [number, string, string, string][] = [[46, "#2F6B4F", "#14151F", "PRODUCT"], [130, "#C2703F", "#5C3A20", "TRUST"], [216, NAVY, "#3A2A20", "CFO"], [300, "#9A4A28", "#14151F", "SEARCH"]];
  return (
    <svg viewBox="0 0 346 128" width="100%" style={font} role="img" aria-label="Four leaders at the launch review: product, trust and safety, finance and search. Each has a question.">
      {people.map(([x, body, hair, role], k) => (
        <g key={role} style={d(0.2 + k * 0.12)}>
          <path d={`M${x - 24} 96 C${x - 24} 68 ${x + 24} 68 ${x + 24} 96 Z`} fill={body} />
          <circle cx={x} cy="56" r="13" fill={SKIN} />
          <path d={`M${x - 13} 56 C${x - 14} 38 ${x + 14} 38 ${x + 13} 56 C${x + 7} 47 ${x - 6} 46 ${x - 13} 56 Z`} fill={hair} />
          <circle cx={x - 4.5} cy="57" r="1.5" fill="#14151F" /><circle cx={x + 4.5} cy="57" r="1.5" fill="#14151F" />
          <path d={`M${x - 4} 64 q4 -3 8 0`} fill="none" stroke="#14151F" strokeWidth="1.3" strokeLinecap="round" />
          <g className="pl-bobq" style={{ animationDelay: `${k * 0.4}s` }}>
            <circle cx={x + 20} cy="30" r="11" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
            <text x={x + 20} y="35" fontSize="14" fill={RED} fontWeight="800" textAnchor="middle">?</text>
          </g>
          <text x={x} y="122" fontSize="10" fontWeight="700" fill={MUTED} textAnchor="middle" letterSpacing=".5">{role}</text>
        </g>
      ))}
      <rect x="8" y="94" width="330" height="9" rx="4" fill="#8A6A4A" />
    </svg>
  );
}

/* ───────── Screen 3: the pipeline, five steps that all trust step one ───────── */
export const PIPE = ["Understand", "Find", "Filter", "Rank", "Show"];
export function PipeScene({ bad }: { bad: boolean }) {
  return (
    <svg viewBox="0 0 346 92" width="100%" style={font} role="img" aria-label={`Five steps: Understand, Find, Filter, Rank and Show. ${bad ? "Understand misread the search, so every later step passes the mistake along." : "Each later step uses what Understand wrote."}`}>
      <path className="pl-svgwire" d="M30 40 H316" stroke={bad ? RED : BRIGHT} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      <Packet path="M20 40 H326" colour={bad ? RED : PEACH} dur={2.6} />
      {PIPE.map((p, k) => {
        const x = 6 + k * 68, first = k === 0;
        return (
          <g key={p} style={d(0.1 + k * 0.1)}>
            <rect x={x} y="20" width="62" height="40" rx="10" fill={first ? NAVY : bad ? "#FBE4E6" : CREAM} stroke={bad && !first ? RED : NAVY} strokeWidth="2" style={{ transition: "fill .3s" }} />
            <text x={x + 31} y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill={first ? CREAM : NAVY}>{p}</text>
            {first && bad && <g style={d(0.4, "plStamp .45s")}><circle cx={x + 56} cy="20" r="9" fill={RED} /><text x={x + 56} y="24" textAnchor="middle" fontSize="12" fontWeight="900" fill={CREAM}>!</text></g>}
          </g>
        );
      })}
      <text x="37" y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={BRIGHT}>the LLM</text>
      <text x="210" y="80" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={bad ? RED : MUTED}>{bad ? "every later step trusts the misread" : "everything after step one trusts step one"}</text>
    </svg>
  );
}

/* ───────── Breather: each search drops into the row of its first mistake ───────── */
export function PileDrop({ piles }: { piles: { name: string; n: number; pass?: boolean }[] }) {
  let n = 0;
  return (
    <div className="lb-piles" role="img" aria-label={`Your searches by first mistake: ${piles.map((p) => `${p.name} ${p.n}`).join(", ")}.`}>
      {piles.map((p, k) => (
        <div key={p.name} className={p.pass ? "pass" : ""}>
          <span>{p.name}</span>
          <span className="lb-dots">{Array.from({ length: p.n }, (_, j) => <i key={j} style={{ background: p.pass ? GREEN : ["#E08F68", "#C2703F", "#9A4A28", "#D9A441", RED, EDGE][k % 6], animationDelay: `${0.2 + n++ * 0.1}s` }} />)}</span>
          <b>{p.n}</b>
        </div>
      ))}
    </div>
  );
}

/* ───────── small product drawings ───────── */
function MiniBag({ x, y, s = 1, fill = BROWN }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M6 6 Q12 -4 18 6" fill="none" stroke={NAVY} strokeWidth="1.6" />
      <rect x="1" y="6" width="22" height="14" rx="3" fill={fill} stroke={NAVY} strokeWidth="1.3" />
      <path d="M1 10 H23 L20 14 H4 Z" fill="rgba(0,0,0,.15)" /><circle cx="12" cy="13" r="1.6" fill={PEACH} />
    </g>
  );
}
function MiniSofa({ x, y, s = 1, fill = BROWN }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="3" y="2" width="20" height="10" rx="3" fill={fill} stroke={NAVY} strokeWidth="1.3" />
      <rect x="0" y="9" width="26" height="8" rx="3" fill={fill} stroke={NAVY} strokeWidth="1.3" />
      <path d="M3 17 V20 M23 17 V20" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

/* ───────── How search works: the shopper, the LLM, the search engine, the page ───────── */
export function LarkHowScene({ bad }: { bad: boolean }) {
  const chips: [string, number, boolean][] = bad
    ? [["product: couch", 98, true], ["brand: none", 80, true], ["brown", 46, false], ["leather", 54, false], ["outlet", 50, false]]
    : [["product: crossbody bag", 140, false], ["brand: Coach", 84, false], ["brown", 46, false], ["leather", 54, false], ["outlet", 50, false]];
  let cx = 24, row = 0;
  const placed = chips.map(([t, w, wrong]) => { if (cx + w > 316) { cx = 24; row++; } const p = { t, w, wrong, x: cx, y: 282 + row * 30 }; cx += w + 8; return p; });
  const lit = bad ? [2, 5, 9, 13, 14, 18, 22, 25, 27, 31, 33] : [1, 8, 15, 26, 33];
  const Item = bad ? MiniSofa : MiniBag;
  return (
    <svg viewBox="0 0 346 566" width="100%" style={font} role="img" aria-label={bad
      ? "How search works, with the mistake. The shopper types coach purse outlet brown leather crossbody. The LLM writes product: couch and no brand. The search engine faithfully finds sofas, ranks them and sends sofas back to the phone."
      : "How search works. The shopper types coach purse outlet brown leather crossbody. The LLM writes the request as fields: crossbody bag, brand Coach, brown, leather, outlet. The search engine finds 86 matching bags out of 2.1 million listings, ranks the best first and sends Coach bags back to the phone."}>
      {/* shopper + phone */}
      <Head x={40} y={104} body={BLUE} mood={bad ? "cross" : "calm"} />
      <path d="M54 120 Q68 146 92 128" fill="none" stroke="#22306E" strokeWidth="8" strokeLinecap="round" />
      <rect x="86" y="4" width="100" height="146" rx="14" fill={NAVY} />
      <rect x="92" y="12" width="88" height="130" rx="8" fill={CREAM} />
      <rect x="96" y="18" width="80" height="18" rx="9" fill={SAND} stroke={EDGE} strokeWidth="0.8" />
      <text x="102" y="30" fontSize="9" fontWeight="700" fill={NAVY}>coach purse ou</text>
      <rect className="pl-blink" x="170" y="22" width="1.5" height="10" fill={NAVY} />
      {[0, 1, 2].map((k) => (
        <g key={`${bad}${k}`} style={d(2.4 + k * 0.15)}>
          <rect x="96" y={44 + k * 32} width="80" height="28" rx="6" fill={bad ? "#FBE4E6" : SAND} />
          <Item x={99} y={48 + k * 32} s={0.85} fill={["#8A5A3C", "#6E4A33", "#A66D45"][k]} />
          <text x="126" y={56 + k * 32} fontSize="10" fontWeight="700" fill={NAVY}>{(bad ? ["$899", "$1,249", "$649"] : ["$129", "$98", "$159"])[k]}</text>
          <text x="126" y={66 + k * 32} fontSize="8" fill={MUTED}>{(bad ? ["Leather sofa", "Sectional", "Loveseat"] : ["Coach Willow", "Coach Tabby", "Coach Kira"])[k]}</text>
        </g>
      ))}
      <circle cx="89" cy="126" r="7" fill={SKIN} />
      <text x="194" y="16" fontSize="10.5" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="700">1.</tspan> Shopper types</text>
      <path d="M186 56 L193 50 V62 Z" fill={NAVY} />
      <rect x="192" y="26" width="154" height="74" rx="14" fill={NAVY} />
      <text x="203" y="47" fontSize="11" fontWeight="600" fill={CREAM}>“<tspan fill={PEACH} fontWeight="700">coach</tspan> purse outlet</text>
      <text x="203" y="66" fontSize="11" fontWeight="600" fill={CREAM}><tspan fill={PEACH} fontWeight="700">brown leather</tspan></text>
      <text x="203" y="85" fontSize="11" fontWeight="600" fill={CREAM}><tspan fill={PEACH} fontWeight="700">crossbody</tspan>”</text>
      <text x="200" y="116" fontSize="10" fontStyle="italic" fill={MUTED}>a Coach crossbody bag</text>

      <path className="pl-svgwire" d="M110 152 V184" fill="none" stroke={BRIGHT} strokeWidth="1.6" strokeDasharray="4 5" />
      <path d="M106 186 L110 191 L114 186 Z" fill={BRIGHT} />
      <text x="122" y="176" fontSize="11" fontWeight="700" fill={BRIGHT}>the words</text>
      <Packet path="M110 150 V190" dur={1.6} />

      {/* backend */}
      <rect x="2" y="196" width="326" height="364" rx="18" fill="#EBE0C9" stroke={EDGE} strokeWidth="0.8" strokeDasharray="3 4" />
      <text x="16" y="216" fontSize="10" fontWeight="700" fill={MUTED} letterSpacing="1">ECOMZ&apos;S SEARCH</text>
      <rect x="14" y="224" width="302" height="128" rx="14" fill={CREAM} stroke={bad ? RED : "none"} strokeWidth="1.2" />
      <g transform="translate(22 232)">
        <path d="M9 4V0 M19 4V0 M29 4V0 M9 38V34 M19 38V34 M29 38V34 M0 11H4 M0 19H4 M0 27H4 M34 11H38 M34 19H38 M34 27H38" stroke={BLUE} strokeWidth="1.4" strokeLinecap="round" />
        <rect x="4" y="4" width="30" height="30" rx="8" fill={BLUE} />
        <text x="19" y="23" textAnchor="middle" fontSize="10" fontWeight="700" fill={CREAM}>LLM</text>
        <rect className="pl-blink" x="27" y="8" width="4" height="4" rx="2" fill={PEACH} />
      </g>
      <text x="70" y="250" fontSize="11.5" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="700">2.</tspan> Ask Ecomz understands</text>
      <text x="70" y="266" fontSize="11" fill={MUTED}>and writes the request as 17 fields</text>
      {placed.map((c, k) => (
        <g key={`${bad}${c.t}`} style={d(0.5 + k * 0.2, "plChip .5s cubic-bezier(.2,.9,.3,1.4)")}>
          <rect x={c.x} y={c.y} width={c.w} height="24" rx="12" fill={c.wrong ? RED : PEACH} />
          <text x={c.x + c.w / 2} y={c.y + 16} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={c.wrong ? CREAM : NAVY}>{c.t}</text>
        </g>
      ))}

      <path className="pl-svgwire" d="M165 354 V370" fill="none" stroke={bad ? RED : BRIGHT} strokeWidth="1.6" strokeDasharray="4 5" />
      <path d="M161 372 L165 377 L169 372 Z" fill={bad ? RED : BRIGHT} />
      <text x="177" y="368" fontSize="11" fontWeight="700" fill={bad ? RED : BRIGHT}>{bad ? "trusted as-is" : "fields"}</text>
      <Packet path="M165 350 V376" dur={1.3} delay={0.5} colour={bad ? RED : PEACH} />

      <rect x="14" y="380" width="302" height="170" rx="14" fill={CREAM} />
      <circle cx="38" cy="400" r="9" fill="none" stroke={NAVY} strokeWidth="1.8" />
      <path d="M45 407 L53 415" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round" />
      <text x="68" y="404" fontSize="11.5" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="700">3.</tspan> Find, filter, rank</text>
      <rect x="24" y="418" width="282" height="56" rx="10" fill={bad ? "#FBE4E6" : "#DFEDE0"} />
      <text x="34" y="438" fontSize="10.5" fontWeight="700" fill={NAVY}>Find and filter</text>
      <text x="34" y="456" fontSize="10.5" fill={NAVY}>{bad ? "2.1M listings → 412 sofas" : "2.1M listings → 86 bags"}</text>
      {Array.from({ length: 36 }, (_, i) => {
        const on = lit.includes(i);
        return <rect key={`${bad}${i}`} x={186 + (i % 9) * 13} y={423 + Math.floor(i / 9) * 12} width="10" height="10" rx="2" fill={on ? (bad ? RED : GREEN) : SAGE} className={on ? "pl-ping" : undefined} style={on ? { animationDelay: `${(i % 7) * 0.22}s` } : undefined} />;
      })}
      <rect x="24" y="482" width="282" height="58" rx="10" fill="#F6E6CF" />
      <text x="34" y="504" fontSize="10.5" fontWeight="700" fill={NAVY}>Rank and show</text>
      <text x="34" y="522" fontSize="10.5" fill={NAVY}>{bad ? "the best sofas first" : "the best fit first"}</text>
      {[0, 1, 2].map((k) => (
        <g key={`${bad}r${k}`} style={d(1.4 + k * 0.2, "plDropIn .5s cubic-bezier(.3,1.4,.5,1)")}>
          <Item x={196 + k * 36} y={504} s={1.1} fill={["#8A5A3C", "#6E4A33", "#A66D45"][k]} />
          <circle cx={224 + k * 36} cy="500" r="7" fill="#E9B44C" />
          <text x={224 + k * 36} y="504" textAnchor="middle" fontSize="9" fontWeight="700" fill={NAVY}>{k + 1}</text>
        </g>
      ))}
      <path className="pl-svgwire" d="M306 511 H342 V130 H198" fill="none" stroke={bad ? RED : GREEN} strokeWidth="1.6" strokeDasharray="4 5" />
      <path d="M197 126 L191 130 L197 134 Z" fill={bad ? RED : GREEN} />
      <text x="336" y="320" fontSize="11" fontWeight="700" fill={bad ? RED : GREEN} transform="rotate(-90 336 320)" textAnchor="middle">{bad ? "a tidy page of sofas" : "the page"}</text>
      <Packet path="M306 511 H342 V130 H196" dur={3} delay={1} colour={bad ? RED : GREEN} />
    </svg>
  );
}

/* ───────── Why an LLM: the same sentence, read as words and read as a request ───────── */
export function ReadScene() {
  const words = ["queen", "mattress", "firm", "under", "700", "no", "memory", "foam"];
  const fields: [string, string][] = [["size", "queen"], ["firmness", "firm"], ["price max", "$700"], ["exclude", "memory foam"]];
  return (
    <svg viewBox="0 0 346 318" width="100%" style={font} role="img" aria-label="The same search, queen mattress firm, under $700, no memory foam, read two ways. Keyword search turns it into a bag of words and skips no, so a memory foam mattress ranks first. An LLM reads it as a request: size queen, firmness firm, price up to $700, exclude memory foam, so a firm hybrid mattress comes first.">
      <rect x="20" y="4" width="306" height="34" rx="17" fill={NAVY} />
      <text x="173" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill={CREAM}>“queen mattress firm, under $700, <tspan fill={PEACH}>no memory foam</tspan>”</text>
      <path className="pl-svgwire" d="M120 40 L86 64 M226 40 L260 64" stroke={EDGE} strokeWidth="2" strokeDasharray="5 5" fill="none" />
      {/* lanes */}
      <rect x="2" y="66" width="166" height="248" rx="16" fill={CREAM} stroke="#D5C9AF" strokeWidth="1.5" />
      <rect x="178" y="66" width="166" height="248" rx="16" fill={CREAM} stroke={GREEN} strokeWidth="2" />
      <text x="85" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill={MUTED} letterSpacing="1">KEYWORD SEARCH</text>
      <text x="261" y="88" textAnchor="middle" fontSize="10" fontWeight="800" fill={GREEN} letterSpacing="1">AN LLM READS IT</text>
      <text x="85" y="104" textAnchor="middle" fontSize="9.5" fill={MUTED}>a bag of words</text>
      <text x="261" y="104" textAnchor="middle" fontSize="9.5" fill={MUTED}>a request, as fields</text>
      {words.map((w, k) => {
        const x = 12 + (k % 3) * 50, y = 116 + Math.floor(k / 3) * 28, skip = w === "no";
        return (
          <g key={w} style={d(0.3 + k * 0.12, "plChip .45s cubic-bezier(.2,.9,.3,1.4)")} opacity={skip ? 0.45 : 1}>
            <rect x={x} y={y} width="46" height="22" rx="6" fill={skip ? SAND : "#E6E0D2"} stroke={EDGE} strokeDasharray={skip ? "3 3" : undefined} />
            <text x={x + 23} y={y + 15} textAnchor="middle" fontSize="10" fontWeight="700" fill={NAVY}>{w}</text>
            {skip && <path d={`M${x + 6} ${y + 11} H${x + 40}`} stroke={RED} strokeWidth="2" style={d(1.6, "plDraw .5s")} />}
          </g>
        );
      })}
      <text x="85" y="216" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={RED} style={d(1.8)}>“no” is skipped</text>
      {fields.map(([k, v], i) => (
        <g key={k} style={d(0.5 + i * 0.25, "plChip .45s cubic-bezier(.2,.9,.3,1.4)")}>
          <text x="190" y={128 + i * 26} fontSize="9" fontWeight="700" fill={MUTED}>{k}</text>
          <rect x="246" y={114 + i * 26} width="90" height="20" rx="10" fill={k === "exclude" ? RED : PEACH} />
          <text x="291" y={128 + i * 26} textAnchor="middle" fontSize="10" fontWeight="700" fill={k === "exclude" ? CREAM : NAVY}>{v}</text>
        </g>
      ))}
      {/* results */}
      <g style={d(2.1)}>
        <rect x="12" y="232" width="146" height="70" rx="10" fill="#FBE4E6" stroke={RED} strokeWidth="1.5" />
        <rect x="22" y="246" width="42" height="24" rx="5" fill="#F4F0E6" stroke={NAVY} strokeWidth="1.2" />
        <path d="M22 258 Q43 250 64 258" fill="none" stroke="#C9B8E8" strokeWidth="4" />
        <text x="72" y="256" fontSize="10" fontWeight="700" fill={NAVY}>Memory foam</text>
        <text x="72" y="269" fontSize="10" fontWeight="700" fill={NAVY}>mattress</text>
        <text x="22" y="292" fontSize="10" fontWeight="800" fill={RED}>✕ what they ruled out</text>
      </g>
      <g style={d(2.4)}>
        <rect x="188" y="232" width="146" height="70" rx="10" fill="#DFEDE0" stroke={GREEN} strokeWidth="1.5" />
        <rect x="198" y="246" width="42" height="24" rx="5" fill="#F4F0E6" stroke={NAVY} strokeWidth="1.2" />
        <path d="M198 252 H240 M198 258 H240 M198 264 H240" stroke={EDGE} strokeWidth="1.2" />
        <text x="248" y="256" fontSize="10" fontWeight="700" fill={NAVY}>Firm hybrid</text>
        <text x="248" y="269" fontSize="10" fontWeight="700" fill={NAVY}>queen, $649</text>
        <text x="198" y="292" fontSize="10" fontWeight="800" fill={GREEN}>✓ what they asked for</text>
      </g>
    </svg>
  );
}

/* ───────── Small icons for the six hard kinds of request ───────── */
export function TrapIcon({ k }: { k: string }) {
  const p = { width: 30, height: 30, viewBox: "0 0 30 30", "aria-hidden": true, fill: "none", stroke: NAVY, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "no") return <svg {...p}><circle cx="15" cy="15" r="10" fill={PEACH} /><path d="M8 8 L22 22" stroke={RED} strokeWidth="2.6" /></svg>;
  if (k === "brand") return <svg {...p}><path d="M15 9 C9 6 5 11 7 18 C9 24 13 25 15 23 C17 25 21 24 23 18 C25 11 21 6 15 9 Z" fill="#E86A5A" /><path d="M15 9 C15 6 17 4 19 4" /></svg>;
  if (k === "num") return <svg {...p}><rect x="4" y="8" width="22" height="14" rx="4" fill={SAND} /><text x="15" y="19" textAnchor="middle" fontSize="9" fontWeight="800" fill={NAVY} stroke="none">80k</text></svg>;
  if (k === "fit") return <svg {...p}><rect x="9" y="4" width="12" height="22" rx="3" fill={SAGE} /><rect x="7" y="2" width="16" height="26" rx="5" /></svg>;
  if (k === "idea") return <svg {...p}><rect x="6" y="12" width="18" height="13" rx="2" fill={PEACH} /><path d="M5 12 H25 M15 12 V25 M15 12 C11 6 7 9 11 12 M15 12 C19 6 23 9 19 12" /></svg>;
  return <svg {...p}><circle cx="15" cy="15" r="10" fill="#DDE3F7" /><path d="M5 15 H25 M15 5 C11 10 11 20 15 25 C19 20 19 10 15 5" /></svg>;
}

/* ───────── What an eval is: test set → model → check against the answer key → score, every release ───────── */
export function EvalScene({ right }: { right: number }) {
  const X = [8, 94, 180, 266], W = 72, pct = Math.round(right * 100), arc = 2 * Math.PI * 17;
  const lab: [string, string][] = [["Test set", "500 real searches"], ["The model", "Ask Ecomz"], ["Check each", "vs the answer key"], ["Score", `${pct}% right`]];
  return (
    <svg viewBox="0 0 346 176" width="100%" style={font} role="img" aria-label={`How an eval runs: a test set of 500 real searches goes through the model, Ask Ecomz. Each output is checked against the answer key, pass or fail. The result is a score, ${pct}% right. Then it runs again on every release.`}>
      {[0, 1, 2].map((k) => <path key={k} className="pl-svgwire" d={`M${X[k] + W + 1} 46 H${X[k + 1] - 1}`} stroke={EDGE} strokeWidth="1.4" strokeDasharray="3 4" fill="none" />)}
      {[0, 1, 2].map((k) => <Packet key={`p${k}`} path={`M${X[k] + W} 46 H${X[k + 1]}`} dur={1.4} delay={k * 0.45} r={3} />)}
      {X.map((x, k) => (
        <g key={x} style={d(0.15 + k * 0.15)}>
          <rect x={x} y="12" width={W} height="68" rx="14" fill={k === 3 ? "#F6E6CF" : CREAM} stroke={EDGE} strokeWidth="1" />
          <text x={x + W / 2} y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill={NAVY}>{lab[k][0]}</text>
          <text x={x + W / 2} y="112" textAnchor="middle" fontSize="9.5" fill={MUTED}>{lab[k][1]}</text>
        </g>
      ))}
      {/* test set: a stack of search cards */}
      {[2, 1, 0].map((k) => <rect key={k} x={22 + k * 4} y={26 + k * 5} width="36" height="26" rx="5" fill={k ? SAND : CREAM} stroke={EDGE} strokeWidth="1" />)}
      <path d="M27 36 H50 M27 42 H44" stroke={EDGE} strokeWidth="1.2" strokeLinecap="round" />
      <text x="44" y="72" textAnchor="middle" fontSize="10" fontWeight="800" fill={NAVY}>× 500</text>
      {/* model chip */}
      <rect x="112" y="26" width="36" height="36" rx="9" fill={NAVY} />
      <text x="130" y="48" textAnchor="middle" fontSize="10" fontWeight="800" fill={PEACH}>LLM</text>
      <path d="M118 26 V21 M130 26 V21 M142 26 V21 M118 62 V67 M130 62 V67 M142 62 V67" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
      {/* check: output vs key */}
      <rect x="190" y="24" width="24" height="16" rx="4" fill={SAND} stroke={EDGE} strokeWidth="1" />
      <rect x="190" y="46" width="24" height="16" rx="4" fill={PEACH} stroke={EDGE} strokeWidth="1" />
      <text x="202" y="35" textAnchor="middle" fontSize="7" fontWeight="700" fill={MUTED}>out</text>
      <text x="202" y="57" textAnchor="middle" fontSize="7" fontWeight="700" fill={NAVY}>key</text>
      <g style={d(1.1, "plStamp .45s")}><circle cx="232" cy="32" r="8" fill={GREEN} /><path d="M228 32 l3 3 l5 -6" stroke={CREAM} strokeWidth="1.8" fill="none" strokeLinecap="round" /></g>
      <g style={d(1.4, "plStamp .45s")}><circle cx="232" cy="54" r="8" fill={RED} /><path d="M229 51 l6 6 M235 51 l-6 6" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" /></g>
      {/* score ring */}
      <circle cx="302" cy="46" r="17" fill="none" stroke="rgba(138,127,108,.25)" strokeWidth="5" />
      <circle cx="302" cy="46" r="17" fill="none" stroke="#C2703F" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${arc * right} ${arc}`} transform="rotate(-90 302 46)" style={d(1.6)} />
      <text x="302" y="50" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={NAVY}>{pct}%</text>
      {/* every release */}
      <path className="pl-svgwire" d="M302 120 V146 Q302 158 290 158 H142 Q130 158 130 146 V120" stroke="#C2703F" strokeWidth="1.4" strokeDasharray="3 4" fill="none" />
      <path d="M126 124 L130 118 L134 124" stroke="#C2703F" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="216" y="152" textAnchor="middle" fontSize="10" fontWeight="700" fill="#9A4A28">same exam, every new release</text>
    </svg>
  );
}

/* ───────── Why read by hand: the automated check says PASS, your eyes catch the "no" ───────── */
export function ByEyeScene() {
  return (
    <svg viewBox="0 0 346 176" width="100%" style={font} role="img" aria-label="An automated check holds up a PASS sign because the results are mattresses. A person with a magnifying glass reads the same search, queen mattress firm, no memory foam, spots the words no memory foam, and sees the top result is a memory foam mattress: FAIL.">
      <rect x="0.5" y="0.5" width="160" height="175" rx="16" fill={CREAM} stroke="rgba(138,127,108,.45)" strokeWidth="1" />
      <rect x="185.5" y="0.5" width="160" height="175" rx="16" fill={CREAM} stroke={RED} strokeWidth="1.2" />
      <text x="80" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={MUTED} letterSpacing="1">AUTOMATED CHECK</text>
      <text x="266" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={MUTED} letterSpacing="1">YOU, READING IT</text>
      {/* robot */}
      <g transform="translate(28 40)">
        <path d="M24 6 V0" stroke={NAVY} strokeWidth="1.4" /><circle cx="24" cy="-1" r="2.6" fill="#E08F68" className="pl-blink" />
        <rect x="6" y="6" width="36" height="30" rx="9" fill={NAVY} />
        <circle cx="17" cy="20" r="3.2" fill={PEACH} /><circle cx="31" cy="20" r="3.2" fill={PEACH} />
        <path d="M17 29 Q24 32 31 29" fill="none" stroke={PEACH} strokeWidth="1.3" strokeLinecap="round" />
        <rect x="10" y="40" width="28" height="34" rx="6" fill={NAVY} />
        <g className="pl-raise" style={{ transformOrigin: "40px 50px" }}>
          <path d="M38 50 L58 36" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <g transform="rotate(-6 74 30)">
            <rect x="52" y="16" width="50" height="26" rx="5" fill={CREAM} stroke={GREEN} strokeWidth="1.6" />
            <text x="77" y="34" textAnchor="middle" fontSize="13" fontWeight="900" fill={GREEN}>PASS</text>
          </g>
        </g>
      </g>
      <text x="80" y="140" textAnchor="middle" fontSize="10.5" fill={MUTED}>“Are they mattresses?”</text>
      <text x="80" y="157" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={GREEN}>Yes → PASS</text>
      {/* reader */}
      <rect x="195" y="32" width="141" height="38" rx="10" fill={SAND} stroke="rgba(138,127,108,.5)" />
      <text x="203" y="47" fontSize="9.5" fontWeight="700" fill={NAVY}>queen mattress firm,</text>
      <text x="203" y="61" fontSize="9.5" fontWeight="700" fill={NAVY}>under $700, <tspan fill={RED} className="pl-hl" style={{ animationDelay: "1.2s" }}>no memory foam</tspan></text>
      <g className="pl-scan">
        <circle cx="214" cy="56" r="12" fill="rgba(255,255,255,.35)" stroke={NAVY} strokeWidth="1.8" />
        <path d="M222 65 L230 74" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect x="198" y="84" width="58" height="34" rx="7" fill="#FBE4E6" stroke={RED} strokeWidth="1" />
      <path d="M204 104 Q227 96 250 104" fill="none" stroke="#C9B8A0" strokeWidth="3.5" />
      <text x="227" y="115" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={RED}>memory foam</text>
      <text x="227" y="93" textAnchor="middle" fontSize="7" fontWeight="700" fill={MUTED}>RESULT #1</text>
      <Head x={306} y={104} s={0.62} body={BROWN} mood="cross" />
      <text x="266" y="140" textAnchor="middle" fontSize="10.5" fill={MUTED}>“They said no memory foam.”</text>
      <text x="266" y="157" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={RED}>“No” lost → FAIL</text>
    </svg>
  );
}

/* ───────── Why an LLM: one small drawing per approach ───────── */
export function ApproachArt({ k }: { k: "kw" | "rules" | "llm" }) {
  const box = { display: "block", fontFamily: "Inter, sans-serif" } as CSSProperties;
  if (k === "kw") return (
    <svg viewBox="-16 0 152 96" width="100%" style={box} role="img" aria-label="Keyword search: the words memory and foam match a memory foam mattress. The word no drops out.">
      {[["no", 4, true], ["memory", 26, false], ["foam", 74, false]].map(([w, x, drop], i) => (
        <g key={w as string} className={drop ? "lb-fall" : undefined} style={drop ? undefined : d(0.2 + i * 0.15, "plChip .45s cubic-bezier(.2,.9,.3,1.4)")}>
          <rect x={x as number} y="6" width={drop ? 20 : 44} height="16" rx="5" fill={drop ? SAND : PEACH} stroke={drop ? EDGE : "none"} strokeDasharray={drop ? "2 2" : undefined} />
          <text x={(x as number) + (drop ? 10 : 22)} y="17" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={NAVY}>{w as string}</text>
        </g>
      ))}
      <path d="M48 24 V40 M96 24 V40" stroke={EDGE} strokeWidth="1" strokeDasharray="2 3" className="pl-svgwire" />
      <rect x="-8" y="44" width="136" height="44" rx="8" fill="#FBE4E6" stroke={RED} strokeWidth="1" style={d(0.9)} />
      <path d="M2 66 Q22 58 42 66" fill="none" stroke="#C9B8A0" strokeWidth="4" style={d(1)} />
      <text x="52" y="62" fontSize="8.5" fontWeight="700" fill={NAVY} style={d(1)}>Memory foam</text>
      <text x="52" y="73" fontSize="8.5" fontWeight="700" fill={NAVY} style={d(1)}>mattress</text>
      <text x="60" y="83" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={RED} style={d(1.2)}>✕ ranks first</text>
    </svg>
  );
  if (k === "rules") return (
    <svg viewBox="-16 0 152 96" width="100%" style={box} role="img" aria-label="Rules: a stack of if-then cards. The rule under a number means price turns under 80k miles into a price of 80,000 dollars. Every fix adds another card.">
      {[3, 2, 1].map((j) => <rect key={j} x={8 + j * 4} y={6 + j * 4} width="70" height="30" rx="5" fill={j === 1 ? CREAM : SAND} stroke={EDGE} strokeWidth="1" style={d(0.1 + (3 - j) * 0.15, "plDropIn .45s")} />)}
      <text x="18" y="22" fontSize="7.5" fontWeight="800" fill={MUTED} style={d(0.6)}>IF “under N”</text>
      <text x="18" y="33" fontSize="7.5" fontWeight="800" fill={NAVY} style={d(0.6)}>THEN price ≤ N</text>
      <rect x="88" y="12" width="40" height="16" rx="5" fill="#FFF3DF" stroke="#D9A441" strokeWidth="1" style={d(0.9, "plChip .45s cubic-bezier(.2,.9,.3,1.4)")} />
      <text x="108" y="23" textAnchor="middle" fontSize="7.5" fontWeight="700" fill={NAVY} style={d(0.9)}>+1 rule</text>
      <rect x="-12" y="50" width="74" height="16" rx="5" fill={PEACH} style={d(1)} />
      <text x="25" y="61" textAnchor="middle" fontSize="8" fontWeight="700" fill={NAVY} style={d(1)}>under 80k miles</text>
      <path d="M64 58 H76" stroke={EDGE} strokeWidth="1" className="pl-svgwire" strokeDasharray="2 3" />
      <path d="M74 55 L78 58 L74 61" stroke={EDGE} strokeWidth="1" fill="none" />
      <rect x="80" y="50" width="48" height="16" rx="5" fill="#FBE4E6" stroke={RED} strokeWidth="1" style={d(1.3, "plStamp .45s")} />
      <text x="104" y="61" textAnchor="middle" fontSize="8" fontWeight="800" fill={RED} style={d(1.3)}>$80,000</text>
      <text x="60" y="84" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={RED} style={d(1.5)}>✕ miles read as dollars</text>
    </svg>
  );
  return (
    <svg viewBox="-16 0 152 96" width="100%" style={box} role="img" aria-label="An LLM reads the whole sentence and writes fields: queen, firm, price up to 700 dollars, exclude memory foam.">
      <rect x="-14" y="6" width="148" height="16" rx="8" fill={NAVY} />
      <text x="60" y="17" textAnchor="middle" fontSize="7" fontWeight="700" fill={CREAM}>“queen, firm, under $700, <tspan fill={PEACH}>no memory foam</tspan>”</text>
      <path d="M60 24 V32" stroke={EDGE} strokeWidth="1" strokeDasharray="2 3" className="pl-svgwire" />
      <rect x="46" y="32" width="28" height="18" rx="5" fill={NAVY} style={d(0.3)} />
      <text x="60" y="44" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={PEACH} style={d(0.3)}>LLM</text>
      <rect className="pl-blink" x="69" y="35" width="3" height="3" rx="1.5" fill={PEACH} />
      {[["size", "queen", 6, 56], ["firm", "firm", 62, 56], ["price ≤", "$700", 6, 76], ["exclude", "mem. foam", 62, 76]].map(([a, b, x, y], i) => (
        <g key={a as string} style={d(0.6 + i * 0.2, "plChip .45s cubic-bezier(.2,.9,.3,1.4)")}>
          <rect x={x as number} y={y as number} width="52" height="16" rx="8" fill={a === "exclude" ? RED : PEACH} />
          <text x={(x as number) + 26} y={(y as number) + 11} textAnchor="middle" fontSize="7.5" fontWeight="700" fill={a === "exclude" ? CREAM : NAVY}>{b as string}</text>
        </g>
      ))}
    </svg>
  );
}

/* ───────── Why the PM chose the LLM: swap step one, keep the rest ───────── */
export function SwapScene() {
  const rest = ["Find", "Filter", "Rank", "Show"];
  return (
    <svg viewBox="0 0 346 118" width="100%" style={font} role="img" aria-label="The search pipeline. Only step one, Understand, is replaced by the LLM. Find, filter, rank and show stay exactly as they were.">
      <rect x="6" y="2" width="66" height="30" rx="8" fill={SAND} stroke={EDGE} strokeWidth="1" strokeDasharray="3 3" opacity=".8" />
      <text x="39" y="21" textAnchor="middle" fontSize="9" fontWeight="700" fill={MUTED} style={{ textDecoration: "line-through" }}>keywords</text>
      <g className="lb-swapin">
        <rect x="6" y="44" width="66" height="40" rx="10" fill={NAVY} />
        <text x="39" y="62" textAnchor="middle" fontSize="10" fontWeight="800" fill={CREAM}>Understand</text>
        <text x="39" y="76" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={PEACH}>the LLM · new</text>
      </g>
      <path className="pl-svgwire" d="M74 64 H340" stroke={EDGE} strokeWidth="1.2" strokeDasharray="3 4" fill="none" />
      <Packet path="M72 64 H340" dur={2.4} r={3} />
      {rest.map((p, k) => {
        const x = 84 + k * 65;
        return (
          <g key={p} style={d(0.2 + k * 0.1)}>
            <rect x={x} y="44" width="58" height="40" rx="10" fill={CREAM} stroke={EDGE} strokeWidth="1" />
            <text x={x + 29} y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill={NAVY}>{p}</text>
          </g>
        );
      })}
      <path d="M84 94 H340" stroke={EDGE} strokeWidth="1" />
      <path d="M84 90 V98 M340 90 V98" stroke={EDGE} strokeWidth="1" />
      <text x="212" y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={MUTED}>same engine as before, untouched</text>
      <text x="39" y="110" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#9A4A28">one small job</text>
    </svg>
  );
}

/* ───────── The catch: keyword search fails loudly, the LLM fails quietly ───────── */
export function LoudQuietScene() {
  const phone = (x: number, title: string, tidy: boolean) => (
    <g>
      <rect x={x} y="14" width="86" height="104" rx="12" fill={NAVY} />
      <rect x={x + 5} y="20" width="76" height="92" rx="8" fill={CREAM} />
      {tidy
        ? [0, 1, 2].map((k) => <g key={k} style={d(0.3 + k * 0.15, "plDropIn .45s")}><rect x={x + 10} y={26 + k * 28} width="66" height="22" rx="5" fill={SAND} /><MiniSofa x={x + 13} y={28 + k * 28} s={0.7} fill={["#8A5A3C", "#6E4A33", "#A66D45"][k]} /><path d={`M${x + 36} ${34 + k * 28} H${x + 70} M${x + 36} ${40 + k * 28} H${x + 60}`} stroke={EDGE} strokeWidth="1.5" strokeLinecap="round" /></g>)
        : [[12, 26, -6], [40, 48, 8], [16, 70, -3], [44, 88, 5]].map(([dx, y, r], k) => <g key={k} transform={`rotate(${r} ${x + 43} ${y + 8})`} style={d(0.3 + k * 0.1, "plDropIn .45s")}><rect x={x + dx} y={y} width="34" height="14" rx="3" fill={k % 2 ? "#E6DCC8" : "#F0E2CC"} stroke={EDGE} strokeWidth=".8" /></g>)}
      <text x={x + 43} y="8" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={MUTED} letterSpacing=".5">{title}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 346 168" width="100%" style={font} role="img" aria-label="Keyword search fails loudly: a messy page anyone can see is wrong. The LLM fails quietly: a tidy page of sofas for a Coach bag search, which looks fine at a glance.">
      {phone(28, "KEYWORD SEARCH", false)}
      {phone(232, "ASK ECOMZ", true)}
      <g style={d(1, "plStamp .45s")}><rect x="20" y="126" width="102" height="20" rx="10" fill="#FFF3DF" stroke="#D9A441" /><text x="71" y="140" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#8A6A1F">messy: you notice</text></g>
      <g style={d(1.2, "plStamp .45s")}><rect x="216" y="126" width="118" height="20" rx="10" fill="#FBE4E6" stroke={RED} /><text x="275" y="140" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={RED}>tidy: nobody notices</text></g>
      <text x="173" y="70" textAnchor="middle" fontSize="20" fontWeight="800" fill={EDGE}>vs</text>
      <text x="275" y="162" textAnchor="middle" fontSize="9" fill={MUTED}>sofas, for a Coach bag search</text>
    </svg>
  );
}

/* ───────── A leader's portrait with a badge for what they care about ───────── */
export function LeaderAvatar({ k }: { k: number }) {
  const body = ["#2F6B4F", "#C2703F", NAVY, "#9A4A28"][k % 4], hair = ["#14151F", "#5C3A20", "#3A2A20", "#14151F"][k % 4], bg = ["#E4EFE2", "#F8E1CF", "#EDE6D8", "#F4E4C8"][k % 4];
  const badge = [
    <path key="b" d="M-5 4 V0 M0 4 V-4 M5 4 V-1" stroke={CREAM} strokeWidth="1.8" strokeLinecap="round" />,
    <path key="b" d="M0 -5 L5 -3 V1 C5 4 2 5.5 0 6 C-2 5.5 -5 4 -5 1 V-3 Z" fill="none" stroke={CREAM} strokeWidth="1.5" strokeLinejoin="round" />,
    <text key="b" x="0" y="3.5" textAnchor="middle" fontSize="10" fontWeight="800" fill={CREAM}>$</text>,
    <path key="b" d="M-5 3 A5.5 5.5 0 0 1 5 3 M0 3 L3 -2" fill="none" stroke={CREAM} strokeWidth="1.6" strokeLinecap="round" />,
  ][k % 4];
  return (
    <svg viewBox="0 0 60 60" width="52" height="52" aria-hidden="true" style={{ flex: "none", overflow: "visible" }}>
      <circle cx="28" cy="28" r="27" fill={bg} />
      <clipPath id={`lbAv${k}`}><circle cx="28" cy="28" r="27" /></clipPath>
      <g clipPath={`url(#lbAv${k})`}>
        <path d="M8 60 C8 42 18 36 28 36 C38 36 48 42 48 60 Z" fill={body} />
        <circle cx="28" cy="24" r="10" fill={SKIN} />
        <path d="M18 24 C16 10 40 10 38 22 C33 18 27 17 24 14 C22 19 20 22 18 24 Z" fill={hair} />
        <circle cx="24.5" cy="25" r="1.2" fill={NAVY} /><circle cx="31.5" cy="25" r="1.2" fill={NAVY} />
        <path d="M25 30 Q28 28.5 31 30" fill="none" stroke={NAVY} strokeWidth="1.1" strokeLinecap="round" />
      </g>
      <g transform="translate(49 47)"><circle r="9" fill={body} stroke={CREAM} strokeWidth="2" />{badge}</g>
    </svg>
  );
}

export const C = { NAVY, GREEN, RED, PEACH, SAGE, CREAM, SAND, MUTED, BRIGHT };

/* ───────── Small app icons: shopping, table booking, food, hotel, travel, calendar ───────── */
function AppGlyph({ k, c = NAVY }: { k: string; c?: string }) {
  const s = { fill: "none", stroke: c, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "shop") return <g {...s}><path d="M-8 -6 H-6 L-3 5 H6 L8 -3 H-5" /><circle cx="-2" cy="8.5" r="1.3" fill={c} /><circle cx="5" cy="8.5" r="1.3" fill={c} /></g>;
  if (k === "table") return <g {...s}><path d="M-6 -8 V8 M-9 -8 V-3 Q-9 0 -6 0 Q-3 0 -3 -3 V-8" /><path d="M5 8 V-8 Q9 -5 9 0 H5" /></g>;
  if (k === "food") return <g {...s}><path d="M-8 -6 Q0 -10 8 -6 L0 9 Z" /><circle cx="-1" cy="-3" r="1.2" fill={c} /><circle cx="2.5" cy="1" r="1.2" fill={c} /></g>;
  if (k === "hotel") return <g {...s}><path d="M-9 7 V-6 M-9 2 H9 V7 M-9 -1 H-2 V2" /><circle cx="-5.5" cy="-3" r="1.8" /></g>;
  if (k === "travel") return <g {...s}><path d="M-9 1 L9 -6 L4 8 L1 2 Z M1 2 L9 -6" /></g>;
  return <g {...s}><rect x="-8" y="-7" width="16" height="15" rx="2" /><path d="M-8 -2 H8 M-4 -9 V-5 M4 -9 V-5" /></g>;
}
export function AppIcon({ k, size = 34, tint = "#FBE7D6" }: { k: string; size?: number; tint?: string }) {
  return (
    <svg viewBox="-17 -17 34 34" width={size} height={size} style={{ display: "block", flex: "none" }} aria-hidden="true">
      <rect x="-16" y="-16" width="32" height="32" rx="9" fill={tint} stroke="rgba(154,74,40,.35)" strokeWidth="1" />
      <AppGlyph k={k} />
    </svg>
  );
}

/* ───────── One pattern, many apps: sentence → LLM → fields → something acts on them ───────── */
export function PatternScene() {
  const reduced = useReduced();
  const apps = [
    { k: "shop", l: ["queen mattress,", "no memory foam"], f: [["product", "mattress"], ["exclude", "memory foam"]], a: "ranks mattresses" },
    { k: "table", l: ["table for 4,", "friday at 7"], f: [["party size", "4"], ["time", "Fri, 7 pm"]], a: "books a table" },
    { k: "food", l: ["large pizza,", "no mushrooms"], f: [["item", "pizza"], ["exclude", "mushrooms"]], a: "shows menus" },
    { k: "hotel", l: ["near disneyland,", "pet friendly"], f: [["near", "Disneyland"], ["must allow", "pets"]], a: "lists hotels" },
  ];
  const cyc = (k: number): CSSProperties => reduced ? { opacity: k === 0 ? 1 : 0 } : { animation: `lbCyc 12s ${k * 3}s infinite both` };
  return (
    <svg viewBox="0 0 346 150" width="100%" style={font} role="img" aria-label="The same pattern in four apps. A sentence goes to an LLM, the LLM writes fields, and a system acts on them: shopping search ranks mattresses, a booking app books a table, a food app shows menus, a hotel app lists hotels.">
      {/* sentence bubble */}
      <rect x="6" y="34" width="104" height="50" rx="12" fill={CREAM} stroke={EDGE} strokeWidth="1" />
      <path d="M22 84 L18 96 L32 84" fill={CREAM} stroke={EDGE} strokeWidth="1" strokeLinejoin="round" />
      <path d="M22.6 83.4 H31.4" stroke={CREAM} strokeWidth="2" />
      {apps.map((x, k) => <g key={x.k} style={cyc(k)}>
        <text x="16" y="56" fontSize="9.5" fontWeight="600" fill={NAVY}>{x.l[0]}</text>
        <text x="16" y="70" fontSize="9.5" fontWeight="600" fill={NAVY}>{x.l[1]}</text>
      </g>)}
      {/* LLM */}
      <path className="pl-svgwire" d="M112 59 H134" stroke={EDGE} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      <Packet path="M110 59 H134" dur={1.6} />
      <circle cx="152" cy="59" r="17" fill={NAVY} />
      <text x="152" y="62.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={CREAM}>LLM</text>
      <path className="pl-svgwire" d="M170 59 H186" stroke={EDGE} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      <Packet path="M169 59 H187" dur={1.6} delay={0.6} />
      {/* fields card */}
      <rect x="188" y="30" width="104" height="58" rx="10" fill="#FBE7D6" stroke="rgba(154,74,40,.45)" strokeWidth="1" />
      {apps.map((x, k) => <g key={x.k} style={cyc(k)}>
        {x.f.map(([a, b], i) => <g key={a}>
          <text x="196" y={50 + i * 20} fontSize="7.5" fontWeight="700" fill={MUTED}>{a}</text>
          <rect x="196" y={53 + i * 20 - 0.5} width={Math.min(88, b.length * 5.4 + 10)} height="11" rx="5.5" fill={CREAM} stroke={EDGE} strokeWidth=".6" transform={`translate(0 ${-1})`} />
          <text x="201" y={61 + i * 20} fontSize="7.5" fontWeight="700" fill={NAVY}>{b}</text>
        </g>)}
      </g>)}
      <path className="pl-svgwire" d="M294 59 H306" stroke={EDGE} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      {/* the app that acts */}
      {apps.map((x, k) => <g key={x.k} style={cyc(k)}>
        <g transform="translate(325 59) scale(1.15)"><rect x="-16" y="-16" width="32" height="32" rx="9" fill={CREAM} stroke={EDGE} strokeWidth="1" /><AppGlyph k={x.k} /></g>
        <text x="325" y="96" textAnchor="middle" fontSize="8" fontWeight="700" fill="#9A4A28">{x.a}</text>
      </g>)}
      {/* labels */}
      <text x="58" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill={MUTED} letterSpacing=".6">1 · SENTENCE</text>
      <text x="152" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill={MUTED} letterSpacing=".6">2 · READ</text>
      <text x="240" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill={MUTED} letterSpacing=".6">3 · FIELDS</text>
      <text x="325" y="20" textAnchor="middle" fontSize="9" fontWeight="800" fill={MUTED} letterSpacing=".6">4 · ACT</text>
      {/* app dots */}
      {apps.map((x, k) => <g key={x.k}>
        <circle cx={143 + k * 20} cy="128" r="4" fill={EDGE} opacity=".35" />
        <circle cx={143 + k * 20} cy="128" r="4" fill="#C2703F" style={cyc(k)} />
      </g>)}
      <text x="173" y="145" textAnchor="middle" fontSize="8.5" fill={MUTED}>shopping · table booking · food · hotels</text>
    </svg>
  );
}
