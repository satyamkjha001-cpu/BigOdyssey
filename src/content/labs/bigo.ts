// The labs of the Complexity Citadel.
import { bag, grid, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, numbers, span, swap } from "./make";

const n = (v: number) => v.toLocaleString("en-US");

export const BIGO_LABS: Lab[] = [
  lab("growing-towers", {
    fields: [numbers("Bricks per traveller", { max: 6, low: 1, high: 1000 })],
    tries: [[[2, 5, 3]], [[4, 10, 1, 7]]],
    plan: ["Look for the fastest of the steady towers", "One traveller comes: compare it with the doubling tower", "The doubling tower is still lower: the next traveller comes", "It has overtaken them all: return the number of travellers"],
    run(f, a) {
      let fastest = 0; const done: [number, number][] = [];
      a.forEach((v, i) => { fastest = Math.max(fastest, v); f.at(0, `Tower ${i} gains ${v} per traveller. The fastest gains ${fastest}.`, [row("Bricks per traveller", a, { now: [i], hold: a.indexOf(fastest) === i ? [] : [a.indexOf(fastest)] })], { fastest }); });
      const steady: string[] = [], doubling: string[] = [], best = a.indexOf(fastest); let t = 1, d = 2;
      const board = (m: object) => [row("Bricks per traveller", a, { hold: [best] }), grid("Height after each traveller", [steady.slice(-6), doubling.slice(-6)], m, span(Math.max(1, t - 5), t + 1).map(String), ["steady", "doubling"])];
      const last = () => steady.slice(-6).length - 1;
      while (true) {
        steady.push(n(fastest * t)); doubling.push(n(d));
        f.at(1, `${t} ${t === 1 ? "traveller" : "travellers"}: ${n(fastest * t)} against ${n(d)}.`, board({ hold: [[0, last()], [1, last()]] }), { travellers: t, steady: fastest * t, doubling: d });
        if (d > fastest * t) break;
        f.at(2, "Still lower. But next time, it gains as much as it has now.", board({ good: [[0, last()]] }), { travellers: t, steady: fastest * t, doubling: d });
        t++; d *= 2;
      }
      done.push([1, last()]);
      f.at(3, `With ${t} ${t === 1 ? "traveller" : "travellers"}, the doubling tower is the highest. It will never be caught again.`, board({ good: done }), { travellers: t, steady: fastest * t, doubling: d });
      return t;
    },
    tell: (r) => `From ${r} ${r === 1 ? "traveller" : "travellers"} on, the doubling tower is higher than all others.`,
    hunts: [hunt("Tap the steady tower that grows fastest.", "0:1", "5 bricks per traveller. All of these grow like O(n): only the factor differs."), hunt("Tap the tower that has 6 bricks after 3 travellers.", "0:0", "2 × 3 = 6. A tower that doubles has 2 × 2 × 2 = 8 by then."), hunt("Tap the tower that has 12 bricks after 4 travellers.", "0:2", "3 × 4 = 12. The doubling one has 16. It started small and has passed this one.")],
    edges: ["No steady tower: it wins at once.", "One brick per traveller: overtaken by the first.", "Even a million bricks each last only for 25 travellers."],
    slips: ["Judging by how high the towers are today.", "Believing that a big constant factor saves an algorithm. It only buys a little time."],
    gaps: [
      gap("doubling *= «2»;", "doubling *= «2»", "How does the small tower grow?", "Each traveller doubles it. That's exponential growth."),
      gap("while (doubling <= «fastest * n»)", "while doubling <= «fastest * n»:", "How high is the fastest steady tower now?", "Its bricks per traveller, times the travellers. That's linear growth."),
      gap("fastest = Math.max(«fastest», bricks[i]);", "fastest = max(«fastest», brick)", "Compare each tower with the best so far.", "If the fastest one is beaten, so are all the others."),
    ],
    guard: {
      name: "Doubling Ooze", title: "Small Today", motion: "bounce", throws: "waves",
      says: ["I'm tiny. Look away for a moment. Now look again.", "Blorp! I just doubled.", "Halved... and halved... I'm tiny again..."],
      ask: "What is looked at next: one of the towers?",
      curse: swap("doubling *= 2;", "doubling += 2;", "doubling *= 2", "doubling += 2", "The ooze pretends to grow steadily. How does it really grow?"),
      dare: { ask: "Build towers that hold out until at least 12 travellers have come.", done: (_, _t, _s, r) => r >= 12, answer: [[500]], why: "500 bricks each time, and it's over at 13. A hundred times faster hardware works like that too: against O(2ⁿ), it buys you a few more items." },
    },
  }),
  lab("nested-halls", {
    fields: [numbers("Doors", { max: 7, high: 20 })],
    tries: [[[3, 5, 3, 3]], [[7, 2, 7, 2, 9]]],
    plan: ["Stand at a door", "Compare it with a later door", "Same number: count the pair", "Different numbers: go on", "Return the count"],
    run(f, a) {
      const table = a.map(() => a.map(() => "")); let twins = 0, looks = 0; const good: [number, number][] = [];
      const board = (m: object, g: object = {}) => [row("Doors", a, m), grid("Comparisons, in order", table, { good, ...g }, span(0, a.length).map(String), span(0, a.length).map(String))];
      a.forEach((v, i) => {
        f.at(0, `Door ${i} carries ${v}. ${i + 1 < a.length ? `Compare it with the ${a.length - 1 - i} after it.` : "No door comes after it."}`, board({ now: [i], off: span(0, i) }), { looks, twins });
        for (let j = i + 1; j < a.length; j++) {
          looks++; table[i][j] = String(looks);
          f.at(1, `Comparison ${looks}: door ${i} and door ${j}.`, board({ hold: [i], now: [j], off: span(0, i) }, { hold: [[i, j]] }), { looks, twins });
          if (v === a[j]) { twins++; good.push([i, j]); f.at(2, `Both carry ${v}. Pair number ${twins}.`, board({ good: [i, j], off: span(0, i) }), { looks, twins }); }
          else f.at(3, `${v} and ${a[j]} differ.`, board({ hold: [i], off: span(0, i) }), { looks, twins });
        }
      });
      f.at(4, `${a.length} doors, ${looks} ${looks === 1 ? "comparison" : "comparisons"}, ${twins} ${twins === 1 ? "pair" : "pairs"}.`, board({}), { looks, twins });
      return twins;
    },
    tell: (r, a) => `${r} ${r === 1 ? "pair" : "pairs"} of equal doors, found with ${(a.length * (a.length - 1)) / 2} comparisons.`,
    hunts: [hunt("Door 0 is compared with all later doors. Tap the first one with the same number.", "0:2", "Both carry 3."), hunt("Tap the door that is compared with only one later door.", "0:2", "Only door 3 comes after it. The comparisons are 3 + 2 + 1 = 6."), hunt("Tap the door that starts no comparison at all.", "0:3", "The last one. All pairs with it were already checked.")],
    edges: ["One door: no pair.", "All doors equal: every pair counts.", "Twice the doors means about four times the comparisons."],
    slips: ["Starting the inner loop at 0. Each pair is counted twice, and each door with itself.", "Saying O(n²) is halved to O(n) because only half of the pairs are checked."],
    gaps: [
      gap("let j = «i + 1»;", "range(«i + 1», len(d))", "Each pair only once: where does the inner loop begin?", "Right after door i, so no pair comes twice."),
      gap("if («d[i] === d[j]») twins++;", "if «d[i] == d[j]»:", "What makes two doors a pair?", "They carry the same number."),
      gap("i < «d.length»;", "for i in range(«len(d)»):", "How often does the outer loop run?", "Once per door. The inner loop runs inside each time, so the steps multiply."),
    ],
    guard: {
      name: "Hall of Mirrors", title: "A Door Behind Each Door", motion: "sway", throws: "sparks",
      says: ["A door in a door in a door. You'll be opening them for ever.", "You've been through that one.", "Only n times n... I thought I was endless."],
      ask: "Which door is looked at next?",
      curse: swap("let j = i + 1;", "let j = i;", "range(i + 1, len(d))", "range(i, len(d))", "The mirrors compare every door with itself."),
      dare: { ask: "Set up at least six doors with exactly three pairs, and no number more than twice.", done: (a, _, _s, r) => a.length >= 6 && r === 3 && a.every((v) => a.filter((x) => x === v).length <= 2), answer: [[1, 2, 3, 1, 2, 3]], why: "Three pairs, but 15 comparisons for 6 doors. A map of counts would need only 6 looks: O(n) instead of O(n²)." },
    },
  }),
  lab("halving-stairs", {
    fields: [numbers("Stairways", { max: 6, low: 1, high: 1000 })],
    tries: [[[16, 5, 1]], [[20, 7, 2, 9]]],
    plan: ["Go to the next stairway", "More than one step is left: halve it, and count", "Only one step is left: this stairway is done", "Return the count"],
    run(f, a) {
      let count = 0;
      a.forEach((v, i) => {
        const way = [v];
        const board = (m: object, w: object = {}) => [row("Stairways", a, { off: span(0, i), ...m }), bag("Steps left", way, w)];
        f.at(0, `A stairway with ${n(v)} ${v === 1 ? "step" : "steps"}.`, board({ now: [i] }), { count });
        while (way.at(-1)! > 1) {
          const from = way.at(-1)!; way.push(Math.floor(from / 2)); count++;
          f.at(1, `Half of ${n(from)}${from % 2 ? ", rounded down," : ""} is ${n(way.at(-1)!)}.`, board({ hold: [i] }, { hold: [way.length - 1] }), { count });
        }
        f.at(2, `At the bottom after ${way.length - 1} ${way.length === 2 ? "halving" : "halvings"}.`, board({ hold: [i] }, { good: [way.length - 1] }), { count });
      });
      f.at(3, `${count} ${count === 1 ? "halving" : "halvings"} altogether.`, [row("Stairways", a)], { count });
      return count;
    },
    tell: (r) => `All stairways together take ${r} ${r === 1 ? "halving" : "halvings"}.`,
    hunts: [hunt("Tap the stairway that needs no halving.", "0:2", "Only 1 step: you're at the bottom."), hunt("Tap the stairway that needs exactly 4 halvings.", "0:0", "16, 8, 4, 2, 1."), hunt("5 becomes 2, then 1. Tap the stairway this is about.", "0:1", "Two halvings, because odd numbers are rounded down.")],
    edges: ["1 step: 0 halvings.", "Odd numbers are rounded down.", "A billion steps: only 29."],
    slips: ["Halving down to 0 instead of 1, and counting one too many.", "Dividing without rounding down. 1.25 is still more than 1."],
    gaps: [
      gap("while («left > 1»)", "while «left > 1»:", "When are you at the bottom?", "With one step left, nothing can be halved any more."),
      gap("left = «Math.floor(left / 2)»;", "left = «left // 2»", "Half of it, rounded down.", "Each round cuts the problem in half. That's why there are only log n rounds."),
      gap("let left = «stairs[i]»;", "left = «height»", "Where does each stairway begin?", "At its full height."),
    ],
    guard: {
      name: "Halving Serpent", title: "Half Gone, Half Going", motion: "coil", throws: "stones",
      says: ["Cut me in half and I'm half assss long. How often can you do that?", "Hsss! Rounded the wrong way.", "Only one sssscale... left..."],
      ask: "Which stairway comes next?",
      curse: swap("while (left > 1)", "while (left > 0)", "while left > 1:", "while left > 0:", "The serpent makes you go one step too far."),
      dare: { ask: "Build at least three stairways that need nine halvings each.", done: (a, _, _s, r) => a.length >= 3 && r === 9 * a.length && a.every((v) => v >= 512), answer: [[512, 700, 1000]], why: "Everything from 512 to 1,023 takes nine. Twice as many steps add only one halving: O(log n)." },
    },
  }),
  lab("cellar-space", {
    fields: [numbers("Cellar", { max: 12, sorted: true })],
    tries: [[[2, 2, 4, 7, 7, 7, 9]], [[1, 3, 3, 3, 8, 8]]],
    plan: ["Remember nothing yet", "Look at the next list", "It differs from the last one: count it, and remember it instead", "It's a copy of the last one: throw it out", "Return the count. Two variables were enough"],
    run(f, a) {
      let last: number | null = null, kinds = 0; const kept: number[] = [], out: number[] = [];
      const board = (m: object = {}) => [row("Cellar", a, { good: kept, off: out, ...m }), bag("Extra memory", [`last: ${last ?? "none"}`, `kinds: ${kinds}`])];
      f.at(0, "The cellar is sorted, so copies stand side by side.", board(), { kinds });
      a.forEach((v, i) => {
        f.at(1, `Number ${v}. The last one was ${last ?? "none"}.`, board({ now: [i] }), { kinds });
        if (v !== last) { last = v; kinds++; kept.push(i); f.at(2, `${v} is new. That makes ${kinds}.`, board(), { kinds }); }
        else { out.push(i); f.at(3, `Another ${v}. Out with it.`, board(), { kinds }); }
      });
      f.at(4, `${kinds} ${kinds === 1 ? "list stays" : "lists stay"}, and ${out.length} ${out.length === 1 ? "copy is" : "copies are"} gone.`, board(), { kinds });
      return kinds;
    },
    tell: (r, a) => `${r} different ${r === 1 ? "list" : "lists"} among ${a.length}, with only two variables of extra memory.`,
    hunts: [hunt("Tap the first copy that can go.", "0:1", "The second 2. Its twin stands right before it."), hunt("Tap the last list that is new.", "0:6", "9 appears only once."), hunt("You remember only the last number. Tap the list where that changes from 4 to 7.", "0:3", "From here on, 4 will never come again, so you may forget it.")],
    edges: ["Everything is a copy of the first.", "Nothing is a copy.", "An empty cellar: 0."],
    slips: ["Using this on an unsorted cellar. Copies may stand far apart.", "Building a set although the order already does the work. That costs O(n) memory."],
    gaps: [
      gap("if («list !== last»)", "if «number != last»:", "When is a list new?", "It differs from the one right before it."),
      gap("last = «list»;", "last = «number»", "What do you need to remember for the next step?", "Only the newest number. That keeps the memory at O(1)."),
      gap("kinds = «0»;", "last, kinds = None, «0»", "How many have you found before you start?", "Counters begin at 0."),
    ],
    guard: {
      name: "Copy Hoarder", title: "Keeper of Copies of Copies", motion: "lurk", throws: "ink",
      says: ["Don't throw that out! It's only the ninth copy. I may need it.", "Ha! That wasn't a copy.", "So much space... it's cold down here now..."],
      ask: "Which list is looked at next?",
      curse: swap("last = list;", "last = last ?? list;", "last = number", "last = number if last is None else last", "The hoarder remembers the first list for ever."),
      dare: { ask: "Fill the cellar with at least eight lists of which only two stay.", done: (a, _, _s, r) => a.length >= 8 && r === 2, answer: [[1, 1, 1, 1, 6, 6, 6, 6]], why: "However many copies there are, two variables do it: O(1) space. For unsorted data you must choose: a set costs memory, sorting costs time." },
    },
  }),
];
