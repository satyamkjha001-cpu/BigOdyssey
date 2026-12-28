// Trees and words in coding tasks. Tests keep them as plain numbers; the player's code gets real nodes and real strings.
import { sizeOf, valueAt, type ListInput, type Task } from "./types";

/** An empty place in a tree that is written floor by floor. */
export const EMPTY = -1;
export const LONGEST_WORD = 5;
/** A word as a number. Words keep their alphabetical order, so a film can compare the numbers. */
export function codeOf(word: string): number {
  if (!/^[a-z]{1,5}$/i.test(word)) throw new Error(`Not a word of 1 to ${LONGEST_WORD} letters: ${word}`);
  return [...word.toLowerCase().padEnd(LONGEST_WORD, "`")].reduce((n, c) => n * 27 + c.charCodeAt(0) - 96, 0);
}
export function wordOf(code: number): string {
  let out = "";
  for (let n = code; n > 0; n = Math.floor(n / 27)) out = String.fromCharCode(96 + (n % 27)) + out;
  out = out.replace(/`+$/, "");
  return out && out[0].toUpperCase() + out.slice(1);
}
/** "ada bo - cy" becomes a tree floor by floor. A dash is an empty place. */
export const wordTree = (text: string) => text.split(" ").filter(Boolean).map((w) => (w === "-" ? EMPTY : codeOf(w)));

/** A value as the player's code sees it. */
export const realValue = (task: Task, v: number): number | string => (task.words ? wordOf(v) : v);
/** All places of a tree, floor by floor, with null where nobody is. */
export const placesOf = (task: Task, list: ListInput) => Array.from({ length: sizeOf(list) }, (_, i) => { const v = valueAt(list, i); return v === EMPTY ? null : realValue(task, v); });
/** How many things the code has to deal with: the nodes of a tree, or the numbers of a list. */
export const amountOf = (task: Task, list: ListInput) => (task.tree && Array.isArray(list) ? list.filter((v) => v !== EMPTY).length : sizeOf(list));
export const givesWords = (task: Task) => typeof task.tests[0].expected === "string";
/** Text as it stands in a program, so that an empty answer can be seen too. */
export const shown = (v: number | string) => (typeof v === "string" ? `"${v.length > 90 ? `${v.slice(0, 90)}…` : v}"` : v.toLocaleString("en-US"));

export type PlainNode = { value: number | string; left: PlainNode | null; right: PlainNode | null };
/** The arguments of one test without any counting, for checking answers elsewhere. */
export function argumentsOf(task: Task, list: ListInput, target?: number): unknown[] {
  const rest = target === undefined ? [] : [realValue(task, target)];
  if (!task.tree) return [Array.from({ length: sizeOf(list) }, (_, i) => valueAt(list, i)), ...rest];
  const all = placesOf(task, list), at = (i: number): PlainNode | null => (i >= all.length || all[i] === null ? null : { value: all[i], left: at(2 * i + 1), right: at(2 * i + 2) });
  return [at(0), ...rest];
}
