import { Fragment, type ReactNode } from "react";

// Minimal Markdown for the course text: ### headings, paragraphs, **bold**, *italic*, `code`,
// tables, fenced code, numbered and bulleted lists, > formula blocks. Renders React, never raw HTML.

export function inline(s: string, k = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*?\*)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const t = m[0];
    const key = `${k}-${i++}`;
    if (t.startsWith("`")) out.push(<code key={key} className="c-ic">{t.slice(1, -1)}</code>);
    else if (t.startsWith("**")) out.push(<b key={key}>{inline(t.slice(2, -2), key)}</b>);
    else out.push(<em key={key}>{inline(t.slice(1, -1), key)}</em>);
    last = m.index + t.length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

const cells = (l: string) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

export default function Md({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0, k = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("```")) {
      const lang = l.slice(3).trim();
      const buf: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      blocks.push(<div key={k++} className="c-code"><span className="c-lang">{lang || "text"}</span><pre className="code" style={{ margin: 0 }}>{buf.join("\n")}</pre></div>);
      continue;
    }
    if (l.startsWith("### ")) { blocks.push(<h3 key={k++} className="c-h3">{inline(l.slice(4))}</h3>); i++; continue; }
    if (l.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        if (!/^\s*\|[\s:|-]+\|\s*$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div key={k++} className="c-tablewrap" tabIndex={0}>
          <table className="c-table">
            <thead><tr>{head.map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
            <tbody>{body.map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (l.startsWith("> ")) {
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""));
      // formulas: split runs like "A = … B = …" that were written on one line
      const parts = buf.join(" ").split(/\s(?=[A-Z][a-z]+(?: \([^)]+\))? = )/);
      blocks.push(<div key={k++} className="c-formula">{parts.map((p, j) => <div key={j}>{inline(p)}</div>)}</div>);
      continue;
    }
    if (/^\d+\.\s/.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) items.push(lines[i++].replace(/^\d+\.\s+/, ""));
      blocks.push(<ol key={k++} className="c-ol">{items.map((t, j) => <li key={j}><span className="c-n">{j + 1}</span><span>{inline(t)}</span></li>)}</ol>);
      continue;
    }
    if (/^- /.test(l)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2));
      blocks.push(<ul key={k++} className="c-ul">{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>);
      continue;
    }
    const buf: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(```|### |\||> |\d+\.\s|- )/.test(lines[i])) buf.push(lines[i++]);
    const p = buf.join(" ");
    const ex = p.match(/^\*\*(Example[^*]*?)\.?\*\*\s*(.*)$/);
    if (ex) blocks.push(<div key={k++} className="c-example"><span className="lbl">{ex[1]}</span><p>{inline(ex[2])}</p></div>);
    else blocks.push(<p key={k++} className="c-p">{inline(p)}</p>);
  }
  return <Fragment>{blocks}</Fragment>;
}
