// Greedy Kingdom: Aurix, the dragon who takes the biggest coin.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, click, film, pitch, row, seen, type Input, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film(), n = list.length, marks: number[] = [0];
  let leaps = 0, here = 0;
  const reach = (i: number) => Math.min(n - 1, i + list[i]);
  const show = (now: number, a: number, b: number, best = -1): Picture => ({
    items: row(list, { art: "stone", y: 28, tone: (k) => (k === now ? "now" : k === best ? "good" : marks.includes(k) ? "hold" : undefined), tag: (k) => (k === here ? "hero" : k === best ? "farthest" : undefined) }),
    zones: a <= b ? [{ id: "z", x: across(a, n) - pitch(n) / 2, y: 17, w: (b - a + 1) * pitch(n), h: 24, label: `one leap from ${here}`, tone: "hold" }] : [],
    links: marks.slice(1).map((m, k) => ({ id: `m${k}`, a: `i${marks[k]}`, b: `i${m}`, bend: 14, way: true, tone: "good" as const })),
    words: [{ id: "l", x: 50, y: 4, text: `Leaps: ${leaps}`, tone: "hold" }],
  });
  if (n <= 1) { f.shot("The hero stands on the last stone already. No leap is needed.", show(0, 1, 0), 0, { result: 0 }); return f.steps; }
  while (here < n - 1) {
    const a = here + 1, b = reach(here);
    if (b < a) { f.shot(`Stone ${here} is a 0. There's no way on, so the answer is -1.`, show(here, 1, 0), 4, { facts: [["leaps", leaps]], result: -1 }); return f.steps; }
    if (b >= n - 1) { f.tick(); leaps++; marks.push(n - 1); const was = here; here = n - 1; f.shot(`From stone ${was}, the last stone is within reach. Leap ${leaps} ends the crossing.`, show(-1, 1, 0, n - 1), 3, { facts: [["leaps", leaps]], result: leaps }); return f.steps; }
    let best = a;
    for (let k = a; k <= b; k++) { f.tick(); if (k + list[k] > best + list[best]) best = k; }
    const top = best + list[best], ties = Array.from({ length: b - a + 1 }, (_, k) => a + k).filter((k) => k + list[k] === top);
    f.shot(`From stone ${here} one leap reaches stones ${a}${a === b ? "" : ` to ${b}`}. Don't take the farthest one. Ask which of them leads on the farthest.`, show(-1, a, b), 1, { facts: [["leaps", leaps]], ask: click("Which stone should the hero leap to?", ties.map((k) => `i${k}`), `Add each stone's number to its index: ${Array.from({ length: b - a + 1 }, (_, k) => `${a + k} + ${list[a + k]} = ${a + k + list[a + k]}`).join(", ")}. The largest wins.`) });
    leaps++; marks.push(best);
    const old = here; here = best;
    f.shot(`Stone ${best} leads on to ${Math.min(top, n - 1)}, farther than the others. Leap ${leaps}: from ${old} to ${best}.`, show(best, 1, 0), 2, { facts: [["leaps", leaps], ["reach", Math.min(top, n - 1)]] });
    if (top <= best) { f.shot(`But stone ${best} is a 0, and nothing leads on. The answer is -1.`, show(best, 1, 0), 4, { facts: [["leaps", leaps]], result: -1 }); return f.steps; }
  }
  return f.steps;
}

