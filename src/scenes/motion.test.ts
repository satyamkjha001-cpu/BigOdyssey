// The hero can clear a stone, and never passes through one.
import { describe, expect, it } from "vitest";
import { BESIDE, FEEL, HERO, STONE, leapAt, leapTop, towards } from "./motion";

const FEET = [450, 450, 360, 450, 330, 390, 450, 350];
const stones = FEET.map((y, i) => ({ x: 340 + i * 280, y }));
const beside = (i: number) => ({ x: stones[i].x - BESIDE, y: stones[i].y });
const inside = (p: { x: number; y: number }) => stones.some((s) => Math.abs(p.x - s.x) < (HERO.w + STONE.w) / 2 && p.y > s.y - STONE.h && p.y - HERO.h < s.y);

describe("motion", () => {
  it("jumps high and far enough to cross a stone while walking", () => {
    expect(FEEL.jump ** 2 / (2 * FEEL.gravity)).toBeGreaterThan(STONE.h + 40);
    const above = (2 * Math.sqrt(FEEL.jump ** 2 - 2 * FEEL.gravity * STONE.h)) / FEEL.gravity;
    expect(above * FEEL.walk).toBeGreaterThan(STONE.w + HERO.w);
  });
  it("stands beside a stone, not inside it", () => stones.forEach((_, i) => expect(inside(beside(i))).toBe(false)));
  it("leaps between any two stones without touching one", () => {
    for (let a = 0; a < stones.length; a++) for (let b = 0; b < stones.length; b++) {
      if (a === b) continue;
      const top = leapTop(beside(a), beside(b), stones)!;
      for (let k = 0; k <= 1; k += 0.005) expect(inside(leapAt(beside(a), beside(b), top, k)), `${a} to ${b} at ${k}`).toBe(false);
      expect(leapAt(beside(a), beside(b), top, 1)).toEqual(beside(b));
    }
  });
  it("walks when nothing is in the way", () => expect(leapTop({ x: 110, y: 450 }, beside(0), stones)).toBeNull());
  it("changes speed gradually", () => { expect(towards(0, 280, 40)).toBe(40); expect(towards(270, 280, 40)).toBe(280); expect(towards(0, -280, 40)).toBe(-40); });
});
