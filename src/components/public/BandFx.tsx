"use client";
/**
 * Quiet background motion for each home section, in the hero's style: thin lanes, small square runs,
 * blue for pass and red for fail. Drawn beside each section heading and faded at its edges, so text stays clean.
 * Runs only while on screen; draws one still frame under prefers-reduced-motion.
 */
import { useEffect, useRef } from "react";

export type FxKind = "flow" | "rise" | "log" | "gates" | "graph" | "orbit" | "ripple";

const chance = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const MONO = '"JetBrains Mono", ui-monospace, monospace';

type Pal = { line: string; em: string; red: string; ink: string };
const LIGHT: Pal = { line: "rgba(30,42,68,.24)", em: "#3552C8", red: "#A8323E", ink: "rgba(30,42,68,.5)" };
const DARK: Pal = { line: "rgba(255,251,243,.16)", em: "#F5CF6B", red: "#FF8C8C", ink: "rgba(255,251,243,.45)" };

/** The scene fills the canvas, left to right. It sits beside each section heading, like the hero's stream. */
const sides = (W: number) => [[0, W, 1]] as const;

function draw(k: FxKind, x: CanvasRenderingContext2D, W: number, H: number, t: number, p: Pal) {
  x.clearRect(0, 0, W, H);
  x.lineWidth = 1;
  const sq = (px: number, py: number, col: string, s = 6) => { x.fillStyle = col; x.fillRect(px - s / 2, py - s / 2, s, s); };

  if (k === "flow") {
    // Lanes run in from the edge; a gate near the edge; red runs fall out past it.
    const N = 7;
    for (const [a, b, dir] of sides(W)) {
      const gx = a + (b - a) * 0.55;
      for (let l = 0; l < N; l++) { const y = H * 0.2 + (l * H * 0.6) / (N - 1); x.strokeStyle = p.line; x.beginPath(); x.moveTo(a, y); x.lineTo(b, y); x.stroke(); }
      x.strokeStyle = p.ink; x.strokeRect(Math.min(gx, gx + dir * 10) - 0, H * 0.17, 10, H * 0.66);
      for (let m = 0; m < 12; m++) {
        const span = Math.abs(b - a) + 60, d = (t * (0.03 + chance(m) * 0.03) + chance(m + 9) * span) % span, turn = Math.floor((t * (0.03 + chance(m) * 0.03) + chance(m + 9) * span) / span);
        const l = Math.floor(chance(m * 3 + turn) * N), bad = chance(m * 7 + turn * 3) < 0.3, px = a + dir * (d - 30), y0 = H * 0.2 + (l * H * 0.6) / (N - 1);
        const past = (px - gx) * dir;
        if (bad && past > 0) { x.globalAlpha = Math.max(0, 1 - past / 60); sq(gx + dir * 4, y0 + past * 1.2, p.red); x.globalAlpha = 1; }
        else sq(px, y0, past > 0 ? p.em : p.ink);
      }
    }
  }

  if (k === "rise") {
    // A live chart climbing at each edge: bars breathe, a trend line rises with a run riding it.
    for (const [a, b, dir] of sides(W)) {
      const n = 9, w = Math.abs(b - a) / n;
      for (let i = 0; i < n; i++) {
        const h = H * (0.12 + 0.05 * i + 0.05 * Math.sin(t / 900 + i)), bx = Math.min(a, b) + (dir > 0 ? i : n - 1 - i) * w;
        x.strokeStyle = p.line; x.strokeRect(bx + 4, H * 0.85 - h, w - 8, h);
      }
      x.strokeStyle = p.em; x.globalAlpha = 0.5; x.beginPath();
      for (let i = 0; i <= 20; i++) { const f = i / 20, px = a + (b - a) * f, py = H * 0.75 - f * H * 0.45 - Math.sin(f * 7 + t / 1400) * 8; if (i) x.lineTo(px, py); else x.moveTo(px, py); }
      x.stroke(); x.globalAlpha = 1;
      const f = ((t / 5200) % 1), px = a + (b - a) * f, py = H * 0.75 - f * H * 0.45 - Math.sin(f * 7 + t / 1400) * 8;
      sq(px, py, p.em, 7);
    }
  }

  if (k === "log") {
    // Run logs scrolling up each edge, the occasional fail in red.
    x.font = `11px ${MONO}`;
    for (const [a, , dir] of sides(W)) {
      x.textAlign = dir > 0 ? "left" : "right";
      const lh = 24, off = (t / 60) % lh, rows = Math.ceil(H / lh) + 1, base = Math.floor(t / 60 / lh);
      for (let r = 0; r < rows; r++) {
        const n = base + r + (dir > 0 ? 0 : 77), fail = chance(n + 4) < 0.22;
        x.fillStyle = fail ? p.red : p.ink; x.globalAlpha = 0.35 + 0.4 * chance(n);
        x.fillText(`t_${String(Math.floor(chance(n) * 900)).padStart(4, "0")}  ${fail ? "fail" : "pass"}  ${(1 + chance(n + 9) * 4).toFixed(1)}s`, a + dir * 24, H - (r * lh + off));
      }
      x.globalAlpha = 1;
    }
  }

  if (k === "gates") {
    // Four gates, two per edge. Runs pass through; some are stopped at a gate.
    for (const [a, b, dir] of sides(W)) {
      const g = [a + (b - a) * 0.35, a + (b - a) * 0.7];
      for (const gx of g) { x.strokeStyle = p.ink; x.strokeRect(gx - 4, H * 0.15, 8, H * 0.7); }
      for (let m = 0; m < 10; m++) {
        const span = Math.abs(b - a) + 40, tt = t * (0.035 + chance(m) * 0.025) + chance(m + 5) * span, d = tt % span, turn = Math.floor(tt / span);
        const y = H * (0.2 + 0.6 * chance(m * 5 + turn)), stop = chance(m * 11 + turn) < 0.35 ? g[Math.floor(chance(m + turn) * 2)] : null;
        let px = a + dir * (d - 20);
        const blocked = stop !== null && (px - stop) * dir > -6;
        if (blocked) px = stop! - dir * 8;
        x.globalAlpha = blocked ? Math.max(0.15, 1 - ((a + dir * (d - 20) - stop!) * dir) / 50) : 1;
        sq(px, y, blocked ? p.red : p.em); x.globalAlpha = 1;
      }
    }
  }

  if (k === "graph") {
    // Small networks at each edge; pulses travel along the links.
    for (const [a, b, dir] of sides(W)) {
      const pts = Array.from({ length: 7 }, (_, i) => [a + (b - a) * (0.15 + 0.7 * chance(i * 3 + (dir > 0 ? 1 : 50))), H * (0.12 + 0.76 * chance(i * 5 + (dir > 0 ? 2 : 60)))]);
      const links: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [1, 4], [0, 5], [2, 6]];
      x.strokeStyle = p.line;
      for (const [i, j] of links) { x.beginPath(); x.moveTo(pts[i][0], pts[i][1]); x.lineTo(pts[j][0], pts[j][1]); x.stroke(); }
      links.forEach(([i, j], n) => { const f = ((t / (1800 + n * 260)) + chance(n)) % 1; sq(pts[i][0] + (pts[j][0] - pts[i][0]) * f, pts[i][1] + (pts[j][1] - pts[i][1]) * f, n % 4 === 0 ? p.red : p.em, 5); });
      for (const [px, py] of pts) { x.strokeStyle = p.ink; x.strokeRect(px - 5, py - 5, 10, 10); }
    }
  }

  if (k === "orbit") {
    // A loop at each edge: runs circle it; a red one joins and turns blue (a failure becomes a test).
    for (const [a, b, dir] of sides(W)) {
      const cx = a + (b - a) * 0.5, cy = H / 2, rx = Math.abs(b - a) * 0.36, ry = H * 0.3;
      x.strokeStyle = p.line; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.ellipse(cx, cy, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2); x.stroke();
      for (let m = 0; m < 6; m++) { const ang = t / 2400 * dir + (m * Math.PI * 2) / 6; sq(cx + Math.cos(ang) * rx, cy + Math.sin(ang) * ry, m === 0 ? p.red : p.em); }
      for (let m = 0; m < 4; m++) { const ang = -t / 3200 * dir + (m * Math.PI * 2) / 4; sq(cx + Math.cos(ang) * rx * 0.6, cy + Math.sin(ang) * ry * 0.6, p.ink, 5); }
    }
  }

  if (k === "ripple") {
    // Slow rings from the lower corners, with runs drifting up.
    for (const [a, , dir] of sides(W)) {
      for (let r = 0; r < 4; r++) { const f = ((t / 4000) + r / 4) % 1; x.strokeStyle = p.line; x.globalAlpha = 1 - f; x.beginPath(); x.arc(a, H, 40 + f * Math.min(W * 0.3, 360), Math.PI, Math.PI * 2); x.stroke(); }
      x.globalAlpha = 1;
      for (let m = 0; m < 8; m++) { const f = ((t / (5000 + m * 400)) + chance(m)) % 1; x.globalAlpha = 1 - f; sq(a + dir * (30 + chance(m + 3) * 200), H - f * H, m % 3 === 0 ? p.red : p.em, 5); }
      x.globalAlpha = 1;
    }
  }
}

export default function BandFx({ kind, dark = false }: { kind: FxKind; dark?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const x = c.getContext("2d"); if (!x) return;
    const pal = dark ? DARK : LIGHT, reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, id = 0, on = false, clock = 6000, last = 0;
    const paint = () => { const r = devicePixelRatio || 1; x.setTransform(r, 0, 0, r, 0, 0); draw(kind, x, W, H, clock, pal); };
    const size = () => { W = c.clientWidth; H = c.clientHeight; const r = devicePixelRatio || 1; c.width = W * r; c.height = H * r; paint(); };
    const loop = (t: number) => { if (last) clock += Math.min(50, t - last); last = t; paint(); if (on) id = requestAnimationFrame(loop); };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !reduced;
      cancelAnimationFrame(id); last = 0;
      if (on) id = requestAnimationFrame(loop);
    }, { threshold: 0 });
    io.observe(c);
    return () => { cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); };
  }, [kind, dark]);
  return <canvas ref={ref} className="hm-fx" aria-hidden="true" />;
}
