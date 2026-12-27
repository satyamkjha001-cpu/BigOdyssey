import type { Task } from "../judge/types";
import { findTrace, halvingTrace, maxTrace, type Algorithm } from "./trace";

export type Strip = { values: (number | string)[]; mark?: number[]; faded?: number[]; caption: string };
export type Card = { title: string; text: string; strip?: Strip };
export type Question = { ask: string; options: string[]; right: number; why: string };
export type Theme = "meadow" | "desert";
export type Boss = { name: string; art: "golem" | "king" | "scorpion"; taunt: string; task: Task };
export type Mission = {
  slug: string;
  theme: Theme;
  story: string;
  boss: Boss;
  /** Everything a normal mission teaches. A kingdom's final battle has only a boss. */
  lesson?: {
    thing: string;
    values: number[];
    exploreGoal: string;
    exploreDone: string;
    cards: Card[];
    quiz: Question[];
    /** "desert" uses the full Search Desert game as the hands-on stage. */
    interact: "steps" | "desert";
    interactGoal: string;
    trace: Algorithm;
    task: Task;
  };
};

const onePass = (size: number) => Math.max(20, size * 3);
const scattered = (size: number) => Array.from({ length: size }, (_, i) => ((i * 37) % 1009) + 1);

const TREASURE = [14, 8, 31, 5, 22, 27, 9, 18];
const TOWERS = [12, 19, 7, 25, 16, 31, 22, 28];
const TOMBS = [3, 8, 12, 19, 24, 31, 40, 52, 67, 71];

