// Pictures of data for the boss battles: things at places, joined by lines. No drawing here.
// A thing keeps its id from step to step, so the arena can move it instead of redrawing it.
import { placed, type Tone } from "@/game/lessons/frames";

export type Art = "tower" | "chest" | "ember" | "leaf" | "lily" | "shield" | "person" | "crate" | "echo" | "fruit" | "bud" | "town" | "tile" | "stone" | "lamp" | "day" | "card";
/** Places run from 0 to 100 across and 0 to 50 down. `shut` hides the label until the thing is opened. */
export type Item = { id: string; x: number; y: number; art: Art; label?: string; tone?: Tone; /** Above it, such as a pointer's name. */ tag?: string; /** Below it, such as an index. */ note?: string; /** Puts the note beside it instead. */ side?: "left" | "right"; size?: number; /** Height of a tower or day, from 0 to 1. */ tall?: number; shut?: boolean };
export type Link = { id: string; a: string; b: string; tone?: Tone; /** An arrow from a to b. */ way?: boolean; label?: string; /** How far the line bows upwards. */ bend?: number };
export type Zone = { id: string; x: number; y: number; w: number; h: number; label?: string; tone?: Tone };
export type Words = { id: string; x: number; y: number; text: string; tone?: Tone; big?: boolean };
export type Picture = { items: Item[]; links?: Link[]; zones?: Zone[]; words?: Words[] };

/** Asked before a step is shown. Either click a thing in the arena, or choose from a few answers. `no` explains a miss. */
export type Prompt = { q: string; no: string } & ({ pick: string[] } | { options: string[]; right: number });
export type Step = { say: string; picture: Picture; /** The line of the plan that is running. */ line?: number; /** Work done so far. */ ops: number; facts?: [string, string | number][]; /** What comes next? Shown while practising. */ ask?: Prompt; /** The answer, on the last step. */ result?: number };
export type Input = { list: number[]; target?: number };

/** Answers to choose from, with the right one first. */
export const choice = (q: string, options: string[], no: string): Prompt => ({ q, no, ...placed(q + options[0], options) });
/** Things to click. Any of them is right. */
export const click = (q: string, pick: string[], no: string): Prompt => ({ q, no, pick });

/** Collects the steps of one run and counts the work. */
export function film() {
  const steps: Step[] = [];
  let ops = 0;
  return {
    steps,
    /** Counts one unit of work. */
    tick: (n = 1) => { ops += n; },
    shot: (say: string, picture: Picture, line?: number, extra: Partial<Step> = {}) => { steps.push({ say, picture, line, ops, ...extra }); },
  };
}

type RowLook = { art: Art; id?: string; y?: number; from?: number; to?: number; label?: (v: number, i: number) => string | undefined; note?: (v: number, i: number) => string | undefined; tone?: (i: number) => Tone | undefined; tag?: (i: number) => string | undefined; tall?: boolean; shut?: (i: number) => boolean; size?: number };
/** How far apart n things stand, and how large they can be. */
export const pitch = (n: number, from = 4, to = 96) => Math.min(11, (to - from) / Math.max(1, n));
/** Where thing i of n stands. */
export const across = (i: number, n: number, from = 4, to = 96) => (from + to) / 2 + (i - (n - 1) / 2) * pitch(n, from, to);
/** The input in a line, one thing for each index. */
export function row(values: number[], { art, id = "i", y = 26, from, to, label = String, note = (_, i) => String(i), tone, tag, tall, shut, size }: RowLook): Item[] {
  const top = Math.max(1, ...values.map(Math.abs));
  return values.map((v, i) => ({ id: `${id}${i}`, x: across(i, values.length, from, to), y, art, label: label(v, i), note: note(v, i), tone: tone?.(i), tag: tag?.(i), tall: tall ? v / top : undefined, shut: shut?.(i), size: size ?? Math.min(1, pitch(values.length, from, to) / 9) }));
}

/** What the player's own code has opened so far: the last one is lit, the earlier ones are kept. */
export const seen = (path: number[]) => { const last = path.at(-1), before = new Set(path); return (i: number): Tone | undefined => (i === last ? "now" : before.has(i) ? "hold" : undefined); };

/** A binary tree stored floor by floor. Empty places hold -1. */
export function treeItems(values: number[], tone: (i: number) => Tone | undefined, art: Art = "fruit", tag?: (i: number) => string | undefined): Pick<Picture, "items" | "links"> {
  const items: Item[] = [], links: Link[] = [], floors = Math.floor(Math.log2(Math.max(1, values.length))) + 1;
  values.forEach((v, i) => {
    if (v === -1) return;
    const floor = Math.floor(Math.log2(i + 1)), at = i + 1 - 2 ** floor;
    items.push({ id: `i${i}`, x: 4 + ((at + 0.5) / 2 ** floor) * 66, y: 8 + (floor * 34) / Math.max(1, floors - 1), art, label: String(v), tone: tone(i), tag: tag?.(i), size: floors > 4 ? 0.6 : 0.85 });
    if (i) links.push({ id: `l${i}`, a: `i${(i - 1) >> 1}`, b: `i${i}`, tone: tone(i) === "now" || tone(i) === "hold" ? "hold" : tone(i) });
  });
  return { items, links };
}