export const hoardDragon: Battle = {
  slug: "hoard-dragon", land: "greedy-kingdom", name: "Aurix the Hoarder", title: "Takes the biggest, always", art: "hoard-dragon",
  defence: { name: "Barrier of Gold", shape: "plates", colour: 0xffe06a },
  story: ["Aurix sleeps on a river of gold. She has always grabbed what glitters most, and she's never regretted it. So she says.", "Stepping stones lead across. Each one shows how far you may leap from it. She wakes after a few leaps, so every one counts."],
  taunt: "Leap as far as you can, morsel! Always the biggest leap! What could go wrong?",
  goal: "Cross the river with the fewest leaps.",
  understand: {
    problem: "You stand on stone 0. The number on a stone is the longest leap you may make from it. Reach the last stone with as few leaps as you can.",
    input: "stones: the longest leap from each stone", output: "The fewest leaps to the last stone", limits: ["You may leap shorter than the number says.", "If the last stone can't be reached, return -1.", "There is always at least one stone. With only one, the answer is 0."],
    example: "Stones 2, 3, 1, 1, 4: leap 1 to stone 1, then 3 to the end. That's 2 leaps.",
    asks: [pick("predict", "Stones 1, 4, 1, 1, 1, 0. How many leaps at least?", ["2", "5", "1"], "The first leap can only be 1. It lands on the 4, and from there the last stone is exactly 4 away.")],
  },
  sample: { list: [3, 1, 4, 1, 1, 2, 3, 1, 0, 1] }, drill: { list: [1, 2, 3, 1, 1, 2, 1, 1, 0] },
  plan: ["Stand on stone 0 with no leaps", "Look at every stone within one leap", "Leap to the one that leads on the farthest", "Stop when the last stone is within reach", "If you can't get any farther, return -1"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "stone", y: 26, tone: seen(path) }) }),
  why: "The stone that leads farthest can go anywhere the others can, and beyond. So choosing it is never a mistake, and you don't have to try all the ways.",
  choose: pick("world", "What makes a greedy choice safe here?", ["The stone that leads farthest reaches everything the others reach", "The largest number is always the best", "Greedy is always safe"], "It's index plus number that counts, not the number alone. And greedy isn't always safe: you need a reason like this one."),
  practice: [
    bug("Aurix wrote this. It takes too many leaps. Which line is wrong?", "best = here + 1\nfor k in range(here + 1, here + stones[here] + 1):\n    if stones[k] > stones[best]:\n        best = k\nhere = best\nleaps += 1", 3, "It compares only the numbers. A 3 that lies two stones farther on beats a 4. Compare k + stones[k] with best + stones[best]."),
    order("Arrange one greedy round.", ["Find all stones within one leap", "Work out how far each of them leads", "Pick the one that leads farthest", "Leap there and count one"], "You have to know every candidate before you can say which is best."),
  ],
  task: code({
    fn: "fewestLeaps", params: ["stones"], gives: "count", title: "Outsmart the dragon", brief: "From index i you may leap forward by up to stones[i] places. Return the fewest leaps from index 0 to the last index, or -1 if it can't be reached. There is always at least one stone.",
    hints: ["Keep two borders: the end of the current leap, and the farthest place seen so far.", "Go through the stones once. Update farthest with i + stones[i].", "When i arrives at the end of the current leap, count one more, and move the end to farthest. If that isn't any farther, return -1."],
    tests: [["Aurix's river", [3, 1, 4, 1, 1, 2, 3, 1, 0, 1], 3], ["The biggest leap isn't best", [2, 3, 1, 1, 4], 2], ["Stuck on a zero", [1, 0, 3], -1], ["One big leap", [5, 0, 0, 0, 0, 0], 1], ["Already there", [0], 0], ["Two stones", [1, 0], 1], ["400 stones", { n: 400, start: 1, step: 0 }, 399]],
    js: "function fewestLeaps(stones) {\n  let leaps = 0, end = 0, farthest = 0;\n  for (let i = 0; i < stones.length - 1; i++) {\n    farthest = Math.max(farthest, i + stones[i]);\n    if (i === end) {\n      if (farthest === i) return -1;\n      leaps++;\n      end = farthest;\n    }\n  }\n  return leaps;\n}",
    py: "def fewestLeaps(stones):\n    leaps = end = farthest = 0\n    for i in range(len(stones) - 1):\n        farthest = max(farthest, i + stones[i])\n        if i == end:\n            if farthest == i:\n                return -1\n            leaps += 1\n            end = farthest\n    return leaps",
  }),
  ways: [
    { name: "Try every way", how: "Work out the best from each stone.", steps: (n) => (n * (n - 1)) / 2, time: "O(n²)", space: "O(n)" },
    { name: "Greedy", how: "Only follow the farthest reach.", steps: (n) => n, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "Stones 1, 0, 3. What has to be noticed at index 1?", ["Nothing leads farther than index 1", "The 3 is the largest number", "The list is short"], "The end of the leap and the farthest reach are both 1. No leap helps, so the answer is -1. Without this check, the count would be wrong."),
  costs: [pick("cost", "How often does the greedy way look at each stone?", ["Once", "Once for each leap", "n times"], "The farthest reach is updated on the way. Nobody has to go back, so the time is O(n)."), pick("choice", "Coins are 1, 3 and 4, and you have to pay 6. Does taking the biggest coin first work?", ["No: 4 + 1 + 1 is worse than 3 + 3", "Yes, it always does", "Yes, because 1 is among them"], "Here the greedy choice has no reason behind it. One counterexample is enough to rule it out.")],
  lines: { hit: ["You left the big one? And it worked?", "My gold! It's sliding!", "Farther, not bigger. Hm."], miss: ["Greedy! Just like me. And just as wrong.", "How far does it LEAD? Not how big is it."], fail: "Splash! I heard that. See which stones your spell looked at.", beaten: "So much gold... and I was never once ahead.", restored: "The gold barrier melts into the river, and the fair lights come on." },
  concepts: ["Greedy choice", "Proving a choice safe", "Farthest reach", "When greedy fails"],
  revise: { concept: "leaping-stones", choice: "fewest-coins", steps: "leaping-stones", code: "leaping-stones", edge: "ring-of-wells", cost: "festival-day" },
};
