// The missing lines of the Fill in stage, with right and wrong choices in every language.
import type { Language } from "@/game/judge/languages";
import type { Algorithm } from "./trace";
import { codeIn } from "./trace-code";

export type Option = { code: string; /** Why this line fails. Missing on the right one. */ why?: string };
export type Gap = { line: number; asks: string; options: Option[]; right: number };

type Wrong = { change: (right: string, language: Language) => string; why: string };
type Blank = { /** Line in the JavaScript version. */ line: number; asks: string; wrong: [Wrong, Wrong] };

/** Changes part of the right line, and fails loudly if that part isn't there. */
const swap = (from: string | RegExp, to: string) => (right: string) => {
  const next = right.replace(from, to);
  if (next === right) throw new Error(`Nothing to change in: ${right}`);
  return next;
};
const returns = (value: string) => (right: string, language: Language) => right.replace(/return .*/, `return ${value}${language === "python" ? "" : ";"}`);
/** Reading a row looks different in Java. */
const at = (row: string, i: string, language: Language) => (language === "java" ? `${row}.get(${i})` : `${row}[${i}]`);
const size = (row: string, language: Language) => ({ python: `len(${row})`, java: `${row}.length()`, cpp: `${row}.size()`, javascript: `${row}.length` })[language];

const BLANKS: Record<string, Blank[]> = {
  Traversal: [
    {
      line: 0, asks: "Which loop visits every stone?",
      wrong: [
        { change: (r, l) => (l === "python" ? swap("range(", "range(1, ")(r) : swap("i = 0", "i = 1")(r)), why: "It starts at index 1, so the first stone is never checked. Indexes begin at 0." },
        { change: (r, l) => swap(size("stones", l), `${size("stones", l)} - 1`)(r), why: "It stops one stone early, so a treasure under the last stone is missed." },
      ],
    },
    {
      line: 2, asks: "The number matches. What do you return?",
      wrong: [
        { change: (r, l) => returns(at("stones", "i", l))(r, l), why: "That returns the number on the stone. The mission asks where it is, which is its index." },
        { change: returns("i + 1"), why: "That's one place too far. The index is already i, because counting starts at 0." },
      ],
    },
    {
      line: 5, asks: "Every stone was checked and none matched. What now?",
      wrong: [
        { change: returns("0"), why: "0 is a real index, so this claims the treasure is under the first stone." },
        { change: returns("target"), why: "That's the number you were looking for, not a sign that it's missing." },
      ],
    },
  ],
  "Best so far": [
    {
      line: 0, asks: "What is the best before you compare anything?",
      wrong: [
        { change: (r, l) => r.replace(at("towers", "0", l), "0"), why: "If every height is below zero, 0 wins without being in the array." },
        { change: (r, l) => r.replace(at("towers", "0", l), size("towers", l)), why: "That's how many towers there are, not how tall one is." },
      ],
    },
    {
      line: 2, asks: "When should the best change?",
      wrong: [
        { change: swap(">", "<"), why: "This picks smaller towers, so it finds the shortest one." },
        { change: (r, l) => r.replace("> best", `> ${at("towers", "i - 1", l)}`), why: "This only compares neighbours. A tower can beat the one beside it and still not be the best." },
      ],
    },
    {
      line: 3, asks: "This tower beats the best. What do you store?",
      wrong: [
        { change: (r, l) => r.replace(at("towers", "i", l), "i"), why: "That stores the tower's position. You need its height to compare with the next one." },
        { change: (r, l) => r.replace(at("towers", "i", l), `best + ${at("towers", "i", l)}`), why: "This adds the heights together. The new best replaces the old one." },
      ],
    },
  ],
  "Binary search": [
    {
      line: 1, asks: "When should the search keep going?",
      wrong: [
        { change: swap("lo <= hi", "lo < hi"), why: "When lo equals hi, one tomb is still left. This stops without opening it." },
        { change: swap("lo <= hi", "lo >= hi"), why: "At the start lo is below hi, so this loop never begins." },
      ],
    },
    {
      line: 4, asks: "The middle is too small. What do you rule out?",
      wrong: [
        { change: swap("lo = mid + 1", "lo = mid"), why: "This keeps the middle, which you already checked. With two tombs left, the range stops shrinking and time runs out." },
        { change: swap("lo = mid + 1", "hi = mid - 1"), why: "This throws away the right side, but bigger numbers are exactly there." },
      ],
    },
    {
      line: 5, asks: "The middle is too big. What do you rule out?",
      wrong: [
        { change: swap("hi = mid - 1", "hi = mid"), why: "This keeps the middle, which you already checked. With one tomb left, it opens that tomb forever." },
        { change: swap("hi = mid - 1", "lo = mid + 1"), why: "This throws away the left side, but smaller numbers are exactly there." },
      ],
    },
  ],
  "First match": [
    {
      line: 3, asks: "This well matches. What do you save?",
      wrong: [
        { change: (r, l) => swap("first = mid", `first = ${at("wells", "mid", l)}`)(r), why: "That saves the depth of the well. You need to know where it is, which is its index." },
        { change: swap("first = mid", "return mid"), why: "This stops at whichever match opens first. An earlier one may still be on the left." },
      ],
    },
    {
      line: 4, asks: "When should the search move right?",
      wrong: [
        { change: swap("<", "<="), why: "This moves right after a match too, so it ends up at the last match instead of the first." },
        { change: swap("lo = mid + 1", "lo = mid"), why: "This keeps the middle, which you already checked. The range stops shrinking and time runs out." },
      ],
    },
    {
      line: 5, asks: "Too big, or a match. Where can an earlier one be?",
      wrong: [
        { change: swap("hi = mid - 1", "lo = mid + 1"), why: "This goes right, but an earlier match can only be on the left." },
        { change: swap("hi = mid - 1", "hi = mid"), why: "This keeps the middle, which you already checked. With one well left, it opens that well forever." },
      ],
    },
  ],
  "Turned search": [
    {
      line: 4, asks: "How do you know that the left half is in order?",
      wrong: [
        { change: swap("<=", ">="), why: "If the first number is bigger than the middle one, the break is inside the left half, so that half is not in order." },
        { change: swap("<=", "<"), why: "With two stones left, lo and mid are the same place. Without the equals sign, that single stone doesn't count as in order." },
      ],
    },
    {
      line: 5, asks: "The left half is in order. When do you search it?",
      wrong: [
        { change: (r, l) => swap(l === "python" ? `${at("dunes", "lo", l)} <= target` : `${at("dunes", "lo", l)} <= target && target`, "target")(r), why: "A small target passes this check, but the smallest numbers lie after the break, in the other half." },
        { change: swap("hi = mid - 1", "lo = mid + 1"), why: "The target is inside the left half, and this throws that half away." },
      ],
    },
    {
      line: 8, asks: "The right half is in order. When do you search it?",
      wrong: [
        { change: (r, l) => swap(`target <= ${at("dunes", "hi", l)}`, `target < ${at("dunes", "hi", l)}`)(r), why: "The last stone of the half can be the target, so it has to be included." },
        { change: swap("lo = mid + 1", "hi = mid - 1"), why: "The target is inside the right half, and this throws that half away." },
      ],
    },
  ],
  "Largest that works": [
    {
      line: 3, asks: "When is a ration safe?",
      wrong: [
        { change: swap(">=", ">"), why: "Water that lasts exactly long enough is fine. This turns that ration down." },
        { change: swap(">=", "<="), why: "This is backwards. It accepts the rations that run out too soon." },
      ],
    },
    {
      line: 4, asks: "The ration works. What do you save?",
      wrong: [
        { change: (r, l) => swap("best = mid", `best = ${at("days", "mid", l)}`)(r), why: "That saves how many days it lasts. The answer is the ration itself, which is the index." },
        { change: swap("best = mid", "best = mid + 1"), why: "You haven't tried that bigger ration yet. It might run out." },
      ],
    },
    {
      line: 5, asks: "You saved a ration that works. Where could a better one be?",
      wrong: [
        { change: swap("lo = mid + 1", "hi = mid - 1"), why: "This looks at smaller rations. They work too, but you want the biggest." },
        { change: swap("lo = mid + 1", "lo = mid"), why: "This keeps the middle, which you already tried. The range stops shrinking and time runs out." },
      ],
    },
  ],
};

/** The lines to fill in, for one algorithm in one language. */
export function gapsIn(a: Algorithm, language: Language): Gap[] {
  const { code, lineOf } = codeIn(a, language);
  return BLANKS[a.name].map((b, k) => {
    const line = lineOf(b.line);
    const options: Option[] = b.wrong.map((w) => ({ code: w.change(code[line], language), why: w.why }));
    // The right line sits in a different place each time.
    const right = (k + 1) % 3;
    options.splice(right, 0, { code: code[line] });
    return { line, asks: b.asks, options, right };
  });
}
