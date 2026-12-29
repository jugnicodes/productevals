import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AppShell from "@/components/AppShell";
import Icon from "@/components/Icon";
import { getUser } from "@/lib/auth";
import { loadCase, metaOf, publicTrace, publicFailureTypes, stripOptions, queueTraces } from "@/lib/cases";
import { caseAccess, getWork, getLabels, latestJudgeRun, setPosition } from "@/lib/lab";
import { judgeStats, hash01, applyFixes } from "@/lib/grading";
import { getMeter, estimateCredits, LIVE } from "@/lib/gateway";
import { STATIONS } from "@/content/catalog";
import { q } from "@/lib/db";
import { S1, S2, S3, S4 } from "@/components/lab/Stations1to4";
import S5Label from "@/components/lab/S5Label";
import S6Judge from "@/components/lab/S6Judge";
import { S7, S8, S9, S10 } from "@/components/lab/Stations7to10";
import PublicFaq from "@/components/PublicFaq";
import "@/components/lab/lab.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string; n: string }> }): Promise<Metadata> {
  const { id, n } = await params;
  return { title: `Station ${n} · ${metaOf(id)?.title ?? "Case"}` };
}

export default async function StationPage({ params, searchParams }: { params: Promise<{ id: string; n: string }>; searchParams: Promise<{ trace?: string }> }) {
  const { id, n: nStr } = await params;
  const sp = await searchParams;
  const n = Number(nStr);
  const pack = loadCase(id);
  const meta = metaOf(id);
  if (!pack || !meta || !(n >= 1 && n <= 10)) notFound();
  const user = await getUser();
  const S = STATIONS[n - 1];
  const crumbs = [{ label: "Case labs", href: "/cases" }, { label: meta.title, href: `/cases/${id}` }, { label: `Station ${n}` }];
  const acc = await caseAccess(user, id, n);

  if (!acc.ok) {
    return (
      <AppShell crumbs={crumbs} user={user}>
        <div className="empty col g12" style={{ alignItems: "center", padding: 60 }}>
          <Icon name="lock" size={30} />
          <h2>{acc.reason === "signup" ? "Keep going with a free account" : acc.reason === "pro" ? "This is a Pro case" : "Not available"}</h2>
          <p style={{ maxWidth: 520 }}>{acc.message}</p>
          <div className="row">
            {acc.reason === "signup" && <Link className="btn acc" href={`/signup?next=/cases/${id}/s/${n}`}>Sign up free</Link>}
            {acc.reason === "pro" && <Link className="btn acc" href="/pricing">See Pro</Link>}
            <Link className="btn alt" href={`/cases/${id}`}>Back to the brief</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const uid = user?.id ?? "";
  const work = uid ? await getWork(uid, id) : {};
  const w = work[n];
  const draft = w?.draft ?? {};
  const result = w?.status === "submitted" ? w.result : null;
  const common = { caseId: id, station: n, title: S.title, verb: S.verb, draft, result };
  if (uid) await setPosition(uid, `/cases/${id}/s/${n}`, `${meta.title} · Station ${n}: ${S.title}`);

  let body: React.ReactNode = null;
  switch (n) {
    case 1:
      body = <S1 {...common} prompt={pack.s1.prompt} pick={pack.s1.pick} options={stripOptions(pack.s1.options)} />;
      break;
    case 2: {
      const names = [...pack.s2.criteria.map((c) => c.name), ...pack.s2.distractors.map((d) => d.name)].sort((a, b) => hash01(a + id) - hash01(b + id));
      body = <S2 {...common} candidates={names} />;
      break;
    }
    case 3:
      body = <S3 {...common} dimensions={pack.s3.dimensions} budget={pack.s3.budget} />;
      break;
    case 4: {
      const sample = pack.traces.filter((t) => !pack.queue.includes(t.id)).sort((a, b) => hash01(a.id + "s4") - hash01(b.id + "s4")).slice(0, 12).map(publicTrace);
      body = <S4 {...common} claim={pack.s4.claim} pick={pack.s4.pick} options={stripOptions(pack.s4.options)} dashboard={pack.brief.dashboard} sample={sample} />;
      break;
    }
    case 5: {
      const labels = uid ? await getLabels(uid, id) : [];
      const bm = uid ? await q<{ ref: string }>(`select ref from bookmarks where user_id=$1 and kind='trace' and ref like $2`, [uid, `${id}/%`]) : [];
      const golds = result ? Object.fromEntries(queueTraces(pack).map((t) => [t.id, { verdict: t.gold.verdict, failure: t.gold.failure, severity: t.gold.severity, step: t.gold.step, which: t.gold.which, impact: t.gold.impact, next: t.gold.next }])) : null;
      body = (
        <S5Label caseId={id} title={S.title} verb={S.verb} result={result}
          traces={queueTraces(pack).map(publicTrace)} failureTypes={publicFailureTypes(pack)}
          labels={Object.fromEntries(labels.map((l) => [l.trace_id, { verdict: l.verdict as any, failure_type: l.failure_type, severity: l.severity, note: l.note ?? "" }]))}
          startAt={sp.trace} golds={golds} bookmarks={bm.map((b) => b.ref.split("/")[1])} notes={{}} />
      );
      break;
    }
    case 6: {
      const labels = uid ? await getLabels(uid, id) : [];
      const run = uid ? await latestJudgeRun(uid, id) : null;
      let initialStats = null;
      if (run) { const { gold: _g, recallGold: _r, precisionGold: _p, ...open } = judgeStats(pack, run, labels); initialStats = open; }
      const meter = uid ? await getMeter(uid) : { left: 0, limit: 0 };
      const sample = queueTraces(pack)[0];
      const per = estimateCredits("claude-haiku-5-5", draft.prompt ?? pack.s6.expertPrompt, sample.steps.map((s) => s.out).join("\n") + sample.input.text, 60);
      const nRun = user?.plan === "pro" ? pack.queue.length : 20;
      body = (
        <S6Judge caseId={id} title={S.title} verb={S.verb} draft={draft} result={result} plan={user?.plan ?? "free"}
          labelsDone={labels.filter((l) => l.verdict && pack.queue.includes(l.trace_id)).length} total={pack.queue.length}
          traces={queueTraces(pack).map(publicTrace)} initialStats={initialStats} failureTypes={publicFailureTypes(pack)}
          estCredits={per * nRun} metered={{ left: meter.left, limit: meter.limit }} live={LIVE} />
      );
      break;
    }
    case 7: {
      const labels = uid ? await getLabels(uid, id) : [];
      const labeled = labels.filter((l) => l.verdict && pack.queue.includes(l.trace_id));
      const items = pack.failureTypes.map((f) => ({
        id: f.id, name: f.name, desc: f.desc,
        myRate: labeled.length ? labeled.filter((l) => l.verdict === "fail" && l.failure_type === f.id).length / labeled.length : 0,
        cost: f.cost,
        costWhy: `${f.severity} severity · owner: ${f.owner}`,
      }));
      if (!labeled.length) items.forEach((it) => (it.myRate = 0));
      body = <S7 {...common} items={items.sort((a, b) => hash01(a.id) - hash01(b.id))} />;
      break;
    }
    case 8:
      body = <S8 {...common} budget={pack.s8.budget} slices={pack.slices.map(({ id, name }) => ({ id, name }))}
        fixes={pack.s8.fixes.map(({ id, name, desc, latencyMs, costDelta }) => ({ id, name, desc, latencyMs, costDelta }))} />;
      break;
    case 9: {
      // "current" values reflect the learner's own chosen fixes from Station 8, when present.
      const fixes: string[] = work[8]?.submission?.fixes ?? work[8]?.draft?.fixes ?? [];
      const after = applyFixes(pack, fixes);
      const metrics = pack.s9.metrics.map(({ id: mid, name, unit, direction, current }) => ({ id: mid, name, unit, direction, current: mid === "m_fail" ? Math.round(after.after * 1000) / 10 : current }));
      body = <S9 {...common} metrics={metrics} weeks={pack.s9.weeks} hitl={pack.s9.hitl.map(({ id: hid, name, risk }) => ({ id: hid, name, risk }))} />;
      break;
    }
    case 10: {
      const ev: { label: string; value: string; tone?: string }[] = [
        { label: "Team dashboard", value: `${Math.round(pack.brief.dashboard.passRate * 100)}% pass (format only)` },
      ];
      const r4 = work[4]?.result?.reveal?.trueRate;
      if (r4) ev.push({ label: "True failure rate (60-trace sample)", value: `${Math.round(r4.rate * 100)}% ± ${Math.round(r4.ci * 100)}`, tone: "bad" });
      const r6 = work[6]?.result?.reveal?.stats;
      if (r6) ev.push({ label: "Your judge's recall on real failures", value: `${Math.round(r6.recallGold * 100)}%`, tone: r6.recallGold >= 0.8 ? "good" : "bad" });
      const r8 = work[8]?.result?.reveal?.result;
      if (r8) ev.push({ label: "Failure rate after your fixes", value: `${(r8.before * 100).toFixed(1)}% → ${(r8.after * 100).toFixed(1)}%`, tone: "good" });
      if (work[8]?.result?.reveal?.result?.regressions?.length) ev.push({ label: "Regression introduced", value: work[8].result.reveal.result.regressions.map((x: any) => x.slice.replace("cat:", "")).join(", "), tone: "bad" });
      const r9 = work[9]?.result;
      if (r9) ev.push({ label: "Gates & human review", value: r9.blocking ? "blocking miss" : `${Math.round(r9.score * 100)}%`, tone: r9.blocking ? "bad" : "good" });
      const missing = [4, 6, 8, 9].filter((k) => work[k]?.status !== "submitted");
      if (missing.length) ev.push({ label: "Stations not yet submitted", value: missing.join(", ") });
      body = <S10 {...common} evidence={ev} stakeholder={pack.brief.stakeholder} />;
      break;
    }
  }

  return (
    <AppShell crumbs={crumbs} user={user} wide>
      <nav className="stepper lab-stepper-fx" aria-label="Stations">
        {STATIONS.map((s) => (
          <Link key={s.n} href={`/cases/${id}/s/${s.n}`} className={`${s.n === n ? "on" : ""} ${work[s.n]?.status === "submitted" ? "done" : ""} ${(!user || user.is_guest) && s.n > 1 ? "locked" : ""}`} aria-current={s.n === n ? "step" : undefined}>
            <span className="n">{String(s.n).padStart(2, "0")}</span><span className="t">{s.short}</span>
          </Link>
        ))}
      </nav>
      <div className="lab-fx">{body}</div>
      <PublicFaq caseId={id} station={n} />
    </AppShell>
  );
}
