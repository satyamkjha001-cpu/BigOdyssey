// For the tests only: judges a program without a browser.
import { toResult } from "./run";
import type { Task, TestResult } from "./types";
import { workerSource } from "./worker-source";

/** Runs the same script the browser's worker runs, without a worker. */
export function judge(code: string, task: Task): TestResult[] {
  const out: TestResult[] = [];
  const self = { postMessage: (d: { state: string }) => { if (d.state === "done") out.push(toResult(task, d as never)); } };
  new Function("self", workerSource(code, task))(self);
  return out;
}
export const firstFail = (code: string, t: Task) => judge(code, t).find((r) => r.verdict !== "pass");
