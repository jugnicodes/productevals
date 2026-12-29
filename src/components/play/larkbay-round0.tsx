"use client";
/**
 * Round 0 of Ask Ecomz Act 1: one search followed end to end, in up to three screens.
 * 1 · The page: a results river of product cards; pick every product that's wrong for the shopper.
 * 2 · Investigate: open Understand → Retrieve → Rank & show and name the layer that broke first.
 * 3 · What went wrong (only when Understand broke): the Round 1 question on the fields.
 * Grading happens on the server (/api/play/larkbay/act1 with kind items | layer | cause).
 */
import type { ReactNode } from "react";
import { LAYERS, R0, R0_RULES, r0Img, type Glyph, type R0Case, type R0Item, type R0Worked } from "@/content/play/larkbay/round0";
import type { View } from "@/content/play/larkbay/shared";
import { I, Label } from "./kit";
import { Fields, Nudge, QueryHead, ThinkCard, BreakNudge } from "./larkbay-kit";
import { PileDrop } from "./larkbay-scenes";

export type ItemsRes = { right: boolean; answers: number[]; itemWhy: Record<string, string>; why: string; points: number };
export type LayerRes = { right: boolean; answer: number; why: string; fix: string; points: number };
export type CauseRes = { right: boolean; answer: number; answerName: string; why: string; rule: string; correct: View; points: number };
export type R0Ans = { picks: number[]; items: ItemsRes | null; opened: number[]; layer: number | null; layerRes: LayerRes | null; cause: number | null; causeRes: CauseRes | null };
export const R0_BLANK: R0Ans = { picks: [], items: null, opened: [], layer: null, layerRes: null, cause: null, causeRes: null };
export const R0_TOTAL = R0.length;
/** Understand cases have three screens; Retrieve and Rank cases end after the layer. Known only once the layer is graded. */
export const r0Screens = (a: R0Ans) => (a.layerRes && a.layerRes.answer !== 0 ? 2 : 3);
export const r0Points = (ans: Record<string, R0Ans>, list: R0Case[] = R0) => list.reduce((t, c) => { const a = ans[c.id]; return t + (a?.items?.points ?? 0) + (a?.layerRes?.points ?? 0) + (a?.causeRes?.points ?? 0); }, 0);

/* ───────────────────────── product art ───────────────────────── */

