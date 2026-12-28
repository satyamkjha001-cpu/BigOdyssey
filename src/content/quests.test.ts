// Every world is a real course, and every challenge has exactly the answer it claims.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { ALL_MISSIONS, KINGDOMS, bonusesOf, findMission, missionsOf, stagesOf } from "./curriculum";
import { MISSIONS } from "./missions";
import { achievementsOf } from "@/game/progress/achievements";
import { BONUS_XP, NO_PROGRESS, clearStage, isStageOpen, missionLock, missionXp, nextStage, parseProgress, totalXp, type Progress } from "@/game/progress/progress";

const quests = MISSIONS.flatMap((x) => (x.quest ? [[x.slug, x.quest] as const] : []));
const everything = ALL_MISSIONS.reduce((p, x) => [...stagesOf(x), ...bonusesOf(x)].reduce((q, s) => clearStage(q, x.slug, s), p), NO_PROGRESS as Progress);

describe("worlds", () => {
  it.each(KINGDOMS.map((k) => [k.name, k] as const))("%s has at least five levels that get harder", (_, k) => {
    const steps = missionsOf(k).map((x) => x.difficulty);
    expect(steps.length).toBeGreaterThanOrEqual(5);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect([steps[0], steps.at(-1)]).toEqual([1, 5]);
  });
  it("uses each function name once", () => {
    const names = MISSIONS.flatMap((x) => [x.lesson?.task.fn, x.quest?.task?.fn, x.twist?.task.fn, x.boss?.task.fn]).filter(Boolean);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("challenges", () => {
  it.each(quests)("%s has a worked example and fair questions", (_, { example, asks }) => {
    expect(example.length).toBeGreaterThanOrEqual(3);
    expect(example.some((f) => f.pause), "a question during the example").toBe(true);
    expect(asks.length).toBeGreaterThanOrEqual(3);
    for (const { pause } of example) if (pause) { expect(pause.options[pause.right]).toBeDefined(); expect(new Set(pause.options).size).toBe(pause.options.length); }
    for (const a of asks) {
      if (a.kind === "pick") { expect(a.options[a.right]).toBeDefined(); expect(new Set(a.options).size, a.ask).toBe(a.options.length); }
      if (a.kind === "line") expect(a.code.split("\n")[a.line]?.trim(), a.ask).toBeTruthy();
      if (a.kind === "order") {
        expect([...a.shown].sort((x, y) => x - y)).toEqual(a.steps.map((_, i) => i));
        expect(a.shown, "not already in order").not.toEqual(a.steps.map((_, i) => i));
      }
    }
  });
  it("prints what the predict questions say", () => {
    const found = quests.flatMap(([slug, q]) => q.asks.flatMap((a) => (a.kind === "pick" && a.format === "predict" ? [{ slug, code: a.code!, says: a.options[a.right] }] : [])));
    expect(found.length).toBeGreaterThan(20);
    const run = "import sys,json,io,contextlib\nout=[]\nfor c in json.load(sys.stdin):\n    b=io.StringIO()\n    with contextlib.redirect_stdout(b): exec(c,{})\n    out.append(b.getvalue().strip())\nprint(json.dumps(out))";
    const printed = JSON.parse(execFileSync("python3", ["-c", run], { input: JSON.stringify(found.map((f) => f.code)), encoding: "utf8" }));
    expect(found.map((f, i) => [f.slug, printed[i]])).toEqual(found.map((f) => [f.slug, f.says]));
  });
});

describe("playing a quest", () => {
  const info = findMission("mirror-lake")!;
  it("goes through the same seven stages as every other level", () => {
    expect(stagesOf(info)).toEqual(["story", "explore", "learn", "interact", "fill", "code", "boss"]);
    for (const x of ALL_MISSIONS) if (!x.finale) expect(stagesOf(x), x.slug).toEqual(stagesOf(info));
    expect(isStageOpen(NO_PROGRESS, info, "story")).toBe(true);
    expect(isStageOpen(NO_PROGRESS, info, "explore")).toBe(false);
    expect(nextStage(clearStage(NO_PROGRESS, info.slug, "story"), info)).toBe("explore");
  });
  it("adds bonuses on top, and keeps them in a save", () => {
    expect(totalXp(everything)).toBe(ALL_MISSIONS.reduce((n, x) => n + missionXp(x) + bonusesOf(x).reduce((m, b) => m + BONUS_XP[b], 0), 0));
    expect(parseProgress(JSON.stringify(everything))).toEqual(everything);
  });
  it("never locks a level again that was started before new ones came", () => {
    const old = parseProgress(JSON.stringify({ cleared: { "stone-king": ["boss"], "scroll-of-halves": ["explore"] } }));
    expect(missionLock(old, findMission("scroll-of-halves")!).open).toBe(true);
  });
  it("hands out achievements from the saved stages", () => {
    expect(achievementsOf(NO_PROGRESS).some((a) => a.done)).toBe(false);
    expect(achievementsOf(everything).every((a) => a.done)).toBe(true);
  });
});
