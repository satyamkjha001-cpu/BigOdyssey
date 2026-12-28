// Lands, stories, map places, locks and XP fit together.
import { describe, expect, it } from "vitest";
import { ALL_MISSIONS, KINGDOMS, findMission, missionsOf, stagesOf, type Stage } from "./curriculum";
import { MISSIONS, findContent } from "@/content/missions";
import { LANGUAGES } from "@/game/judge/languages";
import { codeIn } from "@/game/lessons/trace-code";
import map from "./map.json";
import { STORIES } from "./stories";
import { movesOf } from "@/game/lessons/trace";
import { NO_PROGRESS, clearStage, isKingdomComplete, isKingdomOpen, isMissionCleared, missionLock, nextStage, parseProgress, prerequisites, totalXp, missionXp, type Progress } from "@/game/progress/progress";

const clearMission = (p: Progress, slug: string) => stagesOf(findMission(slug)!).reduce((q, s) => clearStage(q, slug, s), p);
const before = (slug: string, seen = new Set<string>()): Set<string> => {
  for (const x of prerequisites(findMission(slug)!)) if (!seen.has(x.slug)) { seen.add(x.slug); before(x.slug, seen); }
  return seen;
};

describe("curriculum", () => {
  it("has sixteen lands, unique missions and real prerequisites", () => {
    expect(KINGDOMS).toHaveLength(16);
    expect(new Set(ALL_MISSIONS.map((x) => x.slug)).size).toBe(ALL_MISSIONS.length);
    for (const x of ALL_MISSIONS) for (const r of x.requires ?? []) expect(findMission(r), r).toBeDefined();
  });
  it("gives every land its own story, seal and place on both maps", () => {
    const slugs = KINGDOMS.map((k) => k.slug);
    expect(Object.keys(STORIES)).toEqual(slugs);
    expect(new Set(slugs.map((s) => STORIES[s].seal)).size).toBe(slugs.length);
    for (const chart of [map.wide, map.tall]) {
      expect(Object.keys(chart.spots)).toEqual(slugs);
    }
  });
  it("has content for exactly the built missions", () => {
    expect(MISSIONS.map((x) => x.slug).sort()).toEqual(ALL_MISSIONS.filter((x) => x.built).map((x) => x.slug).sort());
    for (const x of ALL_MISSIONS) {
      const c = findContent(x.slug)!;
      expect([x.slug, !!c.lesson, !!c.quest, !!c.quest?.task, !!c.tale && !!c.idea, !!c.boss]).toEqual([x.slug, !x.finale && !x.quest, !!x.quest, !!x.quest, !x.finale, !x.quest]);
    }
  });
  it("never needs a mission that needs it back", () => {
    for (const x of ALL_MISSIONS) expect(before(x.slug).has(x.slug), x.slug).toBe(false);
  });
  it("puts every recursion mission before backtracking", () => {
    for (const slug of ["pack-the-bag", "climbing-orders", "ice-maze"])
      for (const r of ["last-echo", "echo-chain", "two-paths"]) expect(before(slug).has(r)).toBe(true);
  });
});

