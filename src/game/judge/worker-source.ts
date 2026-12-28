import { amountOf, givesNode, placesOf, realValue } from "./nodes";
import type { Task } from "./types";

/**
 * Real nodes of a linked list. Their links may be turned, and every look at a node goes through __look.
 * It all stays on one line, because the student's code has to start on line 1. Nodes the student makes have place -1 and cost nothing.
 */
const CHAIN = `let __look = () => {}; const __raw = new WeakMap(); function ListNode(value = 0, next = null) { return __node(-1, value, next); }
const __link = (v) => { if (v !== null && !__raw.has(v)) throw new Error("next must be a node or null."); return v; };
const __node = (at, value, next) => { const own = Object.assign(Object.create(ListNode.prototype), { value, next: __link(next) }); const node = new Proxy(own, {
get(o, key) { if (typeof key !== "string") return o[key]; if (!Object.hasOwn(o, key)) { if (key in o) return o[key]; throw new Error("A node has value and next, but no " + key + "."); } __look(at); return o[key]; },
set(o, key, v) { if (key !== "next") throw new Error(key === "value" ? "The value of a node can't be changed. Change next instead." : "A node has value and next, but no " + key + "."); __link(v); __look(at); o.next = v; return true; },
deleteProperty() { throw new Error("Nothing can be deleted from a node. Set next to null instead."); } }); __raw.set(node, own); return node; };
const __chain = (next) => { const all = next.map((_, i) => __node(i, i, null)); all.forEach((n, i) => { __raw.get(n).next = all[next[i]] ?? null; }); return all[0] ?? null; };
const __result = (got, whole) => { if (got === undefined) return got; if (got !== null && !__raw.has(got)) throw new Error("You returned " + String(got) + ", which isn't a node. Return the node itself."); if (!whole) return got === null ? -1 : __raw.get(got).value;
const out = [], seen = new Set(); let n = got; for (; n !== null && !seen.has(n); n = __raw.get(n).next) { seen.add(n); out.push(__raw.get(n).value); } if (n !== null) out.push(__raw.get(n).value, "..."); return out.join(" -> "); };
`.replaceAll("\n", " ");

/**
 * Builds the script that runs a student's code. The list they receive counts every opening,
 * so "time" is steps taken, not seconds, and is the same on every computer.
 * The student's first line stays on line 1, so error line numbers match the editor.
 */
export function workerSource(code: string, task: Task): string {
  const tests = task.tests.map((t) => ({ list: task.tree ? placesOf(task, t.list) : t.list, target: t.target === undefined ? null : realValue(task, t.target), limit: task.limit(amountOf(task, t.list)) }));
  return `${task.chain ? CHAIN : ""}const __solve = (() => { "use strict"; ${code}
;return typeof ${task.fn} === "function" ? ${task.fn} : null; })();
const __post = self.postMessage.bind(self);
for (const [index, test] of ${JSON.stringify(tests)}.entries()) {
  const list = Array.isArray(test.list) ? test.list : Array.from({ length: test.list.n }, (_, i) => test.list.start + test.list.step * ((i + (test.list.turn || 0)) % test.list.n));
  const path = [];
  let steps = 0, slow = false;
  const stop = { slow: true };
  let last = -1;
  /** Reading several things of one node in a row is a single look, and costs one step. */
  const look = (i) => {
    if (i === last) return;
    if (steps >= test.limit) { slow = true; throw stop; }
    steps++; last = i; path.push(i);
  };
  const grow = (i) => i >= list.length || list[i] === null ? null : new Proxy({ value: list[i], left: grow(2 * i + 1), right: grow(2 * i + 2) }, {
    get(node, key) {
      if (typeof key !== "string") return node[key];
      if (!Object.hasOwn(node, key)) { if (key in node) return node[key]; throw new Error("A node has value, left and right, but no " + key + "."); }
      look(i);
      return node[key];
    },
    set() { throw new Error("This tree can't be changed. Only read from it."); },
    deleteProperty() { throw new Error("This tree can't be changed. Only read from it."); },
  });
  ${task.chain ? "__look = (i) => { if (i >= 0) look(i); };" : ""}
  const watched = ${task.tree ? "grow(0)" : task.chain ? "__chain(list)" : "watchedList()"};
  function watchedList() { return new Proxy(list, {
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
  }); }
  __post({ index, state: "start" });
  let got, message;
  try {
    if (!__solve) throw new Error("There is no function called ${task.fn}.");
    got = test.target === null ? __solve(watched) : __solve(watched, test.target);
${givesNode(task) ? `    got = __result(got, ${task.gives === "list"});\n` : ""}  } catch (e) {
    if (e !== stop) message = e && e.message ? String(e.message) : String(e);
  }
  __post({ index, state: "done", steps, path, slow, got: typeof got === "number" ? got : got === undefined ? "nothing" : String(got), type: typeof got, message: slow ? undefined : message });
}
__post({ state: "finished" });
`;
}
