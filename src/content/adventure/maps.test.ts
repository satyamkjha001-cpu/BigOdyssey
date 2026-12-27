// Every land has a map, every level a place on its road, and everything that moves has a picture.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KINGDOMS, missionsOf } from "@/content/curriculum";
import { ATMOSPHERES } from "@/content/atmosphere";

type Atlas = { frames: Record<string, unknown> };
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const props = (read("public/art/adventure/props.json") as Atlas).frames;

describe("adventure maps", () => {
  // Walkers have one frame for each step, such as porter-0.
  it.each(KINGDOMS.map((k) => [k.slug, k] as const))("%s", (slug, k) => {
    const map = read(`src/content/adventure/${slug}.json`) as { w: number; h: number; path: unknown[]; levels: { slug: string; x: number; y: number; foot: [number, number]; stop: number }[]; props: { sprite?: string; sprites?: string[] }[] };
    expect(map.levels.map((l) => l.slug).sort()).toEqual(missionsOf(k).map((m) => m.slug).sort());
    const places = (read(`public/art/adventure/${slug}/places.json`) as Atlas).frames;
    let before = -1;
    for (const m of missionsOf(k)) {
      const l = map.levels.find((x) => x.slug === m.slug)!;
      expect(places[l.slug], l.slug).toBeDefined();
      expect(places[`${l.slug}-lit`], l.slug).toBeDefined();
      expect(l.stop, `${l.slug} comes later on the road`).toBeGreaterThan(before);
      before = l.stop;
      for (const [v, top] of [[l.foot[0], map.w], [l.foot[1], map.h]]) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(top); }
    }
    for (const p of map.props) for (const s of [p.sprite, ...(p.sprites ?? [])]) if (s) expect(props[s] ?? props[`${s}-0`] ?? props[`${s}-1`], s).toBeDefined();
    for (const f of ["land", "places", "mask", "sky"]) expect(existsSync(`public/art/adventure/${slug}/${f}.webp`), f).toBe(true);
    expect(ATMOSPHERES[slug]).toBeDefined();
  });
});
