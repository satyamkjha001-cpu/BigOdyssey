// Search Desert: the Dark Guardian and its numbered chests.
import { bug, order, pick } from "@/game/lessons/asks";
import { across, choice, click, film, pitch, row, type Input } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list, target = 0 }: Input) {
  const f = film();
  let lo = 0, hi = list.length - 1, found = -1;
  const open = new Set<number>();
  const show = (mid = -1) => ({
    items: row(list, { art: "chest", y: 26, shut: (k) => !open.has(k), tone: (k) => (k === mid ? "now" : k === found ? "hold" : k < lo || k > hi ? "off" : undefined), tag: (k) => (k === mid ? "middle" : k === found ? "best" : k === lo && k === hi ? "low, high" : k === lo ? "low" : k === hi ? "high" : undefined) }),
    zones: lo <= hi ? [{ id: "z", x: across(lo, list.length) - pitch(list.length) / 2, y: 14, w: (hi - lo + 1) * pitch(list.length), h: 25, label: `${hi - lo + 1} still possible`, tone: "hold" as const }] : [],
    words: [{ id: "t", x: 50, y: 5, text: `Wanted: the first chest numbered ${target} or more`, tone: "hold" as const }],
  });
  const facts = (): [string, string | number][] => [["low", lo], ["high", hi], ["best", found < 0 ? "none" : found]];
  const middle = () => lo <= hi ? click("Which chest should be opened next?", [`i${(lo + hi) >> 1}`], `Take the middle of low and high: (${lo} + ${hi}) / 2, rounded down, is ${(lo + hi) >> 1}. Any other chest could rule out less.`) : undefined;
  f.shot(`${list.length} shut chests, sorted from small to large. Any of them could be the one.`, show(), 0, { facts: facts(), ask: middle() });
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, v = list[mid], big = v >= target;
    open.add(mid);
    f.tick();
    f.shot(`Open the middle chest, ${mid}. It holds ${v}.`, show(mid), 2, { facts: facts(), ask: choice(`Chest ${mid} holds ${v}, and we want ${target} or more. What now?`, big ? ["Keep it as the best, and look to its left", "Look to its right", "Stop: this must be the first"] : ["Drop it and everything to its left", "Drop everything to its right", "Keep it as the best"], big ? `${v} is large enough, but a smaller chest further left might be too. Keep ${mid} and go left.` : `${v} is too small. The chests are sorted, so everything left of it is too small as well.`) });
    if (big) { found = mid; hi = mid - 1; } else lo = mid + 1;
    f.shot(big ? `${v} is large enough. Remember chest ${mid}, then see if there's an earlier one.` : `${v} is too small, and so is every chest to its left. They're out.`, show(), big ? 3 : 4, { facts: facts(), ask: middle() });
  }
  const looks = open.size;
  f.shot(found < 0 ? `Low has passed high. No chest is large enough, so the answer is -1.` : `Low has passed high. Chest ${found} is the first one, found with ${looks} of ${list.length} chests opened.`, { items: row(list, { art: "chest", y: 26, shut: (k) => !open.has(k), tone: (k) => (k === found ? "good" : "off"), tag: (k) => (k === found ? "answer" : undefined) }) }, 5, { facts: facts(), result: found });
  return f.steps;
}

