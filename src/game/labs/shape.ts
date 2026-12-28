// Changing a lab's structure by hand: tiles, tree nodes and roads. Works on the text of the boxes, so every change is checked like typed input.
import { bag, chain, net, row, tree, type Panel, type Tone } from "@/game/lessons/frames";
import type { Field, Input, Lab } from "./types";
import { sceneOf, type Run } from "./film";
import { checkInput, textsOf } from "./input";

export type Shaped = { texts: string[]; input: Input; run: Run };
type Random = () => number;
/** Reads the boxes. Null when the lab can't run them. */
export function shaped(lab: Lab, texts: string[]): Shaped | null {
  const r = checkInput(lab, texts);
  return "run" in r ? { texts, input: r.input, run: r.run } : null;
}
export const fromInput = (lab: Lab, input: Input) => shaped(lab, textsOf(lab, input))!;

const close = (f: Field) => f.kind === "letters" || (f.kind === "numbers" && !!f.tight);
/** The tiles of the first box: one for each number, letter, word, place in a tree or road. */
export const tilesOf = (f: Field, text: string) => (close(f) ? [...text.replace(/[\s,]/g, "")] : text.split(/[\s,]+/).filter(Boolean));
const joined = (f: Field, tiles: string[]) => tiles.join(close(f) ? "" : ", ");

const NAMES = ["Ada", "Bo", "Cy", "Eva", "Finn", "Gus", "Hana", "Ivo", "Jo", "Maja"];
const TWIGS = ["a", "an", "ant", "at", "ten", "tent", "tea", "to", "ton", "root", "roots"];
const isNumber = (t: string) => /^-?\d+$/.test(t);
const mix = <T>(list: T[], random: Random) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };

/** What could stand in a tile, nearest first. */
function fillers(f: Field, near: string): string[] {
  if (f.kind === "letters") return [..."abcdefghijklmnopqrstuvwxyz"];
  if (f.kind === "words" || (f.kind === "word" && f.low)) return TWIGS;
  if (f.kind === "word" || (f.kind === "tree" && f.words)) return NAMES;
  if (f.kind === "roads") return [];
  const signs = f.kind === "numbers" ? Object.values(f.signs ?? {}) : [], low = f.low, high = f.high, from = isNumber(near) ? Number(near) : low;
  const steps = Array.from({ length: 31 }, (_, d) => [from + d, from - d]).flat().filter((v) => v >= low && v <= high);
  return [...new Set([...(f.kind === "numbers" && f.tight ? [] : steps.map(String)), ...signs])];
}
const first = (lab: Lab, tries: string[][]) => { for (const t of tries) { const s = shaped(lab, t); if (s) return s; } return null; };
const withTiles = (lab: Lab, now: Shaped, tiles: string[]) => [joined(lab.fields[0], tiles), ...now.texts.slice(1)];

export type Op = "more" | "less" | "add" | "remove" | "left" | "right" | "addLeft" | "addRight" | "swap";
/** The changes that make sense for one tile, with the words on their buttons. */
export function opsFor(f: Field): [Op, string][] {
  const change: [Op, string][] = f.kind === "words" || (f.kind === "tree" && f.words) || (f.kind === "numbers" && f.tight) ? [["more", "Change it"]] : [["less", "−1"], ["more", "+1"]];
  if (f.kind === "tree") return [...change, ["addLeft", "Add a left child"], ["addRight", "Add a right child"], ["swap", "Swap its children"], ["remove", "Remove it"]];
  if (f.kind === "roads") return f.priced ? [["less", "−1"], ["more", "+1"], ["remove", "Remove this road"]] : [["remove", f.way ? "Remove this rule" : "Remove this road"]];
  return [...change, ["left", "Move left"], ["right", "Move right"], ["add", "Add one after it"], ["remove", "Remove it"]];
}

