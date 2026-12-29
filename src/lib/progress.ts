import "server-only";
import { q } from "./db";
import { CATALOG, STATIONS, SKILLS } from "@/content/catalog";

/**
 * Learner progress, computed only from evidence (submitted station results), never from page views.
 * Owned by the case-lab work stream; other areas read it through these functions.
 */

export interface CaseProgress {
  id: string;
  title: string;
  submitted: number[];            // station numbers submitted
  scores: Record<number, number>; // station → 0..1
  labeled: number;                // traces labeled in the queue
  done: boolean;                  // station 10 submitted
  lastStation: number;
  updatedAt: string | null;
}
export interface Badge { id: string; name: string; desc: string; earned: boolean; at?: string }
export interface Progress {
  cases: CaseProgress[];
  skills: { id: number; name: string; pct: number; level: "Not started" | "Novice" | "Practitioner" | "Proficient" | "Expert"; evidence: number }[];
  badges: Badge[];
  stationsSubmitted: number;
  casesDone: number;
}

const LEVELS = ["Not started", "Novice", "Practitioner", "Proficient", "Expert"] as const;

export async function getProgress(userId: string): Promise<Progress> {
  const rows = await q<{ case_id: string; station: number; status: string; result: any; updated_at: string; submitted_at: string | null }>(
    `select case_id, station, status, result, updated_at, submitted_at from station_work where user_id=$1`,
    [userId],
  );
  const labels = await q<{ case_id: string; n: number }>(`select case_id, count(*)::int n from labels where user_id=$1 and verdict is not null group by case_id`, [userId]);
  const cases: CaseProgress[] = CATALOG.map((c) => {
    const mine = rows.filter((r) => r.case_id === c.id);
    const sub = mine.filter((r) => r.status === "submitted");
    const scores: Record<number, number> = {};
    for (const r of sub) scores[r.station] = Number(r.result?.score ?? 0);
    const last = mine.sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at))[0];
    return {
      id: c.id,
      title: c.title,
      submitted: sub.map((r) => r.station).sort((a, b) => a - b),
      scores,
      labeled: labels.find((l) => l.case_id === c.id)?.n ?? 0,
      done: sub.some((r) => r.station === 10),
      lastStation: last?.station ?? 0,
      updatedAt: last?.updated_at ? new Date(last.updated_at).toISOString() : null,
    };
  });

  const skills = SKILLS.map((s) => {
    const ev: number[] = [];
    for (const c of cases) for (const st of s.stations) if (c.scores[st] !== undefined) ev.push(c.scores[st]);
    // mastery: average of best evidence, discounted until there are 3+ pieces of evidence
    const avg = ev.length ? ev.reduce((a, b) => a + b, 0) / ev.length : 0;
    const conf = Math.min(1, ev.length / 3);
    const pct = Math.round(avg * conf * 100);
    const level = LEVELS[ev.length === 0 ? 0 : pct < 35 ? 1 : pct < 60 ? 2 : pct < 85 ? 3 : 4];
    return { id: s.id, name: s.name, pct, level, evidence: ev.length };
  });

  const stationsSubmitted = rows.filter((r) => r.status === "submitted").length;
  const casesDone = cases.filter((c) => c.done).length;
  const anyScore = (st: number, min: number) => cases.some((c) => (c.scores[st] ?? -1) >= min);
  const badges: Badge[] = [
    { id: "first-label", name: "First trace", desc: "Labeled your first trace", earned: cases.some((c) => c.labeled > 0) },
    { id: "queue", name: "Queue cleared", desc: "Labeled a full 60-trace queue", earned: cases.some((c) => c.labeled >= 60) },
    { id: "skeptic", name: "Skeptic", desc: "Saw through a misleading dashboard (Station 4 ≥ 80%)", earned: anyScore(4, 0.8) },
    { id: "calibrated", name: "Calibrated", desc: "Built a judge with ≥ 80% recall on real failures", earned: anyScore(6, 0.8) },
    { id: "regression", name: "Regression hunter", desc: "Caught the regression a fix introduced", earned: anyScore(8, 0.75) },
    { id: "gatekeeper", name: "Gatekeeper", desc: "Set gates and human review that block every high-stakes miss", earned: anyScore(9, 0.8) },
    { id: "shipper", name: "Ship call", desc: "Finished a case with a defensible ship call", earned: casesDone > 0 },
    { id: "trilogy", name: "Three cases", desc: "Finished three cases end to end", earned: casesDone >= 3 },
  ];
  return { cases, skills, badges, stationsSubmitted, casesDone };
}

export const stationTitle = (n: number) => STATIONS.find((s) => s.n === n)?.title ?? `Station ${n}`;
