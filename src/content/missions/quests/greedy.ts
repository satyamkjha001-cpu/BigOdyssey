// The quests of Greedy Kingdom.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const GREEDY_QUESTS: Mission[] = [
  quest("fewest-coins", "meadow", {
    tale: ["The Golden Market pays out change all day, and the money changer's purse is torn.", "Every extra coin slips through the hole. Clerks pay with handfuls of small coins and lose half of them.", "Pay each amount with as few coins as possible.", "The lost coins roll down to the thieves under the market, and with enough of them they'll buy the guards."],
    idea: ["The greedy choice", "At each step take what looks best right now, here the biggest coin that fits, and never look back.", "Use it only when the best choice now can't spoil the best total. That has to be proven or tested.", "O(coins)", "O(1)", "With coins like 1, 5, 10 it's perfect. With 1, 3, 4 it isn't: 6 is 3 + 3, but greedy pays 4 + 1 + 1. Then you need a table."],
    example: [
      frame("Pay 28 with coins of 1, 5, 10 and 25.", [row("Coins", [1, 5, 10, 25]), bag("Left", [28])]),
      frame("The biggest coin that fits is 25. That leaves 3.", [row("Coins", [1, 5, 10, 25], { now: [3] }), bag("Paid", [25]), bag("Left", [3])], ["What comes next?", ["Three coins of 1", "One coin of 5"], "10 and 5 are too big for 3."]),
      frame("4 coins in total. For these coins, nothing beats it.", [bag("Paid", [25, 1, 1, 1], { good: [0, 1, 2, 3] })]),
      frame("Now try coins 1, 3 and 4 for the amount 6. Greedy takes 4, 1, 1. But 3 and 3 is better.", [bag("Greedy", [4, 1, 1], { off: [0, 1, 2] }), bag("Best", [3, 3], { good: [0, 1] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["4", "3", "6"], "41 = 25 + 10 + 5 + 1.", "left, count = 41, 0\nfor coin in [25, 10, 5, 1]:\n    count += left // coin\n    left %= coin\nprint(count)"),
      pick("choice", "The coins are 1, 7 and 10, and the amount is 14. What does greedy do?", ["Pays 5 coins, though 2 would do", "Pays 2 coins", "Finds no solution"], "It takes 10 and four 1s. The best is 7 + 7."),
      pick("choice", "How do you show that a greedy rule is wrong?", ["Find one example where it isn't the best", "Test it on a thousand examples", "Measure its speed"], "One counterexample is enough. A thousand successes prove nothing."),
    ],
    task: code({
      fn: "coinsPaid", params: ["coins", "target"], gives: "count", title: "Mend the purse", brief: "coins is sorted from small to large, starts with 1, and each coin divides the next one evenly. Return the fewest coins that add up to target.",
      hints: ["Go through the coins from the largest to the smallest.", "Take as many of each as fit: the whole part of left / coin. Go on with the remainder."],
      tests: [["The market", [1, 5, 10, 50], 4, 66], ["Nothing to pay", [1, 5], 0, 0], ["Only ones", [1], 7, 7], ["Exactly one coin", [1, 2, 4, 8], 1, 8], ["A big bill", [1, 10, 100], 27, 999]],
      js: `function coinsPaid(coins, target) {
  let left = target, count = 0;
  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i];
    count += Math.floor(left / coin);
    left %= coin;
  }
  return count;
}`,
      py: `def coinsPaid(coins, target):
    left, count = target, 0
    for i in range(len(coins) - 1, -1, -1):
        coin = coins[i]
        count += left // coin
        left %= coin
    return count`,
    }),
  }),
  quest("leaping-stones", "meadow", {
    tale: ["Stones cross the golden lake, and each has a number: the furthest leap you may take from it.", "The merchants test every combination of leaps, while the stones slowly sink.", "Decide whether the last stone can be reached at all.", "Once you step on the first stone, you can't turn back. If there's no way across, you must know before you go."],
    idea: ["Furthest reach", "Walk along and remember the furthest place you could reach. If you ever stand beyond it, the way has ended.", "Use it when you only need to know how far you can get, not the exact path.", "O(n)", "O(1)", "Trying all leaps is exponential, and a table is O(n²). One number is enough, because everything before the furthest place can also be reached."],
    example: (() => {
      const stones = [2, 1, 3, 0, 1], out: Frame[] = [frame("From stone 0 you may leap up to 2 places.", [row("Stones", stones, { now: [0] })])];
      let far = 0;
      stones.forEach((s, i) => {
        far = Math.max(far, i + s);
        if (i < 4) out.push(frame(`At index ${i}: ${i} + ${s} = ${i + s}. The furthest place is now ${Math.min(far, 4)}.`, [row("Stones", stones, { now: [i], good: stones.map((_, k) => k).filter((k) => k <= far && k !== i) }), bag("Furthest", [far])],
          i === 1 ? ["Did stone 1 help?", ["No, it reaches 2 like stone 0", "Yes, by one place"], "1 + 1 = 2, and that's what we had."] : undefined));
      });
      out.push(frame("The last stone, index 4, is within reach. The lake can be crossed.", [row("Stones", stones, { good: [0, 2, 4] })]));
      return out;
    })(),
    asks: [
      pick("choice", "Can you cross 3, 2, 1, 0, 4?", ["No, every way ends on the 0", "Yes, by leaping 3 first", "Yes, by leaping 1 each time"], "The furthest reach is index 3, and from there you can't go on."),
      bug("This says yes even for lakes that can't be crossed. What's missing or wrong?", "far = 0\nfor i in range(len(stones)):\n    far = max(far, i + stones[i])\nreturn far >= len(stones) - 1", 3, "It also uses stones that can't be reached. Before this line it needs: if i > far, return False."),
      pick("world", "An electric car passes chargers of different strength. What tells you if it arrives?", ["The furthest place it can reach so far", "The number of chargers", "The strongest charger"], "It's the same question with charge instead of leaps."),
    ],
    task: code({
      fn: "furthestStone", params: ["stones"], title: "Cross the golden lake", brief: "From index i you may leap forward by up to stones[i] places. Return the furthest index you can reach from index 0. There is always at least one stone.",
      hints: ["Keep far = 0, and stop as soon as i is greater than far.", "Update far to the larger of far and i + stones[i], but never beyond the last index."],
      tests: [["The golden lake", [2, 1, 3, 0, 1], 4], ["The trap", [3, 2, 1, 0, 4], 3], ["Can't move", [0, 5, 5], 0], ["One stone", [7], 0], ["A huge leap", [99, 0, 0], 2], ["600 small leaps", { n: 600, start: 1, step: 0 }, 599]],
      js: `function furthestStone(stones) {
  let far = 0;
  for (let i = 0; i < stones.length && i <= far; i++) {
    far = Math.max(far, i + stones[i]);
  }
  return Math.min(far, stones.length - 1);
}`,
      py: `def furthestStone(stones):
    far = 0
    for i, leap in enumerate(stones):
        if i > far:
            break
        far = max(far, i + leap)
    return min(far, len(stones) - 1)`,
    }),
  }),
  quest("festival-day", "meadow", {
    tale: ["It's festival day, and forty shows want the only stage in the fairground.", "Many overlap. The organiser put the longest show first, and now there's hardly room for others.", "Choose shows so that as many as possible can take place.", "Each cancelled troupe goes home without pay, and winter is near."],
    idea: ["Interval scheduling", "Sort by end time. Always take the next show that ends first and doesn't overlap the last one taken.", "Use it to fit the most meetings, shows or jobs into one room.", "O(n log n) for the sorting", "O(1) besides the sorting", "Sorting by start or by length fails: one early, very long show can block many. If shows have different values, you need dynamic programming."],
    example: [
      frame("Four shows, sorted by when they end.", [grid("Hours 1 to 9", [["A", "A", "A", "", "", "", "", "", ""], ["", "B", "B", "B", "", "", "", "", ""], ["", "", "", "C", "C", "C", "", "", ""], ["", "", "", "", "", "", "D", "D", "D"]], {}, ["1", "2", "3", "4", "5", "6", "7", "8", "9"])]),
      frame("A ends first, so take it.", [grid("Hours 1 to 9", [["A", "A", "A", "", "", "", "", "", ""], ["", "B", "B", "B", "", "", "", "", ""], ["", "", "", "C", "C", "C", "", "", ""], ["", "", "", "", "", "", "D", "D", "D"]], { good: [[0, 0], [0, 1], [0, 2]] }, ["1", "2", "3", "4", "5", "6", "7", "8", "9"])], ["What about B?", ["Skip it, it overlaps A", "Take it too"], "B starts in hour 2, while A is still on stage."]),
      frame("C starts after A has ended, and D after C. 3 shows.", [grid("Hours 1 to 9", [["A", "A", "A", "", "", "", "", "", ""], ["", "B", "B", "B", "", "", "", "", ""], ["", "", "", "C", "C", "C", "", "", ""], ["", "", "", "", "", "", "D", "D", "D"]], { good: [[0, 0], [0, 1], [0, 2], [2, 3], [2, 4], [2, 5], [3, 6], [3, 7], [3, 8]], off: [[1, 1], [1, 2], [1, 3]] }, ["1", "2", "3", "4", "5", "6", "7", "8", "9"])]),
    ],
    asks: [
      pick("choice", "Why is ending first the right rule?", ["It leaves the most time for the rest", "Short shows are better", "Early shows are cheaper"], "Whatever comes later has at least as much room as with any other first choice."),
      order("Put the algorithm in order.", ["Sort the shows by end time", "Look at the next show", "If it starts before the last one ended, skip it", "Otherwise take it and remember its end"], "Sort once, then walk through the shows a single time."),
      pick("world", "One show pays 100 coins and the others pay 1. You want the most money. Does this rule work?", ["No, it only counts shows", "Yes, it always gives the most money"], "The rule ignores value. With different values you compare taking and skipping, as in the Tiled Palace."),
    ],
    task: code({
      fn: "mostShows", params: ["times"], gives: "count", title: "Fill the stage", brief: "times holds two numbers per show: start, end, start, end. Return the most shows that fit on one stage. A show may start exactly when another ends.",
      hints: ["Make pairs and sort them by end.", "Keep the end of the last show taken. Take a show if its start is not before that."],
      tests: [["Festival day", [1, 3, 2, 4, 4, 6, 7, 9], 3], ["One long show", [1, 10, 2, 3, 4, 5], 2], ["Back to back", [1, 2, 2, 3, 3, 4], 3], ["All at once", [1, 5, 1, 5, 1, 5], 1], ["No shows", [], 0]],
      js: `function mostShows(times) {
  const shows = [];
  for (let i = 0; i < times.length; i += 2) shows.push([times[i], times[i + 1]]);
  shows.sort((a, b) => a[1] - b[1]);
  let count = 0, last = -Infinity;
  for (const [start, end] of shows) {
    if (start < last) continue;
    count++;
    last = end;
  }
  return count;
}`,
      py: `def mostShows(times):
    t = list(times)
    shows = sorted(zip(t[0::2], t[1::2]), key=lambda show: show[1])
    count, last = 0, float("-inf")
    for start, end in shows:
        if start >= last:
            count += 1
            last = end
    return count`,
    }),
  }),
  quest("river-boats", "meadow", {
    tale: ["The river is rising, and the fairground has to be cleared by boat. Each boat carries at most two people.", "The ferrymen fill boats in the order people arrive, and many leave half empty.", "Bring everyone across with the fewest boats.", "There are only a few boats, and the water reaches the tents in an hour."],
    idea: ["Pairing light with heavy", "Sort by weight. Send the heaviest person with the lightest if they fit together, otherwise alone.", "Use it to make pairs under a limit.", "O(n log n)", "O(1) besides the sorting", "Trying all pairings is exponential. Pairing the two lightest wastes them: they could have shared with heavier people."],
    example: [
      frame("The weights, sorted. A boat holds 100.", [row("People", [30, 40, 60, 80])]),
      frame("The heaviest, 80, with the lightest, 30: 110.", [row("People", [30, 40, 60, 80], { now: [0, 3] })], ["What now?", ["80 goes alone", "Try 80 with 40"], "If even the lightest doesn't fit, nobody does."]),
      frame("Next, 60 with 30: 90 fits. They share a boat.", [row("People", [30, 40, 60, 80], { good: [0, 2], off: [3] }), bag("Boats", ["80", "60 + 30"])]),
      frame("40 is left and goes alone. 3 boats.", [row("People", [30, 40, 60, 80], { good: [1], off: [0, 2, 3] }), bag("Boats", ["80", "60 + 30", "40"], { good: [0, 1, 2] })]),
    ],
    asks: [
      pick("choice", "The limit is 5 and the weights are 1, 2, 3, 4. How many boats?", ["2", "3", "4"], "4 with 1, and 3 with 2."),
      pick("fill", "The heaviest is at right, the lightest at left. Which line belongs in the gap?", ["if w[left] + w[right] <= limit: left += 1", "if w[left] + w[right] <= limit: right += 1", "left += 1"], "The heaviest leaves in every case. The lightest leaves only if they fit together.", "while left <= right:\n    ________\n    right -= 1\n    boats += 1"),
      pick("cost", "Which part of the algorithm takes the longest?", ["Sorting", "Walking inwards with two pointers", "Counting the boats"], "Sorting is O(n log n), and the walk is O(n)."),
    ],
    task: code({
      fn: "boatsNeeded", params: ["weights", "target"], gives: "count", title: "Clear the fairground", brief: "Each boat carries one or two people with a total weight of at most target. Nobody is heavier than target. Return the fewest boats that carry everyone.",
      hints: ["Copy and sort the weights. Put one pointer at each end.", "Each round is one boat: the heaviest leaves, and the lightest too if both fit."],
      tests: [["The fairground", [80, 30, 60, 40], 3, 100], ["Perfect pairs", [4, 1, 3, 2], 2, 5], ["Everyone alone", [9, 9, 9], 3, 10], ["Nobody", [], 0, 10], ["301 light people", { n: 301, start: 1, step: 0 }, 151, 2]],
      js: `function boatsNeeded(weights, target) {
  const w = [...weights].sort((a, b) => a - b);
  let left = 0, right = w.length - 1, boats = 0;
  while (left <= right) {
    if (w[left] + w[right] <= target) left++;
    right--;
    boats++;
  }
  return boats;
}`,
      py: `def boatsNeeded(weights, target):
    w = sorted(weights)
    left, right, boats = 0, len(w) - 1, 0
    while left <= right:
        if w[left] + w[right] <= target:
            left += 1
        right -= 1
        boats += 1
    return boats`,
    }),
  }),
  quest("ring-of-wells", "meadow", {
    tale: ["The King of Gold has set a last trial: ride once around the desert ring, from well to well.", "Each well gives some water, and each stretch of road uses some. Most starting points leave you dying of thirst.", "Find the well from which the whole ring can be ridden.", "The crown waits at the end of the ring. So do the bones of everyone who guessed."],
    idea: ["Restart after a failure", "Add up what you gain and lose. When the total falls below zero, no well so far can be the start, so begin at the next.", "Use it when a failure rules out many starting points at once.", "O(n)", "O(1)", "Trying every start is O(n²). The insight is that if you fail between A and B, every start in between fails at B too."],
    example: [
      frame("For each well: water gained minus water used on the road after it.", [row("Balance", [-2, 3, -4, 5, -1])]),
      frame("Starting at 0: -2, dry at once. So start at 1.", [row("Balance", [-2, 3, -4, 5, -1], { off: [0], now: [1] }), bag("Water", [3])]),
      frame("Then 3 - 4 = -1, dry again.", [row("Balance", [-2, 3, -4, 5, -1], { off: [0, 1], now: [2] }), bag("Water", [-1])], ["Which start is tried next?", ["3, the one after the failure", "2", "0"], "Starting at 2 would be even drier: you'd have to do without the 3."]),
      frame("From 3: 5, then 4, and around the corner 2, 5, 1. Never dry.", [row("Balance", [-2, 3, -4, 5, -1], { good: [3] }), bag("Water", [5, 4, 2, 5, 1])]),
      frame("All balances together make 1. If that sum were below zero, no start could work.", [row("Balance", [-2, 3, -4, 5, -1], { good: [3] }), bag("Total", [1])]),
    ],
    asks: [
      pick("choice", "All balances together make -3. What follows?", ["No starting point works", "Start at the best well", "Start at the last well"], "Over the full ring you'd lose more than you gain, wherever you begin."),
      order("Put the walk in order.", ["Add the balance to the water and to the total", "If the water is below zero, set it to 0", "Then move the start to the next well", "At the end, check that the total isn't negative"], "One pass is enough, and the check at the end covers the way round the corner."),
      pick("cost", "How often is each well looked at?", ["Once", "Once for each start", "Twice for each start"], "A failure never sends you back, so the pass is O(n)."),
    ],
    task: code({
      fn: "startingWell", params: ["balance"], title: "Ride the ring", brief: "balance[i] is the water gained at well i minus the water used on the road to the next. Return the smallest index from which you can ride the whole ring without the water going below 0, or -1.",
      hints: ["Keep the water since the current start and the total of all balances.", "When the water goes below 0, set it to 0 and move the start to i + 1. If the total is negative, return -1."],
      tests: [["The last trial", [-2, 3, -4, 5, -1], 3], ["Not enough water", [1, -3, 1], -1], ["Start at the beginning", [2, -1, -1], 0], ["All zero", [0, 0], 0], ["One dry well", [-1], -1], ["400 wells", { n: 400, start: -199, step: 1 }, 199]],
      js: `function startingWell(balance) {
  let start = 0, water = 0, total = 0;
  for (let i = 0; i < balance.length; i++) {
    const change = balance[i];
    water += change;
    total += change;
    if (water < 0) {
      water = 0;
      start = i + 1;
    }
  }
  return total < 0 ? -1 : start;
}`,
      py: `def startingWell(balance):
    start = water = total = 0
    for i, change in enumerate(balance):
        water += change
        total += change
        if water < 0:
            water = 0
            start = i + 1
    return -1 if total < 0 else start`,
    }),
  }),
];
