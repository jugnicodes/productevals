// Validates the 13 course modules: structure, quiz, and that each model answer passes the offline grader.
// Run: node --experimental-strip-types scripts/dev/check-course.mts
import type { CourseExtra, TutorQ } from "../../src/content/course/types.ts";
function grade(t: TutorQ, answer: string) {
  const a = " " + answer.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, " ") + " ";
  const covered = t.kw.filter((g) => g.some((k) => a.includes(k.toLowerCase()))).length;
  return covered >= Math.min(t.kw.length, t.need ?? t.kw.length);
}
let problems = 0;
const bad = (n: number, m: string) => { problems++; console.log(`m${n}: ${m}`); };
for (let n = 1; n <= 13; n++) {
  const x: CourseExtra = (await import(`../../src/content/course/m${n}.ts`)).default;
  if (x.n !== n) bad(n, `n is ${x.n}`);
  if (x.diagnostic.length !== 3) bad(n, `diagnostic has ${x.diagnostic.length}`);
  const subs = new Set(x.subskills.map((s) => s.id));
  const all = [...x.diagnostic, ...x.bank, x.edge, x.teachBack];
  const ids = new Set<string>();
  for (const t of all) {
    if (ids.has(t.id)) bad(n, `duplicate id ${t.id}`); ids.add(t.id);
    if (!subs.has(t.sub)) bad(n, `${t.id} has unknown sub ${t.sub}`);
    if (!t.kw.length || t.kw.some((g) => !g.length)) bad(n, `${t.id} empty kw`);
    if (t.nudges.length < 2) bad(n, `${t.id} has ${t.nudges.length} nudges`);
    if (!grade(t, t.key)) bad(n, `${t.id}: key doesn't pass its own grader`);
  }
  for (const s of subs) { const c = x.bank.filter((t) => t.sub === s).length; if (c < 4) bad(n, `sub ${s} has ${c} bank qs`); }
  if (x.quiz.length !== 5) bad(n, `quiz has ${x.quiz.length}`);
  x.quiz.forEach((q, i) => { if (q.options.length !== 4 || q.answer < 0 || q.answer > 3) bad(n, `quiz ${i} malformed`); });
  if (x.cards.length !== 2) bad(n, `cards ${x.cards.length}`);
  const idx = x.quiz.map((q) => q.answer).join("");
  console.log(`m${n}: subs ${x.subskills.length}, bank ${x.bank.length}, quiz answers ${idx}`);
}
console.log(problems ? `${problems} problem(s)` : "ALL OK");
// vague answers must not pass
const vague = ["I don't know", "it depends", "check the data and the model", "use better evals and more testing", "the judge is wrong", "look at the traces and fix the prompt"];
let leaks = 0;
for (let n = 1; n <= 13; n++) {
  const x: CourseExtra = (await import(`../../src/content/course/m${n}.ts`)).default;
  for (const t of [...x.diagnostic, ...x.bank, x.edge, x.teachBack]) for (const v of vague) if (grade(t, v)) { leaks++; console.log(`m${n} ${t.id} passes vague: "${v}"`); }
}
console.log(leaks ? `${leaks} vague pass(es)` : "VAGUE OK");
