// The quests of Search Desert.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const crates = [3, 0, 5, 1, 4];
const shelf = [17, 4, 29, 11, 36, 8];
const prints = [6, 2, 9, 2, 7, 2, 5];
const sorted = [3, 7, 12, 18, 25, 31, 44];
const n = <T,>(list: readonly T[], keep: (i: number) => boolean) => list.map((_, i) => i).filter(keep);

export const SEARCH_QUESTS: Mission[] = [
  quest("missing-number", "desert", {
    tale: ["At the Trading Post, crates are numbered 0, 1, 2 and so on. A cart has just tipped over and spilled them.", "The crates went back in any order, and one of them never came back.", "Work out which number is missing.", "The missing crate holds the camels' medicine, and the merchant needs its number to raise the alarm."],
    idea: ["Expected against actual", "You know what a full set adds up to. Add what is really there, and the difference is what's missing.", "Use it when values should form a complete, known range and one is gone.", "O(n): one pass", "O(1): one total", "Searching the row once for every number is O(n²). A checklist is O(n) too, but needs O(n) space."],
    example: [
      frame("Six crates, numbered 0 to 5, should be here. Only five came back.", [row("Crates", crates)]),
      frame("A full set adds up to 0 + 1 + 2 + 3 + 4 + 5 = 15.", [row("Crates", crates), bag("Expected", [15], { hold: [0] })]),
      frame("Add the crates that are here: 3 + 0 + 5 + 1 + 4 = 13.", [row("Crates", crates, { now: [0, 1, 2, 3, 4] }), bag("Expected, actual", [15, 13], { hold: [0], now: [1] })], ["Which crate is missing?", ["2", "13", "6"], "15 - 13 = 2. The gap in the total is the missing number itself."]),
      frame("Crate 2 is missing. One pass, and no list of what you've seen.", [row("Crates", crates), bag("Missing", [2], { good: [0] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["3", "1", "7"], "0 to 4 adds up to 10. The list adds up to 7, so 3 is missing.", "a = [4, 0, 2, 1]\nn = len(a)\nprint(n * (n + 1) // 2 - sum(a))"),
      pick("choice", "When does this trick fail?", ["When two numbers are missing", "When the crates aren't sorted", "When crate 0 is the missing one"], "One total gives one fact. With two crates missing you'd only know what they add up to."),
      pick("cost", "How much extra memory does the total need for a million crates?", ["The same as for ten crates", "A million numbers", "About twenty numbers"], "It's always one running total, so the space is O(1)."),
    ],
    twist: {
      story: "The merchant counts again: no crate is short after all. One number has been painted over with a number that another crate already carries.",
      why: "The sum only tells how far apart the lost number and the double one are, not which they are. So you have to remember every number you have seen.",
      time: "O(n): each number is read once, then each is looked up", space: "O(n): the numbers seen",
      task: code({
        fn: "paintedOver", params: ["crates"], gives: "amount", title: "Name the painted-over number", brief: "There are n crates, which should carry the numbers from 0 to n - 1. One number now appears twice, so another is gone. Return the number that is gone.",
        hints: ["Why doesn't the sum help now? Try it on [1, 1] and on [0, 0].", "Write down every number you see, in a set or in a row of marks.", "Then go through 0, 1, 2 and so on, until one wasn't seen."],
        tests: [["The repainted cart", [3, 0, 1, 3, 4], 2], ["Zero is gone", [1, 1], 0], ["The last is gone", [0, 0], 1], ["The double stands apart", [2, 0, 3, 5, 2, 4], 1], ["500 crates", Array.from({ length: 500 }, (_, i) => (i === 321 ? 7 : i)), 321]],
        js: `function paintedOver(crates) {
  const seen = new Set();
  for (let i = 0; i < crates.length; i++) seen.add(crates[i]);
  let number = 0;
  while (seen.has(number)) number++;
  return number;
}`,
        py: `def paintedOver(crates):
    seen = set()
    for crate in crates:
        seen.add(crate)
    number = 0
    while number in seen:
        number += 1
    return number`,
      }),
    },
    task: code({
      fn: "missingCrate", params: ["crates"], gives: "amount", title: "Name the missing crate", brief: "crates holds every number from 0 to its own length, in any order, except one. Return the missing number.",
      hints: ["With n crates present, a full set would add up to n * (n + 1) / 2.", "Subtract the sum of the crates that are there."],
      tests: [["The spilled cart", crates, 2], ["Zero is missing", [2, 1, 3], 0], ["The last is missing", [0, 1, 2], 3], ["One crate", [0], 1], ["500 crates", { n: 500, start: 1, step: 1 }, 0]],
      js: `function missingCrate(crates) {
  const n = crates.length;
  let missing = n * (n + 1) / 2;
  for (let i = 0; i < n; i++) missing -= crates[i];
  return missing;
}`,
      py: `def missingCrate(crates):
    n = len(crates)
    return n * (n + 1) // 2 - sum(crates)`,
    }),
  }),
  quest("lost-package", "desert", {
    tale: ["You work in a warehouse where hundreds of packages sit in numbered positions.", "A customer is at the counter, but the package was put down anywhere and the records are lost.", "Find the position of the package with the customer's number, or show that it isn't there.", "It's a wedding gift, and the wedding is this evening."],
    idea: ["Linear search", "Check one position after another until you find the target or run out of positions.", "Use it on small or unsorted data, or when you search only once.", "O(n): at worst, every position", "O(1)", "Binary search is much faster but needs sorted data. Sorting costs more than one linear search, so it only pays off if you search often."],
    example: [
      frame("The customer needs package 11. The shelf follows no order.", [row("Shelf", shelf)]),
      ...[0, 1, 2].map((i) => frame(`Position ${i} holds ${shelf[i]}. Not 11, so move on.`, [row("Shelf", shelf, { now: [i], off: n(shelf, (k) => k < i) })], i === 1 ? ["Could you skip position 2?", ["No, it could hold 11", "Yes, 4 is too small"], "The shelf isn't sorted, so 4 tells you nothing about its neighbours."] : undefined)),
      frame("Position 3 holds 11. Stop at once and return 3.", [row("Shelf", shelf, { good: [3], off: [0, 1, 2] })]),
    ],
    asks: [
      order("Put linear search in order.", ["Start at index 0", "Compare the value there with the target", "If they match, return the index", "Otherwise go to the next index", "After the last one, return -1"], "Only after every position has been checked can you say it isn't there."),
      bug("This often says a package is missing when it isn't. Which line is wrong?", "for i in range(len(shelf)):\n    if shelf[i] == target:\n        return i\n    else:\n        return -1", 5, "It gives up after the first position. return -1 belongs after the loop."),
      pick("world", "Which job suits linear search best?", ["Finding a key in a messy drawer of 20 items", "Finding a word in a printed dictionary", "Finding a name in a sorted list of a million"], "The drawer is small and has no order. The other two are sorted, so you can halve them."),
    ],
    twist: {
      story: "Rain has smudged the customer's ticket. The number on it may be a little off, so you look for the package that comes closest.",
      why: "You can't be sure at the first good one, because a closer one may follow. So you remember the best position so far and look at every package.",
      task: code({
        fn: "closestPackage", params: ["shelf", "target"], title: "Find the closest number", brief: "Return the position of the number that is closest to target. If two are equally close, return the earlier one. The shelf is never empty.",
        hints: ["What do you have to remember about the best package so far?", "The distance between two numbers is their difference without its sign.", "Replace the best only when the new distance is smaller, not when it is equal."],
        tests: [["The practice shelf", shelf, 0, 20], ["An exact match", [5, 6, 7], 2, 7], ["Equally close", [9, 5], 0, 7], ["One package", [40], 0, 3], ["The closest comes last", [90, 1, 60, 48], 3, 50], ["400 packages", { n: 400, start: 1000, step: -2 }, 398, 203]],
        js: `function closestPackage(shelf, target) {
  let best = 0, distance = Infinity;
  for (let i = 0; i < shelf.length; i++) {
    const d = Math.abs(shelf[i] - target);
    if (d < distance) {
      best = i;
      distance = d;
    }
  }
  return best;
}`,
        py: `def closestPackage(shelf, target):
    best, distance = 0, float("inf")
    for i in range(len(shelf)):
        d = abs(shelf[i] - target)
        if d < distance:
            best = i
            distance = d
    return best`,
      }),
    },
    task: code({
      fn: "findPackage", params: ["shelf", "target"], title: "Find the package", brief: "Return the position of target on the shelf, or -1 if it isn't there. Each number appears at most once.",
      hints: ["Loop over every index from 0.", "Return the index as soon as the value matches, and -1 after the loop."],
      tests: [["The practice shelf", shelf, 3, 11], ["At the very end", [5, 6, 7], 2, 7], ["Not on the shelf", [5, 6, 7], -1, 1], ["Empty shelf", [], -1, 4], ["400 packages", { n: 400, start: 1000, step: -2 }, 399, 202]],
      js: `function findPackage(shelf, target) {
  for (let i = 0; i < shelf.length; i++) {
    if (shelf[i] === target) return i;
  }
  return -1;
}`,
      py: `def findPackage(shelf, target):
    for i in range(len(shelf)):
        if shelf[i] == target:
            return i
    return -1`,
    }),
  }),
  quest("first-footprint", "desert", {
    tale: ["A thief crossed the pass last night. Every footprint has been measured, in the order they lie.", "The thief's shoe size appears several times, mixed with other travellers'.", "Find the first position where the thief's size appears.", "The first print shows where the thief entered the pass, and that is where the stolen map was hidden."],
    idea: ["First occurrence", "Scan from the start and stop at the very first match.", "Use it when values repeat and the earliest one matters, as in logs or queues.", "O(n), often much less", "O(1)", "Scanning everything and remembering the smallest matching index gives the same answer, but never stops early."],
    example: [
      frame("Size 2 appears three times. We want the first.", [row("Prints", prints)]),
      frame("Position 0 holds 6. Keep going.", [row("Prints", prints, { now: [0] })]),
      frame("Position 1 holds 2. That's a match.", [row("Prints", prints, { now: [1], off: [0] })], ["Do you need to look at the rest?", ["No, everything before it was checked", "Yes, there may be a better match"], "You came from the left, so nothing earlier can match."]),
      frame("Return 1. The other matches don't matter.", [row("Prints", prints, { good: [1], off: [0, 2, 3, 4, 5, 6] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["1", "3", "2"], "The loop stops at the first 8, which is at index 1.", "a = [5, 8, 1, 8]\nfor i in range(len(a)):\n    if a[i] == 8:\n        print(i)\n        break"),
      bug("This should return the first match but returns the last. Which line has to change?", "at = -1\nfor i in range(len(prints)):\n    if prints[i] == target:\n        at = i\nreturn at", 4, "Each new match overwrites the one before. Return i right there instead."),
      pick("world", "A server log is in time order. You want the moment an error first appeared. What do you do?", ["Scan from the oldest line and stop at the first error", "Scan from the newest line and stop at the first error", "Count all the errors"], "The first match from the oldest side is the earliest."),
    ],
    twist: {
      story: "Other travellers wear the same size, so a single print proves nothing. But the thief limps, and leaves two equal prints right after each other.",
      why: "One value no longer decides. You look at two neighbours at once, which also means that the last position can't be the start of a pair.",
      task: code({
        fn: "firstDouble", params: ["prints", "target"], title: "Find the limping step", brief: "Return the first position where target stands twice in a row: there and at the next position. Return -1 if that never happens. The last test allows few steps, so stop as soon as you know.", limit: (size) => (size > 100 ? 100 : 30),
        hints: ["Which two positions do you have to compare at step i?", "The loop has to end one position earlier, or i + 1 falls off the end."],
        tests: [["The pass", [2, 9, 2, 2, 7, 2, 2], 2, 2], ["Right at the start", [4, 4, 4], 0, 4], ["Only at the end", [1, 3, 3], 1, 3], ["Never twice in a row", [2, 1, 2, 5, 2], -1, 2], ["Another size is doubled", [6, 6, 1], -1, 1], ["One print", [5], -1, 5], ["1,000 prints, early match", Array.from({ length: 1000 }, (_, i) => (i === 40 || i === 41 ? 3 : i % 10)), 40, 3]],
        js: `function firstDouble(prints, target) {
  for (let i = 0; i + 1 < prints.length; i++) {
    if (prints[i] === target && prints[i + 1] === target) return i;
  }
  return -1;
}`,
        py: `def firstDouble(prints, target):
    for i in range(len(prints) - 1):
        if prints[i] == target and prints[i + 1] == target:
            return i
    return -1`,
      }),
    },
    task: code({
      fn: "firstPrint", params: ["prints", "target"], title: "Find where it began", brief: "Return the first position that holds target, or -1. The last test allows few steps, so stop as soon as you know.", limit: (size) => (size > 100 ? 60 : 30),
      hints: ["Return the index the moment you see a match."],
      tests: [["The pass", prints, 1, 2], ["Right at the start", [4, 4, 4], 0, 4], ["Only at the end", [1, 2, 3], 2, 3], ["No such print", [1, 2, 3], -1, 9], ["1,000 prints, early match", { n: 1000, start: 0, step: 1 }, 50, 50]],
      js: `function firstPrint(prints, target) {
  for (let i = 0; i < prints.length; i++) {
    if (prints[i] === target) return i;
  }
  return -1;
}`,
      py: `def firstPrint(prints, target):
    for i in range(len(prints)):
        if prints[i] == target:
            return i
    return -1`,
    }),
  }),
  quest("last-footprint", "desert", {
    tale: ["You know where the thief entered the pass. Now the guards want to know where the trail ends.", "The same size appears again and again, and the pass is long.", "Find the last position where the thief's size appears.", "The guards can block only one exit. Pick the last print and they'll be waiting at the right one."],
    idea: ["Last occurrence", "Scan from the end towards the start and stop at the first match you meet.", "Use it when the most recent of several equal values matters.", "O(n), often much less", "O(1)", "Scanning forwards and overwriting works too, but always reads the whole row."],
    example: [
      frame("Size 2 again, but this time the last one. Start at the end.", [row("Prints", prints, { now: [6] })]),
      frame("Position 6 holds 5. Step back.", [row("Prints", prints, { now: [5], off: [6] })], ["Position 5 holds 2. What now?", ["Stop, this is the last one", "Go on, there may be more"], "Everything to its right has been checked already."]),
      frame("Return 5, after only two looks.", [row("Prints", prints, { good: [5], off: [6] })]),
    ],
    asks: [
      pick("fill", "Which loop visits the indexes from last to first?", ["for i in range(len(a) - 1, -1, -1):", "for i in range(len(a), 0, -1):", "for i in range(len(a) - 1, 0, -1):"], "It starts at the last index and stops just before -1, so index 0 is included.", "________\n    if a[i] == target:\n        return i"),
      pick("predict", "What does this print?", ["3", "0", "4"], "The loop comes from the right and first meets a 7 at index 3.", "a = [7, 1, 7, 7, 2]\ni = len(a) - 1\nwhile a[i] != 7:\n    i -= 1\nprint(i)"),
      pick("faster", "A message list is in time order, and you want a friend's latest message. What reads the least?", ["Start at the newest and stop at the first match", "Read everything and keep the last match", "Sort by name first"], "The answer is usually near the end, so start there."),
    ],
    twist: {
      story: "The guards want to comb the whole trail. They need to know how many positions it covers, from the thief's first print to the last.",
      why: "One walk from one end isn't enough. You search from the left for the start and from the right for the end, and never read what lies between.",
      task: code({
        fn: "trailLength", params: ["prints", "target"], gives: "count", title: "Measure the trail", brief: "Return how many positions the trail covers, from the first print of size target to the last one, both included. Return 0 if there is none. The last test allows few steps, so don't read the middle.", limit: (size) => (size > 100 ? 60 : 30),
        hints: ["You know how to find the first print, and how to find the last. Do both.", "If the first search finds nothing, you are done.", "From position a to position b there are b - a + 1 positions."],
        tests: [["The pass", prints, 5, 2], ["Only one print", [9, 1, 1], 1, 9], ["The whole pass", [3, 8, 3], 3, 3], ["No such print", [1, 2], 0, 5], ["No prints at all", [], 0, 5], ["1,000 prints, a long trail", Array.from({ length: 1000 }, (_, i) => (i === 20 || i === 985 || i % 100 === 50 ? 7 : 1)), 966, 7]],
        js: `function trailLength(prints, target) {
  let first = 0, last = prints.length - 1;
  while (first <= last && prints[first] !== target) first++;
  if (first > last) return 0;
  while (prints[last] !== target) last--;
  return last - first + 1;
}`,
        py: `def trailLength(prints, target):
    first, last = 0, len(prints) - 1
    while first <= last and prints[first] != target:
        first += 1
    if first > last:
        return 0
    while prints[last] != target:
        last -= 1
    return last - first + 1`,
      }),
    },
    task: code({
      fn: "lastPrint", params: ["prints", "target"], title: "Find where it ends", brief: "Return the last position that holds target, or -1. The last test allows few steps, so start from the right end.", limit: (size) => (size > 100 ? 60 : 30),
      hints: ["Start at the last index and count down to 0.", "Return the index at the first match."],
      tests: [["The pass", prints, 5, 2], ["Only at the start", [9, 1, 1], 0, 9], ["At the very end", [1, 2, 2], 2, 2], ["No such print", [1, 2], -1, 5], ["1,000 prints, late match", { n: 1000, start: 0, step: 1 }, 970, 970]],
      js: `function lastPrint(prints, target) {
  for (let i = prints.length - 1; i >= 0; i--) {
    if (prints[i] === target) return i;
  }
  return -1;
}`,
      py: `def lastPrint(prints, target):
    for i in range(len(prints) - 1, -1, -1):
        if prints[i] == target:
            return i
    return -1`,
    }),
  }),
  quest("sorted-shelves", "desert", {
    tale: ["The warehouse has been tidied: every package now stands in rising order.", "The clerks still walk past every shelf, even when the number they want can't be there any more.", "Use the order to stop as soon as the answer is certain.", "Hundreds of customers ask for packages that were never delivered. Each useless walk keeps the line waiting."],
    idea: ["Search with an early stop", "Walk a sorted row, and give up as soon as a value is bigger than the target.", "Use it on short sorted data, or when you can only move one step at a time.", "O(n) at worst, about half that on average", "O(1)", "Plain linear search reads everything to prove a number is missing. Binary search uses the order far better, and it's the next level."],
    example: [
      frame("The shelf is sorted. Is package 20 here?", [row("Shelf", sorted)]),
      ...[1, 3].map((i) => frame(`${sorted[i]} is less than 20, so 20 could still come.`, [row("Shelf", sorted, { now: [i], off: n(sorted, (k) => k < i) })])),
      frame("Position 4 holds 25.", [row("Shelf", sorted, { now: [4], off: [0, 1, 2, 3] })], ["25 is bigger than 20. What does that prove?", ["20 isn't on the shelf", "20 is further right"], "Everything to the right is even bigger, so there's nowhere left for 20."]),
      frame("Return -1 without reading the last two packages.", [row("Shelf", sorted, { off: [0, 1, 2, 3, 4, 5, 6] })]),
    ],
    asks: [
      pick("choice", "The shelf is [2, 6, 9, 15, 21, 30] and you look for 10. How many packages do you read before stopping?", ["4", "6", "3"], "You read 2, 6, 9 and 15. Since 15 is more than 10, you stop."),
      bug("This should stop early, but it stops too early. Which line is wrong?", "for i in range(len(shelf)):\n    if shelf[i] == target:\n        return i\n    if shelf[i] < target:\n        return -1\nreturn -1", 4, "A smaller value means the target may still come. Stop only when shelf[i] > target."),
      pick("cost", "What is the worst case of this search?", ["O(n), when the target is bigger than everything", "O(1)", "O(log n)"], "If nothing exceeds the target, you walk the entire shelf. Stopping early helps on average, not at worst."),
    ],
    twist: {
      story: "A new delivery brought many packages with the same number. The clerks want to know how many different numbers there are, up to a limit.",
      why: "The order now helps twice. Equal numbers stand side by side, so comparing with the one before is enough, and the first number above the limit ends the walk.",
      task: code({
        fn: "differentUpTo", params: ["shelf", "target"], gives: "count", title: "Count the different numbers", brief: "shelf is sorted, and numbers can repeat. Return how many different numbers on it are at most target. The last test allows few steps, so stop as soon as the rest is too big.", limit: (size) => (size > 100 ? 100 : 30),
        hints: ["In a sorted row, where do equal numbers stand?", "Count a number only if it differs from the one before it.", "As soon as a number is bigger than target, nothing after it counts either."],
        tests: [["A new delivery", [3, 3, 7, 12, 12, 12, 18, 25], 3, 12], ["The limit isn't there", [3, 3, 7, 12], 2, 10], ["All too big", [5, 6], 0, 1], ["All the same", [4, 4, 4], 1, 9], ["Empty shelf", [], 0, 5], ["1,000 packages", Array.from({ length: 1000 }, (_, i) => Math.floor(i / 3)), 10, 9]],
        js: `function differentUpTo(shelf, target) {
  let count = 0, before = null;
  for (let i = 0; i < shelf.length; i++) {
    const v = shelf[i];
    if (v > target) break;
    if (v !== before) count++;
    before = v;
  }
  return count;
}`,
        py: `def differentUpTo(shelf, target):
    count, before = 0, None
    for i in range(len(shelf)):
        value = shelf[i]
        if value > target:
            break
        if value != before:
            count += 1
        before = value
    return count`,
      }),
    },
    task: code({
      fn: "shelfSearch", params: ["shelf", "target"], title: "Stop in time", brief: "shelf is sorted. Return the position of target, or -1. In the last test you must notice early that it can't be there.", limit: (size) => (size > 100 ? 60 : 30),
      hints: ["Compare each value with the target.", "If the value is bigger than the target, return -1 straight away."],
      tests: [["Not on the shelf", sorted, -1, 20], ["On the shelf", sorted, 3, 18], ["Smaller than all", [5, 6], -1, 1], ["Bigger than all", [5, 6], -1, 9], ["1,000 packages", { n: 1000, start: 0, step: 10 }, -1, 95]],
      js: `function shelfSearch(shelf, target) {
  for (let i = 0; i < shelf.length; i++) {
    const v = shelf[i];
    if (v === target) return i;
    if (v > target) return -1;
  }
  return -1;
}`,
      py: `def shelfSearch(shelf, target):
    for i in range(len(shelf)):
        value = shelf[i]
        if value == target:
            return i
        if value > target:
            return -1
    return -1`,
    }),
  }),
];
