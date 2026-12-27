// Bit Lighthouse: the Lamp Eater on the dark cape.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, film, row, seen, type Input, type Item, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film(), n = list.length, wide = Math.max(3, n.toString(2).length), bits = (v: number) => v.toString(2).padStart(wide, "0");
  let x = 0;
  const lamps = (id: string, v: number, y: number, tone: Item["tone"], old = v): Item[] => [...bits(v)].map((b, k) => ({ id: `${id}${k}`, x: 50 + (k - (wide - 1) / 2) * 11, y, art: "lamp", label: b, tone: b === "1" ? tone : undefined, tag: bits(old)[k] !== b ? "flipped" : undefined, note: id === "x" ? String(2 ** (wide - 1 - k)) : undefined, size: 0.85 }));
  const show = (now: number, coming?: number, old = x, end = false): Picture => ({
    items: [...row(list, { art: "card", y: 8, note: () => undefined, tone: (k) => (k === now ? "now" : k < now ? "off" : undefined), size: Math.min(0.9, 7 / n) }), ...(coming === undefined ? [] : lamps("c", coming, 22, "hold")), ...lamps("x", x, 39, end ? "good" : "now", old)],
    words: [...(coming === undefined ? [] : [{ id: "c", x: 13, y: 23, text: `comes in: ${coming}` }]), { id: "x", x: 13, y: 40, text: `tower: ${x}`, tone: end ? "good" as const : "hold" as const }],
  });
  /** Each round mixes in the index and the signal, which is the same as i ^ value. */
  const parts = [n, ...list.flatMap((v, i) => [i, v])];
  const ask = (k: number) => {
    if (k >= parts.length) return undefined;
    const v = parts[k], right = bits(x ^ v), wrong = [bits(x | v), bits(x & v), bits(x ^ v ^ 1), bits(x), bits(x ^ v ^ 2), bits(x ^ v ^ 4)].filter((b, i, all) => b !== right && all.indexOf(b) === i);
    return choice(`The tower shows ${bits(x)}, and ${bits(v)} comes in. What does it show after XOR?`, [right, wrong[0], wrong[1]], `XOR flips a lamp wherever the incoming bit is 1, and leaves it wherever it is 0. ${bits(x)} becomes ${right}.`);
  };
  f.shot(`Signals 0 to ${n} should be here, but one is missing. The tower starts dark.`, show(-1), 0, { facts: [["tower", 0]], ask: ask(0) });
  parts.forEach((v, k) => {
    const old = x, i = (k - 1) >> 1;
    x ^= v;
    f.tick();
    f.shot(k === 0 ? `First mix in ${n}, the largest signal there should be.` : k % 2 ? `Mix in ${v}, because signal ${v} should exist.${old === v ? " It was there already, so it goes out." : ""}` : `Mix in the signal that really came: ${v}. If it's there twice, it cancels out.`, show(k ? i : -1, v, old), k === 0 ? 1 : k % 2 ? 2 : 3, { facts: [["tower", x]], ask: ask(k + 1) });
  });
  f.shot(`Every signal that came has cancelled itself. Only ${x} was mixed in once, so ${x} is missing.`, show(n, undefined, x, true), 4, { facts: [["tower", x]], result: x });
  return f.steps;
}

