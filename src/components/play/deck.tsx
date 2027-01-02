"use client";
// The question deck shared by Acts 2–4: one multiple-choice item at a time, graded on the server by id.
import type { Ctx, Item } from "@/content/play/hinglish/shared";
import { I, Label } from "./kit";

export type Res = { right: boolean; answer: number; points: number; why: string };
export type A = { pick: number | null; conf?: string | null; res: Res | null };
export type DeckSpec = { items: Item[]; title: string; lead: string; part: string };

export function Deck({ deck, i, item, a, setA, extra }: { deck: DeckSpec; i: number; item: Item; a: A; setA: (p: Partial<A>) => void; extra?: React.ReactNode }) {
  const n = deck.items.length;
  return <>
    {n > 1 && <div className="d2-gamebar" style={I(0)}><span>Question</span><span className="track"><i style={{ width: `${((i + (a.res ? 1 : 0)) / n) * 100}%` }} /></span><b>{i + 1}<small>/{n}</small></b></div>}
    <h1 className="pl-h1" style={{ ...I(1), fontSize: 24 }}>{deck.title}</h1>
    {i === 0 && <p className="pl-lead" style={I(1)}>{deck.lead}</p>}
    {extra}
    {item.ctx && <div style={I(2)}><Context ctx={item.ctx} pick={a.pick} res={a.res} options={item.options} set={(k) => !a.res && setA({ pick: k })} /></div>}
    <div className={`iq ${a.res ? (a.res.right ? "is-ok" : "is-no") : ""}`} style={I(3)}>
      <p className="iq-q">{item.prompt}</p>
      {item.ctx?.type !== "query" && <IqOptions options={item.options} pick={a.pick} answer={a.res?.answer} right={a.res?.right} onPick={(k) => setA({ pick: k })} />}
      {a.res && <div className="iq-why"><b>{a.res.right ? "✓ Right" : "✕ Not quite"}{a.res.points > 0 ? ` · +${a.res.points}` : ""}</b>{!a.res.right && item.ctx?.type === "query" && <p><b>The answer:</b> {item.options[a.res.answer]}</p>}<p>{a.res.why}</p></div>}
    </div>
  </>;
}

/** Lettered answer rows, shared by quick checks and quizzes. After checking: the answer turns green, a wrong pick red, the rest fade. */
export function IqOptions({ options, pick, answer, right, onPick }: { options: string[]; pick: number | null; answer?: number; right?: boolean; onPick: (k: number) => void }) {
  const done = answer !== undefined;
  return (
    <div className="iq-opts" role="radiogroup">
      {options.map((o, k) => {
        const st = done ? (k === answer ? "ok" : k === pick && !right ? "no" : "dim") : pick === k ? "on" : "";
        return <button key={o} role="radio" aria-checked={pick === k} className={`iq-opt ${st}`} disabled={done} onClick={() => onPick(k)} style={{ animationDelay: `${k * 50}ms` }}>
          <span className="l">{st === "ok" ? "✓" : st === "no" ? "✕" : "ABCDEF"[k]}</span><span className="t">{o}</span>
        </button>;
      })}
    </div>
  );
}

