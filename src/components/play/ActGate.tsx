import Link from "next/link";
import "./play.css";

/** Shown instead of Acts 2–4 when the visitor has no account: progress there is saved to the account. */
export default function ActGate({ act, title, blurb, next, caseNo = "13-02", saves = "your taxonomy, rubric, judges and ship memo are saved" }: { act: number; title: string; blurb: string; next: string; caseNo?: string; saves?: string }) {
  const q = `?next=${encodeURIComponent(next)}`;
  return (
    <div className="pl">
      <div className="pl-top"><Link href="/play">← Story mode</Link><span className="pl-case">Case {caseNo} · Act {act} of 4</span></div>
      <div className="pl-wrap" style={{ gridTemplateColumns: "minmax(0, 520px)" }}>
        <main className="pl-stage" style={{ gap: 14 }}>
          <div className="pl-kicker">Act {act} · {title}</div>
          <h1 className="pl-h1">Keep going with a free account</h1>
          <p className="pl-lead">{blurb}</p>
          <div className="pl-card soft pl-note">
            <b>Why an account?</b> Acts 2 to 4 build on each other: {saves}, so you can stop after any round and pick up on any device. It&apos;s free, and Act 1 stays open to everyone.
          </div>
          <div className="pl-cta" style={{ position: "static", background: "none", padding: 0 }}>
            <Link href={`/signup${q}`} className="pl-btn"><span className="pl-btn-in">Sign up free →</span></Link>
            <Link href={`/signin${q}`} className="pl-link">I already have an account</Link>
          </div>
        </main>
      </div>
    </div>
  );
}
