"use client";
/**
 * Illustrated scenes for the Hinglish search act, drawn in the visual language of the
 * "Eval case files" canvas: flat shapes, navy ink, warm paper, peach filter chips, dashed live wires.
 * Every scene carries an aria-label that says what it shows.
 */
import type { CSSProperties } from "react";
import { useReduced } from "./fx";

const NAVY = "#1E2A44", BLUE = "#2A3F9E", BRIGHT = "#3552C8", GREEN = "#2F6B4F", RED = "#A8323E", PEACH = "#F2C4A8",
  SAGE = "#BFD8C2", LAV = "#D9D2F2", CREAM = "#FFFBF3", SAND = "#F3EADA", MUTED = "#5C554A", EDGE = "#8A7F6C", SKIN = "#D99A6C", GOLD = "#E9B44C";
const font: CSSProperties = { display: "block", fontFamily: "Inter, sans-serif", overflow: "visible" };
const d = (s: number, a = "plRise .45s"): CSSProperties => ({ animation: `${a} ${s}s both`, transformBox: "fill-box", transformOrigin: "center" });

/** A dot that travels along a path, forever. Hidden when the user prefers less motion. */
function Packet({ path, colour = "#E08F68", dur = 2.2, delay = 0, r = 5 }: { path: string; colour?: string; dur?: number; delay?: number; r?: number }) {
  const reduced = useReduced();
  if (reduced) return null;
  return (
    <circle r={r} fill={colour} stroke={CREAM} strokeWidth="1.5" opacity="0">
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".5 0 .5 1" />
      <animate attributeName="opacity" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.1;.85;1" />
    </circle>
  );
}