/** Takes the part of a tree below `i` out, and says where each of its nodes hung. */
function lift(tiles: string[], i: number): [path: string, value: string][] {
  const out: [string, string][] = [], walk = (at: number, path: string) => { if (at >= tiles.length || tiles[at] === "-") return; out.push([path, tiles[at]]); tiles[at] = "-"; walk(2 * at + 1, `${path}l`); walk(2 * at + 2, `${path}r`); };
  walk(i, "");
  return out;
}
const hang = (tiles: string[], i: number, part: [string, string][]) => { for (const [path, v] of part) { let at = i; for (const c of path) at = 2 * at + (c === "l" ? 1 : 2); while (tiles.length <= at) tiles.push("-"); tiles[at] = v; } };

/** Makes one change. Null when it can't be made there. */
export function alter(lab: Lab, now: Shaped, op: Op, i: number): Shaped | null {
  const f = lab.fields[0], tiles = tilesOf(f, now.texts[0]), t = tiles[i], go = (next: string[]) => shaped(lab, withTiles(lab, now, next));
  if (t === undefined && !(op === "add" && !tiles.length)) return null;
  if (op === "more" || op === "less") {
    const step = op === "more" ? 1 : -1;
    if (f.kind === "roads") { const [road, price] = t.split(":"); return go(tiles.with(i, `${road}:${Number(price) + step}`)); }
    if (isNumber(t)) return go(tiles.with(i, String(Number(t) + step)));
    const all = f.kind === "numbers" ? Object.values(f.signs ?? {}) : fillers(f, t), at = all.findIndex((x) => x.toLowerCase() === t.toLowerCase());
    return first(lab, all.map((_, k) => withTiles(lab, now, tiles.with(i, all[(at + step * (k + 1) + all.length * (k + 2)) % all.length]))).slice(0, -1));
  }
  if (f.kind === "tree") {
    if (t === "-") return null;
    const next = [...tiles];
    if (op === "remove") { lift(next, i); return go(next); }
    if (op === "swap") { const a = lift(next, 2 * i + 1), b = lift(next, 2 * i + 2); if (!a.length && !b.length) return null; hang(next, 2 * i + 1, b); hang(next, 2 * i + 2, a); return go(next); }
    const at = 2 * i + (op === "addLeft" ? 1 : 2);
    if (at >= f.max || (next[at] ?? "-") !== "-") return null;
    while (next.length <= at) next.push("-");
    return first(lab, fillers(f, t).filter((v) => v !== t).map((v) => withTiles(lab, now, next.with(at, v))));
  }
  // Some values only make sense in pairs, such as the start and end of a shift. Then the partner comes along.
  const without = (a: number, n: number) => withTiles(lab, now, tiles.toSpliced(a, n));
  if (op === "remove") return first(lab, [without(i, 1), ...(i % 2 ? [[i - 1, 2], [i, 2]] : [[i, 2], [i - 1, 2]]).filter(([a, n]) => a >= 0 && a + n <= tiles.length).map(([a, n]) => without(a, n))]);
  if (op === "left" || op === "right") { const j = op === "left" ? i - 1 : i + 1; return tiles[j] === undefined || tiles[j] === t ? null : go(tiles.with(i, tiles[j]).with(j, t)); }
  if (op === "add") {
    const signs = f.kind === "numbers" && !f.tight ? Object.values(f.signs ?? {}) : [], pairs = [...signs.map((s) => [t, s]), ...(i % 2 ? [[tiles[i - 1], t]] : []), ...(tiles[i + 1] === undefined ? [] : [[t, tiles[i + 1]]]), [t, t]];
    return first(lab, [...fillers(f, t ?? "").map((v) => [v]), ...pairs].flatMap((part) => [i + 1, i + 2].slice(0, part.length).filter((at) => at <= tiles.length).map((at) => withTiles(lab, now, tiles.toSpliced(at, 0, ...part)))));
  }
  return null;
}
/** Builds a road, or tears it down when it is there. */
export function toggleRoad(lab: Lab, now: Shaped, a: string, b: string): Shaped | null {
  const f = lab.fields[0], tiles = tilesOf(f, now.texts[0]);
  if (f.kind !== "roads") return null;
  const there = tiles.filter((t) => { const [x, y] = t.split(/[->:]/); return (x === a && y === b) || (!f.way && x === b && y === a); });
  return shaped(lab, withTiles(lab, now, there.length ? tiles.filter((t) => !there.includes(t)) : [...tiles, `${a}${f.way ? ">" : "-"}${b}${f.priced ? ":5" : ""}`]));
}

