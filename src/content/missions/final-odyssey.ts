// The last battle: "The Final Odyssey".
import { onePass } from "./numbers";
import type { Mission } from "./types";

export const finalOdyssey: Mission = {
  slug: "final-odyssey", theme: "desert",
  story: "The Keeper of the Citadel has watched your whole journey, its good days and its bad ones. Find the best stretch of it, in one pass and without a copy.",
  boss: {
    name: "The Keeper", art: "djinn", taunt: "Good days and bad days. Which stretch of your journey was worth the most?",
    task: {
      fn: "bestStretch", params: ["days"], title: "Find the best stretch",
      brief: "Each day has a value, and bad days are below 0. Return the largest total of one or more days in a row. There is always at least one day. You may read each day only a few times.",
      gives: "amount", starter: "function bestStretch(days) {\n\n}\n", hints: [], limit: onePass,
      tests: [
        { name: "The whole journey", list: [-2, 1, -3, 4, -1, 2, 1, -5, 4], expected: 6 },
        { name: "Only good days", list: [3, 1, 2], expected: 6 },
        { name: "Only bad days", list: [-4, -2, -7], expected: -2 },
        { name: "One day", list: [5], expected: 5 },
        { name: "Worth going on", list: [5, -2, 4], expected: 7 },
        { name: "400 days", list: { n: 400, start: -100, step: 1 }, expected: 44850 },
      ],
      answer: "function bestStretch(days) {\n  let best = -Infinity, here = 0;\n  for (let i = 0; i < days.length; i++) {\n    here = Math.max(here, 0) + days[i];\n    best = Math.max(best, here);\n  }\n  return best;\n}\n",
      python: "def bestStretch(days):\n    best, here = float(\"-inf\"), 0\n    for day in days:\n        here = max(here, 0) + day\n        best = max(best, here)\n    return best\n",
    },
  },
};
