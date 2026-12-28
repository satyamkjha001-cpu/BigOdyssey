// The judge accepts good answers and catches wrong, slow and endless ones.
import { describe, expect, it } from "vitest";
import { findKingdom, missionsOf } from "@/content/curriculum";
import { MISSIONS } from "@/content/missions";
import { filled } from "@/game/lessons/filled";
import { explain } from "./explain";
import { toResult } from "./run";
import type { Task, TestResult } from "./types";
import { workerSource } from "./worker-source";

/** Runs the same script the browser's worker runs, without a worker. */
function judge(code: string, task: Task): TestResult[] {
  const out: TestResult[] = [];
  const self = { postMessage: (d: { state: string }) => { if (d.state === "done") out.push(toResult(task, d as never)); } };
  new Function("self", workerSource(code, task))(self);
  return out;
}
const tasks = MISSIONS.flatMap((x) => [x.lesson?.task, x.quest?.task, x.twist?.task, x.boss?.task]).filter((t): t is Task => !!t);
const task = (fn: string) => tasks.find((t) => t.fn === fn)!;
const firstFail = (code: string, t: Task) => judge(code, t).find((r) => r.verdict !== "pass");

const lessons = MISSIONS.flatMap((x) => (x.lesson ? [x.lesson] : []));
describe("fill-in lines", () => {
  it.each(lessons.map((l) => [l.trace.name, l] as const))("%s: only the right lines pass", (_, lesson) => {
    for (const { code, wrong } of filled(lesson, "javascript")) expect(!firstFail(code, lesson.task), code).toBe(!wrong);
  });
});

