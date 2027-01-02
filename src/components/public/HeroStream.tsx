"use client";
/**
 * Runs leave the product, pass the team's checks (left gate), then a person reads them (right gate)
 * and catches what the checks let by. Every frame is a function of time, so the animation is deterministic.
 * Runs only while on screen; draws one still frame under prefers-reduced-motion.
 * Ported from the Socrates build's Stream.
 */
import { useEffect, useRef, useState } from "react";

const INK = "#15171A", LINE = "#D3D0C6", EDGE = "#8A8F99", EM = "#3346D3", EMT = "#2433A8", RED = "#C23B16", REDT = "#C23B16", FAINT = "#A9ADB5";
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const chance = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return Math.round((x - Math.floor(x)) * 1000) / 1000; };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

// Playback speed of the whole scene (1 = original). Lower is calmer.
const SPEED = 0.5;

export default function HeroStream({ height = 770, hole = 0.335 }: { height?: number; /** Half-width kept free for the headline, as a share of the canvas. */ hole?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef(0);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    const c = ref.current!, x = c.getContext("2d")!;
    let W = 0, H = 0, id = 0, last = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = (time: number) => {
      const r = devicePixelRatio || 1;
      x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H);
      // Phones: the same scene flows top to bottom (drawn transposed), so the headline sits between the two gates.
      const vert = W < 760, LW = vert ? H : W, LH = vert ? W : H;
      if (vert) x.setTransform(0, r, r, 0, 0, 0);
      const small = LW < 820 || vert, mid = LH / 2 + (small && !vert ? 8 : 0), N = small ? 9 : 15, gap = vert ? Math.min(30, (LH - 60) / N) : Math.min(27, (LH - 130) / N), half = ((N - 1) * gap) / 2 + 16;
      const tz = vert ? LW / 2 - 170 : small ? LW * 0.16 : Math.min(470, LW * hole), x0 = small ? 6 : Math.max(10, LW * 0.015), x1 = LW - x0, xl = LW / 2 - tz, xr = LW / 2 + tz;
      const off = (l: number) => (l - (N - 1) / 2) * gap;
      const at = (l: number, px: number) => mid + off(l) * (px < xl ? smooth(clamp((px - x0) / (xl - x0 - 26))) : px > xr ? smooth(clamp((x1 - px) / (x1 - xr - 26))) : 1);

      // Lanes: fan in to the first gate, fan out from the second; short fading stubs into the middle
      x.lineWidth = 1; x.strokeStyle = LINE;
      for (let l = 0; l < N; l++) {
        for (const [a, b] of [[x0, xl], [xr, x1]]) { x.beginPath(); for (let i = 0; i <= 44; i++) { const px = a + ((b - a) * i) / 44; if (i) x.lineTo(px, at(l, px)); else x.moveTo(px, at(l, px)); } x.stroke(); }
        for (const [a, b] of [[xl, xl + tz * 0.36], [xr, xr - tz * 0.36]]) { const g = x.createLinearGradient(a, 0, b, 0); g.addColorStop(0, LINE); g.addColorStop(1, "rgba(211,208,198,0)"); x.strokeStyle = g; x.beginPath(); x.moveTo(a, mid + off(l)); x.lineTo(b, mid + off(l)); x.stroke(); }
        x.strokeStyle = LINE;
      }

      // Runs
      const hit: [number[], (string | undefined)[]][] = [[Array(N).fill(0), []], [Array(N).fill(0), []]];
      const span = x1 - x0 + 140, M = vert ? 24 : small ? 16 : 38;
      let caught = 0;
      for (let k = 0; k < M; k++) {
        const v = (0.075 + chance(k) * 0.05) * (LW / 1200 + 0.25), d = time * v + chance(k + 90) * span, turn = Math.floor(d / span), px = x0 + (d % span);
        const l = Math.floor(chance(k * 7.3 + turn * 1.7) * N), bad = chance(k * 3.1 + turn * 5.9) < 0.26, past = px - xr;
        if (bad && past > 0) caught++;
        for (let q = 0; q < turn; q++) if (chance(k * 3.1 + q * 5.9) < 0.26) caught++;
        const fell = bad && past > 0, dx = fell ? xr : px, y = fell ? mid + off(l) + past * 1.15 : at(l, px), floor = mid + half + 22;
        const tone = fell ? RED : px < xl ? EDGE : EM, mids = smooth(clamp(Math.min(px - xl, xr - px) / (tz * 0.3)));
        if (px > x1 || (fell && y > floor)) continue;
        for (const [g, gx] of [[0, xl], [1, xr]] as const) { const near = 1 - Math.abs(px - gx) / 30; if (near > hit[g][0][l]) { hit[g][0][l] = near; hit[g][1][l] = g && bad ? RED : EM; } }
        x.globalAlpha = fell ? 1 - clamp((y - floor + 30) / 30) * 0.8 : 1 - mids * (vert ? 1 : small ? 0.5 : 0.93);
        if (!fell) {
          x.lineWidth = 2; x.strokeStyle = tone; const a0 = x.globalAlpha;
          for (let i = 0; i < 7; i++) { const a = px - 52 + i * 7.4; if (a < x0) continue; x.globalAlpha = a0 * ((i + 1) / 8) * 0.75; x.beginPath(); x.moveTo(a, at(l, a)); x.lineTo(a + 7.4, at(l, a + 7.4)); x.stroke(); }
          x.globalAlpha = a0;
        }
        x.fillStyle = tone; x.fillRect(dx - 3.5, y - 3.5, 7, 7); x.globalAlpha = 1;
      }

      // Gates: a thin frame with depth, one cell per lane, and a reading line that travels
      for (const [g, gx] of [[0, xl], [1, xr]] as const) {
        const w = small ? 11 : 19, t = mid - half, b = mid + half, z = small ? 6 : 11, beam = mid + Math.sin(time / (g ? 1700 : 1250)) * (half - 4);
        x.lineWidth = 1; x.fillStyle = "#FBFAF7"; x.strokeStyle = EDGE;
        x.beginPath(); x.moveTo(gx - w, t); x.lineTo(gx - w + z, t - z); x.lineTo(gx + w + z, t - z); x.lineTo(gx + w, t); x.closePath(); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(gx + w, t); x.lineTo(gx + w + z, t - z); x.lineTo(gx + w + z, b - z); x.lineTo(gx + w, b); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = "rgba(255,255,255,.94)"; x.fillRect(gx - w, t, w * 2, b - t); x.strokeRect(gx - w + 0.5, t + 0.5, w * 2 - 1, b - t - 1);
        x.strokeStyle = LINE; for (let yy = t + 6; yy < b; yy += 6) { x.beginPath(); x.moveTo(gx + w + 2, yy - 2); x.lineTo(gx + w + z - 1, yy - z + 1); x.stroke(); }
        for (let l = 0; l < N; l++) {
          const yy = mid + off(l), h = hit[g][0][l], cw = w - 4;
          x.strokeStyle = h > 0 ? hit[g][1][l]! : "#DEDBD2"; x.strokeRect(gx - cw + 0.5, yy - 5.5, cw * 2 - 1, 11);
          if (h > 0) { x.globalAlpha = h; x.fillStyle = hit[g][1][l]!; x.fillRect(gx - cw, yy - 5, cw * 2, 10); x.globalAlpha = 1; }
        }
        const s = x.createLinearGradient(0, beam - 26, 0, beam); s.addColorStop(0, "rgba(51,70,211,0)"); s.addColorStop(1, g ? "rgba(21,23,26,.16)" : "rgba(51,70,211,.28)");
        x.fillStyle = s; x.fillRect(gx - w, Math.max(t, beam - 26), w * 2, Math.min(26, beam - t));
        x.fillStyle = g ? INK : EMT; x.fillRect(gx - w - 5, beam, w * 2 + 10, 1.5);
      }

      // Labels and the scrolling run logs
      x.textAlign = "center";
      const ls = x as CanvasRenderingContext2D & { letterSpacing?: string };
      const T = (s: string, px: number, yy: number, col: string, big = false) => { x.font = `500 ${big ? 13 : small ? 9 : 10}px ${MONO}`; ls.letterSpacing = big ? "0px" : "1.2px"; x.fillStyle = col; x.fillText(s, px, yy); };
      if (vert) {
        // upright labels: the first gate's above it, the second gate's below it
        x.setTransform(r, 0, 0, r, 0, 0);
        T("[ TEAM’S CHECKS ]", W / 2, xl - 42, "#8a8f99"); T("94% pass", W / 2, xl - 22, EMT, true);
        T("[ YOU READ THEM ]", W / 2, xr + 40, "#8a8f99"); T(`${caught % 1000} failures caught`, W / 2, xr + 60, REDT, true);
      } else {
        T("[ TEAM’S CHECKS ]", xl, mid - half - 46, "#8a8f99"); T("94% pass", xl, mid - half - 22, EMT, true);
        T("[ YOU READ THEM ]", xr + (small ? 4 : 0), mid - half - 46, "#8a8f99"); T(`${caught % 1000} failures caught`, xr, mid + half + 44, REDT, true);
      }
      if (!small) {
        // Two quiet run logs in the empty top corners: four airy lines, older ones fading out
        x.font = `10px ${MONO}`; ls.letterSpacing = "0.6px";
        for (const [bx, align, sd] of [[W * 0.035, "left", 1], [W * 0.965, "right", 40]] as const) {
          x.textAlign = align;
          for (let i = 0; i < 4; i++) {
            const n = Math.floor(time / (900 + i * 160)) + i * 13 + sd, fail = chance(n + 4) < 0.26;
            x.globalAlpha = 0.95 - i * 0.2;
            x.fillStyle = fail ? "rgba(194,59,22,.55)" : FAINT;
            x.fillText(`t_${String(Math.floor(chance(n) * 300)).padStart(4, "0")}   ${fail ? "fail" : "pass"}   ${(1 + chance(n + 9) * 4).toFixed(1)}s`, bx, mid - half + 4 + i * 19);
          }
          x.globalAlpha = 1;
        }
      }
      ls.letterSpacing = "0px";
    };

    const size = () => { W = c.clientWidth; H = c.clientHeight; const r = devicePixelRatio || 1; c.width = W * r; c.height = H * r; draw(clock.current || 9000); };
    const ro = new ResizeObserver(size); ro.observe(c); size();
    void document.fonts?.ready.then(() => draw(clock.current || 9000));
    if (seen && !reduced) {
      const f = (t: number) => { if (last && !document.hidden) clock.current += Math.min(60, t - last) * SPEED; last = t; draw(clock.current); id = requestAnimationFrame(f); };
      if (!clock.current) clock.current = 9000;
      id = requestAnimationFrame(f);
    }
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [seen, hole]);

  return <canvas ref={ref} aria-hidden="true" className="lp-stream" style={{ height }} />;
}