export const darkGuardian: Battle = {
  slug: "dark-guardian", land: "search-desert", name: "The Dark Guardian", title: "Keeper of the sealed chests", art: "dark-guardian",
  defence: { name: "Seal of a Thousand Chests", shape: "ring", colour: 0xffb84a },
  story: ["Under the last dune, the Dark Guardian hides the Sun Seal in one chest among a thousand.", "The chests are sorted by number. Every chest you open costs torchlight, and it is nearly gone."],
  taunt: "Open them one by one, little torch. You'll be dust before the tenth row!",
  goal: "Find the first chest numbered at least as high as the target, opening as few as you can.",
  understand: {
    problem: "The chests stand in order, from the smallest number to the largest. The seal lies in the first chest whose number is the target or more.",
    input: "chests: sorted numbers. target: the number you want", output: "The index of the first chest with target or more", limits: ["If every chest is too small, return -1.", "Numbers may repeat. The first one counts.", "There can be a thousand chests, but you may open only a few."],
    example: "For chests 3, 8, 12, 19 and target 10, the answer is 2: 12 is the first number that is at least 10.",
    asks: [pick("predict", "The chests are 5, 9, 9, 14 and the target is 9. Which index?", ["1", "2", "9"], "Two chests hold 9. The first of them is at index 1.")],
  },
  sample: { list: [3, 8, 12, 19, 24, 31, 40, 52, 67, 71], target: 35 }, drill: { list: [2, 6, 11, 11, 15, 23, 28, 34, 47], target: 11 },
  plan: ["Set low to the first chest and high to the last", "While low hasn't passed high:", "Open the chest in the middle", "Large enough? Remember it and move high left", "Too small? Move low right", "Return the chest you remember, or -1"],
  run,
  look: ({ list, target }, path) => { const s = new Set(path), last = path.at(-1); return { items: row(list, { art: "chest", y: 26, shut: (k) => !s.has(k), tone: (k) => (k === last ? "now" : s.has(k) ? "hold" : undefined) }), words: [{ id: "t", x: 50, y: 5, text: `Wanted: ${target} or more`, tone: "hold" }] }; },
  why: "The chests are sorted. So one look at the middle tells you about half of them at once, and ten looks are enough for a thousand chests.",
  choose: pick("world", "Which fact makes halving possible here?", ["The chests are sorted", "The numbers are all different", "There are many chests"], "Because they're sorted, a number that is too small proves that everything before it is too small. Unsorted chests would tell you nothing about their neighbours."),
  practice: [
    bug("The Guardian wrote this himself. It never ends. Which line is wrong?", "while low <= high:\n    middle = (low + high) // 2\n    if chests[middle] >= target:\n        best = middle\n        high = middle - 1\n    else:\n        low = middle\nreturn best", 7, "When the middle chest is too small, it's ruled out too. low has to become middle + 1. Otherwise the same chest is opened for ever."),
    order("Arrange one round of the search.", ["Check that low hasn't passed high", "Open the chest halfway between them", "Compare its number with the target", "Move low or high past the middle"], "You can only move a boundary after you've compared, and only compare after you've opened a chest."),
  ],
  task: code({
    fn: "chestFor", params: ["chests", "target"], title: "Open the right chest", brief: "chests is sorted from small to large. Return the index of the first chest whose number is target or more, or -1 if there is none. You may open only a few chests.",
    limit: () => 24, hints: ["Keep low, high and best. Start best at -1.", "If chests[middle] is large enough, save middle in best and carry on to the left.", "Always move past the middle: high = middle - 1 or low = middle + 1. Stop when low is greater than high."],
    tests: [["The chest between", [3, 8, 12, 19, 24, 31, 40, 52, 67, 71], 6, 35], ["Exactly there", [3, 8, 12, 19], 2, 12], ["Equal chests", [2, 9, 9, 9, 9, 15], 1, 9], ["The very first", [5, 6, 7], 0, 1], ["All too small", [5, 6, 7], -1, 8], ["No chests", [], -1, 3], ["1,000 chests", { n: 1000, start: 4, step: 3 }, 666, 2001]],
    js: "function chestFor(chests, target) {\n  let low = 0, high = chests.length - 1, best = -1;\n  while (low <= high) {\n    const middle = Math.floor((low + high) / 2);\n    if (chests[middle] >= target) {\n      best = middle;\n      high = middle - 1;\n    } else {\n      low = middle + 1;\n    }\n  }\n  return best;\n}",
    py: "def chestFor(chests, target):\n    low, high, best = 0, len(chests) - 1, -1\n    while low <= high:\n        middle = (low + high) // 2\n        if chests[middle] >= target:\n            best = middle\n            high = middle - 1\n        else:\n            low = middle + 1\n    return best",
  }),
  ways: [
    { name: "One by one", how: "Open the chests from the left.", steps: (n) => n, time: "O(n)", space: "O(1)" },
    { name: "Halving", how: "Open the middle chest and drop half.", steps: (n) => Math.floor(Math.log2(n)) + 1, time: "O(log n)", space: "O(1)" },
  ],
  edge: pick("choice", "The target is larger than every number. What should happen?", ["low moves past the end and best is still -1", "It returns the last chest", "It opens every chest to be sure"], "Every middle chest is too small, so best never changes. That is why it starts at -1."),
  costs: [pick("cost", "How many chests does halving open among a million?", ["About 20", "About 1,000", "Half a million"], "Halving a million twenty times leaves one. That is what O(log n) means."), pick("faster", "The chests are shuffled. Is it worth sorting them first for one single search?", ["No, one walk is O(n) and sorting costs more", "Yes, halving is always faster", "It makes no difference"], "Sorting takes O(n log n). It pays off only when you search the same chests many times.")],
  lines: { hit: ["Half my chests, gone in one look!", "You listen to the numbers.", "The dark is thinner now."], miss: ["You left good chests in the sand. Which side did that number rule out?", "Closer to the edge isn't closer to the answer."], fail: "Your light went out in my vault. Follow its path and see where it turned.", beaten: "Ten looks. In a thousand years, nobody needed only ten.", restored: "The seal over the vault breaks, and sunlight falls on every chest." },
  concepts: ["Binary search", "Boundaries", "First occurrence", "Logarithmic time"],
  revise: { concept: "sorted-shelves", choice: "sorted-shelves", steps: "scroll-of-halves", code: "scroll-of-halves", edge: "first-footprint", cost: "scroll-of-halves" },
};
