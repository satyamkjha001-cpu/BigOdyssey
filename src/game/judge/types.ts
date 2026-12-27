/**
 * Input for one test: a written-out list, or evenly spaced numbers for sizes too big to write.
 * `turn` moves that many numbers from the front to the back.
 */
export type ListInput = number[] | { n: number; start: number; step: number; turn?: number };
/** The number at one position. The programs built for each language follow the same rule. */
export const valueAt = (list: ListInput, i: number) => (Array.isArray(list) ? list[i] : list.start + list.step * ((i + (list.turn ?? 0)) % list.n));
export type Test = { name: string; list: ListInput; target?: number; expected: number };
export type Task = {
  /** The function the student writes. */
  fn: string;
  params: string[];
  title: string;
  brief: string;
  /** What the function returns: a position (the usual), the value itself, how many, or an amount that isn't in the list. */
  gives?: "value" | "count" | "amount";
  starter: string;
  /** Shown one at a time, on request. Boss battles have none. */
  hints: string[];
  /** Openings allowed for a list of this size. */
  limit: (n: number) => number;
  tests: Test[];
  /** A correct answer in JavaScript. */
  answer: string;
  /** The same answer in Python. When it is there, the player can compare after winning. */
  python?: string;
};
export type Verdict = "pass" | "wrong" | "slow" | "endless" | "error";
export type TestResult = {
  name: string;
  size: number;
  limit: number;
  verdict: Verdict;
  /** Openings used. Stops at the limit. */
  steps: number;
  /** Positions opened, in order. */
  path: number[];
  got?: string;
  expected: number;
  message?: string;
};
export type RunResult = { tests: TestResult[]; syntax?: string; /** Why nothing could be run, when it is not the code's fault. */ unavailable?: string };
export const sizeOf = (list: ListInput) => (Array.isArray(list) ? list.length : list.n);
