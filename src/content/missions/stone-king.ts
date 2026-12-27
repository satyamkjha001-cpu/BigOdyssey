// The mission "The Stone King".
import { TOWERS, onePass, scattered } from "./numbers";
import type { Mission } from "./types";

export const stoneKing: Mission = {
  slug: "stone-king", theme: "meadow",
  story: "The Stone King guards the road to Search Desert. He only yields to someone who can walk the array and remember the best at the same time.",
  boss: {
    name: "The Stone King", art: "king", taunt: "Show me where my tallest tower stands, not how tall it is!",
    task: {
      fn: "tallestPosition", params: ["towers"], title: "Find where the tallest stands",
      brief: "Return the index of the tallest tower. If several are equally tall, return the first of them. If there are no towers, return -1.",
      starter: "function tallestPosition(towers) {\n\n}\n", hints: [], limit: onePass,
      tests: [
        { name: "The royal towers", list: TOWERS, expected: 5 },
        { name: "Tallest comes first", list: [50, 20, 30], expected: 0 },
        { name: "Twin towers", list: [3, 9, 9, 1], expected: 1 },
        { name: "Below sea level", list: [-7, -3, -4], expected: 1 },
        { name: "No towers", list: [], expected: -1 },
        { name: "500 towers", list: scattered(500), expected: scattered(500).indexOf(Math.max(...scattered(500))) },
      ],
      answer: "function tallestPosition(towers) { let at = -1, best = -Infinity; for (let i = 0; i < towers.length; i++) { const t = towers[i]; if (t > best) { best = t; at = i; } } return at; }",
    },
  },
};
