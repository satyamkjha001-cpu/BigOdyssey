// The heroes and their pictures fit together.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_HERO, FRAMES, HEROES, POSE, heroSheet, isHeroId } from "./heroes";

describe("heroes", () => {
  it("offers two different heroes, each with a picture", () => {
    expect(HEROES).toHaveLength(2);
    expect(new Set(HEROES.map((h) => h.name)).size).toBe(2);
    for (const h of HEROES) expect(existsSync(`public${heroSheet(h.id)}`)).toBe(true);
  });
  it("accepts only real heroes from storage", () => {
    expect(isHeroId(DEFAULT_HERO)).toBe(true);
    for (const bad of [null, "", "dragon", 1]) expect(isHeroId(bad)).toBe(false);
  });
  it("only uses poses that exist in the picture", () => {
    for (const f of [...FRAMES.idle, ...FRAMES.walk, FRAMES.jump, FRAMES.token]) expect(f).toBeLessThan(POSE.count);
  });
});
