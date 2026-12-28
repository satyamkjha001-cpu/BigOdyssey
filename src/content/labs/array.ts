// The labs of Array Kingdom.
import { bag, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

export const ARRAY_LABS: Lab[] = [
  lab("lost-treasure", {
    fields: [numbers("Stones"), number("Number to find", 0, 99)],
    tries: [[[14, 8, 31, 5, 22, 27, 9, 18], 27], [[6, 40, 3, 17, 25, 11], 25], [[6, 2, 9], 5]],
    plan: ["Start at index 0", "Read the number at this index", "If it is the one you want, return the index", "Otherwise move to the next index", "After the last one, return -1"],
    run(f, a, t) {
      f.at(0, `Look for ${t}. The walk begins at index 0.`, [row("Stones", a)], { i: 0 });
      for (let i = 0; i < a.length; i++) {
        const off = span(0, i);
        f.at(1, `Index ${i} holds ${a[i]}.`, [row("Stones", a, { now: [i], off, tags: { [i]: "i" } })], { i, value: a[i] });
        if (a[i] === t) { f.at(2, `${a[i]} is the number. Return ${i}.`, [row("Stones", a, { good: [i], off })], { i, value: a[i] }); return i; }
        f.at(3, `${a[i]} isn't ${t}, so move on.`, [row("Stones", a, { off: span(0, i + 1) })], { i, value: a[i] });
      }
      f.at(4, `Every stone was read. ${t} isn't here.`, [row("Stones", a, { off: span(0, a.length) })], { i: a.length });
      return -1;
    },
    tell: (r, a, t) => (r < 0 ? `${t} isn't in the row, so the answer is -1.` : `${t} is at index ${r}. That took ${r + 1} of ${a.length} reads.`),
    hunts: [hunt("Tap the stone at index 0.", "0:0", "Counting starts at zero, so the first stone has index 0."), hunt("Tap the stone at index 3.", "0:3", "Index 3 is the fourth stone, because the first one is 0."), hunt("Tap the last stone.", "0:7", "Eight stones, but the last index is 7: always one less than the length.")],
    edges: ["The number isn't there at all: return -1 after the loop.", "It is at index 0, or at the very last index.", "It appears twice: the first one ends the walk."],
    slips: ["Writing <= length and reading one place past the end.", "Returning -1 inside the loop, after only one look."],
    gaps: [],
    guard: {
      name: "Pebble Golem", title: "Guard of the Stone Field", motion: "stomp", throws: "stones",
      says: ["You found the first one. Now find the last!", "Too hasty! One stone at a time.", "Crumbled... by a loop."],
      ask: "Which stone does the walk read next?",
      dare: { ask: "Hide the number so well that the walk has to read at least six stones, and still finds it.", done: (a, t, _, r) => r >= 5, answer: [[1, 2, 3, 4, 5, 6], 6], why: "Reading one by one is slowest when the number stands at the far end. That is why its worst case is O(n)." },
    },
  }),
  lab("tallest-tower", {
    fields: [numbers("Towers")],
    tries: [[[12, 19, 7, 25, 16, 31, 22, 28]], [[14, 9, 21, 18, 30, 26]]],
    plan: ["Take the first tower as the best", "Read the next tower", "If it is taller, it becomes the best", "If not, keep the best you have", "After the last tower, return the best"],
    run(f, a) {
      let best = 0;
      f.at(0, `${a[0]} is the best so far. It's the only one you know.`, [row("Towers", a, { hold: [0], tags: { 0: "best" } })], { best: a[0] });
      for (let i = 1; i < a.length; i++) {
        f.at(1, `Tower ${i} is ${a[i]} high. The best is ${a[best]}.`, [row("Towers", a, { now: [i], hold: [best], tags: { [best]: "best" } })], { i, best: a[best] });
        if (a[i] > a[best]) { best = i; f.at(2, `${a[i]} is taller. It is the new best.`, [row("Towers", a, { hold: [best], tags: { [best]: "best" } })], { i, best: a[best] }); }
        else f.at(3, `${a[i]} isn't taller than ${a[best]}. Nothing changes.`, [row("Towers", a, { hold: [best], tags: { [best]: "best" } })], { i, best: a[best] });
      }
      f.at(4, `All towers are read. The best is ${a[best]}.`, [row("Towers", a, { good: [best] })], { best: a[best] });
      return a[best];
    },
    tell: (r, a) => `The tallest tower is ${r}. Finding it took ${a.length - 1} ${a.length === 2 ? "comparison" : "comparisons"}.`,
    hunts: [hunt("Tap the first tower. The search begins with it.", "0:0", "You need something to compare with, and it's the only one you know."), hunt("Tap the first tower that is taller than all before it, after 12.", "0:1", "19 beats 12, so the best changes there."), hunt("Tap the tallest tower of all.", "0:5", "31. Your eyes jumped to it. A program has to read every tower to be sure.")],
    edges: ["Only one tower: it is the answer, and the loop never runs.", "All towers equally tall.", "The tallest is the last one, so you may not stop early."],
    slips: ["Starting best at 0. With negative numbers, 0 would win without being in the list.", "Stopping at the first tower that is lower than the best."],
    gaps: [],
    guard: {
      name: "Tower Golem", title: "Counter of Champions", motion: "sway", throws: "stones",
      says: ["Anyone can find one champion. Count them all!", "You looked at the wrong tower!", "Toppled. You keep the best and forget the rest."],
      ask: "Which tower is read next?",
      dare: { ask: "Build a row of at least five towers in which the best changes at every single tower.", done: (a, _, shots) => a.length >= 5 && shots.filter((s) => s.line === 2).length === a.length - 1, answer: [[1, 2, 3, 4, 5]], why: "In a rising row every tower is a new best. The work is still one pass: O(n), whatever the order." },
    },
  }),
  lab("mirror-lake", {
    fields: [numbers("Depths", { sorted: true }), number("Tank number", 0, 200)],
    tries: [[[2, 5, 9, 14, 20, 27], 23], [[3, 4, 8, 11, 15, 21, 26], 23], [[1, 4, 9], 6]],
    plan: ["Put left on the first spot and right on the last", "Add the two depths", "If the sum is right, the pair is found", "If it is too small, move left up", "If it is too big, move right down", "If the fingers meet, there is no pair"],
    run(f, a, t) {
      let l = 0, r = a.length - 1;
      const board = (now: number[], good: number[] = []) => [row("Depths", a, { now, good, off: [...span(0, l), ...span(r + 1, a.length)], tags: l === r ? { [l]: "both" } : { [l]: "left", [r]: "right" } })];
      f.at(0, `The sum has to be ${t}. One finger goes on each end.`, board([]), { left: l, right: r });
      while (l < r) {
        const sum = a[l] + a[r], v = { left: l, right: r, sum };
        f.at(1, `${a[l]} + ${a[r]} = ${sum}.`, board([l, r]), v);
        if (sum === t) { f.at(2, `That is exactly ${t}.`, board([], [l, r]), v); return 1; }
        if (sum < t) { l++; f.at(3, `${sum} is too small. Left moves to a bigger number.`, board([]), { left: l, right: r }); }
        else { r--; f.at(4, `${sum} is too big. Right moves to a smaller number.`, board([]), { left: l, right: r }); }
      }
      f.at(5, "The fingers have met. No two spots add up to it.", board([]), { left: l, right: r });
      return 0;
    },
    tell: (r, _, t) => (r ? `Yes, two spots add up to ${t}. The answer is 1.` : `No two spots add up to ${t}. The answer is 0.`),
    hunts: [hunt("Tap the shallowest spot.", "0:0", "The row is sorted, so the smallest number is at the left end."), hunt("Tap the spot that makes the biggest sum with any other.", "0:5", "The largest number is at the right end. Moving away from it always makes the sum smaller."), hunt("Which spot makes 23 together with 9? Tap it.", "0:3", "9 + 14 = 23. You'll soon find such pairs without trying them all.")],
    edges: ["One spot, or none: there is no pair.", "The same depth twice, such as 5 and 5 for 10: they are two spots, so they count.", "Half the target stands there only once: it can't be used twice."],
    slips: ["Using it on a row that isn't sorted.", "Looping while left <= right, which pairs a spot with itself."],
    gaps: [
      gap("right = «depths.length - 1»", "left, right = 0, «len(depths) - 1»", "The last index is one less than the number of spots.", "Right starts on the last spot, whose index is the length minus one."),
      gap("while («left < right»)", "while «left < right»:", "Go on as long as there are still two different spots.", "When both stand on the same spot, no pair is left."),
      gap("if («sum < target») left++;", "if «total < target»:", "When does the sum have to grow?", "Moving left up makes the sum bigger, so that is right when it is too small."),
    ],
    guard: {
      name: "Twin-Tailed Eel", title: "Warden of the Air Lines", motion: "sway", throws: "waves",
      says: ["Two divers, one breath. Pick the wrong depth and I bite.", "Wrong finger! Feel the current.", "Both my tails... tied together."],
      ask: "Which spot does a finger land on next?",
      curse: swap("left++;\n    else right--;", "right--;\n    else left++;", "left += 1\n        else:\n            right -= 1", "right -= 1\n        else:\n            left += 1", "The eel has swapped two moves. Think about which way each finger should go."),
      dare: { ask: "Build a lake of at least six spots with a pair that is found at the very last moment, when only two spots are left.", done: (a, _, shots, r) => a.length >= 6 && r === 1 && shots.filter((s) => s.line === 1).length === a.length - 1, answer: [[1, 2, 3, 10, 11, 12], 5], why: "Even in the worst case the fingers make n - 1 stops. Every stop rules out one spot, so it stays O(n)." },
    },
  }),
  lab("moving-window", {
    fields: [numbers("Carts", { min: 2 }), number("Carts you can guard", 1, 12)],
    tries: [[[4, 2, 7, 6, 1, 8], 3], [[5, 1, 3, 9, 2, 6, 4], 3]],
    rule: (a, k) => (k > a.length ? `You can't guard ${k} carts when there are only ${a.length}.` : null),
    plan: ["Add up the first group", "That is the best so far", "Slide on: add the cart that enters, take away the one that leaves", "Keep the bigger total", "Return the best"],
    run(f, a, k) {
      let sum = 0;
      for (let i = 0; i < k; i++) { sum += a[i]; f.at(0, `Add cart ${i}: the total is ${sum}.`, [row("Carts", a, { now: [i], hold: span(0, i) })], { total: sum }); }
      let best = sum;
      f.at(1, `The first group holds ${sum}.`, [row("Carts", a, { hold: span(0, k) })], { total: sum, best });
      for (let i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        f.at(2, `Add ${a[i]}, take away ${a[i - k]}. The total is ${sum}.`, [row("Carts", a, { now: [i], hold: span(i - k + 1, i), off: [i - k], tags: { [i]: "in", [i - k]: "out" } })], { total: sum, best });
        best = Math.max(best, sum);
        f.at(3, `The best total so far is ${best}.`, [row("Carts", a, { hold: span(i - k + 1, i + 1) })], { total: sum, best });
      }
      f.at(4, `Every group was seen. The richest holds ${best}.`, [row("Carts", a)], { best });
      return best;
    },
    tell: (r, _, k) => `The richest ${k === 1 ? "cart holds" : `${k} neighbouring carts hold`} ${r} gold bars.`,
    hunts: [hunt("You guard the first three carts. Tap the one that leaves when you slide on by one.", "0:0", "The group slides right, so the cart on its left end drops out."), hunt("And which cart enters?", "0:3", "Index 3: one place after the old group."), hunt("Tap a cart that belongs to the richest group of three.", ["0:1", "0:2", "0:3"], "2 + 7 + 6 = 15. The group begins at index 1.")],
    edges: ["The group is as long as the whole row: there is only one group.", "A group of one: the answer is the largest cart.", "Equal totals: any of them will do, since only the total is asked."],
    slips: ["Adding up the whole group again at each stop, which costs O(n × k).", "Taking away the wrong cart. The one that leaves is exactly one group length behind."],
    gaps: [
      gap("best = «total»;", "best = «total»\n    for i", "After the first group, which total is the best you know?", "One group has been counted, so its total is the best so far."),
      gap("carts[i] - «carts[i - target]»", "carts[i] - «carts[i - target]»", "Which cart is one whole group length behind i?", "The group has target carts, so the one that leaves is at i - target."),
      gap("best = «Math.max(best, total)»;", "best = «max(best, total)»", "Keep whichever of the two is bigger.", "Only the best total matters, and it can never shrink."),
    ],
    guard: {
      name: "Dust Bandit", title: "Raider of the Richest Stretch", motion: "lurk", throws: "stones",
      says: ["I always strike the richest carts. Do you know which ones they are?", "Ha! You guarded thin air.", "How did you slide past me so fast?"],
      ask: "Which cart is added next?",
      curse: swap("carts[i - target]", "carts[i - target + 1]", "carts[i - target]", "carts[i - target + 1]", "The bandit throws the wrong cart off the group. Count how far behind it should be."),
      dare: { ask: "Build a row of at least five carts, guarding at least two, where the richest group is the very last one and nothing before it comes close: every slide must raise the total.", done: (a, k, shots) => { const t = shots.filter((s) => s.line === 2).map((s) => Number(s.vars.total)), first = Number(shots.find((s) => s.line === 1)!.vars.total); return a.length >= 5 && k >= 2 && t.length > 1 && t.every((x, i) => x > (i ? t[i - 1] : first)); }, answer: [[1, 2, 3, 4, 5], 2], why: "If each cart that enters is heavier than the one that leaves, the total keeps rising. You compared two carts, not two groups." },
    },
  }),
  lab("toll-road", {
    fields: [numbers("Tolls", { low: -20, high: 50, max: 10 }), number("Wanted sum", -50, 200)],
    tries: [[[3, 1, 4, 2, 5], 7], [[2, 3, -1, 4, 1, 5], 5]],
    plan: ["Write down total 0, seen once", "Add the next toll to the running total", "Look up: how often was total minus wanted seen?", "Write down the new total", "Return how many stretches were found"],
    run(f, a, t) {
      const seen = new Map([[0, 1]]); let total = 0, count = 0;
      const notes = (mark?: number) => bag("Totals seen", [...seen].map(([k, v]) => (v > 1 ? `${k} (${v}×)` : `${k}`)), mark === undefined ? {} : { good: [[...seen.keys()].indexOf(mark)] });
      f.at(0, "Before the first gate, the total is 0. Write that down.", [row("Tolls", a), notes()], { total, count });
      a.forEach((v, i) => {
        total += v;
        f.at(1, `Gate ${i} costs ${v}. The running total is ${total}.`, [row("Tolls", a, { now: [i], off: span(0, i) }), notes()], { total, count });
        const need = total - t, hits = seen.get(need) ?? 0;
        count += hits;
        f.at(2, hits ? `${total} - ${t} = ${need} was seen ${hits === 1 ? "once" : `${hits} times`}, so ${hits === 1 ? "a stretch ends" : `${hits} stretches end`} here.` : `${total} - ${t} = ${need} was never seen. No stretch ends here.`, [row("Tolls", a, { hold: [i], off: span(0, i) }), notes(hits ? need : undefined)], { total, need, count });
        seen.set(total, (seen.get(total) ?? 0) + 1);
        f.at(3, `Write down ${total}.`, [row("Tolls", a, { off: span(0, i + 1) }), notes()], { total, count });
      });
      f.at(4, `${count} ${count === 1 ? "stretch adds" : "stretches add"} up to ${t}.`, [row("Tolls", a), notes()], { count });
      return count;
    },
    tell: (r, _, t) => `${r} ${r === 1 ? "stretch" : "stretches"} of neighbouring gates ${r === 1 ? "adds" : "add"} up to ${t}.`,
    hunts: [hunt("From the start, after which gate have you paid 8 in total? Tap it.", "0:2", "3 + 1 + 4 = 8. Such sums from the start are called prefix sums."), hunt("Two gates in a row add up to 7. Tap the second one.", "0:4", "2 + 5 = 7. As totals from the start: 15 - 8 = 7."), hunt("Three gates in a row also add up to 7. Tap the last of them.", "0:3", "1 + 4 + 2 = 7. As totals: 10 - 3 = 7. A stretch is the difference between two totals.")],
    edges: ["A stretch that starts at the first gate: that is why total 0 is written down first.", "Negative tolls and zeros: the same total can come back.", "A wanted sum of 0."],
    slips: ["Writing the new total down before looking up. With a wanted sum of 0, it would then find itself.", "Using a sliding window, which fails as soon as tolls can be negative."],
    gaps: [
      gap("new Map([[«0», 1]])", "seen = {«0»: 1}", "What have you paid before the first gate?", "Without it, stretches that begin at the first gate are missed."),
      gap("seen.get(«total - target»)", "seen.get(«total - target», 0)", "Which earlier total leaves exactly the wanted sum?", "The stretch is the difference: total minus the earlier total has to be target."),
      gap("count += «seen.get(total - target) ?? 0»;", "count += «seen.get(total - target, 0)»", "Look up how often that earlier total came by. Never seen means 0.", "Each time that total was seen, one more stretch ends here."),
    ],
    guard: {
      name: "Tollmaster Grub", title: "He Who Counts Twice", motion: "bounce", throws: "gears",
      says: ["Every gate pays me. Add from the start again. And again. And again!", "Miscounted! Pay up.", "You wrote it all down... my whole trade is ruined."],
      ask: "Which gate is paid next?",
      curse: swap("total - target", "target - total", "total - target", "target - total", "Grub has turned a subtraction around. Which total came earlier, and which is now?"),
      dare: { ask: "Build a road of at least three gates where every single gate ends at least one stretch with the wanted sum.", done: (a, _, shots) => { const c = shots.filter((s) => s.line === 2).map((s) => Number(s.vars.count)); return a.length >= 3 && c.every((x, i) => x > (i ? c[i - 1] : 0)); }, answer: [[0, 0, 0], 0], why: "With zeros, or the same toll each time, every total has a partner. The map finds them all in one pass, where testing all stretches takes O(n²)." },
    },
  }),
];
