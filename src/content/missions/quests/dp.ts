// The quests of Dynamic Programming Kingdom.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const DP_QUESTS: Mission[] = [
  quest("remembered-steps", "meadow", {
    tale: ["The Hall of Memory has a grand stairway. Dancers climb it with jumps of certain sizes.", "The old king worked out the number of possible dances by hand, solving the same small sums thousands of times.", "Count the dances, and never solve the same stair twice.", "The door opens to whoever says the number before the music stops."],
    idea: ["Memoisation", "Before solving a smaller problem, check whether its answer is written down. If not, solve it and write it down.", "Use it when a recursion meets the same smaller problems again and again.", "O(steps × jumps)", "O(steps) for the notes", "Plain recursion is O(jumps to the power of steps), hopeless beyond about 40 stairs. The same answer from a table needs no recursion, and is your next level."],
    example: [
      frame("Jumps of 1 or 2. The number of dances to stair 4 is dances(3) + dances(2).", [tree(["4", "3", "2", "2", "1", "1", "0"], { now: [0] })]),
      frame("Solve 3 first. On the way, dances(2) = 2 gets written down.", [tree(["4", "3", "2", "2", "1", "1", "0"], { good: [3, 4], hold: [1] }), row("Notes", [1, 1, 2, "", ""], { now: [2] })]),
      frame("dances(3) = 2 + 1 = 3. Now dances(2) is needed again, on the right.", [tree(["4", "3", "2", "2", "1", "1", "0"], { good: [1, 3, 4], now: [2] }), row("Notes", [1, 1, 2, 3, ""], { hold: [2] })], ["What do you do?", ["Read the 2 from the notes", "Solve it again"], "That whole branch disappears. On a tall stairway, this saves nearly all of the work."]),
      frame("3 + 2 = 5 dances. Each stair was solved once.", [row("Notes", [1, 1, 2, 3, 5], { good: [4] })]),
    ],
    asks: [
      pick("choice", "Which two signs say that memoisation will help?", ["Smaller versions of the problem, and the same ones come up again", "Sorted data and no repeats", "Big numbers and few inputs"], "If no smaller problem repeats, notes are never read."),
      pick("fill", "Which line belongs at the start of the function?", ["if n in notes: return notes[n]", "notes[n] = 0", "if n in notes: del notes[n]"], "Check the notes before doing any work.", "def dances(n):\n    ________\n    notes[n] = dances(n - 1) + dances(n - 2)\n    return notes[n]"),
      pick("cost", "How many different problems are solved for 50 stairs with notes?", ["About 50", "About 2,500", "Over 10 billion"], "One for each stair. Without notes there would be over ten billion calls."),
    ],
    twist: {
      story: "The new king is old and tired. He doesn't care how many dances there are. He wants to reach the top with as few jumps as possible.",
      why: "The notes and the smaller stairs stay the same, but the answers aren't added up. Each stair keeps the smallest answer among its jumps, plus one, and an impossible stair must never look cheap.",
      task: code({
        fn: "fewestJumps", params: ["jumps", "target"], gives: "amount", title: "Spare the old king", brief: "jumps lists the allowed jump sizes, all different and above 0. Each may be used as often as you like. Return the fewest jumps that climb exactly target stairs, or -1 if it can't be done.",
        hints: ["Taking the biggest jump first can go wrong. Try sizes 1, 3 and 4 with 6 stairs.", "The best answer for n is 1 more than the best among n - jump for every jump.", "Use infinity for stairs that can't be reached, and turn it into -1 at the end."],
        tests: [["The grand stairway", [1, 2], 2, 4], ["The biggest jump is a trap", [1, 3, 4], 2, 6], ["Impossible", [4], -1, 6], ["Standing still", [1, 2], 0, 0], ["Only small jumps", [1], 7, 7], ["300 stairs", [7, 12, 25], 12, 300]],
        js: `function fewestJumps(jumps, target) {
  const sizes = [...jumps], notes = new Map([[0, 0]]);
  const fewest = (n) => {
    if (n < 0) return Infinity;
    if (!notes.has(n)) notes.set(n, 1 + Math.min(...sizes.map((jump) => fewest(n - jump))));
    return notes.get(n);
  };
  const best = fewest(target);
  return best === Infinity ? -1 : best;
}`,
        py: `def fewestJumps(jumps, target):
    sizes = list(jumps)
    notes = {0: 0}

    def fewest(n):
        if n < 0:
            return float("inf")
        if n not in notes:
            notes[n] = 1 + min(fewest(n - jump) for jump in sizes)
        return notes[n]

    best = fewest(target)
    return -1 if best == float("inf") else best`,
      }),
    },
    task: code({
      fn: "countDances", params: ["jumps", "target"], gives: "count", title: "Count the dances", brief: "jumps lists the allowed jump sizes, all different and above 0. Return how many ordered ways there are to climb exactly target stairs. Climbing 0 stairs counts as 1 way.",
      hints: ["dances(0) is 1, and dances of a negative number is 0.", "Otherwise add up dances(n - jump) for every jump, and save the result."],
      tests: [["The grand stairway", [1, 2], 5, 4], ["Big jumps only", [2, 3], 2, 5], ["Impossible", [4], 0, 6], ["Standing still", [1, 2], 1, 0], ["40 stairs", [1, 2], 165580141, 40]],
      js: `function countDances(jumps, target) {
  const sizes = [...jumps], notes = new Map([[0, 1]]);
  const dances = (n) => {
    if (n < 0) return 0;
    if (!notes.has(n)) notes.set(n, sizes.reduce((sum, jump) => sum + dances(n - jump), 0));
    return notes.get(n);
  };
  return dances(target);
}`,
      py: `def countDances(jumps, target):
    sizes = list(jumps)
    notes = {0: 1}

    def dances(n):
        if n < 0:
            return 0
        if n not in notes:
            notes[n] = sum(dances(n - jump) for jump in sizes)
        return notes[n]

    return dances(target)`,
    }),
  }),
  quest("palace-tiles", "meadow", {
    tale: ["Gold lies on the tiles of the palace corridor, a different amount on each.", "Lift the gold from two neighbouring tiles, and the alarm rings. The biggest piles tempt you into bad choices.", "Collect as much gold as possible without touching two neighbours.", "The gold belongs to the villages the king robbed. You get one walk along the corridor."],
    idea: ["Building a table", "Solve the smallest version first, write it down, and build each next answer from earlier ones.", "Use it when each answer depends on a few earlier ones, in a clear order.", "O(n)", "O(n), or O(1) if you keep only the last two answers", "Taking the biggest pile first can fail: with 4, 5, 4, the 5 blocks both 4s. Trying all selections is O(2ⁿ)."],
    example: (() => {
      const gold = [2, 7, 9, 3, 1], best: (number | string)[] = ["", "", "", "", ""], out: Frame[] = [frame("best[i] is the most gold from tiles 0 to i.", [row("Gold", gold), row("Best", best)])];
      gold.forEach((g, i) => {
        const skip = i > 0 ? Number(best[i - 1]) : 0, take = g + (i > 1 ? Number(best[i - 2]) : 0);
        best[i] = Math.max(skip, take);
        out.push(frame(i === 0 ? "With one tile, take it: 2." : `Take tile ${i}: ${take}. Skip it: ${skip}. The better is ${best[i]}.`, [row("Gold", gold, { now: [i], hold: take > skip && i > 1 ? [i - 2] : [] }), row("Best", best, { good: [i], hold: [i - 1, i - 2] })],
          i === 2 ? ["Which earlier answer goes with taking the 9?", ["best[0]", "best[1]"], "Tile 1 is a neighbour, so only the best up to tile 0 can be added."] : undefined));
      });
      return out;
    })(),
    asks: [
      pick("choice", "What is the most gold from 4, 5, 4?", ["8", "5", "9"], "Both 4s together beat the 5."),
      pick("fill", "Which line fills the table?", ["best[i] = max(best[i - 1], best[i - 2] + gold[i])", "best[i] = best[i - 1] + gold[i]", "best[i] = max(best[i - 1], gold[i])"], "Either skip tile i, or take it and add the best from two tiles back."),
      pick("faster", "The table takes O(n) memory. How little is enough?", ["The last two answers", "The last answer", "Half the table"], "Each step looks back only one and two places."),
    ],
    twist: {
      story: "This corridor runs around the throne room in a ring. The first tile and the last one lie side by side, and the alarm knows it.",
      why: "The first and the last tile can't both be taken. So you solve the old problem twice, once without the first tile and once without the last, and keep the better answer.",
      space: "O(1): the last two answers, twice",
      task: code({
        fn: "goldInRing", params: ["gold"], gives: "amount", title: "Rob the round corridor", brief: "The tiles form a ring, so the first and the last are neighbours. Return the largest total you can take from tiles of which no two are neighbours. All amounts are 0 or more. An empty ring gives 0, and a single tile may be taken.",
        hints: ["Which two tiles are neighbours now that weren't before?", "If you may not use the last tile, the ring is a plain corridor again.", "Do that for both ends, and look out for a ring with one tile."],
        tests: [["The ring", [2, 7, 9, 3, 1], 11], ["Both ends are big", [9, 1, 1, 9], 10], ["Three tiles", [4, 5, 4], 5], ["One tile", [6], 6], ["Two tiles", [3, 8], 8], ["No tiles", [], 0], ["500 equal tiles", { n: 500, start: 2, step: 0 }, 500]],
        js: `function goldInRing(gold) {
  const g = [...gold];
  if (g.length === 1) return g[0];
  const corridor = (from, to) => {
    let before = 0, best = 0;
    for (let i = from; i < to; i++) [before, best] = [best, Math.max(best, before + g[i])];
    return best;
  };
  return Math.max(corridor(0, g.length - 1), corridor(1, g.length));
}`,
        py: `def goldInRing(gold):
    g = list(gold)
    if len(g) == 1:
        return g[0]

    def corridor(tiles):
        before = best = 0
        for amount in tiles:
            before, best = best, max(best, before + amount)
        return best

    return max(corridor(g[:-1]), corridor(g[1:]))`,
      }),
    },
    task: code({
      fn: "mostGold", params: ["gold"], gives: "amount", title: "One silent walk", brief: "Return the largest total you can take from tiles of which no two are neighbours. All amounts are 0 or more. An empty corridor gives 0.",
      hints: ["At each tile, choose between skipping it and taking it plus the best from two tiles back.", "Two variables are enough: the best up to the previous tile and up to the one before."],
      tests: [["The corridor", [2, 7, 9, 3, 1], 12], ["The big one is a trap", [4, 5, 4], 8], ["Skip two in a row", [9, 1, 1, 9], 18], ["No tiles", [], 0], ["One tile", [6], 6], ["400 tiles", { n: 400, start: 1, step: 0 }, 200]],
      js: `function mostGold(gold) {
  let before = 0, best = 0;
  for (let i = 0; i < gold.length; i++) {
    [before, best] = [best, Math.max(best, before + gold[i])];
  }
  return best;
}`,
      py: `def mostGold(gold):
    before = best = 0
    for pile in gold:
        before, best = best, max(best, before + pile)
    return best`,
    }),
  }),
  quest("treasure-bag", "meadow", {
    tale: ["The treasury floor is sinking. You have one bag, and it holds only so much weight.", "Gold bars of different weights lie around, and nothing can be broken into pieces.", "Fill the bag with as much gold as it can hold, without going over.", "The bag tears if it's too heavy. All that's left behind sinks with the palace."],
    idea: ["Knapsack", "Go through the items one by one, and keep a list of every total that can be reached so far.", "Use it to choose whole items under a limit: budgets, cargo, time.", "O(n × limit)", "O(limit)", "Trying all selections is O(2ⁿ). Taking the heaviest first can leave gaps. The table is fast as long as the limit is a moderate number."],
    example: [
      frame("The bag holds 10. The bars weigh 6, 5 and 4. With no bars, only 0 can be reached.", [bag("Bars", [6, 5, 4]), row("Reachable", ["✓", "", "", "", "", "", "", "", "", "", ""], { good: [0] })]),
      frame("Bar 6: from 0 you reach 6.", [bag("Bars", [6, 5, 4], { now: [0] }), row("Reachable", ["✓", "", "", "", "", "", "✓", "", "", "", ""], { good: [0], now: [6] })]),
      frame("Bar 5: from 0 you reach 5. From 6 it would be 11, which is too heavy.", [bag("Bars", [6, 5, 4], { now: [1] }), row("Reachable", ["✓", "", "", "", "", "✓", "✓", "", "", "", ""], { good: [0, 6], now: [5] })], ["What can bar 4 reach?", ["4, 9 and 10", "Only 4", "4 and 15"], "0 + 4, 5 + 4 and 6 + 4."]),
      frame("10 is reachable, with 6 and 4. The bag is full.", [bag("Bars", [6, 5, 4], { good: [0, 2] }), row("Reachable", ["✓", "", "", "", "✓", "✓", "✓", "", "", "✓", "✓"], { good: [10] })]),
    ],
    asks: [
      pick("choice", "The bag holds 10 and the bars weigh 7, 5 and 5. What happens if you take the heaviest first?", ["You get 7, but 10 was possible", "You get 10", "The bag tears"], "After 7, nothing fits. Two 5s would fill the bag."),
      bug("One bar is used several times. Which line has to change?", "can = [True] + [False] * limit\nfor bar in bars:\n    for w in range(bar, limit + 1):\n        if can[w - bar]:\n            can[w] = True", 3, "Going up, a total reached with this bar is used again for the same bar. Go down: range(limit, bar - 1, -1)."),
      pick("cost", "There are 100 bars and the limit is 1,000. About how many steps does the table take?", ["100,000", "2 to the power of 100", "1,100"], "One step for every bar and every weight."),
    ],
    twist: {
      story: "Behind the next door stand whole chests of bars, and every chest is bottomless. You may take as many bars of each weight as you like.",
      why: "Going down through the totals made sure that each bar was used once. Going up lets a total use the bar that was added a moment ago, which is exactly what is allowed now.",
      task: code({
        fn: "fullestEndless", params: ["bars", "target"], gives: "amount", title: "Fill the bag from bottomless chests", brief: "Return the largest total weight that is not more than target, when each bar in the list can be used any number of times. All weights are above 0.",
        hints: ["Why did the last program go through the totals from big to small?", "What happens to a total if the smaller totals are updated before it?", "Turn the inner loop round."],
        tests: [["The sinking floor", [6, 5, 4], 10, 10], ["The same bar again", [3], 9, 10], ["Heaviest first fails", [7, 5], 10, 11], ["Nothing fits", [8, 9], 0, 5], ["No bars", [], 0, 5], ["200 bars", { n: 200, start: 40, step: 2 }, 998, 999]],
        js: `function fullestEndless(bars, target) {
  const can = Array(target + 1).fill(false);
  can[0] = true;
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    for (let w = bar; w <= target; w++) can[w] ||= can[w - bar];
  }
  return can.lastIndexOf(true);
}`,
        py: `def fullestEndless(bars, target):
    can = [True] + [False] * target
    for bar in bars:
        for w in range(bar, target + 1):
            can[w] = can[w] or can[w - bar]
    return max(w for w in range(target + 1) if can[w])`,
      }),
    },
    task: code({
      fn: "fullestBag", params: ["bars", "target"], gives: "amount", title: "Fill the bag", brief: "Return the largest total weight of some bars that is not more than target. Each bar can be used once, and all weights are above 0.",
      hints: ["Keep the set of totals that can be reached, starting with only 0.", "For each bar, add it to every total you have, and keep the new ones that aren't too heavy."],
      tests: [["The sinking floor", [6, 5, 4], 10, 10], ["Heaviest first fails", [7, 5, 5], 10, 10], ["Everything fits", [1, 2], 3, 9], ["Nothing fits", [8, 9], 0, 5], ["Each bar only once", [3], 3, 9], ["100 bars", { n: 100, start: 2, step: 2 }, 998, 999]],
      js: `function fullestBag(bars, target) {
  const can = Array(target + 1).fill(false);
  can[0] = true;
  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    for (let w = target; w >= bar; w--) can[w] ||= can[w - bar];
  }
  return can.lastIndexOf(true);
}`,
      py: `def fullestBag(bars, target):
    can = [True] + [False] * target
    for bar in bars:
        for w in range(target, bar - 1, -1):
            if can[w - bar]:
                can[w] = True
    return max(w for w in range(target + 1) if can[w])`,
    }),
  }),
  quest("longest-rise", "meadow", {
    tale: ["Along the Tiled Palace stands a row of pillars, and you may leap from one to a higher one further on.", "Jumping to the highest pillar at once ends the climb after a single leap.", "Find the longest climb, where each pillar is higher than the last.", "The Memory Seal hangs above the end of the longest climb, and the pillars crumble behind you."],
    idea: ["Longest increasing subsequence", "For each pillar, take the longest climb that ends on a lower one before it, and add 1.", "Use it when you pick items in order and each has to top the last.", "O(n²), or O(n log n) with binary search", "O(n)", "Checking all selections is O(2ⁿ). The faster version keeps the lowest possible end for each length and finds its place by halving."],
    example: (() => {
      const h = [3, 1, 4, 2, 5], len: (number | string)[] = ["", "", "", "", ""], out: Frame[] = [frame("long[i] is the longest climb that ends on pillar i.", [row("Pillars", h), row("Long", len)])];
      h.forEach((v, i) => {
        const lower = h.map((_, k) => k).filter((k) => k < i && h[k] < v);
        len[i] = 1 + Math.max(0, ...lower.map((k) => Number(len[k])));
        out.push(frame(lower.length ? `Before ${v}, the lower pillars are ${lower.map((k) => h[k]).join(", ")}. The longest climb to one of them, plus 1, is ${len[i]}.` : `No earlier pillar is lower than ${v}, so a climb starts here: 1.`, [row("Pillars", h, { now: [i], hold: lower }), row("Long", len, { good: [i], hold: lower })],
          i === 3 ? ["What will long be for the last pillar, 5?", ["3", "5", "2"], "The best earlier climb is 2 long, for example 3 then 4. Adding 5 makes 3."] : undefined));
      });
      return out;
    })(),
    asks: [
      pick("choice", "What is the longest climb in 5, 1, 2, 9, 3?", ["3", "2", "4"], "1, 2, 9 or 1, 2, 3. The pillars don't have to be neighbours."),
      pick("choice", "Where is the final answer in the table?", ["At its largest entry", "At its last entry", "At its first entry"], "The longest climb can end on any pillar."),
      pick("world", "Which question is the same problem?", ["The most boxes you can stack if each is smaller than the one before in line", "The tallest box", "The total weight of the boxes"], "You choose items in order, and each has to beat the one before."),
    ],
    twist: {
      story: "On top of each pillar lies as much gold as the pillar is high. The number of leaps no longer matters, only what you bring down.",
      why: "A long climb over low pillars can be worth less than a short one over high ones. Each pillar now remembers its best total instead of its best length.",
      task: code({
        fn: "richestClimb", params: ["pillars"], gives: "amount", title: "Bring down the most gold", brief: "You go from left to right, may skip pillars, and each must be strictly higher than the last. You collect the height of every pillar you step on. Return the most you can collect. All heights are above 0, and no pillars give 0.",
        hints: ["What is the best total of a climb that ends exactly at pillar i?", "It is the height of pillar i plus the best total among the lower pillars before it.", "Alone, a pillar is worth its own height."],
        tests: [["The palace row", [3, 1, 4, 2, 5], 12], ["Short but rich", [1, 2, 3, 50, 4, 5], 56], ["One giant first", [90, 1, 2, 3], 90], ["Equal pillars", [2, 2, 2], 2], ["No pillars", [], 0], ["200 rising pillars", { n: 200, start: 1, step: 1 }, 20100]],
        js: `function richestClimb(pillars) {
  const h = [...pillars], worth = [];
  let best = 0;
  for (let i = 0; i < h.length; i++) {
    worth[i] = h[i];
    for (let k = 0; k < i; k++) {
      if (h[k] < h[i]) worth[i] = Math.max(worth[i], worth[k] + h[i]);
    }
    best = Math.max(best, worth[i]);
  }
  return best;
}`,
        py: `def richestClimb(pillars):
    h = list(pillars)
    worth = []
    for i in range(len(h)):
        before = [worth[k] for k in range(i) if h[k] < h[i]]
        worth.append(h[i] + max(before, default=0))
    return max(worth, default=0)`,
      }),
    },
    task: code({
      fn: "longestClimb", params: ["pillars"], gives: "count", title: "Climb to the seal", brief: "Return the length of the longest climb. You go from left to right, may skip pillars, and each must be strictly higher than the last.",
      hints: ["Copy the pillars. For each i, look at all earlier pillars that are lower.", "long[i] is 1 plus the biggest long among them. The answer is the largest long, or 0 if there are no pillars."],
      tests: [["The palace row", [3, 1, 4, 2, 5], 3], ["Always falling", [5, 4, 3], 1], ["Equal pillars", [2, 2, 2], 1], ["No pillars", [], 0], ["Skipping the high one", [1, 9, 2, 3, 4], 4], ["500 rising pillars", { n: 500, start: 1, step: 1 }, 500]],
      js: `function longestClimb(pillars) {
  const h = [...pillars], long = [];
  let best = 0;
  for (let i = 0; i < h.length; i++) {
    long[i] = 1;
    for (let k = 0; k < i; k++) {
      if (h[k] < h[i]) long[i] = Math.max(long[i], long[k] + 1);
    }
    best = Math.max(best, long[i]);
  }
  return best;
}`,
      py: `def longestClimb(pillars):
    h, long = list(pillars), []
    best = 0
    for i in range(len(h)):
        long.append(1)
        for k in range(i):
            if h[k] < h[i]:
                long[i] = max(long[i], long[k] + 1)
        best = max(best, long[i])
    return best`,
    }),
  }),
  quest("split-the-vault", "meadow", {
    tale: ["Two heirs quarrel over the vault. Its treasures can't be broken, only shared out.", "Every division so far has ended in a shouting match, because one side got more.", "Split the treasures so that the two shares are as close as possible.", "If the shares are fair, the war ends today. The generals are waiting outside for the answer."],
    idea: ["Partitioning as a knapsack", "Fill one share as close to half the total as you can. The other share is whatever is left.", "Use it when a question about two groups can be asked about just one of them.", "O(n × total)", "O(total)", "Giving each treasure to the poorer heir is fast, but often not the best. Trying all splits is O(2ⁿ)."],
    example: [
      frame("The treasures are worth 8, 7, 6, 5 and 4. The total is 30, so half is 15.", [bag("Treasures", [8, 7, 6, 5, 4]), bag("Total, half", [30, 15])]),
      frame("Give each treasure to the poorer heir, starting with the biggest.", [bag("First", [8, 5, 4]), bag("Second", [7, 6])], ["The shares are 17 and 13. Is that the best?", ["No, 15 and 15 is possible", "Yes, it can't be fairer"], "8 + 7 = 15, and 6 + 5 + 4 = 15."]),
      frame("Instead, ask which totals up to 15 can be reached. It's the treasure bag again.", [bag("Reachable, highest first", [15, 14, 13, 12, 11], { good: [0] })]),
      frame("15 can be reached, so the difference is 30 - 2 × 15 = 0.", [bag("First", [8, 7], { good: [0, 1] }), bag("Second", [6, 5, 4], { good: [0, 1, 2] })]),
    ],
    asks: [
      pick("choice", "The total is 21 and the best share not above half is 10. What is the difference?", ["1", "0", "11"], "21 - 2 × 10 = 1. An odd total can never be split evenly."),
      order("Put the plan in order.", ["Add up all treasures", "Find every total that can be reached", "Take the largest one that is at most half", "Return the total minus twice that share"], "Once you know half the total, it's a knapsack with that limit."),
      pick("world", "Two processors share a list of jobs. When are both finished soonest?", ["When the job times are split as evenly as possible", "When one does all the short jobs", "When both have the same number of jobs"], "The slower one decides, so the shares should be equal in time."),
    ],
    twist: {
      story: "The heirs have agreed that only equal shares are fair. Now they quarrel about which of the fair ways to choose, and the judge needs to know how many there are.",
      why: "Reachable or not isn't enough, so the table holds how many ways lead to each total. Ways are added where the old table only said yes or no.",
      task: code({
        fn: "fairWays", params: ["treasures"], gives: "count", title: "Count the fair ways", brief: "Return in how many ways the treasures can be divided so that both heirs get the same total. Every treasure is different, even at the same value, and it matters which heir gets which. All values are above 0, there is at least one treasure, and at most 20.",
        hints: ["If the total is odd, what is the answer?", "If the first heir gets exactly half, the second one does too. So count the selections that add up to half.", "Let ways[w] be the number of selections with total w. There is one way to reach 0."],
        tests: [["The vault", [8, 7, 6, 5, 4], 2], ["An odd total", [3, 2, 2], 0], ["Even, but impossible", [6, 1, 1], 0], ["Two equal treasures", [5, 5], 2], ["Four equal treasures", [1, 1, 1, 1], 6], ["One treasure", [4], 0], ["Twenty coins", { n: 20, start: 1, step: 0 }, 184756]],
        js: `function fairWays(treasures) {
  const items = [...treasures], total = items.reduce((a, b) => a + b, 0);
  if (total % 2) return 0;
  const half = total / 2, ways = Array(half + 1).fill(0);
  ways[0] = 1;
  for (const item of items) {
    for (let w = half; w >= item; w--) ways[w] += ways[w - item];
  }
  return ways[half];
}`,
        py: `def fairWays(treasures):
    items = list(treasures)
    total = sum(items)
    if total % 2:
        return 0
    half = total // 2
    ways = [1] + [0] * half
    for item in items:
        for w in range(half, item - 1, -1):
            ways[w] += ways[w - item]
    return ways[half]`,
      }),
    },
    task: code({
      fn: "fairestSplit", params: ["treasures"], gives: "amount", title: "End the quarrel", brief: "Divide all treasures between two heirs. Return the smallest possible difference between the two totals. All values are above 0.",
      hints: ["Copy the treasures and add them up.", "Fill a bag with a limit of half the total, rounded down. The answer is total minus twice the fullest bag."],
      tests: [["The vault", [8, 7, 6, 5, 4], 0], ["An odd total", [3, 2, 2], 1], ["One huge treasure", [20, 1, 2], 17], ["One treasure", [5], 5], ["Empty vault", [], 0], ["50 treasures", { n: 50, start: 1, step: 1 }, 1]],
      js: `function fairestSplit(treasures) {
  const items = [...treasures], total = items.reduce((a, b) => a + b, 0);
  const half = Math.floor(total / 2), can = Array(half + 1).fill(false);
  can[0] = true;
  for (const item of items) {
    for (let w = half; w >= item; w--) can[w] ||= can[w - item];
  }
  return total - 2 * can.lastIndexOf(true);
}`,
      py: `def fairestSplit(treasures):
    items = list(treasures)
    total = sum(items)
    can = {0}
    for item in items:
        can |= {w + item for w in can if w + item <= total // 2}
    return total - 2 * max(can)`,
    }),
  }),
];
