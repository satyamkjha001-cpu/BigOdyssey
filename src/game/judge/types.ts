/** Input for one test: a written-out list, or evenly rising numbers for sizes too big to write. */
export type ListInput = number[] | { n: number; start: number; step: number };
export type Test = { name: string; list: ListInput; target?: number; expected: number };
export type Task = {
  /** The function the student writes. */
  fn: string;
  params: string[];
  title: string;
  brief: string;
  starter: string;
  /** Shown one at a time, on request. Boss battles have none. */
  hints: string[];
  /** Openings allowed for a list of this size. */
  limit: (n: number) => number;
  tests: Test[];
  /** A correct answer. Only the automated tests use it. */
  answer: string;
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