describe("judge", () => {
  it.each(tasks.map((t) => [t.fn, t] as const))("accepts the model answer to %s, but not the starter", (_, t) => {
    expect(judge(t.answer, t).map((r) => r.verdict)).toEqual(t.tests.map(() => "pass"));
    expect(firstFail(t.starter, t)).toBeDefined();
  });
  it("times out linear search on a million tombs, and says why", () => {
    const t = task("findScroll");
    const results = judge(t.starter, t);
    expect(results.map((r) => r.verdict)).toEqual(["pass", "pass", "pass", "pass", "slow"]);
    expect(results[4].steps).toBe(1000);
    expect(explain(results[4])).toContain("removed half");
    expect(judge(t.answer, t)[4].steps).toBeLessThan(45);
  });
  it("counts built-in helpers as steps too", () => {
    const t = task("findScroll");
    expect(firstFail("function findScroll(t, x) { return t.indexOf(x); }", t)?.verdict).toBe("slow");
  });
  it("catches a range that stops shrinking", () => {
    const t = task("findScroll");
    const r = firstFail("function findScroll(t, x) { let lo = 0, hi = t.length - 1; while (lo <= hi) { const m = Math.floor((lo + hi) / 2); if (t[m] === x) return m; if (t[m] < x) lo = m; else hi = m; } return -1; }", t)!;
    expect(r.verdict).toBe("slow");
    expect(explain(r)).toContain("same place");
  });
  it("hands over real strings and still counts what is read", () => {
    const t = task("isMirror"), first = (code: string, x = t) => judge(code, x)[0];
    expect(judge('function isMirror(word) { return typeof word === "string" && word === [...word].reverse().join("") ? 1 : 0; }', t).every((r) => r.verdict === "pass")).toBe(true);
    expect(judge(t.answer, t).map((r) => r.steps)).toEqual([4, 2, 4, 4, 0, 900]);
    expect(first('function isMirror(word) { return word.split("").reverse().join("") === word ? 1 : 0; }')).toMatchObject({ verdict: "pass", steps: 5, path: [0, 1, 2, 3, 4] });
    expect(first("function isMirror(word) { return word.slice(1, 3) === \"ev\" && word.charAt(0) === \"l\" && word.at(-1) === \"l\" ? 1 : 0; }")).toMatchObject({ verdict: "pass", path: [1, 2, 0, 4] });
    expect(firstFail("function isMirror(word) { for (const a of word) for (const b of word) if (a === 1) return 0; return [...word].reverse().join('') === `${word}` ? 1 : 0; }", t)).toMatchObject({ verdict: "slow", steps: 20 });
    expect(explain(firstFail("function isMirror(word) { return word.foo.bar; }", t)!)).toContain("error");
    expect(judge("function countPhrase(wall, phrase) { let c = 0; for (let i = 0; i < wall.length; i++) if (wall.startsWith(phrase, i)) c++; return c; }", task("countPhrase")).slice(0, 4).every((r) => r.verdict === "pass")).toBe(true);
    const cubic = "function longestEcho(s) { let best = 0; for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) { let ok = true; for (let a = i, b = j; a < b; a++, b--) if (s[a] !== s[b]) { ok = false; break; } if (ok) best = Math.max(best, j - i + 1); } return best; }";
    expect(firstFail(cubic, task("longestEcho"))?.verdict).toBe("slow");
  });
  it("hands over real words and trie nodes, and counts the looks at a planted trie", () => {
    const t = task("countFits"), first = (code: string, x = t) => judge(code, x)[0];
    expect(judge(t.answer, t)[0]).toMatchObject({ steps: 6, path: [0, 1, 2, 3, 4, 5], size: 7 });
    expect(first("function countFits(root, pattern) { return typeof pattern === 'string' && pattern === 'c?t' && root.count === 3 && 'c' in root.next && Object.keys(root.next).length === 1 ? 2 : 0; }")).toMatchObject({ verdict: "pass", path: [0] });
    for (const bad of ["root.count = 0", "root.next.z = null", "delete root.next", "return root.kids"]) expect([bad, first(`function countFits(root) { ${bad}; return 2; }`).verdict]).toEqual([bad, "error"]);
    expect(explain(firstFail("function countFits(root) { for (;;) { root.next.c.ends; root.ends; } }", t)!)).toContain("branches that can still fit");
    expect(explain(first("function countFits() { return 9; }"))).toContain("never looked at a node");
    expect(first("function sharedLetters(words) { return words[0] === 'tree' && [...words].every((w) => w.startsWith('tr')) ? 2 : 0; }", task("sharedLetters")).verdict).toBe("pass");
    expect(judge("class TrieNode { kids = new Map(); }\nfunction countBranches(words) { const root = new TrieNode(); let c = 0; for (const w of words) { let n = root; for (const l of w) { if (!n.kids.has(l)) { n.kids.set(l, new TrieNode()); c++; } n = n.kids.get(l); } } return c; }", task("countBranches")).every((r) => r.verdict === "pass")).toBe(true);
  });
  it("spells brackets, signs and commands as real strings", () => {
    const first = (fn: string, body: string) => judge(`function ${fn}(x) { ${body} }`, task(fn))[0];
    expect(first("gatesMatch", "return x === '([])' ? 1 : 0;").verdict).toBe("pass");
    expect(first("readNote", "return [...x].join(' ') === '2 3 4 + *' && typeof x[0] === 'string' ? 14 : 0;").verdict).toBe("pass");
    expect(first("topShield", "return [...x].join(' ') === '4 7 2 take 9' ? 9 : 0;")).toMatchObject({ verdict: "pass", steps: 5 });
    expect(judge(task("gatesMatch").answer, task("gatesMatch"))[0]).toMatchObject({ steps: 4, path: [0, 1, 2, 3] });
    expect(first("topShield", "return '9';").verdict).toBe("wrong");
  });
  it("hands over real lists of neighbours, and counts each one that is opened", () => {
    const t = task("fewestRoads"), first = (code: string, x = t) => judge(code, x)[0];
    expect(judge(t.answer, t)[0]).toMatchObject({ steps: 5, path: [0, 1, 2, 3, 4], size: 6 });
    expect(first("function fewestRoads(near, goal) { return Array.isArray(near[0]) && near[0].join() === '1,2' && near.length === 6 && goal === 5 ? 3 : 0; }")).toMatchObject({ verdict: "pass", path: [0] });
    for (const bad of ["near[0] = []", "near[0].push(9)", "near.push([])", "near[0].length = 0"]) expect([bad, first(`function fewestRoads(near) { ${bad}; return 3; }`).verdict]).toEqual([bad, "error"]);
    expect(explain(firstFail("function fewestRoads(near) { for (;;) { near[0]; near[1]; } }", t)!)).toContain("remember where it has been");
    expect(explain(first("function fewestRoads() { return 9; }"))).toContain("never opened a list of neighbours");
    expect(first("function lowestToll(near, goal) { const [town, price] = near[0][1]; return town === 2 && price === 2 && goal === 5 ? 11 : 0; }", task("lowestToll")).verdict).toBe("pass");
    expect(first("function countGroups(near, extra) { return near.length === 6 && near[5].length === 0 && extra === undefined ? 3 : 0; }", task("countGroups")).verdict).toBe("pass");
    expect(first("function permitsSigned(frees) { return frees.map((x) => x.join()).join('|') === '2|2,3|4|4|' ? 5 : 0; }", task("permitsSigned"))).toMatchObject({ verdict: "pass", steps: 5 });
    expect(first("function countNeighbours(roads, town) { const [a, b] = roads[2]; return a === 1 && b === 3 && roads.length === 4 && town === 1 ? 3 : 0; }", task("countNeighbours"))).toMatchObject({ verdict: "pass", path: [2], size: 4 });
  });
  it("explains what went wrong with a linked list", () => {
    const say = (code: string, fn: string) => explain(firstFail(code, task(fn))!);
    expect(say("function reverseRiver(head) { return head; }", "reverseRiver")).toBe("You returned 0 -> 2 -> 1 -> 3, but the answer is 3 -> 1 -> 2 -> 0. You never looked at a node.");
    expect(say("function reverseRiver(head) { head.next = head; return head; }", "reverseRiver")).toContain("0 -> 0 -> ...");
    expect(say("function reverseRiver(head) { const a = head.next; a.next = head; while (head) head = head.next; }", "reverseRiver")).toContain("in a circle");
    expect(say("function reverseRiver(head) { head.next = 3; }", "reverseRiver")).toContain("next must be a node or null");
    expect(say("function reverseRiver(head) { head.value = 3; }", "reverseRiver")).toContain("can't be changed");
    expect(say("function loopStart(head) { return 2; }", "loopStart")).toContain("isn't a node");
    expect(say("function loopStart(head) { return null; }", "loopStart")).toContain("You returned no node, but the answer is the node 2");
    expect(say("function countStones(head) { return head.val; }", "countStones")).toContain("no val");
    expect(firstFail("function takeOut(head, target) { const front = new ListNode(0, head); let n = front; while (n.next && n.next.value !== target) n = n.next; if (n.next) n.next = n.next.next; return front.next; }", task("takeOut"))).toBeUndefined();
  });
  it("tells typical mistakes apart", () => {
    const find = task("findTreasure");
    const say = (code: string, t = find) => explain(firstFail(code, t)!);
    expect(say("function findTreasure(s, t) { for (let i = 0; i < s.length; i++) if (s[i] === t) return s[i]; return -1; }")).toBe("You returned 27, but the answer is 5.");
    expect(say("function findTreasure() {}")).toContain("returned nothing");
    expect(say("const x = 1;")).toContain("no function called findTreasure");
    expect(say("function findTreasure(s) { s[0] = 1; }")).toContain("can't be changed");
    expect(say("function findTreasure(s) { return s.foo.bar; }")).toContain("error");
    expect(say("function tallest(t) { let best = 0; for (let i = 0; i < t.length; i++) if (t[i] > best) best = t[i]; return best; }", task("tallest"))).toContain("the answer is -2");
    expect(say("function countRecords(t) { let c = 0; for (let i = 0; i < t.length; i++) { let ok = true; for (let j = 0; j < i; j++) if (t[j] >= t[i]) ok = false; if (ok) c++; } return c; }", task("countRecords"))).toContain("again and again");
  });
});

