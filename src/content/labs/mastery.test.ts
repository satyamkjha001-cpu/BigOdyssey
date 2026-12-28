// Every level can be changed by hand, and can make fair exercises for every skill.
import { describe, expect, it } from "vitest";
import { findContent } from "@/content/missions";
import { filmOf, movesIn, placesOf } from "@/game/labs/film";
import { answerIn } from "@/game/labs/gaps";
import { makeDrill, skillsOf } from "@/game/labs/drill";
import { allChanges, alter, fromInput, goalsOf, handsOn, invent, oddInputs, shaped, tilesOf, wayTo } from "@/game/labs/shape";
import { LABS } from ".";

const dice = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
describe.each(LABS.map((x) => [x.slug, x] as const))("%s", (slug, lab) => {
  const c = findContent(slug)!, task = (c.lesson ?? c.quest)!.task!;
  it("changes in the player's hands", () => {
    const start = fromInput(lab, lab.tries[0]), all = allChanges(lab, start);
    expect(all.length, "possible changes").toBeGreaterThan(3);
    expect(wayTo(lab, start, (s) => s.run.answer !== start.run.answer)?.length, "a way to another result").toBeGreaterThan(0);
  });
  it("sets goals for the player's hands, and draws them", () => {
    const start = fromInput(lab, lab.tries[0]);
    expect(goalsOf(lab, start).length, "goals").toBeGreaterThan(1);
    const places = placesOf(handsOn(lab, start, 0)).map((p) => p.id), many = tilesOf(lab.fields[0], start.texts[0]);
    many.forEach((t, i) => { if (t !== "-") expect(places).toContain(`${lab.fields[0].kind === "roads" ? 1 : 0}:${i}`); });
  });
  it("really removes what it removes", () => {
    const start = fromInput(lab, lab.tries[0]), f = lab.fields[0], count = (s: string) => tilesOf(f, s).filter((t) => t !== "-").length;
    for (let i = 0; i < 20; i++) { const less = alter(lab, start, "remove", i); if (less) expect(count(less.texts[0])).toBeLessThan(count(start.texts[0])); }
  });
  it("invents new inputs", () => {
    const random = dice(5), made = Array.from({ length: 30 }, () => invent(lab, random, random()));
    for (const s of made) expect(shaped(lab, s.texts)!.run.answer).toBe(filmOf(lab, s.input).answer);
    expect(new Set(made.map((s) => s.texts.join("|"))).size).toBeGreaterThan(10);
    expect(oddInputs(lab).length, "edge cases").toBeGreaterThan(1);
  });
  it.each(skillsOf(lab))("asks fairly about: %s", (skill) => {
    const random = dice(11), seen = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const d = makeDrill(skill, lab, task, i % 2 ? "python" : "javascript", random, i / 12)!;
      expect(!!d, `${skill} ${i}`).toBe(true);
      const { ask } = d; seen.add(JSON.stringify([d.given, d.text, ask]));
      expect(ask.why).not.toMatch(/undefined|NaN/); expect(ask.why.length).toBeGreaterThan(3);
      if (ask.kind === "pick") { expect(new Set(ask.options).size).toBe(ask.options.length); expect(ask.options.length).toBeGreaterThan(1); }
      if (ask.kind === "tap") { const board = placesOf(d.panels!).map((p) => p.id); expect(board.length).toBeGreaterThan(1); for (const r of ask.right) expect(board).toContain(r); }
      if (ask.kind === "line") { const good = answerIn(task, i % 2 ? "python" : "javascript").split("\n"); expect(ask.code.split("\n")[ask.line]).not.toBe(good[ask.line]); }
      if ((skill === "answer" || skill === "edge") && ask.kind === "pick") expect(ask.options[ask.right]).toBe(String(d.run!.answer));
    }
    if (skill !== "bug") expect(seen.size, "different exercises").toBeGreaterThan(skill === "edge" ? 1 : 5);
  });
  it("has moves to predict in the visualizer", () => { expect(movesIn(filmOf(lab, lab.tries[0]).shots, 99).length).toBeGreaterThan(1); });
});
