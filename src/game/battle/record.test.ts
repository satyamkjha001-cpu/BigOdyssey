import { describe, expect, it } from "vitest";
import { findBattle } from "@/content/bosses";
import { ACTS, accuracy, advice, answered, isOpen, levelOf, newRecord, parseRecord, ran, reach, usedItem } from "./record";

const battle = findBattle("dark-guardian")!;
describe("battle record", () => {
  it("opens acts one after another and never closes them", () => {
    const r = reach(newRecord(), "practice");
    expect(isOpen(r, "code")).toBe(false);
    expect(reach(r, "understand")).toBe(r);
    expect(ACTS.filter((a) => isOpen(r, a))).toEqual(["story", "wards", "understand", "discover", "practice"]);
  });
  it("forgives a slip, and notices a struggle", () => {
    let r = newRecord();
    for (const ok of [true, false, true, true]) r = answered(r, "steps", ok);
    expect(levelOf(r, "steps")).toBe("mastered");
    r = answered(answered(r, "steps", false), "steps", false);
    expect(levelOf(r, "steps")).toBe("practise");
    expect(levelOf(r, "edge")).toBe("open");
    expect(accuracy(r)).toBe(50);
  });
  it("sends the player to the level that teaches the weak skill, once", () => {
    let r = answered(answered(newRecord(), "steps", false), "cost", false);
    expect(advice(battle, r)).toEqual([{ slug: "scroll-of-halves", skills: ["Reasoning step by step", "Time and space"] }]);
    r = answered(r, "steps", true);
    expect(advice(battle, newRecord())).toEqual([]);
  });
  it("sends the player to the level whose item was not recognised", () => {
    let r = usedItem(usedItem(newRecord(), "lost-package", false), "lost-package", true);
    expect(advice(battle, r)).toEqual([{ slug: "lost-package", skills: ["Knowing when to use its item"] }]);
    r = usedItem(r, "lost-package", false);
    expect(r.slips).toEqual(["lost-package"]);
    expect(parseRecord(JSON.stringify({ ...r, slips: ["lost-package", "gone", 7] }))).toEqual(r);
  });
  it("keeps the best run and counts failed ones", () => {
    let r = ran(newRecord(), false);
    r = ran(r, true, { size: 1000, steps: 14, limit: 24 });
    r = ran(r, true, { size: 1000, steps: 18, limit: 24 });
    expect([r.runs, r.failed, r.best?.steps]).toEqual([3, 1, 14]);
  });
  it("survives damaged saves", () => {
    for (const bad of [null, "", "{", "7", "[]", '{"reached":"moon","runs":-3,"skills":{"steps":{"right":"x"}}}']) expect(parseRecord(bad)).toMatchObject({ reached: "story", runs: 0 });
    const r = ran(reach(answered(newRecord(), "edge", true), "code"), true, { size: 9, steps: 4, limit: 24 });
    expect(parseRecord(JSON.stringify(r))).toEqual(r);
  });
});
