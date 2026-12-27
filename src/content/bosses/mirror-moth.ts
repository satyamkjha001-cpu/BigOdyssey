// String Woods: the Mirror Moth, who spoils one letter.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, film, row, seen, type Input } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

export const letter = (v: number) => String.fromCharCode(64 + v);

function run({ list }: Input) {
  const f = film(), n = list.length;
  let torn = -1;
  const show = (l: number, r: number, bad = false) => ({
    items: row(list, { art: "leaf", y: 27, label: letter, tone: (k) => (k === torn ? "off" : k === l || k === r ? (bad ? "hold" : "now") : k < l || k > r ? "good" : undefined), tag: (k) => (k === l && k === r ? "left, right" : k === l ? "left" : k === r ? "right" : k === torn ? "torn out" : undefined) }),
    links: l < r ? [{ id: "pair", a: `i${l}`, b: `i${r}`, tone: bad ? "hold" as const : "now" as const, bend: 12 }] : [],
  });
  const ask = (l: number, r: number) => l < r ? choice(`Left is ${letter(list[l])} and right is ${letter(list[r])}. What now?`, list[l] === list[r] ? ["Move both one step inwards", "Tear out the left letter", "Say it isn't a mirror"] : torn < 0 ? ["Try again without one of the two", "Move both one step inwards", "Tear out both letters"] : ["Give up this try: a second letter is wrong", "Move both one step inwards", "Tear out another one"],
    list[l] === list[r] ? "They match, so this pair is fine. Look at the next pair, further in." : torn < 0 ? "They differ, and you may tear out one letter. It must be one of these two, because everything outside them already matches." : "Only one letter may be torn out, and it's already gone.") : undefined;
  const walk = (l: number, r: number): [number, number] | null => {
    while (l < r) {
      f.tick();
      if (list[l] !== list[r]) return [l, r];
      f.shot(`${letter(list[l])} and ${letter(list[r])} match. Both hands move inwards.`, show(l + 1, r - 1), 2, { facts: [["left", l + 1], ["right", r - 1]], ask: ask(l + 1, r - 1) });
      l++; r--;
    }
    return null;
  };
  const end = (ok: boolean, say: string) => f.shot(say, { items: row(list, { art: "leaf", y: 27, label: letter, tone: (k) => (k === torn ? "off" : ok ? "good" : "hold"), tag: (k) => (k === torn && ok ? "torn out" : undefined) }) }, 5, { result: ok ? 1 : 0 });
  f.shot("One hand on the first letter, one on the last. In a mirror word, they are always the same.", show(0, n - 1), 0, { facts: [["left", 0], ["right", n - 1]], ask: ask(0, n - 1) });
  const gap = walk(0, n - 1);
  if (!gap) { end(true, "The hands have met, and every pair matched. It was a mirror already."); return f.steps; }
  const [l, r] = gap;
  f.shot(`${letter(list[l])} and ${letter(list[r])} differ. One of them must be the spoilt letter, so try both.`, show(l, r, true), 3, { facts: [["left", l], ["right", r]] });
  for (const [skip, a, b] of [[l, l + 1, r], [r, l, r - 1]]) {
    torn = skip;
    f.shot(`Tear out ${letter(list[skip])} at index ${skip}, and check what is left between the hands.`, show(a, b), 4, { facts: [["left", a], ["right", b]], ask: ask(a, b) });
    if (!walk(a, b)) { end(true, `Without ${letter(list[skip])} every pair matches. The answer is 1.`); return f.steps; }
  }
  torn = -1;
  end(false, "Neither try worked. One torn letter isn't enough, so the answer is 0.");
  return f.steps;
}

