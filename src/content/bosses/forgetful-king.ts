// Dynamic Programming Kingdom: the Forgetful King.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, choice, film, row, seen, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film(), n = list.length, best: number[] = [], from: number[] = [];
  const before = (i: number) => (i < 0 ? (i === -1 ? 0 : Infinity) : best[i]);
  const show = (now: number, good: number[] = []): Picture => {
    const size = Math.min(0.9, 8 / n), tone = (k: number) => (good.includes(k) ? "good" as const : k === now ? "now" as const : k === now - 1 || k === now - 2 ? "hold" as const : undefined);
    const links: Link[] = now >= 0 && now < n ? [1, 2].filter((d) => now - d >= 0).map((d) => ({ id: `d${d}`, a: `b${now - d}`, b: `b${now}`, way: true, bend: d * 5, tone: best[now] !== undefined && from[now] === now - d ? "good" as const : "hold" as const })) : [];
    return {
      items: [...row(list, { art: "tile", y: 13, size, tone }), ...list.map((_, k): Item => ({ id: `b${k}`, x: across(k, n), y: 38, art: "card", label: best[k] === undefined ? "?" : String(best[k]), tone: tone(k), size: size * 0.95 }))],
      links, words: [{ id: "a", x: 50, y: 4, text: "What each tile costs" }, { id: "b", x: 50, y: 48, text: "The table: cheapest way to stand on each tile" }],
    };
  };
  const ask = (i: number) => {
    if (i >= n) return undefined;
    const a = before(i - 1), b = before(i - 2), low = Math.min(a, b), right = list[i] + low, wrong = [list[i] + (b === Infinity ? a + 1 : Math.max(a, b)), list[i], a + 1, right + 2].filter((x, k, all) => x !== right && all.indexOf(x) === k);
    return choice(`Tile ${i} costs ${list[i]}. What goes into the table at ${i}?`, [String(right), String(wrong[0]), String(wrong[1])], i === 0 ? `You come straight from the ground, which costs nothing. So it's just ${list[0]}.` : `You come from tile ${i - 1}, at ${a}, or from ${i === 1 ? "the ground, at 0" : `tile ${i - 2}, at ${b}`}. Take the cheaper one, ${low}, and add ${list[i]}.`);
  };
  if (n) f.shot("The table is empty. The ground costs nothing, and from there you reach tile 0 or tile 1.", show(-9), 0, { facts: [["table", "empty"]], ask: ask(0) });
  else f.shot("There are no tiles, so it costs nothing.", { items: [], words: [{ id: "a", x: 50, y: 24, text: "No tiles at all" }] }, 4, { result: 0 });
  for (let i = 0; i < n; i++) {
    f.tick();
    const a = before(i - 1), b = before(i - 2);
    best[i] = list[i] + Math.min(a, b); from[i] = b < a ? i - 2 : i - 1;
    f.shot(i === 0 ? `Tile 0 comes straight from the ground: ${best[0]}.` : `The cheaper way here comes from ${from[i] < 0 ? "the ground" : `tile ${from[i]}`}: ${Math.min(a, b)} + ${list[i]} = ${best[i]}. Write it down.`, show(i), i ? 2 : 1, { facts: [["table", best.join(", ")]], ask: ask(i + 1) ?? (n > 1 ? choice(`The exit lies past the last tile. You can leave from tile ${n - 1}, at ${best[n - 1]}, or tile ${n - 2}, at ${best[n - 2]}. What's the answer?`, [String(Math.min(best[n - 1], best[n - 2])), String(best[n - 1] + best[n - 2]), ...(best[n - 1] !== best[n - 2] ? [String(Math.max(best[n - 1], best[n - 2]))] : [String(best[n - 1] + 1)])], "You leave from only one of them, so take the cheaper one.") : undefined) });
  }
  if (n) {
    const answer = Math.min(before(n - 1), before(n - 2)), way: number[] = [];
    for (let k = before(n - 2) < before(n - 1) ? n - 2 : n - 1; k >= 0; k = from[k]) way.push(k);
    f.shot(`Leave from the cheaper of the last two. The cheapest way costs ${answer}.`, show(-9, way), 4, { result: answer });
  }
  return f.steps;
}

