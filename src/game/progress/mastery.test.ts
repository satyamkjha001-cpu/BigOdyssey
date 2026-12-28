import { describe, expect, it } from "vitest";
import { marked, need, nextSkill, planRound, proven, type Marks, type Mastery } from "./mastery";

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
});
