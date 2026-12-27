// Hash Harbour: the Crate Kraken, who copies cargo.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, choice, click, film, row, seen, type Input, type Item, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

const HOUSES = 5;
const houseOf = (key: number) => ((key % HOUSES) + HOUSES) % HOUSES;
function run({ list }: Input) {
  const f = film(), n = list.length, counts = new Map<number, number>();
  const show = (now: number, house = -1, good = -1): Picture => {
    const shelves: number[] = Array(HOUSES).fill(0);
    return {
      items: [
        ...row(list, { art: "crate", y: 12, size: Math.min(0.85, 8 / n), tone: (k) => (k === good ? "good" : k === now ? "now" : undefined), tag: (k) => (k === good ? "answer" : undefined) }),
        ...[...counts].map(([key, c]): Item => { const h = houseOf(key); return { id: `c${key}`, x: across(h, HOUSES, 0, 100) * 1.7 - 35, y: 45 - shelves[h]++ * 7, art: "card", label: `${key} × ${c}`, tone: h === house ? "hold" : undefined }; }),
      ],
      zones: Array.from({ length: HOUSES }, (_, h) => ({ id: `h${h}`, x: 5 + h * 18.7, y: 25, w: 16, h: 24, label: `% 5 = ${h}`, tone: h === house ? "hold" as const : undefined })),
    };
  };
  const facts = (): [string, string | number][] => [["different kinds", counts.size]];
  const where = (i: number) => i < n ? click(`Crate ${list[i]} is next. In which warehouse is its count kept?`, [`h${houseOf(list[i])}`], `${list[i]} % 5 is ${houseOf(list[i])}: what's left when you divide ${list[i]} by 5. The key itself says where to look.`) : undefined;
  f.shot("Five warehouses keep the counts. A crate's number tells you which one: divide by 5 and take what is left.", show(-1), 0, { facts: facts(), ask: where(0) });
  for (let i = 0; i < n; i++) {
    f.tick();
    const c = (counts.get(list[i]) ?? 0) + 1;
    counts.set(list[i], c);
    f.shot(`${list[i]} % 5 = ${houseOf(list[i])}. ${c === 1 ? `It's the first ${list[i]}, so write down 1.` : `There's a card for ${list[i]} already. Make it ${c}.`}`, show(i, houseOf(list[i])), c === 1 ? 1 : 2, { facts: facts(), ask: where(i + 1) });
  }
  for (let i = 0; i < n; i++) {
    f.tick();
    const c = counts.get(list[i])!;
    if (c === 1) { f.shot(`Crate ${list[i]} has a count of 1. It's the first one that was never copied, at index ${i}.`, show(-1, houseOf(list[i]), i), 4, { facts: facts(), result: i }); return f.steps; }
    const nx = list[i + 1];
    f.shot(`Go through the row again. Crate ${list[i]} has a count of ${c}, so it was copied.`, show(i, houseOf(list[i])), 3, { facts: facts(), ask: i + 1 < n ? choice(`Next is crate ${nx}. Its card says ${counts.get(nx)}. What now?`, counts.get(nx) === 1 ? [`Stop: the answer is index ${i + 1}`, "Go on to the next crate", `Stop: the answer is ${nx}`] : ["Go on to the next crate", `Stop: the answer is index ${i + 1}`, "Count everything again"], counts.get(nx) === 1 ? `A count of 1 means it appears only once. We want its place, which is ${i + 1}, and not its number.` : `A count of ${counts.get(nx)} means there are copies of it.`) : undefined });
  }
  f.shot("Every crate has a copy, so the answer is -1.", show(-1), 5, { facts: facts(), result: -1 });
  return f.steps;
}

