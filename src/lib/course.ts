import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { CourseExtra, TutorQ } from "@/content/course/types";
import { q, one } from "./db";

// The 13-module course. modules.md is the single source of prose; each module's
// interactive parts (quiz, tutor bank, diagram) live in src/content/course/m{n}.ts.

export interface CourseSection { num: string; title: string; md: string }
export interface CourseDoc {
  n: number;
  title: string;
  lead: string;
  figure: { kind: string; title: string; caption: string } | null;
  sections: CourseSection[];
  takeaways: string[];
  principle: string;
  inLab: string;
}

export const COURSE_META: { n: number; short: string; stage: string; skill: string; lab: string }[] = [
  { n: 1, short: "Foundations", stage: "understand", skill: "Frame quality", lab: "Mission 1, Set the bar" },
  { n: 2, short: "LLM fundamentals", stage: "understand", skill: "Frame quality", lab: "The parts map; comparisons in Mission 5" },
  { n: 3, short: "Error analysis", stage: "diagnose", skill: "Find failures", lab: "Mission 2, Stress test; Mission 3, Read the traces" },
  { n: 4, short: "Collaborative evaluation", stage: "collaborate", skill: "Build checks you can trust", lab: "Calibration at the start of Mission 4" },
  { n: 5, short: "Automated evaluators", stage: "automate", skill: "Build checks you can trust", lab: "Mission 4, Build the checks" },
  { n: 6, short: "Multi-turn conversations", stage: "specialize", skill: "Evaluate by system type", lab: "Travel, shopping and wellness cases" },
  { n: 7, short: "RAG", stage: "specialize", skill: "Evaluate by system type", lab: "The comps lookup; the contract assistant case" },
  { n: 8, short: "Tool use and agents", stage: "specialize", skill: "Evaluate by system type", lab: "Stage grading in Mission 3; adversarial inputs in Mission 2" },
  { n: 9, short: "CI/CD and monitoring", stage: "operationalize", skill: "Ship and monitor", lab: "Mission 6, Make the call" },
  { n: 10, short: "Human review interfaces", stage: "analyze", skill: "Find failures", lab: "The review screen in Mission 3" },
  { n: 11, short: "Trace data analysis", stage: "analyze", skill: "Find failures", lab: "Mission 3 at scale" },
  { n: 12, short: "Improving agents", stage: "improve", skill: "Improve", lab: "Mission 5, Fix and re-test" },
  { n: 13, short: "Case studies", stage: "apply", skill: "All seven", lab: "Every case pack" },
];

// Lab station → the course module that teaches it.
export const STATION_MODULE: Record<number, number> = { 1: 1, 2: 1, 3: 3, 4: 5, 5: 3, 6: 5, 7: 11, 8: 12, 9: 9, 10: 9 };

let cache: CourseDoc[] | null = null;