export const MISSIONS: Mission[] = [
  {
    slug: "lost-treasure", theme: "meadow",
    story: "A treasure is buried in Stone Field, under the stone marked 27. Nobody remembers which stone that is.",
    lesson: {
      thing: "stone", values: TREASURE,
      exploreGoal: "Walk up to all 8 stones to read them. Some need a jump.",
      exploreDone: "You read all 8 stones. Notice that each has two numbers: its place in the row, and the number carved on it.",
      cards: [
        { title: "An array is a row of boxes", text: "The stones stand side by side with no gaps. An array stores its elements the same way: one after another, in order.", strip: { values: TREASURE, caption: "Eight elements in one array called stones." } },
        { title: "Every box has an index", text: "The index is the position, and it starts at 0. So the first stone is stones[0], and the last of 8 stones is stones[7].", strip: { values: TREASURE, mark: [0, 7], caption: "stones[0] is 14. stones[7] is 18." } },
        { title: "The index is not the value", text: "stones[4] is the value stored at index 4. Mixing up the place and the value is the most common beginner mistake.", strip: { values: TREASURE, mark: [4], caption: "The index is 4. The value is 22." } },
        { title: "Traversal visits each one in turn", text: "The numbers follow no order, so any stone could be the right one. Start at index 0 and move forward one at a time until you find it. In the worst case you look at all of them, which is called O(n)." },
      ],
      quiz: [
        { ask: "An array has 8 elements. What is the index of the last one?", options: ["8", "7", "1"], right: 1, why: "Indexes start at 0, so 8 elements use indexes 0 to 7." },
        { ask: "stones = [14, 8, 31, 5]. What is stones[2]?", options: ["8", "31", "2"], right: 1, why: "Index 0 is 14, index 1 is 8, and index 2 is 31." },
        { ask: "The numbers are in no order. How many might you need to check?", options: ["Only the middle one", "Half of them", "All of them"], right: 2, why: "Without order, a stone tells you nothing about the others, so the last one could be the answer." },
      ],
      interact: "steps", interactGoal: "Find the stone marked 27. Choose which index to visit, just as a loop would.",
      trace: findTrace(TREASURE, 27),
      task: {
        fn: "findTreasure", params: ["stones", "target"], title: "Write the search",
        brief: "Return the index of target in stones. If it isn't there, return -1.",
        starter: "function findTreasure(stones, target) {\n  // Visit every index, starting at 0.\n\n}\n",
        hints: ["You need a loop where i goes from 0 up to, but not including, the number of stones.", "Inside the loop, compare stones[i] with target. If they match, return i.", "Put return -1 after the loop, not inside it. You only know it's missing once every stone is checked."],
        limit: onePass,
        tests: [
          { name: "The field you explored", list: TREASURE, target: 27, expected: 5 },
          { name: "Treasure under the first stone", list: [6, 2, 9], target: 6, expected: 0 },
          { name: "Treasure under the last stone", list: [6, 2, 9, 4], target: 4, expected: 3 },
          { name: "No treasure here", list: [5, 1, 8], target: 7, expected: -1 },
          { name: "An empty field", list: [], target: 1, expected: -1 },
          { name: "200 stones", list: scattered(200), target: 1000, expected: scattered(200).indexOf(1000) },
        ],
        answer: "function findTreasure(stones, target) { for (let i = 0; i < stones.length; i++) { if (stones[i] === target) return i; } return -1; }",
      },
    },
    boss: {
      name: "Pebble Golem", art: "golem", taunt: "You found the first one. Now find the last!",
      task: {
        fn: "lastPosition", params: ["stones", "target"], title: "Find the last match",
        brief: "The same number can now appear more than once. Return the index of the last stone equal to target, or -1 if there is none.",
        starter: "function lastPosition(stones, target) {\n\n}\n", hints: [], limit: onePass,
        tests: [
          { name: "Two matches", list: [4, 7, 4, 9], target: 4, expected: 2 },
          { name: "Only one match", list: [3, 8, 5], target: 8, expected: 1 },
          { name: "All the same", list: [2, 2, 2, 2], target: 2, expected: 3 },
          { name: "No match", list: [1, 2, 3], target: 9, expected: -1 },
          { name: "300 stones", list: Array.from({ length: 300 }, (_, i) => i % 50), target: 7, expected: 257 },
        ],
        answer: "function lastPosition(stones, target) { for (let i = stones.length - 1; i >= 0; i--) { if (stones[i] === target) return i; } return -1; }",
      },
    },
  },
  {
    slug: "tallest-tower", theme: "meadow",
    story: "The king will light a beacon on the tallest tower of Tower Hill. You can only look at one tower at a time.",
    lesson: {
      thing: "tower", values: TOWERS,
      exploreGoal: "Visit all 8 towers and read their heights.",
      exploreDone: "You've seen every height. You probably kept one number in your head as you walked: the tallest so far. That is the whole idea.",
      cards: [
        { title: "Remember one thing, not everything", text: "To find the tallest tower you don't need to remember every height. Keep only the best so far, and compare each new tower with it.", strip: { values: TOWERS, mark: [3], caption: "After index 3, the best so far is 25." } },
        { title: "Start with the first tower", text: "Set best to towers[0], not to 0. If every number were negative, starting at 0 would give an answer that isn't even in the array.", strip: { values: [-5, -2, -9], mark: [1], caption: "The largest here is -2. Starting from 0 would wrongly return 0." } },
        { title: "Update only when it's beaten", text: "If the new tower is taller, it becomes the best. Otherwise nothing changes. After one pass, best is the answer.", strip: { values: TOWERS, mark: [0, 1, 3, 5], caption: "The best changes four times: 12, 19, 25, 31." } },
      ],
      quiz: [
        { ask: "Why start with best = towers[0]?", options: ["It is always the tallest", "It works even if all numbers are negative", "Loops must start at 0"], right: 1, why: "best must begin as a real value from the array, so that any comparison is fair." },
        { ask: "Best so far is 25 and the next tower is 16. What happens?", options: ["best becomes 16", "best stays 25", "best becomes 41"], right: 1, why: "16 doesn't beat 25, so nothing changes." },
        { ask: "How many passes over the array do you need?", options: ["One", "One for every tower", "Two"], right: 0, why: "Each tower is compared once with the best so far, so one pass is enough." },
      ],
      interact: "steps", interactGoal: "Find the tallest tower. Carry only one number with you: the best so far.",
      trace: maxTrace(TOWERS),
      task: {
        fn: "tallest", params: ["towers"], title: "Write the lookout",
        brief: "Return the largest number in towers. There is always at least one tower.",
        starter: "function tallest(towers) {\n  let best = towers[0];\n  // Compare every other tower with best.\n\n  return best;\n}\n",
        hints: ["Loop from index 1, because index 0 is already your best so far.", "If towers[i] is greater than best, set best to towers[i]."],
        limit: onePass,
        tests: [
          { name: "Tower Hill", list: TOWERS, expected: 31 },
          { name: "Tallest comes first", list: [90, 4, 60], expected: 90 },
          { name: "Below sea level", list: [-5, -2, -9], expected: -2 },
          { name: "One tower", list: [42], expected: 42 },
          { name: "300 towers", list: scattered(300), expected: Math.max(...scattered(300)) },
        ],
        answer: "function tallest(towers) { let best = towers[0]; for (let i = 1; i < towers.length; i++) { const t = towers[i]; if (t > best) best = t; } return best; }",
      },
    },
    boss: {
      name: "Tower Golem", art: "golem", taunt: "Anyone can find one champion. Count them all!",
      task: {
        fn: "countRecords", params: ["towers"], title: "Count the record breakers",
        brief: "A record breaker is taller than every tower before it. The first tower always counts. Return how many record breakers there are, or 0 if there are no towers.",
        starter: "function countRecords(towers) {\n\n}\n", hints: [], limit: onePass,
        tests: [
          { name: "Tower Hill", list: TOWERS, expected: 4 },
          { name: "Always rising", list: [1, 2, 3, 4], expected: 4 },
          { name: "Always falling", list: [9, 7, 3], expected: 1 },
          { name: "Equal heights", list: [5, 5, 8, 8], expected: 2 },
          { name: "Below sea level", list: [-8, -9, -3], expected: 2 },
          { name: "No towers", list: [], expected: 0 },
          { name: "400 towers", list: { n: 400, start: 1, step: 1 }, expected: 400 },
        ],
        answer: "function countRecords(towers) { let best = -Infinity, count = 0; for (let i = 0; i < towers.length; i++) { const t = towers[i]; if (t > best) { best = t; count++; } } return count; }",
      },
    },
  },
  {
    slug: "stone-king", theme: "meadow",
    story: "The Stone King guards the road to Search Desert. He only yields to someone who can walk the array and remember the best at the same time.",
    boss: {
      name: "The Stone King", art: "king", taunt: "Show me where my tallest tower stands, not how tall it is!",
      task: {
        fn: "tallestPosition", params: ["towers"], title: "Find where the tallest stands",
        brief: "Return the index of the tallest tower. If several are equally tall, return the first of them. If there are no towers, return -1.",
        starter: "function tallestPosition(towers) {\n\n}\n", hints: [], limit: onePass,
        tests: [
          { name: "The royal towers", list: TOWERS, expected: 5 },
          { name: "Tallest comes first", list: [50, 20, 30], expected: 0 },
          { name: "Twin towers", list: [3, 9, 9, 1], expected: 1 },
          { name: "Below sea level", list: [-7, -3, -4], expected: 1 },
          { name: "No towers", list: [], expected: -1 },
          { name: "500 towers", list: scattered(500), expected: scattered(500).indexOf(Math.max(...scattered(500))) },
        ],
        answer: "function tallestPosition(towers) { let at = -1, best = -Infinity; for (let i = 0; i < towers.length; i++) { const t = towers[i]; if (t > best) { best = t; at = i; } } return at; }",
      },
    },
  },
  {
    slug: "scroll-of-halves", theme: "desert",
    story: "A scroll lies in one of a thousand sealed tombs, and night is coming. Checking them one by one would take too long.",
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
  },
];

export const findContent = (slug: string) => MISSIONS.find((x) => x.slug === slug);
