// Sorting Volcano: Cindermaw, whose armour lost its order.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, choice, film, row, seen, type Input, type Item, type Prompt } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film(), n = list.length;
  /** The plates in their present order. Each keeps its own id, so a swap is seen as a movement. */
  const at = list.map((_, i) => i);
  const val = (p: number) => list[at[p]];
  const show = (tone: (p: number) => Item["tone"], tag: (p: number) => string | undefined = () => undefined, words: string[] = []) => ({
    items: at.map((id, p): Item => ({ id: `i${id}`, x: across(p, n), y: 27, art: "ember", label: String(list[id]), note: String(p), tone: tone(p), tag: tag(p) })),
    words: words.map((text, i) => ({ id: `w${i}`, x: 50, y: 5, text, tone: "hold" as const })),
  });
  const swapAsk = (p: number): Prompt => { const swap = val(p - 1) > val(p); return choice(`${val(p - 1)} stands left of ${val(p)}. What now?`, swap ? ["Swap them", "Leave them, and take the next plate"] : ["Leave them, and take the next plate", "Swap them"], swap ? `${val(p - 1)} is bigger, and it stands on the left. In a row from small to large, they have to change places.` : `${val(p - 1)} isn't bigger than ${val(p)}. Everything to the left is sorted already, so this plate has arrived.`); };
  f.shot(`${n} hot plates, mixed up. One plate on its own is always sorted, so plate 0 is a good start.`, show((p) => (p === 0 ? "good" : undefined)), 0, { facts: [["sorted", 1]], ask: n > 1 ? swapAsk(1) : undefined });
  let swaps = 0;
  for (let i = 1; i < n; i++) {
    let p = i;
    while (p > 0) {
      f.tick();
      if (val(p - 1) <= val(p)) break;
      const [a, b] = [val(p - 1), val(p)];
      [at[p - 1], at[p]] = [at[p], at[p - 1]];
      swaps++; p--;
      f.shot(`${a} is bigger than ${b}, so they change places.`, show((q) => (q === p ? "now" : q <= i ? "good" : undefined)), 2, { facts: [["sorted", i], ["swaps", swaps]], ask: p > 0 ? swapAsk(p) : i + 1 < n ? swapAsk(i + 1) : undefined });
    }
    if (p > 0 || val(p) === undefined) f.shot(`${val(p)} has found its place. The first ${i + 1} plates are sorted.`, show((q) => (q === p ? "hold" : q <= i ? "good" : undefined)), 3, { facts: [["sorted", i + 1], ["swaps", swaps]], ask: i + 1 < n ? swapAsk(i + 1) : undefined });
  }
  let gap = 0;
  for (let p = 1; p < n; p++) {
    f.tick();
    const g = val(p) - val(p - 1), wide = g > gap;
    if (wide) gap = g;
    f.shot(`From ${val(p - 1)} to ${val(p)} is ${g}. ${wide ? "That's the widest crack so far." : `The widest is still ${gap}.`}`, show((q) => (q === p || q === p - 1 ? "now" : "good"), undefined, [`Widest crack: ${gap}`]), 4, { facts: [["widest", gap]], ask: p + 1 < n ? choice(`Next: ${val(p)} and ${val(p + 1)}. What's the widest crack after this?`, ((right) => [right, ...[gap + val(p + 1) - val(p), right + 1, right + 2].filter((x) => x !== right)].slice(0, 3).filter((x, k, all) => all.indexOf(x) === k).map(String))(Math.max(gap, val(p + 1) - val(p))), `The crack here is ${val(p + 1) - val(p)}, and the widest before was ${gap}. Keep the larger of the two.`) : undefined });
  }
  f.shot(`The plates are sorted, and the widest crack is ${gap}. Strike there.`, show(() => "good", undefined, [`Widest crack: ${gap}`]), 5, { facts: [["widest", gap]], result: gap });
  return f.steps;
}

