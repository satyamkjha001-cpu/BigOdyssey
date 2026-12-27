// Recursion Mountains: the Endless Echo.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, film, row, seen, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

const signed = (v: number) => (v < 0 ? `−${-v}` : String(v));
function run({ list, target = 0 }: Input) {
  const f = film(), n = list.length, state = new Map<number, { sum: number; tone: Item["tone"]; back?: number }>(), stack: { i: number; sum: number; id: number }[] = [];
  /** Calls sit in a tree like the floors of a binary tree: left adds, right takes away. */
  const show = (): Picture => {
    const items: Item[] = [], links: Link[] = [];
    for (const [id, s] of state) {
      const floor = Math.floor(Math.log2(id + 1)), at = id + 1 - 2 ** floor;
      items.push({ id: `n${id}`, x: 3 + ((at + 0.5) / 2 ** floor) * 62, y: 7 + (floor * (n > 2 ? 36 : 33)) / Math.max(1, n), art: "echo", label: signed(s.sum), tone: s.tone, note: s.back === undefined ? undefined : `gives ${s.back}`, side: floor && floor < n ? (at < 2 ** (floor - 1) ? "left" : "right") : undefined, size: n > 2 ? 0.72 : 0.95 });
      if (id) links.push({ id: `e${id}`, a: `n${(id - 1) >> 1}`, b: `n${id}`, label: `${id % 2 ? "+" : "−"}${list[floor - 1]}`, tone: s.tone === "now" ? "now" : undefined });
    }
    stack.forEach((c, k) => items.push({ id: `s${k}`, x: 84, y: 43 - k * 9, art: "card", label: `at ${c.i}, sum ${signed(c.sum)}`, tone: k === stack.length - 1 ? "now" : "hold", size: 1.5 }));
    return { items, links, zones: [{ id: "stack", x: 69, y: 3, w: 30, h: 46, label: "waiting calls" }], words: [{ id: "g", x: 12, y: 4, text: `Goal: ${target}`, tone: "hold" }] };
  };
  const ask = (i: number, sum: number) => i === n
    ? choice(`All stones are used, and the sum is ${signed(sum)}. What does this call return?`, sum === target ? ["1", "0", "It calls itself again"] : ["0", "1", "It calls itself again"], `This is the base case: nothing is left to choose. The goal is ${target}, so it returns ${sum === target ? "1" : "0"}.`)
    : choice(`We are at stone ${i}, with sum ${signed(sum)}. What does this call do first?`, [`Call itself with sum ${signed(sum + list[i])}`, `Return ${signed(sum)}`, `Skip stone ${i}`], `Stone ${i} is ${list[i]}. First try adding it, later try taking it away. No stone may be skipped, and there are stones left, so it can't return yet.`);
  const go = (i: number, sum: number, id: number): number => {
    f.tick();
    stack.push({ i, sum, id });
    state.set(id, { sum, tone: "now" });
    if (id) state.get((id - 1) >> 1)!.tone = "hold";
    if (i === n) {
      f.shot(`The call for sum ${signed(sum)} has no stones left. This is the base case.`, show(), 1, { facts: [["depth", stack.length]], ask: ask(i, sum) });
      const back = sum === target ? 1 : 0;
      state.set(id, { sum, tone: back ? "good" : "off", back });
      stack.pop();
      if (stack.length) state.get((id - 1) >> 1)!.tone = "now";
      f.shot(back ? `${signed(sum)} is the goal! It returns 1 to the call that's waiting.` : `${signed(sum)} isn't ${target}. It returns 0 to the call that's waiting.`, show(), 2, { facts: [["depth", stack.length]], ask: id % 2 ? choice("The first echo is back. What does the waiting call do now?", [`Take stone ${i - 1} away instead: call with sum ${signed(sum - 2 * list[i - 1])}`, "Return at once", "Start again from stone 0"], "It has only tried one sign so far. The other one comes next.") : undefined });
      return back;
    }
    f.shot(`${id ? "A smaller echo starts" : "The first shout"}: stone ${i} is next, and the sum is ${signed(sum)}.`, show(), 0, { facts: [["depth", stack.length]], ask: ask(i, sum) });
    const back = go(i + 1, sum + list[i], 2 * id + 1) + go(i + 1, sum - list[i], 2 * id + 2);
    state.set(id, { sum, tone: back ? "good" : "off", back });
    stack.pop();
    if (stack.length) state.get((id - 1) >> 1)!.tone = "now";
    f.shot(`Both echoes are back. This call adds them up and returns ${back}.`, show(), 3, { facts: [["depth", stack.length]], ...(id ? {} : { result: back }) });
    return back;
  };
  const answer = go(0, 0, 0);
  f.steps.at(-1)!.result = answer;
  return f.steps;
}

