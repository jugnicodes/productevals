"use client";
import { useState } from "react";
import "./lab.css";

export interface PubTrace {
  id: string;
  n: number;
  slices: string[];
  input: { text: string; img?: string; imgAlt?: string; meta?: Record<string, string> };
  steps: { tool: string; args?: string; out: string }[];
  output: string;
  latencyMs: number;
  costUsd: number;
  source?: { name: string; url?: string; license?: string };
}

function pretty(s: string) {
  try {
    const o = JSON.parse(s);
    return JSON.stringify(o, null, 2);
  } catch {
    return s;
  }
}

/** Renders one trace: real input (photo + text), each tool step, final output, provenance. */
export default function TraceView({ t, hlStep, compact = false, label }: { t: PubTrace; hlStep?: number; compact?: boolean; label?: string }) {
  const [zoom, setZoom] = useState(false);
  return (
    <article className="card tv" style={{ padding: compact ? 14 : 20, animation: "none" }} aria-label={`Trace ${t.id}`}>
      <div className="row between wrap" style={{ marginBottom: 12 }}>
        <div className="row" style={{ gap: 8 }}>
          <b className="mono">{label ?? `Trace #${t.n}`}</b>
          <span className="mut xs mono">{t.latencyMs.toLocaleString()} ms · ${t.costUsd.toFixed(4)}</span>
        </div>
        {t.source && (
          <span className="mut xs">
            Source: {t.source.url ? <a href={t.source.url} target="_blank" rel="noreferrer noopener">{t.source.name}</a> : t.source.name}
            {t.source.license ? ` · ${t.source.license}` : ""}
          </span>
        )}
      </div>
      <div className="row top wrap" style={{ gap: 16 }}>
        {t.input.img && (
          <button type="button" className="tv-photo" onClick={() => setZoom(true)} style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 0, background: "#fff", cursor: "zoom-in", flex: "0 0 auto" }} aria-label="Enlarge photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={t.input.img} alt={t.input.imgAlt ?? "Input photo"} loading="lazy" style={{ width: compact ? 120 : 180, height: compact ? 120 : 180, objectFit: "contain", display: "block", borderRadius: 6 }} />
          </button>
        )}
        <div className="col g8 grow" style={{ minWidth: 220 }}>
          <span className="lbl">Input</span>
          <p style={{ fontSize: 15, whiteSpace: "pre-wrap" }}>{t.input.text}</p>
          {t.input.meta && (
            <div className="row wrap" style={{ gap: 6 }}>
              {Object.entries(t.input.meta).map(([k, v]) => <span key={k} className="chip">{k}: {v}</span>)}
            </div>
          )}
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        {t.steps.map((s, i) => (
          <div key={i} className={`step ${hlStep === i + 1 ? "hl" : ""}`}>
            <span className="k">{i + 1}</span>
            <div style={{ minWidth: 0 }}>
              <span className="fn">{s.tool}({s.args ?? ""})</span>
              <pre>{pretty(s.out)}</pre>
            </div>
          </div>
        ))}
      </div>
      <div className="panel" style={{ padding: "10px 12px", marginTop: 10 }}>
        <span className="lbl">Final output shown to the user</span>
        <p style={{ marginTop: 4, fontWeight: 600 }}>{t.output}</p>
      </div>
      {zoom && t.input.img && (
        <div className="drawer-bg" style={{ display: "grid", placeItems: "center", cursor: "zoom-out" }} onClick={() => setZoom(false)} role="dialog" aria-label="Photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.input.img} alt={t.input.imgAlt ?? ""} style={{ maxWidth: "90vw", maxHeight: "86vh", background: "#fff", borderRadius: 8, padding: 8 }} />
        </div>
      )}
    </article>
  );
}
