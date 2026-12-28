// Every final boss is a fair fight: its film runs the real algorithm, its questions have answers, and its art exists.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KINGDOMS, findMission, kingdomOf, missionsOf } from "@/content/curriculum";
import { argumentsOf, resultOf, TrieNode } from "@/game/judge/nodes";
import { sizeOf } from "@/game/judge/types";
import type { Ask } from "@/game/lessons/asks";
import type { Input, Picture } from "@/game/battle/picture";
import { BATTLES, SKILLS, findBattle } from ".";

const all = BATTLES.map((b) => [b.slug, b] as const);
const fits = ({ items, links = [], zones = [], words = [] }: Picture) => {
  const ids = [...items, ...zones, ...links, ...words.map((w) => ({ id: `word-${w.id}` }))].map((x) => x.id), there = new Set(items.map((x) => x.id));
  expect(new Set(ids).size, ids.join()).toBe(ids.length);
  for (const l of links) expect(there.has(l.a) && there.has(l.b), `${l.id}: ${l.a} to ${l.b}`).toBe(true);
  for (const x of [...items, ...words]) { expect(x.x, x.id).toBeGreaterThanOrEqual(0); expect(x.x, x.id).toBeLessThanOrEqual(100); expect(x.y, x.id).toBeGreaterThanOrEqual(0); expect(x.y, x.id).toBeLessThanOrEqual(50); }
  for (const z of zones) { expect(z.x).toBeGreaterThanOrEqual(-0.01); expect(z.x + z.w).toBeLessThanOrEqual(100.01); expect(z.y + z.h).toBeLessThanOrEqual(50); }
  return new Set([...there, ...zones.map((z) => z.id)]);
};

describe("final bosses", () => {
  it("guards the end of every land", () => {
    expect(BATTLES.map((b) => b.land)).toEqual(KINGDOMS.map((k) => k.slug));
    for (const k of KINGDOMS) { const last = missionsOf(k).at(-1)!; expect(last.finale, k.name).toBe(true); expect(findBattle(last.slug)?.land).toBe(k.slug); expect(findBattle(last.slug)?.name).toBe(last.name.replace("The Final Odyssey", "The Keeper")); }
  });
  it("gives every boss its own name, look, taunt and function", () => {
    for (const of of [(b: (typeof BATTLES)[number]) => b.name, (b: (typeof BATTLES)[number]) => b.art, (b: (typeof BATTLES)[number]) => b.taunt, (b: (typeof BATTLES)[number]) => b.task.fn, (b: (typeof BATTLES)[number]) => b.defence.name]) expect(new Set(BATTLES.map(of)).size).toBe(16);
  });
  it.each(all)("%s films the real algorithm", (_, b) => {
    const answer = new Function("TrieNode", `${b.task.answer}\nreturn ${b.task.fn};`)(TrieNode) as (...inputs: unknown[]) => unknown;
    const small: Input[] = [b.sample, b.drill, ...b.task.tests.filter((t) => sizeOf(t.list) <= (b.slug === "endless-echo" ? 3 : 12) && Array.isArray(t.list)).map((t) => ({ list: t.list as number[], target: t.target }))];
    for (const input of small) {
      const steps = b.run(input), say = JSON.stringify(input);
      expect(steps.at(-1)!.result, say).toBe(resultOf(b.task, answer(...argumentsOf(b.task, input.list, input.target))));
      expect(steps.slice(0, -1).every((s) => s.result === undefined), say).toBe(true);
      steps.forEach((s, i) => {
        const there = fits(s.picture);
        expect(s.say).not.toMatch(/undefined|NaN|Infinity|null/);
        if (i) expect(s.ops).toBeGreaterThanOrEqual(steps[i - 1].ops);
        if (s.line !== undefined) expect(b.plan[s.line], say).toBeDefined();
        if (!s.ask) return;
        expect(`${s.ask.q} ${s.ask.no}`).not.toMatch(/undefined|NaN|Infinity|null/);
        if ("pick" in s.ask) { expect(s.ask.pick.length).toBeGreaterThan(0); expect(s.ask.pick.some((p) => there.has(p)), `${say} step ${i}: ${s.ask.pick}`).toBe(true); }
        else { expect(new Set(s.ask.options).size, `${say} ${s.ask.options}`).toBe(s.ask.options.length); expect(s.ask.options.every((o) => o !== undefined && !/undefined|NaN|Infinity/.test(o)), `${say} ${s.ask.options}`).toBe(true); }
      });
      fits(b.look(input, []));
      if (input.list.length) fits(b.look(input, [0, input.list.length - 1, 0]));
    }
  });
  it.each(all)("%s asks enough while practising, in a film that isn't too long", (_, b) => {
    expect(b.run(b.drill).filter((s) => s.ask).length).toBeGreaterThanOrEqual(3);
    expect(b.run(b.sample).length).toBeLessThanOrEqual(30);
    expect(b.drill).not.toEqual(b.sample);
    expect(b.understand.asks.length * b.practice.length * b.costs.length).toBeGreaterThan(0);
    expect(b.task.hints.length).toBeGreaterThanOrEqual(3);
  });
  it.each(all)("%s has fair questions", (_, b) => {
    const asks: Ask[] = [...b.understand.asks, b.choose, ...b.practice, b.edge, ...b.costs];
    for (const a of asks) {
      if (a.kind === "pick") { expect(a.options[a.right]).toBeDefined(); expect(new Set(a.options).size).toBe(a.options.length); }
      if (a.kind === "line") expect(a.code.split("\n")[a.line]?.trim()).toBeTruthy();
      if (a.kind === "order") { expect([...a.shown].sort((x, y) => x - y)).toEqual(a.steps.map((_, i) => i)); expect(a.shown).not.toEqual(a.steps.map((_, i) => i)); }
    }
  });
  it.each(all)("%s sends players back to a level of its own land", (_, b) => {
    for (const s of Object.keys(SKILLS) as (keyof typeof SKILLS)[]) expect(kingdomOf(b.revise[s]).slug, `${s}: ${b.revise[s]}`).toBe(b.land);
    expect(findMission(b.slug)).toBeDefined();
  });
  it.each(all)("%s compares a slow way with a faster or lighter one", (_, b) => {
    const [slow, fast] = b.ways;
    if (slow.time !== fast.time) expect(fast.steps(64)).toBeLessThan(slow.steps(64)); else expect(fast.space).not.toBe(slow.space);
  });
  it.each(all)("%s has its picture", (_, b) => expect(existsSync(`public/art/bosses/${b.art}.webp`)).toBe(true));
});
