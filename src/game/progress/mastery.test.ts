import { describe, expect, it } from "vitest";
import { MASTERY, TROUBLES, marked, need, nextSkill, planRound, proven, slips, troubled, troubleIn, type Marks, type Mastery, type Trouble } from "./mastery";

const ALL: Mastery[] = ["line", "next", "answer", "edge", "cost"], DAY = 86_400_000;
describe("mastery", () => {
  it("takes one right answer, or two in a row after a slip", () => {
    expect([undefined, "1", "0", "01", "011", "0111", "01110", "110"].map(proven)).toEqual([false, true, false, false, true, true, false, false]);
  });
  it("asks for what isn't proven, the shakiest first, and ends", () => {
    expect(nextSkill({ line: "1", next: "1", answer: "00", edge: "1" }, ALL)).toBe("answer");
    expect(nextSkill({ line: "1", next: "1", answer: "00", edge: "1" }, ALL, "answer")).toBe("cost");
    expect(nextSkill(Object.fromEntries(ALL.map((s) => [s, "1"])), ALL)).toBeNull();
  });
  it("can always be reached by answering right", () => {
    let m: Marks = Object.fromEntries(ALL.map((s) => [s, "000000"])), n = 0;
    for (let s = nextSkill(m, ALL); s; s = nextSkill(m, ALL)) { m = marked(m, s, true, 0); expect(++n).toBeLessThan(20); }
    expect(n).toBe(10);
  });
  it("brings back what slipped, and what is long ago", () => {
    const fresh: Marks = Object.fromEntries([...ALL, "bug"].map((s) => [s, "1"])), at = 100 * DAY;
    expect(need({ ...fresh, line: "011", at }, at)).toBeGreaterThan(need({ ...fresh, at }, at));
    expect(need({ ...fresh, at: at - 10 * DAY }, at)).toBeGreaterThan(need({ ...fresh, at }, at));
    const round = planRound({ calm: { ...fresh, at }, shaky: { ...fresh, edge: "00", at } }, at, 5);
    expect(round[0]).toEqual({ slug: "shaky", skill: "edge" });
    expect(round).toHaveLength(5); expect(round[1].slug).toBe("calm");
    expect(planRound({}, at, 5)).toEqual([]);
  });
  it("tells kinds of failed code apart", () => {
    const ok = { verdict: "pass" as const, path: [] }, walk = Array.from({ length: 40 }, (_, i) => i);
    expect(troubleIn([ok, ok, ok], 2)).toBeNull();
    expect(troubleIn([], 2)).toBeNull();
    expect(troubleIn([{ verdict: "wrong", path: [], got: "3" }], 2)).toBe("example");
    expect(troubleIn([ok, ok, { verdict: "wrong", path: [], got: "3" }], 2)).toBe("special");
    expect(troubleIn([ok, ok, { verdict: "error", path: [] }], 2)).toBe("special");
    expect(troubleIn([ok, ok, { verdict: "slow", path: walk }], 2)).toBe("slow");
    expect(troubleIn([{ verdict: "slow", path: walk.map(() => 4) }], 2)).toBe("stuck");
    expect(troubleIn([{ verdict: "endless", path: [] }], 2)).toBe("stuck");
    // Slips of the keyboard say nothing about the algorithm.
    expect(troubleIn([{ verdict: "error", path: [] }], 2)).toBeNull();
    expect(troubleIn([{ verdict: "wrong", path: [], got: "nothing" }], 2)).toBeNull();
  });
  it("asks first for what went wrong in the code, says why, and lets go after right answers", () => {
    const at = 100 * DAY, fresh: Marks = { ...Object.fromEntries(ALL.map((s) => [s, "1"])), at };
    for (const t of Object.keys(TROUBLES) as Trouble[]) {
      const { skill, why } = TROUBLES[t]; let m = troubled(troubled(fresh, t, at), t, at);
      expect(MASTERY[skill]).toBeDefined();
      expect(planRound({ calm: fresh, hard: m }, at, 5)[0]).toEqual({ slug: "hard", skill, why });
      m = marked(m, skill, false, at, true); expect(slips(m, skill)).toBe(3);
      expect(marked(m, skill, true, at).code![t]).toBe(2);
      m = marked(marked(m, skill, true, at, true), skill, true, at, true);
      expect(m.code![t]).toBe(0); expect(planRound({ hard: m }, at, 9).every((x) => !x.why)).toBe(true);
    }
  });
  it("brings back a level that has only failed code, and never makes its item harder to win", () => {
    const m = troubled({}, "slow", 5);
    expect(planRound({ hard: m }, 5, 5)).toEqual([{ slug: "hard", skill: "cost", why: TROUBLES.slow.why }]);
    const done: Marks = Object.fromEntries(ALL.map((s) => [s, "1"]));
    expect(nextSkill(troubled(done, "slow", 5), ALL)).toBeNull();
    expect(planRound({ hard: troubled(troubled(done, "hint", 5), "repair", 5) }, 5, 2).map((x) => x.skill)).toEqual(["bug", "line"]);
    let much = done; for (let i = 0; i < 20; i++) much = troubled(much, "hint", 5);
    expect(much.code!.hint).toBe(3);
  });
});
