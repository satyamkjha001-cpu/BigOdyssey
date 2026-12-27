// The quests' Python answers, run for real. A file of its own, so that it runs beside the other native tests.
import { describe, expect, it } from "vitest";
import { starterFor } from "@/game/judge/languages";
import type { Task } from "@/game/judge/types";
import { MISSIONS } from "@/content/missions";
import { runNative } from "./run-native";

const own = MISSIONS.flatMap((x) => [x.quest?.task, x.boss?.task]).filter((t): t is Task => !!t?.python);

describe.skipIf(process.platform !== "darwin").concurrent("quests as real programs", { timeout: 40_000 }, () => {
  it.each(own.map((t) => [t.fn, t] as const))("python accepts the model answer to %s", async (_, t) => {
    const r = await runNative("python", t, t.python!);
    expect(r.syntax).toBeUndefined();
    expect(r.tests.map((x) => [x.name, x.verdict])).toEqual(t.tests.map((x) => [x.name, "pass"]));
  });
  // Java and C++ get the same starting code from one template, so one task of each shape covers them all.
  const shapes = [...new Map(own.map((t) => [`${t.params.length} ${t.gives}`, t])).values()];
  it.each((["java", "cpp"] as const).flatMap((l) => shapes.map((t) => [l, t.fn, t] as const)))("%s can be written for %s", async (lang, _, t) => {
    const r = await runNative(lang, t, starterFor(t, lang).replace(/\n\s*\n\}/, "\n    return 0;\n}"));
    expect(r.syntax).toBeUndefined();
    expect(r.unavailable).toBeUndefined();
  });
});
