"use client";
/** Small motion effects for play mode: confetti bursts, floating points, button ripples, rolling digits. */
import { useEffect, useMemo, useState, type ReactNode } from "react";

export function useReduced() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

const COLOURS = ["#2F6B4F", "#F2C4A8", "#2A3F9E", "#BFD8C2", "#E9B44C", "#D9D2F2", "#A8323E"];

/** A burst of paper confetti. Change `fire` to set it off again. */
export function Confetti({ fire, n = 28 }: { fire: number; n?: number }) {
  const reduced = useReduced();
  const bits = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.6;
    const d = 70 + Math.random() * 110;
    return {
      dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.7 - 60, r: (Math.random() * 2 - 1) * 540,
      c: COLOURS[i % COLOURS.length], w: 5 + Math.random() * 6, round: Math.random() > 0.6, delay: Math.random() * 0.12,
    };
  }), [fire, n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!fire || reduced) return null;
  return (
    <div className="pl-confetti" key={fire} aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ ["--dx" as string]: `${b.dx}px`, ["--dy" as string]: `${b.dy}px`, ["--r" as string]: `${b.r}deg`, background: b.c, width: b.w, height: b.round ? b.w : b.w * 1.8, borderRadius: b.round ? "50%" : 2, animationDelay: `${b.delay}s` }} />
      ))}
    </div>
  );
}

/** "+3" that floats up and fades. */
export function FloatPts({ k, value }: { k: number; value: number }) {
  if (!k) return null;
  return <span key={k} className={`pl-float ${value > 0 ? "up" : value < 0 ? "down" : ""}`} aria-hidden="true">{value > 0 ? `+${value}` : value}</span>;
}

/** Button with a ripple where you tap, a sheen that sweeps across while it waits, and an arrow that nudges. */
export function FxButton({ children, onClick, disabled, wait, className = "" }: { children: ReactNode; onClick: () => void; disabled?: boolean; wait?: boolean; className?: string }) {
  const [rips, setRips] = useState<{ id: number; x: number; y: number }[]>([]);
  return (
    <button
      className={`pl-btn ${wait ? "wait" : ""} ${className}`}
      disabled={disabled}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = Date.now() + Math.random();
        setRips((x) => [...x, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        setTimeout(() => setRips((x) => x.filter((p) => p.id !== id)), 650);
      }}
      onClick={onClick}
    >
      {rips.map((p) => <span key={p.id} className="pl-ripple" style={{ left: p.x, top: p.y }} />)}
      <span className="pl-btn-in">{children}</span>
    </button>
  );
}

/** Odometer digits that roll into place. */
export function Roll({ value, size = 46, locale = "en-IN" }: { value: number; size?: number; locale?: string }) {
  const s = value.toLocaleString(locale);
  let di = 0;
  return (
    <span className="pl-roll" style={{ fontSize: size, height: size * 1.1 }} aria-label={s}>
      {[...s].map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} aria-hidden="true">{ch}</span>;
        const d = +ch, k = di++;
        return (
          <span key={i} className="col" aria-hidden="true" style={{ height: size * 1.1 }}>
            <span style={{ transform: `translateY(-${d * size * 1.1}px)`, animationDelay: `${0.25 + k * 0.12}s`, lineHeight: `${size * 1.1}px` }}>
              {"0123456789".split("").map((x) => <span key={x}>{x}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
