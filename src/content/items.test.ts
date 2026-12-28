// Every level gives an item, and every final boss needs all items of its land.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { filmOf } from "@/game/labs/film";
import { holdsItem, missionLock, NO_PROGRESS, clearStage, type Progress } from "@/game/progress/progress";
import { ALL_MISSIONS, KINGDOMS, missionsOf, stagesOf } from "./curriculum";
import { ITEMS, itemOf, itemsOf, wardsOf } from "./items";
import { findLab } from "./labs";

const levels = ALL_MISSIONS.filter((x) => !x.finale);
describe("items", () => {
  it("gives exactly one to every ordinary level", () => { expect(ITEMS.map((x) => x.level)).toEqual(levels.map((x) => x.slug)); expect(levels).toHaveLength(88); });
  it("never uses a name, power, sign or ward twice", () => {
    for (const of of ["name", "power", "when", "ward"] as const) { const all = ITEMS.map((x) => x[of]); expect(all.filter((x, i) => all.indexOf(x) !== i), of).toEqual([]); }
  });
  it.each(KINGDOMS.map((k) => [k.slug, k] as const))("%s shows a different picture for each item", (_, k) => {
    const art = itemsOf(k).map((x) => { const f = `public/art/items/${x.level}.webp`; expect(existsSync(f), f).toBe(true); return readFileSync(f).toString("base64"); });
    expect(new Set(art).size).toBe(art.length);
  });
  it.each(KINGDOMS.map((k) => [k.slug, k] as const))("%s has a ward for each item, in another order", (_, k) => {
    const items = itemsOf(k), wards = wardsOf(k);
    expect(new Set(wards)).toEqual(new Set(items)); expect(wards).toHaveLength(items.length); expect(wards).not.toEqual(items);
  });
  it.each(ITEMS.map((x) => [x.level, x] as const))("%s gives an item that can break its ward", (level) => {
    const lab = findLab(level)!, input = lab.tries[1], run = filmOf(lab, input);
    expect(run.shots.length).toBeGreaterThan(0); expect(lab.tell(run.answer, input[0], input[1] ?? 0)).not.toMatch(/undefined|NaN|null/);
  });
  it("hides each final boss until every item of its land is won", () => {
    for (const k of KINGDOMS) {
      const boss = missionsOf(k).find((x) => x.finale)!; let p: Progress = NO_PROGRESS;
      for (const x of itemsOf(k)) {
        expect(missionLock(p, boss).open, `${boss.slug} before ${x.level}`).toBe(false); expect(holdsItem(p, x.level)).toBe(false);
        for (const s of stagesOf(ALL_MISSIONS.find((m) => m.slug === x.level)!)) p = clearStage(p, x.level, s);
        expect(holdsItem(p, x.level)).toBe(true);
      }
      const lock = missionLock(p, boss); expect(lock.open || lock.missions.length === 0, boss.slug).toBe(true);
    }
  });
  it("knows an item for every level, and none for a boss", () => { for (const x of ALL_MISSIONS) expect(!!itemOf(x.slug), x.slug).toBe(!x.finale); });
});
