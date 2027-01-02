// The 13-module course. Prose comes from modules.md (rendered as-is); everything interactive
// (quiz, Socratic tutor bank, diagram) lives in m{n}.ts per module and follows these types.

export type QType = "diag" | "predict" | "explain" | "flaw" | "apply" | "connect" | "edge" | "teach";

/** One tutor question. The learner answers in free text. */
export interface TutorQ {
  id: string;            // unique within the module, e.g. "d1", "p-gulf-2", "l5-edge"
  sub: string;           // subskill id this question checks
  type: QType;
  level: 1 | 2 | 3 | 4 | 5; // difficulty: what a correct answer demonstrates (diagnostic: 2 easy, 3 medium/hard)
  q: string;             // the question, one question only, no hints inside
  key: string;           // model answer, 1–3 sentences. Shown only after 3 failed tries or "just tell me".
  kw: string[][];        // key ideas for the offline grader: each inner list is one idea, matched if ANY term appears (lower-case substrings)
  need?: number;         // ideas needed for "correct" (default: all groups). One fewer = "partial".
  nudges: string[];      // 2–3 narrower follow-up questions that expose the flaw WITHOUT giving the answer, used in order after wrong/partial answers
  push?: string;         // optional devil's-advocate challenge to ask after a correct answer ("Are you sure? What about …?")
}

export interface Subskill { id: string; name: string; skill: string } // skill = course skill name, e.g. "Frame quality"

export interface QuizItem { q: string; options: string[]; answer: number; why: string; section: string } // section e.g. "1.3"

export interface CourseExtra {
  n: number;
  minutes: number;       // honest reading time
  subskills: Subskill[]; // 2–4
  diagnostic: TutorQ[];  // exactly the module's 3 diagnostic questions, easy→hard, type "diag"
  bank: TutorQ[];        // the 5 teaching questions from the doc + extra practice so EVERY subskill has ≥4 non-diagnostic questions
  edge: TutorQ;          // Level 5 edge case (type "edge")
  teachBack: TutorQ;     // Level 5 teach-back (type "teach")
  quiz: QuizItem[];      // 5 multiple-choice "check yourself" questions, 4 options each
  cards: { title: string; body: string }[]; // the two concept cards named in "In the lab", 1–2 sentence body each
}

export const STAGES = [
  { id: "understand", name: "Understand", color: "#3346D3" },
  { id: "diagnose", name: "Diagnose", color: "#C23B16" },
  { id: "collaborate", name: "Collaborate", color: "#7A4BD1" },
  { id: "automate", name: "Automate", color: "#0E7C86" },
  { id: "specialize", name: "Specialize", color: "#B7791F" },
  { id: "operationalize", name: "Operationalize", color: "#0F7B6C" },
  { id: "analyze", name: "Analyze", color: "#C2417A" },
  { id: "improve", name: "Improve", color: "#2F855A" },
  { id: "apply", name: "Apply", color: "#15171A" },
] as const;
