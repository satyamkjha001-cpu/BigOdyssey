// Complexity Citadel: the Keeper asks for the best stretch of the journey.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, choice, film, pitch, row, seen, type Input, type Picture } from "@/game/battle/picture";
import { finalOdyssey as mission } from "../missions/final-odyssey";
import type { Battle } from "./types";

const signed = (v: number) => (v < 0 ? `−${-v}` : String(v));
function run({ list }: Input) {
  const f = film(), n = list.length;
  let here = 0, best = -Infinity, start = 0, from = 0, to = 0;
  const show = (now: number, a: number, b: number, end = false): Picture => ({
    items: row(list, { art: "day", y: 25, tall: true, label: signed, tone: (k) => (end ? (k >= a && k <= b ? "good" : "off") : k === now ? "now" : k >= a && k <= b ? "hold" : k < a ? "off" : undefined) }),
    zones: [{ id: "z", x: across(a, n) - pitch(n) / 2, y: 6, w: (b - a + 1) * pitch(n), h: 38, label: end ? `worth ${signed(best)}` : `this stretch: ${signed(here)}`, tone: end ? "good" : "hold" }],
  });
  const ask = (i: number) => i < n ? choice(`This stretch is worth ${signed(here)}, and day ${i} is worth ${signed(list[i])}. Carry on, or begin afresh?`, here > 0 ? [`Carry on: ${signed(here + list[i])}`, `Begin afresh: ${signed(list[i])}`] : [`Begin afresh: ${signed(list[i])}`, `Carry on: ${signed(here + list[i])}`], here > 0 ? `What you carry is above 0, so it makes any day better. Even after a bad day it can be worth keeping.` : `What you carry is ${here === 0 ? "worth nothing" : "below 0, so it only makes the next day worse"}. Leave it behind.`) : undefined;
  for (let i = 0; i < n; i++) {
    f.tick();
    const fresh = here <= 0, was = here;
    if (fresh) { here = list[i]; start = i; } else here += list[i];
    const record = here > best;
    if (record) { best = here; from = start; to = i; }
    f.shot(`${i === 0 ? `Begin on day 0, worth ${signed(here)}.` : fresh ? `The old stretch was worth ${signed(was)}. Leave it, and begin afresh with ${signed(here)}.` : `Carry on: the stretch is worth ${signed(here)} now.`}${record ? " That's the best so far." : ` The best is still ${signed(best)}.`}`, show(i, start, i), i === 0 ? 0 : fresh ? 1 : 2, { facts: [["this stretch", signed(here)], ["best", signed(best)]], ask: ask(i + 1) });
  }
  f.shot(`One walk through all the days. The best stretch runs from day ${from} to day ${to}, and it's worth ${signed(best)}.`, show(-1, from, to, true), 4, { facts: [["best", signed(best)]], result: best });
  return f.steps;
}

export const theKeeper: Battle = {
  slug: "final-odyssey", land: "complexity-citadel", name: "The Keeper", title: "The last question", art: "the-keeper",
  defence: { name: "Door of Fifteen Locks", shape: "ring", colour: 0xe0c0ff },
  story: ["Fifteen seals fit fifteen locks. Behind the door stands the Keeper, who has watched your whole journey.", "Isolde left one question with her treasure. It isn't about gold. It's about time."],
  taunt: "Good days and bad days, I saw them all. Which stretch of your journey was worth the most? And will your way still work when the journey is a thousand times longer?",
  goal: "Find the best stretch of days in a single walk, however long the journey is.",
  understand: {
    problem: "Every day of the journey has a value, and bad days are below 0. Find the stretch of neighbouring days with the largest total.",
    input: "days: the value of each day", output: "The largest total of one or more days in a row", limits: ["The stretch must hold at least one day.", "There is always at least one day.", "If all days are bad, the answer is the least bad one."],
    example: "Days 5, −2, 4: the whole journey is worth 7, more than any single day.",
    asks: [pick("predict", "Days −4, −2, −7. What's the best stretch worth?", ["−2", "0", "−13"], "At least one day has to be taken. The least bad one is −2. An empty stretch worth 0 isn't allowed.")],
  },
  sample: { list: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, drill: { list: [3, -5, 4, 2, -1, 3] },
  plan: ["Begin a stretch on day 0", "Is what you carry 0 or less? Begin afresh today", "Otherwise carry it on and add today", "Whenever it's larger than the best, remember it", "Return the best"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "day", y: 25, tall: true, label: signed, tone: seen(path) }) }),
  why: "On each day there are only two choices: carry on, or begin afresh. Whatever you carry helps if it's above 0, and hurts if it isn't. So one number tells you everything about the past.",
  choose: pick("world", "There are about n² / 2 stretches. Why is it enough to walk once?", ["Each day's best stretch follows from the day before", "Most stretches are never valid", "The days are sorted"], "That's dynamic programming with a table of one place. The best stretch that ends today is today alone, or yesterday's best plus today."),
  practice: [
    bug("This fails when every day is bad. Which line is wrong?", "best = 0\nhere = 0\nfor day in days:\n    here = max(here, 0) + day\n    best = max(best, here)\nreturn best", 1, "If all days are below 0, the best never drops below its start. Begin with the first day, or with minus infinity."),
    order("Arrange what happens on one day.", ["Look at the stretch you carry", "Drop it if it's worth 0 or less", "Add today's value", "Compare it with the best so far"], "The best can only be updated once today has been added."),
  ],
  task: { ...mission.boss!.task, hints: ["Keep two numbers: the best stretch that ends today, and the best of all.", "If the stretch so far is worth less than 0, begin again with today.", "Begin with the first day or with minus infinity, so that bad journeys work too."] },
  ways: [
    { name: "Every stretch", how: "Add up each start with each end.", steps: (n) => (n * (n + 1)) / 2, time: "O(n²)", space: "O(1)" },
    { name: "One walk", how: "Carry on, or begin afresh.", steps: (n) => n, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "The journey has a single day, worth −3. What's the answer?", ["−3", "0", "It's an error"], "One day has to be taken, and there is only one."),
  costs: [pick("cost", "The journey becomes a thousand times longer. How much longer does each way take?", ["Every stretch: a million times. One walk: a thousand times", "Both a thousand times", "Every stretch: a thousand times. One walk: the same"], "That's the question on the door. n² grows with the square, and n grows in step."), pick("cost", "Which of these grows the slowest?", ["O(log n)", "O(n)", "O(n log n)"], "The Halving Stairs: a thousand times more floors only cost ten more steps."), pick("choice", "Matching brackets, fewest roads, finding a number in a sorted row. Which tools?", ["Stack, breadth-first search, binary search", "Queue, depth-first search, hash map", "Heap, sorting, two pointers"], "The last opened closes first, rings spread evenly, and sorted rows can be halved. You've used all three on the way here.")],
  lines: { hit: ["A lock turns. I remember that day.", "Yes. You left that weight behind.", "So the journey taught you something."], miss: ["Are you still carrying that day with you?", "Look at what you hold, not at what you lost."], fail: "The door stays shut. Look back at the days your spell walked through.", beaten: "Then it was all worth it, bad days included. Come in. She's been expecting you.", restored: "Fifteen locks open at once. Light falls on Isolde Marr's treasure." },
  concepts: ["Best stretch in one pass", "Carry on or begin afresh", "Growth of n and n²", "Choosing the right tool"],
  revise: { concept: "growing-towers", choice: "growing-towers", steps: "nested-halls", code: "cellar-space", edge: "nested-halls", cost: "halving-stairs" },
};
