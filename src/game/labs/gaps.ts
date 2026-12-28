// Gaps in real programs, and the mistakes a boss puts into them.
import type { Task } from "@/game/judge/types";
import { starterFor, type Language } from "@/game/judge/languages";
import type { Gap, Guard } from "./types";

/** Model answers exist in two languages. The others read the Python one. */
export type Script = "javascript" | "python";
export const scriptFor = (l: Language): Script => (l === "javascript" ? "javascript" : "python");
export const answerIn = (task: Task, s: Script) => (s === "javascript" ? task.answer : task.python!);

export type Hole = { before: string; missing: string; after: string };
/** Cuts one gap out of a program. */
export function cut(code: string, gap: string): Hole {
  const a = gap.indexOf("«"), b = gap.indexOf("»"), whole = gap.replace(/[«»]/g, ""), at = code.indexOf(whole);
  if (a < 0 || b < a || at < 0 || code.indexOf(whole, at + 1) >= 0) throw new Error(`Not exactly once in the code: ${gap}`);
  return { before: code.slice(0, at + a), missing: gap.slice(a + 1, b), after: code.slice(at + b - 1) };
}
export const holeOf = (task: Task, gap: Gap, s: Script) => cut(answerIn(task, s), s === "javascript" ? gap.js : gap.py);

/** Spaces and a final semicolon make no difference. */
export const plain = (text: string) => text.replace(/\s+/g, "").replace(/;$/, "").replace(/'/g, '"');

/** The program the boss has spoiled. Java and C++ start from an empty function. */
export function cursed(task: Task, guard: Guard, language: Language): string {
  if (!guard.curse || (language !== "javascript" && language !== "python")) return starterFor(task, language);
  const [good, bad] = guard.curse[language === "javascript" ? "js" : "py"], code = answerIn(task, language), at = code.indexOf(good);
  if (at < 0 || code.indexOf(good, at + 1) >= 0) throw new Error(`Not exactly once in the code: ${good}`);
  return code.slice(0, at) + bad + code.slice(at + good.length);
}
