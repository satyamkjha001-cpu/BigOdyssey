// The quests of Array Kingdom.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const lake = [2, 5, 9, 14, 20, 27];
function meet(): Frame[] {
  const out: Frame[] = [frame("The depths are sorted. Put one finger on each end. You need two that add up to 23.", [row("Depths", lake, { now: [0, 5], tags: { 0: "left", 5: "right" } })])];
  let a = 0, b = lake.length - 1;
  while (a < b) {
    const sum = lake[a] + lake[b], marks = { now: [a, b], off: lake.map((_, i) => i).filter((i) => i < a || i > b), tags: { [a]: "left", [b]: "right" } };
    if (sum === 23) { out.push(frame(`${lake[a]} + ${lake[b]} = 23. The pair is found.`, [row("Depths", lake, { ...marks, now: [], good: [a, b] })])); break; }
    out.push(frame(`${lake[a]} + ${lake[b]} = ${sum}.`, [row("Depths", lake, marks)], [`${sum} is too ${sum > 23 ? "big" : "small"}. Which finger moves?`, sum > 23 ? ["The right one, to a smaller number", "The left one, to a bigger number"] : ["The left one, to a bigger number", "The right one, to a smaller number"], sum > 23 ? "Only moving right inward makes the sum smaller." : "Only moving left inward makes the sum bigger."]));
    if (sum > 23) b--; else a++;
  }
  return out;
}
const carts = [4, 2, 7, 6, 1, 8];
function slide(): Frame[] {
  let sum = 13, best = 13;
  const out = [frame("Add the first three carts once: 4 + 2 + 7 = 13.", [row("Carts", carts, { now: [0, 1, 2] }), bag("Sum, best", [13, 13])])];
  for (let i = 3; i < carts.length; i++) {
    sum += carts[i] - carts[i - 3]; best = Math.max(best, sum);
    out.push(frame(`Slide on: add ${carts[i]}, take away ${carts[i - 3]}. The sum is ${sum}, the best is ${best}.`, [row("Carts", carts, { now: [i - 2, i - 1, i], hold: [i - 3] }), bag("Sum, best", [sum, best])],
      i === 4 ? ["Why isn't the whole window added again?", ["Two of its three carts were already counted", "The carts are sorted"], "Only one cart enters and one leaves, so two small steps are enough."] : undefined));
  }
  return out;
}
const tolls = [3, 1, 4, 2, 5];
const totals = [0, 3, 4, 8, 10, 15];

