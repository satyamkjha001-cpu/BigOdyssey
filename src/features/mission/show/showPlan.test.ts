// The full-screen show points at the right box for every playable task.
import { describe, expect, it } from "vitest";
import { MISSIONS } from "@/content/missions";
import type { TestResult } from "@/game/judge/types";
import { cheerFor, lengthOf, momentAt, prizeAt } from "./showPlan";

const result = (size: number, path: number[], extra: Partial<TestResult> = {}): TestResult => ({ name: "", size, limit: 100, verdict: "pass", steps: path.length, path, expected: 0, ...extra });

describe("the full-screen show", () => {
  it("puts the prize where the answer really is", () => {
    for (const m of MISSIONS) for (const task of [m.lesson?.task, m.quest?.task, m.boss?.task]) for (const test of task?.tests ?? []) {
      const size = Array.isArray(test.list) ? test.list.length : test.list.n;
      const at = prizeAt(task!, test, result(size, []));
      if (at === null) continue;
      expect(at, test.name).toBeGreaterThanOrEqual(0);
      expect(at, test.name).toBeLessThan(size);
      if (task!.gives === "value") expect((test.list as number[])[at]).toBe(test.expected);
      else expect(at).toBe(test.expected);
    }
  });
  it("cheers for a missing treasure too", () => {
    const { task } = MISSIONS[0].lesson!;
    expect(cheerFor(task, task.tests[3], result(3, [0, 1, 2]))).toBe("Right, it isn't here!");
    expect(cheerFor(task, task.tests[0], result(8, [0, 1]))).toBe("Found at index 5!");
  });
  it("reads the boxes in the order the code did", () => {
    const test = MISSIONS[0].lesson!.task.tests[0], r = result(8, [0, 1, 2, 3, 4, 5]);
    expect(momentAt(test, r, 0)).toEqual({ at: 0, value: 14, seen: [0] });
    expect(momentAt(test, r, 1).at).toBe(5);
    expect(momentAt(test, result(0, []), 0.5).at).toBeNull();
  });
  it("never takes longer than four seconds a test", () => { for (const steps of [0, 5, 300, 1000]) expect(lengthOf(result(1000, [], { steps }))).toBeLessThan(4000); });
});