export function courseDocs(): CourseDoc[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const raw = fs.readFileSync(path.join(process.cwd(), "src/content/course/modules.md"), "utf8").replace(/\r\n/g, "\n");
  const parts = raw.split(/^# Module (\d+): (.+)$/m);
  const docs: CourseDoc[] = [];
  for (let i = 1; i < parts.length; i += 3) {
    const n = Number(parts[i]);
    const title = parts[i + 1].trim();
    const body = parts[i + 2];
    const chunks = body.split(/^## (.+)$/m);
    const head = chunks[0].trim();
    const figM = head.match(/^\*(Diagram|Chart): (.+?) \((.+)\)\*$/m);
    const lead = head.replace(/^\*(Diagram|Chart):.*$/m, "").trim();
    const doc: CourseDoc = {
      n, title, lead,
      figure: figM ? { kind: figM[1], title: figM[2], caption: figM[3] } : null,
      sections: [], takeaways: [], principle: "", inLab: "",
    };
    for (let j = 1; j < chunks.length; j += 2) {
      const h = chunks[j].trim();
      const md = chunks[j + 1].trim();
      if (/^Key takeaways/i.test(h)) {
        doc.takeaways = md.split("\n").filter((l) => /^\d+\.\s/.test(l)).map((l) => l.replace(/^\d+\.\s+/, ""));
        doc.principle = (md.match(/^The central principle: (.+)$/m)?.[1] ?? "").trim();
      } else if (/^Tutor me/i.test(h)) {
        // the tutor is interactive; its bank lives in m{n}.ts
      } else if (/^In the lab/i.test(h)) {
        doc.inLab = md;
      } else {
        const m = h.match(/^(\d+\.\d+)\s+(.+)$/);
        doc.sections.push({ num: m ? m[1] : "", title: m ? m[2] : h, md });
      }
    }
    docs.push(doc);
  }
  cache = docs;
  return docs;
}

export const courseDoc = (n: number) => courseDocs().find((d) => d.n === n);

export async function courseExtra(n: number): Promise<CourseExtra | null> {
  if (!(n >= 1 && n <= 13)) return null;
  try {
    const mod = await import(`@/content/course/m${n}.ts`);
    const x = (mod.default ?? null) as CourseExtra | null;
    return x ? { ...x, quiz: x.quiz.map((qq, i) => shuffled(qq, n * 31 + i * 7)) } : null;
  } catch {
    return null;
  }
}

// Authors tend to put the right option second; spread answers with a fixed per-question permutation
// (same order for the page and the grading API).
function shuffled(qq: CourseExtra["quiz"][number], seed: number) {
  let h = seed + 1;
  const rnd = () => ((h = (h * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const order = qq.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { ...qq, options: order.map((i) => qq.options[i]), answer: order.indexOf(qq.answer) };
}

export function findQ(x: CourseExtra, qid: string): TutorQ | undefined {
  return [...x.diagnostic, ...x.bank, x.edge, x.teachBack].find((t) => t.id === qid);
}

/** What the browser may see of a question: no key, no keywords. */
export function publicQ(t: TutorQ) {
  return { id: t.id, sub: t.sub, type: t.type, level: t.level, q: t.q, nudges: t.nudges, push: t.push ?? null };
}
export type PublicQ = ReturnType<typeof publicQ>;

/** Offline grader: counts key ideas covered. Used when Claude isn't configured or is unavailable. */
export function gradeOffline(t: TutorQ, answer: string): { verdict: "correct" | "partial" | "wrong"; covered: number; total: number } {
  const a = " " + answer.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ") + " ";
  const total = t.kw.length;
  const covered = t.kw.filter((g) => g.some((k) => a.includes(k.toLowerCase()))).length;
  const need = Math.min(total, t.need ?? total);
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  if (words < 3 && total > 1) return { verdict: covered >= need ? "partial" : "wrong", covered, total };
  if (covered >= need) return { verdict: "correct", covered, total };
  if (covered > 0 && covered >= need - 1) return { verdict: "partial", covered, total };
  return { verdict: "wrong", covered, total };
}

// ---- tutor state persistence ------------------------------------------------
let ready = false;
async function ensureTable() {
  if (ready) return;
  await q(`create table if not exists course_tutor (
    user_id text not null, module int not null, state jsonb not null, updated_at timestamptz not null default now(),
    primary key (user_id, module))`);
  ready = true;
}
export async function loadTutorState(userId: string, n: number): Promise<unknown | null> {
  await ensureTable();
  const r = await one<{ state: unknown }>(`select state from course_tutor where user_id=$1 and module=$2`, [userId, n]);
  return r?.state ?? null;
}
export async function saveTutorState(userId: string, n: number, state: unknown) {
  await ensureTable();
  await q(`insert into course_tutor (user_id,module,state,updated_at) values ($1,$2,$3,now())
           on conflict (user_id,module) do update set state=$3, updated_at=now()`, [userId, n, JSON.stringify(state)]);
}
export async function allTutorStates(userId: string): Promise<Map<number, any>> {
  await ensureTable();
  const rows = await q<{ module: number; state: any }>(`select module, state from course_tutor where user_id=$1`, [userId]);
  return new Map(rows.map((r) => [r.module, typeof r.state === "string" ? JSON.parse(r.state) : r.state]));
}
