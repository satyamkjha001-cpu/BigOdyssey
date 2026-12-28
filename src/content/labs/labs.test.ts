// Every level has a complete lab, and its pictures come from an algorithm that gives the same answers as the real code.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { ALL_MISSIONS } from "@/content/curriculum";
import { findContent } from "@/content/missions";
import { argumentsOf, codeOf, resultOf, TrieNode } from "@/game/judge/nodes";
import { sizeOf, valueAt, type Task } from "@/game/judge/types";
import { filmOf, movesIn, placesOf, sceneOf } from "@/game/labs/film";
import { cursed, holeOf } from "@/game/labs/gaps";
import { checkInput, readField, textsOf } from "@/game/labs/input";
import type { Field, Input, Lab } from "@/game/labs/types";
import { LABS, findLab } from ".";

const levels = ALL_MISSIONS.filter((x) => !x.finale);
const taskOf = (slug: string) => { const c = findContent(slug)!; return (c.lesson ?? c.quest)!.task!; };
const written = (t: Task) => t.tests.map((x) => ({ list: Array.from({ length: sizeOf(x.list) }, (_, i) => valueAt(x.list, i)), target: x.target, expected: x.expected }));
/** Runs JavaScript with a time limit, so a broken program can't hang the tests. */
function solve(code: string, task: Task, [list, target]: Input): unknown {
  try { return resultOf(task, vm.runInNewContext(`${code};${task.fn}(...args)`, { args: argumentsOf(task, list, target), TrieNode }, { timeout: 1500 })); } catch (e) { return String(e); }
}
const NAMES = ["ada", "bo", "cy", "eva", "finn", "gus", "hana", "ivo", "jo", "maja"];
const TWIGS = ["a", "an", "ant", "at", "ten", "tent", "tea", "to", "ton", "root", "roots"];
let seed = 7;
const pick = (a: number, b: number) => { seed = (seed * 16807) % 2147483647; return a + (seed % (b - a + 1)); };
function invent(f: Field): number[] | number {
  if (f.kind === "number") return pick(f.low, Math.min(f.high, f.low + 40));
  if (f.kind === "letters") return Array.from({ length: pick(f.min, f.max) }, () => pick(1, 4));
  if (f.kind === "roads") { const seen = new Set<string>(), out: number[] = []; for (let i = pick(1, f.max); i > 0; i--) { const a = pick(0, f.towns - 1), b = pick(0, f.towns - 1), key = [a, b].sort().join(); if (a === b || seen.has(key)) continue; seen.add(key); out.push(a, b, ...(f.priced ? [pick(1, 20)] : [])); } return out; }
  if (f.kind === "words") return Array.from({ length: pick(f.min, f.max) }, () => codeOf(TWIGS[pick(0, TWIGS.length - 1)]));
  if (f.kind === "word" && f.low) return codeOf([...TWIGS[pick(0, TWIGS.length - 1)]].slice(0, 3).map((c) => (f.faded && !pick(0, 2) ? "?" : c)).join(""));
  if (f.kind === "word") return codeOf(NAMES[pick(0, NAMES.length - 1)]);
  if (f.kind === "tree") { const out: number[] = []; for (let i = 0, n = pick(1, f.max); i < n; i++) out.push(i && (out[(i - 1) >> 1] === -1 || pick(0, 4) === 0) ? -1 : f.words ? codeOf(NAMES[pick(0, NAMES.length - 1)]) : pick(f.low, Math.min(f.high, 30))); return out; }
  const out = Array.from({ length: pick(f.min, f.max) }, () => pick(f.low, Math.min(f.high, f.low + 30)));
  const made = f.unique ? [...new Set(out)] : out;
  return f.sorted ? made.sort((a, b) => a - b) : made;
}

