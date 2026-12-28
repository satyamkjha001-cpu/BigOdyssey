// Linked List Riverlands: the River Hydra, a chain of links.
import { bug, order, pick } from "@/game/lessons/asks";
import { click, film, pitch, across, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

/** The path in the river from left to right, and the loose stones below it. */
function river(next: number[], tone: (i: number) => Item["tone"], tag: (i: number) => string | undefined = () => undefined): Picture {
  const path: number[] = [];
  for (let s = next.length ? 0 : -1; s !== -1 && path.length <= next.length; s = next[s]) path.push(s);
  const loose = next.map((_, i) => i).filter((i) => !path.includes(i)), n = path.length;
  const size = Math.min(1, pitch(n) / 10);
  const items: Item[] = [
    ...path.map((i, k): Item => ({ id: `i${i}`, x: across(k, n), y: 22 + (k % 2) * 7, art: "lily", label: String(i), tone: tone(i), tag: tag(i), size })),
    ...loose.map((i, k): Item => ({ id: `i${i}`, x: across(k, loose.length), y: 42, art: "lily", label: String(i), tone: tone(i) ?? "off", size: size * 0.8 })),
  ];
  const links: Link[] = next.flatMap((to, i) => (to === -1 ? [] : [{ id: `l${i}`, a: `i${i}`, b: `i${to}`, way: true, tone: path.includes(i) ? tone(i) : "off" as const }]));
  return { items, links };
}

function run({ list: next, target = 1 }: Input) {
  const f = film();
  const show = (a: number, b: number) => river(next, (i) => (i === a ? "now" : i === b ? "hold" : undefined), (i) => (i === a && i === b ? "both" : i === a ? "scout" : i === b ? "hero" : undefined));
  let scout = next.length ? 0 : -1;
  const facts = (s: number, h: number): [string, string | number][] => [["scout", s === -1 ? "end" : s], ["hero", h]];
  const ahead = (k: number) => k < target && scout !== -1 && next[scout] !== -1 ? click(`The scout has gone ${k} of ${target} stones ahead. Where does the scout step next?`, [`i${next[scout]}`], `Follow the arrow from stone ${scout}. It points to stone ${next[scout]}. In a chain there's no other way to move.`) : undefined;
  f.shot(`The scout goes ahead first, by ${target} ${target === 1 ? "stone" : "stones"}. The hero waits at the start.`, show(scout, 0), 0, { facts: facts(scout, 0), ask: ahead(0) });
  for (let k = 0; k < target; k++) {
    if (scout === -1) { f.shot("The scout ran out of stones. The path is too short, so there is no such stone.", river(next, () => "hold"), 1, { result: -1 }); return f.steps; }
    f.tick();
    scout = next[scout];
    if (scout !== -1) f.shot(`The scout steps to stone ${scout}. That's ${k + 1} ahead.`, show(scout, 0), 1, { facts: facts(scout, 0), ask: ahead(k + 1) ?? both(scout, 0) });
  }
  function both(s: number, h: number) { return s !== -1 && next[s] !== undefined ? click(`Now both step together. Where does the hero step?`, [`i${next[h]}`], `The hero follows the arrow from stone ${h}, and the scout follows its own. The distance between them stays ${target}.`) : undefined; }
  let hero = 0;
  while (scout !== -1) {
    f.tick(2);
    scout = next[scout]; hero = next[hero];
    f.shot(scout === -1 ? `The scout steps off the end, and the hero lands on stone ${hero}.` : `Both step together: the scout to ${scout}, the hero to ${hero}. The distance is still ${target}.`, show(scout, hero), 2, { facts: facts(scout, hero), ask: both(scout, hero) });
  }
  f.shot(`The scout is past the end, so the hero is ${target} from it. Stone ${hero} holds the hydra together.`, river(next, (i) => (i === hero ? "good" : undefined), (i) => (i === hero ? "answer" : undefined)), 3, { facts: facts(-1, hero), result: hero });
  return f.steps;
}

export const riverHydra: Battle = {
  slug: "river-hydra", land: "linked-list-riverlands", name: "The River Hydra", title: "The chain that never shows its end", art: "river-hydra",
  defence: { name: "Chain of Necks", shape: "chain", colour: 0x6fe0d8 },
  story: ["The River Hydra lies across the last crossing. Each of its necks holds on to the next, like the links of a chain.", "Counting from the tail, one link holds it all. But the river only flows forwards, and nobody can walk back."],
  taunt: "Count my necks from the tail? You can't even see the tail from there!",
  goal: "Find the link that is a given number of places from the end, without walking back.",
  understand: {
    problem: "Stones are joined by arrows. Starting from stone 0, find the stone that is target places from the end.",
    input: "head: the first stone, a node with a value and next. target: 1 or more", output: "The stone that is target-th from the end: the node itself", limits: ["target 1 means the last stone of the path.", "If the path has fewer than target stones, there is no answer: return an empty node.", "Loose stones may lie in the river. They aren't part of the path."],
    example: "The path is 0, 2, 1. With target 2 the answer is stone 2.",
    asks: [pick("predict", "Stone 0 points to 3, stone 3 to 2, and stone 2 to 1. target is 1. Which stone?", ["1", "3", "2"], "The path is 0, 3, 2, 1. The last stone is 1. It isn't the one with the biggest number, because arrows decide the order.")],
  },
  sample: { list: [3, 5, 4, 2, 6, -1, 1, 0], target: 3 }, drill: { list: [2, -1, 4, 1, 3], target: 2 },
  plan: ["Send a scout target stones ahead", "If it falls off too soon, there is no such stone", "Step the scout and the hero together", "When the scout is past the end, the hero is there"],
  run,
  look: ({ list }, path) => { const last = path.at(-1), s = new Set(path); return river(list, (i) => (i === last ? "now" : s.has(i) ? "hold" : undefined)); },
  why: "In a chain you can only go forwards. Two walkers that keep a fixed distance turn “from the end” into “from the front”: when the scout reaches the end, the hero is exactly that far behind.",
  choose: pick("world", "You need the third stone from the end, and arrows only point forwards. What do you do?", ["Send one pointer three ahead, then move both", "Start at the end and walk back", "Go straight to index n - 3"], "Arrows can't be walked backwards, and the index of a stone says nothing about its place in the path."),
  practice: [
    bug("The hero always stops one stone too early. Which line is wrong?", "scout = hero = head\nfor _ in range(target):\n    scout = scout.next\nwhile scout.next is not None:\n    scout = scout.next\n    hero = hero.next\nreturn hero", 4, "The loop has to run until the scout itself is past the end: while scout is not None. As it stands, it stops while the scout is still on the last stone."),
    order("Arrange the crossing.", ["Both start on stone 0", "The scout goes target stones ahead", "Both step together", "The scout passes the end", "The hero's stone is the answer"], "The distance has to be right before they start moving together."),
  ],
  task: code({
    fn: "stoneFromEnd", chain: true, params: ["head", "target"], gives: "node", title: "Cut the right link", brief: "You get head, the first stone of the path. Each stone is a node with a value, the number painted on it, and next, the stone after it. Return the stone that is target-th from the end, where 1 is the last: the node itself, not its value. If the path is shorter than that, return nothing (the empty node of your language).",
    limit: (n) => Math.max(20, n * 3), hints: ["Start scout and hero at head.", "Move scout target times. If it is already past the end before a move, the path is too short.", "Then move both until scout is past the end, and return hero."],
    tests: [["The hydra", [3, 5, 4, 2, 6, -1, 1, 0], 6, 3], ["The last stone", [1, 2, -1], 2, 1], ["The first stone", [1, 2, -1], 0, 3], ["Too short", [1, 2, -1], -1, 4], ["Mixed order", [2, 0, -1, 1], 0, 2], ["Only one stone", [-1], 0, 1], ["No stones", [], -1, 1], ["A long river", Array.from({ length: 200 }, (_, i) => (i === 199 ? -1 : i + 1)), 150, 50]],
    js: "function stoneFromEnd(head, target) {\n  let scout = head, hero = head;\n  for (let k = 0; k < target; k++) {\n    if (scout === null) return null;\n    scout = scout.next;\n  }\n  while (scout !== null) {\n    scout = scout.next;\n    hero = hero.next;\n  }\n  return hero;\n}",
    py: "def stoneFromEnd(head, target):\n    scout = hero = head\n    for _ in range(target):\n        if scout is None:\n            return None\n        scout = scout.next\n    while scout is not None:\n        scout = scout.next\n        hero = hero.next\n    return hero",
  }),
  ways: [
    { name: "Write the path down", how: "Store every stone, then count back.", steps: (n) => n, time: "O(n)", space: "O(n)" },
    { name: "Scout and hero", how: "Two pointers with a fixed distance.", steps: (n) => 2 * n, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "The path has 3 stones and target is 3. Where does the scout stand before both start moving?", ["Past the end, so the hero stays on stone 0", "On the last stone", "On stone 0"], "Three steps take the scout from the first stone past the last one. The loop doesn't run, and the answer is the first stone."),
  costs: [pick("cost", "Both ways take O(n) time. What does the scout save?", ["Memory: O(1) and not O(n)", "Time: O(log n) and not O(n)", "Nothing"], "Writing the path down needs room for every stone. The scout and the hero are only two numbers."), pick("choice", "What if you needed many different stones from the end of the same path?", ["Write the path down once, then look up each one", "Send the scout again each time", "Reverse every arrow each time"], "One walk to store the path, then every answer takes a single step. More memory buys time.")],
  lines: { hit: ["A neck lets go!", "You follow the arrows well.", "How can you see my tail from there?"], miss: ["Numbers don't lead anywhere. Arrows do.", "One step is one arrow. No jumping."], fail: "You cut the wrong neck, and two grew back. See which stones you touched.", beaten: "One link... and I come apart...", restored: "The hydra dissolves into the river, and the stones make a crossing." },
  concepts: ["Following links", "Two pointers with a gap", "Working without an index", "Memory against time"],
  revise: { concept: "stepping-stones", choice: "whirlpool", steps: "stepping-stones", code: "river-reversed", edge: "loop-mouth", cost: "whirlpool" },
};