export const forgetfulKing: Battle = {
  slug: "forgetful-king", land: "dynamic-programming-kingdom", name: "The Forgetful King", title: "He never writes anything down", art: "forgetful-king",
  defence: { name: "Wall of Repeated Sums", shape: "wall", colour: 0xffb8e0 },
  story: ["The Forgetful King has worked on the same sum all his life. Whenever he gets a small answer, he forgets it and starts over.", "The tiles to his throne each cost gold to step on. He'd pay a fortune to know the cheapest way, and he has asked four thousand times."],
  taunt: "Shh, I'm counting! Seven and... seven and... Now you've done it. From the beginning!",
  goal: "Find the cheapest way across the tiles, and solve every small problem only once.",
  understand: {
    problem: "You stand before tile 0. Every move takes you 1 or 2 tiles forward, and every tile you step on costs its number. Get past the last tile as cheaply as you can.",
    input: "tiles: the cost of each tile", output: "The lowest total cost", limits: ["You may begin with tile 0 or tile 1.", "You may leave from the last tile or the one before it.", "Costs are never below 0. With no tiles, the answer is 0."],
    example: "Tiles 4, 1, 5: step on tile 1, then jump past the end. The cost is 1.",
    asks: [pick("predict", "Tiles 3, 9, 2, 1. What's the lowest cost?", ["5", "10", "6"], "Tile 0, tile 2, and out: 3 + 2 = 5. Starting on tile 1 costs 9 at once.")],
  },
  sample: { list: [3, 2, 7, 1, 4, 6] }, drill: { list: [5, 1, 2, 8, 3] },
  plan: ["Make a table with one place for each tile", "The first tile costs just itself", "Each next one: its cost plus the cheaper of the two before", "Write every answer down", "Return the cheaper of the last two"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "tile", y: 26, tone: seen(path) }) }),
  why: "The cheapest way to a tile only depends on the two tiles before it. Those answers are needed again and again, so it pays to write each one down once.",
  choose: pick("world", "What tells you to use dynamic programming here?", ["The same small answers are needed many times", "The tiles are in a row", "The costs are not sorted"], "Tile 5 asks for tiles 4 and 3. Tile 4 asks for tile 3 again. Without a table, tile 3 is worked out over and over."),
  practice: [
    bug("This table is right until tile 1. Which line is wrong?", "best = [0] * n\nbest[0] = tiles[0]\nbest[1] = tiles[1] + best[0]\nfor i in range(2, n):\n    best[i] = tiles[i] + min(best[i-1], best[i-2])\nreturn min(best[-1], best[-2])", 3, "You may begin on tile 1 directly. So it costs only tiles[1], and tile 0 needn't be paid."),
    order("Arrange the way to a dynamic programming solution.", ["Say what one place in the table means", "Find how it follows from earlier places", "Fill in the first places by hand", "Fill the rest from left to right", "Read the answer from the table"], "Without a clear meaning for each place, you can't say how one follows from another."),
  ],
  task: code({
    fn: "cheapestWay", params: ["tiles"], gives: "amount", title: "Pay the least", brief: "You stand before tile 0 and move 1 or 2 tiles at a time. Every tile you step on costs its number. Return the lowest total cost to get past the last tile. With no tiles, return 0.",
    hints: ["Let best[i] be the lowest cost of standing on tile i.", "best[i] is tiles[i] plus the smaller of best[i-1] and best[i-2]. The ground before tile 0 costs 0.", "You only ever need the last two answers, so two variables are enough."],
    tests: [["The throne room", [3, 2, 7, 1, 4, 6], 7], ["Jump over the dear one", [4, 1, 5], 1], ["Begin on tile 0", [3, 9, 2, 1], 5], ["The biggest step isn't best", [1, 100, 1, 1, 100, 1], 4], ["One tile", [8], 0], ["No tiles", [], 0], ["300 tiles", { n: 300, start: 1, step: 0 }, 150]],
    js: "function cheapestWay(tiles) {\n  let two = 0, one = 0;\n  for (let i = 0; i < tiles.length; i++) {\n    const here = tiles[i] + (i === 0 ? 0 : Math.min(one, two));\n    two = i === 0 ? 0 : one;\n    one = here;\n  }\n  return Math.min(one, two);\n}",
    py: "def cheapestWay(tiles):\n    two, one = 0, 0\n    for i, cost in enumerate(tiles):\n        here = cost + (0 if i == 0 else min(one, two))\n        two = 0 if i == 0 else one\n        one = here\n    return min(one, two)",
  }),
  ways: [
    { name: "Forget everything", how: "Work out each tile from the start again.", steps: (n) => Math.round(1.45 * 1.618 ** n), time: "O(1.6ⁿ)", space: "O(n)" },
    { name: "Write it down", how: "Each place in the table is filled once.", steps: (n) => n, time: "O(n)", space: "O(n), or O(1) with two variables" },
  ],
  edge: pick("choice", "There's only one tile, and it costs 8. What's the answer?", ["0: jump straight over it", "8", "4"], "A move may cover 2 tiles, so the first one takes you past it. A single tile is worth a test of its own."),
  costs: [pick("cost", "How long does filling the table take?", ["O(n)", "O(n²)", "O(2ⁿ)"], "There are n places, and each needs only one comparison and one addition."), pick("faster", "Which memory can be saved?", ["Keep only the last two answers", "Keep only the first answer", "None, the whole table is needed"], "Each place looks back two steps and no further. Two variables bring the memory down to O(1).")],
  lines: { hit: ["Seven! It was seven! Write that down!", "I... remember that one.", "So you keep them all in a table?"], miss: ["That's what I always do. Start over!", "Where could you have come from? There are only two ways."], fail: "Lost count again, both of us. See which tiles your spell read.", beaten: "Seven. It's seven. I can finally stop counting.", restored: "The wall of sums falls quiet, and the palace garden bursts into flower." },
  concepts: ["Overlapping subproblems", "Building a table", "Dependencies", "Saving memory"],
  revise: { concept: "remembered-steps", choice: "remembered-steps", steps: "palace-tiles", code: "palace-tiles", edge: "palace-tiles", cost: "treasure-bag" },
};
