import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Logo from "@/components/Logo";
import { one } from "@/lib/db";
import { getUser } from "@/lib/auth";
import PrintButton from "./PrintButton";

type P = { params: Promise<{ id: string }> };
export const metadata: Metadata = { title: "Certificate" };

export default async function Certificate({ params }: P) {
  const { id } = await params;
  const c = await one<{ id: string; user_id: string; title: string; issued_at: string; evidence: any; name: string; handle: string | null; public_portfolio: boolean }>(
    `select c.*, u.name, u.handle, u.public_portfolio from certificates c join users u on u.id=c.user_id where c.id=$1`, [id]);
  if (!c) notFound();
  const viewer = await getUser();
  const issued = new Date(c.issued_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const cases: { title: string }[] = c.evidence?.cases ?? [];
  const skills: { name: string; level: string }[] = c.evidence?.skills ?? [];
  return (
    <div className="dots" style={{ minHeight: "100vh", padding: "40px 20px" }}>
      <div className="row between wrap no-print" style={{ maxWidth: 960, margin: "0 auto 16px" }}>
        <Logo />
        <div className="row" style={{ gap: 8 }}>
          <span className="chip good">Verified · ID {c.id}</span>
          {viewer?.id === c.user_id && <PrintButton />}
        </div>
      </div>
      <article className="card" style={{ maxWidth: 960, margin: "0 auto", padding: "64px 72px", border: "1px solid var(--ink)", position: "relative" }}>
        <div className="cb" style={{ position: "absolute", inset: 18, pointerEvents: "none" }} aria-hidden />
        <div className="col g24" style={{ alignItems: "center", textAlign: "center" }}>
          <span className="lbl">Evals Lab · Certificate</span>
          <h1 style={{ fontSize: 44 }}>{c.title}</h1>
          <p className="mut">This certifies that</p>
          <p style={{ font: "700 40px var(--display)", letterSpacing: "-.02em" }}>{c.name}</p>
          <p className="mut" style={{ maxWidth: 620 }}>completed {cases.length} AI product evaluation cases end to end on real open data, labeling traces, calibrating LLM judges against human labels, setting release gates and human review, and making defensible ship calls, and passed a mentor-reviewed capstone.</p>
          {cases.length > 0 && <div className="row wrap" style={{ gap: 8, justifyContent: "center" }}>{cases.map((x) => <span key={x.title} className="chip">{x.title}</span>)}</div>}
          {skills.length > 0 && (
            <div className="grid g3" style={{ width: "100%", textAlign: "left", marginTop: 8 }}>
              {skills.map((s) => <div key={s.name} className="panel" style={{ padding: 12 }}><div className="small b">{s.name}</div><div className="mono xs mut">{s.level}</div></div>)}
            </div>
          )}
          <div className="row wrap between" style={{ width: "100%", marginTop: 24, borderTop: "1px solid var(--line-2)", paddingTop: 20 }}>
            <div className="col g4" style={{ textAlign: "left" }}><span className="mono xs mut">ISSUED</span><b>{issued}</b></div>
            <div className="col g4"><span className="mono xs mut">MENTOR</span><b>Evals Lab faculty</b></div>
            <div className="col g4" style={{ textAlign: "right" }}><span className="mono xs mut">VERIFY</span><b className="mono small">/certificate/{c.id}</b></div>
          </div>
        </div>
      </article>
      <p className="mut small no-print" style={{ textAlign: "center", marginTop: 16 }}>Anyone with this link can verify the certificate. {c.public_portfolio && c.handle ? <a href={`/u/${c.handle}`}>See the evidence portfolio</a> : null}</p>
    </div>
  );
}