/** Moves the second box one up or down: a number by one, a word to the next one on the board. */
export function nudge(lab: Lab, now: Shaped, by: number): Shaped | null {
  const f = lab.fields[1], t = now.texts[1];
  if (isNumber(t)) return shaped(lab, [now.texts[0], String(Number(t) + by)]);
  const all = [...new Set([...tilesOf(lab.fields[0], now.texts[0]).filter((x) => x !== "-"), ...fillers(f, t)])], at = all.indexOf(t);
  return shaped(lab, [now.texts[0], all[(at + by + all.length) % all.length]]);
}

/** Every single change, for the checks and for inventing. */
export function allChanges(lab: Lab, now: Shaped): Shaped[] {
  const f = lab.fields[0], n = tilesOf(f, now.texts[0]).length, out: (Shaped | null)[] = [];
  for (let i = 0; i < n; i++) for (const [op] of opsFor(f)) out.push(alter(lab, now, op, i));
  if (f.kind === "roads") for (let a = 0; a < f.towns; a++) for (let b = f.way ? 0 : a + 1; b < f.towns; b++) if (a !== b) out.push(toggleRoad(lab, now, String(a), String(b)));
  if (lab.fields[1]) for (const d of [-1, 1]) out.push(nudge(lab, now, d));
  return out.filter((x) => x !== null);
}

/** The shortest way from an input to one that is wanted. Null when three changes aren't enough. */
export function wayTo(lab: Lab, from: Shaped, wanted: (s: Shaped) => boolean): Shaped[] | null {
  const seen = new Set([from.texts.join("|")]);
  let level: Shaped[][] = [[]];
  for (let deep = 0; deep < 3; deep++) {
    const next: Shaped[][] = [];
    for (const way of level) for (const s of allChanges(lab, way.at(-1) ?? from)) {
      const k = s.texts.join("|");
      if (seen.has(k)) continue;
      seen.add(k);
      if (wanted(s)) return [...way, s];
      next.push([...way, s]);
    }
    level = next.slice(0, 60);
  }
  return null;
}

/** A new input made from one of the examples. `size` from 0 to 1 says how big. */
export function invent(lab: Lab, random: Random, size = 0.5): Shaped {
  const f = lab.fields[0], extra = lab.fields[1], some = (n: number) => Math.floor(random() * n);
  let now = fromInput(lab, lab.tries[some(lab.tries.length)]);
  for (let step = 4 + some(4); step > 0; step--) {
    const tiles = tilesOf(f, now.texts[0]), i = some(tiles.length), r = random();
    let next: Shaped | null;
    if (f.kind === "roads") { const a = some(f.towns), b = some(f.towns); next = a === b ? null : toggleRoad(lab, now, String(a), String(b)); }
    else if (f.kind === "tree") next = alter(lab, now, r < 0.3 + size * 0.4 ? (random() < 0.5 ? "addLeft" : "addRight") : r < 0.8 ? "swap" : "remove", i);
    else if (r < 0.5) next = first(lab, mix(fillers(f, tiles[i] ?? ""), random).slice(0, 12).map((v) => withTiles(lab, now, tiles.with(i, v))));
    else next = alter(lab, now, r < 0.5 + size * 0.4 ? "add" : r < 0.9 ? "remove" : "left", i);
    now = next ?? now;
  }
  if (!extra) return now;
  // A search is worth more when the thing is often there.
  const tiles = tilesOf(f, now.texts[0]), wanted = f.kind === "roads" || random() < 0.35 ? fillers(extra, now.texts[1]) : tiles;
  return first(lab, mix(wanted, random).slice(0, 12).map((v) => [now.texts[0], v])) ?? now;
}

