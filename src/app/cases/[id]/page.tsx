import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import TraceView from "@/components/lab/TraceView";
import { getUser } from "@/lib/auth";
import { loadCase, metaOf, publicTrace, queueTraces } from "@/lib/cases";
import { caseAccess, getWork } from "@/lib/lab";
import { STATIONS, SKILLS, caseMeta } from "@/content/catalog";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const m = caseMeta(id);
  return { title: m ? `${m.title} — case brief` : "Case" };
}

export default async function CaseBrief({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const meta = metaOf(id);
  if (!meta) notFound();
  const pack = loadCase(id);
  const user = await getUser();
  const crumbs = [{ label: "Case labs", href: "/cases" }, { label: meta.title }];

  if (!pack) {
    return (
      <AppShell crumbs={crumbs} user={user}>
        <div className="col g8"><span className="lbl">Case {String(meta.num).padStart(2, "0")} · {meta.level}</span><h1>{meta.title}</h1><p className="mut">{meta.tagline}</p></div>
        <div className="empty">This case is in production: data is collected ({meta.data.name}, {meta.data.license}) and the planted failures are being reviewed by two humans before release.</div>
      </AppShell>
    );
  }
  const acc = await caseAccess(user, id, 1);
  const proLocked = !acc.ok && acc.reason === "pro";
  const work = user ? await getWork(user.id, id) : {};
  const done = STATIONS.filter((s) => work[s.n]?.status === "submitted").length;
  const nextSt = STATIONS.find((s) => work[s.n]?.status !== "submitted")?.n ?? 10;
  const b = pack.brief;
  const first = publicTrace(queueTraces(pack)[0]);

  return (
    <AppShell crumbs={crumbs} user={user}>
      <section className="card ink" style={{ padding: 28, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28, animation: "none" }}>
        <div className="col g12">
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="mono xs mut">CASE {String(meta.num).padStart(2, "0")}</span>
            {meta.hero && <span className="chip ink">Flagship</span>}
            <span className={`chip ${meta.plan === "free" ? "free" : "pro"}`}>{meta.plan === "free" ? "Free" : "Pro"}</span>
            <span className="chip">{meta.level}</span><span className="chip">{meta.minutes[0]}–{meta.minutes[1]} hours</span>
          </div>
          <h1 style={{ fontSize: 38 }}>{meta.title}</h1>
          <p style={{ fontSize: 17 }}>{b.oneLiner}</p>
          <p className="mut small">Skills: {meta.skills.join(" · ")} · Data: <a href={meta.data.url || undefined} target="_blank" rel="noreferrer noopener">{pack.dataSource?.name ?? meta.data.name}</a> ({pack.dataSource?.license ?? meta.data.license})</p>
          <div className="row wrap" style={{ gap: 10, marginTop: 6 }}>
            {proLocked ? (
              <Link className="btn acc cb" href="/pricing">Unlock with Pro</Link>
            ) : (
              <Link className="btn acc cb" href={`/cases/${id}/s/${nextSt}`}>{done ? `Resume at Station ${nextSt}` : "Start Station 1"} <Icon name="arrow" size={16} /></Link>
            )}
            {meta.solved && <Link className="btn alt" href={`/solved/${id}`}><Icon name="play" size={14} />Watch the expert solve it</Link>}
            {done >= 4 && <Link className="btn alt" href={`/cases/${id}/report`}><Icon name="file" size={14} />{done === 10 ? "Eval report" : "Eval report (draft)"}</Link>}
          </div>
        </div>
        <div className="code" style={{ alignSelf: "stretch", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6, fontSize: 14 }} aria-label="Model eval versus product eval">
          <span style={{ color: "#8A8F99" }}>/* {meta.product} · {pack.traces.length} real traces */</span>
          <span>$ evals run --gate dashboard</span>
          <span style={{ color: "#8FE3CF" }}>→ {b.naive.result}  <span style={{ color: "#8A8F99" }}>({b.naive.label})</span></span>
          <span style={{ marginTop: 10 }}>$ evals run --gate product</span>
          <span style={{ color: "#FF9C80", fontWeight: 700 }}>→ {done >= 4 || proLocked ? b.product.result : "BLOCK LAUNCH · ??% of outputs fail"}</span>
          <span style={{ color: "#8A8F99", marginTop: 10 }}>{done >= 4 ? "" : "// you'll find the real number in Station 4"}</span>
        </div>
      </section>

      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", alignItems: "start" }}>
        <div className="card pad col g16" style={{ animation: "none" }}>
          <span className="lbl">One-page PRD</span>
          {b.prd.map((s) => <div key={s.title} className="col g4"><h4>{s.title}</h4><p className="small" style={{ color: "var(--ink-3)" }}>{s.body}</p></div>)}
        </div>
        <div className="col g16">
          <div className="card pad col g12" style={{ animation: "none" }}>
            <span className="lbl">The team's dashboard</span>
            <div className="row between"><h3>{b.dashboard.title}</h3></div>
            <div className="row" style={{ alignItems: "baseline", gap: 10 }}><span className="num-xl" style={{ color: "var(--ok)" }}>{Math.round(b.dashboard.passRate * 100)}%</span><span className="mut">pass</span></div>
            {b.dashboard.checks.map((c) => <div key={c.name} className="row between small"><span>{c.name}</span><span className="mono">{(c.rate * 100).toFixed(1)}%</span></div>)}
          </div>
          <div className="card pad col g8" style={{ animation: "none", borderLeftWidth: 1 }}>
            <span className="lbl">Message from {b.stakeholder.role}</span>
            <div className="row top" style={{ gap: 12 }}>
              <span className="avatar s" style={{ background: "#B4235A" }} aria-hidden>{b.stakeholder.from[0]}</span>
              <div className="bubble" style={{ flex: 1 }}><b>{b.stakeholder.from}</b><br />{b.stakeholder.message}</div>
            </div>
          </div>
          <div className="card pad col g8" style={{ animation: "none" }}>
            <span className="lbl">Product screenshot</span>
            <div className="panel" style={{ padding: 14, display: "grid", gridTemplateColumns: first.input.img ? "110px 1fr" : "1fr", gap: 14 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {first.input.img && <img src={first.input.img} alt="" style={{ width: 110, height: 110, objectFit: "contain", background: "#fff", borderRadius: 6, border: "1px solid var(--line-2)" }} />}
              <div className="col g4">
                <b className="small">{b.screenshot.title}</b>
                <span className="small" style={{ fontWeight: 600 }}>{first.output}</span>
                {b.screenshot.fields.map((f) => <span key={f.label} className="xs mut">{f.label}: {f.value}</span>)}
                <span className="btn sm" style={{ alignSelf: "flex-start", pointerEvents: "none", marginTop: 4 }}>{b.screenshot.cta}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {proLocked && (
        <div className="col g12">
          <div className="row between wrap"><h2>A first look: one real trace</h2><Link className="btn acc" href="/pricing">See Pro</Link></div>
          <TraceView t={first} label="Trace #1" />
        </div>
      )}

      <div className="col g12">
        <div className="row between wrap"><h2>Ten stations</h2><span className="mut small">{done}/10 submitted · levels come only from submitted evidence</span></div>
        <div className="grid g4c">
          {STATIONS.map((s) => {
            const r = work[s.n];
            const sc = r?.status === "submitted" ? Math.round((r.result?.score ?? 0) * 100) : null;
            return (
              <Link key={s.n} href={proLocked ? "/pricing" : `/cases/${id}/s/${s.n}`} className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 6, borderColor: s.n === nextSt && !proLocked ? "var(--ink)" : undefined }}>
                <div className="row between"><span className="mono xs mut">{String(s.n).padStart(2, "0")} · {SKILLS[s.skill].name.split(" ").slice(0, 3).join(" ")}</span>{sc !== null ? <span className={`chip ${sc >= 80 ? "good" : sc >= 55 ? "warn" : "bad"}`}>{sc}%</span> : proLocked ? <Icon name="lock" size={14} /> : null}</div>
                <b>{s.title}</b>
                <span className="mut xs">{s.verb}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="card pad col g8" style={{ animation: "none" }}>
        <span className="lbl">Data card</span>
        <p className="small"><b>{pack.dataSource?.name}</b> · {pack.dataSource?.license} {pack.dataSource?.licenseUrl && <a href={pack.dataSource.licenseUrl} target="_blank" rel="noreferrer noopener">license</a>}</p>
        {pack.dataSource?.citation && <p className="mut xs">{pack.dataSource.citation}</p>}
        <p className="mut xs">{pack.traces.length} traces · {pack.failureTypes.length} planted failure types · a 60-trace labeling queue. Inputs (photos, catalog facts) are real records; the prototype's outputs are recorded/simulated, with failures planted at known rates so every answer is gradeable. {pack.dataSource?.notes ? "" : ""}</p>
      </div>
    </AppShell>
  );
}