/** A tiny kurta, drawn in a 24×17 box. */
function MiniKurta({ x, y, s = 1, fill = "#FFFFFF" }: { x: number; y: number; s?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M7 1 L10 0 Q12 2.4 14 0 L17 1 L23 5 L21 8.5 L19 7.5 L19 17 L5 17 L5 7.5 L3 8.5 L1 5 Z" fill={fill} stroke={NAVY} strokeWidth={1.2 / s} strokeLinejoin="round" />;
}

function Person({ x, y, body = GREEN, hair = NAVY, s = 1, mood = "calm" }: { x: number; y: number; body?: string; hair?: string; s?: number; mood?: "calm" | "cross" | "think" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-24 40 C-24 18 -12 10 0 10 C12 10 24 18 24 40 Z" fill={body} />
      <circle cx="0" cy="-8" r="15" fill={SKIN} />
      <path d="M-15 -7 C-17 -27 15 -29 15 -10 C8 -12 2 -15 -2 -19 C-4 -12 -9 -8 -15 -7 Z" fill={hair} />
      <circle cx="-5" cy="-6" r="1.8" fill={NAVY} /><circle cx="5" cy="-6" r="1.8" fill={NAVY} />
      {mood === "cross" && <path d="M-9 -12 L-3 -9 M9 -12 L3 -9" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />}
      {mood === "cross" ? <path d="M-5 3 Q0 -1 5 3" fill="none" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
        : mood === "think" ? <path d="M-3 2 H4" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" />
        : <path d="M-4 1 Q0 4 4 1" fill="none" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />}
    </g>
  );
}

/* ───────── Screen 1: the angry shopper ───────── */
export function ShopperScene() {
  return (
    <svg viewBox="0 0 346 128" width="100%" style={font} role="img" aria-label="An unhappy shopper holding a phone says: Maine safed bola tha! (I said white!)">
      <ellipse cx="54" cy="122" rx="52" ry="5" fill="#DCD1BC" />
      <path d="M14 122 C14 88 30 76 54 76 C78 76 94 88 94 122 Z" fill={BLUE} />
      <rect x="47" y="64" width="14" height="16" fill={SKIN} />
      <circle cx="54" cy="48" r="24" fill={SKIN} />
      <path d="M29 50 C22 14 80 10 80 42 C68 42 56 36 50 28 C46 42 38 48 29 50 Z" fill={NAVY} />
      <path d="M45 45 L55 50 M74 45 L65 50" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
      <circle cx="52" cy="54" r="2.6" fill={NAVY} /><circle cx="68" cy="54" r="2.6" fill={NAVY} />
      <path d="M52 67 Q60 59 69 66" fill="none" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
      <g className="pl-zap"><path d="M82 18 L88 8 M88 26 L99 21 M14 24 L8 15" stroke={RED} strokeWidth="3" strokeLinecap="round" /></g>
      <path d="M28 100 Q40 124 76 108" fill="none" stroke="#22306E" strokeWidth="13" strokeLinecap="round" />
      <g className="pl-shake" style={{ transformOrigin: "88px 100px" }}>
        <g transform="rotate(10 88 100)">
          <rect x="74" y="78" width="28" height="46" rx="6" fill={NAVY} /><rect x="77" y="83" width="22" height="36" rx="3" fill={CREAM} />
          <MiniKurta x={80} y={88} s={0.7} fill="#E8A0B4" /><MiniKurta x={84} y={102} s={0.6} fill="#E9C46A" />
        </g>
      </g>
      <circle cx="76" cy="110" r="7" fill={SKIN} />
      <g className="pl-pop" style={{ transformOrigin: "120px 50px", animationDelay: ".5s" }}>
        <path d="M112 52 L128 42 V64 Z" fill={RED} />
        <rect x="124" y="16" width="218" height="66" rx="20" fill={RED} />
        <text x="233" y="46" textAnchor="middle" fontSize="17" fontWeight="800" fill={CREAM}>“Maine SAFED bola tha!”</text>
        <text x="233" y="67" textAnchor="middle" fontSize="12" fill={CREAM} opacity=".85">I said WHITE!</text>
      </g>
    </svg>
  );
}

/* ───────── Screen 2: how search should work ───────── */
export function HowScene() {
  const chips: [string, number, number][] = [["kurta", 24, 52], ["white", 82, 52], ["men", 140, 44], ["≤ ₹1000", 190, 66]];
  const lit = [1, 8, 11, 15, 20, 26, 33];
  return (
    <svg viewBox="0 0 346 562" width="100%" style={font} role="img" aria-label="How search should work. The shopper types safed kurta gents ke liye 1000 ke andar. An AI language model turns the words into filters: kurta, white, men, at most 1000 rupees. The search engine retrieves 31 matching kurtas out of 212, ranks the best fit first, and sends white men's kurtas back to the phone.">
      {/* shopper + phone */}
      <path d="M8 148 C8 116 20 106 40 106 C60 106 72 116 72 148 Z" fill={BLUE} />
      <circle cx="40" cy="86" r="17" fill={SKIN} />
      <path d="M22 88 C18 62 56 60 58 80 C48 80 40 77 36 72 C34 82 28 86 22 88 Z" fill={NAVY} />
      <circle cx="44" cy="87" r="2" fill={NAVY} /><circle cx="53" cy="87" r="2" fill={NAVY} />
      <path d="M45 94 Q49 97 53 94" fill="none" stroke={NAVY} strokeWidth="1.5" />
      <path d="M54 120 Q68 146 92 128" fill="none" stroke="#22306E" strokeWidth="11" strokeLinecap="round" />
      <rect x="86" y="4" width="100" height="146" rx="14" fill={NAVY} />
      <rect x="92" y="12" width="88" height="130" rx="8" fill={CREAM} />
      <rect x="96" y="18" width="80" height="18" rx="9" fill={SAND} stroke={EDGE} />
      <text x="102" y="30" fontSize="9" fontWeight="700" fill={NAVY}>safed kurta ge</text>
      <rect className="pl-blink" x="171" y="22" width="1.5" height="10" fill={NAVY} />
      {[0, 1, 2].map((k) => (
        <g key={k} style={d(2.6 + k * 0.15)}>
          <rect x="96" y={44 + k * 32} width="80" height="28" rx="6" fill={SAND} />
          <MiniKurta x={99} y={49 + k * 32} s={0.82} />
          <text x="124" y={56 + k * 32} fontSize="10" fontWeight="700" fill={NAVY}>{["₹899", "₹749", "₹999"][k]}</text>
          <text x="124" y={66 + k * 32} fontSize="8.5" fill={MUTED}>{["Classic white", "Ivory cotton", "Chikan white"][k]}</text>
        </g>
      ))}
      <circle cx="89" cy="126" r="7" fill={SKIN} />
      <text x="194" y="16" fontSize="12" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="800">1.</tspan> Shopper searches</text>
      <path d="M184 56 L193 49 V63 Z" fill={NAVY} />
      <rect x="192" y="26" width="154" height="72" rx="14" fill={NAVY} />
      <text x="203" y="47" fontSize="13" fontWeight="600" fill={CREAM}>“<tspan fill={PEACH} fontWeight="800">Safed</tspan> kurta,</text>
      <text x="203" y="66" fontSize="13" fontWeight="600" fill={CREAM}><tspan fill={PEACH} fontWeight="800">gents</tspan> ke liye,</text>
      <text x="203" y="85" fontSize="13" fontWeight="600" fill={CREAM}><tspan fill={PEACH} fontWeight="800">1000</tspan> ke andar”</text>
      <text x="200" y="114" fontSize="10" fontStyle="italic" fill={MUTED}>white · for men · under ₹1000</text>

      {/* query wire */}
      <path className="pl-svgwire" d="M110 152 V184" fill="none" stroke={BRIGHT} strokeWidth="3" strokeDasharray="7 7" />
      <path d="M104 184 L110 192 L116 184 Z" fill={BRIGHT} />
      <text x="122" y="176" fontSize="11" fontWeight="700" fill={BRIGHT}>query</text>
      <Packet path="M110 150 V190" dur={1.6} />

      {/* backend */}
      <rect x="2" y="196" width="326" height="358" rx="18" fill="#EBE0C9" stroke={EDGE} strokeDasharray="4 4" />
      <text x="16" y="216" fontSize="10" fontWeight="700" fill={MUTED} letterSpacing="1">BACKEND</text>

      <rect x="14" y="224" width="302" height="100" rx="14" fill={CREAM} />
      <g transform="translate(22 232)">
        <path d="M9 4V0 M19 4V0 M29 4V0 M9 38V34 M19 38V34 M29 38V34 M0 11H4 M0 19H4 M0 27H4 M34 11H38 M34 19H38 M34 27H38" stroke={BLUE} strokeWidth="2.2" strokeLinecap="round" />
        <rect x="4" y="4" width="30" height="30" rx="8" fill={BLUE} />
        <text x="19" y="23" textAnchor="middle" fontSize="10" fontWeight="800" fill={CREAM}>LLM</text>
        <rect className="pl-blink" x="27" y="8" width="4" height="4" rx="2" fill={PEACH} />
      </g>
      <text x="70" y="250" fontSize="13" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="800">2.</tspan> LLM understands the words</text>
      <text x="70" y="266" fontSize="11" fill={MUTED}>and writes them as filters</text>
      {chips.map(([t, x, w], k) => (
        <g key={t} style={d(0.6 + k * 0.25, "plChip .5s cubic-bezier(.2,.9,.3,1.4)")}>
          <rect x={x} y="286" width={w} height="24" rx="12" fill={PEACH} />
          <text x={x + w / 2} y="302" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>{t}</text>
        </g>
      ))}

      <path className="pl-svgwire" d="M165 326 V344" fill="none" stroke={BRIGHT} strokeWidth="3" strokeDasharray="7 7" />
      <path d="M159 344 L165 352 L171 344 Z" fill={BRIGHT} />
      <text x="177" y="342" fontSize="11" fontWeight="700" fill={BRIGHT}>filters</text>
      <Packet path="M165 322 V350" dur={1.3} delay={0.5} colour={PEACH} />

      <rect x="14" y="354" width="302" height="190" rx="14" fill={CREAM} />
      <circle cx="38" cy="376" r="9" fill="none" stroke={NAVY} strokeWidth="3" />
      <path d="M45 383 L53 391" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
      <text x="68" y="380" fontSize="13" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="800">3.</tspan> Search engine does two jobs</text>
      <rect x="24" y="398" width="282" height="60" rx="10" fill="#DFEDE0" />
      <text x="34" y="418" fontSize="12" fontWeight="700" fill={NAVY}>Retrieve</text>
      <text x="34" y="438" fontSize="11" fill={NAVY}>212 kurtas → 31 match</text>
      {Array.from({ length: 36 }, (_, i) => {
        const on = lit.includes(i);
        return <rect key={i} x={186 + (i % 9) * 13} y={404 + Math.floor(i / 9) * 12.5} width="10" height="10" rx="2" fill={on ? GREEN : SAGE} className={on ? "pl-ping" : undefined} style={on ? { animationDelay: `${(i % 7) * 0.22}s` } : undefined} />;
      })}
      <rect x="24" y="466" width="282" height="66" rx="10" fill="#E8E3F7" />
      <text x="34" y="488" fontSize="12" fontWeight="700" fill={NAVY}>Rank &amp; show</text>
      <text x="34" y="508" fontSize="11" fill={NAVY}>best fit first</text>
      {[0, 1, 2].map((k) => (
        <g key={k} style={d(1.4 + k * 0.2, "plDropIn .5s cubic-bezier(.3,1.4,.5,1)")}>
          <MiniKurta x={200 + k * 34} y={492} s={1.05} />
          <circle cx={226 + k * 34} cy="486" r="7" fill={GOLD} />
          <text x={226 + k * 34} y="490" textAnchor="middle" fontSize="9" fontWeight="800" fill={NAVY}>{k + 1}</text>
        </g>
      ))}
      <path className="pl-svgwire" d="M306 499 H338 V130 H198" fill="none" stroke={GREEN} strokeWidth="3" strokeDasharray="7 7" />
      <path d="M198 124 L189 130 L198 136 Z" fill={GREEN} />
      <text x="333" y="300" fontSize="11" fontWeight="700" fill={GREEN} transform="rotate(-90 333 300)" textAnchor="middle">results</text>
      <Packet path="M306 499 H338 V130 H196" dur={3} delay={1} colour={GREEN} />
    </svg>
  );
}

/* ───────── Screen 3: hunch, the pipeline with question marks ───────── */
export function HunchScene({ pick }: { pick: number | null }) {
  const names = ["Understand", "Retrieve", "Rank & show"];
  return (
    <svg viewBox="0 0 346 150" width="100%" style={font} role="img" aria-label={`Three steps, Understand, Retrieve and Rank & show, each with a question mark.${pick !== null && pick < 3 ? ` Your hunch: ${names[pick]}.` : ""}`}>
      <Person x={34} y={86} body={BLUE} mood="think" s={1.05} />
      <g className="pl-swing" style={{ transformOrigin: "52px 96px" }}>
        <circle cx="72" cy="78" r="11" fill="rgba(255,255,255,.55)" stroke={NAVY} strokeWidth="3" />
        <path d="M64 86 L54 98" stroke={NAVY} strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <path className="pl-svgwire" d="M86 110 H320" stroke={EDGE} strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
      {names.map((n, k) => {
        const x = 92 + k * 82, on = pick === k;
        return (
          <g key={n}>
            {on && <circle cx={x + 38} cy="110" r="40" fill={PEACH} opacity=".55" className="pl-glow" />}
            <rect x={x} y="92" width="76" height="36" rx="10" fill={on ? NAVY : CREAM} stroke={NAVY} strokeWidth="2" style={{ transition: "fill .3s" }} />
            <text x={x + 38} y="115" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={on ? CREAM : NAVY}>{n}</text>
            <g className="pl-bobq" style={{ animationDelay: `${k * 0.4}s` }}>
              <circle cx={x + 38} cy="56" r="17" fill={on ? RED : CREAM} stroke={NAVY} strokeWidth="2" />
              <text x={x + 38} y="63" textAnchor="middle" fontSize="20" fontWeight="800" fill={on ? CREAM : BLUE}>{on ? "!" : "?"}</text>
              <path d={`M${x + 34} 72 L${x + 38} 80 L${x + 42} 72`} fill={on ? RED : CREAM} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── Screen 5: the iceberg ───────── */
export function IcebergScene() {
  return (
    <svg viewBox="0 0 346 326" width="100%" style={font} role="img" aria-label="One complaint is the tip of an iceberg: nobody knows how many searches fail silently. A failure can go viral, drop trust and lose sales.">
      <clipPath id="plSea"><rect x="0" y="0" width="346" height="220" rx="18" /></clipPath>
      <g clipPath="url(#plSea)">
        <rect width="346" height="220" fill="#FFF4E4" />
        <circle cx="30" cy="32" r="14" fill={PEACH} className="pl-sun" />
        <rect y="78" width="346" height="50" fill="#B9CBEF" /><rect y="128" width="346" height="46" fill="#96AEE2" /><rect y="174" width="346" height="46" fill="#7590CF" />
        <g className="pl-bobs">
          <path d="M58 78 L78 52 L88 58 L106 20 L122 44 L130 38 L156 78 Z" fill="#FFFFFF" />
          <path d="M106 20 L122 44 L130 38 L156 78 L112 78 L118 52 Z" fill="#D9E3F7" />
          <path d="M58 78 L78 52 L88 58 L106 20 L122 44 L130 38 L156 78" fill="none" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
          <path d="M58 78 L156 78 L190 112 L176 160 L146 196 L104 208 L66 186 L32 150 L40 108 Z" fill="#E4ECFB" />
          <path d="M156 78 L190 112 L176 160 L146 196 L104 208 L126 150 L112 112 Z" fill="#C3D2F1" />
          <path d="M58 78 L40 108 L32 150 L66 186 L82 132 Z" fill="#D3DEF6" />
          <path d="M58 78 L40 108 L32 150 L66 186 L104 208 L146 196 L176 160 L190 112 L156 78" fill="none" stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
          {([[76, 116, 18], [138, 114, 22], [106, 150, 30], [66, 160, 16], [150, 164, 18]] as const).map(([x, y, s], k) => (
            <text key={k} x={x} y={y} fontSize={s} fill={BLUE} fontWeight="700" textAnchor="middle" className="pl-fadeq" style={{ animationDelay: `${0.8 + k * 0.35}s` }}>?</text>
          ))}
          <path d="M106 20 V6" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <path d="M106 6 L124 11 L106 16 Z" fill={RED} className="pl-flag" />
        </g>
        <g className="pl-wave"><path d="M-60 78 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" /></g>
      </g>
      <path d="M130 12 H186" stroke={RED} strokeWidth="1.5" strokeDasharray="3 4" />
      <text x="194" y="16" fontSize="15" fill={RED} fontWeight="700">1 complaint</text>
      <text x="194" y="33" fontSize="11" fill={MUTED}>the one you traced</text>
      <rect x="194" y="104" width="142" height="76" rx="12" fill={CREAM} />
      <text x="206" y="126" fontSize="13" fill={NAVY} fontWeight="700">How many more</text>
      <text x="206" y="143" fontSize="13" fill={NAVY} fontWeight="700">fail silently?</text>
      <text x="206" y="166" fontSize="11" fill={MUTED}>Nobody is counting.</text>
      {/* consequences */}
      {["Goes viral", "Trust drops", "Sales lost"].map((t, k) => (
        <g key={t} style={d(0.6 + k * 0.2)}>
          <rect x={k * 119} y="234" width="108" height="88" rx="14" fill={CREAM} stroke="#D5C9AF" strokeWidth="1.5" />
          <text x={k * 119 + 54} y="312" fontSize="11.5" fill={NAVY} fontWeight="700" textAnchor="middle">{t}</text>
        </g>
      ))}
      <g style={d(0.7)}>
        {([[32, 254], [78, 252], [84, 282], [28, 284]] as const).map(([x, y], k) => (
          <g key={k}><path d={`M54 270 L${x} ${y}`} stroke={EDGE} strokeWidth="1.5" /><circle cx={x} cy={y} r="6" fill={LAV} stroke={NAVY} strokeWidth="1.5" className="pl-ping" style={{ animationDelay: `${k * 0.3}s` }} /></g>
        ))}
        <circle cx="54" cy="270" r="12" fill={RED} stroke={NAVY} strokeWidth="1.5" />
        <text x="54" y="275" fontSize="14" fill={CREAM} fontWeight="700" textAnchor="middle">!</text>
      </g>
      <g style={d(0.9)}>
        <path d="M173 250 L192 257 V271 C192 283 184 290 173 295 C162 290 154 283 154 271 V257 Z" fill={SAGE} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
        <path d="M174 251 L168 265 L178 273 L171 293" fill="none" stroke={RED} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="50" className="pl-crack" />
      </g>
      <g style={d(1.1)}>
        {([[264, 258, 36, BRIGHT], [279, 268, 26, "#6E86DA"], [294, 278, 16, "#E08F68"], [309, 286, 8, RED]] as const).map(([x, y, h, c], k) => (
          <rect key={k} x={x} y={y} width="10" height={h} rx="2" fill={c} className="pl-growup" style={{ animationDelay: `${1.2 + k * 0.12}s` }} />
        ))}
        <path d="M262 250 L316 280 M308 281 L317 281 L314 272" fill="none" stroke={RED} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/* ───────── Screen 6: the launch review ───────── */
export function LeadersScene() {
  const people: [number, string, string, string][] = [[70, GREEN, "#14151F", "Product"], [173, NAVY, "#5C554A", "CEO"], [276, "#6B5BB5", "#3A2A20", "Growth"]];
  return (
    <svg viewBox="0 0 346 132" width="100%" style={font} role="img" aria-label="Three leaders at the launch review, the CEO in the middle, each with a question.">
      {people.map(([x, body, hair, role], k) => (
        <g key={role} style={d(0.2 + k * 0.15)}>
          <path d={`M${x - 24} 96 C${x - 24} 68 ${x + 24} 68 ${x + 24} 96 Z`} fill={body} />
          {role === "CEO" && <path d={`M${x} 72 L${x - 4} 80 L${x} 92 L${x + 4} 80 Z`} fill={RED} />}
          <circle cx={x} cy="56" r="13" fill={SKIN} />
          <path d={`M${x - 13} 56 C${x - 14} 38 ${x + 14} 38 ${x + 13} 56 C${x + 7} 47 ${x - 6} 46 ${x - 13} 56 Z`} fill={hair} />
          <circle cx={x - 4.5} cy="57" r="1.5" fill="#14151F" /><circle cx={x + 4.5} cy="57" r="1.5" fill="#14151F" />
          <path d={`M${x - 4} 64 q4 -3 8 0`} fill="none" stroke="#14151F" strokeWidth="1.3" strokeLinecap="round" />
          <g className="pl-bobq" style={{ animationDelay: `${k * 0.5}s` }}>
            <circle cx={x + 22} cy="30" r="11" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
            <text x={x + 22} y="35" fontSize="14" fill={RED} fontWeight="800" textAnchor="middle">?</text>
          </g>
          <text x={x} y="126" fontSize="10.5" fontWeight="700" fill={MUTED} textAnchor="middle" letterSpacing=".5">{role.toUpperCase()}</text>
        </g>
      ))}
      <rect x="28" y="94" width="290" height="9" rx="4" fill="#8A6A4A" />
    </svg>
  );
}

/* ───────── Screen 7: the eval loop ───────── */
export function LoopScene() {
  const rows = [
    { y: 34, t: "Save traces", s: "Every search, every step, logged", tag: "" },
    { y: 122, t: "Read & note what broke first", s: "By hand, with a teammate", tag: "Stage 1" },
    { y: 210, t: "Group & count the failures", s: "Notes become patterns", tag: "Stage 2" },
    { y: 298, t: "Build judges, then check them", s: "Code for rules, LLM for meaning", tag: "Stage 3" },
    { y: 386, t: "Launch gate", s: "Reruns every check on every change", tag: "Stage 4" },
  ];
  return (
    <svg viewBox="0 0 346 450" width="100%" style={font} role="img" aria-label="The eval loop: save traces, read and note what broke first (stage 1, where you start), group and count failures (stage 2), build judges and check them (stage 3), and a launch gate that reruns every check (stage 4). New searches after launch become new traces.">
      <rect x="6" y="96" width="318" height="64" rx="16" fill={PEACH} opacity=".55" className="pl-glow" />
      {rows.slice(0, -1).map((r) => <path key={r.y} className="pl-svgwire" d={`M34 ${r.y + 22} V${r.y + 66}`} stroke={BRIGHT} strokeWidth="2.5" strokeDasharray="5 6" fill="none" />)}
      <path className="pl-svgwire" d="M300 416 V432 H338 V40 H326" stroke={GREEN} strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
      <path d="M330 34 L322 40 L330 46" fill="none" stroke={GREEN} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="331" y="236" fontSize="10" fontWeight="700" fill={GREEN} textAnchor="middle" transform="rotate(-90 331 236)">new searches → new traces</text>
      <Packet path="M34 56 V122 V144 V210 V232 V298 V320 V386" colour="#E08F68" dur={5} />

      {/* icons */}
      <g transform="translate(19 20)">
        <rect x="4" y="0" width="22" height="26" rx="3" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
        <rect x="0" y="4" width="22" height="26" rx="3" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
        <path d="M5 12 H17 M5 17 H17 M5 22 H12" stroke={EDGE} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g>
        <path d="M17 144 Q34 128 51 144 Q34 160 17 144 Z" fill={CREAM} stroke={NAVY} strokeWidth="1.8" />
        <circle cx="34" cy="144" r="6" fill={RED} className="pl-look" />
      </g>
      <g>
        {([[24, 222, "#E08F68"], [36, 226, "#E08F68"], [28, 236, "#E08F68"], [42, 238, BRIGHT], [20, 240, GREEN]] as const).map(([x, y, c], k) => (
          <circle key={k} cx={x} cy={y} r="5" fill={c} className="pl-hop" style={{ animationDelay: `${k * 0.18}s` }} />
        ))}
      </g>
      <g>
        <path d="M34 306 V301" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
        <circle cx="34" cy="300" r="2.5" fill={RED} className="pl-blink" />
        <rect x="21" y="306" width="26" height="22" rx="7" fill={BRIGHT} stroke={NAVY} strokeWidth="1.5" />
        <circle cx="28" cy="316" r="3" fill={CREAM} /><circle cx="40" cy="316" r="3" fill={CREAM} />
        <path d="M29 323 H39" stroke={CREAM} strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <g>
        <rect x="20" y="394" width="5" height="18" rx="1" fill={NAVY} />
        <g className="pl-arm" style={{ transformOrigin: "23px 394px" }}>
          <rect x="21" y="391" width="30" height="7" rx="3" fill={CREAM} stroke={NAVY} strokeWidth="1.5" />
          <path d="M29 391 l-3 7 M39 391 l-3 7" stroke={RED} strokeWidth="3" />
        </g>
      </g>

      {rows.map((r, k) => (
        <g key={r.t} style={d(0.15 + k * 0.12)}>
          <text x="68" y={r.y + 4} fontSize="13" fontWeight="700" fill={NAVY}>{r.t}</text>
          <text x="68" y={r.y + 21} fontSize="11" fill={MUTED}>{r.s}</text>
          {r.tag && <g>
            <rect x="244" y={r.y + 28} width="68" height="18" rx="9" fill={k === 1 ? GREEN : "#D8CDB8"} />
            <text x="278" y={r.y + 41} fontSize="9.5" fontWeight="800" fill={k === 1 ? CREAM : MUTED} textAnchor="middle" letterSpacing=".5">{k === 1 ? "START HERE" : `${r.tag.toUpperCase()} · LOCKED`}</text>
          </g>}
        </g>
      ))}
      {/* rubric ticks on stage 3 row */}
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={68 + k * 20} y="327" width="13" height="13" rx="3" fill={SAGE} stroke={GREEN} strokeWidth="1.2" />
          <path d={`M${71 + k * 20} 333.5 l3 3 l5 -6`} fill="none" stroke={GREEN} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14" className="pl-tick" style={{ animationDelay: `${k * 0.6}s` }} />
        </g>
      ))}
    </svg>
  );
}

/* ───────── Screen 8: why read by hand ───────── */
export function WhyScene() {
  return (
    <svg viewBox="0 0 346 168" width="100%" style={font} role="img" aria-label="A robot holds up a PASS sign because the results are kurtas. A person with a magnifying glass reads the same search and spots two lost words: safed and gents.">
      <rect x="0" y="0" width="160" height="168" rx="16" fill={CREAM} stroke="#D5C9AF" strokeWidth="1.5" />
      <rect x="186" y="0" width="160" height="168" rx="16" fill={CREAM} stroke={RED} strokeWidth="2" />
      <text x="80" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill={MUTED} letterSpacing="1">AUTOMATED CHECK</text>
      <text x="266" y="20" textAnchor="middle" fontSize="10" fontWeight="800" fill={MUTED} letterSpacing="1">YOU, READING IT</text>
      {/* robot */}
      <g transform="translate(30 44)">
        <path d="M24 6 V0" stroke={NAVY} strokeWidth="2" /><circle cx="24" cy="-1" r="3" fill={RED} className="pl-blink" />
        <rect x="6" y="6" width="36" height="30" rx="9" fill={BRIGHT} stroke={NAVY} strokeWidth="1.6" />
        <circle cx="17" cy="20" r="3.5" fill={CREAM} /><circle cx="31" cy="20" r="3.5" fill={CREAM} />
        <path d="M17 29 Q24 33 31 29" fill="none" stroke={CREAM} strokeWidth="1.6" strokeLinecap="round" />
        <rect x="10" y="40" width="28" height="34" rx="6" fill={BRIGHT} stroke={NAVY} strokeWidth="1.6" />
        <g className="pl-raise" style={{ transformOrigin: "40px 50px" }}>
          <path d="M38 50 L58 36" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <g transform="rotate(-6 74 30)">
            <rect x="52" y="16" width="50" height="26" rx="5" fill={CREAM} stroke={GREEN} strokeWidth="2.5" />
            <text x="77" y="34" textAnchor="middle" fontSize="13" fontWeight="900" fill={GREEN}>PASS</text>
          </g>
        </g>
      </g>
      <text x="80" y="140" textAnchor="middle" fontSize="11" fill={MUTED}>“Are they kurtas?”</text>
      <text x="80" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill={GREEN}>Yes → PASS</text>
      {/* reader */}
      <g>
        <rect x="198" y="34" width="136" height="26" rx="13" fill={SAND} stroke={EDGE} />
        <text x="207" y="51" fontSize="10.5" fontWeight="700" fill={NAVY}>
          <tspan fill={RED} className="pl-hl" style={{ animationDelay: "1s" }}>safed</tspan> kurta <tspan fill={RED} className="pl-hl" style={{ animationDelay: "1.6s" }}>gents</tspan> ke…
        </text>
        <g className="pl-scan">
          <circle cx="226" cy="47" r="16" fill="rgba(255,255,255,.35)" stroke={NAVY} strokeWidth="3" />
          <path d="M237 59 L249 72" stroke={NAVY} strokeWidth="5" strokeLinecap="round" />
        </g>
        <Person x={292} y={90} body={GREEN} s={0.85} mood="think" />
      </g>
      <text x="266" y="140" textAnchor="middle" fontSize="11" fill={MUTED}>“White? For men?”</text>
      <text x="266" y="156" textAnchor="middle" fontSize="11" fontWeight="700" fill={RED}>2 words lost → FAIL</text>
    </svg>
  );
}

/* ───────── End: dots drop into failure columns ───────── */
export function DotDrop({ counts, labels }: { counts: number[]; labels: readonly string[] }) {
  const cols = [GREEN, BRIGHT, "#9A4A28", EDGE];
  const fills = ["#E08F68", GREEN, BRIGHT, EDGE];
  let n = 0;
  return (
    <svg viewBox="0 0 320 124" width="100%" style={font} role="img" aria-label={`Across your traces: ${labels.map((l, k) => `${counts[k]} ${l}`).join(", ")}.`}>
      <path d="M10 98 H310" stroke={EDGE} strokeWidth="1.5" />
      {labels.map((l, k) => {
        const x = 45 + k * 77;
        return (
          <g key={l}>
            {Array.from({ length: counts[k] }, (_, j) => <circle key={j} cx={x} cy={84 - j * 20} r="9" fill={fills[k]} style={{ animation: `plDrop .5s ${0.3 + n++ * 0.16}s cubic-bezier(.4,0,.6,1.3) both` }} />)}
            <text x={x} y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={k === 0 ? "#9A4A28" : cols[k - 1] ?? EDGE}>{l}</text>
            <text x={x + 20} y={88 - Math.max(0, counts[k] - 1) * 20} textAnchor="middle" fontSize="12" fontWeight="800" fill={NAVY} style={d(0.4 + n * 0.16)}>{counts[k]}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── End: the road to launch ───────── */
export function Road({ at = 1 }: { at?: number }) {
  const stops = ["Read traces", "Group", "Judges", "Launch"];
  const len = Math.min(at, 3) * 86.7;
  return (
    <svg viewBox="0 0 346 70" width="100%" style={font} role="img" aria-label={`Road to launch: ${stops.slice(0, at).join(", ") || "nothing"} done; ${stops.slice(at).join(", ") || "nothing"} next.`}>
      <path d="M43 22 H303" stroke="#DCD1BC" strokeWidth="5" />
      <path d={`M43 22 H${43 + len}`} stroke={GREEN} strokeWidth="5" strokeDasharray={len} style={{ animation: "plDraw .8s 1.2s both" }} />
      {stops.map((s, k) => {
        const x = 43 + k * 86.7, done = k < at, next = k === at;
        return (
          <g key={s}>
            <circle cx={x} cy="22" r="17" fill={done ? GREEN : next ? BRIGHT : CREAM} stroke={done || next ? "none" : EDGE} strokeWidth="2" className={next ? "pl-pulse" : undefined} style={next ? { transformOrigin: `${x}px 22px` } : d(0.2 + k * 0.1)} />
            {done ? <path d={`M${x - 8} 22 L${x - 2} 28 L${x + 9} 16`} fill="none" stroke={CREAM} strokeWidth="4" strokeLinecap="round" strokeDasharray="30" style={{ animation: `plDraw .5s ${0.6 + k * 0.2}s both` }} />
              : k === 3 ? <path d={`M${x - 5} 30 V12 L${x + 8} 16 L${x - 5} 20`} fill={next ? CREAM : RED} stroke={NAVY} strokeWidth="1.5" strokeLinejoin="round" />
              : <text x={x} y="27" textAnchor="middle" fontSize="13" fontWeight="800" fill={next ? CREAM : MUTED}>{k + 1}</text>}
            <text x={x} y="58" textAnchor="middle" fontSize="11" fontWeight="700" fill={done ? GREEN : next ? BRIGHT : MUTED}>{s}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── Big kurta illustration for result cards ───────── */
export function KurtaArt({ colour }: { colour: string }) {
  return (
    <svg viewBox="0 0 120 70" width="100%" aria-hidden="true" style={{ display: "block", background: SAND, borderRadius: 10 }}>
      <g className="pl-sway">
        <path d="M60 4 V8" stroke={EDGE} strokeWidth="1.5" />
        <path d="M44 10 L52 6 Q60 12 68 6 L76 10 L92 22 L84 32 L78 28 L78 64 L42 64 L42 28 L36 32 L28 22 Z" fill={colour} stroke={NAVY} strokeWidth="2" strokeLinejoin="round" />
        <path d="M60 10 L60 30" stroke={NAVY} strokeWidth="1.6" /><circle cx="60" cy="17" r="1.6" fill={NAVY} /><circle cx="60" cy="24" r="1.6" fill={NAVY} />
      </g>
    </svg>
  );
}

/* ───────── Trace sorting: a pile of traces flies into failure buckets ───────── */
const BUCKET_FILL = ["#E08F68", GREEN, BRIGHT, EDGE];
const BUCKET_INK = ["#9A4A28", GREEN, BRIGHT, MUTED];

/**
 * Each grey dot in the pile is one trace. After a beat, every trace flies into the bucket
 * of the step that broke first, and turns that bucket's colour. Optional: the groups then
 * feed "write checks" and a launch gate.
 */
export function SortScene({ counts, labels, checks = false, caption, fills = BUCKET_FILL, inks = BUCKET_INK }: { counts: number[]; labels: readonly string[]; checks?: boolean; caption?: string; fills?: readonly string[]; inks?: readonly string[] }) {
  const total = counts.reduce((a, b) => a + b, 0);
  // Interleave categories so the pile looks unsorted: deal one from each bucket in turn.
  const left = [...counts], order: number[] = [];
  while (order.length < total) for (let k = 0; k < counts.length; k++) if (left[k]-- > 0) order.push(k);
  const perRow = Math.min(15, total), gap = Math.min(19.3, 280 / Math.max(perRow - 1, 1));
  const startX = 173 - ((perRow - 1) * gap) / 2;
  const rows = Math.ceil(total / perRow);
  const pileY = (i: number) => 34 + Math.floor(i / perRow) * 18;
  const pileX = (i: number) => startX + (i % perRow) * gap;
  const binX = [43, 130, 216, 303];
  const depth = Math.max(2, Math.ceil(Math.max(...counts) / 4)) * 14 + 18;
  const binBase = 22 + rows * 18 + 58 + depth; // bottom row of dots inside the bins
  const placed = [0, 0, 0, 0];
  const fly = order.map((k, i) => {
    const j = placed[k]++;
    const x = binX[k] + ((j % 4) - 1.5) * 14.5, y = binBase - Math.floor(j / 4) * 14;
    return { k, i, x, y, dx: pileX(i) - x, dy: pileY(i) - y };
  });
  const binTop = binBase - depth + 6, labelY = binBase + 26;
  const h = checks ? labelY + 120 : labelY + 8;
  return (
    <svg viewBox={`0 0 346 ${h}`} width="100%" style={font} role="img" aria-label={`${caption ?? "Traces read and sorted"}: ${labels.map((l, k) => `${l} ${counts[k]}`).join(", ")}.${checks ? " The biggest groups become checks, and the checks feed a launch gate." : ""}`}>
      <text x="173" y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="800">1.</tspan> {caption ?? "Read traces, note the first failure"}</text>
      {order.map((_, i) => <circle key={i} cx={pileX(i)} cy={pileY(i)} r="6" fill="#DCD1BC" style={{ animation: `plPileFade .4s ${0.9 + i * 0.05}s both` }} />)}
      <path d={`M173 ${pileY(total - 1) + 14} V${binTop - 14}`} stroke={EDGE} strokeWidth="2.5" className="pl-svgwire" strokeDasharray="6 6" />
      <path d={`M167 ${binTop - 18} L173 ${binTop - 10} L179 ${binTop - 18}`} fill={EDGE} />
      {binX.map((x, k) => (
        <path key={k} d={`M${x - 36} ${binTop} V${binBase + 6} Q${x - 36} ${binBase + 12} ${x - 30} ${binBase + 12} H${x + 30} Q${x + 36} ${binBase + 12} ${x + 36} ${binBase + 6} V${binTop}`} fill={k === 0 ? "#FBE9DF" : "rgba(255,251,243,.7)"} stroke={inks[k]} strokeWidth="2" strokeLinecap="round" opacity=".9" />
      ))}
      {fly.map((f) => (
        <circle key={f.i} cx={f.x} cy={f.y} r="6" fill={fills[f.k]}
          style={{ ["--fx" as string]: `${f.dx}px`, ["--fy" as string]: `${f.dy}px`, animation: `plFly .75s ${0.9 + f.i * 0.05}s cubic-bezier(.5,0,.2,1) both` }} />
      ))}
      {labels.map((l, k) => (
        <text key={l} x={binX[k]} y={labelY} textAnchor="middle" fontSize="11" fontWeight="700" fill={inks[k]} style={d(1 + total * 0.05)}>{l} · {counts[k]}</text>
      ))}
      {checks && (
        <g style={{ animation: `plRise .5s ${1.4 + total * 0.05}s both` }}>
          <text x="173" y={labelY + 22} textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}><tspan fill={BRIGHT} fontWeight="800">2.</tspan> Group them: what fails, how often</text>
          <path d={`M43 ${labelY + 30} V${labelY + 40} H92 V${labelY + 50}`} fill="none" stroke="#E08F68" strokeWidth="2.5" />
          <path d={`M87 ${labelY + 46} L92 ${labelY + 54} L97 ${labelY + 46}`} fill="#E08F68" />
          <rect x="14" y={labelY + 56} width="156" height="56" rx="14" fill={NAVY} />
          <text x="92" y={labelY + 80} textAnchor="middle" fontSize="13" fontWeight="700" fill={CREAM}><tspan fill={PEACH} fontWeight="800">3.</tspan> Write checks</text>
          <text x="92" y={labelY + 98} textAnchor="middle" fontSize="11" fill={CREAM}>for the worst, most often</text>
          <path className="pl-svgwire" d={`M172 ${labelY + 84} H194`} stroke={NAVY} strokeWidth="2.5" strokeDasharray="7 7" fill="none" />
          <rect x="196" y={labelY + 56} width="136" height="56" rx="14" fill={SAGE} stroke={GREEN} strokeWidth="2" />
          <text x="264" y={labelY + 80} textAnchor="middle" fontSize="13" fontWeight="700" fill={NAVY}><tspan fill={BRIGHT} fontWeight="800">4.</tspan> Launch gate</text>
          <text x="264" y={labelY + 98} textAnchor="middle" fontSize="11" fill={NAVY}>ship on evidence</text>
        </g>
      )}
    </svg>
  );
}
