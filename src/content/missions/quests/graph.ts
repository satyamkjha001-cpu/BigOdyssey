// The quests of Graph Empire. Roads reach the code as a flat list: a, b, a, b.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const MAP: Record<string, [number, number]> = { A: [10, 28], B: [36, 9], C: [36, 47], D: [64, 9], E: [64, 47], F: [90, 28] };
const ROADS: [string, string][] = [["A", "B"], ["A", "C"], ["B", "D"], ["C", "E"], ["D", "F"], ["E", "F"], ["B", "C"]];
const COSTS: [string, string, number][] = [["A", "B", 7], ["A", "C", 2], ["C", "B", 3], ["B", "D", 1], ["C", "E", 8], ["D", "F", 5], ["E", "F", 1]];

export const GRAPH_QUESTS: Mission[] = [
  quest("road-signs", "meadow", {
    tale: ["The empire's road office burnt down, and the emperor wants a new record of who is connected to whom.", "One clerk wants a huge table of all towns, another a short list for each town. They've argued for weeks.", "Choose the right way to write down a map of roads.", "Couriers ride out tomorrow. Without a record they can use, no message will arrive."],
    idea: ["Graphs and adjacency lists", "A graph is a set of nodes joined by edges. An adjacency list stores the neighbours of each node.", "Use a graph when things connect freely, with loops and several ways round: roads, friends, links.", "O(neighbours) to list a town's roads", "O(nodes + edges)", "A table with a cell for every pair checks one road in O(1), but takes O(n²) space, nearly all of it empty when roads are few."],
    example: [
      frame("Six towns and seven roads. Unlike a tree, there are loops and no top.", [net(MAP, ROADS)]),
      frame("Write down each town's neighbours. A has two.", [net(MAP, ROADS, { now: ["A"], hold: ["B", "C"], used: [["A", "B"], ["A", "C"]] }), bag("A", ["B", "C"])]),
      frame("Now B.", [net(MAP, ROADS, { now: ["B"] })], ["Who are B's neighbours?", ["A, C and D", "Only D", "A and D"], "Roads go both ways, so A counts too."]),
      frame("On one-way roads, B would only be listed if the arrow leads there.", [net(MAP, ROADS, { way: true, now: ["A"] })]),
    ],
    asks: [
      pick("choice", "A map has 5 towns and 6 two-way roads. How many entries do the neighbour lists hold in total?", ["12", "6", "25"], "Each road is written down in the lists of both its ends."),
      pick("world", "A social network has a billion users with about 200 friends each. How do you store it?", ["A list of friends for each user", "A table of everyone by everyone", "One sorted list of names"], "The table would need a billion times a billion cells, and nearly all would be empty."),
      pick("choice", "What makes a graph a tree?", ["It's connected and has no loops", "It has a single road", "All roads are one-way"], "Trees are simple graphs: there's exactly one way between any two nodes."),
      pick("predict", "What does this print?", ["['A', 'C']", "['C']", "['A']"], "Every road is added in both directions.", "near = {}\nfor a, b in [(\"A\", \"B\"), (\"B\", \"C\")]:\n    near.setdefault(a, []).append(b)\n    near.setdefault(b, []).append(a)\nprint(near[\"B\"])"),
    ],
    task: code({
      fn: "countNeighbours", params: ["roads", "target"], title: "Write the road record", brief: "roads holds pairs of towns: a, b, a, b and so on. Every road goes both ways, and careless clerks wrote some of them down twice. Return how many different neighbours town target has.",
      hints: ["Keep a set of neighbours for each town.", "Each road belongs in the sets of both its ends."],
      tests: [["Town 1", [0, 1, 0, 2, 1, 3, 1, 2], 3, 1], ["Written twice", [0, 1, 1, 0, 0, 1], 1, 0], ["The end of the road", [0, 1, 1, 2], 1, 2], ["No road at all", [0, 1], 0, 5], ["An empty record", [], 0, 0], ["Hub of six roads", [3, 0, 3, 1, 2, 3, 4, 3, 3, 5, 6, 3], 6, 3]],
      js: `function countNeighbours(roads, target) {
  const near = new Map();
  const add = (a, b) => near.set(a, (near.get(a) ?? new Set()).add(b));
  for (let i = 0; i < roads.length; i += 2) {
    const a = roads[i], b = roads[i + 1];
    add(a, b);
    add(b, a);
  }
  return near.has(target) ? near.get(target).size : 0;
}`,
      py: `def countNeighbours(roads, target):
    near = {}
    ends = list(roads)
    for a, b in zip(ends[0::2], ends[1::2]):
        near.setdefault(a, set()).add(b)
        near.setdefault(b, set()).add(a)
    return len(near.get(target, ()))`,
    }),
  }),
  quest("ripple-map", "meadow", {
    tale: ["A courier with an urgent letter must change horses in every town, and each change costs an hour.", "Several routes lead to the capital. The one that looks straight on the map passes far too many towns.", "Find the route with the fewest roads.", "The letter holds a pardon, and the execution is at sunrise."],
    idea: ["Breadth-first search", "Spread out from the start like a ripple: first everything 1 road away, then 2, and so on.", "Use it for the fewest steps when every step costs the same.", "O(nodes + edges)", "O(nodes) for the queue and the marks", "Depth-first search also reaches the goal, but maybe by a long detour. If roads have different costs, you need Dijkstra's algorithm."],
    example: [
      frame("Start at A, with distance 0. Its neighbours get distance 1.", [net(MAP, ROADS, { good: ["A"], hold: ["B", "C"], tags: { A: 0, B: 1, C: 1 } }), bag("Queue", ["B", "C"])]),
      frame("Take B. Its neighbour D is new.", [net(MAP, ROADS, { good: ["A"], now: ["B"], hold: ["C"], tags: { A: 0, B: 1, C: 1 } }), bag("Queue", ["C"])], ["C is also next to B. What do you do with it?", ["Nothing, it already has a distance", "Give it distance 2"], "The first time you reach a town is always by a shortest way."]),
      frame("D and E both get distance 2.", [net(MAP, ROADS, { good: ["A", "B", "C"], hold: ["D", "E"], tags: { A: 0, B: 1, C: 1, D: 2, E: 2 } }), bag("Queue", ["D", "E"])]),
      frame("From D you reach F: 3 roads. No route can be shorter.", [net(MAP, ROADS, { good: ["F"], tags: { A: 0, B: 1, C: 1, D: 2, E: 2, F: 3 }, used: [["A", "B"], ["B", "D"], ["D", "F"]] })]),
    ],
    asks: [
      bug("Towns get into the queue many times. Which line has to change?", "queue = deque([start])\nseen = set()\nwhile queue:\n    town = queue.popleft()\n    for n in near[town]:\n        if n not in seen:\n            queue.append(n)", 7, "The town is never marked. Add seen.add(n) together with the append, and mark the start too."),
      pick("choice", "Which structure makes the search spread evenly?", ["A queue", "A stack", "A sorted list"], "First in, first out: near towns are finished before far ones. With a stack it would be depth-first."),
      pick("world", "How many friendships lie between two people, at least?", ["Breadth-first search from one of them", "Depth-first search", "Sorting all friends"], "Every friendship counts as one step, so it's a question of fewest steps."),
    ],
    task: code({
      fn: "fewestRoads", params: ["roads", "target"], gives: "count", title: "Deliver the pardon", brief: "roads holds pairs of towns: a, b, a, b and so on. Every road goes both ways. Return the fewest roads from town 0 to town target, or -1 if there is no way.",
      hints: ["Build a list of neighbours for each town.", "Start the queue with 0 at distance 0. Give each new town the distance of the current one plus 1."],
      tests: [["To the capital", [0, 1, 0, 2, 1, 3, 2, 4, 3, 5, 4, 5, 1, 2], 3, 5], ["A shortcut", [0, 1, 1, 2, 2, 3, 0, 3], 1, 3], ["No way there", [0, 1, 2, 3], -1, 3], ["Already there", [0, 1], 0, 0], ["Going round in circles", [0, 1, 1, 0, 1, 2], 2, 2]],
      js: `function fewestRoads(roads, target) {
  const near = new Map();
  const add = (a, b) => near.set(a, [...(near.get(a) ?? []), b]);
  for (let i = 0; i < roads.length; i += 2) {
    const a = roads[i], b = roads[i + 1];
    add(a, b);
    add(b, a);
  }
  const distance = new Map([[0, 0]]), queue = [0];
  for (const town of queue) {
    if (town === target) return distance.get(town);
    for (const next of near.get(town) ?? []) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(town) + 1);
      queue.push(next);
    }
  }
  return -1;
}`,
      py: `from collections import deque

def fewestRoads(roads, target):
    near = {}
    ends = list(roads)
    for a, b in zip(ends[0::2], ends[1::2]):
        near.setdefault(a, []).append(b)
        near.setdefault(b, []).append(a)
    distance = {0: 0}
    queue = deque([0])
    while queue:
        town = queue.popleft()
        if town == target:
            return distance[town]
        for other in near.get(town, []):
            if other not in distance:
                distance[other] = distance[town] + 1
                queue.append(other)
    return -1`,
    }),
  }),
  quest("deep-tunnels", "meadow", {
    tale: ["Old tunnels join some of the towns underground, but no map shows which ones belong together.", "The engineers keep testing tunnels that lead back to places they already know.", "Count the separate groups of connected towns.", "Each group needs its own rescue station. If one is forgotten, no help will come there."],
    idea: ["Depth-first search", "Go into a town, mark it, and follow the first unmarked road as far as it goes. Then step back and try the next.", "Use it to explore everything that is connected, find loops, or count groups.", "O(nodes + edges)", "O(nodes) for the marks and the depth", "Breadth-first search counts groups just as well. Depth-first is shorter to write with recursion, but doesn't give shortest routes."],
    example: [
      frame("Start in A and mark it. Take the first road, to B.", [net({ A: [12, 14], B: [36, 14], C: [24, 44], D: [64, 14], E: [88, 14], F: [76, 46] }, [["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"]], { good: ["A"], now: ["B"] }), bag("Groups", [1])]),
      frame("From B on to C. C leads back to A.", [net({ A: [12, 14], B: [36, 14], C: [24, 44], D: [64, 14], E: [88, 14], F: [76, 46] }, [["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"]], { good: ["A", "B"], now: ["C"] }), bag("Groups", [1])], ["What do you do at A?", ["Nothing, it's marked", "Explore it again"], "Without marks you would circle A, B and C forever."]),
      frame("The first group is finished. D is unmarked, so a second group begins there.", [net({ A: [12, 14], B: [36, 14], C: [24, 44], D: [64, 14], E: [88, 14], F: [76, 46] }, [["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"]], { good: ["A", "B", "C"], now: ["D"], hold: ["E"] }), bag("Groups", [2])]),
      frame("F has no tunnels at all, and is a group of its own. That makes 3.", [net({ A: [12, 14], B: [36, 14], C: [24, 44], D: [64, 14], E: [88, 14], F: [76, 46] }, [["A", "B"], ["B", "C"], ["A", "C"], ["D", "E"]], { good: ["A", "B", "C", "D", "E", "F"] }), bag("Groups", [3], { good: [0] })]),
    ],
    asks: [
      order("Count the groups in the right order.", ["Look at the next town", "Skip it if it's marked", "Otherwise add 1 to the groups", "Explore from there and mark all you reach"], "Each exploration marks a whole group, so every start is a new one."),
      pick("choice", "There are 6 towns and no tunnels. How many groups?", ["6", "0", "1"], "Every town alone is a group."),
      pick("world", "The paint bucket in a drawing program fills an area. What does it do?", ["Explores neighbouring points of the same colour", "Sorts the colours", "Finds the shortest path"], "Neighbouring points are connected nodes, and the area is one group."),
    ],
    task: code({
      fn: "countGroups", params: ["tunnels", "target"], gives: "count", title: "Place the stations", brief: "There are target towns, numbered from 0. tunnels holds pairs of towns: a, b, a, b and so on, usable both ways. Return the number of separate groups.",
      hints: ["Build the neighbour lists, and keep a set of visited towns.", "For each unvisited town, add 1 and visit everything reachable from it."],
      tests: [["The old tunnels", [0, 1, 1, 2, 0, 2, 3, 4], 3, 6], ["All connected", [0, 1, 1, 2], 1, 3], ["No tunnels", [], 4, 4], ["A tunnel to itself", [0, 0], 2, 2], ["No towns", [], 0, 0]],
      js: `function countGroups(tunnels, target) {
  const near = Array.from({ length: target }, () => []);
  for (let i = 0; i < tunnels.length; i += 2) {
    const a = tunnels[i], b = tunnels[i + 1];
    near[a].push(b);
    near[b].push(a);
  }
  const seen = new Set();
  const visit = (town) => {
    if (seen.has(town)) return;
    seen.add(town);
    near[town].forEach(visit);
  };
  let groups = 0;
  for (let town = 0; town < target; town++) {
    if (seen.has(town)) continue;
    groups++;
    visit(town);
  }
  return groups;
}`,
      py: `def countGroups(tunnels, target):
    near = [[] for _ in range(target)]
    ends = list(tunnels)
    for a, b in zip(ends[0::2], ends[1::2]):
        near[a].append(b)
        near[b].append(a)
    seen = set()

    def visit(town):
        seen.add(town)
        for other in near[town]:
            if other not in seen:
                visit(other)

    groups = 0
    for town in range(target):
        if town not in seen:
            groups += 1
            visit(town)
    return groups`,
    }),
  }),
  quest("cheapest-route", "meadow", {
    tale: ["Bandits hold the short road, and tolls guard all the others. Each road has its own price.", "The route with the fewest roads isn't the cheapest any more, and the merchants are losing money.", "Find the lowest total price from the first town to the last.", "The caravan carries a village's savings. Every coin lost on tolls is a meal for somebody."],
    idea: ["Dijkstra's algorithm", "Always go on from the town with the lowest known price. When you take it from the heap, that price is final.", "Use it for the cheapest route when no road has a negative cost.", "O(edges × log nodes) with a heap", "O(nodes + edges)", "Breadth-first search is simpler, but only right when all roads cost the same. Bellman-Ford can handle negative costs, and is slower."],
    example: [
      frame("From A: B costs 7 and C costs 2.", [net(MAP, COSTS, { good: ["A"], hold: ["B", "C"], tags: { A: 0, B: 7, C: 2 } })], ["Which town is final next?", ["C, with 2", "B, with 7"], "Any detour to C would have to start with something at least as expensive."]),
      frame("Go on from C. B through C costs 2 + 3 = 5, less than 7.", [net(MAP, COSTS, { good: ["A"], now: ["C"], hold: ["B", "E"], tags: { A: 0, B: 5, C: 2, E: 10 }, used: [["A", "C"]] })]),
      frame("B is final with 5, and D becomes 6.", [net(MAP, COSTS, { good: ["A", "C"], now: ["B"], hold: ["D", "E"], tags: { A: 0, B: 5, C: 2, D: 6, E: 10 }, used: [["A", "C"], ["C", "B"]] })]),
      frame("D is final with 6, so F costs 11. Going through E also makes 11. The answer is 11.", [net(MAP, COSTS, { good: ["F"], tags: { A: 0, B: 5, C: 2, D: 6, E: 10, F: 11 }, used: [["A", "C"], ["C", "B"], ["B", "D"], ["D", "F"]] })]),
    ],
    asks: [
      pick("choice", "Which structure hands you the cheapest open town each time?", ["A heap", "A queue", "A stack"], "It's the priority queue from the Royal Hospital."),
      pick("choice", "Why must no road have a negative price?", ["A town already final could become cheaper later", "The heap can't hold negative numbers", "The search would be too fast"], "The algorithm relies on prices only going up along a route."),
      pick("world", "A navigation app looks for the fastest way, not the shortest. What does it change?", ["The cost of each road is its travel time", "The algorithm", "Nothing"], "Cost can be anything that adds up: distance, time or money."),
    ],
    task: code({
      fn: "lowestToll", params: ["roads", "target"], gives: "amount", title: "Save the village's coins", brief: "roads holds three numbers per road: town, town, price. Roads go both ways. Return the lowest total price from town 0 to town target, or -1 if there is no way.",
      hints: ["Keep the lowest known price of each town, with 0 for town 0.", "Take the open town with the lowest price, and try to improve its neighbours. A heap finds it fast, but a simple search passes too."],
      tests: [["The caravan", [0, 1, 7, 0, 2, 2, 2, 1, 3, 1, 3, 1, 2, 4, 8, 3, 5, 5, 4, 5, 1], 11, 5], ["A detour is cheaper", [0, 1, 10, 0, 2, 1, 2, 1, 1], 2, 1], ["No way there", [0, 1, 4, 2, 3, 1], -1, 3], ["Already there", [0, 1, 4], 0, 0], ["Two roads between the same towns", [0, 1, 9, 0, 1, 4], 4, 1]],
      js: `function lowestToll(roads, target) {
  const near = new Map();
  const add = (a, b, price) => near.set(a, [...(near.get(a) ?? []), [b, price]]);
  for (let i = 0; i < roads.length; i += 3) {
    const a = roads[i], b = roads[i + 1], price = roads[i + 2];
    add(a, b, price);
    add(b, a, price);
  }
  const open = new Map([[0, 0]]), done = new Set();
  while (open.size) {
    // The simple way to find the cheapest. A heap does this in O(log n).
    const [town, paid] = [...open].reduce((a, b) => (b[1] < a[1] ? b : a));
    if (town === target) return paid;
    open.delete(town);
    done.add(town);
    for (const [next, price] of near.get(town) ?? []) {
      if (!done.has(next) && paid + price < (open.get(next) ?? Infinity)) open.set(next, paid + price);
    }
  }
  return -1;
}`,
      py: `import heapq

def lowestToll(roads, target):
    near = {}
    r = list(roads)
    for a, b, price in zip(r[0::3], r[1::3], r[2::3]):
        near.setdefault(a, []).append((b, price))
        near.setdefault(b, []).append((a, price))
    heap, done = [(0, 0)], set()
    while heap:
        paid, town = heapq.heappop(heap)
        if town == target:
            return paid
        if town in done:
            continue
        done.add(town)
        for other, price in near.get(town, []):
            if other not in done:
                heapq.heappush(heap, (paid + price, other))
    return -1`,
    }),
  }),
  quest("building-permits", "meadow", {
    tale: ["The emperor wants a new palace. Each permit can only be signed after certain others.", "Some officials suspect that permits wait for each other in a circle, so nothing would ever begin.", "Find out whether all permits can be signed, and in what order.", "The old palace is falling down. If the plan has a circle in it, the court will be sleeping in tents by winter."],
    idea: ["Topological order", "Start with everything that waits for nothing. Sign it, and see which others are free now. If some are left over, there's a circle.", "Use it for tasks with requirements: building software, course plans, recipes.", "O(nodes + edges)", "O(nodes + edges)", "Trying all orders is O(n!). Depth-first search can also find circles and an order, but the queue is easier to follow by hand."],
    example: [
      frame("An arrow from A to C means that A has to come before C. The number shows how many permits each one waits for.", [net({ A: [12, 14], B: [12, 46], C: [46, 14], D: [46, 46], E: [84, 30] }, [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]], { way: true, tags: { A: 0, B: 0, C: 2, D: 1, E: 2 } })], ["Which can be signed first?", ["A and B", "C and D", "Only E"], "They wait for nothing."]),
      frame("Sign A. C now waits for only one more.", [net({ A: [12, 14], B: [12, 46], C: [46, 14], D: [46, 46], E: [84, 30] }, [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]], { way: true, good: ["A"], hold: ["B"], tags: { B: 0, C: 1, D: 1, E: 2 } }), bag("Signed", ["A"])]),
      frame("Sign B, and C and D are free.", [net({ A: [12, 14], B: [12, 46], C: [46, 14], D: [46, 46], E: [84, 30] }, [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]], { way: true, good: ["A", "B"], hold: ["C", "D"], tags: { C: 0, D: 0, E: 2 } }), bag("Signed", ["A", "B"])]),
      frame("Then C, D and finally E. All five are signed, so there was no circle.", [net({ A: [12, 14], B: [12, 46], C: [46, 14], D: [46, 46], E: [84, 30] }, [["A", "C"], ["B", "C"], ["B", "D"], ["C", "E"], ["D", "E"]], { way: true, good: ["A", "B", "C", "D", "E"] }), bag("Signed", ["A", "B", "C", "D", "E"], { good: [0, 1, 2, 3, 4] })]),
    ],
    asks: [
      pick("choice", "A comes before B, B before C, and C before A. What happens?", ["Nothing can ever start", "A is signed first", "All are signed at once"], "Every permit waits for another, so none has a count of 0."),
      order("Put the algorithm in order.", ["Count what each task waits for", "Queue all tasks with a count of 0", "Take one, and lower the counts of those waiting for it", "Queue the ones that reach 0", "Compare the number done with the total"], "If fewer are done than there are, the rest form a circle."),
      pick("world", "Which question needs a topological order?", ["In which order can I take my courses?", "Which course is the longest?", "How many students are there?"], "Courses with requirements are nodes with arrows."),
    ],
    task: code({
      fn: "permitsSigned", params: ["rules", "target"], gives: "count", title: "Check the plan", brief: "There are target permits, numbered from 0. rules holds pairs a, b, meaning a must be signed before b. Return how many permits can be signed in the end. If there is no circle, that's all of them.",
      hints: ["Count for each permit how many it waits for, and list which ones wait for it.", "Work through a queue of permits with a count of 0, and count how many you take from it."],
      tests: [["The palace", [0, 2, 1, 2, 1, 3, 2, 4, 3, 4], 5, 5], ["A circle", [0, 1, 1, 2, 2, 0], 0, 3], ["Stuck behind a circle", [0, 1, 1, 2, 2, 1, 2, 3], 1, 4], ["No rules", [], 3, 3], ["The same rule twice", [0, 1, 0, 1], 2, 2]],
      js: `function permitsSigned(rules, target) {
  const waits = Array(target).fill(0), frees = Array.from({ length: target }, () => []);
  for (let i = 0; i < rules.length; i += 2) {
    const a = rules[i], b = rules[i + 1];
    frees[a].push(b);
    waits[b]++;
  }
  const ready = waits.flatMap((count, permit) => (count === 0 ? [permit] : []));
  for (const permit of ready) {
    for (const next of frees[permit]) {
      if (--waits[next] === 0) ready.push(next);
    }
  }
  return ready.length;
}`,
      py: `from collections import deque

def permitsSigned(rules, target):
    waits = [0] * target
    frees = [[] for _ in range(target)]
    r = list(rules)
    for a, b in zip(r[0::2], r[1::2]):
        frees[a].append(b)
        waits[b] += 1
    ready = deque(p for p in range(target) if waits[p] == 0)
    signed = 0
    while ready:
        permit = ready.popleft()
        signed += 1
        for other in frees[permit]:
            waits[other] -= 1
            if waits[other] == 0:
                ready.append(other)
    return signed`,
    }),
  }),
];
