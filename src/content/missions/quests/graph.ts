// The quests of Graph Empire. Roads reach the code as a flat list: a, b, a, b.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

/** A road from each town to the next, and `count` towns. */
const line = (count: number) => Array.from({ length: count * 2 - 2 }, (_, i) => (i + 1) >> 1);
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
    twist: {
      story: "The emperor wants to build his new office where the most roads meet. You no longer know which town to look up. You have to find it.",
      why: "Before, one town was enough. Now you need the neighbours of all towns before you can compare, and that is where a list for every town pays off: it is built in one walk over the roads.",
      task: code({
        fn: "busiestTown", graph: "roads", params: ["roads"], gives: "amount", title: "Find the busiest town", brief: "roads is a list of pairs. Each pair holds the two towns that a road joins. Every road goes both ways, and careless clerks wrote some of them down twice. Return the town with the most different neighbours. If several are equal, return the smallest number. Without roads, return -1.",
        hints: ["Collect the neighbours of every town first, then compare.", "A road that was written twice may not count twice. What helps against repeats?", "On a tie, the smaller town wins, whichever came first in the list."],
        tests: [["The new office", [0, 1, 0, 2, 1, 3, 1, 2], 1], ["Written twice", [0, 1, 1, 0, 0, 1, 2, 3, 3, 4], 3], ["A tie", [5, 2, 7, 4], 2], ["The smaller one comes later", [9, 8, 9, 7, 3, 1, 3, 2], 3], ["An empty record", [], -1], ["300 towns in a row", line(300), 1]],
        js: `function busiestTown(roads) {
  const near = new Map();
  const add = (a, b) => near.set(a, (near.get(a) ?? new Set()).add(b));
  for (const [a, b] of roads) {
    add(a, b);
    add(b, a);
  }
  let best = -1, most = 0;
  for (const [town, all] of near) {
    if (all.size > most || (all.size === most && town < best)) {
      best = town;
      most = all.size;
    }
  }
  return best;
}`,
        py: `def busiestTown(roads):
    near = {}
    for a, b in roads:
        near.setdefault(a, set()).add(b)
        near.setdefault(b, set()).add(a)
    if not near:
        return -1
    return min(near, key=lambda town: (-len(near[town]), town))`,
      }),
    },
    task: code({
      fn: "countNeighbours", graph: "roads", params: ["roads", "town"], gives: "count", title: "Write the road record", brief: "roads is a list of pairs. Each pair holds the two towns that a road joins. Every road goes both ways, and careless clerks wrote some of them down twice. Return how many different neighbours the given town has.",
      hints: ["Keep a set of neighbours for each town.", "Each road belongs in the sets of both its ends."],
      tests: [["Town 1", [0, 1, 0, 2, 1, 3, 1, 2], 3, 1], ["Written twice", [0, 1, 1, 0, 0, 1], 1, 0], ["The end of the road", [0, 1, 1, 2], 1, 2], ["No road at all", [0, 1], 0, 5], ["An empty record", [], 0, 0], ["Hub of six roads", [3, 0, 3, 1, 2, 3, 4, 3, 3, 5, 6, 3], 6, 3]],
      js: `function countNeighbours(roads, town) {
  const near = new Map();
  const add = (a, b) => near.set(a, (near.get(a) ?? new Set()).add(b));
  for (const [a, b] of roads) {
    add(a, b);
    add(b, a);
  }
  return near.has(town) ? near.get(town).size : 0;
}`,
      py: `def countNeighbours(roads, town):
    near = {}
    for a, b in roads:
        near.setdefault(a, set()).add(b)
        near.setdefault(b, set()).add(a)
    return len(near.get(town, ()))`,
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
    twist: {
      story: "Bandits watch the roads, so the messenger takes a different way each day. But every way must be as short as the shortest one.",
      why: "The first arrival at a town isn't the whole story, because others may arrive with the same number of roads. Each town adds up the ways of all towns one ripple before it.",
      task: code({
        fn: "shortestWays", graph: "near", params: ["near", "goal"], gives: "count", title: "Count the shortest ways", brief: "near holds a list for each town: near[2] lists the neighbours of town 2. Return how many different ways lead from town 0 to town goal with the fewest roads, or 0 if there is no way. Staying where you are is 1 way. No road is written twice.",
        hints: ["There is 1 way to be at town 0. How many ways lead to a town that you reach from two sides?", "When you see a town again, check the distance: is it exactly one more than here?", "Then add the ways of this town to the ways of that one, but don't put it in the queue again."],
        tests: [["To the capital", [0, 1, 0, 2, 1, 3, 2, 4, 3, 5, 4, 5, 1, 2], 2, 5], ["Two sides of a square", [0, 1, 0, 2, 1, 3, 2, 3], 2, 3], ["A shortcut", [0, 1, 1, 2, 2, 3, 0, 3], 1, 3], ["No way there", [0, 1, 2, 3], 0, 3], ["Already there", [0, 1], 1, 0], ["Three squares in a row", [0, 1, 0, 2, 1, 3, 2, 3, 3, 4, 3, 5, 4, 6, 5, 6, 6, 7, 6, 8, 7, 9, 8, 9], 8, 9], ["200 towns", line(200), 1, 199]],
        js: `function shortestWays(near, goal) {
  const distance = new Map([[0, 0]]), ways = new Map([[0, 1]]), queue = [0];
  for (const town of queue) {
    for (const next of near[town]) {
      if (!distance.has(next)) {
        distance.set(next, distance.get(town) + 1);
        ways.set(next, 0);
        queue.push(next);
      }
      if (distance.get(next) === distance.get(town) + 1) ways.set(next, ways.get(next) + ways.get(town));
    }
  }
  return ways.get(goal) ?? 0;
}`,
        py: `def shortestWays(near, goal):
    distance, ways, queue = {0: 0}, {0: 1}, [0]
    for town in queue:
        for other in near[town]:
            if other not in distance:
                distance[other] = distance[town] + 1
                ways[other] = 0
                queue.append(other)
            if distance[other] == distance[town] + 1:
                ways[other] += ways[town]
    return ways.get(goal, 0)`,
      }),
    },
    task: code({
      fn: "fewestRoads", graph: "near", params: ["near", "goal"], gives: "count", title: "Deliver the pardon", brief: "near holds a list for each town: near[2] lists the neighbours of town 2. Return the fewest roads from town 0 to town goal, or -1 if there is no way.",
      hints: ["Keep a distance for each town you have reached. Town 0 has distance 0.", "Take towns from the front of a queue. Give each new neighbour the distance of the current town plus 1."],
      tests: [["To the capital", [0, 1, 0, 2, 1, 3, 2, 4, 3, 5, 4, 5, 1, 2], 3, 5], ["A shortcut", [0, 1, 1, 2, 2, 3, 0, 3], 1, 3], ["No way there", [0, 1, 2, 3], -1, 3], ["Already there", [0, 1], 0, 0], ["Going round in circles", [0, 1, 1, 0, 1, 2], 2, 2], ["200 towns in a line", line(200), 199, 199]],
      js: `function fewestRoads(near, goal) {
  const distance = new Map([[0, 0]]), queue = [0];
  for (const town of queue) {
    if (town === goal) return distance.get(town);
    for (const next of near[town]) {
      if (distance.has(next)) continue;
      distance.set(next, distance.get(town) + 1);
      queue.push(next);
    }
  }
  return -1;
}`,
      py: `from collections import deque

def fewestRoads(near, goal):
    distance = {0: 0}
    queue = deque([0])
    while queue:
        town = queue.popleft()
        if town == goal:
            return distance[town]
        for other in near[town]:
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
    twist: {
      story: "The engineers have money for a single pump. It goes to the largest group of connected towns, and they ask how many towns it will serve.",
      why: "Marking the towns isn't enough, because the search has to come back with a number. Each visit returns 1 for its town plus whatever its neighbours find.",
      task: code({
        fn: "largestGroup", graph: "near", sized: true, params: ["near"], gives: "count", title: "Place the pump", brief: "near holds a list for each town: near[2] lists the towns that a tunnel joins to town 2. Return the number of towns in the largest group of connected towns. Without towns, return 0.",
        hints: ["Let your search return how many new towns it has found.", "A town that was seen before adds 0.", "Start a search at every town that nobody has seen, and keep the largest answer."],
        tests: [["The old tunnels", [0, 1, 1, 2, 0, 2, 3, 4], 3, 6], ["All connected", [0, 1, 1, 2], 3, 3], ["The last group is larger", [0, 1, 2, 3, 3, 4, 4, 5], 4, 6], ["No tunnels", [], 1, 4], ["A tunnel to itself", [0, 0], 1, 2], ["No towns", [], 0, 0], ["200 towns in a row", line(200), 200, 200]],
        js: `function largestGroup(near) {
  const seen = new Set();
  const visit = (town) => {
    if (seen.has(town)) return 0;
    seen.add(town);
    return near[town].reduce((sum, next) => sum + visit(next), 1);
  };
  let largest = 0;
  for (let town = 0; town < near.length; town++) {
    if (!seen.has(town)) largest = Math.max(largest, visit(town));
  }
  return largest;
}`,
        py: `def largestGroup(near):
    seen = set()

    def visit(town):
        if town in seen:
            return 0
        seen.add(town)
        return 1 + sum(visit(other) for other in near[town])

    largest = 0
    for town in range(len(near)):
        if town not in seen:
            largest = max(largest, visit(town))
    return largest`,
      }),
    },
    task: code({
      fn: "countGroups", graph: "near", sized: true, params: ["near"], gives: "count", title: "Place the stations", brief: "near holds a list for each town: near[2] lists the towns that a tunnel joins to town 2. Return the number of separate groups of towns.",
      hints: ["Keep a set of visited towns.", "For each unvisited town, add 1 and visit everything reachable from it."],
      tests: [["The old tunnels", [0, 1, 1, 2, 0, 2, 3, 4], 3, 6], ["All connected", [0, 1, 1, 2], 1, 3], ["No tunnels", [], 4, 4], ["A tunnel to itself", [0, 0], 2, 2], ["No towns", [], 0, 0], ["100 pairs", Array.from({ length: 200 }, (_, i) => i), 100, 200]],
      js: `function countGroups(near) {
  const seen = new Set();
  const visit = (town) => {
    if (seen.has(town)) return;
    seen.add(town);
    near[town].forEach(visit);
  };
  let groups = 0;
  for (let town = 0; town < near.length; town++) {
    if (seen.has(town)) continue;
    groups++;
    visit(town);
  }
  return groups;
}`,
      py: `def countGroups(near):
    seen = set()

    def visit(town):
        seen.add(town)
        for other in near[town]:
            if other not in seen:
                visit(other)

    groups = 0
    for town in range(len(near)):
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
    twist: {
      story: "The merchants have bought a pass. They pay only once on each journey: the price of the most expensive road on their route.",
      why: "Prices no longer add up. A route costs as much as its worst road, so you compare instead of adding. The rest of Dijkstra still works, because going on never makes a route cheaper.",
      task: code({
        fn: "lowestPass", graph: "near", priced: true, params: ["near", "goal"], gives: "amount", title: "Avoid the expensive road", brief: "near holds a list for each town. Each entry in near[2] is a pair: a neighbour of town 2, and the price of the road there. A route costs as much as its most expensive road. Return the lowest cost of a route from town 0 to town goal, or -1 if there is no way. Staying where you are costs 0.",
        hints: ["What does a route cost after one more road, if you know the cost so far and the price?", "Only one line of your last program has to change.", "Why may you still close the cheapest town for good?"],
        tests: [["The caravan", [0, 1, 7, 0, 2, 2, 2, 1, 3, 1, 3, 1, 2, 4, 8, 3, 5, 5, 4, 5, 1], 5, 5], ["Many cheap roads", [0, 1, 9, 0, 2, 3, 2, 3, 3, 3, 1, 4], 4, 1], ["No way there", [0, 1, 4, 2, 3, 1], -1, 3], ["Already there", [0, 1, 4], 0, 0], ["Two roads between the same towns", [0, 1, 9, 0, 1, 4], 4, 1], ["The last road is the worst", [0, 1, 1, 1, 2, 6], 6, 2]],
        js: `function lowestPass(near, goal) {
  const open = new Map([[0, 0]]), done = new Set();
  while (open.size) {
    // The simple way to find the cheapest. A heap does this in O(log n).
    const [town, paid] = [...open].reduce((a, b) => (b[1] < a[1] ? b : a));
    if (town === goal) return paid;
    open.delete(town);
    done.add(town);
    for (const [next, price] of near[town]) {
      const cost = Math.max(paid, price);
      if (!done.has(next) && cost < (open.get(next) ?? Infinity)) open.set(next, cost);
    }
  }
  return -1;
}`,
        py: `import heapq

def lowestPass(near, goal):
    heap, done = [(0, 0)], set()
    while heap:
        paid, town = heapq.heappop(heap)
        if town == goal:
            return paid
        if town in done:
            continue
        done.add(town)
        for other, price in near[town]:
            if other not in done:
                heapq.heappush(heap, (max(paid, price), other))
    return -1`,
      }),
    },
    task: code({
      fn: "lowestToll", graph: "near", priced: true, params: ["near", "goal"], gives: "amount", title: "Save the village's coins", brief: "near holds a list for each town. Each entry in near[2] is a pair: a neighbour of town 2, and the price of the road there. Return the lowest total price from town 0 to town goal, or -1 if there is no way.",
      hints: ["Keep the lowest known price of each town, with 0 for town 0.", "Take the open town with the lowest price, and try to improve its neighbours. A heap finds it fast, but a simple search passes too."],
      tests: [["The caravan", [0, 1, 7, 0, 2, 2, 2, 1, 3, 1, 3, 1, 2, 4, 8, 3, 5, 5, 4, 5, 1], 11, 5], ["A detour is cheaper", [0, 1, 10, 0, 2, 1, 2, 1, 1], 2, 1], ["No way there", [0, 1, 4, 2, 3, 1], -1, 3], ["Already there", [0, 1, 4], 0, 0], ["Two roads between the same towns", [0, 1, 9, 0, 1, 4], 4, 1]],
      js: `function lowestToll(near, goal) {
  const open = new Map([[0, 0]]), done = new Set();
  while (open.size) {
    // The simple way to find the cheapest. A heap does this in O(log n).
    const [town, paid] = [...open].reduce((a, b) => (b[1] < a[1] ? b : a));
    if (town === goal) return paid;
    open.delete(town);
    done.add(town);
    for (const [next, price] of near[town]) {
      if (!done.has(next) && paid + price < (open.get(next) ?? Infinity)) open.set(next, paid + price);
    }
  }
  return -1;
}`,
      py: `import heapq

def lowestToll(near, goal):
    heap, done = [(0, 0)], set()
    while heap:
        paid, town = heapq.heappop(heap)
        if town == goal:
            return paid
        if town in done:
            continue
        done.add(town)
        for other, price in near[town]:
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
    twist: {
      story: "The palace has hired many officials, and they can sign as many permits as they like on the same day. Only the order still holds them up.",
      why: "The order alone doesn't tell the time, because permits that are ready together are signed on one day. So you go in rounds, and what gets ready during a round has to wait for the next one.",
      task: code({
        fn: "daysToSign", graph: "near", way: true, sized: true, params: ["frees"], gives: "amount", title: "How many days?", brief: "frees holds a list for each permit: frees[2] lists the permits that have to wait until permit 2 is signed. Each day, all permits that wait for nothing are signed at once, and the permits they free can be signed from the next day on. Return how many days it takes to sign all of them, or -1 if that is impossible. No permits take 0 days.",
        hints: ["Which permits are signed on the first day?", "Take the whole list of ready permits as one day, and collect the ones they free in a new list.", "Count the signed permits as well. If some are missing at the end, there is a circle."],
        tests: [["The palace", [0, 2, 1, 2, 1, 3, 2, 4, 3, 4], 3, 5], ["A circle", [0, 1, 1, 2, 2, 0], -1, 3], ["Stuck behind a circle", [0, 1, 1, 2, 2, 1, 2, 3], -1, 4], ["No rules", [], 1, 3], ["One after another", [2, 1, 1, 0], 3, 3], ["No permits", [], 0, 0], ["200 in a row", line(200), 200, 200]],
        js: `function daysToSign(frees) {
  const waits = Array(frees.length).fill(0);
  for (const list of frees) {
    for (const permit of list) waits[permit]++;
  }
  let ready = waits.flatMap((count, permit) => (count === 0 ? [permit] : []));
  let days = 0, signed = 0;
  while (ready.length) {
    days++;
    signed += ready.length;
    ready = ready.flatMap((permit) => frees[permit].filter((next) => --waits[next] === 0));
  }
  return signed === frees.length ? days : -1;
}`,
        py: `def daysToSign(frees):
    waits = [0] * len(frees)
    for freed in frees:
        for permit in freed:
            waits[permit] += 1
    ready = [permit for permit, count in enumerate(waits) if count == 0]
    days = signed = 0
    while ready:
        days += 1
        signed += len(ready)
        following = []
        for permit in ready:
            for other in frees[permit]:
                waits[other] -= 1
                if waits[other] == 0:
                    following.append(other)
        ready = following
    return days if signed == len(frees) else -1`,
      }),
    },
    task: code({
      fn: "permitsSigned", graph: "near", way: true, sized: true, params: ["frees"], gives: "count", title: "Check the plan", brief: "frees holds a list for each permit: frees[2] lists the permits that have to wait until permit 2 is signed. Return how many permits can be signed in the end. If there is no circle, that's all of them.",
      hints: ["Go through all lists once, and count for each permit how many it waits for.", "Work through a queue of permits with a count of 0, and count how many you take from it."],
      tests: [["The palace", [0, 2, 1, 2, 1, 3, 2, 4, 3, 4], 5, 5], ["A circle", [0, 1, 1, 2, 2, 0], 0, 3], ["Stuck behind a circle", [0, 1, 1, 2, 2, 1, 2, 3], 1, 4], ["No rules", [], 3, 3], ["The same rule twice", [0, 1, 0, 1], 2, 2], ["200 permits in a row", line(200), 200, 200]],
      js: `function permitsSigned(frees) {
  const waits = Array(frees.length).fill(0);
  for (const list of frees) {
    for (const permit of list) waits[permit]++;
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

def permitsSigned(frees):
    waits = [0] * len(frees)
    for later in frees:
        for permit in later:
            waits[permit] += 1
    ready = deque(p for p in range(len(frees)) if waits[p] == 0)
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
