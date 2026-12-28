// The second task of a level: its rules have changed, so the learned program must fail, and the new answer must be right.
import { describe, expect, it } from "vitest";
import { KINGDOMS, findKingdom, missionsOf } from "@/content/curriculum";
import { MISSIONS } from "@/content/missions";
import { TrieNode, argumentsOf, resultOf } from "./nodes";
import { firstFail } from "./test-judge";
import { SLOW } from "./test-slow";
import { sizeOf, valueAt } from "./types";

/** A plain stone. In the game, the runner hands out its own kind, which counts every look. */
class ListNode { constructor(public value = 0, public next: ListNode | null = null) {} }
const task = (fn: string) => MISSIONS.find((x) => x.twist?.task.fn === fn)!.twist!.task;
describe("tasks with changed rules", () => {
  const twists = MISSIONS.flatMap((x) => (x.twist ? [[x.slug, x.twist, (x.lesson ?? x.quest)!.task!] as const] : []));
  it.each(KINGDOMS.map((k) => k.slug))("exist in every level of %s", (land) => {
    const levels = missionsOf(findKingdom(land)!).filter((x) => !x.finale).map((x) => x.slug);
    expect(twists.map(([slug]) => slug)).toEqual(expect.arrayContaining(levels));
  });
  it.each(twists)("%s: the program learned before no longer fits", (_, { task: t, why, story }, old) => {
    // One test at a time, as in the game: after the first failure the old program might never end.
    expect(t.tests.some((x) => firstFail(`${old.answer}\nfunction ${t.fn}(...x) { return ${old.fn}(...x); }`, { ...t, tests: [x] }))).toBe(true);
    expect(t.hints.length).toBeGreaterThan(1); expect(why.length).toBeGreaterThan(40); expect(story.length).toBeGreaterThan(40);
    expect(t.brief).not.toBe(old.brief);
  });
  it.each(twists)("%s: the model agrees with trying everything", (_, { task: t }) => {
    let seed = 7; const r = (n: number) => { seed = (seed * 1664525 + 1013904223) % 4294967296; return Math.floor((seed / 4294967296) * n); };
    expect(SLOW[t.fn], `a slow answer to ${t.fn} in test-slow.ts`).toBeDefined();
    const [slow, make] = SLOW[t.fn], model = new Function("TrieNode", "ListNode", `${t.answer}\nreturn ${t.fn};`)(TrieNode, ListNode) as (...x: unknown[]) => unknown;
    const answer = (a: number[], x?: number) => resultOf(t, model(...argumentsOf(t, a, x)));
    for (let i = 0; i < 400; i++) { const [a, x] = make(r); expect([a, x, answer(a, x)]).toEqual([a, x, slow(a, x!)]); }
    for (const x of t.tests) if (sizeOf(x.list) <= 300) {
      const right = slow(Array.from({ length: sizeOf(x.list) }, (_, i) => valueAt(x.list, i)), x.target!);
      if (right !== undefined) expect(right, x.name).toBe(x.expected);
    }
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
    ["sharedStones", "let c = 0; for (let i = 0; i < t; i++) for (let j = t; j < a.length; j++) if (a[i] === a[j]) c++; return c;"],
    ["longestCalm", "let b = 0; for (let i = 0; i < a.length; i++) { let j = i; while (j + 1 < a.length && a[j] <= a[j + 1]) j++; b = Math.max(b, j - i + 1); } return b;"],
    ["widestFlicker", "let b = 0; for (let i = 0; i + t <= a.length; i++) { let hi = a[i], lo = a[i]; for (let j = i; j < i + t; j++) { hi = Math.max(hi, a[j]); lo = Math.min(lo, a[j]); } b = Math.max(b, hi - lo); } return b;"],
    ["wakeCaptain", "let b = -1; for (let i = a.length - 1; i >= 2; i--) if (a[i - 2] > a[i] - t) b = a[i]; return b;"],
    ["firstToFill", "const c = {}; let b = -1; for (let i = 0; i < a.length; i++) { const v = a[i]; c[v] = (c[v] ?? 0) + 1; if (b < 0 && c[v] === t) b = v; } return b;"],
    ["pairsOfWeight", "let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === t) c++; return c;"],
    ["goodStones", "let g = 0; for (let i = 0; i < a.length; i++) { let far = i; for (let j = i; j <= far && j < a.length; j++) far = Math.max(far, j + a[j]); if (far >= a.length - 1) g++; } return g;"],
    ["closeTwins", "let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] === a[j] && j - i <= t) c++; return c;"],
    ["signalsAround", "let s = 0; const n = a.length; for (let i = 0; i < n; i++) for (let k = 1; k < n; k++) if (a[(i + k) % n] > a[i]) { s += k; break; } return s;"],
    ["squareBanner", "let b = 0; for (let i = 0; i < a.length; i++) { let low = Infinity; for (let j = i; j < a.length; j++) { low = Math.min(low, a[j]); b = Math.max(b, Math.min(low, j - i + 1)); } } return b;"],
    ["longestDuet", "let b = 0; for (let i = 0; i < a.length; i++) { const s = new Set(); for (let j = i; j < a.length; j++) { s.add(a[j]); if (s.size > 2) break; b = Math.max(b, j - i + 1); } } return b;"],
  ])("%s: trying everything is right, but too slow", (fn, body) => { expect(firstFail(`function ${fn}(a, t) { ${body} }`, task(fn))?.verdict).toBe("slow"); });
});