export function Context({ ctx, pick, res, options, set }: { ctx: Ctx; pick: number | null; res: Res | null; options: string[]; set: (k: number) => void }) {
  if (ctx.type === "query") return (
    <div className="pl-card soft">
      <div className="pl-tags" style={{ marginBottom: 10 }}><span>{ctx.lang}</span></div>
      <Label>THE SHOPPER TYPED · TAP A WORD</Label>
      <div className="pl-words tap">
        {options.map((w, k) => {
          const ok = !!res && k === res.answer, no = !!res && k === pick && !res.right;
          return <button key={w} lang={/[\u0900-\u097F]/.test(w) ? "hi" : undefined} className={`${pick === k ? "sel" : ""} ${ok ? "lost" : ""} ${no ? "wrong" : ""}`} onClick={() => set(k)} disabled={!!res}>{w}</button>;
        })}
      </div>
      <Label style={{ marginTop: 12 }}>THE REWRITE</Label>
      <div className="pl-chip" style={{ display: "inline-block", fontSize: 13 }}>{ctx.rewrite}</div>
    </div>
  );
  if (ctx.type === "pair") return (
    <div className="pl-pair">
      <div className="pl-sticky" style={{ transform: "rotate(-1.5deg)" }}>{ctx.a}</div>
      <span aria-hidden="true">?</span>
      <div className="pl-sticky b" style={{ transform: "rotate(1.5deg)" }}>{ctx.b}</div>
    </div>
  );
  if (ctx.type === "def") return (
    <div className="pl-defcard">
      {ctx.note && <span className="pl-tagline">{ctx.note}</span>}
      <Label>RUBRIC LINE</Label>
      <p>&ldquo;{ctx.text}&rdquo;</p>
    </div>
  );
  if (ctx.type === "case") return (
    <div className="pl-defcard court">
      <Label>{ctx.line}</Label>
      <p>{ctx.text}</p>
    </div>
  );
  if (ctx.type === "review") return (
    <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
      <Label style={{ marginBottom: 0 }}>{ctx.line}</Label>
      <p className="pl-note" style={{ margin: 0 }}>{ctx.what}</p>
      {ctx.votes.map((v) => (
        <div key={v.reviewer} className="pl-vote">
          <span className="pl-av" aria-hidden="true">{v.reviewer[0]}</span>
          <div><b>{v.reviewer}</b> <span className={`pl-tag ${v.verdict === "fail" ? "red" : "grey"}`} style={{ marginLeft: 4 }}>{v.verdict}</span><br /><i>{/["“”]/.test(v.critique) ? v.critique : <>&ldquo;{v.critique}&rdquo;</>}</i></div>
        </div>
      ))}
    </div>
  );
  if (ctx.type === "trace") return (
    <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
      <div className="pl-tags"><span>{ctx.lang}</span></div>
      <div className="pl-query" style={{ fontSize: 15 }} lang={/[\u0900-\u097F]/.test(ctx.query) ? "hi" : undefined}>{ctx.query}</div>
      {ctx.gloss && <div className="pl-gloss" style={{ margin: "-2px 0 0 4px" }}>{ctx.gloss}</div>}
      <div className="pl-inside">
        <div><small>Language</small><span className="pl-chip">{ctx.language}</span></div>
        <div><small>Rewrite</small><span className="pl-chip" lang={/[\u0900-\u097F]/.test(ctx.rewrite) ? "hi" : undefined}>{ctx.rewrite}</span></div>
        <div><small>Fields</small><span style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{ctx.fields.map((f) => <span key={f} className="pl-chip">{f}</span>)}</span></div>
        <div><small>Category</small><span className="pl-chip">{ctx.category}</span></div>
      </div>
      <div className="pl-note" style={{ color: "var(--muted)" }}>The shopper saw: <b style={{ color: "var(--navy)" }}>{ctx.saw}</b></div>
    </div>
  );
  if (ctx.type === "doctor") return (
    <div style={{ display: "grid", gap: 8 }}>
      <div className="pl-defcard">
        {ctx.note && <span className="pl-tagline">{ctx.note}</span>}
        <Label>THE RUBRIC LINE</Label>
        <p>&ldquo;{ctx.line}&rdquo;</p>
      </div>
      <div className="pl-card soft" style={{ display: "grid", gap: 8 }}>
        <Label style={{ marginBottom: 0 }}>TWO REVIEWERS USED IT ON THE SAME SEARCH</Label>
        <div><span className="pl-query" style={{ display: "inline-block", fontSize: 14, padding: "6px 12px" }}>{ctx.query}</span> <span className="pl-note" style={{ color: "var(--muted)" }}>→ {ctx.out}</span></div>
        {ctx.votes.map((v) => (
          <div key={v.reviewer} className="pl-vote">
            <span className="pl-av" aria-hidden="true">{v.reviewer[0]}</span>
            <div><b>{v.reviewer}</b> <span className={`pl-tag ${v.verdict === "fail" ? "red" : "grey"}`} style={{ marginLeft: 4 }}>{v.verdict}</span><br /><i>{/^["“]/.test(v.says) ? v.says : <>&ldquo;{v.says}&rdquo;</>}</i></div>
          </div>
        ))}
        <p className="pl-note" style={{ margin: 0, color: "var(--red)", fontWeight: 700 }}>Same line, same search, different verdicts.</p>
      </div>
    </div>
  );
  if (ctx.type === "prompt") return (
    <div className="pl-prompt"><Label>{ctx.label}</Label><pre>{ctx.text}</pre></div>
  );
  return <div className="pl-card soft pl-note">{ctx.text}</div>;
}

