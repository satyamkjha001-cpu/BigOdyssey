// The mission "The Lost Treasure".
import { findTrace } from "@/game/lessons/trace";
import { code } from "./quests/make";
import { TREASURE, onePass, scattered } from "./numbers";
import type { Mission } from "./types";

export const lostTreasure: Mission = {
  slug: "lost-treasure", theme: "meadow",
  story: "A treasure is buried in Stone Field, under the stone marked 27. Nobody remembers which stone that is.",
  tale: { scene: "Eight numbered stones stand in a row, and Isolde's note names the number carved above her first treasure.", problem: "The stones follow no pattern, and the note doesn't say which position to dig at.", goal: "Find the position of the stone that carries the number on the note.", stakes: "Digging takes all day. One wrong hole and the tide takes the boat, and your way home with it." },
  idea: { name: "Traversal", what: "Visit every position in turn, from index 0 to the last, and stop when you find what you need.", when: "Use it when the data has no order you can rely on, or when every element matters.", time: "O(n): up to one look per element", space: "O(1): just the current index", versus: "Binary search is far faster, but only works on sorted data. On a scattered row, nothing beats one honest pass." },
  lesson: {
    thing: "stone", values: TREASURE,
    treasure: TREASURE.indexOf(27),
    exploreGoal: "Find the stone marked 27.",
    exploreDone: "You found it: the stone at index 5 is marked 27. So every stone has two numbers: its place in the row, and the number carved on it.",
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
  twist: {
    story: "Under the first treasure lies a note: the thieves hid more than one, and every hiding place carries the same number.",
    why: "Finding a match no longer ends the search. Returning early would miss the others, so the loop has to run to the end and count.",
    task: code({
      fn: "countTreasures", params: ["stones", "target"], gives: "count", title: "Count the hiding places", brief: "The same number can appear many times. Return how many stones are equal to target, or 0 if there are none.",
      hints: ["What would be lost if you returned at the first match?", "Start a count at 0 before the loop, and add 1 for each match."],
      tests: [["Three hiding places", [14, 27, 31, 27, 22, 27], 3, 27], ["Only the last stone", [3, 8, 5], 1, 5], ["All the same", [2, 2, 2, 2], 4, 2], ["No match", [1, 2, 3], 0, 9], ["No stones", [], 0, 4], ["300 stones", Array.from({ length: 300 }, (_, i) => i % 50), 6, 7]],
      js: `function countTreasures(stones, target) {
  let count = 0;
  for (let i = 0; i < stones.length; i++) {
    if (stones[i] === target) count++;
  }
  return count;
}`,
      py: `def countTreasures(stones, target):
    count = 0
    for stone in stones:
        if stone == target:
            count += 1
    return count`,
    }),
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
};