it("covers every level, each with its own guard", () => {
  expect(LABS.map((x) => x.slug).sort()).toEqual(levels.map((x) => x.slug).sort());
  for (const f of ["name", "title", "ask"] as const) if (f !== "ask") expect(new Set(LABS.map((x) => x.guard[f])).size, f).toBe(LABS.length);
  expect(new Set(LABS.flatMap((x) => x.guard.says)).size).toBe(LABS.length * 3);
});

describe.each(LABS.map((x) => [x.slug, x] as const))("%s", (slug, lab: Lab) => {
  const content = findContent(slug)!, task = taskOf(slug), quest = !!content.quest;
  it("films a run that ends in the same answer as the code", () => {
    const small = written(task).filter((t) => t.list.length <= 15).map((t): Input => (t.target === undefined ? [t.list] : [t.list, t.target]));
    const wild = Array.from({ length: 60 }, () => lab.fields.map(invent)).map(([a, b]) => (b === undefined ? [a] : [a, b]) as Input);
    for (const input of [...lab.tries, lab.guard.dare.answer]) expect(checkInput(lab, textsOf(lab, input)), JSON.stringify(input)).toHaveProperty("run");
    let checked = 0;
    for (const input of [...lab.tries, lab.guard.dare.answer, ...small, ...wild]) {
      const r = checkInput(lab, textsOf(lab, input));
      if (!("run" in r)) continue;
      const asked = [...input[0]];
      while (lab.fields[0].kind === "tree" && asked.at(-1) === -1) asked.pop();
      expect(r.input[0], "reads back what it wrote").toEqual(asked);
      checked++;
      expect([JSON.stringify(input), r.run.answer]).toEqual([JSON.stringify(input), solve(task.answer, task, input)]);
      for (const s of r.run.shots) { expect(lab.plan[s.line], `line ${s.line}`).toBeDefined(); expect(s.text).not.toMatch(/undefined|NaN|null/); expect(JSON.stringify(s.panels)).not.toMatch(/undefined|NaN|"null"/); }
      expect(lab.tell(r.run.answer, r.input[0], r.input[1] ?? 0)).not.toMatch(/undefined|NaN|null/);
    }
    expect(checked).toBeGreaterThan(6);
  });
  it("uses every line of the plan somewhere", () => {
    const seen = new Set(lab.tries.flatMap((t) => filmOf(lab, t).shots.map((s) => s.line)));
    expect(lab.plan.map((_, i) => i).filter((i) => !seen.has(i))).toEqual([]);
  });
  it("has things to find, a fair duel and a dare that can be met", () => {
    const board = new Set(placesOf(sceneOf(lab)).map((p) => p.id));
    expect(board.size, "something to explore").toBeGreaterThan(1);
    expect(lab.hunts).toHaveLength(3);
    for (const h of lab.hunts) { expect(h.want.length).toBeGreaterThan(0); for (const w of h.want) expect(board.has(w), `${h.ask} ${w}`).toBe(true); }
    expect(lab.edges.length).toBeGreaterThanOrEqual(2); expect(lab.slips.length).toBeGreaterThanOrEqual(2); expect(lab.plan.length).toBeGreaterThanOrEqual(3);
    expect(movesIn(filmOf(lab, lab.tries[1]).shots).length, "moves in the duel").toBeGreaterThanOrEqual(3);
    const { dare } = lab.guard, meets = (i: Input) => { const r = filmOf(lab, i); return dare.done(i[0], i[1] ?? 0, r.shots, r.answer); };
    expect([meets(dare.answer), meets(lab.tries[1])], "dare").toEqual([true, false]);
  });
  it("breaks when a gap or the curse is wrong", () => {
    if (!quest) { expect(content.boss!.name).toBe(lab.guard.name); return; }
    expect(lab.gaps).toHaveLength(3);
    for (const g of lab.gaps) for (const s of ["javascript", "python"] as const) expect(holeOf(task, g, s).missing.trim(), g.hint).not.toBe("");
    const passes = (code: string) => written(task).every((t) => solve(code, task, [t.list, t.target]) === t.expected);
    expect(passes(task.answer)).toBe(true);
    expect(passes(cursed(task, lab.guard, "javascript")), "cursed JavaScript").toBe(false);
  });
});