export const lampEater: Battle = {
  slug: "lamp-eater", land: "bit-lighthouse", name: "The Lamp Eater", title: "The dark between two lights", art: "lamp-eater",
  defence: { name: "Curtain of Darkness", shape: "ring", colour: 0x8a7cff },
  story: ["Every night the lighthouse sends its signals: 0, 1, 2 and so on, each of them once. Tonight, something swallowed one.", "The Lamp Eater feeds on numbers. Name the one it ate, and it has to give the light back."],
  taunt: "Crunch! One signal, gone. Delicious. You'd need a very long list to find out which.",
  goal: "Name the missing signal, and keep only one number in mind.",
  understand: {
    problem: "The signals 0 to n were sent once each, in any order. One of them never arrived. Which?",
    input: "signals: the n numbers that arrived", output: "The number that is missing", limits: ["All signals are different.", "The missing one can be 0, or the largest.", "If nothing arrived at all, 0 is missing."],
    example: "Signals 3, 0, 1 arrived, so n is 3. The numbers 0 to 3 were sent, and 2 is missing.",
    asks: [pick("predict", "Signals 0, 1, 2 arrived. Which one is missing?", ["3", "None", "0"], "Three signals arrived, so 0 to 3 were sent. The largest is missing.")],
  },
  sample: { list: [3, 0, 1, 4] }, drill: { list: [2, 0, 3] },
  plan: ["Begin with a dark tower: x = 0", "Mix in n with XOR", "Mix in every index", "Mix in every signal that came", "What's left is the missing one"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "lamp", y: 26, tone: seen(path) }) }),
  why: "A number mixed with itself by XOR gives 0. Mix in every number that should be there and every number that is: they all cancel in pairs, except the one that's missing.",
  choose: pick("world", "Which property makes XOR work here?", ["a ^ a = 0, in any order", "a ^ b is always larger than a", "XOR sorts the bits"], "Pairs cancel, and the order doesn't matter. So you never have to put the signals in order or remember them."),
  practice: [
    bug("This is wrong whenever the largest signal is missing. Which line is to blame?", "x = 0\nfor i in range(len(signals)):\n    x = x ^ i ^ signals[i]\nreturn x", 1, "The indexes only go up to n - 1, so n is never mixed in. Start with x = len(signals)."),
    order("Arrange the XOR trick.", ["Set x to n", "Take the next index and its signal", "Mix both into x", "After the last one, x is the answer"], "n has no index of its own in the list, so it has to be mixed in separately."),
  ],
  task: code({
    fn: "missingLamp", params: ["signals"], gives: "amount", title: "Name the missing signal", brief: "signals holds n different numbers from 0 to n, so exactly one of them is missing. Return it. Try to use only one number of memory.",
    hints: ["XOR is written ^ in all four languages. x ^ x is 0, and x ^ 0 is x.", "Start with x = n, the length of the list.", "For every index i, do x = x ^ i ^ signals[i]."],
    tests: [["Tonight's log", [3, 0, 1, 4], 2], ["The largest", [0, 1, 2], 3], ["Zero", [2, 1], 0], ["One signal", [0], 1], ["Nothing arrived", [], 0], ["Mixed up", [5, 3, 0, 1, 6, 2, 7], 4], ["500 signals", { n: 500, start: 1, step: 1 }, 0]],
    js: "function missingLamp(signals) {\n  let x = signals.length;\n  for (let i = 0; i < signals.length; i++) x ^= i ^ signals[i];\n  return x;\n}",
    py: "def missingLamp(signals):\n    x = len(signals)\n    for i, signal in enumerate(signals):\n        x ^= i ^ signal\n    return x",
  }),
  ways: [
    { name: "Look for each number", how: "Search the whole log for 0, then 1, then 2.", steps: (n) => (n * (n + 1)) / 2, time: "O(n²)", space: "O(1)" },
    { name: "XOR", how: "Mix everything into one number.", steps: (n) => n, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "The log is empty. What does the XOR way return?", ["0, and that's correct", "An error", "-1"], "x starts at n, which is 0, and the loop never runs. Signal 0 should have come and didn't."),
  costs: [pick("cost", "A set of all signals also finds the missing one in O(n) time. What does XOR save?", ["Memory: one number, not n", "Time: it's O(1)", "Nothing"], "Both read every signal once. The set has to keep them all, while XOR keeps a single number."), pick("choice", "Two signals are missing. Does one XOR still name them?", ["No, it only gives the two mixed together", "Yes, both at once", "Yes, the smaller one"], "You get a ^ b. To separate them, split the numbers by a bit in which a and b differ. That's the trick from Two Odd Signals.")],
  lines: { hit: ["Too bright!", "They cancel? All of them?", "One lamp... two lamps... stop it!"], miss: ["Mmm, a wrong bit. Tasty.", "A 1 flips the lamp. A 0 leaves it alone."], fail: "The dark swallowed your spell. See which signals it read.", beaten: "It was... that one. Fine. Take it back. It tasted of salt.", restored: "The lamp comes on, and far out at sea a ship answers." },
  concepts: ["XOR", "Pairs that cancel", "Binary numbers", "Constant memory"],
  revise: { concept: "lit-lanterns", choice: "the-odd-signal", steps: "the-odd-signal", code: "the-odd-signal", edge: "single-lamps", cost: "two-odd-signals" },
};