const TINTS = ["#FBE7D6", "#F3EADA", "#E9EEF7", "#E6F0E9", "#F7E3E6", "#F4E4BA"];
const S = { fill: "none", stroke: "var(--navy)", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const F = (c: string) => ({ ...S, fill: c });

export function ProductGlyph({ g, size = 56 }: { g: Glyph; size?: number }) {
  const art: Record<Glyph, ReactNode> = {
    mattress: <><rect x="6" y="18" width="36" height="14" rx="4" {...F("#fff")} /><path d="M6 24 H42 M12 18 V32 M20 18 V32 M28 18 V32 M36 18 V32" {...S} strokeWidth={1.2} /><path d="M10 32 V36 M38 32 V36" {...S} /></>,
    socks: <><path d="M16 8 H26 V26 L32 32 A5 5 0 0 1 26 40 L16 32 Z" {...F("#fff")} /><path d="M16 13 H26 M16 17 H26" {...S} strokeWidth={1.2} /></>,
    ringlight: <><circle cx="24" cy="18" r="11" {...F("#FFF6DA")} /><circle cx="24" cy="18" r="6" {...F("var(--cream)")} /><rect x="21" y="14" width="6" height="9" rx="1.5" {...F("#fff")} /><path d="M24 29 V42 M17 42 H31" {...S} /></>,
    camera: <><rect x="10" y="12" width="26" height="18" rx="5" {...F("#fff")} /><circle cx="23" cy="21" r="5" {...F("#E9EEF7")} /><path d="M36 18 L40 16 V26 L36 24 M23 30 V38 M16 38 H30" {...S} /></>,
    doorbell: <><rect x="16" y="6" width="16" height="36" rx="7" {...F("#fff")} /><circle cx="24" cy="16" r="4" {...F("#E9EEF7")} /><circle cx="24" cy="31" r="5" {...S} /></>,
    phone: <><rect x="14" y="5" width="20" height="38" rx="4" {...F("#fff")} /><rect x="17" y="10" width="14" height="26" rx="1.5" {...F("#E9EEF7")} /><path d="M22 40 H26" {...S} /></>,
    protector: <><rect x="14" y="5" width="20" height="38" rx="4" {...F("#EEF5F8")} strokeDasharray="3 3" /><path d="M18 14 L30 10 M18 22 L30 18" {...S} strokeWidth={1.3} /><rect x="10" y="9" width="20" height="38" rx="4" {...F("rgba(255,255,255,.6)")} /></>,
    case: <><rect x="13" y="5" width="22" height="38" rx="6" {...F("#F4E4BA")} /><rect x="17" y="9" width="7" height="8" rx="2" {...F("#fff")} /></>,
    earbuds: <><path d="M14 14 A6 6 0 1 1 20 22 V34 A2 2 0 0 1 16 34 V24" {...F("#fff")} /><path d="M34 14 A6 6 0 1 0 28 22 V34 A2 2 0 0 0 32 34 V24" {...F("#fff")} /></>,
    shoe: <><path d="M6 30 C6 24 10 22 14 22 L22 16 C26 20 30 22 36 24 C40 25 42 28 42 32 H6 Z" {...F("#3A3A44")} /><path d="M6 32 H42 V35 H6 Z" {...F("#fff")} /></>,
    dress: <><path d="M19 6 H29 L28 14 L36 42 H12 L20 14 Z" {...F("#3A3A44")} /><path d="M20 14 H28" stroke="#fff" strokeWidth={1.5} /></>,
    shirt: <><path d="M16 8 L24 12 L32 8 L42 16 L37 22 L34 20 V42 H14 V20 L11 22 L6 16 Z" {...F("#3A3A44")} /><path d="M24 12 V42" stroke="#fff" strokeWidth={1.2} /></>,
    pads: <><path d="M8 18 Q24 6 40 18 L36 30 Q24 22 12 30 Z" {...F("#C9C2B5")} /><path d="M12 24 Q24 16 36 24" {...S} strokeWidth={1.2} /><circle cx="14" cy="34" r="2" {...S} /><circle cx="34" cy="34" r="2" {...S} /></>,
    pasta: <><rect x="12" y="8" width="24" height="34" rx="3" {...F("#fff")} /><rect x="12" y="18" width="24" height="12" {...F("#F4E4BA")} /><path d="M17 22 Q20 26 23 22 Q26 26 29 22 Q31 25 32 23" {...S} strokeWidth={1.3} /></>,
    kit: <><rect x="8" y="16" width="32" height="24" rx="3" {...F("#fff")} /><path d="M8 22 H40" {...S} /><path d="M18 30 L22 26 V34 M28 26 H32 L28 34 H32" {...S} strokeWidth={1.4} /><path d="M20 16 L24 10 L28 16" {...S} /></>,
    plush: <><circle cx="24" cy="26" r="12" {...F("#F7E3E6")} /><circle cx="15" cy="14" r="4" {...F("#F7E3E6")} /><circle cx="33" cy="14" r="4" {...F("#F7E3E6")} /><circle cx="20" cy="24" r="1.3" fill="var(--navy)" /><circle cx="28" cy="24" r="1.3" fill="var(--navy)" /><path d="M21 30 Q24 32 27 30" {...S} /></>,
    mug: <><path d="M12 14 H32 V36 A4 4 0 0 1 28 40 H16 A4 4 0 0 1 12 36 Z" {...F("#fff")} /><path d="M32 18 H36 A4 4 0 0 1 36 30 H32" {...S} /><path d="M17 24 L22 28 L28 22" {...S} strokeWidth={1.4} /></>,
    balloon: <><ellipse cx="19" cy="17" rx="8" ry="10" {...F("#F7E3E6")} /><ellipse cx="31" cy="19" rx="7" ry="9" {...F("#F4E4BA")} /><path d="M19 27 Q22 34 24 42 M31 28 Q28 35 24 42" {...S} strokeWidth={1.3} /></>,
    cup: <><path d="M15 16 H33 L31 40 H17 Z" {...F("#E6F0E9")} /><path d="M18 10 H30 V16 H18 Z M24 6 V10" {...S} /></>,
    microscope: <><path d="M20 8 L28 12 L22 26 L14 22 Z" {...F("#fff")} /><path d="M18 30 A10 10 0 0 0 34 22 M12 40 H36 M24 32 V40" {...S} /></>,
    robot: <><rect x="14" y="14" width="20" height="16" rx="4" {...F("#fff")} /><circle cx="20" cy="22" r="2" fill="var(--navy)" /><circle cx="28" cy="22" r="2" fill="var(--navy)" /><path d="M24 14 V8 M18 30 V38 M30 30 V38 M10 20 V26 M38 20 V26" {...S} /></>,
    tv: <><rect x="5" y="10" width="38" height="24" rx="2" {...F("#2B3347")} /><path d="M9 14 L20 26 L28 18 L39 30" stroke="#5C7BA8" strokeWidth={2} fill="none" /><path d="M18 40 H30 M24 34 V40" {...S} /></>,
    mount: <><rect x="10" y="10" width="28" height="22" rx="2" {...F("#fff")} strokeDasharray="3 3" /><path d="M16 14 V28 M32 14 V28 M16 21 H32" {...S} strokeWidth={2.4} /></>,
    cable: <><path d="M8 34 C16 34 14 14 24 14 C34 14 32 34 40 34" {...S} /><rect x="4" y="31" width="7" height="6" rx="1" {...F("#fff")} /><rect x="37" y="31" width="7" height="6" rx="1" {...F("#fff")} /></>,
    stand: <><rect x="6" y="20" width="36" height="16" rx="2" {...F("#C9A27A")} /><path d="M6 28 H42 M24 20 V36 M10 36 V40 M38 36 V40" {...S} /></>,
    spray: <><rect x="16" y="18" width="14" height="24" rx="3" {...F("#E9EEF7")} /><path d="M18 18 V12 H28 V18 M28 13 H34" {...S} /><path d="M37 10 L40 9 M37 13 H41 M37 16 L40 17" {...S} strokeWidth={1.2} /></>,
    sofa: <><path d="M8 22 V18 A4 4 0 0 1 12 14 H36 A4 4 0 0 1 40 18 V22" {...F("#B07A52")} /><path d="M5 24 A3 3 0 0 1 11 24 V28 H37 V24 A3 3 0 0 1 43 24 V34 H5 Z" {...F("#C98E62")} /><path d="M9 34 V38 M39 34 V38" {...S} /></>,
    card: <><rect x="12" y="8" width="24" height="32" rx="3" {...F("#fff")} /><rect x="16" y="12" width="16" height="14" rx="2" {...F("#F7E3E6")} /><path d="M17 31 H31 M17 35 H26" {...S} strokeWidth={1.3} /></>,
    plate: <><circle cx="24" cy="26" r="14" {...F("#fff")} /><circle cx="24" cy="26" r="8" {...F("#F3EADA")} /><path d="M6 12 V22 M9 12 V22 M7.5 22 V40 M41 12 C37 14 37 22 41 24 V40" {...S} strokeWidth={1.4} /></>,
    pizza: <><path d="M24 6 L42 38 A30 30 0 0 1 6 38 Z" {...F("#F4E4BA")} /><path d="M7.5 36 A28 28 0 0 0 40.5 36" stroke="#C98E62" strokeWidth={3} fill="none" /><circle cx="22" cy="24" r="2.4" fill="#A8323E" /><circle cx="27" cy="31" r="2.4" fill="#A8323E" /><circle cx="18" cy="32" r="2.4" fill="#A8323E" /></>,
    hotel: <><rect x="12" y="8" width="24" height="34" rx="2" {...F("#fff")} /><path d="M17 14 H21 M27 14 H31 M17 20 H21 M27 20 H31 M17 26 H21 M27 26 H31" {...S} strokeWidth={1.6} /><path d="M21 42 V34 H27 V42 M6 42 H42" {...S} /></>,
    light: <><path d="M14 22 A10 10 0 0 1 34 22 V26 H14 Z" {...F("#FFF6DA")} /><path d="M24 26 V42 M18 42 H30 M10 14 L13 17 M38 14 L35 17 M24 6 V9" {...S} /></>,
  };
  return <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{art[g]}</svg>;
}

function Stars({ r }: { r: number }) {
  return <span className="r0-stars" aria-label={`${r} out of 5`}><i style={{ width: `${(r / 5) * 100}%` }} />★★★★★</span>;
}

function ItemCard({ it, k, img, on, state, note, disabled, toggle }: { it: R0Item; k: number; img: string | null; on: boolean; state: "" | "found" | "missed" | "extra"; note?: string; disabled: boolean; toggle: () => void }) {
  return (
    <button className={`r0-item ${on ? "on" : ""} ${state}`} aria-pressed={on} disabled={disabled} onClick={toggle} style={{ animationDelay: `${0.04 * k}s` }}>
      <span className="pos">{k + 1}</span>
      <span className="chk" aria-hidden="true">{on ? "✓" : ""}</span>
      <span className={`thumb ${img ? "photo" : ""}`} style={img ? undefined : { background: TINTS[k % TINTS.length] }}>
        {img ? <img src={img} alt="" loading="lazy" /> : <ProductGlyph g={it.g} />}
        {it.badge && <span className={`badge ${it.badge === "Best Seller" ? "best" : ""}`}>{it.badge}</span>}
      </span>
      {it.ad && <span className="ad">Sponsored</span>}
      <span className="nm">{it.name}</span>
      <span className="rt"><b>{it.rating.toFixed(1)}</b> <Stars r={it.rating} /> <small>({it.reviews})</small></span>
      {it.bought && <span className="bt">{it.bought}</span>}
      <span className="pr">{it.price}{it.list && <s>List: {it.list}</s>}</span>
      {it.ship && <span className={`sh ${it.ship.startsWith("FREE") ? "free" : ""}`}>{it.ship.startsWith("FREE") ? <><b>FREE delivery</b>{it.ship.slice(13)}</> : it.ship}</span>}
      {it.variants && <span className="vr">{it.variants}</span>}
      <span className="tg">{it.tags.map((t) => <em key={t}>{t}</em>)}</span>
      {state && <span className="verdict">{state === "found" ? `✓ ${note}` : state === "missed" ? `Missed: ${note}` : "This one was fine"}</span>}
    </button>
  );
}

/* ───────────────────────── one search ───────────────────────── */

function Stepper({ ph, a }: { ph: number; a: R0Ans }) {
  const n = r0Screens(a);
  const names = ["The page", "Which layer", "What went wrong"].slice(0, n);
  return (
    <div className="r0-steps" aria-label={`Screen ${ph + 1} of ${n}`}>
      {names.map((x, k) => <span key={x} className={k < ph ? "done" : k === ph ? "now" : ""}>{k < ph && <b>✓</b>}{x}</span>)}
      {n === 3 && !a.layerRes && <small>Screen 3 only if Understand broke</small>}
    </div>
  );
}

export function Round0({ i, ph, c, a, set, total = R0_TOTAL, intro = true }: { i: number; ph: number; c: R0Case; a: R0Ans; set: (p: Partial<R0Ans>) => void; total?: number; intro?: boolean }) {
  return <>
    {intro && i === 0 && ph === 0 && !a.items && <div className="pl-card soft pl-note" style={{ ...I(1), display: "grid", gap: 4 }}>
      <b>Round 0 · Ten searches, end to end.</b>
      <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 2, color: "var(--muted)" }}>{R0_RULES.map((r) => <li key={r}>{r}</li>)}</ol>
    </div>}
    <div className="lb-qhead" style={I(1)}>
      <h1 className="pl-h1" style={{ fontSize: 22, margin: 0 }}>{ph === 0 ? "What's wrong on this page?" : ph === 1 ? "Which layer broke first?" : "What went wrong in Understand?"}</h1>
      <span className="lb-count" aria-label={`${c.who ? "App" : "Search"} ${i + 1} of ${total}`}>{i + 1}<small>/{total}</small></span>
    </div>
    <Stepper ph={ph} a={a} />
    <QueryHead query={c.query} group={c.group} english={ph >= 1 ? c.english : null} lang={c.lang} />
    {ph === 0 && <Page c={c} a={a} set={set} />}
    {ph === 1 && <Layers c={c} a={a} set={set} />}
    {ph === 2 && <Cause c={c} a={a} set={set} />}
  </>;
}

