import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALL_MISSIONS, KINGDOMS, STAGES } from "@/content/curriculum";
import { LAND_SCENES, LEVEL_SCENES, sceneFor, STAGE_MODES } from "@/content/presentation";
import { LOCALS } from "@/content/stories";
import { after, BESIDE_BOSS, fitPosition, fitSize, POSITIONS, present, roomFor, type GameEvent, type Phase } from "./presentation";

const scene = sceneFor("stack-fortress", "plate-tower");
describe("the interface controller", () => {
  it("follows what happens in the game", () => {
    const walk = (events: GameEvent[]) => events.reduce<Phase>(after, "world");
    expect(walk([])).toBe("world");
    expect(walk(["open"])).toBe("working");
    expect(walk(["open", "run"])).toBe("running");
    expect(walk(["open", "run", "fail"])).toBe("trouble");
    expect(walk(["open", "run", "fail", "run", "pass"])).toBe("won");
    expect(walk(["open", "run", "close"]), "a run can't be left half way").toBe("running");
    expect(walk(["open", "run", "pass", "open"])).toBe("working");
    expect(walk(["open", "close"])).toBe("world");
  });
  it("shows the world first, hides the editor while code runs, and brings it back after a failure", () => {
    const at = (phase: Phase) => present({ scene, phase, room: "desktop" });
    expect(at("world")).toMatchObject({ mode: "cinematic", editorVisible: false, environmentVisible: true, dialogueVisible: true });
    expect(at("working")).toMatchObject({ mode: "integrated-coding", editorVisible: true, environmentVisible: true, editorPosition: "side" });
    expect(at("running")).toMatchObject({ mode: "visualization", editorVisible: false, visualizerVisible: true });
    expect(at("trouble")).toMatchObject({ editorVisible: true, dialogueVisible: true });
    expect(at("won")).toMatchObject({ editorVisible: false, environmentVisible: true });
    expect(present({ scene, phase: "working", room: "desktop", boss: true }).mode).toBe("boss-battle");
  });
  it("makes room on small screens, and keeps the player's wish on large ones", () => {
    expect([roomFor(375, 812), roomFor(812, 375), roomFor(768, 1024), roomFor(1280, 800)]).toEqual(["phone", "phone", "tablet", "desktop"]);
    for (const wish of POSITIONS.desktop) {
      expect(fitPosition(wish, "phone")).toBe("fullscreen");
      expect(POSITIONS.tablet).toContain(fitPosition(wish, "tablet"));
      expect(present({ scene, phase: "working", room: "desktop", wish }).editorPosition).toBe(wish);
    }
    expect(present({ scene, phase: "working", room: "desktop", wish: "fullscreen" }).environmentVisible).toBe(false);
    expect([fitSize(5), fitSize(99), fitSize(NaN)]).toEqual([35, 75, 55]);
  });
});
describe("in front of a final boss", () => {
  it("never lets the editor lie over the fighters, whatever the player chose elsewhere", () => {
    for (const wish of POSITIONS.desktop) {
      expect(BESIDE_BOSS).toContain(present({ scene, phase: "working", room: "desktop", wish, only: BESIDE_BOSS }).editorPosition);
      expect(fitPosition(wish, "tablet", BESIDE_BOSS)).toBe("bottom");
      expect(fitPosition(wish, "phone", BESIDE_BOSS), "a phone shows the fighters in a strip above").toBe("fullscreen");
    }
  });
});
describe("its configuration", () => {
  it("has somebody with a picture to ask for help in every land", () => {
    expect(Object.keys(LOCALS).sort()).toEqual(KINGDOMS.map((k) => k.slug).sort());
    for (const land of Object.keys(LOCALS)) expect(existsSync(`public/art/locals/${land}.webp`), land).toBe(true);
  });
  it("covers every land and only real levels", () => {
    expect(Object.keys(LAND_SCENES).sort()).toEqual(KINGDOMS.map((k) => k.slug).sort());
    for (const slug of Object.keys(LEVEL_SCENES)) expect(ALL_MISSIONS.some((x) => x.slug === slug), slug).toBe(true);
    expect(Object.keys(STAGE_MODES).sort()).toEqual([...STAGES].sort());
  });
  it("uses every kind of arrangement and device somewhere", () => {
    const all = Object.values(LAND_SCENES);
    expect(new Set(all.map((s) => s.editorPosition)).size).toBe(5);
    expect(new Set(all.map((s) => s.device.kind)).size).toBe(5);
    expect(new Set(all.map((s) => s.device.name)).size).toBe(all.length);
    for (const s of all) expect(fitSize(s.size)).toBe(s.size);
  });
});
