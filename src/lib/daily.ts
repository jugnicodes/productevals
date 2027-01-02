import "server-only";
import { availableCases, loadCase, type Trace } from "./cases";
import { hash01 } from "./grading";

/** Today's trace for a learner: deterministic per user and day, drawn from outside the labeling queues. */
export function dailyTrace(userId: string, day: string): { caseId: string; trace: Trace } | null {
  const ids = availableCases().sort();
  if (!ids.length) return null;
  const caseId = ids[Math.floor(hash01(userId + day + "case") * ids.length)];
  const pack = loadCase(caseId)!;
  const pool = pack.traces.filter((t) => !pack.queue.includes(t.id));
  // bias toward failures (60%) so the daily habit trains detection
  const wantFail = hash01(userId + day + "f") < 0.6;
  const sub = pool.filter((t) => (t.gold.verdict === "fail") === wantFail);
  const list = sub.length ? sub : pool;
  return { caseId, trace: list[Math.floor(hash01(userId + day) * list.length)] };
}