function Page({ c, a, set }: { c: R0Case; a: R0Ans; set: (p: Partial<R0Ans>) => void }) {
  const r = a.items;
  const toggle = (k: number) => set({ picks: a.picks.includes(k) ? a.picks.filter((x) => x !== k) : [...a.picks, k] });
  return <>
    <div className="r0-bar" style={I(3)}>
      <span>{c.items.length} results</span><span>Sorted by: Best match</span>
    </div>
    <div className="lb-multitag" style={I(3)}><b>{c.nBad === c.items.length ? `All ${c.nBad} of these are` : `${c.nBad} of these ${c.items.length} are`} wrong for this {c.who ?? "shopper"}.</b> Tap every one. Read what they typed, not just the titles.</div>
    <div className="r0-river" role="group" aria-label="Search results" style={I(4)}>
      {c.items.map((it, k) => {
        const on = a.picks.includes(k), bad = !!r?.answers.includes(k);
        const state = !r ? "" : bad ? (on ? "found" : "missed") : on ? "extra" : "";
        return <ItemCard key={it.name} it={it} k={k} img={r0Img(c.id, k)} on={on} state={state} note={r?.itemWhy[k]} disabled={!!r} toggle={() => toggle(k)} />;
      })}
    </div>
    {!r && <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>{a.picks.length} picked of {c.nBad}.</p>}
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`}>
      <h3><span>{r.right ? `✓ All ${c.nBad} found` : `✕ ${r.answers.filter((x) => a.picks.includes(x)).length} of ${c.nBad} found${a.picks.some((x) => !r.answers.includes(x)) ? ", plus some that were fine" : ""}`}</span><span className="pl-pts">+{r.points}</span></h3>
      <div className="k">WHAT THE SHOPPER SEES</div><p>{r.why}</p>
      <div className="k">NEXT</div><p>The page tells you something is wrong. It doesn&apos;t tell you where. Open the layers to find out.</p>
    </div>}
  </>;
}

const LAYER_ICONS = [
  <svg key="u" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 6 H20 V15 H11 L6 19 V15 H4 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /><path d="M8 10 H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>,
  <svg key="r" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 5 H20 L14 12 V19 L10 17 V12 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>,
  <svg key="k" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 19 V13 M12 19 V7 M19 19 V10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>,
];

function Layers({ c, a, set }: { c: R0Case; a: R0Ans; set: (p: Partial<R0Ans>) => void }) {
  const r = a.layerRes, allOpen = a.opened.length === 3;
  const open = (k: number) => { if (!a.opened.includes(k) && (k === 0 || a.opened.includes(k - 1))) set({ opened: [...a.opened, k] }); };
  const found = a.items ? a.items.answers.length : c.nBad;
  return <>
    <div className="r0-flag" style={I(3)}><span className="dot" /><span>The page showed <b>{found} wrong {c.noun ?? "products"}</b> out of {c.items.length}. Follow the search down and find where it first went wrong.</span></div>
    <div className="r0-pipe" style={I(4)}>
      {(c.layers ?? LAYERS).map((L, k) => {
        const isOpen = a.opened.includes(k), ready = !isOpen && (k === 0 || a.opened.includes(k - 1));
        const st = !r ? "" : k === r.answer ? "bad" : k < r.answer ? "fine" : "calm";
        return (
          <div key={L.name} className="r0-seg">
            <div className={`r0-wire ${r && k > r.answer ? "red" : ""} ${isOpen ? "lit" : ""}`}>{isOpen && <i />}</div>
            <button className={`r0-node ${st} ${isOpen ? "open" : ready ? "ready" : "locked"}`} onClick={() => open(k)} aria-expanded={isOpen} disabled={!isOpen && !ready}>
              <span className="ico">{LAYER_ICONS[k]}</span>
              <span className="hd"><b>{k + 1} · {L.name}</b><small>{L.does}</small></span>
              {st === "bad" ? <span className="pl-tag red" style={{ animation: "plStamp .45s both" }}>Broke first</span>
                : st === "fine" ? <span className="pl-tag green">Right</span>
                : st === "calm" ? <span className="pl-tag grey">Did as told</span>
                : <span className="tap">{isOpen ? "" : ready ? "Open" : "🔒"}</span>}
              {isOpen && <span className="body">{k === 0 ? <MiniFields v={c.understand} /> : k === 1 ? <Lines head={c.retrieve.count} lines={c.retrieve.lines} /> : <Lines head={`Order by: ${c.rank.by}`} lines={c.rank.lines} />}</span>}
            </button>
          </div>
        );
      })}
      <div className="r0-seg"><div className={`r0-wire ${r ? "red" : ""} ${allOpen ? "lit" : ""}`} /><div className="r0-end">The page you just checked</div></div>
    </div>
    {allOpen && <div className="pl-card soft" style={{ display: "grid", gap: 8, animation: "plRise .35s both" }}>
      <Label style={{ marginBottom: 0 }}>WHICH LAYER BROKE FIRST?</Label>
      <div className="r0-pick">{(c.layers ?? LAYERS).map((L, k) => {
        const ok = !!r && k === r.answer, no = !!r && k === a.layer && !r.right;
        return <button key={L.name} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={a.layer === k} disabled={!!r} onClick={() => set({ layer: k })}>{ok ? "✓ " : no ? "✕ " : ""}{L.name}</button>;
      })}</div>
    </div>}
    {!allOpen && <p className="pl-note" style={{ margin: 0, color: "var(--muted)" }}>Open all three layers, in order. {a.opened.length} of 3 open.</p>}
    {r && <div className={`pl-verdict ${r.right ? "ok" : "no"}`}>
      <h3><span>{r.right ? "✓ Right: " : "✕ Not quite. It was "}{LAYERS[r.answer].name}</span><span className="pl-pts">+{r.points}</span></h3>
      <div className="k">WHAT HAPPENED</div><p>{r.why}</p>
      <div className="k">WHO FIXES IT</div><p>{r.fix}</p>
      {r.answer === 0 && <><div className="k">NEXT</div><p>Understand broke, so one more screen: name the mistake, like in Round 1.</p></>}
      {r.answer !== 0 && <><div className="k">WHY IT MATTERS</div><p>The fields were right, so a better prompt wouldn&apos;t help. Knowing the layer sends the bug to the right team.</p></>}
    </div>}
  </>;
}

function MiniFields({ v }: { v: View }) {
  return <span className="r0-fields">{v.english && <span className="row"><small>English</small><em>{v.english}</em></span>}{v.fields.map(([k, x]) => <span key={k} className="row"><small>{k}</small><em>{x}</em></span>)}<span className="row"><small>search sent</small><em className="it">{v.search}</em></span></span>;
}
function Lines({ head, lines }: { head: string; lines: string[] }) {
  return <span className="r0-lines"><b>{head}</b>{lines.map((l) => <span key={l}>{l}</span>)}</span>;
}

function Cause({ c, a, set }: { c: R0Case; a: R0Ans; set: (p: Partial<R0Ans>) => void }) {
  const r = a.causeRes;
  return <>
    <div style={I(3)}><Fields v={c.understand} vs={r?.correct} /></div>
    <p className="pl-note" style={{ ...I(3), margin: 0, color: "var(--muted)" }}>Read the fields against the words the {c.who ?? "shopper"} typed. Pick the first thing that broke.</p>
    <div className="pl-opts col" style={I(4)}>
      {c.causeOptions.map((o, k) => {
        const ok = !!r && k === r.answer, no = !!r && k === a.cause && !r.right;
        return <button key={o} className={`pl-opt ${ok ? "ok" : no ? "no" : ""}`} aria-pressed={a.cause === k} disabled={!!r} onClick={() => set({ cause: k })}>{ok ? "✓ " : no ? "✕ " : ""}{o}</button>;
      })}
    </div>
    {r && <>
      <div className={`pl-verdict ${r.right ? "ok" : "no"}`}>
        <h3><span>{r.right ? "✓ Right: " : "✕ Not quite. It was "}{r.answerName}</span><span className="pl-pts">+{r.points}</span></h3>
        <div className="k">THE EXPERTS&apos; READING</div><p>{r.why}</p>
        <div className="k">THE RULE</div><p>{r.rule}</p>
      </div>
      <Fields v={r.correct} vs={c.understand} mode="gold" label="THE RIGHT READING" />
    </>}
  </>;
}

/* ───────────────────────── worked example, the Round 0 way ───────────────────────── */

/** Steps: 1 the page · 2 the wrong products marked · 3 the layers, opened · 4 what went wrong in Understand. */
export const WORKED_STEPS = 4;
export const workedPhase = (shown: number) => (shown <= 2 ? 0 : shown === 3 ? 1 : 2);

export function WorkedFlow({ w, shown, v, right, look, notes, cause, why }: { w: R0Worked; shown: number; v: View; right?: View; look: string; notes: string[][]; cause: string; why: string }) {
  const ph = workedPhase(shown);
  const names = ["The page", "Which layer", "What went wrong"];
  return <>
    <div className="r0-steps" aria-label={`Screen ${ph + 1} of 3`} style={I(2)}>
      {names.map((x, k) => <span key={x} className={k < ph ? "done" : k === ph ? "now" : ""}>{k < ph && <b>✓</b>}{x}</span>)}
    </div>
    {ph === 0 && <>
      <div className="r0-bar" style={I(3)}><span>{w.items.length} results</span><span>Sorted by: Best match</span></div>
      <p className="pl-note" style={{ ...I(3), margin: 0, color: "var(--muted)" }}>{shown === 1 ? "Look at the page first, like the shopper would. Which products are wrong for what they typed?" : `All ${w.bad.length} of ${w.items.length} are wrong.`}</p>
      <div className="r0-river" role="group" aria-label="Search results" style={I(4)}>
        {w.items.map((it, k) => { const bad = shown >= 2 && w.bad.includes(k);
          return <ItemCard key={it.name} it={it} k={k} img={r0Img(w.id, k)} on={bad} state={bad ? "found" : ""} note={w.itemWhy[k]} disabled toggle={() => {}} />; })}
      </div>
      {shown >= 2 && <div className="pl-verdict no" style={{ animation: "plRise .4s both" }}>
        <h3><span>The page is wrong</span></h3>
        <div className="k">WHAT THE SHOPPER SEES</div><p>{w.page}</p>
        <div className="k">NEXT</div><p>The page tells you something is wrong. It doesn&apos;t tell you where. Open the layers.</p>
      </div>}
    </>}
    {ph === 1 && <>
      <div className="r0-flag" style={I(3)}><span className="dot" /><span>Follow the search down, in order. Stop at the first layer that went wrong.</span></div>
      <div className="r0-pipe" style={I(4)}>
        {LAYERS.map((L, k) => <div key={L.name} className="r0-seg">
          <div className={`r0-wire lit ${k > 0 ? "red" : ""}`}><i /></div>
          <div className={`r0-node open ${k === 0 ? "bad" : "calm"}`}>
            <span className="ico">{LAYER_ICONS[k]}</span>
            <span className="hd"><b>{k + 1} · {L.name}</b><small>{L.does}</small></span>
            {k === 0 ? <span className="pl-tag red" style={{ animation: "plStamp .45s both" }}>Broke first</span> : <span className="pl-tag grey">Did as told</span>}
            <span className="body">{k === 0 ? <MiniFields v={v} /> : k === 1 ? <Lines head={w.retrieve.count} lines={w.retrieve.lines} /> : <Lines head={`Order by: ${w.rank.by}`} lines={w.rank.lines} />}</span>
          </div>
        </div>)}
        <div className="r0-seg"><div className="r0-wire red lit" /><div className="r0-end">The page you just checked</div></div>
      </div>
      <div className="pl-verdict no" style={{ animation: "plRise .4s both" }}>
        <h3><span>First layer that broke: Understand</span></h3>
        <div className="k">WHAT HAPPENED</div><p>{w.layerWhy}</p>
        <div className="k">NEXT</div><p>Understand broke, so one more screen: name the mistake, like in Round 1.</p>
      </div>
    </>}
    {ph === 2 && <>
      <div style={I(3)}><Fields v={v} vs={right} /></div>
      <div className="pl-card pl-note" style={{ ...I(4), display: "grid", gap: 6 }}>
        <Label style={{ marginBottom: 0 }}>{look}</Label>
        {notes.map(([k, x]) => <div key={k}><b>{k}:</b> {x}</div>)}
      </div>
      <div className="pl-verdict no" style={{ animation: "plRise .4s both" }}>
        <h3><span>First cause: {cause}</span></h3>
        <div className="k">WHY</div><p>{why}</p>
      </div>
    </>}
  </>;
}

/* ───────────────────────── break after round 0 ───────────────────────── */

export function Round0Break({ ans }: { ans: Record<string, R0Ans> }) {
  const done = R0.filter((c) => ans[c.id]?.layerRes);
  const byLayer = LAYERS.map((L, k) => ({ name: L.name, n: done.filter((c) => ans[c.id].layerRes!.answer === k).length, pass: false }));
  const pages = R0.filter((c) => ans[c.id]?.items?.right).length, layers = done.filter((c) => ans[c.id].layerRes!.right).length;
  const und = R0.filter((c) => ans[c.id]?.causeRes), causes = und.filter((c) => ans[c.id].causeRes!.right).length;
  return <>
    <div className="pl-kicker" style={I(0)}>Round 0 done</div>
    <h1 className="pl-h1" style={I(1)}>Same bad page, three different places to fix it</h1>
    <p className="pl-lead" style={I(1)}>Take a short break. Your progress is saved.</p>
    <div className="r0-score" style={I(2)}>
      <div><small>Pages read right</small><b>{pages}<span>/{R0_TOTAL}</span></b></div>
      <div><small>Layer found</small><b>{layers}<span>/{done.length || R0_TOTAL}</span></b></div>
      <div><small>Mistake named</small><b>{causes}<span>/{und.length || 6}</span></b></div>
    </div>
    <div className="pl-card soft" style={I(3)}>
      <Label>WHERE EACH SEARCH BROKE FIRST</Label>
      <PileDrop piles={byLayer.filter((p) => p.n > 0)} />
      <p className="pl-note" style={{ margin: "6px 0 0", color: "var(--muted)" }}>Every page looked equally wrong to the shopper. The cause sat in a different layer, owned by a different team.</p>
    </div>
    <div className="pl-card pl-note" style={{ ...I(4), background: "var(--sage)", borderColor: "var(--green)" }}>
      <Label style={{ color: "var(--green)" }}>WHAT YOU LEARNED</Label>
      <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4 }}>
        <li>A results page shows <b>that</b> something is wrong, not <b>where</b>.</li>
        <li>Read the layers in order and stop at the first one that went wrong. The later ones only did as told.</li>
        <li>If the fields are right, the fix isn&apos;t the prompt: it&apos;s the catalog, the filters or the ranking.</li>
        <li>Here, Understand broke first in 6 of 10. The same holds across Ecomz&apos;s data, so the next two rounds look only at the fields.</li>
      </ul>
    </div>
    <BreakNudge text="Ten pages of products is a lot to take in. Stretch before Round 1." i={5} />
    <ThinkCard items={["The ads in the birthday search were “working”: they got clicks. Who should decide whether an ad that ignores the shopper's age is a bug?", "If you could watch only one layer, which one would you watch, and what would you miss?"]} i={6} />
    <Nudge icon="🔎" i={7}><b>Up next, Round 1:</b> fifteen searches where you skip the page and go straight to the fields, because that&apos;s where most mistakes start.</Nudge>
  </>;
}
