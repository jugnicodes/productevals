import "server-only";
import { q, one } from "./db";

/** Admin can hide a case or solved case from learners (content_state). */
export async function isHidden(kind: "case" | "solved" | string, ref: string): Promise<boolean> {
  const r = await one<{ hidden: boolean }>(`select hidden from content_state where kind=$1 and ref=$2`, [kind, ref]);
  return !!r?.hidden;
}
export async function hiddenSet(kind: string): Promise<Set<string>> {
  const rows = await q<{ ref: string }>(`select ref from content_state where kind=$1 and hidden`, [kind]);
  return new Set(rows.map((r) => r.ref));
}
