// The labs of the Recursion Mountains.
import { bag, grid, pile, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

export const RECURSION_LABS: Lab[] = [
  lab("last-echo", {
    fields: [numbers("Stones", { max: 8 })],
    tries: [[[4, 2, 5]], [[3, 8, 1, 6]]],
    plan: ["Ask: what do the stones from here on add up to?", "Not the end yet: hand the rest to a smaller echo, and wait", "Past the last stone: answer 0", "The smaller echo has answered: add the own stone, and pass it on"],
    run(f, a) {
      const calls: string[] = [];
      const p = (m: object = {}) => pile("Waiting calls", calls, m);
      const from = (i: number): number => {
        calls.push(`from ${i}`);
        if (i === a.length) { f.at(2, "No stone is left. This echo answers 0 and calls nobody.", [row("Stones", a, { off: span(0, a.length) }), p({ good: [calls.length - 1] })], { depth: calls.length }); calls.pop(); return 0; }
        f.at(0, `Echo ${i} looks at stone ${a[i]}.`, [row("Stones", a, { now: [i], hold: span(0, i) }), p({ hold: [calls.length - 1] })], { depth: calls.length });
        f.at(1, `It keeps ${a[i]}, and asks echo ${i + 1} for the rest.`, [row("Stones", a, { hold: span(0, i + 1) }), p()], { depth: calls.length });
        const rest = from(i + 1), sum = a[i] + rest;
        f.at(3, `The rest is ${rest}. ${a[i]} + ${rest} = ${sum}.`, [row("Stones", a, { good: span(i, a.length), hold: span(0, i) }), p({ now: [calls.length - 1] })], { depth: calls.length, rest, sum });
        calls.pop();
        return sum;
      };
      return from(0);
    },
    tell: (r, a) => `The stones add up to ${r}. That took ${a.length + 1} calls, each waiting for the next.`,
    hunts: [hunt("The first echo keeps one stone and hands on the rest. Tap the stone it keeps.", "0:0", "4. The question for the next echo is smaller by one stone."), hunt("Tap the stone kept by the last echo that still has one.", "0:2", "5. The echo after it finds no stone, and answers 0."), hunt("On the way back the sums grow. Which stone is added second? Tap it.", "0:1", "First 5 + 0, then 2 + 5, then 4 + 7. The way back runs from right to left.")],
    edges: ["No stones: the first call is already the base case.", "One stone.", "Zeros among the stones: they must not end the recursion."],
    slips: ["No base case: the calls never stop, until the stack is full.", "Calling again with the same i, so the problem never gets smaller."],
    gaps: [
      gap("if (i === «stones.length») return 0;", "if i == «len(stones)»:", "When is there nothing left to add?", "The base case is the empty rest, just past the last stone."),
      gap("return stones[i] + from(«i + 1»);", "return stones[i] + from_index(«i + 1»)", "The next question has to be smaller.", "One stone fewer each time, so the base case is reached for sure."),
      gap("return «stones[i]» + from(i + 1);", "return «stones[i]» + from_index(i + 1)", "What does this call add itself?", "Each call takes care of one stone and trusts the echo with the rest."),
    ],
    guard: {
      name: "Cave Mouth", title: "The Echo That Answers", motion: "lurk", throws: "stones",
      says: ["Hello? Hello? Hello? I never stop. Do you know when to?", "You called too far. Too far. Too far.", "Quiet. Quiet. Qui..."],
      ask: "What is looked at next: a stone, or a waiting call?",
      curse: swap("if (i === stones.length) return 0;", "if (i === stones.length - 1) return 0;", "if i == len(stones):", "if i == len(stones) - 1:", "The cave stops the echo too early. Whose stone gets lost?"),
      dare: { ask: "Give at least five stones for which every echo passes back the same sum, and it isn't 0.", done: (a, _, _s, r) => a.length >= 5 && r > 0 && a.slice(0, -1).every((x) => x === 0), answer: [[0, 0, 0, 0, 7]], why: "Only the deepest echo adds something. Still all n + 1 calls had to wait on the stack: O(n) time and O(n) memory, where a loop would need O(1)." },
    },
  }),
  lab("echo-chain", {
    fields: [numbers("Climbers", { max: 7, high: 9, help: "1 to 7 digits from 0 to 9, from top to bottom." })],
    tries: [[[3, 2, 1]], [[5, 1, 4, 2]]],
    plan: ["A call starts, and lies on top of the stack", "Before doing its own work, it calls the next climber", "Nobody is left: return at once", "Back again: only now the climber calls out", "The call is done, and leaves the stack"],
    run(f, a) {
      const stack: string[] = [], out: number[] = [];
      const board = (m: object, s: object = {}) => [row("Climbers", a, m), pile("Call stack", stack, s), bag("Called out", out)];
      const climb = (i: number): number => {
        stack.push(`climb ${i}`);
        if (i === a.length) { f.at(2, "There is no climber here. This call returns 0 at once.", board({ hold: span(0, i) }, { good: [stack.length - 1] }), { waiting: stack.length }); stack.pop(); return 0; }
        f.at(0, `climb ${i} starts, for the climber with ${a[i]}.`, board({ now: [i], hold: span(0, i) }, { hold: [stack.length - 1] }), { waiting: stack.length });
        f.at(1, "Quiet for now: first everyone below has to finish.", board({ hold: span(0, i + 1) }), { waiting: stack.length });
        const below = climb(i + 1);
        out.push(a[i]);
        f.at(3, `climb ${i} goes on where it stopped, and calls ${a[i]}.`, board({ good: span(i, a.length), hold: span(0, i) }, { now: [stack.length - 1] }), { waiting: stack.length, spelled: below * 10 + a[i] });
        stack.pop();
        f.at(4, `climb ${i} is done.`, board({ good: span(i, a.length), hold: span(0, i) }), { waiting: stack.length, spelled: below * 10 + a[i] });
        return below * 10 + a[i];
      };
      return climb(0);
    },
    tell: (r) => `The calls spell ${r}: last to start, first to finish.`,
    hunts: [hunt("Tap the climber whose call starts first.", "0:0", "The top one. That call waits longest."), hunt("Tap the climber who calls out first.", "0:2", "The lowest one. Everybody above still waits."), hunt("Tap the climber whose call finishes last.", "0:0", "The first to start is the last to finish, like the bottom shield in a tower.")],
    edges: ["Nobody on the rope: 0.", "One climber: starts and finishes alone.", "A 0 at the bottom, which the number doesn't show."],
    slips: ["Calling out before the recursive call. Then the order isn't reversed.", "Thinking that all calls share one variable. Each call has its own."],
    gaps: [
      gap("const below = «climb(i + 1)»;", "below = «climb(i + 1)»", "Who has to finish first?", "The call below runs to its end while this one waits."),
      gap("return «below * 10 + climbers[i]»;", "return «below * 10 + climbers[i]»", "Below has spelled a number. Put this digit behind it.", "This happens after the inner call has returned, so the lowest digit comes first."),
      gap("return «climb(0)»;", "return «climb(0)»", "With whom does it all begin?", "The top climber makes the first call."),
    ],
    guard: {
      name: "Rope Spider", title: "Weaver of Waiting Calls", motion: "hover", throws: "webs",
      says: ["Everybody hangs on my thread. Who may let go first?", "Not yet! That one still waits for somebody below.", "One by one... from the bottom up... unravelled."],
      ask: "What moves next: the call for a climber, or the one on top of the stack?",
      curse: swap("return below * 10 + climbers[i];", "return Number(String(climbers[i]) + below);", "return below * 10 + climbers[i]", "return int(str(climbers[i]) + str(below))", "The spider lets everyone call before those below. In which order do the digits stand now?"),
      dare: { ask: "Hang at least five climbers so that the call spells the same number read from both ends, with at least three different digits.", done: (a) => a.length >= 5 && a[0] > 0 && a.join() === [...a].reverse().join() && new Set(a).size >= 3, answer: [[1, 2, 3, 2, 1]], why: "Recursion reverses the order, and a mirror number survives that. The stack holds n + 1 calls at its deepest: O(n) memory." },
    },
  }),
  lab("two-paths", {
    fields: [numbers("Ledges", { min: 1, max: 9, high: 1, help: "1 is safe, 0 is broken. Up to 9 ledges, and the first must be safe." })],
    tries: [[[1, 1, 1, 1]], [[1, 1, 0, 1, 1]]],
    rule: (a) => (a[0] ? null : "You stand on the first ledge, so it has to be safe."),
    plan: ["How many ways lead up from this ledge?", "Past the end: 0 ways", "Already known: read the answer", "Broken: 0 ways. The last ledge: 1 way", "Add the ways after one step and after two, and write it down"],
    run(f, a) {
      const known = new Map<number, number>();
      const board = (m: object) => [row("Ledges", a, m), row("Known", a.map((_, i) => known.get(i) ?? ""), { good: [...known.keys()] })];
      const from = (i: number): number => {
        if (i >= a.length) { f.at(1, "One step too far. There is no ledge here.", board({}), { ledge: i }); return 0; }
        if (known.has(i)) { f.at(2, `Ledge ${i} is known: ${known.get(i)}.`, board({ now: [i] }), { ledge: i }); return known.get(i)!; }
        f.at(0, `How many ways lead up from ledge ${i}?`, board({ now: [i] }), { ledge: i });
        let ways = 0;
        if (a[i] === 0 || i === a.length - 1) { ways = a[i]; known.set(i, ways); f.at(3, ways ? `Ledge ${i} is the top. That is 1 way.` : `Ledge ${i} is broken. No way leads on.`, board({ hold: [i] }), { ledge: i }); return ways; }
        const one = from(i + 1), two = from(i + 2); ways = one + two; known.set(i, ways);
        f.at(4, `From ledge ${i}: ${one} + ${two} = ${ways}.`, board({ hold: [i] }), { ledge: i, ways });
        return ways;
      };
      return from(0);
    },
    tell: (r) => `${r} ${r === 1 ? "way leads" : "ways lead"} to the top.`,
    hunts: [hunt("You stand at ledge 0. Tap a ledge you can reach with one move.", ["0:1", "0:2"], "One step or two. Every ledge asks two smaller questions."), hunt("Tap the ledge from which there is exactly 1 way, with no move at all.", "0:3", "The last one. You're already there: the base case."), hunt("Two different calls ask about the same ledge. Tap one that both 0 and 1 can reach.", "0:2", "Ledge 2. Writing its answer down saves counting it twice.")],
    edges: ["Only one ledge: 1 way.", "Two broken ledges in a row: nobody gets past them.", "The last ledge is broken: 0."],
    slips: ["Counting a broken ledge as a way.", "Not remembering answers. With 40 ledges, that's hundreds of millions of calls."],
    gaps: [
      gap("from(i + 1) + «from(i + 2)»", "ways(i + 1) + «ways(i + 2)»", "What is the other move?", "Every way starts with one step or with two, so the counts add up."),
      gap("if (known.has(i)) return «known.get(i)»;", "return «known[i]»", "What was written down?", "A ledge that was solved once needn't be solved again."),
      gap("if (i >= ledges.length) return «0»;", "if i >= len(ledges):\n            return «0»", "How many ways lead up from outside the pass?", "A jump past the top doesn't count."),
    ],
    guard: {
      name: "Fork-Horned Goat", title: "Blocker of Ledges", motion: "bounce", throws: "stones",
      says: ["One step or two? Choose! And choose! And choose!", "Crack! That ledge is gone.", "You counted every way... without walking one."],
      ask: "Which ledge is asked about next?",
      curse: swap("from(i + 1) + from(i + 2)", "from(i + 1) + from(i + 1)", "ways(i + 1) + ways(i + 2)", "ways(i + 1) + ways(i + 1)", "The goat has taken away one of your two moves."),
      dare: { ask: "Build at least seven ledges with exactly one way up.", done: (a, _, _s, r) => a.length >= 7 && r === 1, answer: [[1, 0, 1, 0, 1, 0, 1]], why: "Every second ledge is broken, so each move is forced. With all ledges safe the count grows like the Fibonacci numbers, but the notes keep the work at O(n)." },
    },
  }),
  lab("pack-the-bag", {
    fields: [numbers("Supplies", { max: 5, low: 1, high: 50 }), number("Exact weight", 1, 100)],
    tries: [[[2, 3, 5], 5], [[4, 1, 3, 2], 5]],
    plan: ["Look at the next supply, with this much weight still free", "First take it", "Then leave it out", "Too heavy: turn back", "Every supply is decided: does the weight fit exactly?"],
    run(f, a, t) {
      const taken: number[] = []; let found = 0;
      const board = (i: number, m: object = {}) => [row("Supplies", a, { hold: taken, off: span(0, i).filter((x) => !taken.includes(x)), ...m }), bag("In the bag", taken.map((x) => a[x]))];
      const explore = (i: number, left: number): number => {
        if (left < 0) { f.at(3, `${-left} too heavy. No need to look further.`, board(i), { left, found }); return 0; }
        if (i === a.length) { if (left === 0) found++; f.at(4, left === 0 ? "Everything is decided, and it fits exactly!" : `Everything is decided, but ${left} is missing.`, board(i, left === 0 ? { good: [...taken] } : {}), { left, found }); return left === 0 ? 1 : 0; }
        f.at(0, `The ${a[i]}: in or out? ${left} is still free.`, board(i, { now: [i] }), { left, found });
        taken.push(i); f.at(1, `Take the ${a[i]}.`, board(i + 1), { left: left - a[i], found });
        const yes = explore(i + 1, left - a[i]);
        taken.pop(); f.at(2, `Back again. Now leave the ${a[i]} out.`, board(i + 1), { left, found });
        return yes + explore(i + 1, left);
      };
      return explore(0, t);
    },
    tell: (r, _, t) => `${r} ${r === 1 ? "selection weighs" : "selections weigh"} exactly ${t}.`,
    hunts: [hunt("The bag has to weigh 5. Tap the supply that does it alone.", "0:2", "5. Taking everything else out is a selection too."), hunt("Tap a supply from the selection of two that also weighs 5.", ["0:0", "0:1"], "2 + 3 = 5."), hunt("The search decides supply by supply. Tap the one it decides first.", "0:0", "In or out: 2 choices for each supply, so 2 × 2 × 2 = 8 selections.")],
    edges: ["No selection fits: 0.", "Equal weights count as different supplies.", "All supplies together are just right."],
    slips: ["Forgetting to try it without the supply.", "Stopping at the first selection that fits, although all are counted."],
    gaps: [
      gap("explore(i + 1, «left - items[i]»)", "explore(i + 1, «left - items[i]»)", "How much is free after taking this supply?", "Its weight is used up."),
      gap("if («left < 0») return 0;", "if «left < 0»:", "When is it useless to go on?", "All weights are above 0, so a bag that is too heavy never gets lighter."),
      gap("+ explore(i + 1, «left»);", "+ explore(i + 1, «left»)", "How much is free if you leave it out?", "Nothing was packed, so nothing changes."),
    ],
    guard: {
      name: "Bridge Troll", title: "Keeper of the Exact Weight", motion: "stomp", throws: "stones",
      says: ["One gram too much and SNAP! One too little and WHOOSH!", "Snap! That's not the weight.", "Exactly right. Every single time. Pass."],
      ask: "Which supply is decided next?",
      curse: swap("return left === 0 ? 1 : 0;", "return left >= 0 ? 1 : 0;", "return 1 if left == 0 else 0", "return 1 if left >= 0 else 0", "The troll lets bags pass that are too light."),
      dare: { ask: "Bring four or five supplies for which at least six selections fit.", done: (a, _, _s, r) => a.length >= 4 && r >= 6, answer: [[1, 1, 1, 1], 2], why: "With equal weights, many selections fit. The search has up to 2ⁿ ends: 32 for five supplies, over a million for twenty." },
    },
  }),
  lab("climbing-orders", {
    fields: [numbers("Climbers", { max: 4, low: 1, high: 50, unique: true }), number("Largest difference", 0, 50)],
    tries: [[[1, 2, 4], 2], [[3, 1, 5, 2], 3]],
    plan: ["Who can go next?", "Already on the rope: skip", "The difference to the last climber is too big: skip", "Put this climber on the rope", "Everyone is up: count one order", "Take the climber off again, and try the next"],
    run(f, a, t) {
      const rope: number[] = []; let found = 0;
      const board = (m: object = {}) => [row("Team", a, { hold: rope, ...m }), bag("Rope, first climber first", rope.map((i) => a[i]))];
      const go = (): number => {
        if (rope.length === a.length) { found++; f.at(4, `Order number ${found}: ${rope.map((i) => a[i]).join(", ")}.`, board({ good: [...rope] }), { found }); return 1; }
        f.at(0, rope.length ? `After ${a[rope.at(-1)!]}: who can go next?` : "Who goes first?", board(), { found });
        let orders = 0;
        for (let i = 0; i < a.length; i++) {
          if (rope.includes(i)) { f.at(1, `${a[i]} is on the rope already.`, board({ now: [i] }), { found }); continue; }
          const d = rope.length ? Math.abs(a[i] - a[rope.at(-1)!]) : 0;
          if (d > t) { f.at(2, `${a[i]} differs by ${d}. Only ${t} is allowed.`, board({ now: [i] }), { found }); continue; }
          rope.push(i); f.at(3, `${a[i]} goes up.`, board({ now: [i] }), { found });
          orders += go();
          rope.pop(); f.at(5, `${a[i]} comes down again.`, board({ off: [i] }), { found });
        }
        return orders;
      };
      return go();
    },
    tell: (r) => `The team can climb in ${r} safe ${r === 1 ? "order" : "orders"}.`,
    hunts: [hunt("Neighbours may differ by at most 2. Tap the climber who may not stand next to 1.", "0:2", "4 - 1 = 3 is too much."), hunt("So who has to be in the middle? Tap them.", "0:1", "2 gets along with both. The safe orders are 1, 2, 4 and 4, 2, 1."), hunt("The search tries the climbers from the left. Tap the first one to go up.", "0:0", "1 goes first. Later it comes down again, and 2 gets its turn.")],
    edges: ["One climber: one order.", "Nobody fits next to anybody: 0.", "Everything is allowed: n × (n - 1) × ... × 1 orders."],
    slips: ["Forgetting to take the climber off again. All later orders then miss someone.", "Checking the difference for the first climber, who has no neighbour yet."],
    gaps: [
      gap("orders += go(team[i], count + 1);\n      used[i] = «false»;", "used[i] = «False»\n        return orders", "Before trying the next climber, everything must be as it was.", "Backtracking: undo the choice, then try another one."),
      gap("if (count === «team.length») return 1;", "if count == «len(team)»:", "When is an order complete?", "Every climber is on the rope."),
      gap("Math.abs(«team[i] - last») > target", "abs(«climber - last») > target", "Which two climbers are neighbours now?", "The new one stands right behind the last one."),
    ],
    guard: {
      name: "Avalanche Yeti", title: "Shuffler of Ropes", motion: "stomp", throws: "stones",
      says: ["ME SHUFFLE TEAM! TEAM FALL! HA!", "THAT ONE ALREADY ON ROPE!", "SO MANY ORDERS... YETI NEED NAP."],
      ask: "Which climber does the search try next?",
      curse: swap("if (used[i] || ", "if (", "if used[i] or ", "if ", "The yeti lets a climber go up twice."),
      dare: { ask: "Bring four climbers who can climb in every possible order.", done: (a, _, _s, r) => a.length === 4 && r === 24, answer: [[1, 2, 3, 4], 5], why: "4 × 3 × 2 × 1 = 24 orders. With ten climbers there are over three million: O(n!), the steepest mountain of all." },
    },
  }),
  lab("ice-maze", {
    fields: [numbers("Tiles, row by row", { max: 9, high: 1, help: "1 is open, 0 is a wall. Up to 9 tiles." }), number("Width", 1, 9)],
    tries: [[[1, 1, 1, 1, 0, 1, 1, 1, 1], 3], [[1, 1, 1, 0, 1, 1], 3], [[1, 1, 1, 1], 2]],
    rule: (a, w) => (a.length % w ? `${a.length} tiles don't fill rows of ${w}.` : null),
    plan: ["Step on a tile", "Outside, a wall or already used: turn back", "The last tile: one route found", "Mark the tile, and try down, up, right and left", "Free the tile again for other routes"],
    run(f, a, w) {
      const t = [...a], rows = a.length / w; let found = 0; const on: [number, number][] = [];
      const cells = () => span(0, rows).map((r) => span(0, w).map((c) => (a[r * w + c] ? "" : "#")));
      const walls = a.flatMap((v, i): [number, number][] => (v ? [] : [[Math.floor(i / w), i % w]]));
      const board = (m: object = {}) => [grid("Maze", cells(), { hold: on, off: walls, ...m }, span(0, w).map(String), span(0, rows).map(String))];
      const go = (r: number, c: number): number => {
        const at = r * w + c;
        if (r < 0 || c < 0 || r >= rows || c >= w) return 0;
        if (t[at] === 0) { f.at(1, a[at] ? "This tile is already part of the route." : "A wall.", board({ now: [[r, c]] }), { row: r, column: c, found }); return 0; }
        if (at === t.length - 1) { found++; f.at(2, `The far corner! That is route ${found}.`, board({ good: [...on, [r, c]] }), { row: r, column: c, found }); return 1; }
        f.at(0, `Step on row ${r}, column ${c}.`, board({ now: [[r, c]] }), { row: r, column: c, found });
        t[at] = 0; on.push([r, c]);
        f.at(3, "Mark it. From here, try all four directions.", board(), { row: r, column: c, found });
        const n = go(r + 1, c) + go(r - 1, c) + go(r, c + 1) + go(r, c - 1);
        t[at] = 1; on.pop();
        f.at(4, `All directions tried. Leave row ${r}, column ${c}, and free it.`, board({ now: [] }), { row: r, column: c, found });
        return n;
      };
      return go(0, 0);
    },
    tell: (r) => `${r} ${r === 1 ? "route leads" : "routes lead"} to the far corner.`,
    hunts: [hunt("Tap the wall.", "0:1,1", "The middle. Every route has to go round it."), hunt("Tap the tile where every route ends.", "0:2,2", "The last tile, at the bottom right."), hunt("From the start, tap a tile you can step on.", ["0:0,1", "0:1,0"], "Right or down. Each choice leads to one of the two routes.")],
    edges: ["The first tile is a wall: 0 routes.", "Only one tile: 1 route.", "A single row or column."],
    slips: ["Not freeing a tile on the way back, so other routes are blocked.", "Not marking tiles at all. You would walk in circles for ever."],
    gaps: [
      gap("tiles[at] = 0;\n    const routes = go(r + 1, c) + go(r - 1, c) + go(r, c + 1) + go(r, «c - 1»);", "go(r, c + 1) + go(r, «c - 1»)", "Down, up, right, and...?", "All four directions have to be tried."),
      gap("tiles[at] = «1»;", "tiles[at] = «1»", "The route goes back over this tile. How does it have to look now?", "Open again, because another route may use it."),
      gap("if (at === tiles.length - 1) return «1»;", "return «1»\n        tiles[at] = 0", "You've arrived. How many routes is that?", "Each arrival counts as exactly one route."),
    ],
    guard: {
      name: "Frost Minotaur", title: "Lost in Its Own Maze", motion: "stomp", throws: "stones",
      says: ["I have looked for the exit for three hundred years.", "Bonk! That's a wall. I know them all.", "The exit... there it is... after you."],
      ask: "Which tile does the search try next?",
      curse: swap("tiles[at] = 1;", "tiles[at] = 0;", "tiles[at] = 1", "tiles[at] = 0", "The minotaur never frees a tile again. What happens to the second route?"),
      dare: { ask: "Build a maze of nine tiles with no wall at all, three tiles wide. First guess how many routes it has!", done: (a, w, _, r) => a.length === 9 && w === 3 && r === 12, answer: [[1, 1, 1, 1, 1, 1, 1, 1, 1], 3], why: "12 routes in a maze of 3 by 3. For 7 by 7 there are over 500 million. Backtracking finds them all, but the time grows exponentially." },
    },
  }),
];
