// Pip has something to say everywhere, and never leaves a gap in a sentence.
import { describe, expect, it } from "vitest";
import { KINGDOMS, stagesOf, missionsOf } from "./curriculum";
import { arrivalLines, stageLines, welcomeLines } from "./guide";
import { MISSIONS, findContent } from "./missions";

const complete = (lines: string[]) => { expect(lines.length).toBeGreaterThan(0); for (const l of lines) expect(l).toMatch(/^[A-Z](?!.*(undefined|null|\s\s)).*[.!?"]$/); };

describe("Pip", () => {
  it("welcomes a new player by name", () => { const l = welcomeLines("Kael", "Array Kingdom"); complete(l); expect(l[0]).toContain("Hello, Kael!"); });
  it("introduces every land, open or not", () => KINGDOMS.forEach((k) => { complete(arrivalLines("Nyra", k, true)); complete(arrivalLines("Nyra", k, false)); expect(arrivalLines("Nyra", k, true)[0]).toContain(k.name); }));
  it("explains every stage of every playable mission", () => {
    const built = KINGDOMS.flatMap((k) => missionsOf(k)).filter((m) => m.built);
    expect(built).toHaveLength(Object.keys(MISSIONS).length);
    for (const m of built) for (const s of stagesOf(m)) complete(stageLines(s, "Kael", "Stone Field", findContent(m.slug)!));
  });
});
