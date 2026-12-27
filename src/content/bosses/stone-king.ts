// Array Kingdom: the Stone King counts his towers.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, film, row, seen, type Input } from "@/game/battle/picture";
import { TOWERS } from "../missions/numbers";
import { stoneKing as mission } from "../missions/stone-king";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film();
  let best = 0;
  const show = (i: number) => ({ items: row(list, { art: "tower", tall: true, y: 30, tone: (k) => (k === i ? "now" : k === best ? "hold" : k < i ? "off" : undefined), tag: (k) => (k === best ? "best" : k === i ? "i" : undefined) }) });
  const next = (i: number) => {
    if (i >= list.length) return undefined;
    const up = list[i] > list[best];
    return choice(`Best is index ${best}, height ${list[best]}. Tower ${i} is ${list[i]} high. What happens to best?`, up ? [`It moves to index ${i}`, `It stays at ${best}`, `It becomes ${list[i]}`] : [`It stays at ${best}`, `It moves to index ${i}`, "It starts again at 0"],
      up ? `${list[i]} is higher than ${list[best]}, so the best place is now ${i}. We remember the index, not the height.` : `${list[i]} isn't higher than ${list[best]}. An equal tower doesn't win either, because the first one counts.`);
  };
  if (!list.length) { f.shot("There are no towers, so the answer is -1.", { items: [], words: [{ id: "t", x: 50, y: 24, text: "An empty field" }] }, 0, { result: -1 }); return f.steps; }
  f.tick();
  f.shot("Start with tower 0. It's the tallest so far, because it's the only one we've seen.", show(0), 0, { facts: [["best", 0], ["height", list[0]]], ask: next(1) });
  for (let i = 1; i < list.length; i++) {
    f.tick();
    const up = list[i] > list[best], old = list[best];
    if (up) best = i;
    f.shot(up ? `${list[i]} is higher than ${old}. Remember index ${i} instead.` : `${list[i]} isn't higher than ${old}. Keep index ${best}.`, show(i), up ? 3 : 2, { facts: [["best", best], ["height", list[best]]], ask: next(i + 1) });
  }
  f.shot(`One walk along the row, and the answer is index ${best}.`, { items: row(list, { art: "tower", tall: true, y: 30, tone: (k) => (k === best ? "good" : "off"), tag: (k) => (k === best ? "answer" : undefined) }) }, 4, { facts: [["best", best]], result: best });
  return f.steps;
}

export const stoneKing: Battle = {
  slug: "stone-king", land: "array-kingdom", name: "The Stone King", title: "Lord of the numbered towers", art: "stone-king",
  defence: { name: "Wall of Towers", shape: "wall", colour: 0xb9a0ff },
  story: ["The Stone King has stood here for a hundred years, and he has forgotten where his tallest tower is.", "Until someone tells him, nobody may use the road to the desert."],
  taunt: "Show me where my tallest tower stands, not how tall it is!",
  goal: "Find the index of the tallest tower in one walk along the row.",
  understand: {
    problem: "The towers stand in a row, numbered from 0. Find where the tallest one stands.",
    input: "towers: the heights, from left to right", output: "The index of the tallest tower", limits: ["If several are equally tall, give the first.", "With no towers at all, return -1.", "Heights can be below 0. Some towers sank."],
    example: "For heights 4, 9, 6 the answer is 1, because 9 stands at index 1.",
    asks: [pick("predict", "The heights are 8, 3, 8. What do you tell the king?", ["0", "2", "8"], "Both 8s are the tallest, and the first of them stands at index 0. The answer is a place, not a height.")],
  },
  sample: { list: TOWERS }, drill: { list: [9, 14, 14, 6, 21, 17] },
  plan: ["Remember index 0 as the best", "Walk to each next tower", "Is it higher than the best one?", "If so, remember its index", "Return the index you remember"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "tower", tall: true, y: 30, tone: seen(path) }) }),
  why: "The towers are in no order, so any of them could be the tallest and each has to be seen once. Seeing each one only once is the best anyone can do.",
  choose: pick("world", "The towers are in no order. Which plan is best?", ["Walk once and remember the index of the best so far", "Check the middle tower and drop half", "Sort the towers, then take the last one"], "Halving only works on sorted rows. Sorting moves the towers, so you'd lose their places. One walk is enough."),
  practice: [
    bug("The king fell over a bug in his own spell. Which line is wrong?", "best = 0\nfor i in range(1, len(towers)):\n    if towers[i] > best:\n        best = i\nreturn best", 3, "It compares a height with an index. It has to compare towers[i] with towers[best]."),
    order("Put the king's walk in order.", ["Remember index 0 as the best", "Go to the next tower", "Compare it with the tower at best", "If it's higher, remember its index", "After the last tower, return best"], "You need something to compare with before you walk, and the answer is only known after the last tower."),
  ],
  task: { ...mission.boss!.task, hints: ["Keep two things: the best height so far and the index where it stands.", "Start with index -1, so that an empty row already gives the right answer.", "Use > and not >=. Then the first of two equal towers wins."] },
  ways: [
    { name: "Compare every pair", how: "Check each tower against all the others.", steps: (n) => n * n, time: "O(n²)", space: "O(1)" },
    { name: "One walk", how: "Remember the best so far.", steps: (n) => n, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "All towers sank: -7, -3, -4. What goes wrong if best height starts at 0?", ["No tower beats 0, so none is found", "The loop never ends", "It returns the last index"], "Every height is below 0, so nothing is ever higher than the start. Begin with the first tower, or with minus infinity."),
  costs: [pick("cost", "How does the time grow for one walk over n towers?", ["O(n)", "O(log n)", "O(n²)"], "Twice as many towers take twice as many looks."), pick("cost", "How much extra memory does it need?", ["O(1): two numbers", "O(n): a copy of the row", "O(log n)"], "Only the best height and its index are kept, however long the row is.")],
  lines: { hit: ["Hm. That is where it stands.", "My wall shakes. Go on.", "You count from zero. Good."], miss: ["You told me how tall. I asked where.", "Look at the tower you remember, not the one you like."], fail: "One of my towers fooled your spell. Watch where it walked.", beaten: "So there it stood, all along. The road is yours.", restored: "The towers stop trembling, and the road to the desert opens." },
  concepts: ["Traversal", "Keeping the best so far", "Index and value"],
  revise: { concept: "lost-treasure", choice: "tallest-tower", steps: "tallest-tower", code: "tallest-tower", edge: "tallest-tower", cost: "toll-road" },
};
