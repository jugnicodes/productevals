"use client";
/**
 * Illustrated scenes for Step 2 of the Ask Ecomz story (Define), in the same warm, thin-line language as Step 1:
 * cream paper, navy ink, terracotta accents, dashed live wires with small packets. Every scene says what it shows in aria-label.
 */
import type { CSSProperties } from "react";
import { useReduced } from "./fx";

const NAVY = "#1E2A44", CREAM = "#FFFBF3", SAND = "#F3EADA", MUTED = "#5C554A", EDGE = "#8A7F6C", TERRA = "#C2703F", RUST = "#9A4A28", PEACH = "#FBE7D6", RED = "#A8323E", GREEN = "#2F6B4F", HONEY = "#D9A441";
const font: CSSProperties = { display: "block", fontFamily: "Inter, sans-serif", overflow: "visible" };
const d = (s: number, a = "plRise .45s"): CSSProperties => ({ animation: `${a} ${s}s both`, transformBox: "fill-box", transformOrigin: "center" });

function Packet({ path, dur = 2.4, delay = 0, r = 3.5, colour = "#E08F68" }: { path: string; dur?: number; delay?: number; r?: number; colour?: string }) {
  const reduced = useReduced();
  if (reduced) return null;
  return (
    <circle r={r} fill={colour} stroke={CREAM} strokeWidth="1" opacity="0">
      <animateMotion dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" path={path} calcMode="linear" />
      <animate attributeName="opacity" dur={`${dur}s`} begin={`${delay}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.08;.9;1" />
    </circle>
  );
}


/* ───────── Ten reviewers, ten verdicts → one rule → one verdict ───────── */
const MIXED = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0];
function Person({ x, y }: { x: number; y: number }) {
  return <g><circle cx={x} cy={y} r="5.5" fill={SAND} stroke={NAVY} strokeWidth="1.3" /><path d={`M${x - 9} ${y + 17} C${x - 9} ${y + 8} ${x + 9} ${y + 8} ${x + 9} ${y + 17}`} fill={SAND} stroke={NAVY} strokeWidth="1.3" /></g>;
}
function Badge({ x, y, ok, delay }: { x: number; y: number; ok: boolean; delay: number }) {
  return <g style={d(delay, "lbPop .4s")}>
    <circle cx={x} cy={y} r="7" fill={ok ? "#E6F0E8" : "#F6DCD8"} stroke={ok ? GREEN : RED} strokeWidth="1.2" />
    <path d={ok ? `M${x - 3} ${y} L${x - 0.5} ${y + 2.5} L${x + 3.5} ${y - 2.5}` : `M${x - 2.6} ${y - 2.6} L${x + 2.6} ${y + 2.6} M${x + 2.6} ${y - 2.6} L${x - 2.6} ${y + 2.6}`} stroke={ok ? GREEN : RED} strokeWidth="1.6" fill="none" strokeLinecap="round" />
  </g>;
}
export function VerdictScene() {
  const xs = Array.from({ length: 10 }, (_, k) => 30 + k * 32);
  return (
    <svg viewBox="0 0 346 206" width="100%" style={font} role="img" aria-label="Ten reviewers judge the same answer and split between pass and fail. Then one rule is written: fail if a ruled-out item is asked for. With the rule, all ten give the same verdict.">
      <text x="14" y="12" fontSize="9" fontWeight="800" letterSpacing=".08em" fill={MUTED}>WITHOUT A RULE</text>
      <text x="332" y="12" textAnchor="end" fontSize="9.5" fontWeight="700" fill={RED} style={d(1.6)}>10 people, mixed answers</text>
      {xs.map((x, k) => <g key={k} style={d(0.1 + k * 0.05)}><Person x={x} y={34} /><Badge x={x + 8} y={25} ok={!!MIXED[k]} delay={0.5 + k * 0.1} /></g>)}
      <path className="pl-svgwire" d="M173 60 V78" stroke={EDGE} strokeWidth="1.4" strokeDasharray="3 4" fill="none" style={d(1.8)} />
      <g style={d(2, "lbPop .5s")}>
        <rect x="40" y="80" width="266" height="40" rx="12" fill={NAVY} />
        <text x="173" y="96" textAnchor="middle" fontSize="8.5" fontWeight="800" letterSpacing=".1em" fill="#F4C9A8">ONE RULE</text>
        <text x="173" y="111" textAnchor="middle" fontSize="11" fontWeight="600" fill={CREAM}>Fail if a ruled-out item is asked for</text>
      </g>
      <path className="pl-svgwire" d="M173 122 V140" stroke={EDGE} strokeWidth="1.4" strokeDasharray="3 4" fill="none" style={d(2.4)} />
      {xs.map((x, k) => <g key={k} style={d(2.5 + k * 0.04)}><Person x={x} y={158} /><Badge x={x + 8} y={149} ok={false} delay={2.9 + k * 0.07} /></g>)}
      <text x="14" y="200" fontSize="9" fontWeight="800" letterSpacing=".08em" fill={GREEN} style={d(3.2)}>WITH THE RULE</text>
      <text x="332" y="200" textAnchor="end" fontSize="9.5" fontWeight="700" fill={GREEN} style={d(3.7)}>10 people, one answer</text>
    </svg>
  );
}

/* ───────── The chain: error → group → tag → metric → guideline → rubric → judge ───────── */
export function ChainScene({ at = -1, labels }: { at?: number; labels: string[] }) {
  // a snake: four nodes left to right, then three right to left
  const pos = [[44, 30], [128, 30], [212, 30], [296, 30], [296, 96], [212, 96], [128, 96]];
  const path = "M44 30 H296 C326 30 326 96 296 96 H128";
  return (
    <svg viewBox="0 0 346 128" width="100%" style={font} role="img" aria-label={`The Define chain: ${labels.join(", then ")}. Each step uses the one before it.`}>
      <path className="pl-svgwire" d={path} stroke={EDGE} strokeWidth="1.6" strokeDasharray="4 5" fill="none" />
      <Packet path={path} dur={6} />
      <Packet path={path} dur={6} delay={3} />
      {labels.map((l, k) => {
        const [x, y] = pos[k], on = k === at, done = at >= 0 && k < at;
        return (
          <g key={l} style={d(0.1 + k * 0.08)}>
            <rect x={x - 38} y={y - 14} width="76" height="28" rx="14" fill={on ? NAVY : done ? PEACH : CREAM} stroke={on ? NAVY : done ? TERRA : EDGE} strokeWidth="1" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill={on ? CREAM : NAVY}>{l}</text>
            <text x={x - 30} y={y - 18} fontSize="8" fontWeight="800" fill={on ? RUST : MUTED} opacity=".8">{k + 1}</text>
          </g>
        );
      })}
      <text x="44" y="124" fontSize="8.5" fill={MUTED}>raw outputs in</text>
      <text x="128" y="124" textAnchor="middle" fontSize="8.5" fill={RUST} fontWeight="700" dx="70">a judge out, built from your words</text>
    </svg>
  );
}

/* ───────── Small family icons: understood wrong, detail wrong, made up, not safe, can't be used ───────── */
export function FamilyIcon({ f, size = 30 }: { f: string; size?: number }) {
  const s = { fill: "none", stroke: NAVY, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g = f === "U" ? <g {...s}><circle cx="0" cy="0" r="8" /><circle cx="0" cy="0" r="3.5" /><path d="M6 -6 L10 -10" /></g>
    : f === "D" ? <g {...s}><rect x="-9" y="-4" width="18" height="8" rx="1.5" /><path d="M-5 -4 V-1 M-1 -4 V0 M3 -4 V-1 M7 -4 V0" /></g>
    : f === "M" ? <g {...s}><path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" /></g>
    : f === "S" ? <g {...s}><path d="M0 -9 L8 -6 V0 C8 5 4 8 0 9 C-4 8 -8 5 -8 0 V-6 Z" /><path d="M-3 0 L-1 2.5 L3.5 -2.5" /></g>
    : <g {...s}><path d="M-7 -9 H3 L7 -5 V9 H-7 Z" /><path d="M-3 -1 L2 4 M2 -1 L-3 4" /></g>;
  const tint = f === "S" ? "#F6DCD8" : f === "N" ? "#EFE6D6" : PEACH;
  return (
    <svg viewBox="-17 -17 34 34" width={size} height={size} style={{ display: "block", flex: "none" }} aria-hidden="true">
      <rect x="-16" y="-16" width="32" height="32" rx="9" fill={tint} stroke="rgba(154,74,40,.35)" strokeWidth="1" />{g}
    </svg>
  );
}

/* ───────── A messy pile sorts itself into five families ───────── */
export function FamiliesScene({ names }: { names: Record<string, string> }) {
  const fams = ["U", "D", "M", "S", "N"];
  const cards = [[0, 2], [1, 3], [0, 1], [2, 1], [1, 2], [3, 1], [4, 1], [1, 1], [0, 1], [4, 1]]; // [family, height]
  return (
    <svg viewBox="0 0 346 150" width="100%" style={font} role="img" aria-label="A messy pile of error cards sorts itself into five families: understood the wrong thing, got a detail wrong, made something up, not safe or not fair, and can't be used.">
      {fams.map((f, k) => {
        const x = 12 + k * 66;
        return (
          <g key={f}>
            <rect x={x} y="56" width="58" height="62" rx="9" fill={f === "S" ? "#FBEDEA" : CREAM} stroke={EDGE} strokeWidth="1" />
            <text x={x + 29} y="132" textAnchor="middle" fontSize="7.6" fontWeight="700" fill={f === "S" ? RED : MUTED}>{names[f].split(" ").slice(0, 3).join(" ")}</text>
            <text x={x + 29} y="142" textAnchor="middle" fontSize="7.6" fontWeight="700" fill={f === "S" ? RED : MUTED}>{names[f].split(" ").slice(3).join(" ")}</text>
          </g>
        );
      })}
      {cards.map(([f, h], k) => {
        const n = cards.slice(0, k).filter(([g]) => g === f).length;
        const x = 18 + f * 66 + (n % 2) * 24, y = 104 - Math.floor(n / 2) * 13;
        return <rect key={k} x={x} y={y} width="22" height="10" rx="3" fill={f === 3 ? "#E8A39A" : [TERRA, "#E08F68", HONEY, RED, EDGE][f]} opacity={0.55 + h * 0.12} style={d(0.3 + k * 0.12, "plDropIn .5s")} />;
      })}
      <g style={d(0.1)}>
        <text x="173" y="22" textAnchor="middle" fontSize="10" fontWeight="800" fill={NAVY}>mistakes → tags → 5 families</text>
        <path d="M173 30 V48" stroke={EDGE} strokeWidth="1.4" strokeDasharray="3 4" />
      </g>
    </svg>
  );
}

/* ───────── Cover the product names: two errors, one cause ───────── */
export function CoverScene() {
  const card = (y: number, q: string, prod: string, rest: string, delay: number) => (
    <g>
      <rect x="8" y={y} width="236" height="34" rx="9" fill={CREAM} stroke={EDGE} strokeWidth="1" />
      <text x="18" y={y + 14} fontSize="9" fontWeight="700" fill={MUTED}>{q}</text>
      <text x="18" y={y + 27} fontSize="10" fontWeight="600" fill={NAVY}><tspan>The model </tspan><tspan fill={RUST}>{prod}</tspan><tspan>{rest}</tspan></text>
      <rect x={18 + 52} y={y + 18} width={prod.length * 5.4} height="12" rx="3" fill={SAND} stroke={EDGE} strokeWidth=".6" className="lb-coverbar" style={{ animationDelay: `${delay}s` }} />
    </g>
  );
  return (
    <svg viewBox="0 0 346 118" width="100%" style={font} role="img" aria-label="Two errors: coach purse read as a couch, and honeycrisp apples given the brand Apple. Cover the product names, and both sentences end the same way: the model confused a brand with an ordinary word.">
      {card(6, "coach purse outlet", "read Coach", " as the word couch", 0.6)}
      {card(48, "organic honeycrisp apples", "read apples", " as the brand Apple", 0.9)}
      <g className="lb-coverok" style={{ animationDelay: "1.6s" }}>
        <path d="M250 23 C280 23 280 65 250 65" stroke={GREEN} strokeWidth="1.6" fill="none" />
        <circle cx="290" cy="44" r="16" fill="rgba(47,107,79,.12)" stroke={GREEN} strokeWidth="1.2" />
        <path d="M283 44 L288 49 L297 39" stroke={GREEN} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x="126" y="108" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={GREEN} className="lb-coverok" style={{ animationDelay: "1.8s" }}>same ending: a brand confused with a word</text>
    </svg>
  );
}

/* ───────── A metric drops on the dashboard; read the outputs behind it ───────── */
export function DropScene() {
  const pts = [[20, 30], [60, 28], [100, 31], [140, 29], [180, 33], [220, 52], [260, 70]];
  const line = pts.map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <svg viewBox="0 0 346 128" width="100%" style={font} role="img" aria-label="Constraint Preservation falls from 97% to 88% on the dashboard. An arrow leads from the drop to two outputs: a stroller under 20 pounds read as a $20 limit, which caused it, and a stroller given the brand Graco, which lowers a different metric.">
      <rect x="6" y="6" width="282" height="84" rx="10" fill={CREAM} stroke={EDGE} strokeWidth="1" />
      <text x="16" y="20" fontSize="9" fontWeight="800" fill={MUTED} letterSpacing=".5">LIMITS KEPT</text>
      <path d="M20 40 H270" stroke={GREEN} strokeWidth="1" strokeDasharray="3 4" opacity=".6" />
      <text x="272" y="43" fontSize="7.5" fill={GREEN}>target</text>
      <path d={line} transform="translate(0 4)" stroke={NAVY} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" className="lb-drawline" />
      <circle cx="260" cy="74" r="4" fill={RED} style={d(1.4, "plStamp .4s")} />
      <text x="214" y="86" fontSize="9" fontWeight="800" fill={RED} style={d(1.5)}>97% → 88%</text>
      <path d="M266 78 C300 84 306 98 300 104" stroke={RED} strokeWidth="1.4" fill="none" strokeDasharray="3 3" style={d(1.7)} />
      <g style={d(1.9)}>
        <rect x="70" y="98" width="140" height="26" rx="8" fill="#FBE4E6" stroke={RED} strokeWidth="1" />
        <text x="78" y="109" fontSize="8.5" fontWeight="700" fill={NAVY}>stroller under 20 lb</text>
        <text x="78" y="119" fontSize="8" fill={RED}>→ $20 limit · did it</text>
        <rect x="216" y="98" width="124" height="26" rx="8" fill={CREAM} stroke={EDGE} strokeWidth="1" />
        <text x="224" y="109" fontSize="8.5" fontWeight="700" fill={NAVY}>stroller</text>
        <text x="224" y="119" fontSize="8" fill={MUTED}>+ brand Graco · other metric</text>
      </g>
    </svg>
  );
}

/* ───────── One guideline becomes a rubric row and a judge prompt ───────── */
export function GuideToJudgeScene() {
  const rows = ["Applies to", "Fails when", "Doesn't count", "Examples", "Evidence"];
  return (
    <svg viewBox="0 0 346 150" width="100%" style={font} role="img" aria-label="Each part of the guideline flows into a rubric column and then into a line of the judge prompt. Nothing new is invented on the way down.">
      {[["GUIDELINE", 8], ["RUBRIC ROW", 125], ["JUDGE PROMPT", 242]].map(([t, x]) => (
        <g key={t as string}>
          <rect x={x as number} y="18" width="96" height="124" rx="10" fill={t === "JUDGE PROMPT" ? NAVY : CREAM} stroke={t === "JUDGE PROMPT" ? NAVY : EDGE} strokeWidth="1" />
          <text x={(x as number) + 48} y="12" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={MUTED} letterSpacing=".5">{t}</text>
        </g>
      ))}
      {rows.map((r, k) => {
        const y = 34 + k * 22;
        return (
          <g key={r} style={d(0.2 + k * 0.15)}>
            <text x="16" y={y + 4} fontSize="8.5" fontWeight="700" fill={NAVY}>{r}</text>
            <rect x="133" y={y - 6} width={60 + (k % 3) * 8} height="12" rx="4" fill={PEACH} />
            <rect x="250" y={y - 5} width={70 - (k % 2) * 14} height="3" rx="1.5" fill={CREAM} opacity=".85" />
            <rect x="250" y={y + 1} width={48 + (k % 3) * 10} height="3" rx="1.5" fill={CREAM} opacity=".5" />
            <path className="pl-svgwire" d={`M104 ${y} H131 M221 ${y} H248`} stroke={EDGE} strokeWidth="1.4" strokeDasharray="3 4" />
          </g>
        );
      })}
      <Packet path="M104 56 H131" dur={1.6} r={3} />
      <Packet path="M221 78 H248" dur={1.6} delay={0.8} r={3} />
    </svg>
  );
}

/* ───────── A tiny bar for one metric: result vs target ───────── */
export function MetricBar({ result, target }: { result: number; target: number }) {
  return (
    <svg viewBox="0 0 100 8" width="100%" height="8" preserveAspectRatio="none" aria-hidden="true" style={{ display: "block" }}>
      <rect x="0" y="1" width="100" height="6" rx="3" fill={SAND} />
      <rect x="0" y="1" width={result * 100} height="6" rx="3" fill={result >= target ? GREEN : TERRA} />
      <rect x={target * 100 - 0.6} y="0" width="1.2" height="8" fill={NAVY} />
    </svg>
  );
}

/* ───────── Common errors: 100 searches, a third go wrong, mostly in a few familiar ways ───────── */
export const COMMON_MIX = [
  { f: "D", n: 15, colour: TERRA },
  { f: "U", n: 10, colour: NAVY },
  { f: "N", n: 5, colour: HONEY },
  { f: "M", n: 3, colour: "#7A6FB0" },
];
export function CommonScene() {
  // a fixed, scattered order so the coloured dots land all over the grid
  const order = Array.from({ length: 100 }, (_, k) => (k * 37 + 11) % 100);
  const colourOf: (string | null)[] = Array(100).fill(null);
  let at = 0;
  COMMON_MIX.forEach((m) => { for (let j = 0; j < m.n; j++) colourOf[order[at++]] = m.colour; });
  const bad = order.slice(0, at);
  return (
    <svg viewBox="0 0 320 92" width="100%" style={font} role="img" aria-label="100 searches as dots. About a third light up as errors, most of them in the same few colours: details wrong, the wrong thing understood, unusable answers, and a few made-up details.">
      {Array.from({ length: 100 }, (_, k) => {
        const x = 12 + (k % 20) * 15.5, y = 12 + Math.floor(k / 20) * 17, c = colourOf[k];
        const pop = c ? 1.2 + bad.indexOf(k) * 0.05 : 0;
        return (
          <g key={k}>
            <circle cx={x} cy={y} r="5" fill={SAND} stroke={EDGE} strokeOpacity=".35" style={d(0.02 + k * 0.008)} />
            {c && <circle cx={x} cy={y} r="5.6" fill={c} style={d(pop, "d2Dot .5s cubic-bezier(.3,1.6,.5,1)")} />}
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── Rare errors: one serious error hides in a crowd; a random sample misses it, a probe aims at it ───────── */
export function RareScene() {
  const reduced = useReduced();
  const cols = 36, rows = 11, gx = 8.6, gy = 8.6, ox = 10, oy = 10;
  const tx = ox + 29 * gx, ty = oy + 8 * gy; // the rare one
  const box = { w: 64, h: 40 };
  const spots = [[14, 10], [120, 40], [196, 6], [60, 52]];
  const vals = spots.map(([x, y]) => `${x} ${y}`).concat(`${spots[0][0]} ${spots[0][1]}`).join(";");
  return (
    <svg viewBox="0 0 330 140" width="100%" style={font} role="img" aria-label="A big crowd of searches with one red dot, a rare serious error. A dashed box, a random sample, moves around and keeps missing it. A target marked probe is aimed straight at it.">
      {Array.from({ length: cols * rows }, (_, k) => {
        const x = ox + (k % cols) * gx, y = oy + Math.floor(k / cols) * gy;
        return <circle key={k} cx={x} cy={y} r="1.9" fill={EDGE} opacity=".35" />;
      })}
      <g>
        <rect width={box.w} height={box.h} rx="6" fill="rgba(255,251,243,.35)" stroke={NAVY} strokeWidth="1.4" strokeDasharray="4 3" transform={reduced ? `translate(${spots[1][0]} ${spots[1][1]})` : undefined}>
          {!reduced && <animateTransform attributeName="transform" type="translate" values={vals} dur="8s" repeatCount="indefinite" calcMode="spline" keySplines=".5 0 .5 1;.5 0 .5 1;.5 0 .5 1;.5 0 .5 1" />}
        </rect>
      </g>
      <circle cx={tx} cy={ty} r="3.6" fill={RED}>
        {!reduced && <animate attributeName="r" values="3.2;4.6;3.2" dur="1.6s" repeatCount="indefinite" />}
      </circle>
      <g style={d(1.4)}>
        <circle cx={tx} cy={ty} r="11" fill="none" stroke={RED} strokeWidth="1.4" />
        <path d={`M${tx - 16} ${ty} H${tx - 7} M${tx + 7} ${ty} H${tx + 16} M${tx} ${ty - 16} V${ty - 7} M${tx} ${ty + 7} V${ty + 16}`} stroke={RED} strokeWidth="1.4" />
        <text x={tx} y={ty - 20} textAnchor="middle" fontSize="9" fontWeight="800" fill={RED}>PROBE</text>
      </g>
      <text x="12" y="132" fontSize="9" fill={NAVY} fontWeight="700">▭ random sample</text>
      <text x="100" y="132" fontSize="9" fill={MUTED}>keeps missing the rare one</text>
      <text x="318" y="132" textAnchor="end" fontSize="9" fill={RED} fontWeight="700">a probe aims right at it</text>
    </svg>
  );
}
