// Trees, linked lists and words in coding tasks. Tests keep them as plain numbers; the player's code gets real nodes and real strings.
import { sizeOf, valueAt, type ListInput, type Task, type TestResult } from "./types";

/** An empty place in a tree that is written floor by floor. */
export const EMPTY = -1;
export const LONGEST_WORD = 5;
/** A word as a number. Words keep their alphabetical order, so a film can compare the numbers. A letter nobody can read is a "?". */
export function codeOf(word: string): number {
  if (!/^[a-z?]{1,5}$/i.test(word)) throw new Error(`Not a word of 1 to ${LONGEST_WORD} letters: ${word}`);
  return [...word.toLowerCase().padEnd(LONGEST_WORD, "`")].reduce((n, c) => n * 28 + (c === "?" ? 27 : c.charCodeAt(0) - 96), 0);
}
export function wordOf(code: number): string {
  let out = "";
  for (let n = code; n > 0; n = Math.floor(n / 28)) out = (n % 28 === 27 ? "?" : String.fromCharCode(96 + (n % 28))) + out;
  out = out.replace(/`+$/, "");
  return out && out[0].toUpperCase() + out.slice(1);
}
/** The same without a capital. The names on a tree have one, the words of a trie don't. */
export const lowOf = (code: number) => wordOf(code).toLowerCase();
/** "cat car dog" as a test keeps it. */
export const wordList = (text: string) => text.split(" ").filter(Boolean).map(codeOf);
/** "ada bo - cy" becomes a tree floor by floor. A dash is an empty place. */
export const wordTree = (text: string) => text.split(" ").filter(Boolean).map((w) => (w === "-" ? EMPTY : codeOf(w)));

/** A number in the spelling of a task: a sign, or its digits. */
export const spelled = (v: number, signs: Record<number, string>) => signs[v] ?? String(v);
/** A value as the player's code sees it. */
export const realValue = (task: Task, v: number): number | string => (!task.words ? v : task.signs ? spelled(v, task.signs) : task.tree ? wordOf(v) : lowOf(v));
/** The letters of a test as the string that the code gets. */
export const textOf = (list: ListInput, signs?: Task["signs"]) => Array.from({ length: sizeOf(list) }, (_, i) => (signs ? spelled(valueAt(list, i), signs) : String.fromCharCode(96 + valueAt(list, i)))).join("");
/** The second input as the player's code sees it. */
export const secondOf = (task: Task, list: ListInput, target: number): number | string => (task.phrase ? textOf(list).slice(0, target) : realValue(task, target));
/** All places of a tree, floor by floor, with null where nobody is. */
export const placesOf = (task: Task, list: ListInput) => Array.from({ length: sizeOf(list) }, (_, i) => { const v = valueAt(list, i); return v === EMPTY ? null : realValue(task, v); });
/** Every node of a trie as the beginning it stands for, in the order in which the words grow them. The root is "". Every runner numbers its nodes like this. */
export const trieOf = (words: string[]) => [...new Set(["", ...words.flatMap((w) => [...w].map((_, k) => w.slice(0, k + 1)))])];
export const wordsIn = (list: ListInput, signs?: Task["signs"]) => Array.from({ length: sizeOf(list) }, (_, i) => (signs ? spelled(valueAt(list, i), signs) : lowOf(valueAt(list, i))));
/** The roads of a test as pairs, or as three numbers when they have a price. */
export function roadsOf(task: Task, list: ListInput): number[][] {
  const flat = Array.from({ length: sizeOf(list) }, (_, i) => valueAt(list, i)), step = task.priced ? 3 : 2;
  return Array.from({ length: flat.length / step }, (_, i) => flat.slice(i * step, i * step + step));
}
/** The neighbours of every town, in the order in which the roads were written. */
export function nearIn(task: Task, list: ListInput, target?: number): (number | number[])[][] {
  const roads = roadsOf(task, list), count = task.sized ? target ?? 0 : Math.max(1, (target ?? 0) + 1, ...roads.map(([a, b]) => Math.max(a, b) + 1));
  const near = Array.from({ length: count }, (): (number | number[])[] => []);
  for (const [a, b, price] of roads) { near[a].push(task.priced ? [b, price] : b); if (!task.way) near[b].push(task.priced ? [a, price] : a); }
  return near;
}
/** The code gets a second input in this test. */
export const isTold = (task: Task, target?: number): target is number => target !== undefined && !task.sized;
/** The code walks over nodes that it was given. */
export const onNodes = (task: Task) => !!task.tree || !!task.chain || task.trie === "root" || task.graph === "near";
/** The nodes that can be reached from the first one, in order, and the node where a loop closes. */
export function walkOf(next: number[]): { path: number[]; back: number | null } {
  const path: number[] = [], seen = new Set<number>();
  let i = next.length ? 0 : -1;
  while (i !== -1 && !seen.has(i)) { path.push(i); seen.add(i); i = next[i]; }
  return { path, back: i === -1 ? null : i };
}
/** A linked list as text. Every runner writes returned lists in the same way. */
export const chainText = ({ path, back }: { path: number[]; back?: number | null }) => [...path, ...(back === null || back === undefined ? [] : [back, "..."])].join(" -> ");
export const listText = (next: number[]) => chainText(walkOf(next)) || "an empty list";
/** Where to draw each node, in percent: the path goes round a ring, so a loop is easy to see. */
export function ringSpots(next: number[]): Record<string, [number, number]> {
  const { path } = walkOf(next), all = [...path, ...next.map((_, i) => i).filter((i) => !path.includes(i))];
  return Object.fromEntries(all.map((i, k) => { const a = (k / all.length) * Math.PI * 2 - Math.PI * 0.75; return [String(i), [50 + Math.cos(a) * 42, 50 + Math.sin(a) * 38]]; }));
}
/** The function gives back a node, not a number or a text. */
export const givesNode = (task: Task) => task.gives === "node" || task.gives === "list";
/** An answer in the words of the task. */
export const answerText = (v: number | string, gives?: Task["gives"]) => (gives === "list" ? String(v) || "an empty list" : gives === "node" ? (Number(v) < 0 ? "no node" : `the node ${v}`) : typeof v === "string" ? shown(v) : String(v));
/** What every result says about its test. */
export const factsOf = (task: Task, i: number): Pick<TestResult, "name" | "size" | "limit" | "tree" | "chain" | "trie" | "graph" | "text" | "gives" | "expected"> => {
  const { name, list, target, expected } = task.tests[i], size = amountOf(task, list, target);
  return { name, size, limit: task.limit(size), tree: task.tree, chain: task.chain, trie: task.trie === "root", graph: task.graph === "near", text: task.text, gives: task.gives, expected };
};

/**
 * A string can be read in one go by a function of the language itself, which nobody can count from outside.
 * A right answer then counts as one walk over all of it.
 */
export const inOneGo = <R extends Pick<TestResult, "verdict" | "size" | "path" | "steps" | "text">>(r: R): R =>
  (r.text && r.verdict === "pass" && !r.path.length ? { ...r, steps: r.size, path: Array.from({ length: r.size }, (_, i) => i) } : r);

/** How many things the code has to deal with: the nodes of a tree or a chain, or the numbers of a list. */
export const amountOf = (task: Task, list: ListInput, target?: number) => (task.graph ? (task.graph === "near" ? nearIn(task, list, target) : roadsOf(task, list)).length : task.trie === "root" ? trieOf(wordsIn(list)).length : task.chain && Array.isArray(list) ? walkOf(list).path.length : task.tree && Array.isArray(list) ? list.filter((v) => v !== EMPTY).length : sizeOf(list));
export const givesWords = (task: Task) => typeof task.tests[0].expected === "string";
/** Text as it stands in a program, so that an empty answer can be seen too. */
export const shown = (v: number | string) => (typeof v === "string" ? `"${v.length > 90 ? `${v.slice(0, 90)}…` : v}"` : v.toLocaleString("en-US"));

export type PlainNode = { value: number | string; left: PlainNode | null; right: PlainNode | null };
export type PlainStone = { value: number; next: PlainStone | null };
/** What the player gets to build a trie with. Each runner has its own copy. */
export class TrieNode { next: Record<string, TrieNode> = {}; count = 0; ends = 0; }
export function plant(words: string[]): TrieNode {
  const root = new TrieNode(); root.count = words.length;
  for (const w of words) { let node = root; for (const c of w) { node = node.next[c] ??= new TrieNode(); node.count++; } node.ends++; }
  return root;
}
/** The arguments of one test without any counting, for checking answers elsewhere. */
export function argumentsOf(task: Task, list: ListInput, target?: number): unknown[] {
  const rest = isTold(task, target) ? [secondOf(task, list, target)] : [];
  if (task.graph) return [task.graph === "near" ? nearIn(task, list, target) : roadsOf(task, list), ...rest];
  if (task.text) return [textOf(list, task.signs), ...rest];
  if (task.trie === "root") return [plant(wordsIn(list)), ...rest];
  if (task.words && !task.tree) return [wordsIn(list, task.signs), ...rest];
  if (task.chain) {
    const nodes = (list as number[]).map((_, value): PlainStone => ({ value, next: null }));
    nodes.forEach((x, i) => { x.next = nodes[(list as number[])[i]] ?? null; });
    return [nodes[0] ?? null, ...rest];
  }
  if (!task.tree) return [Array.from({ length: sizeOf(list) }, (_, i) => valueAt(list, i)), ...rest];
  const all = placesOf(task, list), at = (i: number): PlainNode | null => (i >= all.length || all[i] === null ? null : { value: all[i], left: at(2 * i + 1), right: at(2 * i + 2) });
  return [at(0), ...rest];
}
/** What such a function gave back, in the form that the tests expect. */
export function resultOf(task: Task, got: unknown): unknown {
  if (!givesNode(task)) return got;
  let node = got as PlainStone | null;
  if (task.gives === "node") return node ? node.value : -1;
  const path: number[] = [], seen = new Set<PlainStone>();
  for (; node && !seen.has(node); node = node.next) { seen.add(node); path.push(node.value); }
  return chainText({ path, back: node?.value });
}