export const endlessEcho: Battle = {
  slug: "endless-echo", land: "recursion-mountains", name: "The Endless Echo", title: "The voice that forgot to stop", art: "endless-echo",
  defence: { name: "Shell of Echoes", shape: "ring", colour: 0xa8e4ff },
  story: ["Long ago, a climber shouted into the cave and forgot to say when to stop. The shout is still going, and it has grown teeth.", "Every echo splits in two, one higher and one lower. Only the echoes that land on the right note can silence it."],
  taunt: "Hello? Hello, hello? HELLO, HELLO, HELLO, HELLO! Where does it end? IT DOESN'T!",
  goal: "Count how many ways of choosing plus or minus for each stone reach the target.",
  understand: {
    problem: "In front of every stone you put a plus or a minus, and add everything up. Count the choices that give exactly the target.",
    input: "stones: the numbers. target: the sum to reach", output: "How many choices reach the target", limits: ["Every stone must be used.", "There are at most 10 stones.", "With no stones, the sum is 0. So the answer is 1 if target is 0, and otherwise 0."],
    example: "Stones 1, 1 with target 0: +1 −1 and −1 +1 work. The answer is 2.",
    asks: [pick("predict", "Stones 2, 3 with target 1. How many ways?", ["1", "2", "0"], "The four sums are 5, −1, 1 and −5. Only −2 +3 gives 1.")],
  },
  sample: { list: [1, 2, 1], target: 2 }, drill: { list: [3, 1], target: 2 },
  plan: ["No stones left?", "Then this is the base case", "Return 1 if the sum is the target, else 0", "Otherwise add the answers for + and for −"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "stone", y: 26, tone: seen(path) }) }),
  why: "After you've chosen a sign for one stone, the same question is left with one stone fewer. A function that calls itself can ask that smaller question twice: once for plus, once for minus.",
  choose: pick("world", "Why does recursion fit this problem?", ["Each choice leaves the same problem, one stone smaller", "Recursion is always faster than a loop", "The stones are sorted"], "It isn't faster. It fits because every call does the same small job and leaves the rest to smaller calls."),
  practice: [
    bug("The Echo cast this spell on itself, and it never stops. Which line is wrong?", "def ways(i, total):\n    if i == len(stones):\n        return 1 if total == target else 0\n    return (ways(i, total + stones[i])\n            + ways(i + 1, total - stones[i]))", 4, "It calls itself with the same i, so it never comes closer to the end. Every call must move on: ways(i + 1, ...)."),
    order("Arrange the life of one call.", ["Check whether any stones are left", "Call itself with the stone added", "Wait until that answer comes back", "Call itself with the stone taken away", "Return both answers added up"], "The base case is always checked first. The second call only starts when the first one is finished."),
  ],
  task: code({
    fn: "waysToSilence", params: ["stones", "target"], gives: "count", title: "Silence the Echo", brief: "Put a plus or a minus in front of every stone. Return how many choices add up to target. There are at most 10 stones.",
    limit: (n) => 4 * 2 ** n + 40, hints: ["Write a helper with two inputs: the index of the next stone and the sum so far.", "Base case: when the index equals the number of stones, return 1 or 0.", "Otherwise return helper(i + 1, sum + stone) plus helper(i + 1, sum - stone)."],
    tests: [["The cave", [1, 2, 1], 2, 2], ["One way", [2, 3], 1, 1], ["Out of reach", [1, 1], 0, 5], ["Zero has two signs", [0, 4], 2, 4], ["Below zero", [3, 5], 1, -8], ["No stones", [], 1, 0], ["No stones, no way", [], 0, 3], ["Ten stones", [1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 210, 2]],
    js: "function waysToSilence(stones, target) {\n  const ways = (i, sum) => {\n    if (i === stones.length) return sum === target ? 1 : 0;\n    const stone = stones[i];\n    return ways(i + 1, sum + stone) + ways(i + 1, sum - stone);\n  };\n  return ways(0, 0);\n}",
    py: "def waysToSilence(stones, target):\n    def ways(i, total):\n        if i == len(stones):\n            return 1 if total == target else 0\n        stone = stones[i]\n        return ways(i + 1, total + stone) + ways(i + 1, total - stone)\n    return ways(0, 0)",
  }),
  ways: [
    { name: "Plain recursion", how: "Two calls for every stone.", steps: (n) => 2 ** (n + 1) - 1, time: "O(2ⁿ)", space: "O(n)" },
    { name: "Remember the answers", how: "Each index and sum is worked out once.", steps: (n) => n * (2 * n + 1), time: "O(n · sums)", space: "O(n · sums)" },
  ],
  edge: pick("choice", "Stones 0 and 4, target 4. Why is the answer 2?", ["+0 and −0 count as two different choices", "Zero is counted by mistake", "4 can be reached from both sides"], "The question counts choices of signs. +0 +4 and −0 +4 are two choices, even though the sum is the same."),
  costs: [pick("cost", "One more stone is added. What happens to the number of calls?", ["It doubles", "It grows by one", "It stays the same"], "Every last call now splits in two. That's what O(2ⁿ) means, and 30 stones would need two billion calls."), pick("cost", "How many calls wait at the same time, at most?", ["One for each stone, and one more", "All of them", "Always two"], "The stack only holds the calls on the way down to the current one. So the memory is O(n), although the time is O(2ⁿ).")],
  lines: { hit: ["Hello... ello... lo...", "You know when to stop. How?", "Quieter. It's getting quieter."], miss: ["Echo! Which call is waiting for which?", "Is anything left to choose? If not, it has to stop."], fail: "AGAIN! Again, again! Your spell got lost in me. See what it read.", beaten: "Oh. So that's how it ends. ...Thank you.", restored: "For the first time in a hundred years, the mountains are quiet." },
  concepts: ["Base case", "The call stack", "Branching recursion", "Exponential growth"],
  revise: { concept: "last-echo", choice: "two-paths", steps: "echo-chain", code: "two-paths", edge: "last-echo", cost: "pack-the-bag" },
};