it("spoils the Python answers too", () => {
  const jobs = LABS.filter((x) => findContent(x.slug)!.quest).flatMap((x) => { const t = taskOf(x.slug); return [{ slug: x.slug, fn: t.fn, code: cursed(t, x.guard, "python"), tests: t.tests.filter((w) => sizeOf(w.list) < 3000).map((w) => ({ args: t.chain ? [{ chain: w.list }, ...(w.target === undefined ? [] : [w.target])] : argumentsOf(t, w.list, w.target), gives: t.gives, expected: w.expected })) }]; });
  const run = `import sys,json,signal
def late(*a): raise TimeoutError()
signal.signal(signal.SIGALRM, late); sys.setrecursionlimit(3000); good=[]
class Node: pass
class TrieNode:
    def __init__(self): self.next, self.count, self.ends = {}, 0, 0
def real(v):
    if not isinstance(v, dict): return v
    if "chain" in v:
        all = [Node() for _ in v["chain"]]
        for i, n in enumerate(all): n.value, n.next = i, all[v["chain"][i]] if v["chain"][i] >= 0 else None
        return all[0] if all else None
    if "ends" in v:
        n = TrieNode(); n.next, n.count, n.ends = {c: real(x) for c, x in v["next"].items()}, v["count"], v["ends"]; return n
    n = Node(); n.value, n.left, n.right = v["value"], real(v["left"]), real(v["right"]); return n
def told(got, gives):
    if gives == "node": return -1 if got is None else got.value
    if gives != "list": return got
    out = []
    while got is not None and len(out) < 1000: out.append(str(got.value)); got = got.next
    return " -> ".join(out)
for j in json.load(sys.stdin):
    ok=True
    try:
        signal.setitimer(signal.ITIMER_REAL, 2); g={"TrieNode": TrieNode}; exec(j["code"], g)
        for t in j["tests"]: ok = ok and told(g[j["fn"]](*map(real, t["args"])), t.get("gives")) == t["expected"]
    except Exception: ok=False
    finally: signal.setitimer(signal.ITIMER_REAL, 0)
    if ok: good.append(j["slug"])
print(json.dumps(good))`;
  expect(JSON.parse(execFileSync("python3", ["-c", run], { input: JSON.stringify(jobs), encoding: "utf8" })), "curses that change nothing").toEqual([]);
}, 60000);

it("draws a different boss for every level", () => {
  const pictures = LABS.map((x) => createHash("sha1").update(readFileSync(`public/art/bosses/${findContent(x.slug)!.boss?.art ?? `levels/${x.slug}`}.webp`)).digest("hex"));
  expect(new Set(pictures).size).toBe(LABS.length);
});

it("reads brackets, signs and commands as a player types them", () => {
  const read = (slug: string, text: string) => readField(findLab(slug)!.fields[0], text);
  expect([read("matching-gates", "[ ( ) ]"), read("matching-gates", "[]"), read("war-room-sums", "12, 3 *"), read("plate-tower", "4, Take")]).toEqual([{ value: [2, 1, -1, -2] }, { value: [2, -2] }, { value: [12, 3, -2] }, { value: [4, 0] }]);
  for (const [slug, text] of [["matching-gates", "(x)"], ["matching-gates", ""], ["matching-gates", "1, -1"], ["war-room-sums", "2, 3, -1"], ["war-room-sums", "2, 3, /"], ["plate-tower", "4, 0"]]) expect(read(slug, text), text).toHaveProperty("error");
  expect(read("plate-tower", "4, 0")).toEqual({ error: "Write take instead of 0." });
});

it("explains bad input", () => {
  const find = findLab("scroll-of-halves")!, [list] = find.fields;
  for (const bad of ["", "3, 2", "1, two", "1.5, 2", "5, 99999999"]) expect(readField(list, bad)).toHaveProperty("error");
});