export const cindermaw: Battle = {
  slug: "cindermaw", land: "sorting-volcano", name: "Cindermaw", title: "The titan out of order", art: "cindermaw",
  defence: { name: "Molten Plates", shape: "plates", colour: 0xff7a2a },
  story: ["Cindermaw's armour once lay in perfect order. The earthquake shuffled its plates, and it has raged ever since.", "Between two plates there's a crack wide enough for a blade. But you can only see it once they are in order."],
  taunt: "My plates lie as they please! Find my weak spot in this mess, if you can.",
  goal: "Put the plates in order, then find the widest gap between two neighbours.",
  understand: {
    problem: "Every plate has a heat. Sort them from cool to hot. The weak spot is the largest difference between two plates that are neighbours in the sorted row.",
    input: "plates: the heats, in any order", output: "The largest difference between sorted neighbours", limits: ["With fewer than two plates, return 0.", "Equal plates have a difference of 0.", "The original row can't be changed, so sort a copy."],
    example: "Plates 7, 1, 4 become 1, 4, 7. The differences are 3 and 3, so the answer is 3.",
    asks: [pick("predict", "The plates are 9, 2, 5. How wide is the widest crack?", ["4", "7", "3"], "Sorted, they are 2, 5, 9. The cracks are 3 and 4. 7 is the difference between 9 and 2, but those only stand together before sorting.")],
  },
  sample: { list: [23, 9, 31, 14, 40] }, drill: { list: [18, 25, 7, 12] },
  plan: ["The first plate alone is sorted", "Take the next plate", "While its left neighbour is bigger, swap them", "Now one more plate is sorted", "Walk the sorted row and compare neighbours", "Return the widest gap"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "ember", y: 27, tone: seen(path) }) }),
  why: "In a mixed row, the plate closest in heat could be anywhere. Once the row is sorted, it's always right next door, so one short walk finds the widest gap.",
  choose: pick("world", "Why sort before looking for the widest gap?", ["Afterwards the closest values are neighbours", "Sorting makes the numbers smaller", "Without sorting there are no gaps"], "Order puts every plate beside the ones nearest to it in heat. Then you compare n - 1 pairs, and not all of them."),
  practice: [
    bug("This spell leaves one plate in the wrong place. Which line is wrong?", "for i in range(1, len(row)):\n    p = i\n    while p > 1 and row[p - 1] > row[p]:\n        row[p - 1], row[p] = row[p], row[p - 1]\n        p -= 1", 3, "With p > 1, nothing ever moves to index 0. The smallest plate may belong there, so it has to be p > 0."),
    order("Arrange insertion sort.", ["Call the first plate sorted", "Take the first plate that isn't sorted yet", "Swap it left while its neighbour is bigger", "Stop: the sorted part is one plate longer"], "The sorted part starts with one plate and grows by one each round."),
  ],
  task: code({
    fn: "widestCrack", params: ["plates"], gives: "amount", title: "Find the weak spot", brief: "Return the largest difference between two neighbours once the plates are sorted. With fewer than two plates, return 0. Copy the row before you sort it.",
    hints: ["Make a copy first. In JavaScript, [...plates]. In Python, sorted(plates) makes one for you.", "Start widest at 0 and compare each sorted plate with the one before it.", "In JavaScript, sort numbers with sort((a, b) => a - b). Without that, 10 comes before 9."],
    tests: [["The armour", [23, 9, 31, 14, 40], 9], ["Two plates", [5, 2], 3], ["All the same", [6, 6, 6], 0], ["Tens and ones", [10, 9, 2, 30], 20], ["Below zero", [-5, 4, -1], 5], ["One plate", [7], 0], ["No plates", [], 0], ["400 plates", { n: 400, start: 0, step: 7, turn: 150 }, 7]],
    js: "function widestCrack(plates) {\n  const sorted = Array.from(plates).sort((a, b) => a - b);\n  let widest = 0;\n  for (let i = 1; i < sorted.length; i++) {\n    widest = Math.max(widest, sorted[i] - sorted[i - 1]);\n  }\n  return widest;\n}",
    py: "def widestCrack(plates):\n    row = sorted(plates)\n    widest = 0\n    for i in range(1, len(row)):\n        widest = max(widest, row[i] - row[i - 1])\n    return widest",
  }),
  ways: [
    { name: "Insertion sort", how: "Swap each plate into place.", steps: (n) => (n * (n - 1)) / 2, time: "O(n²)", space: "O(1)" },
    { name: "Merge sort", how: "Sort halves, then merge them.", steps: (n) => Math.round(n * Math.log2(Math.max(2, n))), time: "O(n log n)", space: "O(n)" },
  ],
  edge: pick("choice", "Which row is the worst case for insertion sort?", ["Sorted from large to small", "Already sorted", "All plates equal"], "Then every plate has to pass all the ones before it. A sorted row needs no swap at all."),
  costs: [pick("cost", "How long does insertion sort take in the worst case?", ["O(n²)", "O(n)", "O(log n)"], "Each of the n plates may pass up to n others."), pick("faster", "There are 100,000 plates in random order. Which sort is the better choice?", ["Merge sort: about 1.7 million steps", "Insertion sort: it needs no extra memory", "Bubble sort: it's simple"], "Insertion sort would need up to five billion steps. The extra memory of merge sort is worth it here.")],
  lines: { hit: ["Argh! That one fits.", "The heat... it settles.", "In order. How strange that feels."], miss: ["Bigger on the left? In a sorted row?", "You looked at one plate. Compare two."], fail: "Your order left a hole! Look at the row that broke your spell.", beaten: "Small, then large. I remember now. I can rest.", restored: "The plates click into order, and the volcano falls asleep." },
  concepts: ["Insertion sort", "Comparisons and swaps", "Sorting as a first step", "n² against n log n"],
  revise: { concept: "stones-in-order", choice: "great-forge", steps: "card-of-coals", code: "card-of-coals", edge: "rising-bubbles", cost: "two-rivers" },
};
