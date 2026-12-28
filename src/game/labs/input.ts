// Turns what a player types into numbers, or says what is wrong with it.
import type { Field, Input, Lab } from "./types";
import { filmOf, TooLong, type Run } from "./film";

import { codeOf, LONGEST_WORD, lowOf, spelled, wordOf } from "@/game/judge/nodes";

type Read = { value: number[] | number } | { error: string };
const n = (x: number) => x.toLocaleString("en-US");
const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const named = (t: string) => new RegExp(`^[a-z]{1,${LONGEST_WORD}}$`, "i").test(t);
const NOT_A_WORD = (t: string) => `“${t.slice(0, 12)}” isn't a word of 1 to ${LONGEST_WORD} letters.`;
function whole(text: string, low: number, high: number, what = "number"): { v: number } | { error: string } {
  if (!/^-?\d{1,9}$/.test(text)) return { error: `“${text.slice(0, 12)}” isn't a whole ${what}.` };
  const v = Number(text);
  return v < low || v > high ? { error: `${n(v)} is out of range. Use ${n(low)} to ${n(high)}.` } : { v };
}

export function readField(f: Field, text: string): Read {
  const t = text.trim();
  if (f.kind === "number") { const r = whole(t, f.low, f.high); return "error" in r ? { error: t ? r.error : "Type a number." } : { value: r.v }; }
  if (f.kind === "letters") {
    const word = t.toLowerCase().replace(/\s+/g, "");
    if (/[^a-z]/.test(word)) return { error: "Use the letters a to z only." };
    if (word.length < f.min || word.length > f.max) return { error: `Use ${f.min} to ${f.max} letters. You have ${word.length}.` };
    return { value: [...word].map((c) => LETTERS.indexOf(c) + 1) };
  }
  if (f.kind === "word") return named(f.faded ? t.replaceAll("?", "a") : t) ? { value: codeOf(t) } : { error: t ? NOT_A_WORD(t) : "Type a word." };
  if (f.kind === "numbers" && f.tight && f.signs) {
    const typed = [...t.replace(/[\s,]/g, "")], known = Object.entries(f.signs), bad = typed.find((c) => !known.some(([, s]) => s === c));
    if (bad) return { error: `“${bad}” doesn't belong here. Use ${known.map(([, s]) => s).join(" ")} only.` };
    return typed.length < f.min || typed.length > f.max ? { error: `Use ${f.min} to ${f.max} signs. You have ${typed.length}.` } : { value: typed.map((c) => Number(known.find(([, s]) => s === c)![0])) };
  }
  const parts = t.replace(/^\[|\]$/g, "").split(/[\s,]+/).filter(Boolean);
  if (f.kind === "words") {
    const bad = parts.find((p) => !named(p));
    if (bad) return { error: NOT_A_WORD(bad) };
    return parts.length < f.min || parts.length > f.max ? { error: `Use ${f.min} to ${f.max} words. You have ${parts.length}.` } : { value: parts.map(codeOf) };
  }
  if (f.kind === "roads") {
    if (parts.length > f.max) return { error: `Use at most ${f.max} ${f.way ? "rules" : "roads"}.` };
    const out: number[] = [], seen = new Set<string>();
    for (const p of parts) {
      const m = p.match(f.priced ? /^(\d+)-(\d+):(\d+)$/ : /^(\d+)[->](\d+)$/);
      if (!m) return { error: `“${p.slice(0, 12)}” isn't ${f.priced ? "a road with a price. Write it like 0-1:7." : f.way ? "a rule. Write it like 0>1." : "a road. Write it like 0-1."}` };
      const [a, b] = [Number(m[1]), Number(m[2])];
      if (a >= f.towns || b >= f.towns) return { error: `Use the numbers 0 to ${f.towns - 1}. You wrote ${p}.` };
      if (a === b) return { error: `${p} leads back to itself.` };
      const key = f.way ? `${a}>${b}` : [a, b].sort().join("-");
      if (seen.has(key)) return { error: `${p} is there twice.` };
      seen.add(key);
      if (f.priced && (Number(m[3]) < 1 || Number(m[3]) > 99)) return { error: `Prices go from 1 to 99. Look at ${p}.` };
      out.push(a, b, ...(f.priced ? [Number(m[3])] : []));
    }
    return { value: out };
  }
  const out: number[] = [];
  if (f.kind === "tree") {
    if (parts.length > f.max) return { error: `Use at most ${f.max} places, floor by floor.` };
    for (const [i, p] of parts.entries()) {
      if ((f.words ? /^[-–.]$/ : /^[-–.xX]$/).test(p)) { out.push(-1); continue; }
      if (f.words) {
        if (!named(p)) return { error: NOT_A_WORD(p) };
        if (i && (out[(i - 1) >> 1] ?? -1) === -1) return { error: `${p} hangs under an empty place. Give it a parent first.` };
        out.push(codeOf(p)); continue;
      }
      const r = whole(p, f.low, f.high);
      if ("error" in r) return r;
      if (i && (out[(i - 1) >> 1] ?? -1) === -1) return { error: `${p} hangs under an empty place. Give it a parent first.` };
      out.push(r.v);
    }
    while (out.at(-1) === -1) out.pop();
    return out.length ? { value: out } : { error: "Give the tree at least a root." };
  }
  if (parts.length < f.min || parts.length > f.max) return { error: `Use ${f.min === f.max ? f.min : `${f.min} to ${f.max}`} ${f.signs ? "entries" : "numbers"}. You have ${parts.length}.` };
  for (const p of parts) {
    const sign = Object.entries(f.signs ?? {}).find(([, s]) => s === p.toLowerCase());
    if (sign) { out.push(Number(sign[0])); continue; }
    if (f.signs?.[Number(p)]) return { error: `Write ${f.signs[Number(p)]} instead of ${p}.` };
    const r = whole(p, f.low, f.high); if ("error" in r) return r; out.push(r.v);
  }
  if (f.unique && new Set(out).size < out.length) return { error: "No number may appear twice here." };
  if (f.sorted) { const i = out.findIndex((v, k) => k > 0 && v < out[k - 1]); if (i > 0) return { error: `The numbers must rise, but ${out[i]} comes after ${out[i - 1]}.` }; }
  return { value: out };
}

