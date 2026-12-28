// The mission "The Scroll of Halves".
import { halvingTrace } from "@/game/lessons/trace";
import { TOMBS } from "./numbers";
import { code } from "./quests/make";
import type { Mission } from "./types";

export const scrollOfHalves: Mission = {
  slug: "scroll-of-halves", theme: "desert",
  story: "A scroll lies in one of a thousand sealed tombs, and night is coming. Checking them one by one would take too long.",
  tale: { scene: "A healer needs a scroll that lies in one of a thousand sealed tombs. The tombs are numbered in rising order.", problem: "Each torch opens one tomb, you hold ten torches, and night is coming.", goal: "Find the tomb with the right number before the torches run out.", stakes: "The cure is written on that scroll, and the healer's village can't wait for another day." },
  idea: { name: "Binary search", what: "Look in the middle of what is left, then throw away the half that can't hold the target.", when: "Use it when the data is sorted and you can jump to any position.", time: "O(log n): 20 looks for a million", space: "O(1): two borders and a middle", versus: "Linear search needs no order, but takes up to a million looks for a million tombs. If the data isn't sorted, sorting it only pays off when you search many times." },
  lesson: {
    thing: "tomb", values: TOMBS,
    exploreGoal: "Walk past all 10 tombs and read their numbers. Look for a pattern.",
    exploreDone: "Did you see it? The numbers only grow from left to right. This array is sorted, and that changes everything.",
    cards: [
      { title: "Order gives you information", text: "In Stone Field, one stone told you nothing about the others. Here the tombs are sorted. If a tomb holds 24 and you need 67, everything to its left is too small as well.", strip: { values: TOMBS, mark: [4], faded: [0, 1, 2, 3], caption: "24 is too small, so indexes 0 to 4 are all ruled out." } },
      { title: "Open the middle", text: "The middle tomb removes half of what's left, whichever way the answer goes. Open one near the edge and you might remove almost nothing." },
      { title: "Track the range with lo and hi", text: "lo and hi mark the first and last tomb still possible. Too small? Move lo to mid + 1. Too big? Move hi to mid - 1. If lo passes hi, the target isn't there.", strip: { values: TOMBS, mark: [7], faded: [0, 1, 2, 3, 4], caption: "lo is 5 and hi is 9, so the next middle is index 7." } },
      { title: "Halving is astonishingly fast", text: "1,000 tombs need at most 10 looks. A million need at most 20. This is called O(log n), and the method is binary search. It only works on sorted data." },
    ],
    quiz: [
      { ask: "What must be true before you can use binary search?", options: ["The array is short", "The array is sorted", "There are no negative numbers"], right: 1, why: "Without order, the middle tells you nothing about either side." },
      { ask: "lo is 5, hi is 9, and the middle value is too small. What is the new lo?", options: ["7", "8", "6"], right: 1, why: "The middle is index 7. It's ruled out too, so lo moves to 8." },
      { ask: "About how many looks do a million sorted tombs need?", options: ["20", "1,000", "500,000"], right: 0, why: "Halving a million about 20 times leaves a single tomb." },
    ],
    interact: "desert", interactGoal: "",
    trace: halvingTrace(TOMBS, 67),
    task: {
      fn: "findScroll", params: ["tombs", "target"], title: "Write the search",
      brief: "tombs is sorted from smallest to largest. Return the index of target, or -1 if it isn't there. You may open at most 1,000 tombs, and the last desert has a million.",
      starter: "function findScroll(tombs, target) {\n  // This checks one by one. Run it and see how far it gets.\n  for (let i = 0; i < tombs.length; i++) {\n    if (tombs[i] === target) return i;\n  }\n  return -1;\n}\n",
      hints: ["Start with lo at 0 and hi at the last index, and loop while lo <= hi.", "The middle is (lo + hi) / 2, rounded down to a whole number. If tombs[mid] is the target, return mid.", "If tombs[mid] is less than target, set lo = mid + 1. Otherwise set hi = mid - 1."],
      limit: () => 1000,
      tests: [
        { name: "The valley you explored", list: TOMBS, target: 67, expected: 8 },
        { name: "Scroll in the first tomb", list: [2, 5, 9], target: 2, expected: 0 },
        { name: "Scroll in the last tomb", list: { n: 500, start: 10, step: 3 }, target: 1507, expected: 499 },
        { name: "No such scroll", list: [2, 4, 6, 8], target: 5, expected: -1 },
        { name: "A million tombs", list: { n: 1_000_000, start: 7, step: 3 }, target: 2_296_309, expected: 765_434 },
      ],
      answer: "function findScroll(t, x) { let lo = 0, hi = t.length - 1; while (lo <= hi) { const m = Math.floor((lo + hi) / 2); if (t[m] === x) return m; if (t[m] < x) lo = m + 1; else hi = m - 1; } return -1; }",
    },
  },
  twist: {
    story: "In the next valley the tombs are numbered 0, 1, 2 and so on, in order. But the builders skipped one number, and that is the hidden tomb.",
    why: "There is no target to compare with. You compare each number with its own position: as long as they agree, the gap lies further right.",
    time: "O(log n): every look rules out half", space: "O(1): two positions",
    task: code({
      fn: "skippedTomb", params: ["tombs"], gives: "amount", title: "Find the skipped number", brief: "tombs holds the numbers 0, 1, 2 and so on in rising order, with exactly one left out. Return the number that was left out. It can also be the one that would come after the last. You may open at most 40 tombs.", limit: () => 40,
      hints: ["What is tombs[5] if nothing was skipped before it? And if something was?", "If tombs[mid] equals mid, nothing is missing up to there. Look further right.", "If it doesn't, the gap is at mid or to the left of it."],
      tests: [["A short valley", [0, 1, 2, 4, 5], 3], ["Zero was skipped", [1, 2, 3], 0], ["The one after the last", [0, 1, 2], 3], ["One tomb", [0], 1], ["1,000 tombs", Array.from({ length: 1000 }, (_, i) => (i < 642 ? i : i + 1)), 642]],
      js: `function skippedTomb(tombs) {
  let lo = 0, hi = tombs.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (tombs[mid] === mid) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
      py: `def skippedTomb(tombs):
    lo, hi = 0, len(tombs)
    while lo < hi:
        mid = (lo + hi) // 2
        if tombs[mid] == mid:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    }),
  },
  boss: {
    name: "Sand Scorpion", art: "scorpion", taunt: "What if your number was never buried here at all?",
    task: {
      fn: "firstAtLeast", params: ["tombs", "target"], title: "Find where it would belong",
      brief: "tombs is sorted. Return the index of the first number that is at least target. If every number is smaller, return the number of tombs.",
      starter: "function firstAtLeast(tombs, target) {\n\n}\n", hints: [], limit: () => 1000,
      tests: [
        { name: "Exact match", list: [3, 8, 12, 19], target: 12, expected: 2 },
        { name: "Between two numbers", list: [3, 8, 12, 19], target: 9, expected: 2 },
        { name: "Smaller than all", list: [5, 6, 7], target: 1, expected: 0 },
        { name: "Bigger than all", list: [5, 6, 7], target: 100, expected: 3 },
        { name: "Repeated numbers", list: [1, 4, 4, 4, 9], target: 4, expected: 1 },
        { name: "A million tombs", list: { n: 1_000_000, start: 0, step: 2 }, target: 1_333_333, expected: 666_667 },
      ],
      answer: "function firstAtLeast(t, x) { let lo = 0, hi = t.length; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (t[m] < x) lo = m + 1; else hi = m; } return lo; }",
    },
  },
};
