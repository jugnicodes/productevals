import "server-only";
import { one } from "./db";
import { getProgress } from "./progress";

export interface CertCheck { ok: boolean; items: { label: string; done: boolean; detail: string }[] }

/** Certificate rule: Pro, three cases finished end to end, and a capstone prototype passed by a mentor. */
export async function certificateCheck(userId: string, plan: string): Promise<CertCheck> {
  const p = await getProgress(userId);
  const cap = await one<{ n: number; pending: number }>(
    `select count(*) filter (where capstone_status='passed')::int n, count(*) filter (where capstone_status in ('submitted','pending','in_review'))::int pending from prototypes where user_id=$1`,
    [userId],
  );
  const items = [
    { label: "Pro plan", done: plan === "pro", detail: plan === "pro" ? "Active" : "The certificate and final assessment are part of Pro" },
    { label: "Finish three cases end to end", done: p.casesDone >= 3, detail: `${p.casesDone} of 3 finished (Station 10 submitted)` },
    { label: "Capstone passes mentor review", done: (cap?.n ?? 0) > 0, detail: (cap?.n ?? 0) > 0 ? "Passed" : (cap?.pending ?? 0) > 0 ? "Mentor review pending" : "Submit one prototype and its eval report from Build Studio" },
  ];
  return { ok: items.every((i) => i.done), items };
}
