// The rules of Search Desert.
import { describe, expect, it } from "vitest";
import { badges, bury, createMission, halvingSteps, openTomb, type Mission } from "./search";
import { guideLine, lesson } from "./guide";

const mid = (m: Mission) => (m.lo + m.hi) >> 1;
const rightSide = (m: Mission) => (m.openings.at(-1)!.value < m.target ? "left" : "right");

function play(m: Mission, pick: (m: Mission) => number) {
  while (m.phase === "choose") {
    m = openTomb(m, pick(m));
    if (m.phase === "decide") m = bury(m, rightSide(m));
  }
  return m;
}

describe("Search Desert rules", () => {
  it("creates strictly increasing scrolls, and the same ones for the same seed", () => {
    const m = createMission(7);
    expect(m.values).toHaveLength(1000);
    expect(m.values.every((v, i) => i === 0 || v > m.values[i - 1])).toBe(true);
    expect(createMission(7)).toEqual(m);
    expect(m.values[m.targetIndex]).toBe(m.target);
  });

  it("can always be won by halving, for every position", () => {
    for (let i = 0; i < 1000; i++) expect(halvingSteps(1000, i)).toBeLessThanOrEqual(10);
    for (let seed = 0; seed < 300; seed++) {
      const m = play(createMission(seed), mid);
      expect(m.phase).toBe("won");
      expect(badges(m).every((b) => b.earned)).toBe(true);
    }
  });

  it("is always lost by walking tomb by tomb", () => {
    for (let seed = 0; seed < 300; seed++) {
      const m = play(createMission(seed), (s) => s.lo);
      expect(m.phase).toBe("lost");
      expect(m.torches).toBe(0);
      expect(m.openings).toHaveLength(10);
    }
  });

  it("charges a torch for burying the wrong side and keeps the range", () => {
    const opened = openTomb(createMission(3), 499);
    const wrong = bury(opened, rightSide(opened) === "left" ? "right" : "left");
    expect(wrong).toMatchObject({ torches: 8, phase: "decide", event: "wrong-side", lo: 0, hi: 999 });
    const fixed = bury(wrong, rightSide(wrong));
    expect(fixed.phase).toBe("choose");
    expect(fixed.targetIndex).toBeGreaterThanOrEqual(fixed.lo);
    expect(fixed.targetIndex).toBeLessThanOrEqual(fixed.hi);
  });

  it("ends the game when a wrong side uses the last torch", () => {
    let m = openTomb(createMission(3, 1000, 2), 499);
    m = bury(m, rightSide(m) === "left" ? "right" : "left");
    expect(m).toMatchObject({ phase: "lost", torches: 0 });
  });

  it("ignores moves that aren't allowed", () => {
    const m = createMission(3);
    expect(openTomb(m, -1)).toBe(m);
    expect(openTomb(m, 1000)).toBe(m);
    expect(bury(m, "left")).toBe(m);
    const opened = openTomb(m, 499);
    expect(openTomb(opened, 10)).toBe(opened);
  });

  it("explains a lopsided choice and gives a lesson at the end", () => {
    let m = openTomb(createMission(3), 0);
    m = bury(m, "left");
    expect(guideLine(m)).toContain("Only 1 tomb gone");
    expect(lesson(play(createMission(3), (s) => s.lo))).toContain("only sure to remove 1.");
    expect(lesson(play(createMission(3), mid))).toContain("binary search");
  });
});
