import { amountOf, givesNode, isTold, nearIn, placesOf, roadsOf, secondOf, textOf, wordsIn } from "./nodes";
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
 * A string that notes which letters are read. It only does the counting: a string in JavaScript is a plain value that can't be watched,
 * so the code runs a second time with the real one, and that run gives the answer.
 */
const TEXT = `
function watchedText(text, read) {
  const some = (a, b) => { for (let i = a; i < b; i++) read(i); };
  const place = (v, none) => v === undefined ? none : Math.max(0, Math.min(text.length, Math.trunc(v) || 0));
  return new Proxy(new String(text), { get(_, key) {
    if (key === "length") return text.length;
    if (key === Symbol.toPrimitive) return () => { some(0, text.length); return text; };
    if (key === Symbol.iterator) return function* () { for (let i = 0; i < text.length; i++) { read(i); yield text[i]; } };
    if (typeof key === "string" && /^\\d+$/.test(key)) { if (Number(key) < text.length) read(Number(key)); return text[key]; }
    if (typeof text[key] !== "function" || key === "constructor") return text[key];
    return (...rest) => {
      if (/^(charAt|charCodeAt|codePointAt|at)$/.test(key)) { const i = Math.trunc(rest[0]) || 0, k = key === "at" && i < 0 ? i + text.length : i; if (k >= 0 && k < text.length) read(k); }
      else if (key === "slice") { const from = (v, none) => place(v < 0 ? v + text.length : v, none); some(from(rest[0], 0), from(rest[1], text.length)); }
      else if (key === "substring") { const a = place(rest[0], 0), b = place(rest[1], text.length); some(Math.min(a, b), Math.max(a, b)); }
      else some(0, text.length);
      return text[key](...rest);
    };
  } });
}
`;

/** The class to build a trie with. It stays on one line, like the linked list. */
const TRIE = "function TrieNode() { this.next = {}; this.count = 0; this.ends = 0; } ";
/** A trie that is planted already. Its nodes are numbered as they grow, and looking at one goes through `look`. */
const PLANTED = `
function planted(words, look) {
  let nodes = 0;
  const node = () => ({ at: nodes++, next: {}, count: 0, ends: 0 }), root = node();
  root.count = words.length;
  for (const word of words) { let n = root; for (const c of word) { n = n.next[c] ??= node(); n.count++; } n.ends++; }
  const no = () => { throw new Error("This trie can't be changed. Only read from it."); };
  const watch = (n) => new Proxy({ next: Object.freeze(Object.fromEntries(Object.entries(n.next).map(([c, x]) => [c, watch(x)]))), count: n.count, ends: n.ends }, {
    get(o, key) {
      if (typeof key !== "string") return o[key];
      if (!Object.hasOwn(o, key)) { if (key in o) return o[key]; throw new Error("A node has next, count and ends, but no " + key + "."); }
      look(n.at);
      return o[key];
    }, set: no, deleteProperty: no,
  });
  return watch(root);
}
`;

/** Lists of neighbours that can only be read. Opening the list of a town goes through `look`. */
const NEAR = `
function deepFreeze(x) { if (Array.isArray(x)) { x.forEach(deepFreeze); Object.freeze(x); } return x; }
function watchedNear(near, look) {
  const no = () => { throw new Error("These lists can't be changed. Only read from them."); };
  near.forEach(deepFreeze);
  return new Proxy(near, { get(all, key) { if (typeof key === "string" && /^\\d+$/.test(key) && Number(key) < all.length) look(Number(key)); return all[key]; }, set: no, deleteProperty: no });
}
`;

/**
 * Builds the script that runs a student's code. The list they receive counts every opening,
 * so "time" is steps taken, not seconds, and is the same on every computer.
 * The student's first line stays on line 1, so error line numbers match the editor.
 */
export function workerSource(code: string, task: Task): string {
  const tests = task.tests.map((t) => ({ list: task.text ? textOf(t.list, task.signs) : task.tree ? placesOf(task, t.list) : task.words ? wordsIn(t.list, task.signs) : task.graph ? (task.graph === "near" ? nearIn(task, t.list, t.target) : roadsOf(task, t.list)) : t.list, target: isTold(task, t.target) ? secondOf(task, t.list, t.target) : null, limit: task.limit(amountOf(task, t.list, t.target)) }));
  return `${task.chain ? CHAIN : task.trie === "build" ? TRIE : ""}const __solve = (() => { "use strict"; ${code}
;return typeof ${task.fn} === "function" ? ${task.fn} : null; })();${task.text ? TEXT : task.trie === "root" ? PLANTED : task.graph ? NEAR : ""}
const __post = self.postMessage.bind(self);
for (const [index, test] of ${JSON.stringify(tests)}.entries()) {
  const list = typeof test.list === "string" || Array.isArray(test.list) ? test.list : Array.from({ length: test.list.n }, (_, i) => test.list.start + test.list.step * ((i + (test.list.turn || 0)) % test.list.n));
  let path = [];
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
  const watched = ${task.tree ? "grow(0)" : task.chain ? "__chain(list)" : task.trie === "root" ? "planted(list, look)" : task.graph === "near" ? "watchedNear(list, look)" : task.graph ? "watchedList(list.forEach(deepFreeze))" : task.text ? "watchedText(list, read)" : "watchedList()"};
  /** Every letter costs a step, even the same one twice. */
  function read(i) { last = -1; look(i); }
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
${task.text ? `  let first, broke = false;
  try { if (__solve) first = test.target === null ? __solve(watched) : __solve(watched, test.target); } catch { broke = true; }
  if (slow) { __post({ index, state: "done", steps, path, slow, got: "nothing", type: "undefined" }); continue; }
` : ""}  try {
    if (!__solve) throw new Error("There is no function called ${task.fn}.");
    got = test.target === null ? __solve(${task.text ? "list" : "watched"}) : __solve(${task.text ? "list" : "watched"}, test.target);
${task.text ? "    if (broke || first !== got) { path = []; steps = 0; }\n" : ""}${givesNode(task) ? `    got = __result(got, ${task.gives === "list"});\n` : ""}  } catch (e) {
    if (e !== stop) message = e && e.message ? String(e.message) : String(e);
  }
  __post({ index, state: "done", steps, path, slow, got: typeof got === "number" ? got : got === undefined ? "nothing" : String(got), type: typeof got, message: slow ? undefined : message });
}
__post({ state: "finished" });
`;
}
