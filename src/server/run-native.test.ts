// Real programs in all three languages, including ones that try to escape the sandbox.
import { describe, expect, it } from "vitest";
import { explain } from "@/game/judge/explain";
import { starterFor } from "@/game/judge/languages";
import type { Task } from "@/game/judge/types";
import { MISSIONS } from "@/content/missions";
import { filled } from "@/game/lessons/filled";
import type { NativeLanguage } from "./programs";
import { runNative } from "./run-native";

const tasks = MISSIONS.flatMap((x) => [x.lesson?.task, x.quest?.task, x.boss?.task]).filter((t): t is Task => !!t);
/** Quests carry their own Python answer and are checked in run-native-quests.test.ts. */
const old = tasks.filter((t) => !t.python);
const task = (fn: string) => tasks.find((t) => t.fn === fn)!;
const LANGS: NativeLanguage[] = ["python", "java", "cpp"];

/** Correct Python and brace-language bodies. $ marks a read and # the size, which differ by language. */
const PY: Record<string, string> = {
  findTreasure: "    for i in range(len(r)):\n        if r[i] == x: return i\n    return -1",
  lastPosition: "    at = -1\n    for i, v in enumerate(r):\n        if v == x: at = i\n    return at",
  tallest: "    return max(r)",
  countRecords: "    best, c = float('-inf'), 0\n    for v in r:\n        if v > best: best, c = v, c + 1\n    return c",
  tallestPosition: "    at, best = -1, float('-inf')\n    for i, v in enumerate(r):\n        if v > best: at, best = i, v\n    return at",
  findScroll: "    lo, hi = 0, len(r) - 1\n    while lo <= hi:\n        m = (lo + hi) // 2\n        v = r[m]\n        if v == x: return m\n        if v < x: lo = m + 1\n        else: hi = m - 1\n    return -1",
  firstAtLeast: "    lo, hi = 0, len(r)\n    while lo < hi:\n        m = (lo + hi) // 2\n        if r[m] < x: lo = m + 1\n        else: hi = m\n    return lo",
  firstWell: "    lo, hi, first = 0, len(r) - 1, -1\n    while lo <= hi:\n        m = (lo + hi) // 2\n        v = r[m]\n        if v == x: first = m\n        if v < x: lo = m + 1\n        else: hi = m - 1\n    return first",
  countWells: "    from bisect import bisect_left, bisect_right\n    return bisect_right(r, x) - bisect_left(r, x)",
  findDune: "    lo, hi = 0, len(r) - 1\n    while lo <= hi:\n        m = (lo + hi) // 2\n        if r[m] == x: return m\n        if r[lo] <= r[m]:\n            if r[lo] <= x < r[m]: hi = m - 1\n            else: lo = m + 1\n        elif r[m] < x <= r[hi]: lo = m + 1\n        else: hi = m - 1\n    return -1",
  findBreak: "    lo, hi = 0, len(r) - 1\n    while lo < hi:\n        m = (lo + hi) // 2\n        if r[m] > r[hi]: lo = m + 1\n        else: hi = m\n    return lo",
  bestRation: "    lo, hi = 0, len(r) - 1\n    while lo < hi:\n        m = (lo + hi + 1) // 2\n        if r[m] >= x: lo = m\n        else: hi = m - 1\n    return lo",
  smallestBucket: "    lo, hi = 1, max(r)\n    while lo < hi:\n        m = (lo + hi) // 2\n        if sum((v + m - 1) // m for v in r) <= x: hi = m\n        else: lo = m + 1\n    return lo",
};
const BRACES: Record<string, string> = {
  findTreasure: "for (int i = 0; i < #; i++) if ($i$ == x) return i; return -1;",
  lastPosition: "for (int i = # - 1; i >= 0; i--) if ($i$ == x) return i; return -1;",
  tallest: "int b = $0$; for (int i = 1; i < #; i++) { int v = $i$; if (v > b) b = v; } return b;",
  countRecords: "int b = -1000000, c = 0; for (int i = 0; i < #; i++) { int v = $i$; if (v > b) { b = v; c++; } } return c;",
  tallestPosition: "int at = -1, b = -1000000; for (int i = 0; i < #; i++) { int v = $i$; if (v > b) { b = v; at = i; } } return at;",
  findScroll: "int lo = 0, hi = # - 1; while (lo <= hi) { int m = (lo + hi) / 2; int v = $m$; if (v == x) return m; if (v < x) lo = m + 1; else hi = m - 1; } return -1;",
  firstAtLeast: "int lo = 0, hi = #; while (lo < hi) { int m = (lo + hi) / 2; if ($m$ < x) lo = m + 1; else hi = m; } return lo;",
  firstWell: "int lo = 0, hi = # - 1, f = -1; while (lo <= hi) { int m = (lo + hi) / 2; int v = $m$; if (v == x) f = m; if (v < x) lo = m + 1; else hi = m - 1; } return f;",
  countWells: "int lo = 0, hi = #; while (lo < hi) { int m = (lo + hi) / 2; if ($m$ < x) lo = m + 1; else hi = m; } int a = lo; hi = #; while (lo < hi) { int m = (lo + hi) / 2; if ($m$ <= x) lo = m + 1; else hi = m; } return lo - a;",
  findDune: "int lo = 0, hi = # - 1; while (lo <= hi) { int m = (lo + hi) / 2; int v = $m$; if (v == x) return m; if ($lo$ <= v) { if ($lo$ <= x && x < v) hi = m - 1; else lo = m + 1; } else if (v < x && x <= $hi$) lo = m + 1; else hi = m - 1; } return -1;",
  findBreak: "int lo = 0, hi = # - 1; while (lo < hi) { int m = (lo + hi) / 2; if ($m$ > $hi$) lo = m + 1; else hi = m; } return lo;",
  bestRation: "int lo = 0, hi = # - 1; while (lo < hi) { int m = (lo + hi + 1) / 2; if ($m$ >= x) lo = m; else hi = m - 1; } return lo;",
  smallestBucket: "int lo = 1, hi = 1; for (int i = 0; i < #; i++) { int v = $i$; if (v > hi) hi = v; } while (lo < hi) { int m = (lo + hi) / 2, need = 0; for (int i = 0; i < #; i++) need += ($i$ + m - 1) / m; if (need <= x) hi = m; else lo = m + 1; } return lo;",
};
function wrap(t: Task, lang: NativeLanguage, body: string) {
  const two = t.params.length > 1;
  if (lang === "python") return `def ${t.fn}(r${two ? ", x" : ""}):\n${body}\n`;
  const filled = body.replace(/\$(\w+)\$/g, lang === "java" ? "r.get($1)" : "r[$1]").replace(/#/g, lang === "java" ? "r.length()" : "r.size()");
  return `${lang === "java" ? "static int" : "int"} ${t.fn}(Row${lang === "java" ? "" : "&"} r${two ? ", int x" : ""}) {\n${filled}\n}\n`;
}
const last = async (lang: NativeLanguage, t: Task, code: string) => {
  const r = await runNative(lang, t, code);
  expect(r.unavailable).toBeUndefined();
  return r.syntax ?? r.tests.at(-1)!;
};

describe.skipIf(process.platform !== "darwin").concurrent("Python, Java and C++", { timeout: 40_000 }, () => {
  const all = LANGS.flatMap((l) => old.map((t) => [l, t.fn] as const));
  it.each(all)("%s accepts a correct %s", async (lang, fn) => {
    const t = task(fn);
    const r = await runNative(lang, t, wrap(t, lang, (lang === "python" ? PY : BRACES)[fn]));
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => x.verdict)).toEqual(t.tests.map(() => "pass"));
  });
  const puzzles = LANGS.flatMap((l) => MISSIONS.flatMap((x) => (x.lesson ? filled(x.lesson, l).map((f) => [l, x.lesson!.trace.name, f.label, f, x.lesson!.task] as const) : [])));
  it.each(puzzles)("%s %s with %s", async (lang, _name, _label, f, t) => {
    const r = await runNative(lang, t, f.code);
    // Every choice must compile: a wrong line is a wrong idea, never a typo.
    expect(r.syntax, f.code).toBeUndefined();
    expect(r.tests.every((x) => x.verdict === "pass"), f.code).toBe(!f.wrong);
  });
  it.each(LANGS)("%s times out one-by-one search at exactly the same step", async (lang) => {
    const t = task("findScroll");
    const r = await runNative(lang, t, starterFor(t, lang));
    expect(r.tests.map((x) => [x.verdict, x.steps])).toEqual([["pass", 9], ["pass", 1], ["pass", 500], ["pass", 4], ["slow", 1000]]);
    expect(explain(r.tests[4])).toContain("removed half");
  });
  it.each(LANGS)("%s stops an endless loop", async (lang) => {
    const t = task("findTreasure");
    expect(await last(lang, t, wrap(t, lang, lang === "python" ? "    while True: pass" : "int i = 0; while (i < 1) { if (x == 12345) i++; } return 0;"))).toMatchObject({ verdict: "endless" });
  });
  it("points at the right line for broken code", async () => {
    const t = task("findTreasure");
    expect(await last("python", t, "def findTreasure(s, t):\n    if s[0] == t\n        return 0\n")).toMatch(/^Line 2: /);
    expect(await last("java", t, "static int findTreasure(Row s, int t) {\n    return 1\n}")).toMatch(/^Line 2: .*;/);
    expect(await last("cpp", t, "int findTreasure(Row& s, int t) {\n    return oops;\n}")).toMatch(/^Line 2: .*oops/);
    expect(await last("cpp", t, "int other() { return 1; }")).toContain("findTreasure is missing");
  });
  it("explains mistakes made while running", async () => {
    const t = task("findTreasure");
    expect(await last("python", t, "def findTreasure(s, t):\n    print('hello')\n")).toMatchObject({ verdict: "wrong", got: "nothing" });
    expect(await last("python", t, "def findTreasure(s, t):\n    return s[99]\n")).toMatchObject({ verdict: "error", message: "IndexError: Index 99 is outside this row of 8 (line 2)" });
    expect(await last("java", t, "static int findTreasure(Row s, int t) {\n    return s.get(99);\n}")).toMatchObject({ verdict: "error", message: expect.stringContaining("(line 2)") });
    expect(await last("cpp", t, "int findTreasure(Row& s, int t) { return s[-1]; }")).toMatchObject({ verdict: "error", message: expect.stringContaining("Index -1") });
    expect(await last("cpp", t, "int findTreasure(Row& s, int t) { volatile int a[1000]; a[0] = t; return findTreasure(s, t + 1) + a[0]; }")).toMatchObject({ verdict: "error" });
  });
  it("keeps programs away from files, the network and other programs", async () => {
    const t = task("findTreasure");
    const attempt = (line: string) => last("python", t, `import os, socket, subprocess\ndef findTreasure(s, t):\n    ${line}\n    return -99\n`);
    for (const line of [`os.listdir(${JSON.stringify(process.cwd())})`, "open('/private/tmp/big-odyssey-escape', 'w')", "subprocess.run(['/bin/ls'])", "socket.create_connection(('127.0.0.1', 9), 1)"])
      expect(await attempt(line), line).toMatchObject({ verdict: "error", message: expect.stringMatching(/PermissionError|BlockingIOError|Operation not permitted/) });
  });
});
