// Graph Empire: the Road Weaver in the web of roads.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, click, film, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

const mapOf = (roads: number[]) => { const near = new Map<number, number[]>([[0, []]]); for (let i = 0; i + 1 < roads.length; i += 2) { const [a, b] = [roads[i], roads[i + 1]]; near.set(a, [...(near.get(a) ?? []), b]); near.set(b, [...(near.get(b) ?? []), a]); } return near; };
/** Towns stand in columns: the further from town 0, the further right. Unreachable ones stand apart. */
function web(roads: number[], tone: (t: number) => Item["tone"], note: (t: number) => string | undefined, road: (i: number) => Link["tone"], width = 92): Picture {
  const near = mapOf(roads), far = new Map([[0, 0]]), line = [0];
  for (const t of line) for (const u of near.get(t)!) if (!far.has(u)) { far.set(u, far.get(t)! + 1); line.push(u); }
  const lost = [...near.keys()].filter((t) => !far.has(t)), columns = Math.max(...far.values()) + 1 + (lost.length ? 1 : 0);
  for (const t of lost) far.set(t, columns - 1);
  const items = [...far].map(([t, d]): Item => { const mates = [...far].filter(([, e]) => e === d).map(([u]) => u), k = mates.indexOf(t); return { id: `t${t}`, x: 7 + (d + 0.3) * (width / columns), y: 20 + (k - (mates.length - 1) / 2) * Math.min(13, 34 / mates.length) + (d % 2 ? 2.5 : 0), art: "town", label: String(t), tone: tone(t), note: note(t), size: 0.85 }; });
  return { items, links: Array.from({ length: roads.length >> 1 }, (_, i) => ({ id: `r${i}`, a: `t${roads[2 * i]}`, b: `t${roads[2 * i + 1]}`, tone: road(i) })) };
}

function run({ list: roads }: Input) {
  const f = film(), near = mapOf(roads), far = new Map([[0, 0]]), line = [0], done = new Set<number>(), used = new Set<string>();
  const key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`;
  const show = (now = -1, best = -1): Picture => {
    const w = web(roads, (t) => (best >= 0 && far.get(t) === best ? "good" : t === now ? "now" : done.has(t) ? "off" : far.has(t) ? "hold" : undefined), (t) => (far.has(t) ? `${far.get(t)} away` : "?"), (i) => (used.has(key(roads[2 * i], roads[2 * i + 1])) ? "hold" : undefined));
    return { ...w, items: [...w.items, ...line.map((t, k): Item => ({ id: `q${t}`, x: 30 + k * 7.5, y: 46, art: "card", label: String(t), tone: k === 0 ? "now" : "hold", size: 0.62 }))], words: [{ id: "q", x: 14, y: 47, text: "Queue, front first:" }] };
  };
  const facts = (): [string, string | number][] => [["waiting", line.length], ["found", far.size]];
  const ask = () => line.length ? click("Which town does the search visit next?", [`t${line[0]}`, `q${line[0]}`], `The one at the front of the queue: town ${line[0]}. It was found first, so it's the closest one left.`) : undefined;
  f.shot("Start in town 0. It is 0 roads away, and it's the only one in the queue.", show(), 0, { facts: facts(), ask: ask() });
  while (line.length) {
    const t = line.shift()!, fresh = near.get(t)!.filter((u, i, all) => !far.has(u) && all.indexOf(u) === i);
    f.tick(1 + near.get(t)!.length);
    f.shot(`Visit town ${t}, which is ${far.get(t)} away. Look at all its roads.`, show(t), 1, { facts: facts(), ask: choice(`Which towns next to ${t} join the queue?`, fresh.length ? [`Only the new ones: ${fresh.join(", ")}`, ...(near.get(t)!.some((u) => far.has(u)) ? [`All its neighbours: ${[...new Set(near.get(t)!)].join(", ")}`] : [`None of them`]), `Only town ${t} again`] : ["None: all of them were found before", `All its neighbours${near.get(t)!.length ? `: ${[...new Set(near.get(t)!)].join(", ")}` : ""}`, `Only town ${t} again`], fresh.length ? "Towns that already have a distance were reached by a shorter or equal way. Only towns without one are new." : "Every neighbour already has a distance. Adding one again would send you round in circles.") });
    for (const u of fresh) { far.set(u, far.get(t)! + 1); line.push(u); used.add(key(t, u)); }
    done.add(t);
    f.shot(fresh.length ? `New: ${fresh.join(" and ")}. Write down ${far.get(t)! + 1} for ${fresh.length > 1 ? "them" : "it"}, and join the queue.` : "Nothing new here.", show(), fresh.length ? 2 : 3, { facts: facts(), ask: ask() });
  }
  const best = Math.max(...far.values());
  f.shot(`The queue is empty. The farthest town is ${best} ${best === 1 ? "road" : "roads"} away.`, show(-1, best), 4, { result: best });
  return f.steps;
}

