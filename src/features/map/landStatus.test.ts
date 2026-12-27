// The map always points at the right land.
import { describe, expect, it } from "vitest";
import { KINGDOMS, missionsOf, stagesOf } from "@/content/curriculum";
import { NO_PROGRESS, type Progress } from "@/game/progress/progress";
import { goalOf, landStatus, statusText } from "./landStatus";

const winning = (lands: number): Progress => ({ cleared: Object.fromEntries(KINGDOMS.slice(0, lands).flatMap(missionsOf).filter((m) => m.built).map((m) => [m.slug, [...stagesOf(m)]])) });

describe("the map", () => {
  it("sends a new player to the first land", () => {
    expect(goalOf(NO_PROGRESS)).toEqual({ land: KINGDOMS[0], playable: true });
    expect(statusText(landStatus(NO_PROGRESS, KINGDOMS[0]))).toBe("0 of 6 levels");
  });
  it("explains what a locked land is waiting for", () => {
    const s = landStatus(NO_PROGRESS, KINGDOMS[5]);
    expect(s.open).toBe(false);
    expect(s.before).toBe(KINGDOMS[4]);
    expect(s.goal).toBe(KINGDOMS[0].slug);
  });
  it("moves on when a land is won", () => {
    expect(goalOf(winning(1)).land).toBe(KINGDOMS[1]);
    expect(statusText(landStatus(winning(1), KINGDOMS[0]))).toBe("Seal won");
  });
  it("stays at the last land when the whole world is won", () => {
    expect(goalOf(winning(16))).toEqual({ land: KINGDOMS[15], playable: false });
    expect(statusText(landStatus(winning(16), KINGDOMS[15]))).toBe("Seal won");
  });
});