/** The opposite of `readField`: how a value looks in its box. */
export function writeField(f: Field, value: number[] | number): string {
  if (typeof value === "number") return f.kind === "word" ? (f.low ? lowOf : wordOf)(value) : String(value);
  if (f.kind === "letters") return value.map((v) => LETTERS[v - 1]).join("");
  if (f.kind === "words") return value.map(lowOf).join(", ");
  if (f.kind === "tree") return value.map((v) => (v === -1 ? "-" : f.words ? wordOf(v) : v)).join(", ");
  if (f.kind === "roads") { const step = f.priced ? 3 : 2; return Array.from({ length: value.length / step }, (_, i) => value.slice(i * step, i * step + step)).map(([a, b, p]) => `${a}${f.way ? ">" : "-"}${b}${f.priced ? `:${p}` : ""}`).join(", "); }
  if (f.kind === "numbers" && f.signs) return value.map((v) => spelled(v, f.signs!)).join(f.tight ? "" : ", ");
  return value.join(", ");
}

export type Checked = { input: Input; run: Run } | { errors: (string | null)[]; rule?: string };
/** Checks every box, then the lab's own rule, then films the run. */
export function checkInput(lab: Lab, texts: string[]): Checked {
  const read = lab.fields.map((f, i) => readField(f, texts[i] ?? ""));
  const errors = read.map((r) => ("error" in r ? r.error : null));
  if (errors.some(Boolean)) return { errors };
  const values = read.map((r) => (r as { value: number[] | number }).value);
  const input: Input = [values[0] as number[], values[1] as number | undefined];
  const rule = lab.rule?.(input[0], input[1] ?? 0);
  if (rule) return { errors, rule };
  try {
    return { input, run: filmOf(lab, input) };
  } catch (e) {
    if (e instanceof TooLong) return { errors, rule: "That input needs too many steps to follow. Try a smaller one." };
    throw e;
  }
}
export const textsOf = (lab: Lab, [list, target]: Input) => lab.fields.map((f, i) => writeField(f, i ? target! : list));