export const roadWeaver: Battle = {
  slug: "road-weaver", land: "graph-empire", name: "The Road Weaver", title: "Spider at the heart of every road", art: "road-weaver",
  defence: { name: "Tangled Network", shape: "web", colour: 0xffb0d8 },
  story: ["The Road Weaver has spun the empire's roads into one great web. She sits in the farthest town and feels every step.", "Couriers who chase her run in circles. To catch her, a message has to reach her town by the fewest roads."],
  taunt: "All my roads meet, little courier. Run! You will pass me three times and never notice.",
  goal: "Find how many roads away the farthest town is.",
  understand: {
    problem: "Towns are joined by roads that go both ways. Starting in town 0 and always taking the fewest roads, how far away is the farthest town you can reach?",
    input: "roads: pairs of towns, a, b, a, b and so on", output: "The number of roads to the farthest town", limits: ["Towns that can't be reached don't count.", "There can be circles.", "Without any roads, the answer is 0."],
    example: "Roads 0-1, 1-2 and 0-2: both towns are 1 road away, so the answer is 1.",
    asks: [pick("predict", "Roads: 0-1, 1-2, 2-3, 3-0. How far away is the farthest town?", ["2", "3", "4"], "It's a circle. Town 3 is next to 0. Town 2 is two roads away, whichever way you go.")],
  },
  sample: { list: [0, 1, 0, 2, 1, 3, 2, 3, 3, 4, 2, 5] }, drill: { list: [0, 3, 3, 1, 0, 2, 2, 1, 1, 4] },
  plan: ["Give town 0 distance 0 and put it in the queue", "Take the front town and look at its roads", "Every town without a distance gets one more, and joins", "Go on until the queue is empty", "The largest distance is the answer"],
  run,
  look: ({ list }, path) => { const last = path.at(-1), s = new Set(path), at = last === undefined ? -1 : last >> 1; return web(list, (t) => (last !== undefined && list[last] === t ? "now" : [...s].some((i) => list[i] === t) ? "hold" : undefined), () => undefined, (i) => (i === at ? "now" : s.has(2 * i) || s.has(2 * i + 1) ? "hold" : undefined)); },
  why: "Breadth-first search spreads like a ring in water. It finds all towns 1 road away, then all towns 2 roads away. So the first time a town is found is always by the fewest roads.",
  choose: pick("world", "Every road counts the same. Which search finds the fewest roads?", ["Breadth first, with a queue", "Depth first, with a stack", "Always the road that looks shortest"], "Depth first may reach a town by a long detour first. Breadth first can't, because it finishes each ring before the next."),
  practice: [
    bug("In a circle of roads, this never ends. Which line has to change?", "queue = deque([0])\nfar = {0: 0}\nwhile queue:\n    t = queue.popleft()\n    for u in near[t]:\n        far[u] = far[t] + 1\n        queue.append(u)", 5, "It has to skip towns that already have a distance: for u in near[t] if u not in far. Otherwise it goes back and forth for ever."),
    order("Arrange the search.", ["Put town 0 in the queue with distance 0", "Take the town at the front", "Look at each of its neighbours", "Give the new ones a distance", "Put them at the back of the queue"], "A town has to get its distance before it joins, so that nobody adds it twice."),
  ],
  task: code({
    fn: "farthestTown", params: ["roads"], gives: "count", title: "Reach the Weaver", brief: "roads holds pairs of towns: a, b, a, b and so on. Every road goes both ways. Return how many roads it takes to reach the farthest town from town 0, always using the fewest. Towns you can't reach don't count. Without roads, return 0.",
    hints: ["First build a map from each town to its neighbours. Add both directions.", "Keep a distance for each town you've found. A town with a distance is never added again.", "The last town that leaves the queue is one of the farthest."],
    tests: [["The web", [0, 1, 0, 2, 1, 3, 2, 3, 3, 4, 2, 5], 3], ["A circle", [0, 1, 1, 2, 2, 3, 3, 0], 2], ["A town apart", [0, 1, 5, 6, 6, 7], 1], ["Not from here", [1, 2, 2, 3], 0], ["A shortcut", [0, 1, 1, 2, 2, 3, 0, 3], 2], ["No roads", [], 0], ["A long road", Array.from({ length: 200 }, (_, i) => (i + 1) >> 1), 100]],
    js: "function farthestTown(roads) {\n  const near = new Map([[0, []]]);\n  for (let i = 0; i < roads.length; i += 2) {\n    const a = roads[i], b = roads[i + 1];\n    if (!near.has(a)) near.set(a, []);\n    if (!near.has(b)) near.set(b, []);\n    near.get(a).push(b);\n    near.get(b).push(a);\n  }\n  const far = new Map([[0, 0]]), queue = [0];\n  let last = 0;\n  for (const town of queue) {\n    last = far.get(town);\n    for (const next of near.get(town)) {\n      if (far.has(next)) continue;\n      far.set(next, last + 1);\n      queue.push(next);\n    }\n  }\n  return last;\n}",
    py: "from collections import deque\n\ndef farthestTown(roads):\n    near = {0: []}\n    for i in range(0, len(roads), 2):\n        a, b = roads[i], roads[i + 1]\n        near.setdefault(a, []).append(b)\n        near.setdefault(b, []).append(a)\n    far, queue, last = {0: 0}, deque([0]), 0\n    while queue:\n        town = queue.popleft()\n        last = far[town]\n        for other in near[town]:\n            if other not in far:\n                far[other] = last + 1\n                queue.append(other)\n    return last",
  }),
  ways: [
    { name: "Search for each town", how: "Start a new search for every town.", steps: (n) => n * 3 * n, time: "O(n · (n + roads))", space: "O(n)" },
    { name: "One breadth-first search", how: "Every town and road is seen once.", steps: (n) => 3 * n, time: "O(n + roads)", space: "O(n)" },
  ],
  edge: pick("choice", "Town 0 has no roads, but other towns do. What's the answer?", ["0", "-1", "The number of other towns"], "The search starts and ends in town 0. The only town reached is 0 roads away."),
  costs: [pick("cost", "How many times is each road looked at?", ["Twice, once from each end", "Once for every town", "It depends on the circles"], "Each town looks at its own roads once. So the time is O(towns + roads)."), pick("choice", "Now every road has a different length. Does this search still find the shortest way?", ["No, then you need Dijkstra's algorithm", "Yes, nothing changes", "Yes, if there are no circles"], "Breadth first counts roads, not miles. One long road can be worse than three short ones.")],
  lines: { hit: ["My web trembled. Ring by ring?", "You marked that town. Clever.", "Closer. I feel you."], miss: ["Round and round you go!", "Who joined the queue first?"], fail: "Caught in my web! See which roads your spell looked at.", beaten: "Three roads... that is all that lay between us?", restored: "The web falls away, and couriers ride the empire's roads again." },
  concepts: ["Breadth-first search", "Visited towns", "Fewest roads", "Queue in a graph"],
  revise: { concept: "road-signs", choice: "ripple-map", steps: "ripple-map", code: "ripple-map", edge: "deep-tunnels", cost: "ripple-map" },
};