/** The smallest and strangest inputs the lab accepts. */
export function oddInputs(lab: Lab): Shaped[] {
  const f = lab.fields[0], out: Shaped[] = [];
  for (const t of lab.tries) {
    let now = fromInput(lab, t);
    for (let more = true; more; ) { const n = tilesOf(f, now.texts[0]).length; more = false; for (let i = n - 1; i >= 0 && !more; i--) { const less = alter(lab, now, "remove", i); if (less) { now = less; more = true; } } if (more) out.push(now); }
    const start = fromInput(lab, t), tiles = tilesOf(f, start.texts[0]), same = f.kind === "tree" || f.kind === "roads" ? null : shaped(lab, withTiles(lab, start, tiles.map(() => tiles[0])));
    if (same) out.push(same);
    if (lab.fields[1]) for (const v of fillers(lab.fields[1], start.texts[1]).slice(-2)) { const s = shaped(lab, [start.texts[0], v]); if (s) out.push(s); }
  }
  const seen = new Set<string>(), small = out.filter((s) => tilesOf(f, s.texts[0]).length <= 3 || new Set(tilesOf(f, s.texts[0])).size === 1 || lab.fields[1]);
  return (small.length ? small : out).filter((s) => { const k = s.texts.join("|"); return !seen.has(k) && !!seen.add(k); });
}

/** What the player holds: every tile on its place, the chosen one marked. The place of tile i is "0:i". Roads are drawn as a map, with a row of tiles below it. */
export function handsOn(lab: Lab, now: Shaped, chosen: number | null, town?: string): Panel[] {
  const f = lab.fields[0], tiles = tilesOf(f, now.texts[0]), m: Partial<Record<Tone, number[]>> = chosen === null ? {} : { hold: [chosen] };
  if (f.kind === "tree") return [tree(tiles.map((t) => (t === "-" ? null : t)), m)];
  if (f.kind === "roads") {
    const places = Object.fromEntries(Array.from({ length: f.towns }, (_, i) => { const a = (i / f.towns) * Math.PI * 2 - Math.PI / 2; return [String(i), [50 + Math.cos(a) * 40, 28 + Math.sin(a) * 21] as [number, number]]; }));
    const all = tiles.map((t) => t.split(/[->:]/)) as [string, string, string?][];
    return [net(places, all, { way: f.way, hold: town ? [town] : [], used: chosen === null ? [] : [[all[chosen][0], all[chosen][1]]] }), { ...bag(f.label, tiles, m) }];
  }
  const scene = sceneOf(lab)[0];
  return [scene?.kind === "row" && scene.link ? chain(f.label, tiles, m) : row(f.label, tiles, m)];
}

export type Goal = { ask: string; met: (now: Shaped) => boolean; done: string };
/** What to try with your hands, from the lab's own behaviour. Every goal can be reached. */
export function goalsOf(lab: Lab, start: Shaped): Goal[] {
  const { answer, shots } = start.run, steps = shots.length, say = (s: Shaped) => lab.tell(s.run.answer, s.input[0], s.input[1] ?? 0);
  const more = (s: Shaped) => s.run.shots.length > steps, less = (s: Shaped) => s.run.shots.length < steps;
  const all: (Goal & { slim?: boolean })[] = [
    { ask: `Now the result is: ${say(start)} Change the input until the result is different.`, met: (s) => s.run.answer !== answer, done: "The result depends on exactly what you just touched. Compare it with the input before." },
    { ask: `The first input took ${steps} steps. Build one that takes more.`, met: more, done: "That is what the running time measures: how the steps grow with the input." },
    { ask: `The first input took ${steps} steps. Build one that takes fewer.`, met: less, done: "Less to look at, or an early way out. Good algorithms use both." },
  ];
  return all.filter((g) => wayTo(lab, start, g.met));
}
