// The mission "The Tallest Tower".
import { code } from "./quests/make";
import { maxTrace } from "@/game/lessons/trace";
import { TOWERS, onePass, scattered } from "./numbers";
import type { Mission } from "./types";

export const tallestTower: Mission = {
  slug: "tallest-tower", theme: "meadow",
  story: "The king will light a beacon on the tallest tower of Tower Hill. You can only look at one tower at a time.",
  tale: { scene: "Fog is rolling in, and the king wants a beacon lit where every ship can see it.", problem: "Tower Hill has many towers, and from the ground you can only measure one at a time.", goal: "Find the height of the tallest tower in a single walk.", stakes: "A beacon on the wrong tower is hidden behind a taller one, and ships will hit the rocks." },
  idea: { name: "Best so far", what: "Carry one value as you walk, and replace it only when something beats it.", when: "Use it to find a largest, smallest, longest or cheapest item in one pass.", time: "O(n): each element is compared once", space: "O(1): one remembered value", versus: "Sorting first also puts the tallest at the end, but costs O(n log n) and moves everything. For one answer, a single pass is cheaper." },
  lesson: {
    thing: "tower", values: TOWERS,
    exploreGoal: "Visit all 8 towers and read their heights.",
    exploreDone: "You've seen every height. You probably kept one number in your head as you walked: the tallest so far. That is the whole idea.",
    cards: [
      { title: "Remember one thing, not everything", text: "To find the tallest tower you don't need to remember every height. Keep only the best so far, and compare each new tower with it.", strip: { values: TOWERS, mark: [3], caption: "After index 3, the best so far is 25." } },
      { title: "Start with the first tower", text: "Set best to towers[0], not to 0. If every number were negative, starting at 0 would give an answer that isn't even in the array.", strip: { values: [-5, -2, -9], mark: [1], caption: "The largest here is -2. Starting from 0 would wrongly return 0." } },
      { title: "Update only when it's beaten", text: "If the new tower is taller, it becomes the best. Otherwise nothing changes. After one pass, best is the answer.", strip: { values: TOWERS, mark: [0, 1, 3, 5], caption: "The best changes four times: 12, 19, 25, 31." } },
    ],
    quiz: [
      { ask: "Why start with best = towers[0]?", options: ["It is always the tallest", "It works even if all numbers are negative", "Loops must start at 0"], right: 1, why: "best must begin as a real value from the array, so that any comparison is fair." },
      { ask: "Best so far is 25 and the next tower is 16. What happens?", options: ["best becomes 16", "best stays 25", "best becomes 41"], right: 1, why: "16 doesn't beat 25, so nothing changes." },
      { ask: "How many passes over the array do you need?", options: ["One", "One for every tower", "Two"], right: 0, why: "Each tower is compared once with the best so far, so one pass is enough." },
    ],
    interact: "steps", interactGoal: "Find the tallest tower. Carry only one number with you: the best so far.",
    trace: maxTrace(TOWERS),
    task: {
      fn: "tallest", params: ["towers"], gives: "value", title: "Write the lookout",
      brief: "Return the largest number in towers. There is always at least one tower.",
      starter: "function tallest(towers) {\n  let best = towers[0];\n  // Compare every other tower with best.\n\n  return best;\n}\n",
      hints: ["Loop from index 1, because index 0 is already your best so far.", "If towers[i] is greater than best, set best to towers[i]."],
      limit: onePass,
      tests: [
        { name: "Tower Hill", list: TOWERS, expected: 31 },
        { name: "Tallest comes first", list: [90, 4, 60], expected: 90 },
        { name: "Below sea level", list: [-5, -2, -9], expected: -2 },
        { name: "One tower", list: [42], expected: 42 },
        { name: "300 towers", list: scattered(300), expected: Math.max(...scattered(300)) },
      ],
      answer: "function tallest(towers) { let best = towers[0]; for (let i = 1; i < towers.length; i++) { const t = towers[i]; if (t > best) best = t; } return best; }",
    },
  },
  twist: {
    story: "The tallest tower is under repair. The lookout has to stand on the next best one, and it must be truly lower, not just another of the same height.",
    why: "One memory isn't enough. When a new tallest appears, the old one becomes second, so you keep two values and pass one down.",
    task: code({
      fn: "secondTallest", params: ["towers"], gives: "value", title: "The next best view", brief: "Return the second largest height in towers. Towers as tall as the tallest don't count. There are always at least two different heights.",
      hints: ["Keep two values: the tallest so far, and the tallest of the rest.", "When a tower beats the tallest, the old tallest moves down to second place.", "A tower between the two only replaces the second. One that equals the tallest changes nothing."],
      tests: [["Tower Hill", TOWERS, 28], ["Tallest comes first", [90, 4, 60], 60], ["Two tallest towers", [9, 5, 9], 5], ["Always rising", [1, 2, 3], 2], ["Below sea level", [-5, -2, -9], -5], ["300 towers", scattered(300), [...new Set(scattered(300))].sort((a, b) => b - a)[1]]],
      js: `function secondTallest(towers) {
  let best = -Infinity, second = -Infinity;
  for (let i = 0; i < towers.length; i++) {
    const t = towers[i];
    if (t > best) {
      second = best;
      best = t;
    } else if (t > second && t < best) second = t;
  }
  return second;
}`,
      py: `def secondTallest(towers):
    best = second = float("-inf")
    for t in towers:
        if t > best:
            second = best
            best = t
        elif second < t < best:
            second = t
    return second`,
    }),
  },
  boss: {
    name: "Tower Golem", art: "levels/tallest-tower", taunt: "Anyone can find one champion. Count them all!",
    task: {
      fn: "countRecords", params: ["towers"], gives: "count", title: "Count the record breakers",
      brief: "A record breaker is taller than every tower before it. The first tower always counts. Return how many record breakers there are, or 0 if there are no towers.",
      starter: "function countRecords(towers) {\n\n}\n", hints: [], limit: onePass,
      tests: [
        { name: "Tower Hill", list: TOWERS, expected: 4 },
        { name: "Always rising", list: [1, 2, 3, 4], expected: 4 },
        { name: "Always falling", list: [9, 7, 3], expected: 1 },
        { name: "Equal heights", list: [5, 5, 8, 8], expected: 2 },
        { name: "Below sea level", list: [-8, -9, -3], expected: 2 },
        { name: "No towers", list: [], expected: 0 },
        { name: "400 towers", list: { n: 400, start: 1, step: 1 }, expected: 400 },
      ],
      answer: "function countRecords(towers) { let best = -Infinity, count = 0; for (let i = 0; i < towers.length; i++) { const t = towers[i]; if (t > best) { best = t; count++; } } return count; }",
    },
  },
};
