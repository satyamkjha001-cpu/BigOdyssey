// The labs of the Dynamic Programming Kingdom.
import { grid, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

const total = (a: number[]) => a.reduce((x, y) => x + y, 0);

export const DP_LABS: Lab[] = [
  lab("remembered-steps", {
    fields: [numbers("Jumps", { max: 3, low: 1, high: 10, unique: true }), number("Stairs", 0, 10)],
    tries: [[[1, 2], 4], [[1, 3], 5]],
    plan: ["Note: 0 stairs can be climbed in 1 way", "How many dances climb this many stairs?", "The note is there: read it", "The jump is too big: 0 ways", "Add up the answers for all jumps, and note the sum"],
    run(f, jumps, t) {
      const notes = new Map([[0, 1]]);
      const board = (m: object = {}, j?: number) => [row("Notes: ways for each number of stairs", span(0, t + 1).map((i) => notes.get(i) ?? ""), { good: [...notes.keys()], ...m }), row("Jumps", jumps, j === undefined ? {} : { hold: [j] })];
      f.at(0, "Standing still is the only way to climb nothing.", board(), {});
      const dances = (n: number): number => {
        if (notes.has(n)) { f.at(2, `${n} stairs: the note says ${notes.get(n)}.`, board({ now: [n] }), { stairs: n }); return notes.get(n)!; }
        f.at(1, `${n} stairs. No note yet, so work it out.`, board({ now: [n] }), { stairs: n });
        let sum = 0;
        jumps.forEach((j, k) => {
          if (j > n) f.at(3, `A jump of ${j} is too big for ${n} ${n === 1 ? "stair" : "stairs"}.`, board({ hold: [n] }, k), { stairs: n, sum });
          else sum += dances(n - j);
        });
        notes.set(n, sum);
        f.at(4, `${n} stairs can be climbed in ${sum} ${sum === 1 ? "way" : "ways"}. Write it down.`, board({ hold: [n] }), { stairs: n, sum });
        return sum;
      };
      return dances(t);
    },
    tell: (r, _, t) => `There are ${r} ${r === 1 ? "way" : "ways"} to climb ${t} ${t === 1 ? "stair" : "stairs"}.`,
    hunts: [hunt("Tap the note that is written before the first jump.", "0:0", "0 stairs: 1 way. All other answers grow out of it."), hunt("The jumps are 1 and 2, and you want 4 stairs. Tap a note you need for that.", ["0:3", "0:2"], "The last jump came from stair 3 or from stair 2. So the answer is their sum."), hunt("Without notes, one of these is worked out twice: for 4 and for 3. Tap it.", "0:2", "Both 4 and 3 ask about 2. With a note, the second time costs nothing.")],
    edges: ["0 stairs: 1 way.", "No combination of jumps fits: 0.", "One jump size: 1 way or none."],
    slips: ["Starting with 0 ways for 0 stairs. Then everything is 0.", "Looking for a note but forgetting to write it."],
    gaps: [
      gap("new Map([[0, «1»]])", "notes = {0: «1»}", "In how many ways can you climb nothing at all?", "Doing nothing is one way. All sums begin with it."),
      gap("sum + dances(«n - jump»)", "sum(dances(«n - jump») for", "How many stairs were climbed before this last jump?", "The last jump is taken away, and the rest is a smaller question."),
      gap("if (n < 0) return «0»;", "if n < 0:\n            return «0»", "The jump went below the ground. How many ways is that?", "Such a jump isn't possible."),
    ],
    guard: {
      name: "Marble Dancer", title: "She Who Forgets", motion: "spin", throws: "stones",
      says: ["Step, step, turn. What was the question again? Step, step...", "You asked me that before!", "You wrote it down? All of it? Curtain!"],
      ask: "Which stair is asked about next?",
      curse: swap("sum + dances(n - jump), 0)", "sum + dances(n - jump), 1)", "sum(dances(n - jump) for jump in sizes)", "1 + sum(dances(n - jump) for jump in sizes)", "The dancer adds a dance that nobody danced."),
      dare: { ask: "Find at least two jump sizes and at least seven stairs that can't be climbed at all.", done: (a, t, _, r) => a.length >= 2 && t >= 7 && r === 0, answer: [[2, 4], 7], why: "Even jumps never reach an odd stair. Each stair is worked out once, with one look per jump: O(stairs × jumps) instead of exponential time." },
    },
  }),
  lab("palace-tiles", {
    fields: [numbers("Gold", { max: 10 })],
    tries: [[[2, 7, 9, 3, 1]], [[4, 5, 4, 8, 2, 6]]],
    plan: ["Nothing collected yet", "Look at the next tile", "Taking it is better: its gold plus the best from two tiles back", "Leaving it is at least as good: keep the best so far", "The last entry of the table is the answer"],
    run(f, a) {
      const best: number[] = [];
      const board = (i: number, m: object = {}, t: object = {}) => [row("Gold", a, { off: span(0, i), ...m }), row("Best up to here", a.map((_, k) => best[k] ?? ""), t)];
      f.at(0, "Two neighbours may never both be taken.", board(0), { best: 0 });
      a.forEach((v, i) => {
        const skip = best[i - 1] ?? 0, take = v + (best[i - 2] ?? 0);
        f.at(1, `Tile ${i}: leave it for ${skip}, or take it for ${v} + ${best[i - 2] ?? 0} = ${take}?`, board(i, { now: [i] }, { hold: [i - 1, i - 2].filter((x) => x >= 0) }), { leave: skip, take });
        best.push(Math.max(skip, take));
        f.at(take > skip ? 2 : 3, take > skip ? `Take it. The best is ${take}.` : `Leave it. The best stays ${skip}.`, board(i + 1, {}, { good: [i] }), { best: best[i] });
      });
      f.at(4, `The most gold is ${best.at(-1)}.`, board(a.length, {}, { good: [a.length - 1] }), { best: best.at(-1)! });
      return best.at(-1)!;
    },
    tell: (r) => `At most ${r} gold can be taken without touching neighbours.`,
    hunts: [hunt("Tap the richest tile.", "0:2", "9. The best choice is 2 + 9 + 1 = 12, and it happens to use this one."), hunt("You take the 9. Tap a tile you now have to leave.", ["0:1", "0:3"], "Both neighbours, 7 and 3."), hunt("For tile 2 you add the best from two tiles back. Tap that tile.", "0:0", "Up to tile 0, the best was 2. So taking the 9 gives 11, and leaving it gives 7.")],
    edges: ["One tile: take it.", "Two tiles: the richer one.", "All tiles are empty."],
    slips: ["Always taking the richest tile first. For 4, 5, 4 that gives 5 instead of 8.", "Simply taking every second tile."],
    gaps: [
      gap("Math.max(best, «before + gold[i]»)", "max(best, «before + pile»)", "What do you get if you take this tile?", "Its gold, plus the best that doesn't touch the tile before it."),
      gap("[before, best] = [«best», Math.max", "before, best = «best», max", "One tile further on, which value is two tiles back?", "The best so far becomes the one before."),
      gap("return «best»;", "return «best»", "The last tile was decided. Where is the answer?", "best always covers all tiles seen so far."),
    ],
    guard: {
      name: "Gilded Sentry", title: "Alarm of the Corridor", motion: "stomp", throws: "gears",
      says: ["Touch two tiles side by side and I sound the alarm.", "CLANG! Those are neighbours!", "Not one alarm... and all the gold is gone..."],
      ask: "Which tile is decided next?",
      curse: swap("before + gold[i]", "best + gold[i]", "before + pile", "best + pile", "The sentry lets you step on two neighbours. Which total may be added?"),
      dare: { ask: "Lay at least four tiles where the richest tile has to be left alone.", done: (a, _, shots, r) => { if (a.length < 4) return false; const top = Math.max(...a); if (a.filter((x) => x === top).length > 1) return false; const i = a.indexOf(top), best = (x: number[]) => { let p = 0, b = 0; for (const v of x) [p, b] = [b, Math.max(b, p + v)]; return b; }; return shots.length > 0 && best(a.slice(0, Math.max(0, i - 1))) + top + best(a.slice(i + 2)) < r; }, answer: [[1, 8, 9, 8]], why: "8 + 8 beats 9 + 1. Grabbing the biggest first can go wrong. The table compares both choices at each tile, in O(n)." },
    },
  }),
  lab("treasure-bag", {
    fields: [numbers("Bars", { max: 5, low: 1, high: 20 }), number("Limit", 1, 15)],
    tries: [[[6, 5, 4], 10], [[7, 3, 5], 11]],
    plan: ["An empty bag weighs 0", "Take the next bar", "Add it to a weight that was reachable: a new one appears", "That would be too heavy", "The biggest weight you can reach"],
    run(f, a, t) {
      const can = new Set([0]);
      const board = (i: number, m: object = {}) => [row("Weights you can reach", span(0, t + 1).map((w) => (can.has(w) ? "yes" : "")), { good: [...can], ...m }), row("Bars", a, i < a.length ? { hold: [i], off: span(0, i) } : {})];
      f.at(0, `The bag holds ${t}. So far, only 0 can be reached.`, board(a.length), {});
      a.forEach((bar, i) => {
        f.at(1, `A bar of ${bar}. Go through the weights from heavy to light, so it is used only once.`, board(i), { bar });
        for (const w of [...can].sort((x, y) => y - x)) {
          if (w + bar > t) f.at(3, `${w} + ${bar} = ${w + bar} is more than ${t}.`, board(i, { hold: [w] }), { bar });
          else { const old = can.has(w + bar); can.add(w + bar); f.at(2, `${w} + ${bar} = ${w + bar}. ${old ? "That was reachable before." : "Now you can reach it."}`, board(i, { now: [w + bar], hold: [w] }), { bar }); }
        }
      });
      const best = Math.max(...can);
      f.at(4, `The fullest bag weighs ${best}.`, board(a.length, { now: [], hold: [] }), { best });
      return best;
    },
    tell: (r, _, t) => `The fullest bag weighs ${r}${r === t ? ": exactly the limit" : `, ${t - r} below the limit`}.`,
    hunts: [hunt("Tap the weight that can be reached without any bar.", "0:0", "The empty bag."), hunt("The first bar weighs 6. Tap the weight it makes reachable.", "0:6", "0 + 6 = 6."), hunt("Then comes 5, then 4. Tap the heaviest weight that fits in the end.", "0:10", "6 + 4 = 10. Taking 6 and 5 would be 11, too much.")],
    edges: ["Every bar is too heavy: 0.", "All bars fit together.", "Several bars of the same weight."],
    slips: ["Going from light to heavy, which uses the same bar several times.", "Always taking the heaviest bar that still fits. For 7, 5, 5 and 10, that gives 7."],
    gaps: [
      gap("can[w] ||= can[«w - bar»];", "if can[«w - bar»]:", "Which weight did the bag have before this bar went in?", "If the bag could weigh w - bar, then with the bar it can weigh w."),
      gap("can[0] = «true»;", "can = [«True»]", "Can the bag weigh 0?", "The empty bag is where everything begins."),
      gap("let w = «target»;", "range(«target», bar - 1, -1)", "From heavy to light: where do you start?", "At the limit. Downwards, each bar is counted only once."),
    ],
    guard: {
      name: "Purse Mimic", title: "Bottomless and Hungry", motion: "bounce", throws: "gears",
      says: ["Feed me gold! More! But not one gram over, or I burst.", "Burp! That was too much.", "Exactly... full..."],
      ask: "Which weight becomes reachable next?",
      curse: swap("for (let w = target; w >= bar; w--)", "for (let w = bar; w <= target; w++)", "range(target, bar - 1, -1)", "range(bar, target + 1)", "The mimic swallows the same bar again and again. What does the direction of the loop do?"),
      dare: { ask: "Bring at least three bars and a limit where always taking the heaviest that fits gives less than the best bag.", done: (a, t, _, r) => { let left = t; for (const b of [...a].sort((x, y) => y - x)) if (b <= left) left -= b; return a.length >= 3 && t - left < r; }, answer: [[7, 5, 5], 10], why: "Greedy takes 7 and is stuck. The table finds 5 + 5. It costs O(bars × limit), far less than trying all 2ⁿ selections." },
    },
  }),
  lab("longest-rise", {
    fields: [numbers("Pillars", { max: 8 })],
    tries: [[[3, 1, 4, 2, 5]], [[6, 2, 5, 3, 7, 4]]],
    plan: ["A climb can always begin here: length 1", "Look back at an earlier pillar", "It is lower: its climb can go on to here", "It isn't lower: no climb leads from there to here", "Keep the longest climb"],
    run(f, a) {
      const long: number[] = []; let best = 0;
      const board = (m: object = {}, t: object = {}) => [row("Pillars", a, m), row("Longest climb that ends here", a.map((_, k) => long[k] ?? ""), t)];
      a.forEach((v, i) => {
        long[i] = 1;
        f.at(0, `Pillar ${i} is ${v} high. Alone, it's a climb of 1.`, board({ now: [i] }, { hold: [i] }), { best });
        for (let k = 0; k < i; k++) {
          f.at(1, `Look back at pillar ${k}, which is ${a[k]} high.`, board({ hold: [i], now: [k] }, { hold: [i] }), { best });
          if (a[k] < v) { const n = Math.max(long[i], long[k] + 1); f.at(2, `${a[k]} is lower than ${v}. A climb of ${long[k]} + 1 = ${long[k] + 1} ends here.${n > long[i] ? "" : " That's no improvement."}`, board({ hold: [i, k] }, { hold: [i, k] }), { best }); long[i] = n; }
          else f.at(3, `${a[k]} isn't lower than ${v}.`, board({ hold: [i], off: [k] }, { hold: [i] }), { best });
        }
        best = Math.max(best, long[i]);
        f.at(4, `The longest climb ending at pillar ${i} has ${long[i]}. The best so far is ${best}.`, board({ hold: [i] }, { good: [i] }), { best });
      });
      return best;
    },
    tell: (r) => `The longest climb uses ${r} ${r === 1 ? "pillar" : "pillars"}.`,
    hunts: [hunt("Tap a pillar where a longest climb can begin.", ["0:0", "0:1"], "3, 4, 5 and 1, 4, 5 and 1, 2, 5 all have three pillars."), hunt("Tap a pillar from which you can leap to the 2.", "0:1", "Only 1 is lower than 2 and stands before it."), hunt("Tap the pillar where every longest climb ends.", "0:4", "5. Its answer builds on the best answer of all lower pillars before it.")],
    edges: ["Falling pillars: 1.", "Equal pillars don't rise.", "Rising pillars: all of them."],
    slips: ["Demanding that the pillars stand side by side.", "Returning the climb that ends at the last pillar, instead of the best of all."],
    gaps: [
      gap("if («h[k] < h[i]»)", "if «h[k] < h[i]»:", "When can you leap from k to i?", "Only upwards, and strictly."),
      gap("Math.max(long[i], «long[k] + 1»)", "max(long[i], «long[k] + 1»)", "The climb that ends at k goes on to i. How long is it?", "One pillar more than the climb that ends at k."),
      gap("best = Math.max(best, «long[i]»);", "best = max(best, «long[i]»)", "Where may the longest climb end?", "Anywhere, so every pillar's answer is compared."),
    ],
    guard: {
      name: "Pillar Gargoyle", title: "Pusher from High Places", motion: "flap", throws: "stones",
      says: ["Leap on, leap on! It's only a long way down.", "Not high enough. Mind the gap!", "You've climbed past me... nobody ever..."],
      ask: "Which pillar is looked at next?",
      curse: swap("h[k] < h[i]", "h[k] <= h[i]", "h[k] < h[i]", "h[k] <= h[i]", "The gargoyle lets you leap to a pillar that isn't higher."),
      dare: { ask: "Build at least six pillars whose longest climb is exactly 2.", done: (a, _, _s, r) => a.length >= 6 && r === 2, answer: [[5, 6, 3, 4, 1, 2]], why: "Three pairs, each lower than the one before. Looking back from every pillar costs O(n²). A cleverer method with binary search needs O(n log n)." },
    },
  }),
  lab("split-the-vault", {
    fields: [numbers("Treasures", { max: 6, low: 1, high: 10 })],
    tries: [[[8, 7, 6, 5, 4]], [[3, 9, 4, 1]]],
    plan: ["Add up everything. Half would be perfect", "Give the next treasure to the first heir, or don't", "Some totals become reachable", "The reachable total closest to half", "The other heir gets the rest: return the difference"],
    run(f, a) {
      const sum = total(a), half = Math.floor(sum / 2), can = new Set([0]);
      const board = (i: number, m: object = {}, t: object = {}) => [row("Treasures", a, { off: span(0, i), ...m }), grid("Totals for the first heir", [span(0, half + 1).map((w) => (can.has(w) ? "yes" : ""))], { good: [...can].map((w): [number, number] => [0, w]), ...t }, span(0, half + 1).map(String))];
      f.at(0, `Together ${sum}. Neither heir should be far from ${half}.`, board(0), { total: sum, half });
      a.forEach((v, i) => {
        f.at(1, `The treasure worth ${v}: in or out?`, board(i, { now: [i] }), { half });
        const fresh = [...can].map((w) => w + v).filter((w) => w <= half && !can.has(w));
        fresh.forEach((w) => can.add(w));
        f.at(2, fresh.length ? `Now ${[...fresh].sort((x, y) => x - y).join(", ")} can be reached, too.` : "Nothing new up to half.", board(i + 1, {}, { hold: fresh.map((w): [number, number] => [0, w]), good: [...can].filter((w) => !fresh.includes(w)).map((w): [number, number] => [0, w]) }), { half });
      });
      const best = Math.max(...can);
      f.at(3, `The first heir gets ${best}.`, board(a.length, {}, { now: [[0, best]] }), { first: best });
      f.at(4, `The second gets ${sum - best}. The difference is ${sum - 2 * best}.`, board(a.length), { first: best, second: sum - best });
      return sum - 2 * best;
    },
    tell: (r, a) => `The shares are ${(total(a) - r) / 2} and ${(total(a) + r) / 2}. The difference is ${r}.`,
    hunts: [hunt("All treasures are worth 30, so half is 15. Tap a treasure that makes 15 together with 8.", "0:1", "8 + 7 = 15. The other heir gets 6 + 5 + 4 = 15."), hunt("Tap the most valuable treasure.", "0:0", "8. Handing out the biggest one first sounds fair, but isn't always best."), hunt("The three smallest go to the second heir. Tap one.", ["0:2", "0:3", "0:4"], "You only have to plan one share. The other is what's left.")],
    edges: ["One treasure: the difference is its whole value.", "An odd sum can never be split evenly.", "One treasure is worth more than all others together."],
    slips: ["Always giving the next treasure to the poorer heir. Often close, but not always the best.", "Forgetting that the same treasure can be used only once."],
    gaps: [
      gap("half = Math.floor(«total / 2»)", "if w + item <= «total // 2»}", "How much would each heir ideally get?", "One share up to half is enough, because the other is the rest."),
      gap("return total - «2 * can.lastIndexOf(true)»;", "return total - «2 * max(can)»", "The first heir gets x, the second total - x. What's the difference?", "total - x - x, which is total minus twice the best share."),
      gap("can[0] = «true»;", "can = {«0»}", "Which share is possible before anything was handed out?", "Nothing at all: a share of 0."),
    ],
    guard: {
      name: "Greedy Heir", title: "Lord Mine-Not-Yours", motion: "sway", throws: "gears",
      says: ["Half for me, and the other half for me. Fair is fair!", "Unfair! That's more than my share. Oh wait, I like it.", "Exactly half? How dreadfully fair..."],
      ask: "Which treasure is decided next?",
      curse: swap("total - 2 * can", "total - can", "total - 2 * max(can)", "total - max(can)", "The heir names his own share instead of the difference."),
      dare: { ask: "Bring at least four treasures that can be split evenly, though the largest is worth as much as all the others together.", done: (a, _, _s, r) => a.length >= 4 && r === 0 && Math.max(...a) * 2 === total(a), answer: [[6, 1, 2, 3]], why: "One heir takes the big one, the other all the rest. The table needs O(treasures × half) steps instead of trying 2ⁿ ways to share." },
    },
  }),
];
