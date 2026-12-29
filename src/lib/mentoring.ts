import "server-only";
import { q, one } from "./db";
import type { User } from "./auth";
import { entitlements } from "./plans";
import { CATALOG, STATIONS } from "@/content/catalog";

export const isStaff = (u: User | null | undefined) => !!u && !u.is_guest && (u.role === "mentor" || u.role === "admin");

export async function doubtsThisMonth(userId: string) {
  const r = await one<{ n: number }>(
    `select count(*)::int n from doubts where user_id=$1 and created_at >= date_trunc('month', now()) and coalesce(context->>'source','') <> 'assignment'`,
    [userId],
  );
  return r?.n ?? 0;
}

export async function doubtQuota(u: User) {
  const limit = entitlements(u.plan).doubtsPerMonth;
  const used = await doubtsThisMonth(u.id);
  return { used, limit: Number.isFinite(limit) ? limit : null, left: Number.isFinite(limit) ? Math.max(0, (limit as number) - used) : null };
}

const STOP = new Set("a an the is are was were be to of in on for and or but with my i it this that do does how what why which can should when where as at by from me we you your our its not no if than then so into about there their".split(" "));
export function tokens(s: string): string[] {
  return (s.toLowerCase().match(/[a-z0-9$%]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w));
}
function trigrams(s: string) {
  const t = ` ${s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ")} `;
  const set = new Set<string>();
  for (let i = 0; i < t.length - 2; i++) set.add(t.slice(i, i + 3));
  return set;
}

export interface Similar { id: string; title: string; answer: string; caseId: string | null; station: number | null; score: number }

/** Public, answered doubts ranked by keyword overlap + trigram similarity (+ boost for same case/station). */
export async function similarDoubts(text: string, caseId?: string | null, station?: number | null, limit = 5, excludeId?: string): Promise<Similar[]> {
  if (!text.trim() && !caseId) return [];
  const rows = await q<{ id: string; title: string; case_id: string | null; station: number | null; body: string; answer: string | null }>(
    `select d.id, d.title, d.case_id, d.station,
       (select string_agg(m.body, ' ') from doubt_messages m where m.doubt_id=d.id) body,
       (select m.body from doubt_messages m join users u on u.id=m.author_id where m.doubt_id=d.id and u.role in ('mentor','admin') order by m.created_at desc limit 1) answer
     from doubts d where d.is_public and d.status in ('answered','resolved') order by d.updated_at desc limit 300`,
  );
  const qt = new Set(tokens(text));
  const qg = trigrams(text);
  const out: Similar[] = [];
  for (const r of rows) {
    if (!r.answer || r.id === excludeId) continue;
    const dt = tokens(r.title + " " + r.body);
    let kw = 0;
    for (const w of new Set(dt)) if (qt.has(w)) kw++;
    const dg = trigrams(r.title);
    let inter = 0;
    for (const g of qg) if (dg.has(g)) inter++;
    const jac = qg.size && dg.size ? inter / (qg.size + dg.size - inter) : 0;
    let score = kw * 1.0 + jac * 6;
    if (caseId && r.case_id === caseId) score += 1;
    if (station && r.station === station) score += 1.5;
    if (score >= 2) out.push({ id: r.id, title: r.title, answer: r.answer, caseId: r.case_id, station: r.station, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

export const caseTitle = (id?: string | null) => (id ? CATALOG.find((c) => c.id === id)?.title ?? id : "General");
export const stationName = (n?: number | null) => (n ? `Station ${n} · ${STATIONS.find((s) => s.n === n)?.short ?? ""}` : "");

export function hoursSince(iso: string | Date) {
  return Math.max(0, (Date.now() - new Date(iso).getTime()) / 3600000);
}
export function fmtAge(h: number) {
  return h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} d`;
}
export const usd = (n: number, d = 2) => `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