export const mirrorMoth: Battle = {
  slug: "mirror-moth", land: "string-woods", name: "The Mirror Moth", title: "Spoiler of whispered words", art: "mirror-moth",
  defence: { name: "Cocoon of Words", shape: "web", colour: 0xd8a8ff },
  story: ["The trees of the wood only open for mirror words. The Mirror Moth flies from tree to tree and slips in one false letter.", "Some words can be saved by tearing out a single letter. Others are lost."],
  taunt: "I changed one letter. Or was it two? Read it backwards and weep!",
  goal: "Decide whether a word becomes a mirror when at most one letter is removed.",
  understand: {
    problem: "A mirror word reads the same from both ends. Decide whether the word is a mirror, or would be one without a single letter.",
    input: "letters: the word as numbers, where 1 is A and 26 is Z", output: "1 if it can be saved, 0 if it's lost", limits: ["Removing nothing is allowed too.", "An empty word and a single letter are mirrors.", "Only one letter may go."],
    example: "ABCA can be saved: without the B it is ACA. ABCD can't.",
    asks: [pick("predict", "Can NOXON be saved, and can NOOXN?", ["Both can", "Only NOXON", "Neither"], "NOXON is a mirror already. NOOXN becomes NOON when the X is removed.")],
  },
  sample: { list: [12, 5, 22, 5, 12, 19] }, drill: { list: [18, 1, 3, 4, 1, 18] },
  plan: ["Put left on the first letter and right on the last", "While left is before right:", "Same letters? Move both inwards", "Different? One of the two is spoilt", "Skip left or skip right, and check the rest", "Return 1 if either try works"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "leaf", y: 27, label: letter, tone: seen(path) }) }),
  why: "A mirror word is made of pairs: first and last, second and second to last. Two hands moving inwards check each pair once. They also show exactly where the first fault is.",
  choose: pick("world", "What is the quickest way to find where a mirror breaks?", ["Two pointers from both ends", "Remove each letter in turn and check every word", "Sort the letters"], "Removing each letter in turn works, but it checks n words of n letters. Two pointers go straight to the first pair that differs. Sorting destroys the order, and order is all that matters here."),
  practice: [
    bug("This checks for a mirror, but it reports wrong pairs. Which line is wrong?", "left = 0\nright = len(word)\nwhile left < right:\n    if word[left] != word[right]:\n        return False\n    left += 1\n    right -= 1\nreturn True", 2, "The last letter is at len(word) - 1. len(word) is one place past the end."),
    order("Arrange the check with one torn letter.", ["Compare the outer letters", "Move inwards while they match", "Stop at the first pair that differs", "Check the rest without the left one", "If that fails, check it without the right one"], "Only the first pair that differs can hold the spoilt letter, so you find it before you try anything."),
  ],
  task: code({
    fn: "canBeSaved", params: ["letters"], gives: "count", title: "Save the word", brief: "Return 1 if the word is a mirror after removing at most one letter. Otherwise return 0. Each letter is a number.",
    limit: (n) => Math.max(20, n * 5), hints: ["Move left and right inwards while the letters are equal. If they meet, return 1.", "Write a helper that checks whether everything from a to b is a mirror.", "At the first pair that differs, return 1 if the helper accepts left + 1 to right, or left to right - 1."],
    tests: [["LEVELS", [12, 5, 22, 5, 12, 19], 1], ["Already a mirror", [14, 15, 15, 14], 1], ["Two faults", [1, 2, 3, 4], 0], ["Skip the left one", [2, 1, 3, 3, 1], 1], ["Looks saved, but isn't", [1, 2, 3, 4, 5, 1], 0], ["One letter", [7], 1], ["Empty word", [], 1], ["200 letters", { n: 200, start: 1, step: 0 }, 1]],
    js: "function canBeSaved(letters) {\n  const mirror = (a, b) => {\n    while (a < b) if (letters[a++] !== letters[b--]) return false;\n    return true;\n  };\n  let left = 0, right = letters.length - 1;\n  while (left < right && letters[left] === letters[right]) { left++; right--; }\n  return mirror(left + 1, right) || mirror(left, right - 1) ? 1 : 0;\n}",
    py: "def canBeSaved(letters):\n    def mirror(a, b):\n        while a < b:\n            if letters[a] != letters[b]:\n                return False\n            a += 1\n            b -= 1\n        return True\n\n    left, right = 0, len(letters) - 1\n    while left < right and letters[left] == letters[right]:\n        left += 1\n        right -= 1\n    return 1 if mirror(left + 1, right) or mirror(left, right - 1) else 0",
  }),
  ways: [
    { name: "Try every letter", how: "Remove each one and check the word.", steps: (n) => n * Math.ceil(n / 2), time: "O(n²)", space: "O(n)" },
    { name: "Two pointers", how: "Only try the first pair that differs.", steps: (n) => Math.ceil(n / 2) * 3, time: "O(n)", space: "O(1)" },
  ],
  edge: pick("choice", "The hands stop at B and C. Why must you try to skip both sides, and not just the left?", ["Either letter could be the false one", "To make the word shorter", "Because the left one is always right"], "In BACCAX the false letter is on the right. In XBACCAB it's on the left. You can't tell which until you check the rest."),
  costs: [pick("cost", "How many times is each letter read, at most?", ["A few times, so the time is O(n)", "n times, so the time is O(n²)", "Once per half, so O(log n)"], "One walk to the first fault, then at most two walks over the rest."), pick("cost", "How much extra memory do two pointers need?", ["O(1)", "O(n)", "O(n²)"], "Two positions, and no copy of the word.")],
  lines: { hit: ["You read both ways at once!", "My lovely false letter...", "The threads are coming loose."], miss: ["They match, or they don't. Look at both ends.", "Everything outside your hands is safe already."], fail: "Ha! One of my words got past you. See where your hands stopped.", beaten: "Every word turns back into itself. Even mine.", restored: "The cocoon falls apart, and the trees whisper their true words again." },
  concepts: ["Two pointers", "Palindromes", "Trying two cases", "Constant memory"],
  revise: { concept: "mirror-words", choice: "mirror-words", steps: "mirror-words", code: "mirror-words", edge: "longest-echo", cost: "no-letter-twice" },
};
