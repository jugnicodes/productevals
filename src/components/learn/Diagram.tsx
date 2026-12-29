"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Animated SVG infographic frame. Children are raw SVG elements in the given viewBox.
 * Animations (classes in course.css) start when the figure scrolls into view; under
 * prefers-reduced-motion everything renders in its final state.
 *
 * Kit (put on SVG elements):
 *   dg-pop    fade + scale in        dg-rise  fade + slide up      dg-draw  stroke draws in (set pathLength={1})
 *   dg-grow   bar grows on X (set transform-origin via style)       dg-growy bar grows on Y
 *   dg-flow   dashed line keeps flowing (looping)                   dg-pulse gentle looping pulse
 *   dg-blink  looping attention blink                               dg-float slow looping bob
 * Stagger with style={{ "--d": ".4s" }}. Colours: fill/stroke "var(--c1..c8)".
 */
export default function Diagram({ viewBox, title, caption, children, minH }: { viewBox: string; title: string; caption?: string; children: React.ReactNode; minH?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <figure ref={ref} className={`dg ${on ? "in" : ""}`} style={{ margin: 0 }}>
      <svg viewBox={viewBox} role="img" aria-label={title} style={{ width: "100%", height: "auto", display: "block", minHeight: minH }} fontFamily="Inter, system-ui, sans-serif">
        <title>{title}</title>
        {children}
      </svg>
      {caption && <figcaption className="dg-cap">{caption}</figcaption>}
    </figure>
  );
}
