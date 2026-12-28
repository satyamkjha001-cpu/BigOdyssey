// The labs of the Greedy Kingdom.
import { bag, grid, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, groups, hunt, lab, number, numbers, span, swap } from "./make";

export const GREEDY_LABS: Lab[] = [
  lab("fewest-coins", {
    fields: [numbers("Coins", { max: 6, low: 1, high: 1000, sorted: true, unique: true, help: "Rising, beginning with 1. Each has to fit evenly into the next, such as 1, 5, 10, 50." }), number("Amount", 0, 9999)],
    tries: [[[1, 5, 10, 50], 66], [[1, 2, 4, 8, 16], 27], [[1, 10, 100], 340], [[1, 3, 6], 10]],
    rule: (a) => (a[0] !== 1 ? "The smallest coin has to be 1, or some amounts can't be paid." : a.some((v, i) => i > 0 && v % a[i - 1]) ? "Each coin has to fit evenly into the next. Otherwise, taking the biggest coin first can go wrong." : null),
    plan: ["Begin with the biggest coin", "How often does it fit into what is left?", "Pay with those coins, and go on with the rest", "The amount is paid: return how many coins it took"],
    run(f, a, t) {
      let left = t, count = 0; const used = a.map(() => 0);
      const board = (m: object = {}) => [row("Coins", a, m), row("Used", used)];
      f.at(0, `Pay ${t}. The biggest coin is ${a.at(-1)}.`, board({ hold: [a.length - 1] }), { left, count });
      for (let i = a.length - 1; i >= 0; i--) {
        const n = Math.floor(left / a[i]);
        f.at(1, `${a[i]} fits ${n} ${n === 1 ? "time" : "times"} into ${left}.`, board({ now: [i], off: span(i + 1, a.length) }), { left, count });
        used[i] = n; count += n; left %= a[i];
        f.at(2, n ? `Pay ${n} × ${a[i]}. ${left} is left.` : "Not used. Go on to a smaller coin.", board({ off: span(i, a.length) }), { left, count });
      }
      f.at(3, `Paid with ${count} ${count === 1 ? "coin" : "coins"}.`, board(), { left, count });
      return count;
    },
    tell: (r, _, t) => `${t} can be paid with ${r} ${r === 1 ? "coin" : "coins"}, and not with fewer.`,
    hunts: [hunt("You have to pay 66. Tap the coin you take first.", "0:3", "50: the biggest that fits. 16 is left."), hunt("Tap the coin you take next.", "0:2", "10. Now 6 is left: a 5 and a 1."), hunt("Tap the coin without which some amounts could never be paid.", "0:0", "The 1 fills every gap.")],
    edges: ["An amount of 0 needs no coin.", "Only the coin 1.", "An amount that is exactly one coin."],
    slips: ["Using this for any coins. With 1, 3, 4 and an amount of 6, it takes 4, 1, 1, though 3, 3 is better.", "Beginning with the smallest coin."],
    gaps: [
      gap("let i = «coins.length - 1»;", "range(«len(coins) - 1», -1, -1)", "Where is the biggest coin?", "The coins rise, so the biggest is at the end."),
      gap("left «%=» coin;", "left «%=» coin", "What is left after paying as many as fit?", "The remainder of the division."),
      gap("count += «Math.floor(left / coin)»;", "count += «left // coin»", "How often does the coin fit?", "Dividing and rounding down pays with all of them at once."),
    ],
    guard: {
      name: "Torn-Purse Magpie", title: "Thief of Small Change", motion: "flap", throws: "gears",
      says: ["Shiny! Give me all the little ones. Hundreds of them!", "Too many coins! They fall right into my nest.", "Only four coins? There's nothing left to steal!"],
      ask: "Which coin is tried next?",
      curse: swap("left %= coin;", "left -= coin;", "left %= coin", "left -= coin", "The magpie pays with only one coin, but counts them all."),
      dare: { ask: "Choose at least three coins and an amount above 20 that needs at least ten coins.", done: (a, t, _, r) => a.length >= 3 && t > 20 && r >= 10, answer: [[1, 10, 100], 199], why: "Nines are the worst: 1 + 9 + 9 = 19 coins. Still it takes only one division per kind of coin, whatever the amount." },
    },
  }),
  lab("leaping-stones", {
    fields: [numbers("Leaps", { max: 12, high: 12 })],
    tries: [[[2, 1, 3, 0, 1]], [[3, 2, 1, 0, 4]], [[1, 0, 2]]],
    plan: ["You stand on stone 0, and can reach only that", "Go to the next stone you can reach", "Its leap reaches further: move the border", "It doesn't reach further", "The next stone lies beyond the border, or there is none left"],
    run(f, a) {
      let far = 0, i = 0;
      const board = (m: object = {}) => [row("Stones", a, { good: span(0, Math.min(far, a.length - 1) + 1), tags: { [Math.min(far, a.length - 1)]: "far" }, ...m })];
      f.at(0, "The number on a stone is the longest leap from it.", board(), { far });
      for (; i < a.length && i <= far; i++) {
        f.at(1, `Stone ${i} allows a leap of ${a[i]}, up to ${i + a[i]}.`, board({ now: [i] }), { i, far });
        if (i + a[i] > far) { far = i + a[i]; f.at(2, `Now you can get as far as ${far}${far >= a.length ? ", past the last stone" : ""}.`, board({ hold: [i] }), { i, far }); }
        else f.at(3, `The border stays at ${far}.`, board({ hold: [i] }), { i, far });
      }
      const end = Math.min(far, a.length - 1);
      f.at(4, i < a.length ? `Stone ${i} can't be reached. ${end} is as far as it goes.` : "Every stone can be reached.", board(i < a.length ? { off: span(i, a.length) } : {}), { far });
      return end;
    },
    tell: (r, a) => (r === a.length - 1 ? `You can reach the last stone, ${r}.` : `You get no further than stone ${r}.`),
    hunts: [hunt("From stone 0 you can leap 2. Tap the furthest stone you reach with one leap.", "0:2", "Stone 2. Stone 1 is possible as well."), hunt("Tap the stone from which no leap is possible.", "0:3", "0: a dead end. But you can leap over it."), hunt("Tap the stone that gets you over the dead end.", "0:2", "From 2 you can leap 3, all the way to the last stone.")],
    edges: ["One stone: you're already there.", "Stone 0 has a 0: you can't leave.", "A leap past the last stone."],
    slips: ["Always leaping as far as possible, and landing on a 0.", "Reading stones beyond the border."],
    gaps: [
      gap("&& «i <= far»;", "if «i > far»:\n            break", "JavaScript: when may you go on? Python: when must you stop?", "A stone beyond the border can't be reached, so its leap doesn't count."),
      gap("far = Math.max(far, «i + stones[i]»);", "far = max(far, «i + leap»)", "How far do you get from stone i?", "Your place plus the longest leap."),
      gap("Math.min(far, «stones.length - 1»)", "min(far, «len(stones) - 1»)", "The border may lie past the lake. What is the last stone?", "You can't get further than the last index."),
    ],
    guard: {
      name: "Lake Leviathan", title: "Mouth Between Stones", motion: "coil", throws: "waves",
      says: ["Leap, little frog. I wait where the zeros are.", "Splash! Nothing there to land on.", "You never even got wet..."],
      ask: "Which stone do you look at next?",
      curse: swap("far = Math.max(far, i + stones[i]);", "far = i + stones[i];", "far = max(far, i + leap)", "far = i + leap", "The leviathan moves the border back. When does that happen?"),
      dare: { ask: "Lay at least seven stones where you can't get past the first three.", done: (a, _, _s, r) => a.length >= 7 && r === 2, answer: [[2, 1, 0, 5, 5, 5, 5]], why: "Big leaps behind the gap don't help. One border and one pass: O(n), without trying any route." },
    },
  }),
  lab("festival-day", {
    fields: [numbers("Shows", { min: 2, max: 14, high: 24, help: "Start, end, start, end and so on, from 0 to 24." })],
    tries: [[[1, 3, 2, 4, 4, 6, 7, 9]], [[1, 10, 2, 3, 4, 5, 3, 7]]],
    rule: (a) => (a.length % 2 ? "Every show needs a start and an end, so give an even count of numbers." : groups(a, 2).some(([s, e]) => e <= s) ? "Every show has to end after it starts." : null),
    plan: ["Sort the shows by when they end", "Look at the show that ends next", "The stage is free: take this show", "It starts too early: leave it out", "Return how many shows take place"],
    run(f, a) {
      const s = groups(a, 2).sort((x, y) => x[1] - y[1]); let count = 0, last = -1; const taken: number[] = [], out: number[] = [];
      const board = (m: object = {}) => [bag("Shows, earliest end first", s.map(([x, y]) => `${x}-${y}`), { good: taken, off: out, ...m }), grid("Stage", [span(0, 25).map((h) => (taken.some((k) => s[k][0] <= h && h < s[k][1]) ? "■" : ""))], {}, span(0, 25).map(String))];
      f.at(0, "The earlier a show ends, the more time is left for others.", board(), { count });
      s.forEach(([x, y], i) => {
        f.at(1, `The show from ${x} to ${y}. ${last < 0 ? "The stage is empty." : `The stage is free from ${last}.`}`, board({ now: [i] }), { count, free: Math.max(0, last) });
        if (x < last) { out.push(i); f.at(3, `It would start at ${x}, before ${last}.`, board(), { count, free: last }); return; }
        count++; last = y; taken.push(i);
        f.at(2, `It takes place. The stage is free again at ${y}.`, board(), { count, free: last });
      });
      f.at(4, `${count} ${count === 1 ? "show takes" : "shows take"} place.`, board(), { count });
      return count;
    },
    tell: (r, a) => `${r} of ${a.length / 2} ${a.length === 2 ? "show" : "shows"} can take place.`,
    hunts: [hunt("Tap the show that ends first.", "0:0", "It ends at 3 and is always a safe choice: no other leaves more time."), hunt("Tap a show that overlaps with it.", "0:1", "From 2 to 4. It begins before the first has ended."), hunt("Tap the next show that fits after 3.", "0:2", "From 4 to 6. Then 7 to 9 fits, too: three shows.")],
    edges: ["A show begins exactly when another ends.", "One long show covers all others.", "All shows at the same time: 1."],
    slips: ["Sorting by the start. A show that starts first may last all day.", "Taking the shortest shows first. One in the middle can block two others."],
    gaps: [
      gap("shows.sort((a, b) => «a[1] - b[1]»);", "key=lambda show: «show[1]»)", "By what do you sort?", "By the end, so that as much time as possible is left."),
      gap("[start, end] of shows) {\n    if («start < last») continue;", "if «start >= last»:", "JavaScript: when is a show left out? Python: when is it taken?", "It must not begin before the last one has ended."),
      gap("count++;\n    last = «end»;", "last = «end»", "When is the stage free again?", "When the show you just took ends."),
    ],
    guard: {
      name: "Stage-Hog Peacock", title: "The All-Day Show", motion: "sway", throws: "leaves",
      says: ["The stage is MINE from dawn to dusk! Forty shows? One show. Me!", "You're interrupting my solo!", "Sent off... at the earliest end..."],
      ask: "Which show is looked at next?",
      curse: swap("a[1] - b[1]", "a[0] - b[0]", "show[1]", "show[0]", "The peacock wants to be sorted by who starts first."),
      dare: { ask: "Plan at least four shows where the one that starts first is left out, but at least three take place.", done: (a, _, _s, r) => { const g = groups(a, 2), first = Math.min(...g.map((x) => x[0])), x = g.find((y) => y[0] === first)!, rest = g.filter((y) => y !== x).sort((p, q) => p[1] - q[1]); let n = 0, l = -1; for (const [s, e] of rest) if (s >= l) { n++; l = e; } return g.length >= 4 && r >= 3 && n === r && g.filter((y) => y !== x && y[0] < x[1]).length >= 2; }, answer: [[0, 20, 1, 3, 4, 6, 7, 9]], why: "The early bird would have blocked the stage. Sorting costs O(n log n), then a single pass picks the most shows possible." },
    },
  }),
  lab("river-boats", {
    fields: [numbers("Weights", { max: 10, low: 1, high: 200 }), number("Limit of a boat", 1, 400)],
    tries: [[[80, 30, 60, 40], 100], [[50, 90, 20, 70, 45], 110]],
    rule: (a, t) => (Math.max(...a) > t ? `Somebody weighs ${Math.max(...a)}, and would be too heavy for any boat.` : null),
    plan: ["Sort everybody by weight", "Put the heaviest together with the lightest", "They fit: both get into the boat", "Too heavy: the heaviest goes alone", "Everybody is across: return the number of boats"],
    run(f, src, t) {
      const w = [...src].sort((x, y) => x - y), boats: string[] = []; let l = 0, r = w.length - 1;
      const board = (m: object = {}) => [row("People, lightest first", w, { off: [...span(0, l), ...span(r + 1, w.length)], ...m }), bag("Boats", boats)];
      f.at(0, `Each boat carries two people and at most ${t}.`, board(), { boats: 0 });
      while (l <= r) {
        const two = l < r;
        f.at(1, two ? `${w[l]} + ${w[r]} = ${w[l] + w[r]}.` : `Only ${w[l]} is left.`, board({ now: two ? [l, r] : [l] }), { boats: boats.length });
        if (two && w[l] + w[r] <= t) { boats.push(`${w[l]}+${w[r]}`); l++; r--; f.at(2, `That's fine. Boat ${boats.length} sets off with two.`, board(), { boats: boats.length }); }
        else { boats.push(String(w[r])); r--; f.at(3, two ? `Too heavy. If the lightest doesn't fit, nobody does. ${w[r + 1]} goes alone in boat ${boats.length}.` : `Boat ${boats.length} takes the last one.`, board(), { boats: boats.length }); }
      }
      f.at(4, `Everybody is across with ${boats.length} ${boats.length === 1 ? "boat" : "boats"}.`, board({ off: [], good: span(0, w.length) }), { boats: boats.length });
      return boats.length;
    },
    tell: (r) => `${r} ${r === 1 ? "boat carries" : "boats carry"} everybody across.`,
    hunts: [hunt("The people are sorted now. Tap the heaviest.", "0:3", "80 is the hardest to place, so that's decided first."), hunt("A boat carries 100. Tap the best partner to try with 80.", "0:0", "30, the lightest. But 110 is too much, so 80 goes alone."), hunt("Next comes 60. Tap its partner.", "0:0", "30 + 60 = 90 fits. Then 40 is left, and takes the third boat.")],
    edges: ["One person: one boat.", "Nobody fits with anybody: a boat for each.", "Everybody fits in pairs."],
    slips: ["Pairing the two heaviest, or the two lightest.", "Counting a boat only when two people are in it."],
    gaps: [
      gap("if («w[left] + w[right]» <= target)", "if «w[left] + w[right]» <= target:", "Which two are tried together?", "The heaviest with the lightest: if even they don't fit, the heaviest goes alone."),
      gap("left++;\n    «right--»;", "«right -= 1»", "Who gets into the boat in any case?", "The heaviest always leaves, with a partner or without."),
      gap("while («left <= right»)", "while «left <= right»:", "How long are there people waiting?", "With left equal to right, one person is still there and needs a boat."),
    ],
    guard: {
      name: "Capsizing Hippo", title: "Sinker of Boats", motion: "bounce", throws: "waves",
      says: ["Room for one more? I only had a light lunch.", "Glug! That boat was too heavy.", "All across... and I'm still on the shore..."],
      ask: "Tap one of the people who are tried next.",
      curse: swap("while (left <= right)", "while (left < right)", "while left <= right:", "while left < right:", "The hippo leaves somebody behind on the shore. Who?"),
      dare: { ask: "Bring at least six people, of whom nobody can share a boat.", done: (a, _, _s, r) => a.length >= 6 && r === a.length, answer: [[60, 61, 62, 63, 64, 65], 100], why: "If the two lightest are too heavy together, everybody goes alone. Sorting takes O(n log n), the pairing one pass." },
    },
  }),
  lab("ring-of-wells", {
    fields: [numbers("Gain or loss at each well", { max: 10, low: -20, high: 20 })],
    tries: [[[-2, 3, -4, 5, -1]], [[1, -2, 4, -3, 2]], [[1, -3, 1]]],
    plan: ["Start at well 0 with no water", "Ride past the next well: add its gain or loss", "The water ran out: no start up to here works, so try the next well", "In total, more is lost than gained: no start works", "The last start you tried gets all the way round"],
    run(f, a) {
      let start = 0, water = 0, total = 0;
      const board = (m: object = {}) => [row("Wells", a, { off: span(0, start), tags: start < a.length ? { [start]: "start" } : {}, ...m })];
      f.at(0, "The numbers say what you gain at a well, minus what the road costs.", board(), { water, total });
      a.forEach((v, i) => {
        water += v; total += v;
        f.at(1, `Well ${i}: ${v >= 0 ? "+" : ""}${v}. You have ${water} now.`, board({ now: [i], hold: span(start, i) }), { water, total });
        if (water < 0) { start = i + 1; water = 0; f.at(2, `You're out of water. ${start < a.length ? `Try starting at well ${start}.` : "No well is left to start from."}`, board(), { water, total }); }
      });
      if (total < 0) { f.at(3, `All together: ${total}. The ring costs more than it gives.`, board({ off: span(0, a.length) }), { total }); return -1; }
      f.at(4, `All together: ${total}, so it can be done. Well ${start} works.`, board({ good: [start] }), { water, total });
      return start;
    },
    tell: (r) => (r < 0 ? "No well works as a start. The answer is -1." : `Start at well ${r}, and you get all the way round.`),
    hunts: [hunt("Tap a well where you certainly can't start.", ["0:0", "0:2", "0:4"], "A loss right at the start: the water would be gone at once."), hunt("You start at well 1. Tap the well where the water runs out.", "0:2", "3 - 4 = -1."), hunt("Tap the start that works.", "0:3", "5, 4, 2, 5, 1: never below 0.")],
    edges: ["More is lost than gained: -1.", "All wells give 0: start at 0.", "One well."],
    slips: ["Trying the whole ring from every well: O(n²).", "After running out, starting at the second well of the failed ride. All of them fail too, since you reached each one with water to spare."],
    gaps: [
      gap("if («water < 0») {", "if «water < 0»:", "When does a start fail?", "Exactly 0 is still enough."),
      gap("start = «i + 1»;", "start = «i + 1»", "None of the wells up to i works. Where do you try next?", "Right after the well where the water ran out."),
      gap("return «total < 0» ? -1 : start;", "return -1 if «total < 0» else start", "When is there no solution at all?", "If the whole ring costs more than it gives, no start can help."),
    ],
    guard: {
      name: "Mirage Camel", title: "Rider of Empty Wells", motion: "hover", throws: "waves",
      says: ["Water? Just over the next dune. Or the next. Or the next.", "Dry! That was only a mirage.", "You rode the whole ring... I only dreamt it..."],
      ask: "Which well do you ride past next?",
      curse: swap("start = i + 1;", "start = i;", "start = i + 1", "start = i", "The camel sends you to the very well that just failed."),
      dare: { ask: "Build a ring of at least five wells where only the last one works as a start.", done: (a, _, _s, r) => a.length >= 5 && r === a.length - 1, answer: [[-1, -1, -1, -1, 9]], why: "The first four all fail, and the last one saves the ring. Each failed start rules out all wells you passed, so one round is enough: O(n)." },
    },
  }),
];
