import { Fragment } from "react";

/* Inline highlights for short home-page text.
   [m:…] marker swipe · [u:…] wavy underline · [b:…] bold blue · [r:…] red · [g:…] green */
const RE = /\[(m|u|b|r|g):([^\]]+)\]/g;

export default function Hi({ t }: { t: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of t.matchAll(RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push(t.slice(last, i));
    out.push(<span key={i} className={`hl-${m[1]}`}>{m[2]}</span>);
    last = i + m[0].length;
  }
  if (last < t.length) out.push(t.slice(last));
  return <Fragment>{out}</Fragment>;
}

/* Plain text for aria labels and titles. */
export const plain = (t: string) => t.replace(RE, "$2");
