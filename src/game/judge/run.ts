// Sends the player's code to the right place to run, and collects the results.
import type { Language } from "./languages";
import { workerSource } from "./worker-source";
import { amountOf } from "./nodes";
import type { RunResult, Task, TestResult } from "./types";

type Done = { index: number; state: "done"; steps: number; path: number[]; slow: boolean; got: number | string; /** What JavaScript calls the returned value. */ type: string; message?: string };
type Message = { index: number; state: "start" } | Done | { state: "finished" };

/** Turns what the worker reports for one test into a verdict. */
export function toResult(task: Task, done: Done): TestResult {
  const test = task.tests[done.index];
  const size = amountOf(task, test.list);
  const verdict = done.slow ? "slow" : done.message !== undefined ? "error" : done.type === typeof test.expected && done.got === test.expected ? "pass" : "wrong";
  return { name: test.name, size, limit: task.limit(size), verdict, steps: done.steps, path: done.path, tree: task.tree, got: String(done.got), expected: test.expected, message: done.message };
}

/** Runs the code away from the page, so even an endless loop can't freeze the game. */
function runJavaScript(code: string, task: Task, patience = 2500): Promise<RunResult> {
  return new Promise((resolve) => {
    const tests: TestResult[] = [];
    let current = 0;
    const url = URL.createObjectURL(new Blob([workerSource(code, task)], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (extra: Partial<RunResult> = {}) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({ tests, ...extra });
    };
    const timer = setTimeout(() => {
      const test = task.tests[current];
      const size = amountOf(task, test.list);
      tests.push({ name: test.name, size, limit: task.limit(size), verdict: "endless", tree: task.tree, steps: 0, path: [], expected: test.expected });
      finish();
    }, patience);
    worker.onmessage = ({ data }: MessageEvent<Message>) => {
      if (data.state === "finished") return finish();
      current = data.index;
      if (data.state === "start") return;
      const result = toResult(task, data);
      tests.push(result);
      // Like a real mission, it ends at the first failure.
      if (result.verdict !== "pass") finish();
    };
    worker.onerror = (e) => {
      e.preventDefault();
      const text = (e.message || "The code couldn't be read").replace(/^Uncaught /, "");
      finish({ syntax: e.lineno && e.lineno <= code.split("\n").length ? `Line ${e.lineno}: ${text}` : text });
    };
  });
}

/** JavaScript runs in the browser. The others are compiled and run by the server. */
export async function runCode(language: Language, code: string, task: Task, mission: string, stage: "code" | "boss"): Promise<RunResult> {
  if (language === "javascript") return runJavaScript(code, task);
  try {
    const response = await fetch("/api/run", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ language, code, mission, stage }) });
    return await response.json();
  } catch {
    return { tests: [], unavailable: "The code runner can't be reached. Is the game's server still running?" };
  }
}
