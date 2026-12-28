// The mission "First and Last Oasis".
import { firstTrace } from "@/game/lessons/search-traces";
import { WELLS } from "./numbers";
import { code } from "./quests/make";
import type { Mission } from "./types";

export const firstAndLast: Mission = {
  slug: "first-and-last", theme: "desert",
  story: "The wells are marked with their depth, from shallow to deep. Several share the depth 22, and only the first of those holds clean water.",
  tale: { scene: "Wells along the caravan road are listed by depth, and many share the same depth.", problem: "The guide needs the first well of a certain depth, but an ordinary search stops at any match.", goal: "Find the first position where the depth appears.", stakes: "The caravan drinks at the first well it can use. Send it too far and the animals won't make it." },
  idea: { name: "Boundary search", what: "Binary search that remembers a match and keeps looking to one side.", when: "Use it on sorted data with repeats, to find where a value starts or ends, or how often it appears.", time: "O(log n)", space: "O(1)", versus: "Finding any match and then walking left also works, but if every well has the same depth that walk is O(n)." },
  lesson: {
    thing: "stone", values: WELLS,
    exploreGoal: "Read all 10 depth stones, and notice the numbers that repeat.",
    exploreDone: "Four wells share the depth 22. A plain binary search would stop at any one of them, and you need the first.",
    cards: [
      { title: "A match isn't always the answer", text: "Binary search stops at the first match it happens to open. When numbers repeat, that can be any of them.", strip: { values: WELLS, mark: [4], caption: "The middle, index 4, holds 22. But the first 22 is at index 3." } },
      { title: "Remember it and keep going", text: "When you find a match, save its index in first. Then search the left side as if the match was too big. If a better one is there, it replaces the saved one.", strip: { values: WELLS, mark: [4], faded: [5, 6, 7, 8, 9], caption: "Index 4 is saved. Only indexes 0 to 3 can beat it." } },
      { title: "The last one is a mirror image", text: "For the last match, save the index and search the right side instead. Everything else stays the same." },
      { title: "Still only a few looks", text: "Walking left from a match could take a million steps if all the numbers are equal. Halving still needs about 20. That is O(log n)." },
    ],
    quiz: [
      { ask: "You open a well and it matches. What should you do?", options: ["Return its index", "Save its index and search left", "Walk left one by one"], right: 1, why: "An earlier match may exist. Saving and halving finds it without walking." },
      { ask: "wells = [5, 8, 8, 8, 9]. Where is the first 8?", options: ["Index 1", "Index 2", "Index 3"], right: 0, why: "Indexes 1, 2 and 3 all hold 8, and 1 comes first." },
      { ask: "The search ends and first is still -1. What does that mean?", options: ["The first match is at index 0", "The loop stopped too early", "The number isn't there"], right: 2, why: "first only changes when a match is opened, so nothing matched." },
    ],
    interact: "steps", interactGoal: "Find the first stone marked 22. Always open the middle of what is left.",
    trace: firstTrace(WELLS, 22),
    task: {
      fn: "firstWell", params: ["wells", "target"], title: "Find the first match",
      brief: "wells is sorted from smallest to largest, and numbers can repeat. Return the index of the first one equal to target, or -1 if there is none. You may read at most 1,000 numbers.",
      starter: "function firstWell(wells, target) {\n  let first = -1;\n  // Halve the range. When you find a match, save it and look left.\n\n  return first;\n}\n",
      hints: ["Begin with an ordinary binary search: lo, hi, and a loop while lo <= hi.", "When wells[mid] equals target, set first = mid instead of returning.", "If wells[mid] is less than target, set lo = mid + 1. In every other case, a match included, set hi = mid - 1."],
      limit: () => 1000,
      tests: [
        { name: "The wells you explored", list: WELLS, target: 22, expected: 3 },
        { name: "Two at the end", list: [2, 4, 9, 9], target: 9, expected: 2 },
        { name: "Two after one", list: [1, 2, 2], target: 2, expected: 1 },
        { name: "All the same", list: [5, 5, 5, 5], target: 5, expected: 0 },
        { name: "No such depth", list: [2, 4, 8], target: 5, expected: -1 },
        { name: "A million equal wells", list: { n: 1_000_000, start: 7, step: 0 }, target: 7, expected: 0 },
      ],
      answer: "function firstWell(w, x) { let lo = 0, hi = w.length - 1, first = -1; while (lo <= hi) { const m = Math.floor((lo + hi) / 2), v = w[m]; if (v === x) first = m; if (v < x) lo = m + 1; else hi = m - 1; } return first; }",
    },
  },
  twist: {
    story: "The first well of that depth is empty by now. The caravan moves on to the last one that has it.",
    why: "A match is still not the end, but now a better one can only lie to the right. So the match and the smaller numbers go together, and only bigger numbers send you left.",
    task: code({
      fn: "lastWell", params: ["wells", "target"], title: "Find the last match", brief: "wells is sorted from smallest to largest, and numbers can repeat. Return the index of the last one equal to target, or -1 if there is none. You may read at most 1,000 numbers.", limit: () => 1000,
      hints: ["After a match, on which side can a later one lie?", "Save the match, then continue to the right of it.", "Walking right from a match one by one is too slow when a million wells are equal."],
      tests: [["The wells you explored", WELLS, 6, 22], ["Two at the start", [2, 2, 4, 9], 1, 2], ["Two before one", [1, 1, 2], 1, 1], ["All the same", [5, 5, 5, 5], 3, 5], ["No such depth", [2, 4, 8], -1, 5], ["No wells", [], -1, 5], ["A million equal wells", { n: 1_000_000, start: 7, step: 0 }, 999_999, 7]],
      js: `function lastWell(wells, target) {
  let lo = 0, hi = wells.length - 1, last = -1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2), v = wells[mid];
    if (v === target) last = mid;
    if (v <= target) lo = mid + 1;
    else hi = mid - 1;
  }
  return last;
}`,
      py: `def lastWell(wells, target):
    lo, hi, last = 0, len(wells) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        value = wells[mid]
        if value == target:
            last = mid
        if value <= target:
            lo = mid + 1
        else:
            hi = mid - 1
    return last`,
    }),
  },
  boss: {
    name: "Bandaged Guard", art: "mummy", taunt: "You found where they begin. But how many are there?",
    task: {
      fn: "countWells", params: ["wells", "target"], gives: "count", title: "Count the matches",
      brief: "wells is sorted, and numbers can repeat. Return how many are equal to target, or 0 if there are none. You may read at most 1,000 numbers.",
      starter: "function countWells(wells, target) {\n\n}\n", hints: [], limit: () => 1000,
      tests: [
        { name: "The wells you explored", list: WELLS, target: 22, expected: 4 },
        { name: "Only one", list: [1, 2, 3], target: 2, expected: 1 },
        { name: "None at all", list: [2, 4, 8], target: 5, expected: 0 },
        { name: "No wells", list: [], target: 5, expected: 0 },
        { name: "All the same", list: [6, 6, 6], target: 6, expected: 3 },
        { name: "A million equal wells", list: { n: 1_000_000, start: 7, step: 0 }, target: 7, expected: 1_000_000 },
      ],
      answer: "function countWells(w, x) { const start = (y) => { let lo = 0, hi = w.length; while (lo < hi) { const m = Math.floor((lo + hi) / 2); if (w[m] < y) lo = m + 1; else hi = m; } return lo; }; return start(x + 1) - start(x); }",
    },
  },
};
