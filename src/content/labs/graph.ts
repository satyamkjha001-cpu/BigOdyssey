// The labs of the Graph Empire.
import { bag, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, groups, hunt, lab, map, nearOf, number, roads, span, swap, townsIn } from "./make";

const S = String;
const fits = (a: number[], n: number, step = 2) => (townsIn(a, step) > n ? `The number ${townsIn(a, step) - 1} appears, but with a count of ${n} they only go from 0 to ${n - 1}.` : null);

export const GRAPH_LABS: Lab[] = [
  lab("road-signs", {
    fields: [roads("Roads", 7), number("Town you ask about", 0, 6)],
    tries: [[[0, 1, 0, 2, 1, 2, 1, 3, 2, 4], 1], [[0, 3, 1, 3, 2, 3, 2, 4], 3]],
    plan: ["Every town starts with an empty list", "Read the next road", "Write each end into the list of the other", "Look up the town, and count its list"],
    run(f, a, t) {
      const n = Math.max(townsIn(a), t + 1), near = span(0, n).map((): number[] => []), used: [string, string][] = [];
      const lists = (m: object = {}) => row("Neighbour lists", near.map((x) => x.join(" ") || "none"), m);
      f.at(0, `${n} towns, and no road is written down yet.`, [map(a, n), lists()], {});
      for (const [x, y] of groups(a, 2)) {
        f.at(1, `A road joins ${x} and ${y}.`, [map(a, n, { now: [S(x), S(y)], used }), lists()], {});
        near[x].push(y); near[y].push(x); used.push([S(x), S(y)]);
        f.at(2, `${y} goes into the list of ${x}, and ${x} into the list of ${y}.`, [map(a, n, { hold: [S(x), S(y)], used }), lists({ hold: [x, y] })], {});
      }
      f.at(3, `Town ${t} has ${near[t].length} ${near[t].length === 1 ? "neighbour" : "neighbours"}.`, [map(a, n, { hold: [S(t)], good: near[t].map(S), used }), lists({ good: [t] })], { neighbours: near[t].length });
      return near[t].length;
    },
    tell: (r, _, t) => `Town ${t} has ${r} ${r === 1 ? "neighbour" : "neighbours"}.`,
    hunts: [hunt("Tap a neighbour of town 0.", ["0:1", "0:2"], "Two roads leave town 0."), hunt("Tap the town with the most roads. Two of them share first place.", ["0:1", "0:2"], "Both have three. The number of roads at a node is called its degree."), hunt("Tap a town at the end of a single road.", ["0:3", "0:4"], "Only one neighbour each.")],
    edges: ["A town without any road.", "Roads written down twice.", "Loops: unlike a tree, there may be several ways."],
    slips: ["Writing a two-way road into only one of the lists.", "Using a table of all pairs when there are a million towns with few roads."],
    gaps: [
      gap("add(a, b);\n    «add(b, a)»;", "near.setdefault(«b», set())", "The road goes both ways.", "Without this, b wouldn't know about a."),
      gap("for (const «[a, b]» of roads)", "for «a, b» in roads:", "What does each entry in roads hold?", "A pair: the towns at both ends of one road."),
      gap("near.get(town)«.size» :", "return «len»(near.get(town, ()))", "Not who, but how many.", "The size of a town's list is its number of neighbours."),
    ],
    guard: {
      name: "Crossroads Scarecrow", title: "Turner of Signs", motion: "sway", throws: "leaves",
      says: ["This way! No, that way! Every sign points where I like.", "That road leads elsewhere.", "All signs are straight again. How boring."],
      ask: "Tap one of the two towns on the next road.",
      curse: swap("add(b, a);", "", "near.setdefault(b, set()).add(a)", "pass", "The scarecrow has torn down half the signs. Which direction is missing?"),
      dare: { ask: "Draw a map in which one town has six neighbours. Ask about that town.", done: (_, _t, _s, r) => r === 6, answer: [[3, 0, 3, 1, 3, 2, 3, 4, 3, 5, 3, 6], 3], why: "A star: one town knows everybody. Lists take O(towns + roads) of memory. A table always takes O(towns²)." },
    },
  }),
  lab("ripple-map", {
    fields: [roads("Roads", 7), number("Goal", 0, 6)],
    tries: [[[0, 1, 0, 2, 1, 3, 2, 4, 3, 5, 4, 5, 1, 2], 5], [[0, 1, 1, 2, 2, 3, 0, 4, 4, 3], 3], [[0, 1, 2, 3], 3]],
    plan: ["Town 0 is 0 roads away. Put it in the queue", "Take the town at the front", "It's the goal: return its distance", "A neighbour without a distance: one road more, and into the queue", "A neighbour that has one already: skip it", "The queue is empty: the goal can't be reached"],
    run(f, a, t) {
      const n = Math.max(townsIn(a), t + 1), near = nearOf(a, n), d: Record<string, number> = { 0: 0 }, q = [0]; const done: string[] = [];
      const board = (m: object = {}) => [map(a, n, { off: done, hold: q.map(S), tags: { ...d }, ...m }), bag("Queue", q)];
      f.at(0, `From town 0 to town ${t}, with the fewest roads.`, board(), {});
      while (q.length) {
        const x = q.shift()!;
        f.at(1, `Town ${x} is next. It is ${d[x]} ${d[x] === 1 ? "road" : "roads"} away.`, board({ now: [S(x)] }), { distance: d[x] });
        if (x === t) { f.at(2, `That's the goal, after ${d[x]} ${d[x] === 1 ? "road" : "roads"}.`, board({ good: [S(x)] }), { distance: d[x] }); return d[x]; }
        for (const [y] of near[x]) {
          if (y in d) { f.at(4, `Town ${y} was reached before, by a way that is at least as short.`, board({ now: [S(x), S(y)] }), { distance: d[x] }); continue; }
          d[y] = d[x] + 1; q.push(y);
          f.at(3, `Town ${y} is ${d[y]} ${d[y] === 1 ? "road" : "roads"} away.`, board({ now: [S(x), S(y)] }), { distance: d[x] });
        }
        done.push(S(x));
      }
      f.at(5, `The ripple has stopped. Town ${t} was never reached.`, board(), {});
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `No way leads to town ${t}. The answer is -1.` : `Town ${t} is ${r} ${r === 1 ? "road" : "roads"} away.`),
    hunts: [hunt("Tap a town that is one road away from town 0.", ["0:1", "0:2"], "The first ripple."), hunt("Tap a town that is two roads away.", ["0:3", "0:4"], "The second ripple. All of the first are finished before it."), hunt("Tap a town that is three roads away.", "0:5", "There are two ways, over 3 and over 4. Both take three roads.")],
    edges: ["The goal is town 0: no road at all.", "The goal can't be reached: -1.", "Loops: each town may join the queue only once."],
    slips: ["Using a stack instead of a queue. It finds some way, not the shortest.", "Marking towns only when they leave the queue. Then they join several times."],
    gaps: [
      gap("distance.set(next, «distance.get(town) + 1»);", "distance[other] = «distance[town] + 1»", "How far is a neighbour?", "One road more than the town you come from."),
      gap("if («distance.has(next)») continue;", "if «other not in distance»:", "How can you tell whether a town was reached before?", "Every town that was reached has a distance."),
      gap("for (const next of «near[town]»)", "for other in «near[town]»:", "Which towns can the ripple reach from here?", "This list holds exactly the towns that are one road away."),
    ],
    guard: {
      name: "Post-Chaser Hound", title: "Biter of Couriers", motion: "bounce", throws: "bones",
      says: ["Woof! I run every road at once. Which town do I sniff next?", "Grr! You ran a detour.", "Woof... shortest way... good human."],
      ask: "Tap a town that the ripple turns to next.",
      curse: swap("[[0, 0]]), queue = [0]", "[[0, 1]]), queue = [0]", "distance = {0: 0}", "distance = {0: 1}", "The hound begins to count one road too early."),
      dare: { ask: "Draw a map where the goal is at least five roads away.", done: (_, _t, _s, r) => r >= 5, answer: [[0, 1, 1, 2, 2, 3, 3, 4, 4, 5], 5], why: "A long line of towns. Every town and road is looked at once: O(towns + roads). It finds the shortest way only if all roads count the same." },
    },
  }),
  lab("deep-tunnels", {
    fields: [roads("Tunnels", 7), number("Number of towns", 1, 7)],
    tries: [[[0, 1, 1, 2, 0, 2, 3, 4], 6], [[0, 3, 1, 4, 3, 5], 6]],
    rule: (a, n) => fits(a, n),
    plan: ["Look at the next town by number", "Explored already: skip it", "Not explored: a new group starts here", "Go down a tunnel to a town that wasn't explored", "All towns are explored: return the number of groups"],
    run(f, a, n) {
      const near = nearOf(a, n), group: Record<string, number> = {}; let count = 0; const way: string[] = [];
      const board = (m: object = {}) => [map(a, n, { good: Object.keys(group).filter((x) => !way.includes(x)), hold: [...way], tags: { ...group }, ...m }), bag("Way back", way)];
      const visit = (x: number) => {
        group[x] = count; way.push(S(x));
        for (const [y] of near[x]) if (!(y in group)) { f.at(3, `From ${x}, a tunnel leads to ${y}. Go down.`, board({ now: [S(y)] }), { groups: count }); visit(y); }
        way.pop();
      };
      for (let x = 0; x < n; x++) {
        f.at(0, `Town ${x}.`, board({ now: [S(x)] }), { groups: count });
        if (x in group) { f.at(1, `Town ${x} belongs to group ${group[x]} already.`, board(), { groups: count }); continue; }
        count++; f.at(2, `Nobody has been here. Group ${count} starts at town ${x}.`, board({ hold: [S(x)] }), { groups: count });
        visit(x);
      }
      f.at(4, `${count} ${count === 1 ? "group" : "groups"} of towns.`, board(), { groups: count });
      return count;
    },
    tell: (r) => `The towns form ${r} separate ${r === 1 ? "group" : "groups"}.`,
    hunts: [hunt("Tap a town without any tunnel.", "0:5", "It is a group of its own."), hunt("Tap the town that belongs with town 3.", "0:4", "3 and 4 make a group of two."), hunt("You go down at town 0. Tap a town you will reach before you come up again.", ["0:1", "0:2"], "Both belong to the group. The search comes up only when nothing is left.")],
    edges: ["No tunnels: each town is a group.", "Everything is connected: 1 group.", "Loops: a town may not be explored twice."],
    slips: ["Counting tunnels instead of groups.", "Forgetting towns that no tunnel touches."],
    gaps: [
      gap("if (seen.has(town)) continue;\n    «groups++»;", "«groups += 1»\n            visit(town)", "You found a town that nobody explored. What does it mean?", "None of the earlier groups reached it, so it starts a new one."),
      gap("near[town].forEach(«visit»);", "if other not in seen:\n                «visit(other)»", "What do you do with each neighbour?", "The same as with this town: that's the recursion."),
      gap("town < «near.length»;", "for town in range(«len(near)»):", "Which towns have to be looked at?", "All of them, since some have no tunnel."),
    ],
    guard: {
      name: "Tunnel Mole Queen", title: "Digger Without a Map", motion: "lurk", throws: "stones",
      says: ["My kingdom is one! Or two. Or three. I never surfaced to count.", "You dug in the wrong place.", "So many kingdoms... and all of them mine..."],
      ask: "Which town does the search look at next?",
      curse: swap("near[town].forEach(visit);", "near[town].forEach((next) => seen.add(next));", "if other not in seen:\n                visit(other)", "seen.add(other)", "The mole stops digging after one tunnel."),
      dare: { ask: "Use seven towns and at least six tunnels, but leave exactly two groups.", done: (a, n, _, r) => n === 7 && a.length >= 12 && r === 2, answer: [[0, 1, 1, 2, 2, 3, 3, 0, 0, 2, 1, 3, 4, 5, 5, 6], 7], why: "More tunnels don't always mean fewer groups: some only make loops. Each town and tunnel is visited once, O(towns + tunnels)." },
    },
  }),
  lab("cheapest-route", {
    fields: [roads("Roads with prices", 7, { priced: true, max: 9 }), number("Goal", 0, 6)],
    tries: [[[0, 1, 7, 0, 2, 2, 2, 1, 3, 1, 3, 1, 2, 4, 8, 3, 5, 5, 4, 5, 1], 5], [[0, 1, 4, 0, 2, 1, 2, 1, 2, 1, 3, 5, 2, 3, 9], 3], [[0, 1, 5], 2]],
    plan: ["Town 0 costs nothing", "Choose the cheapest town that is still open. Its price is final", "It's the goal: return its price", "A neighbour gets cheaper this way: write the new price", "It doesn't get cheaper: keep the old price", "No town is open: the goal can't be reached"],
    run(f, a, t) {
      const n = Math.max(townsIn(a, 3), t + 1), near = nearOf(a, n, 3), open = new Map([[0, 0]]), final: Record<string, number> = {};
      const board = (m: object = {}) => [map(a, n, { count: 3, good: Object.keys(final), hold: [...open.keys()].map(S), tags: { ...Object.fromEntries(open), ...final }, ...m }), bag("Open towns", [...open].map(([k, v]) => `${k}: ${v}`))];
      f.at(0, `The cheapest way from town 0 to town ${t}.`, board(), {});
      while (open.size) {
        const [x, paid] = [...open].reduce((p, q) => (q[1] < p[1] ? q : p));
        f.at(1, `Town ${x} is the cheapest open one, at ${paid}. No later way can beat that.`, board({ now: [S(x)] }), { paid });
        if (x === t) { f.at(2, `The goal is reached for ${paid}.`, board({ good: [...Object.keys(final), S(x)] }), { paid }); return paid; }
        open.delete(x); final[x] = paid;
        for (const [y, p] of near[x]) {
          if (y in final) continue;
          const old = open.get(y), now = paid + p;
          if (old === undefined || now < old) { open.set(y, now); f.at(3, `Town ${y}: ${paid} + ${p} = ${now}${old === undefined ? "" : `, cheaper than ${old}`}.`, board({ now: [S(y)] }), { paid }); }
          else f.at(4, `Town ${y}: ${paid} + ${p} = ${now} isn't cheaper than ${old}.`, board({ now: [S(y)] }), { paid });
        }
      }
      f.at(5, `No open town is left. No way leads to town ${t}.`, board(), {});
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `No way leads to town ${t}. The answer is -1.` : `The cheapest way to town ${t} costs ${r}.`),
    hunts: [hunt("The road from 0 to 1 costs 7. Tap the town that makes a detour cheaper.", "0:2", "0 to 2 costs 2, and 2 to 1 costs 3. That's 5 instead of 7."), hunt("Tap the town whose price is final first, after town 0.", "0:2", "2 is the cheapest open price. Any other way there would cost more from the start."), hunt("Tap the last town before the goal, on the cheapest way.", "0:3", "2 + 3 + 1 + 5 = 11.")],
    edges: ["The goal is town 0: it costs 0.", "The goal can't be reached.", "More roads can be cheaper than fewer."],
    slips: ["Taking the way with the fewest roads.", "Stopping when the goal is first seen, instead of when it is chosen."],
    gaps: [
      gap("if (town === goal) return «paid»;", "return «paid»\n        if town in done:", "The goal was chosen. What did the way there cost?", "It is the cheapest open town, so nothing can get cheaper any more."),
      gap("open.set(next, «paid + price»);", "(«paid + price», other)", "What does it cost to reach the neighbour through this town?", "The way here, plus the next road."),
      gap("for (const «[next, price]» of near[town])", "for «other, price» in near[town]:", "What does each entry in the list hold?", "A pair: the neighbour, and the price of the road there."),
    ],
    guard: {
      name: "Bandit Baroness", title: "Collector of Tolls", motion: "hover", throws: "gears",
      says: ["The short road is mine. It'll cost you. So will the others.", "That town wasn't the cheapest. Pay!", "Robbed... by arithmetic..."],
      ask: "Which town does the search look at next?",
      curse: swap("(b[1] < a[1] ? b : a)", "(b[1] > a[1] ? b : a)", "(paid + price, other)", "(price, other)", "The baroness has tampered with the prices. Which town has to be chosen, and what does it really cost?"),
      dare: { ask: "Draw a map where a direct road to the goal exists, but the cheapest way uses at least four roads.", done: (a, t, _, r) => { const g = groups(a, 3), direct = g.find(([x, y]) => (x === 0 && y === t) || (y === 0 && x === t)); if (!direct || r >= direct[2]) return false; const near = nearOf(a, townsIn(a, 3), 3); let most = 99; const go = (x: number, paid: number, k: number, seen: number[]) => { if (paid > r) return; if (x === t) { if (paid === r) most = Math.min(most, k); return; } for (const [y, p] of near[x]) if (!seen.includes(y)) go(y, paid + p, k + 1, [...seen, y]); }; go(0, 0, 0, [0]); return most >= 4 && most < 99; }, answer: [[0, 4, 90, 0, 1, 1, 1, 2, 1, 2, 3, 1, 3, 4, 1], 4], why: "Four cheap roads beat one expensive one. With a heap, Dijkstra takes O(roads × log towns). It needs prices that are never negative." },
    },
  }),
  lab("building-permits", {
    fields: [roads("Rules", 7, { way: true, max: 10 }), number("Number of permits", 1, 7)],
    tries: [[[0, 2, 1, 2, 1, 3, 2, 4, 3, 4], 5], [[0, 1, 0, 2, 1, 3, 2, 3, 3, 4], 5], [[0, 1, 1, 2, 2, 1], 3]],
    rule: (a, n) => fits(a, n),
    plan: ["Count for each permit how many others it waits for", "Permits that wait for nothing are ready", "Sign the permit in front", "Each permit that waited for it now waits for one fewer", "It waits for nothing any more: it is ready", "Nothing is ready any more: return how many were signed"],
    run(f, a, n) {
      const waits = Array(n).fill(0), rules = groups(a, 2), signed: string[] = [];
      let ready: number[] = [];
      const board = (m: object = {}) => [map(a, n, { way: true, tags: Object.fromEntries(waits.map((w, i) => [i, w])), good: signed, hold: ready.map(S), ...m }), bag("Ready", ready), bag("Signed", signed)];
      for (const [, b] of rules) waits[b]++;
      f.at(0, "The number at each permit says how many arrows lead to it.", board(), {});
      ready = span(0, n).filter((i) => !waits[i]);
      f.at(1, ready.length ? `Ready from the start: ${ready.join(", ")}.` : "Every permit waits for another one. Nobody can begin.", board(), {});
      while (ready.length) {
        const x = ready.shift()!; 
        f.at(2, `Sign permit ${x}.`, board({ now: [S(x)] }), { signed: signed.length + 1 });
        signed.push(S(x));
        for (const [p, y] of rules) if (p === x) {
          waits[y]--;
          f.at(3, `Permit ${y} waited for ${x}. Now it waits for ${waits[y]}.`, board({ now: [S(y)] }), { signed: signed.length });
          if (!waits[y]) { ready.push(y); f.at(4, `Permit ${y} is ready.`, board(), { signed: signed.length }); }
        }
      }
      f.at(5, signed.length === n ? "All permits are signed. The palace can be built." : `Only ${signed.length} of ${n} were signed. The others wait for each other in a circle.`, board(), { signed: signed.length });
      return signed.length;
    },
    tell: (r, _, n) => (r === n ? `All ${n} permits can be signed.` : `Only ${r} of ${n} permits can be signed. The rest is stuck behind a circle.`),
    hunts: [hunt("An arrow from 0 to 2 means that 0 comes first. Tap a permit that waits for nobody.", ["0:0", "0:1"], "No arrow leads to them, so they can be signed at once."), hunt("Tap the permit that must come last.", "0:4", "It waits for 2 and 3, and nothing waits for it."), hunt("0 and 1 are signed. Tap a permit that is ready now.", ["0:2", "0:3"], "2 waited for both, 3 only for 1.")],
    edges: ["No rules: everything is ready at once.", "A circle: nobody in it can ever be signed.", "Permits without any rule."],
    slips: ["Signing a permit when only one of its conditions is met.", "Not noticing circles. If fewer were signed than exist, there is one."],
    gaps: [
      gap("for (const permit of list) «waits[permit]++»;", "for permit in later:\n            «waits[permit] += 1»", "This permit stands in the list of another. What does that mean?", "It waits for one more permit."),
      gap("if (--waits[next] === «0»)", "if waits[other] == «0»:", "When is a permit ready?", "Everything it waited for is signed."),
      gap("(count === 0 ? «[permit]» : [])", "if «waits[p] == 0»)", "Which permits can be signed at the very start?", "Those that wait for nothing."),
    ],
    guard: {
      name: "Stamp Golem", title: "Bureau of Circles", motion: "stomp", throws: "gears",
      says: ["FORM A NEEDS FORM B. FORM B NEEDS FORM A. NEXT!", "REJECTED. THAT ONE STILL WAITS.", "ALL STAMPED. OFFICE... CLOSED."],
      ask: "Which permit is handled next?",
      curse: swap("if (--waits[next] === 0) ready.push(next);", "ready.push(next);", "if waits[other] == 0:", "if waits[other] >= 0:", "The golem stamps permits that still wait for others."),
      dare: { ask: "Write rules for at least five permits so that not a single one can be signed.", done: (_, n, _s, r) => n >= 5 && r === 0, answer: [[0, 1, 1, 2, 2, 3, 3, 4, 4, 0], 5], why: "One big circle: everyone waits. Counting the waits finds it in O(permits + rules), without trying any order." },
    },
  }),
];