export const crateKraken: Battle = {
  slug: "crate-kraken", land: "hash-harbour", name: "The Crate Kraken", title: "Counterfeiter of the deep", art: "crate-kraken",
  defence: { name: "Wall of False Crates", shape: "wall", colour: 0x58c8c0 },
  story: ["The Crate Kraken makes copies of every crate it touches. The piers groan under false cargo.", "Isolde's crate is the first one it never copied. The harbour closes at sunset, so there's no time to compare each crate with all the others."],
  taunt: "Eight arms, a thousand crates! Compare them all, landlubber. I'll wait.",
  goal: "Find the first crate that appears only once.",
  understand: {
    problem: "Most crate numbers appear several times. Find the first crate, from the left, whose number appears exactly once.",
    input: "crates: the numbers in the order they were unloaded", output: "The index of the first crate without a copy", limits: ["If every crate has a copy, return -1.", "Copies can be far apart.", "Each crate may be read only a few times."],
    example: "For crates 7, 4, 7, 9 the answer is 1, because 4 is the first number that appears once.",
    asks: [pick("predict", "Crates: 6, 2, 6, 2, 8. What do you return?", ["4", "8", "0"], "Only 8 appears once, and it stands at index 4.")],
  },
  sample: { list: [17, 8, 23, 17, 8, 42, 23] }, drill: { list: [12, 31, 12, 26, 9] },
  plan: ["Prepare an empty map of counts", "First walk: a new number gets count 1", "A known number gets one more", "Second walk, from the left: look up the count", "Count 1? Return this index", "None found? Return -1"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "crate", y: 26, tone: seen(path) }) }),
  why: "To know whether a crate has a copy, you'd have to look at all the others. A hash map remembers every count, and finds it in one step, because the number itself says where it's kept.",
  choose: pick("world", "What does the hash map save you?", ["Comparing each crate with all the others", "Reading the crates at all", "The second walk"], "Every crate still has to be read. But the question “have I seen this one?” now takes one step, and not n."),
  practice: [
    bug("This finds copies, but sometimes calls a copied crate unique. Which line is wrong?", "counts = {}\nfor i, c in enumerate(crates):\n    counts[c] = counts.get(c, 0) + 1\n    if counts[c] == 1:\n        return i\nreturn -1", 4, "It checks while it's still counting. The first crate always has a count of 1 at that moment. All the counting has to be finished first, in a walk of its own."),
    order("Arrange the hunt.", ["Make an empty map", "Count every crate", "Start again from the left", "Look up each crate's count", "Return the index of the first count of 1"], "You can only trust the counts once every crate has been counted."),
  ],
  task: code({
    fn: "firstUncopied", params: ["crates"], title: "Find the honest crate", brief: "Return the index of the first crate whose number appears exactly once, or -1 if there is none.",
    hints: ["Use an object or Map in JavaScript, a dict in Python, a HashMap in Java, an unordered_map in C++.", "Walk twice: first count, then look up.", "In the second walk, go from left to right and return the index at once."],
    tests: [["The pier", [17, 8, 23, 17, 8, 42, 23], 5], ["The first is honest", [4, 9, 9], 0], ["All copied", [3, 5, 5, 3], -1], ["Three copies", [6, 6, 6, 1], 3], ["One crate", [12], 0], ["Empty pier", [], -1], ["Below zero", [-2, 0, -2], 1], ["400 honest crates", { n: 400, start: 10, step: 3 }, 0]],
    js: "function firstUncopied(crates) {\n  const counts = new Map();\n  for (let i = 0; i < crates.length; i++) {\n    const crate = crates[i];\n    counts.set(crate, (counts.get(crate) ?? 0) + 1);\n  }\n  for (let i = 0; i < crates.length; i++) {\n    if (counts.get(crates[i]) === 1) return i;\n  }\n  return -1;\n}",
    py: "def firstUncopied(crates):\n    counts = {}\n    for crate in crates:\n        counts[crate] = counts.get(crate, 0) + 1\n    for i, crate in enumerate(crates):\n        if counts[crate] == 1:\n            return i\n    return -1",
  }),
  ways: [
    { name: "Compare with all others", how: "For each crate, search the whole pier.", steps: (n) => n * n, time: "O(n²)", space: "O(1)" },
    { name: "Count in a map", how: "Two walks and one-step lookups.", steps: (n) => 2 * n, time: "O(n)", space: "O(n)" },
  ],
  edge: pick("choice", "Crates 17 and 42 both go to warehouse 2. Are their counts mixed up?", ["No, each number has its own card there", "Yes, so the map is wrong", "Only if they arrive together"], "That's a collision. The warehouse keeps the full number on each card, so it can tell them apart. It only takes a moment longer."),
  costs: [pick("cost", "The map way takes O(n) time. What does it cost?", ["O(n) memory for the counts", "Nothing at all", "O(n²) memory"], "If all crates are different, there's one card for each. Time is bought with memory."), pick("cost", "All keys land in the same warehouse. How slow is one lookup then?", ["O(n)", "O(1)", "O(log n)"], "Then you'd have to read every card in that warehouse. A good hash spreads the keys out, so this is rare.")],
  lines: { hit: ["You looked in the right warehouse!", "One step? ONE?", "My beautiful copies..."], miss: ["The number tells you the door. Do the sum.", "A copy counts wherever it lies."], fail: "Glub! You opened a false crate. See how far your spell read.", beaten: "Counted. Every last one of me, counted.", restored: "The false crates sink, and the harbour smells of salt and rope again." },
  concepts: ["Counting with a map", "Keys and buckets", "Collisions", "Trading memory for time"],
  revise: { concept: "one-step-crate", choice: "matching-cargo", steps: "harbour-ledger", code: "harbour-ledger", edge: "two-crates", cost: "two-crates" },
};
