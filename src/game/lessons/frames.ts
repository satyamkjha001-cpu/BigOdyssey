// Worked examples as pictures: each frame is one moment of an algorithm. No drawing here.

/** now: being looked at. hold: kept in mind. good: finished or found. off: ruled out. */
export type Tone = "now" | "hold" | "good" | "off";
export type Cell = { v: string; tone?: Tone; /** A pointer name shown above the cell. */ tag?: string };
export type NetNode = { id: string; label: string; x: number; y: number; tone?: Tone; tag?: string };
export type NetEdge = { a: string; b: string; label?: string; tone?: Tone; /** Draws an arrow from a to b. */ way?: boolean };
export type Panel =
  | { kind: "row"; label?: string; cells: Cell[]; index?: boolean; /** Joins the cells with arrows, as in a linked list. */ link?: boolean }
  | { kind: "pile"; label?: string; cells: Cell[] }
  | { kind: "grid"; label?: string; top?: string[]; side?: string[]; rows: Cell[][] }
  | { kind: "net"; label?: string; shape?: "tree"; nodes: NetNode[]; edges: NetEdge[] };
/** A question the player answers before the example goes on. */
export type Pause = { q: string; options: string[]; right: number; why: string };
export type Frame = { text: string; panels: Panel[]; pause?: Pause };

type Marks = Partial<Record<Tone, readonly number[]>> & { tags?: Record<number, string> };
const TONES: Tone[] = ["now", "good", "hold", "off"];
const toneOf = (i: number, m: Marks) => TONES.find((t) => m[t]?.includes(i));

/** Turns plain values into cells. When an index is in several lists, now wins, then good, hold and off. */
export const cells = (values: readonly (string | number)[], m: Marks = {}): Cell[] => values.map((v, i) => ({ v: String(v), tone: toneOf(i, m), tag: m.tags?.[i] }));
export const row = (label: string, values: readonly (string | number)[], m: Marks = {}): Panel => ({ kind: "row", label, cells: cells(values, m), index: true });
/** A row where positions mean nothing, such as a queue or a set. */
export const bag = (label: string, values: readonly (string | number)[], m: Marks = {}): Panel => ({ kind: "row", label, cells: cells(values, m) });
export const chain = (label: string, values: readonly (string | number)[], m: Marks = {}): Panel => ({ kind: "row", label, cells: cells(values, m), link: true });
/** The last value is on top. */
export const pile = (label: string, values: readonly (string | number)[], m: Marks = {}): Panel => ({ kind: "pile", label, cells: cells(values, m) });
export const grid = (label: string, rows: (string | number)[][], marks: Partial<Record<Tone, [number, number][]>> = {}, top?: string[], side?: string[]): Panel => ({
  kind: "grid", label, top, side,
  rows: rows.map((r, y) => r.map((v, x) => ({ v: String(v), tone: TONES.find((t) => marks[t]?.some(([a, b]) => a === y && b === x)) }))),
});

/** A binary tree stored floor by floor: the children of i are 2i + 1 and 2i + 2. Null is an empty place. */
export function tree(values: readonly (string | number | null)[], m: Marks = {}): Panel {
  const nodes: NetNode[] = [], edges: NetEdge[] = [];
  const floors = Math.floor(Math.log2(values.length)) + 1;
  values.forEach((v, i) => {
    if (v === null) return;
    const floor = Math.floor(Math.log2(i + 1)), across = i + 1 - 2 ** floor;
    nodes.push({ id: String(i), label: String(v), x: ((across + 0.5) / 2 ** floor) * 100, y: 7 + (floor * 44) / Math.max(1, floors - 1), tone: toneOf(i, m), tag: m.tags?.[i] });
    if (i) edges.push({ a: String((i - 1) >> 1), b: String(i) });
  });
  return { kind: "net", shape: "tree", nodes, edges };
}

/** A map of towns. Places are [x, y] from 0 to 100 and 0 to 58. */
export function net(places: Record<string, [number, number]>, roads: [string, string, (number | string)?][], m: Partial<Record<Tone, string[]>> & { tags?: Record<string, string | number>; way?: boolean; used?: [string, string][] } = {}): Panel {
  return {
    kind: "net",
    nodes: Object.entries(places).map(([id, [x, y]]) => ({ id, label: id, x, y, tone: TONES.find((t) => m[t]?.includes(id)), tag: m.tags?.[id] === undefined ? undefined : String(m.tags[id]) })),
    edges: roads.map(([a, b, label]) => ({ a, b, label: label === undefined ? undefined : String(label), way: m.way, tone: m.used?.some(([p, q]) => (p === a && q === b) || (!m.way && p === b && q === a)) ? "good" : undefined })),
  };
}

/** One frame. A pause lists the right answer first; it is moved to a different place each time. */
export function frame(text: string, panels: Panel[], pause?: [q: string, options: string[], why: string]): Frame {
  if (!pause) return { text, panels };
  const [q, options, why] = pause;
  return { text, panels, pause: { q, ...placed(q, options), why } };
}

/** Puts the first option, the right one, in a place that depends only on the question. */
export function placed(seed: string, [first, ...rest]: string[]) {
  let sum = 0;
  for (const c of seed) sum = (sum * 31 + c.charCodeAt(0)) % 9973;
  const right = sum % (rest.length + 1);
  const options = [...rest];
  options.splice(right, 0, first);
  return { options, right };
}