export const ARRAY_QUESTS: Mission[] = [
  quest("mirror-lake", "meadow", {
    tale: ["Two divers explore Mirror Lake. Their air lines share one tank, so their depths must add up to an exact number.", "The list of diving spots is sorted by depth, but testing every pair would take until winter.", "Find out whether two different spots add up to the tank's number.", "Too deep and the air runs out. Too shallow and the seal on the lake bed stays out of reach."],
    idea: ["Two pointers", "Start at both ends of a sorted row and walk inwards. Each sum tells you which end to move.", "Use it on sorted data when you need a pair, or when you compare the two ends of something.", "O(n): each step rules out one spot", "O(1): two positions", "Testing every pair is O(n²). A hash set is also O(n) and needs no order, but takes O(n) memory."],
    example: meet(),
    asks: [
      order("Put the two-pointer search in order.", ["Place left at the start and right at the end", "Add the two values", "Stop if the sum is right", "Move left up if the sum is small, or right down if it is big", "Give up when left meets right"], "Set up first, then add, check, move, and repeat until the pointers meet."),
      bug("This should say whether a pair adds up to target. Which line is wrong?", "left, right = 0, len(d) - 1\nwhile left < right:\n    s = d[left] + d[right]\n    if s == target: return 1\n    if s < target: right -= 1\n    else: left += 1\nreturn 0", 5, "When the sum is too small it has to grow, so left must move up. The two moves are swapped."),
      pick("world", "A shop lists its prices in no order. You want two that add up to a gift card, using two pointers. What comes first?", ["Sort the prices", "Start in the middle", "Remove the repeated prices"], "Without order, a sum that is too big doesn't tell you which end to move."),
    ],
    twist: {
      story: "The tank has been mended, and it no longer needs an exact number. Now it must only never be overdrawn, and the divers want to go as deep as they can.",
      why: "A sum that fits no longer ends the search. You write it down and keep walking inwards, because a deeper pair may still fit.",
      task: code({
        fn: "deepestPair", params: ["depths", "target"], gives: "amount", title: "As deep as the air allows", brief: "depths is sorted from smallest to largest, and every depth is at least 1. Return the biggest sum of two different spots that is not more than target, or -1 if every pair is too deep.",
        hints: ["Which sums may you forget about, and which one do you have to remember?", "Start with best = -1. When a sum fits, compare it with best.", "After a sum that fits, only moving left up can give a bigger one."],
        tests: [["The practice lake", lake, 23, 24], ["An exact match", [1, 4, 6], 10, 10], ["Every pair is too deep", [5, 6], -1, 3], ["One spot", [7], -1, 9], ["The deepest spot never fits", [1, 2, 3, 30], 5, 29], ["Two equal spots", [1, 5, 5, 12], 10, 11], ["600 spots", { n: 600, start: 1, step: 2 }, 1200, 1201]],
        js: `function deepestPair(depths, target) {
  let left = 0, right = depths.length - 1, best = -1;
  while (left < right) {
    const sum = depths[left] + depths[right];
    if (sum > target) right--;
    else {
      best = Math.max(best, sum);
      left++;
    }
  }
  return best;
}`,
        py: `def deepestPair(depths, target):
    left, right, best = 0, len(depths) - 1, -1
    while left < right:
        total = depths[left] + depths[right]
        if total > target:
            right -= 1
        else:
            best = max(best, total)
            left += 1
    return best`,
      }),
    },
    task: code({
      fn: "canPair", params: ["depths", "target"], gives: "count", title: "Pair the divers", brief: "depths is sorted from smallest to largest. Return 1 if two different spots add up to target, or 0 if none do.",
      hints: ["Keep left at 0 and right at the last index, and loop while left < right.", "If the sum is too small, move left up. If it is too big, move right down."],
      tests: [["The practice lake", lake, 1, 23], ["No such pair", [1, 4, 9], 0, 6], ["One spot can't be used twice", [3, 5, 20], 0, 10], ["Two equal spots", [1, 5, 5, 12], 1, 10], ["One spot", [7], 0, 7], ["600 spots", { n: 600, start: 1, step: 2 }, 1, 1200]],
      js: `function canPair(depths, target) {
  let left = 0, right = depths.length - 1;
  while (left < right) {
    const sum = depths[left] + depths[right];
    if (sum === target) return 1;
    if (sum < target) left++;
    else right--;
  }
  return 0;
}`,
      py: `def canPair(depths, target):
    left, right = 0, len(depths) - 1
    while left < right:
        total = depths[left] + depths[right]
        if total == target:
            return 1
        if total < target:
            left += 1
        else:
            right -= 1
    return 0`,
    }),
  }),
  quest("moving-window", "meadow", {
    tale: ["A caravan rolls past your watchtower, each cart loaded with a known number of gold bars.", "Your escort can guard only a few neighbouring carts at once, and the row is long.", "Find the richest group of neighbouring carts of the size you can guard.", "Bandits always strike the richest stretch. Guard the wrong carts and the kingdom's wages are gone."],
    idea: ["Sliding window", "Keep the total of one group. To move on, add the item that enters and take away the one that leaves.", "Use it for the best, longest or shortest run of neighbours.", "O(n): two small steps per move", "O(1): one running total", "Adding up every group from scratch costs O(n × k). It gives the same answer, but repeats nearly all of the work."],
    example: slide(),
    asks: [
      pick("predict", "What does this print?", ["11", "10", "15"], "The sums are 4 + 1 = 5, then 1 + 9 = 10, then 9 + 2 = 11. The biggest is 11.", "a = [4, 1, 9, 2]\ns = a[0] + a[1]\nbest = s\nfor i in range(2, 4):\n    s += a[i] - a[i - 2]\n    best = max(best, s)\nprint(best)"),
      pick("fill", "The window holds k carts and cart i enters. Which line belongs in the gap?", ["total += carts[i] - carts[i - k]", "total += carts[i] - carts[i - 1]", "total = carts[i] - carts[i - k]"], "Cart i comes in, and the cart k places behind it drops out.", "for i in range(k, len(carts)):\n    ________\n    best = max(best, total)"),
      pick("cost", "There are 100,000 carts and a window of 1,000. About how much work does sliding save?", ["Roughly 1,000 times less adding", "Half the adding", "None, both read every cart"], "Starting over adds 1,000 carts for each position. Sliding changes only two."),
    ],
    twist: {
      story: "The queen changes her order. She names an amount of gold that must arrive, and wants as few guarded carts as possible.",
      why: "The window has no fixed size any more. It grows until it holds enough, then shrinks from behind while it still does.",
      task: code({
        fn: "fewestCarts", params: ["carts", "target"], gives: "count", title: "Guard as few as you can", brief: "Every cart holds at least 1 bar. Return the smallest number of neighbouring carts that hold at least target bars together, or 0 if the whole caravan holds too little.",
        hints: ["The size of the group isn't given now. Keep the index where the group starts.", "Add cart i to the total. While the total is still enough, note the size and let the first cart go.", "The group from start to i has i - start + 1 carts."],
        tests: [["The practice road", carts, 2, 13], ["One cart is enough", [1, 9, 1], 1, 9], ["It takes them all", [2, 3, 4], 3, 9], ["Too little gold", [1, 1], 0, 5], ["Best at the end", [1, 1, 1, 5, 6], 2, 11], ["More than needed", [3, 3, 3, 3], 3, 7], ["500 carts", { n: 500, start: 1, step: 1 }, 3, 1497]],
        js: `function fewestCarts(carts, target) {
  let start = 0, total = 0, best = 0;
  for (let i = 0; i < carts.length; i++) {
    total += carts[i];
    while (total >= target) {
      const size = i - start + 1;
      if (best === 0 || size < best) best = size;
      total -= carts[start];
      start++;
    }
  }
  return best;
}`,
        py: `def fewestCarts(carts, target):
    start = total = best = 0
    for i in range(len(carts)):
        total += carts[i]
        while total >= target:
            size = i - start + 1
            if best == 0 or size < best:
                best = size
            total -= carts[start]
            start += 1
    return best`,
      }),
    },
    task: code({
      fn: "richestWindow", params: ["carts", "target"], gives: "amount", title: "Guard the richest carts", brief: "target is how many neighbouring carts you can guard. Return the biggest total of any target carts in a row. There are always at least target carts.",
      hints: ["Add up the first target carts before the main loop.", "At cart i, add carts[i] and subtract carts[i - target]."],
      tests: [["The practice road", carts, 15, 3], ["Best at the start", [9, 8, 1, 1], 17, 2], ["Only one group", [2, 3, 4], 9, 3], ["Carts with debts", [-5, -2, -9], -2, 1], ["500 carts", { n: 500, start: 1, step: 1 }, 23775, 50]],
      js: `function richestWindow(carts, target) {
  let total = 0;
  for (let i = 0; i < target; i++) total += carts[i];
  let best = total;
  for (let i = target; i < carts.length; i++) {
    total += carts[i] - carts[i - target];
    best = Math.max(best, total);
  }
  return best;
}`,
      py: `def richestWindow(carts, target):
    total = 0
    for i in range(target):
        total += carts[i]
    best = total
    for i in range(target, len(carts)):
        total += carts[i] - carts[i - target]
        best = max(best, total)
    return best`,
    }),
  }),
  quest("toll-road", "meadow", {
    tale: ["The Caravan Road has a toll gate at every mile, and some gates pay you back instead.", "Merchants keep asking which stretches of road cost an exact amount, and you add the gates again each time.", "Count the stretches of neighbouring gates whose tolls add up to a given sum.", "The tax collector pays per correct answer, and leaves for the capital at sunset."],
    idea: ["Prefix sums", "Write down the running total at every gate. A stretch costs its end total minus the total just before it.", "Use it when you need many sums of neighbours, or stretches with an exact sum, even with negative numbers.", "O(n) to build, then O(1) per stretch", "O(n) for the totals", "A sliding window needs less memory, but can't handle negative numbers here. Adding each stretch again is O(n²)."],
    example: [
      frame("Five gates, five tolls.", [row("Tolls", tolls)]),
      frame("Write the total paid after each gate, starting with 0 before the first.", [row("Tolls", tolls), row("Totals", totals, { hold: [0, 1, 2, 3, 4, 5] })]),
      frame("What does it cost to pass gates 1 to 3?", [row("Tolls", tolls, { now: [1, 2, 3] }), row("Totals", totals)], ["Which two totals give the answer?", ["totals[4] - totals[1]", "totals[3] - totals[1]", "totals[3] - totals[0]"], "totals[4] covers gates 0 to 3. Take away totals[1], which covers gate 0."]),
      frame("10 - 3 = 7, and indeed 1 + 4 + 2 = 7. One subtraction, however long the stretch.", [row("Tolls", tolls, { good: [1, 2, 3] }), row("Totals", totals, { now: [4], hold: [1] })]),
      frame("To find stretches that cost 7, ask at each total: did I see this total minus 7 before? At 10, the total 3 was seen.", [row("Totals", totals, { now: [4], good: [1] })]),
    ],
    asks: [
      pick("choice", "totals is [0, 2, 7, 8, 12]. What do elements 1 to 2 add up to?", ["6", "7", "8"], "totals[3] - totals[1] is 8 - 2 = 6."),
      bug("This counts stretches that add up to target. Which line is wrong?", "seen = {}\ntotal = count = 0\nfor toll in tolls:\n    total += toll\n    count += seen.get(total - target, 0)\n    seen[total] = seen.get(total, 0) + 1\nreturn count", 1, "The total before the first gate is 0. Without seen = {0: 1}, every stretch that starts at gate 0 is missed."),
      pick("faster", "A report asks for 10,000 sums over the same 10,000 gates. What is the best plan?", ["Build the totals once, then subtract for each question", "Add the gates for each question", "Sort the gates first"], "One pass builds the totals. After that every question is a single subtraction. Sorting would destroy the stretches."),
    ],
    twist: {
      story: "The tax collector has counted enough. Now a merchant has a purse with an exact sum, and wants to spend all of it on the longest stretch it can buy.",
      why: "How often a total was seen no longer matters. You need the place where it was seen first, because the earliest start gives the longest stretch.",
      task: code({
        fn: "longestStretch", params: ["tolls", "target"], gives: "count", title: "The longest ride", brief: "Return how many gates the longest run of neighbouring gates has whose tolls add up to exactly target, or 0 if there is none. Tolls can be negative or zero.",
        hints: ["What do you need to know about an earlier total now, instead of how often it was seen?", "Save the position after which each total was seen first, and never overwrite it.", "Before the first gate the total is 0. If its position is -1, a stretch that ends at gate i has i - position gates."],
        tests: [["The practice road", tolls, 3, 7], ["The whole road", [1, 2, 3], 3, 6], ["Gates that pay back", [1, -1, 1, -1], 4, 0], ["Free gates first", [0, 0, 7], 3, 7], ["No such stretch", [5, 5], 0, 3], ["The later one is longer", [7, 9, 3, 2, 2], 3, 7], ["400 equal gates", { n: 400, start: 1, step: 0 }, 250, 250]],
        js: `function longestStretch(tolls, target) {
  const first = new Map([[0, -1]]);
  let total = 0, best = 0;
  for (let i = 0; i < tolls.length; i++) {
    total += tolls[i];
    if (first.has(total - target)) best = Math.max(best, i - first.get(total - target));
    if (!first.has(total)) first.set(total, i);
  }
  return best;
}`,
        py: `def longestStretch(tolls, target):
    first = {0: -1}
    total = best = 0
    for i in range(len(tolls)):
        total += tolls[i]
        if total - target in first:
            best = max(best, i - first[total - target])
        if total not in first:
            first[total] = i
    return best`,
      }),
    },
    task: code({
      fn: "countStretches", params: ["tolls", "target"], gives: "count", title: "Count the stretches", brief: "Return how many runs of neighbouring gates add up to exactly target. Tolls can be negative or zero.",
      hints: ["Keep a running total, and a map of how often each earlier total was seen.", "Start the map with the total 0 seen once.", "At each gate, add how often total - target was seen, then record the total."],
      tests: [["The practice road", tolls, 2, 7], ["The whole road", [1, 2, 3], 2, 3], ["Gates that pay back", [1, -1, 1, -1], 4, 0], ["No such stretch", [5, 5], 0, 3], ["400 equal gates", { n: 400, start: 1, step: 0 }, 391, 10]],
      js: `function countStretches(tolls, target) {
  const seen = new Map([[0, 1]]);
  let total = 0, count = 0;
  for (let i = 0; i < tolls.length; i++) {
    total += tolls[i];
    count += seen.get(total - target) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
  }
  return count;
}`,
      py: `def countStretches(tolls, target):
    seen = {0: 1}
    total = count = 0
    for toll in tolls:
        total += toll
        count += seen.get(total - target, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,
    }),
  }),
];
