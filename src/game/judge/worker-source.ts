import { sizeOf, type Task } from "./types";

/**
 * Builds the script that runs a student's code. The list they receive counts every opening,
 * so "time" is steps taken, not seconds, and is the same on every computer.
 * The student's first line stays on line 1, so error line numbers match the editor.
 */
export function workerSource(code: string, task: Task): string {
  const tests = task.tests.map((t) => ({ list: t.list, target: t.target ?? null, limit: task.limit(sizeOf(t.list)) }));
  return `const __solve = (() => { "use strict"; ${code}
;return typeof ${task.fn} === "function" ? ${task.fn} : null; })();
const __post = self.postMessage.bind(self);
for (const [index, test] of ${JSON.stringify(tests)}.entries()) {
  const list = Array.isArray(test.list) ? test.list : Array.from({ length: test.list.n }, (_, i) => test.list.start + test.list.step * ((i + (test.list.turn || 0)) % test.list.n));
  const path = [];
  let steps = 0, slow = false;
  const stop = { slow: true };
  const watched = new Proxy(list, {
    get(target, key) {
      if (typeof key === "string" && /^\\d+$/.test(key)) {
        if (steps >= test.limit) { slow = true; throw stop; }
        steps++;
        path.push(Number(key));
      }
      return target[key];
    },
    set() { throw new Error("This list can't be changed. Only read from it."); },
    deleteProperty() { throw new Error("This list can't be changed. Only read from it."); },
  });
  __post({ index, state: "start" });
  let got, message;
  try {
    if (!__solve) throw new Error("There is no function called ${task.fn}.");
    got = test.target === null ? __solve(watched) : __solve(watched, test.target);
  } catch (e) {
    if (e !== stop) message = e && e.message ? String(e.message) : String(e);
  }
  __post({ index, state: "done", steps, path, slow, got: typeof got === "number" ? got : got === undefined ? "nothing" : String(got), message: slow ? undefined : message });
}
__post({ state: "finished" });
`;
}
