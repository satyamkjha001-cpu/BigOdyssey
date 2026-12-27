// Stack Fortress: General Ironheap and his tower of shields.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, film, row, seen, type Input, type Item, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

function run({ list }: Input) {
  const f = film(), n = list.length, pile: number[] = [], gone = new Map<number, number>();
  const show = (next: number): Picture => ({
    items: list.map((v, i): Item => {
      const level = pile.indexOf(i);
      if (gone.has(i)) return { id: `i${i}`, x: 6 + [...gone.keys()].indexOf(i) * 6, y: 42, art: "shield", label: String(v), tone: "off", size: 0.5 };
      if (level >= 0) return { id: `i${i}`, x: 66, y: 43 - level * 7.6, art: "shield", label: String(v), tone: level === pile.length - 1 ? "hold" : undefined, size: 1 };
      return { id: `i${i}`, x: 6 + (i - next) * 9, y: 24, art: "shield", label: String(v), tone: i === next ? "now" : undefined, size: 0.85, tag: i === next ? "next" : undefined };
    }),
    zones: [{ id: "pile", x: 56, y: 2, w: 20, h: 47, label: "the stack" }],
    words: [pile.length ? { id: "top", x: 82, y: 44 - (pile.length - 1) * 7.6, text: "← top", tone: "hold" } : { id: "top", x: 66, y: 44, text: "empty" }, ...(gone.size ? [{ id: "gone", x: 9, y: 36, text: "shattered" }] : [])],
  });
  const facts = (): [string, string | number][] => [["on the stack", pile.length], ["top", pile.length ? list[pile.at(-1)!] : "none"]];
  const ask = (i: number) => {
    if (i >= n) return undefined;
    const top = pile.length ? list[pile.at(-1)!] : null, clash = top === list[i];
    return choice(top === null ? `The stack is empty and shield ${list[i]} comes. What happens?` : `Shield ${list[i]} comes, and ${top} is on top. What happens?`, clash ? ["Both shatter: pop the top", "Push it on top", "The whole stack falls"] : ["Push it on top", "Both shatter: pop the top", "Put it at the bottom"],
      clash ? `They are equal, so the new one and the one on top break each other. Take ${top} off, and don't add the new one.` : top === null ? "There's nothing to clash with, so it's simply laid down." : `${list[i]} and ${top} differ. Only the top matters, even if there's a ${list[i]} further down.`);
  };
  f.shot("The shields arrive one at a time. Only the one on top of the stack can be touched.", show(0), 0, { facts: facts(), ask: ask(0) });
  for (let i = 0; i < n; i++) {
    f.tick();
    if (pile.length && list[pile.at(-1)!] === list[i]) { const top = pile.pop()!; gone.set(top, i); gone.set(i, i); f.shot(`${list[i]} meets ${list[i]}. Both shatter, and the shield below is on top now.`, show(i + 1), 2, { facts: facts(), ask: ask(i + 1) }); }
    else { pile.push(i); f.shot(`${list[i]} is laid on top.`, show(i + 1), 3, { facts: facts(), ask: ask(i + 1) }); }
  }
  f.shot(pile.length ? `No more shields. ${pile.length} ${pile.length === 1 ? "is" : "are"} left standing.` : "No more shields, and the tower is gone.", { ...show(n), items: show(n).items.map((x) => (x.tone === "off" ? x : { ...x, tone: "good" as const })) }, 4, { facts: facts(), result: pile.length });
  return f.steps;
}

