// Every land brings all of its lessons, and no page brings the lessons of every land.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BATTLES } from "./bosses";
import { KINGDOMS, missionsOf } from "./curriculum";
import { LABS } from "./labs";
import { lessonsNow, loadLessons } from "./lessons";
import { MISSIONS } from "./missions";

describe("the lessons of a land", () => {
  it.each(KINGDOMS.map((k) => [k.slug, k] as const))("%s has exactly its own", async (slug, land) => {
    const own = missionsOf(land).filter((x) => x.built).map((x) => x.slug).sort(), mine = <T extends { slug: string }>(list: T[]) => list.filter((x) => own.includes(x.slug)).sort((a, b) => a.slug.localeCompare(b.slug));
    expect(lessonsNow(slug)).toBeUndefined();
    const { missions, labs, battle } = await loadLessons(slug);
    expect(missions.map((x) => x.slug).sort()).toEqual(own);
    expect(labs).toHaveLength(mine(LABS).length);
    for (const x of labs) expect(LABS, x.slug).toContain(x);
    for (const x of missions) if (x.slug !== battle.slug) expect(MISSIONS, x.slug).toContain(x);
    expect(BATTLES.find((b) => b.land === slug)).toBe(battle);
    expect(lessonsNow(slug)!.missions).toBe(missions);
  });
  it("is all that a page asks for", () => {
    const files = ["features", "game", "scenes"].flatMap((d) => readdirSync(`src/${d}`, { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test.")).map((f) => `src/${d}/${f}`));
    expect(files.length).toBeGreaterThan(80);
    // `import type` disappears in the build. Anything else would bring every land along.
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/^import (?!type ).*"@\/content\/(missions|labs|bosses)"/m);
  });
});
