import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import PrintButton from "@/components/lab/PrintButton";
import RateCase from "@/components/lab/RateCase";
import { getUser } from "@/lib/auth";
import { loadCase, metaOf } from "@/lib/cases";
import { caseAccess, getWork, getLabels } from "@/lib/lab";
import { buildReport } from "@/lib/report";
import { STATIONS } from "@/content/catalog";
import { one } from "@/lib/db";
import "@/components/lab/lab.css";

export const metadata: Metadata = { title: "Eval report" };
const pc = (x: number, d = 0) => `${(x * 100).toFixed(d)}%`;

export default async function Report({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pack = loadCase(id);
  const meta = metaOf(id);
  if (!pack || !meta) notFound();
  const user = await getUser();
  if (!user || user.is_guest) redirect(`/signup?next=/cases/${id}/report`);
  const acc = await caseAccess(user, id, 5);
  if (!acc.ok) redirect(`/cases/${id}`);
  const [work, labels, rating] = await Promise.all([getWork(user.id, id), getLabels(user.id, id), one<{ rating: number; confidence: number }>(`select rating, confidence from ratings where user_id=$1 and case_id=$2`, [user.id, id])]);
  const r = buildReport(pack, work, labels);
  const missing = STATIONS.filter((s) => work[s.n]?.status !== "submitted");
  const maxRate = Math.max(0.01, ...r.taxonomy.map((t) => t.rate + t.ci));
  return (
    <AppShell crumbs={[{ label: "Case labs", href: "/cases" }, { label: meta.title, href: `/cases/${id}` }, { label: "Eval report" }]} user={user}>
      <div className="row wrap between no-print">
        <div className="col g4"><span className="lbl">Eval report</span><h1>{meta.title}: {r.call ? r.call.toUpperCase() : "draft"}</h1></div>
        <div className="row wrap" style={{ gap: 8 }}>
          <PrintButton />
          <a className="btn alt sm" href={`/api/lab/export?case=${id}&fmt=md`}><Icon name="download" size={14} />Markdown</a>
          <a className="btn alt sm" href={`/api/lab/export?case=${id}&fmt=csv`}><Icon name="download" size={14} />Labeled traces CSV</a>
        </div>
      </div>
      {missing.length > 0 && <div className="notice warn no-print">This report fills in as you submit stations. Still to do: {missing.map((s) => <Link key={s.n} href={`/cases/${id}/s/${s.n}`} style={{ marginRight: 8 }}>Station {s.n}</Link>)}</div>}

      <article className="card pad col g24 lab-doc" style={{ animation: "none", padding: 36 }}>
        <header className="col g8" style={{ borderBottom: "1px solid var(--line-2)", paddingBottom: 18 }}>
          <span className="mono xs mut">EVAL REPORT · {meta.product.toUpperCase()} · {new Date().toISOString().slice(0, 10)} · PREPARED BY {user.name.toUpperCase()}</span>
          <div className="row wrap" style={{ gap: 28, alignItems: "flex-end" }}>
            <div><span className="lbl">Recommendation</span><div className="verdict" style={{ color: r.call === "hold" ? "var(--bad)" : r.call === "ship" ? "var(--ok)" : "var(--acc)" }}>{r.call ? r.call.toUpperCase() : "—"}</div></div>
            <div><span className="lbl">Dashboard said</span><div className="num-l" style={{ color: "var(--ok)" }}>{pc(r.dashboard)} pass</div></div>
            <div><span className="lbl">Product eval (n={r.n})</span><div className="num-l" style={{ color: "var(--bad)" }}>{pc(r.myRate)} fail <span className="mono small mut">±{pc(r.myRateCi)}</span></div></div>
            {r.fixes && <div><span className="lbl">After fixes</span><div className="num-l">{pc(r.fixes.after, 1)} fail</div></div>}
          </div>
        </header>

        {r.memo && <section className="col g8"><h3>Launch memo</h3><div style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{r.memo}</div></section>}

        <section className="col g12">
          <h3>Failure taxonomy</h3>
          <p className="mut small">From your own labels on {r.n} traces, with 95% confidence intervals. Bars show the rate; whiskers show the interval.</p>
          <div className="tbl-wrap"><table>
            <thead><tr><th>Failure</th><th style={{ width: "30%" }}>Rate</th><th>Severity</th><th>Root cause</th><th>Checked by</th><th>Examples</th></tr></thead>
            <tbody>{r.taxonomy.map((t) => (
              <tr key={t.id}>
                <td><b className="small">{t.name}</b><div className="mut xs">{t.desc}</div></td>
                <td><div style={{ position: "relative", height: 14, background: "#F0EEE7", borderRadius: 2 }} role="img" aria-label={`${pc(t.rate, 1)} plus or minus ${pc(t.ci, 1)}`}>
                  <div style={{ width: `${(t.rate / maxRate) * 100}%`, height: "100%", background: t.severity === "blocking" ? "var(--bad)" : "var(--acc)", borderRadius: 2 }} />
                  <div style={{ position: "absolute", top: 6, height: 2, background: "var(--ink)", left: `${(Math.max(0, t.rate - t.ci) / maxRate) * 100}%`, width: `${((Math.min(t.rate + t.ci, maxRate) - Math.max(0, t.rate - t.ci)) / maxRate) * 100}%` }} />
                </div><span className="mono xs">{pc(t.rate, 1)} ± {pc(t.ci, 1)} · {t.count}</span></td>
                <td><span className={`chip ${t.severity === "blocking" ? "bad" : t.severity === "high" ? "warn" : ""}`}>{t.severity}</span></td>
                <td className="small">{t.owner}</td><td className="small">{t.check}</td>
                <td className="xs">{t.examples.map((e) => <Link key={e.id} href={`/cases/${id}/s/5?trace=${e.id}`} style={{ marginRight: 6 }}>#{e.n}</Link>)}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>

        <div className="grid g2">
          <section className="panel col g8" style={{ padding: 18 }}>
            <h4>Labels vs answer key</h4>
            <p className="small">Agreement <b>{pc(r.ls.agreement)}</b> · recall on failures <b>{pc(r.ls.recall)}</b> · failure type right <b>{pc(r.ls.typeAccuracy)}</b></p>
          </section>
          <section className="panel col g8" style={{ padding: 18 }}>
            <h4>LLM judge</h4>
            {r.judge ? <p className="small">Agreement with you <b>{pc(r.judge.agreement)}</b> (κ {r.judge.kappa.toFixed(2)}) · recall on real failures <b>{pc(r.judge.recallGold)}</b> · precision <b>{pc(r.judge.precisionGold)}</b></p> : <p className="mut small">Submit Station 6 to calibrate a judge.</p>}
          </section>
          <section className="panel col g8" style={{ padding: 18 }}>
            <h4>Fixes</h4>
            {r.fixes ? <><p className="small">{r.chosenFixes.join(" · ")}</p><p className="small">Failure rate <b>{pc(r.fixes.before, 1)} → {pc(r.fixes.after, 1)}</b>, latency +{r.fixes.latency} ms, cost +${r.fixes.cost.toFixed(2)}/1k.</p>{(r.fixes.regressions ?? []).map((g: any) => <p key={g.fix} className="small" style={{ color: "var(--bad)" }}>Regression: {g.note}</p>)}</> : <p className="mut small">Submit Station 8.</p>}
          </section>
          <section className="panel col g8" style={{ padding: 18 }}>
            <h4>Gates and human review</h4>
            {Object.keys(r.gates).length ? (
              <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>
                {pack.s9.metrics.map((m) => <li key={m.id}>{m.name}: alert above <b>{r.gates[m.id]}{m.unit === "%" ? "%" : m.unit === "ms" ? " ms" : " $"}</b></li>)}
                {pack.s9.hitl.filter((h) => r.hitl[h.id]).map((h) => <li key={h.id}>Human gate: {h.name}</li>)}
              </ul>
            ) : <p className="mut small">Submit Station 9.</p>}
          </section>
        </div>

        <section className="col g8">
          <h4>Station scores</h4>
          <div className="row wrap" style={{ gap: 6 }}>{STATIONS.map((s) => { const sc = r.scores[s.n]; return <span key={s.n} className={`chip ${sc == null ? "" : sc >= 0.8 ? "good" : sc >= 0.55 ? "warn" : "bad"}`}>{s.n}. {s.short} {sc == null ? "—" : `${Math.round(sc * 100)}%`}</span>; })}</div>
        </section>
        <footer className="mut xs" style={{ borderTop: "1px solid var(--line-2)", paddingTop: 12 }}>Data: {pack.dataSource?.name} ({pack.dataSource?.license}). Inputs are real records; the prototype's outputs are recorded/simulated with failures planted at known rates. Generated by Evals Lab.</footer>
      </article>
      <RateCase caseId={id} initial={{ rating: rating?.rating ?? null, confidence: rating?.confidence ?? null }} />
    </AppShell>
  );
}