export const generalIronheap: Battle = {
  slug: "general-ironheap", land: "stack-fortress", name: "General Ironheap", title: "Commander of the highest tower", art: "general-ironheap",
  defence: { name: "Tower of Shields", shape: "plates", colour: 0xbcd0e8 },
  story: ["General Ironheap hides behind a tower of shields. His soldiers throw new ones on top without looking.", "When two equal shields meet, they shatter. The General says he always knows how many are left. He doesn't."],
  taunt: "Throw what you like! My tower only grows. It must be a hundred high by now!",
  goal: "Work out how many shields are still standing when the throwing stops.",
  understand: {
    problem: "Shields land on the tower one after another. If a new shield equals the one on top, both shatter. Otherwise it stays on top.",
    input: "shields: the kind of each shield, in the order they land", output: "How many shields are left at the end", limits: ["Only the shield on top is touched.", "After a clash, the shield below is the new top.", "With no shields, the answer is 0."],
    example: "Shields 4, 7, 7, 4: the 7s shatter, then the 4s meet. Nothing is left, so the answer is 0.",
    asks: [pick("predict", "Shields 5, 5, 5 land. How many are left?", ["1", "0", "3"], "The first two shatter. The third lands on an empty tower and stays.")],
  },
  sample: { list: [3, 8, 5, 5, 8, 2, 6] }, drill: { list: [4, 1, 1, 9, 9, 4, 7] },
  plan: ["Start with an empty stack", "Take the next shield", "Same as the top? Pop the top", "Different, or empty? Push it", "Return how many are on the stack"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "shield", y: 26, tone: seen(path) }) }),
  why: "A new shield only ever meets the newest one still standing. A stack always has exactly that one on top, so each shield is handled in one step.",
  choose: pick("world", "Which structure fits, and why?", ["A stack: the last shield laid is the first one hit", "A queue: the oldest shield is hit first", "A hash map: count each kind of shield"], "Counting fails: 4, 7, 4 leaves three shields, although there are two 4s. They never touch. Only the newest one matters, and that's last in, first out."),
  practice: [
    bug("This crashes on the very first shield. Which line is wrong?", "stack = []\nfor s in shields:\n    if stack[-1] == s:\n        stack.pop()\n    else:\n        stack.append(s)\nreturn len(stack)", 3, "At the start the stack is empty, so there's no top to look at. Check that first: if stack and stack[-1] == s."),
    order("Arrange what happens when a shield lands.", ["Look whether the stack is empty", "If not, look at the shield on top", "Compare it with the new one", "Pop if they're equal, push if they aren't"], "Looking at the top of an empty stack is an error, so that check comes first."),
  ],
  task: code({
    fn: "shieldsLeft", params: ["shields"], gives: "count", title: "Count what is left", brief: "Shields land one after another. If a new shield equals the one on top, both shatter. Otherwise it's laid on top. Return how many are left at the end.",
    hints: ["Keep a list as your stack. Push adds at the end, and pop takes from the end.", "Check that the stack isn't empty before you look at its top.", "A shield that shatters is never pushed."],
    tests: [["The General's tower", [3, 8, 5, 5, 8, 2, 6], 3], ["Everything shatters", [4, 7, 7, 4], 0], ["Never touching", [4, 7, 4], 3], ["Three of a kind", [5, 5, 5], 1], ["One shield", [9], 1], ["No shields", [], 0], ["300 equal shields", { n: 300, start: 2, step: 0 }, 0]],
    js: "function shieldsLeft(shields) {\n  const stack = [];\n  for (let i = 0; i < shields.length; i++) {\n    const shield = shields[i];\n    if (stack.length && stack[stack.length - 1] === shield) stack.pop();\n    else stack.push(shield);\n  }\n  return stack.length;\n}",
    py: "def shieldsLeft(shields):\n    stack = []\n    for shield in shields:\n        if stack and stack[-1] == shield:\n            stack.pop()\n        else:\n            stack.append(shield)\n    return len(stack)",
  }),
  ways: [
    { name: "Search and start over", how: "Find a pair, remove it, begin again.", steps: (n) => Math.round((n * n) / 4 + n), time: "O(n²)", space: "O(n)" },
    { name: "One stack", how: "Only ever look at the top.", steps: (n) => n, time: "O(n)", space: "O(n)" },
  ],
  edge: pick("choice", "What must be checked before looking at the top?", ["That the stack isn't empty", "That the new shield is new", "That there are more shields to come"], "The stack is empty at the start, and it can become empty again after any clash."),
  costs: [pick("cost", "Every shield is pushed at most once and popped at most once. What is the time?", ["O(n)", "O(n²)", "O(log n)"], "That's at most two actions for each shield, so the work grows in step with n."), pick("cost", "Which row makes the stack as large as possible?", ["One where no equal shields ever meet", "One where all shields are equal", "A sorted row with many pairs"], "Then nothing is ever popped, and the stack holds all n shields. That's why its memory is O(n).")],
  lines: { hit: ["My shields! Who threw that?", "Only the top. You noticed.", "That tower was taller this morning."], miss: ["You reached into the middle of my tower. Nobody can do that.", "What's on top right now? Nothing else counts."], fail: "Ha! Your count is off. Watch the shield where it went wrong.", beaten: "Three. Only three were left. I hid behind three shields.", restored: "The tower comes down, and the seal shines at the very bottom." },
  concepts: ["Last in, first out", "Push and pop", "The empty stack", "One pass"],
  revise: { concept: "plate-tower", choice: "matching-gates", steps: "plate-tower", code: "matching-gates", edge: "matching-gates", cost: "next-watchtower" },
};
