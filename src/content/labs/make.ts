// Short ways to write a lab, so that each world's file is mostly content.
import { grid, net, type Panel, type Tone } from "@/game/lessons/frames";
import type { Field, Gap, Guard, Hunt, Lab } from "@/game/labs/types";

type NumbersOptions = Partial<{ min: number; max: number; low: number; high: number; sorted: boolean; unique: boolean; signs: Record<number, string>; tight: boolean; help: string }>;
export const numbers = (label: string, { min = 1, max = 12, low = 0, high = 99, sorted, unique, signs, tight, help }: NumbersOptions = {}): Field => ({ kind: "numbers", label, min, max, low, high, sorted, unique, signs, tight, help: help ?? `${min} to ${max} numbers from ${low} to ${high}${sorted ? ", rising" : ""}${unique ? ", none twice" : ""}.` });
export const number = (label: string, low: number, high: number, help = `A number from ${low} to ${high}.`): Field => ({ kind: "number", label, low, high, help });
export const letters = (label: string, min = 1, max = 14, help = `${min} to ${max} letters.`): Field => ({ kind: "letters", label, min, max, help });
export const treeField = (label: string, high = 99, help = "Floor by floor, up to 15 places. A dash is an empty place."): Field => ({ kind: "tree", label, max: 15, low: 0, high, help });
/** Names on a tree, and one name to look for. */
export const nameTree = (label: string): Field => ({ kind: "tree", label, max: 15, low: 0, high: 0, words: true, help: "Names of up to 5 letters, floor by floor, up to 15 places. A dash is an empty place." });
export const word = (label: string): Field => ({ kind: "word", label, help: "One name of up to 5 letters." });
/** Words for a trie, and the one word, beginning or pattern to look for. */
export const wordsField = (label: string, max = 5): Field => ({ kind: "words", label, min: 1, max, help: `Up to ${max} words of 1 to 5 letters.` });
export const lowWord = (label: string, help: string, faded = false): Field => ({ kind: "word", label, help, low: true, faded });
export const roads = (label: string, towns: number, o: { priced?: boolean; way?: boolean; max?: number; help?: string } = {}): Field => ({ kind: "roads", label, towns, max: o.max ?? 12, priced: o.priced, way: o.way, help: o.help ?? (o.priced ? `Such as 0-1:7 for a road that costs 7. Towns 0 to ${towns - 1}.` : o.way ? `Such as 0>1: 0 comes before 1. Use 0 to ${towns - 1}.` : `Such as 0-1. Towns 0 to ${towns - 1}.`) });

export const lab = (slug: string, rest: Omit<Lab, "slug">): Lab => ({ slug, ...rest });
/** A lab whose algorithm gives back text. The answer only travels from its `run` to its `tell` and its dare, so the screens need not know. */
export const textLab = (slug: string, rest: Omit<Lab<string>, "slug">) => ({ slug, ...rest }) as unknown as Lab;
/** All positions from a up to, but not including, b. */
export const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
export const letter = (v: number) => "?abcdefghijklmnopqrstuvwxyz"[v] ?? "?";
/** Towns around a ring, wherever the player puts the roads. */
export const ring = (count: number): Record<string, [number, number]> => Object.fromEntries(span(0, count).map((i) => { const a = (i / count) * Math.PI * 2 - Math.PI / 2; return [String(i), [50 + Math.cos(a) * 40, 28 + Math.sin(a) * 21]]; }));
/** Splits a flat list into pairs or triples. */
export const groups = (list: number[], size: number) => span(0, Math.floor(list.length / size)).map((i) => list.slice(i * size, i * size + size));
/** «» marks the gap, first in JavaScript, then in Python. */
export const gap = (js: string, py: string, hint: string, why: string): Gap => ({ js, py, hint, why });
export const hunt = (ask: string, want: string | string[], why: string): Hunt => ({ ask, want: [want].flat(), why });
/** What is right and what the boss wrote, in JavaScript and in Python. */
export const swap = (js: string, jsBad: string, py: string, pyBad: string, clue: string): Guard["curse"] => ({ js: [js, jsBad], py: [py, pyBad], clue });

type NetMarks = Partial<Record<Tone, string[]>> & { tags?: Record<string, string | number>; used?: [string, string][] };
/** Draws a trie. Each node's id is the beginning it stands for, and the root is ROOT, which nobody can type as a word. */
export const ROOT = "^";
export function trie(words: string[], m: NetMarks = {}): Panel {
  const below = new Map<string, Set<string>>();
  for (const w of words) [...w].forEach((_, k) => { const from = w.slice(0, k); below.set(from, (below.get(from) ?? new Set()).add(w.slice(0, k + 1))); });
  const deep = Math.max(1, ...words.map((w) => w.length)), place: Record<string, [number, number]> = {}, edges: [string, string][] = [];
  let leaf = 0; const x = new Map<string, number>();
  const put = (id: string): void => { const kids = [...(below.get(id) ?? [])]; kids.forEach(put); x.set(id, kids.length ? (x.get(kids[0])! + x.get(kids.at(-1)!)!) / 2 : leaf++); };
  put("");
  const walk = (id: string) => { place[id || ROOT] = [((x.get(id)! + 0.5) / leaf) * 100, 6 + (id.length * 46) / deep]; for (const k of below.get(id) ?? []) { edges.push([id || ROOT, k]); walk(k); } };
  walk("");
  const p = net(place, edges, m);
  return p.kind === "net" ? { ...p, shape: "tree", nodes: p.nodes.map((n) => ({ ...n, label: n.id === ROOT ? "·" : n.id.slice(-1) })) } : p;
}
export const names = (list: number[], a = 0, b = list.length) => list.slice(a, b).map(String);
/** Every beginning of a word, without the root. */
export const starts = (w: string) => [...w].map((_, k) => w.slice(0, k + 1));
/** A map of numbered towns with two-way roads. */
export function map(roads: number[], size: number, m: NetMarks & { way?: boolean; count?: number } = {}): Panel {
  return net(ring(size), groups(roads, m.count ?? 2).map(([a, b, p]): [string, string, number?] => (p === undefined ? [String(a), String(b)] : [String(a), String(b), p])), m);
}
export const townsIn = (roads: number[], size = 2) => 1 + Math.max(0, ...groups(roads, size).flatMap((g) => g.slice(0, 2)));
/** The neighbours of each town, in the order in which the roads were written. */
export function nearOf(roads: number[], size: number, count = 2) {
  const near: [number, number][][] = span(0, size).map(() => []);
  for (const [a, b, p] of groups(roads, count)) { near[a].push([b, p ?? 1]); near[b].push([a, p ?? 1]); }
  return near;
}
/** Numbers as rows of lamps, the biggest place on the left. */
export function lamps(label: string, values: number[], width: number, m: Partial<Record<Tone, [number, number][]>> = {}): Panel {
  return grid(label, values.map((v) => span(0, width).map((x) => (v >> (width - 1 - x)) & 1)), m, span(0, width).map((x) => String(2 ** (width - 1 - x))), values.map(String));
}
export const widthOf = (values: number[]) => Math.max(3, ...values.map((v) => v.toString(2).length));
export const whole = (y: number, width: number) => span(0, width).map((x): [number, number] => [y, x]);
