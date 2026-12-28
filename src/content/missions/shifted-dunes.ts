// The mission "The Shifted Dunes".
import { turnedTrace } from "@/game/lessons/search-traces";
import { DUNES } from "./numbers";
import { code } from "./quests/make";
import type { Mission } from "./types";

export const shiftedDunes: Mission = {
  slug: "shifted-dunes", theme: "desert",
  story: "The stones stood in order until a storm carried the front of the row to the back. A map lies under the stone marked 13.",
  tale: { scene: "A sandstorm cut a sorted row of marker stones in two and swapped the parts.", problem: "The row still rises, except at one hidden break, so ordinary binary search takes wrong turns.", goal: "Find the target stone without checking every one.", stakes: "The stone marks the only safe path between the dunes, and the next storm is already on the horizon." },
  idea: { name: "Search in a rotated array", what: "At every middle, one half is still in order. Decide whether the target fits there, and drop the other half if so.", when: "Use it when sorted data was cut once and rotated, as in a log that wraps around.", time: "O(log n)", space: "O(1)", versus: "A linear scan ignores the break entirely but costs O(n). Finding the break first and then searching one part is also O(log n), in two passes." },
  lesson: {
    thing: "stone", values: DUNES,
    exploreGoal: "Read all 10 stones, and look for the place where the order breaks.",
    exploreDone: "The numbers rise from 41 to 88, drop to 6, then rise again. The row was cut once and its two parts changed places.",
    cards: [
      { title: "Sorted, then turned", text: "Take a sorted row, cut it once, and swap the two parts. This is called a rotated array. It has one break, where a big number is followed by a small one.", strip: { values: DUNES, mark: [4, 5], caption: "The break is between index 4 and index 5." } },
      { title: "One half is always in order", text: "Open the middle. The break can only be on one side of it, so the other side must be sorted. If dunes[lo] <= dunes[mid], the left half is the sorted one.", strip: { values: DUNES, mark: [0, 4], caption: "41 is less than 88, so indexes 0 to 4 are in order." } },
      { title: "Ask the sorted half", text: "In a sorted half you only need its two ends. If the target lies between them, search there. If not, it can only be in the other half.", strip: { values: DUNES, faded: [0, 1, 2, 3, 4], caption: "13 is not between 41 and 88, so the whole left half is out." } },
      { title: "Half is gone every time", text: "Each look still removes half of what's left. A million stones need about 20 rounds, even though the row isn't fully sorted. That is O(log n)." },
    ],
    quiz: [
      { ask: "Which of these is a sorted row that was turned?", options: ["[7, 9, 1, 4]", "[7, 1, 9, 4]", "[9, 7, 4, 1]"], right: 0, why: "[1, 4, 7, 9] cut in the middle and swapped gives [7, 9, 1, 4]. It has only one break." },
      { ask: "dunes[lo] is 30 and dunes[mid] is 12. Which half is surely in order?", options: ["The left half", "The right half", "Neither"], right: 1, why: "The numbers fell between lo and mid, so the break is on the left. The right half has no break." },
      { ask: "The left half runs from 20 to 45 and you need 50. Where do you look?", options: ["The left half", "Both halves", "The right half"], right: 2, why: "50 isn't between 20 and 45, so it can't be on the left." },
    ],
    interact: "steps", interactGoal: "Find the stone marked 13. Open the middle of what is left, and ask the half that is in order.",
    trace: turnedTrace(DUNES, 13),
    task: {
      fn: "findDune", params: ["dunes", "target"], title: "Search the turned row",
      brief: "dunes was sorted, then turned: some numbers from the front were moved to the back. No number repeats. Return the index of target, or -1 if it isn't there. You may read at most 1,000 numbers.",
      starter: "function findDune(dunes, target) {\n  let lo = 0, hi = dunes.length - 1;\n  // Open the middle, then decide which half is in order.\n\n  return -1;\n}\n",
      hints: ["Loop while lo <= hi and open the middle. If it holds the target, return its index.", "If dunes[lo] <= dunes[mid], the left half is in order. Otherwise the right half is.", "Is the target between the two ends of the ordered half? Then keep that half. If not, keep the other one."],
      limit: () => 1000,
      tests: [
        { name: "The dunes you explored", list: DUNES, target: 13, expected: 6 },
        { name: "Two stones", list: [3, 1], target: 1, expected: 1 },
        { name: "Under the last stone", list: [60, 5, 12, 20, 33], target: 33, expected: 4 },
        { name: "Never turned", list: [2, 5, 9, 14], target: 5, expected: 1 },
        { name: "No such stone", list: [7, 9, 1, 4], target: 5, expected: -1 },
        { name: "A million stones", list: { n: 1_000_000, start: 5, step: 3, turn: 400_000 }, target: 450_005, expected: 750_000 },
      ],
      answer: "function findDune(d, x) { let lo = 0, hi = d.length - 1; while (lo <= hi) { const m = Math.floor((lo + hi) / 2), v = d[m]; if (v === x) return m; if (d[lo] <= v) { if (d[lo] <= x && x < v) hi = m - 1; else lo = m + 1; } else { if (v < x && x <= d[hi]) lo = m + 1; else hi = m - 1; } } return -1; }",
    },
  },
  twist: {
    story: "The next storm piles the stones into one great dune. They rise up to a single peak, and fall after it. The map now lies under the peak.",
    why: "Neither half is sorted for certain, and there is no target. But one look at two neighbours tells whether you stand on the way up or on the way down.",
    time: "O(log n): every look rules out half", space: "O(1): two positions",
    task: code({
      fn: "highestDune", params: ["dunes"], title: "Find the peak", brief: "The numbers in dunes rise up to one highest number and fall after it. The peak can also be the first or the last. Two neighbours are never equal, and there is at least one number. Return the index of the highest. You may read at most 40 numbers.", limit: () => 40,
      hints: ["Look at dunes[mid] and dunes[mid + 1]. What does it mean if the second is higher?", "If it still rises, the peak lies to the right of mid. If it falls, the peak is mid or to the left of it.", "Stop when only one position is left."],
      tests: [["One great dune", [6, 13, 27, 41, 34, 19], 3], ["Only rising", [1, 4, 9], 2], ["Only falling", [8, 5, 2], 0], ["One stone", [7], 0], ["The peak comes second", [3, 90, 60, 20, 10, 5], 1], ["1,000 stones", Array.from({ length: 1000 }, (_, i) => (i <= 637 ? i * 5 : 637 * 5 - (i - 637) * 3)), 637]],
      js: `function highestDune(dunes) {
  let lo = 0, hi = dunes.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (dunes[mid] < dunes[mid + 1]) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}`,
      py: `def highestDune(dunes):
    lo, hi = 0, len(dunes) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if dunes[mid] < dunes[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
    }),
  },
  boss: {
    name: "Dune Cobra", art: "cobra", taunt: "I coiled this row myself. Show me where I broke it!",
    task: {
      fn: "findBreak", params: ["dunes"], title: "Find where the row was cut",
      brief: "dunes was sorted, then turned. No number repeats, and there is at least one. Return the index of the smallest number. If the row was never turned, that is 0. You may read at most 1,000 numbers.",
      starter: "function findBreak(dunes) {\n\n}\n", hints: [], limit: () => 1000,
      tests: [
        { name: "The dunes you explored", list: DUNES, expected: 5 },
        { name: "Never turned", list: [1, 2, 3, 4], expected: 0 },
        { name: "Two stones", list: [2, 1], expected: 1 },
        { name: "One stone", list: [9], expected: 0 },
        { name: "Smallest comes last", list: [5, 6, 7, 1], expected: 3 },
        { name: "A million stones", list: { n: 1_000_000, start: 5, step: 3, turn: 400_000 }, expected: 600_000 },
      ],
      answer: "function findBreak(d) { let lo = 0, hi = d.length - 1; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (d[m] > d[hi]) lo = m + 1; else hi = m; } return lo; }",
    },
  },
};
