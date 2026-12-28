// Turns one test result into what the full-screen show needs. No drawing here.
import { onNodes } from "@/game/judge/nodes";
import { valueAt, type Task, type Test, type TestResult } from "@/game/judge/types";

/** Lists this short are shown box by box. Longer ones become one long wall. */
export const BOXES = 10;

/**
 * The box where the answer lies, or null when there isn't one: a missing treasure, an empty list or a count.
 * A task that returns a position points at it. A task that returns the largest number points at that number.
 */
export function prizeAt(task: Task, test: Test, r: TestResult): number | null {
  const { list, expected } = test;
  if (onNodes(task) || typeof expected === "string") return null;
  if (task.gives === "count" || task.gives === "amount" || expected < 0 && task.gives !== "value") return null;
  if (task.gives === "value") { const at = Array.isArray(list) ? list.indexOf(expected) : -1; return at < 0 ? null : at; }
  return expected < r.size ? expected : null;
}

/** What the hero is reading at moment `t` (0 to 1): the box, its value, and which boxes were read before. */
export function momentAt(test: Test, r: TestResult, t: number) {
  if (!r.path.length) return { at: null, value: null, seen: [] as number[] };
  const n = Math.min(r.path.length, Math.floor(t * r.path.length) + 1);
  const at = r.path[n - 1];
  return { at, value: at >= 0 && at < r.size ? valueAt(test.list, at) : null, seen: r.path.slice(0, n) };
}

/** How long one test is shown, in milliseconds. Every read is visible, but long searches speed up. */
export const lengthOf = (r: TestResult) => (r.verdict === "endless" ? 3200 : Math.min(3800, 900 + Math.min(r.steps, 12) * 190 + r.steps * 4));

/** What the crowd shouts when a test passes. */
export function cheerFor(task: Task, test: Test, r: TestResult) {
  const at = prizeAt(task, test, r);
  if (at !== null) return `Found at index ${at.toLocaleString("en-US")}!`;
  if (task.gives === "list") return "The path is right!";
  if (task.gives === "node") return Number(test.expected) < 0 ? "Right, there is no such stone!" : `Stone ${test.expected}. Correct!`;
  if (typeof test.expected === "string") return test.expected ? "Every name is right!" : "Right, there is nobody!";
  if (task.graph && test.expected < 0) return "Right, there is no way!";
  if (task.tree && test.expected < 0) return "Right, it isn't here!";
  if (task.gives === "amount") return `${test.expected.toLocaleString("en-US")} is right!`;
  return task.gives === "count" ? `Counted ${test.expected.toLocaleString("en-US")}. Correct!` : "Right, it isn't here!";
}
