// Short ways to write a lab, so that each world's file is mostly content.
import type { Field, Gap, Guard, Hunt, Lab } from "@/game/labs/types";

type NumbersOptions = Partial<{ min: number; max: number; low: number; high: number; sorted: boolean; unique: boolean; help: string }>;
export const numbers = (label: string, { min = 1, max = 12, low = 0, high = 99, sorted, unique, help }: NumbersOptions = {}): Field => ({ kind: "numbers", label, min, max, low, high, sorted, unique, help: help ?? `${min} to ${max} numbers from ${low} to ${high}${sorted ? ", rising" : ""}${unique ? ", none twice" : ""}.` });
export const number = (label: string, low: number, high: number, help = `A number from ${low} to ${high}.`): Field => ({ kind: "number", label, low, high, help });
export const letters = (label: string, min = 1, max = 14, help = `${min} to ${max} letters.`): Field => ({ kind: "letters", label, min, max, help });
export const treeField = (label: string, high = 99, help = "Floor by floor, up to 15 places. A dash is an empty place."): Field => ({ kind: "tree", label, max: 15, low: 0, high, help });
export const roads = (label: string, towns: number, o: { priced?: boolean; way?: boolean; max?: number; help?: string } = {}): Field => ({ kind: "roads", label, towns, max: o.max ?? 12, priced: o.priced, way: o.way, help: o.help ?? (o.priced ? `Such as 0-1:7 for a road that costs 7. Towns 0 to ${towns - 1}.` : o.way ? `Such as 0>1: 0 comes before 1. Use 0 to ${towns - 1}.` : `Such as 0-1. Towns 0 to ${towns - 1}.`) });

export const lab = (slug: string, rest: Omit<Lab, "slug">): Lab => ({ slug, ...rest });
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