describe("progress", () => {
  it("opens only the first mission at the start", () => {
    expect(ALL_MISSIONS.filter((x) => missionLock(NO_PROGRESS, x).open).map((x) => x.slug)).toEqual(["lost-treasure"]);
  });
  it("unlocks step by step, then the next kingdom", () => {
    const [array, search] = KINGDOMS;
    let p = clearMission(NO_PROGRESS, "lost-treasure");
    expect(missionLock(p, findMission("tallest-tower")!).open).toBe(true);
    expect(missionLock(p, findMission("stone-king")!)).toMatchObject({ open: false, missions: [{ slug: "tallest-tower" }, { slug: "mirror-lake" }, { slug: "moving-window" }, { slug: "toll-road" }] });
    expect(missionLock({ cleared: { "toll-road": ["veteran"] } }, findMission("stone-king")!)).toMatchObject({ open: false });
    for (const slug of ["tallest-tower", "mirror-lake", "moving-window", "toll-road"]) p = clearMission(p, slug);
    expect(isKingdomOpen(p, search)).toBe(false);
    p = clearMission(p, "stone-king");
    expect(isKingdomComplete(p, array)).toBe(true);
    expect(missionLock(p, findMission("missing-number")!).open).toBe(true);
    expect(isKingdomOpen(p, KINGDOMS[2])).toBe(false);
  });
  it("counts each stage's XP once and follows the stage order", () => {
    const info = findMission("lost-treasure")!;
    let p = clearStage(clearStage(NO_PROGRESS, info.slug, "story"), info.slug, "explore");
    expect(clearStage(p, info.slug, "explore")).toBe(p);
    expect(nextStage(p, info)).toBe("learn");
    p = clearMission(p, info.slug);
    expect(isMissionCleared(p, info)).toBe(true);
    expect(nextStage(p, info)).toBeNull();
    expect(totalXp(p)).toBe(missionXp(info));
  });
  it("keeps older saves complete, and never locks what they had opened", () => {
    const old = { cleared: { "lost-treasure": ["explore", "learn", "interact", "visualise", "code", "boss"], "tallest-tower": ["explore", "visualise"] } };
    const p = parseProgress(JSON.stringify(old));
    expect(isMissionCleared(p, findMission("lost-treasure")!)).toBe(true);
    expect(p.cleared["tallest-tower"]).toEqual(["story", "explore"]);
    const quests = parseProgress(JSON.stringify({ cleared: { "mirror-lake": ["story", "learn", "example", "challenge", "code"], "new-bridge": ["story", "learn", "example", "challenge"], "moving-window": ["story", "learn"] } }));
    expect(isMissionCleared(quests, findMission("mirror-lake")!)).toBe(false);
    expect(quests.cleared["mirror-lake"]).toEqual(["story", "learn", "fill", "code", "veteran"]);
    expect(quests.cleared["new-bridge"]).toContain("veteran");
    expect(quests.cleared["moving-window"]).not.toContain("veteran");
    expect(missionLock(parseProgress(JSON.stringify({ cleared: { "lost-treasure": ["explore", "learn", "interact", "visualise", "code", "boss"] } })), findMission("tallest-tower")!).open).toBe(true);
    expect(parseProgress(JSON.stringify(quests))).toEqual(quests);
  });
  it("survives damaged or outdated saves", () => {
    for (const bad of [null, "", "{", "null", "[]", '{"cleared":{"lost-treasure":5}}']) expect(parseProgress(bad)).toEqual(NO_PROGRESS);
    expect(parseProgress(JSON.stringify({ cleared: { gone: ["code"], "lost-treasure": ["explore", "dance"] } }))).toEqual({ cleared: { "lost-treasure": ["story", "explore"] as Stage[] } });
  });
});

it("asks the player to visit each position once, in order", () => {
  const visits = (slug: string) => movesOf(findContent(slug)!.lesson!.trace).map((s) => s.i);
  expect(visits("lost-treasure")).toEqual([0, 1, 2, 3, 4, 5]);
  expect(visits("tallest-tower")).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
});

it("keeps every quiz answer and walkthrough consistent", () => {
  for (const { lesson } of MISSIONS) {
    if (!lesson) continue;
    for (const q of lesson.quiz) expect(q.options[q.right]).toBeDefined();
    for (const l of LANGUAGES) for (const s of lesson.trace.steps) expect(codeIn(lesson.trace, l).code[codeIn(lesson.trace, l).lineOf(s.line)], l).toBeDefined();
    expect(lesson.trace.steps.at(-1)!.found).toBe(lesson.task.tests[0].expected === 31 ? 5 : lesson.task.tests[0].expected);
  }
  expect(missionsOf(KINGDOMS[0]).at(-1)!.finale).toBe(true);
});
