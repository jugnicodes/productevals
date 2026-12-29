import "server-only";
import { q, one } from "./db";
import type { User } from "./auth";
import { loadCase, metaOf, type CasePack } from "./cases";
import type { Label, JudgeRun } from "./grading";

export type Access = { ok: true } | { ok: false; reason: "signup" | "pro" | "hidden" | "missing"; message: string };

/** Who may open which station. Guests: brief + Station 1 of free cases. Free: 4 free cases. Pro: everything. */
export async function caseAccess(user: User | null, caseId: string, station = 0): Promise<Access> {
  const meta = metaOf(caseId);
  if (!meta || !loadCase(caseId)) return { ok: false, reason: "missing", message: "This case isn't available yet." };
  const hidden = await one<{ hidden: boolean }>(`select hidden from content_state where kind='case' and ref=$1`, [caseId]);
  if (hidden?.hidden && user?.role !== "admin" && user?.role !== "mentor") return { ok: false, reason: "hidden", message: "This case is being updated. Check back soon." };
  if (user?.role === "admin" || user?.role === "mentor") return { ok: true };
  if (meta.plan === "pro" && user?.plan !== "pro") return { ok: false, reason: "pro", message: `${meta.title} is a Pro case. You can read the brief and the first trace.` };
  if ((!user || user.is_guest) && station > 1) return { ok: false, reason: "signup", message: "Create a free account to keep going. Everything you've done so far comes with you." };
  return { ok: true };
}

export interface StationRow { station: number; draft: any; submission: any; result: any; status: string; attempts: number; updated_at: string }

export async function getWork(userId: string, caseId: string): Promise<Record<number, StationRow>> {
  const rows = await q<StationRow>(`select station, draft, submission, result, status, attempts, updated_at from station_work where user_id=$1 and case_id=$2`, [userId, caseId]);
  return Object.fromEntries(rows.map((r) => [r.station, r]));
}

export async function getLabels(userId: string, caseId: string): Promise<Label[]> {
  return q<Label>(`select trace_id, verdict, failure_type, severity, note from labels where user_id=$1 and case_id=$2`, [userId, caseId]);
}

export async function saveDraft(userId: string, caseId: string, station: number, draft: unknown) {
  await q(
    `insert into station_work (user_id, case_id, station, draft, updated_at) values ($1,$2,$3,$4, now())
     on conflict (user_id, case_id, station) do update set draft = excluded.draft, updated_at = now()`,
    [userId, caseId, station, JSON.stringify(draft ?? {})],
  );
}

export async function mergeDraft(userId: string, caseId: string, station: number, patch: Record<string, unknown>) {
  const cur = await one<{ draft: any }>(`select draft from station_work where user_id=$1 and case_id=$2 and station=$3`, [userId, caseId, station]);
  await saveDraft(userId, caseId, station, { ...(cur?.draft ?? {}), ...patch });
}

export async function setPosition(userId: string, href: string, label: string) {
  await q(
    `insert into positions (user_id, href, label, updated_at) values ($1,$2,$3, now())
     on conflict (user_id) do update set href=excluded.href, label=excluded.label, updated_at=now()`,
    [userId, href, label],
  );
}

export async function latestJudgeRun(userId: string, caseId: string): Promise<JudgeRun | null> {
  const r = await one<{ draft: any }>(`select draft from station_work where user_id=$1 and case_id=$2 and station=6`, [userId, caseId]);
  return (r?.draft?.run as JudgeRun) ?? null;
}

/** What the station page may show before submission vs after (sealed answers). */
export function isSubmitted(work: Record<number, StationRow>, n: number) {
  return work[n]?.status === "submitted";
}

export function packOrThrow(id: string): CasePack {
  const p = loadCase(id);
  if (!p) throw new Error("case not found");
  return p;
}