describe("tasks with changed rules", () => {
  const twists = MISSIONS.flatMap((x) => (x.twist ? [[x.slug, x.twist, (x.lesson ?? x.quest)!.task!] as const] : []));
  it.each(["array-kingdom", "search-desert"])("exist in every level of %s", (land) => {
    const levels = missionsOf(findKingdom(land)!).filter((x) => !x.finale).map((x) => x.slug);
    expect(twists.map(([slug]) => slug)).toEqual(expect.arrayContaining(levels));
  });
  it.each(twists)("%s: the program learned before no longer fits", (_, { task: t, why, story }, old) => {
    expect(firstFail(`${old.answer}\nfunction ${t.fn}(...x) { return ${old.fn}(...x); }`, t)).toBeDefined();
    expect(t.hints.length).toBeGreaterThan(1); expect(why.length).toBeGreaterThan(40); expect(story.length).toBeGreaterThan(40);
    expect(t.brief).not.toBe(old.brief);
  });
  /** Slow answers that try everything. They must agree with the model on random input. */
  type Slow = (a: number[], t: number) => number;
  const runs = (a: number[]) => a.flatMap((_, i) => a.slice(i).map((_, k) => a.slice(i, i + k + 1))), sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const SLOW: Record<string, [Slow, make: (r: (n: number) => number) => [number[], number?]]> = {
    countTreasures: [(a, t) => a.filter((x) => x === t).length, (r) => [Array.from({ length: r(8) }, () => r(4)), r(4)]],
    secondTallest: [(a) => [...new Set(a)].sort((x, y) => y - x)[1], (r) => [[r(5) - 9, ...Array.from({ length: 1 + r(7) }, () => r(6))]]],
    deepestPair: [(a, t) => Math.max(-1, ...a.flatMap((x, i) => a.slice(i + 1).map((y) => x + y)).filter((x) => x <= t)), (r) => [Array.from({ length: r(8) }, () => 1 + r(20)).sort((x, y) => x - y), r(40)]],
    fewestCarts: [(a, t) => { const fits = runs(a).filter((x) => sum(x) >= t).map((x) => x.length); return fits.length ? Math.min(...fits) : 0; }, (r) => [Array.from({ length: 1 + r(8) }, () => 1 + r(9)), 1 + r(30)]],
    longestStretch: [(a, t) => Math.max(0, ...runs(a).filter((x) => sum(x) === t).map((x) => x.length)), (r) => [Array.from({ length: r(9) }, () => r(7) - 3), r(7) - 2]],
    paintedOver: [(a) => a.findIndex((_, i) => !a.includes(i)), (r) => { const n = 2 + r(8), gone = r(n), a = Array.from({ length: n }, (_, i) => i).filter((x) => x !== gone); a.splice(r(n), 0, a[r(n - 1)]); return [r(2) ? a : a.reverse()]; }],
    closestPackage: [(a, t) => a.map((x, i) => [Math.abs(x - t), i]).sort(([p, i], [q, j]) => p - q || i - j)[0][1], (r) => [Array.from({ length: 1 + r(8) }, () => r(20)), r(24)]],
    firstDouble: [(a, t) => a.findIndex((x, i) => x === t && a[i + 1] === t), (r) => [Array.from({ length: r(9) }, () => r(3)), r(3)]],
    trailLength: [(a, t) => (a.includes(t) ? a.lastIndexOf(t) - a.indexOf(t) + 1 : 0), (r) => [Array.from({ length: r(9) }, () => r(4)), r(4)]],
    differentUpTo: [(a, t) => new Set(a.filter((x) => x <= t)).size, (r) => [Array.from({ length: r(9) }, () => r(9)).sort((x, y) => x - y), r(10)]],
    skippedTomb: [(a) => Array.from({ length: a.length + 1 }, (_, i) => i).find((x) => !a.includes(x))!, (r) => { const n = 1 + r(12), gone = r(n + 1); return [Array.from({ length: n }, (_, i) => (i < gone ? i : i + 1))]; }],
    lastWell: [(a, t) => a.lastIndexOf(t), (r) => [Array.from({ length: r(10) }, () => r(6)).sort((x, y) => x - y), r(7)]],
    highestDune: [(a) => a.indexOf(Math.max(...a)), (r) => { const up = 1 + r(6), a = Array.from({ length: up }, (_, i) => i * 4); for (let k = r(6); k > 0; k--) a.push(a.at(-1)! - 1 - r(5)); return [a]; }],
    biggestCup: [(a, t) => Math.max(0, ...Array.from({ length: Math.max(...a) }, (_, i) => i + 1).filter((s) => sum(a.map((x) => Math.floor(x / s))) >= t)), (r) => [Array.from({ length: 1 + r(6) }, () => 1 + r(25)), 1 + r(12)]],
  };
  it.each(twists)("%s: the model agrees with trying everything", (_, { task: t }) => {
    let seed = 7; const r = (n: number) => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor((seed / 4294967296) * n); };
    const [slow, make] = SLOW[t.fn], model = new Function(`${t.answer}\nreturn ${t.fn};`)() as Slow;
    for (let i = 0; i < 400; i++) { const [a, x] = make(r); expect([a, x, model(a, x!)]).toEqual([a, x, slow(a, x!)]); }
    for (const x of t.tests) if (Array.isArray(x.list)) expect(slow(x.list, x.target!), x.name).toBe(x.expected);
  });
  it.each([
    ["deepestPair", "let b = -1; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const s = a[i] + a[j]; if (s <= t && s > b) b = s; } return b;"],
    ["fewestCarts", "let b = 0; for (let i = 0; i < a.length; i++) { let s = 0; for (let j = i; j < a.length; j++) { s += a[j]; if (s >= t && (!b || j - i + 1 < b)) b = j - i + 1; } } return b;"],
    ["longestStretch", "let b = 0; for (let i = 0; i < a.length; i++) { let s = 0; for (let j = i; j < a.length; j++) { s += a[j]; if (s === t) b = Math.max(b, j - i + 1); } } return b;"],
    ["paintedOver", "for (let x = 0; ; x++) { let seen = false; for (let i = 0; i < a.length; i++) if (a[i] === x) seen = true; if (!seen) return x; }"],
    ["firstDouble", "let b = -1; for (let i = a.length - 2; i >= 0; i--) if (a[i] === t && a[i + 1] === t) b = i; return b;"],
    ["trailLength", "let f = -1, l = -2; for (let i = 0; i < a.length; i++) if (a[i] === t) { if (f < 0) f = i; l = i; } return f < 0 ? 0 : l - f + 1;"],
    ["differentUpTo", "const s = new Set(); for (let i = 0; i < a.length; i++) { const v = a[i]; if (v <= t) s.add(v); } return s.size;"],
    ["skippedTomb", "for (let i = 0; i < a.length; i++) if (a[i] !== i) return i; return a.length;"],
    ["lastWell", "for (let i = 0, b = -1; ; i++) { if (i === a.length) return b; if (a[i] === t) b = i; }"],
    ["highestDune", "let b = 0; for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) b = i; return b;"],
    ["biggestCup", "let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, a[i]); for (let s = m; s > 0; s--) { let c = 0; for (let i = 0; i < a.length; i++) c += Math.floor(a[i] / s); if (c >= t) return s; } return 0;"],
  ])("%s: trying everything is right, but too slow", (fn, body) => { expect(firstFail(`function ${fn}(a, t) { ${body} }`, task(fn))?.verdict).toBe("slow"); });
});
