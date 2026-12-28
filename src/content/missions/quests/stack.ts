// The quests of Stack Fortress.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { GATES, LOG, SUMS } from "@/content/signs";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const STACK_QUESTS: Mission[] = [
  quest("plate-tower", "meadow", {
    tale: ["The garrison keeps its shields in one tall tower. New ones go on top, and soldiers take from the top.", "The quartermaster has a list of everything laid down and taken today, but nobody watched the tower.", "Work out which shield is on top now.", "The captain grabs the top shield without looking. If it's the cracked one, today's duel is his last."],
    idea: ["Stack", "Last in, first out. Push puts an item on top, pop takes the top one off.", "Use it when the newest thing must be handled first: undo, back buttons, nested work.", "O(1) for push, pop and peek", "O(n) for n items", "A queue serves the oldest first instead. An array can reach any position, but a stack's strict rule is what makes it simple and safe."],
    example: [
      frame("The tower is empty. Push 4.", [pile("Tower", [4], { now: [0] })]),
      frame("Push 7, then 2. Each lands on top.", [pile("Tower", [4, 7, 2], { now: [2] })], ["Pop once. Which shield leaves?", ["2", "4", "7"], "The last one in is the first one out."]),
      frame("2 is gone and 7 is on top.", [pile("Tower", [4, 7], { now: [1] })]),
      frame("Push 9. To reach 4, both 9 and 7 have to come off first.", [pile("Tower", [4, 7, 9], { now: [2] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["1", "3", "2"], "3 and 2 are popped, which leaves 1 on top.", "s = []\nfor x in [1, 2, 3]:\n    s.append(x)\ns.pop()\ns.pop()\nprint(s[-1])"),
      pick("world", "Which one works like a stack?", ["Undo in a text editor", "A line at a bakery", "Seats with numbers"], "Undo takes back the latest change first."),
      pick("choice", "You push A, B and C, then pop everything. In which order do they leave?", ["C, B, A", "A, B, C", "Any order"], "A stack turns the order round."),
    ],
    twist: {
      story: "The ceiling of the armoury is low. The quartermaster doesn't care who is on top, but he has to know how high the tower was at its highest.",
      why: "Which shield is on top doesn't matter now, only how many there are. So a number does the work of the stack, as long as it never falls below 0.",
      space: "O(1): only the height is kept",
      task: code({
        fn: "highestTower", words: true, signs: LOG, params: ["log"], gives: "count", title: "How high did it get?", brief: "log is a list of strings. A number such as \"7\" means that shield 7 is laid on top, and \"take\" means that the top shield is taken. Taking from an empty tower does nothing. Return the largest number of shields that the tower ever held.",
        hints: ["Look at the height after every line, not only at the end.", "What happens to the height when somebody takes from an empty tower?", "Do you need the shields themselves at all?"],
        tests: [["Today's log", [4, 7, 2, 0, 9], 3], ["Higher before than after", [5, 6, 7, 0, 0, 0], 3], ["Taking from an empty tower", [0, 0, 3], 1], ["Never two", [1, 0, 2, 0, 3], 1], ["Nothing happened", [], 0], ["300 shields", { n: 300, start: 1, step: 1 }, 300]],
        js: `function highestTower(log) {
  let height = 0, highest = 0;
  for (const line of log) {
    if (line === "take") height = Math.max(0, height - 1);
    else height++;
    highest = Math.max(highest, height);
  }
  return highest;
}`,
        py: `def highestTower(log):
    height = highest = 0
    for line in log:
        if line == "take":
            height = max(0, height - 1)
        else:
            height += 1
        highest = max(highest, height)
    return highest`,
      }),
    },
    task: code({
      fn: "topShield", words: true, signs: LOG, params: ["log"], gives: "amount", title: "Look at the top", brief: "log is a list of strings. A number such as \"7\" means that shield 7 is laid on top, and \"take\" means that the top shield is taken. Taking from an empty tower does nothing. Return the number of the shield on top at the end, or -1 if there is none.",
      hints: ["Use a list as the stack: add to the end, and take from the end.", "Before you pop, check that the stack isn't empty."],
      tests: [["Today's log", [4, 7, 2, 0, 9], 9], ["Everything taken", [5, 0], -1], ["Taking from an empty tower", [0, 0, 3], 3], ["Deep down", [12, 2, 3, 0, 0], 12], ["Nothing happened", [], -1], ["500 shields", { n: 500, start: 1, step: 1 }, 500]],
      js: `function topShield(log) {
  const tower = [];
  for (const line of log) {
    if (line !== "take") tower.push(Number(line));
    else tower.pop();
  }
  return tower.length ? tower[tower.length - 1] : -1;
}`,
      py: `def topShield(log):
    tower = []
    for line in log:
        if line != "take":
            tower.append(int(line))
        elif tower:
            tower.pop()
    return tower[-1] if tower else -1`,
    }),
  }),
  quest("matching-gates", "meadow", {
    tale: ["The fortress has three kinds of gates. Each one opened on the way in has to be closed on the way out.", "They must be closed in reverse order. The guards' plan is a long row of gate signs.", "Check whether a plan opens and closes every gate correctly.", "One wrong gate and the whole fortress locks itself, with you inside."],
    idea: ["Matching with a stack", "Push every opening. Each closing must match the one on top. At the end, nothing may be left.", "Use it for anything nested: brackets in code, tags in a web page, folders in folders.", "O(n)", "O(n) when everything is nested", "Counting openings and closings isn't enough: ( [ ) ] has equal counts and is still wrong. The stack remembers the order."],
    example: [
      frame("Check ( [ ] ). Push the first two openings.", [bag("Plan", ["(", "[", "]", ")"], { now: [0, 1] }), pile("Open", ["(", "["])]),
      frame("Next comes ].", [bag("Plan", ["(", "[", "]", ")"], { now: [2], good: [] }), pile("Open", ["(", "["], { hold: [1] })], ["Does it match?", ["Yes, [ is on top", "No, ( was opened first"], "The most recent opening must close first."]),
      frame("Pop it. Then ) matches (, and the stack is empty. The plan is safe.", [bag("Plan", ["(", "[", "]", ")"], { good: [0, 1, 2, 3] }), pile("Open", [])]),
      frame("In ( [ ) ], the ) meets [ on top. They don't match, so the plan fails.", [bag("Plan", ["(", "[", ")", "]"], { now: [2] }), pile("Open", ["(", "["], { now: [1] })]),
    ],
    asks: [
      pick("choice", "Which plan is safe?", ["{ [ ] ( ) }", "{ [ } ]", "( ( )"], "In the second, } meets [. In the third, one gate is never closed."),
      bug("This accepts the plan \"((\". Which line is wrong?", "pairs = {')': '(', ']': '['}\nstack = []\nfor c in plan:\n    if c in '([': stack.append(c)\n    elif not stack or stack.pop() != pairs[c]: return False\nreturn True", 6, "Gates may still be open at the end. Return whether the stack is empty: return not stack."),
      pick("world", "An editor underlines a missing bracket as you type. How does it know?", ["An opening bracket is still on its stack", "It counts the letters", "It compares the line with a dictionary"], "Whatever remains on the stack was never closed."),
    ],
    twist: {
      story: "Knowing that a plan is wrong doesn't help the builders. They want to put a finger on the exact gate where it goes wrong.",
      why: "The stack has to remember where each gate was opened, not only its kind. A wrong closing gate shows itself at once, but a gate that is never closed can only be named at the end.",
      task: code({
        fn: "wrongGate", text: true, signs: GATES, params: ["plan"], title: "Point at the wrong gate", brief: "plan is a string such as \"([])\". The signs ( [ { open a gate, and ) ] } close one of the same kind. Return the index of the first closing sign that doesn't fit the last open gate. If there is none, but gates are left open at the end, return the index of the outermost open one. Return -1 if the plan is right.",
        hints: ["Push positions instead of signs. The sign is plan[position].", "A closing sign is wrong if the stack is empty, or if the gate on top is of another kind.", "At the end, which place in the stack holds the outermost gate?"],
        tests: [["Nested", [1, 2, -2, -1], -1], ["Crossed", [1, 2, -1, -2], 2], ["Closed too early", [-1, 1], 0], ["Left open", [1, 1, -1], 0], ["The second is left open", [1, -1, 2, 3, -3], 2], ["Side by side", [1, -1, 3, -3], -1], ["No gates", [], -1], ["200 gates never closed", { n: 200, start: 1, step: 0 }, 0]],
        js: `function wrongGate(plan) {
  const partner = { ")": "(", "]": "[", "}": "{" }, open = [], signs = [...plan];
  for (let i = 0; i < signs.length; i++) {
    if (!(signs[i] in partner)) open.push(i);
    else if (!open.length || signs[open.pop()] !== partner[signs[i]]) return i;
  }
  return open.length ? open[0] : -1;
}`,
        py: `def wrongGate(plan):
    partner = {")": "(", "]": "[", "}": "{"}
    signs, waiting = list(plan), []
    for i, sign in enumerate(signs):
        if sign not in partner:
            waiting.append(i)
        elif not waiting or signs[waiting.pop()] != partner[sign]:
            return i
    return waiting[0] if waiting else -1`,
      }),
    },
    task: code({
      fn: "gatesMatch", text: true, signs: GATES, params: ["plan"], gives: "count", title: "Check the plan", brief: "plan is a string such as \"([])\". The signs ( [ { open a gate, and ) ] } close one of the same kind. Return 1 if every gate is closed by its own kind in the right order, or 0 if not.",
      hints: ["Push every opening sign.", "For a closing sign, the top must be its partner. If the stack is empty, the plan fails.", "At the end the stack must be empty."],
      tests: [["Nested", [1, 2, -2, -1], 1], ["Crossed", [1, 2, -1, -2], 0], ["Side by side", [1, -1, 3, -3], 1], ["Left open", [1, 1, -1], 0], ["Closed too early", [-1, 1], 0], ["No gates", [], 1], ["400 open gates", { n: 400, start: 1, step: 0 }, 0], ["200 gates deep", Array.from({ length: 400 }, (_, i) => (i < 200 ? 3 : -3)), 1]],
      js: `function gatesMatch(plan) {
  const partner = { ")": "(", "]": "[", "}": "{" }, open = [];
  for (const sign of plan) {
    if (!(sign in partner)) open.push(sign);
    else if (open.pop() !== partner[sign]) return 0;
  }
  return open.length === 0 ? 1 : 0;
}`,
      py: `def gatesMatch(plan):
    partner = {")": "(", "]": "[", "}": "{"}
    opened = []
    for sign in plan:
        if sign not in partner:
            opened.append(sign)
        elif not opened or opened.pop() != partner[sign]:
            return 0
    return 0 if opened else 1`,
    }),
  }),
  quest("war-room-sums", "meadow", {
    tale: ["The war room's clerk writes sums without brackets: first the numbers, then the sign, as in 3 4 +.", "The generals read them wrong every time, and supplies go to the wrong gate.", "Work out the value of the clerk's notes.", "The note on the table says how many wagons of water to send. The wells inside the fortress are dry."],
    idea: ["Postfix evaluation", "Push numbers. When a sign comes, pop two numbers, combine them, and push the result.", "Use it in calculators and compilers, where the order of work must be clear without brackets.", "O(n)", "O(n)", "Ordinary notation needs brackets and rules about which sign goes first. Postfix needs neither, because the stack always holds what is waiting."],
    example: [
      frame("The note says 2 3 4 + ×. Push the numbers.", [bag("Note", [2, 3, 4, "+", "×"], { now: [0, 1, 2] }), pile("Waiting", [2, 3, 4])]),
      frame("Now comes +.", [bag("Note", [2, 3, 4, "+", "×"], { now: [3], off: [0, 1, 2] }), pile("Waiting", [2, 3, 4], { hold: [1, 2] })], ["Which numbers are added?", ["3 and 4", "2 and 3", "All three"], "A sign always takes the two on top."]),
      frame("3 + 4 = 7 goes back on the stack.", [bag("Note", [2, 3, 4, "+", "×"], { off: [0, 1, 2, 3] }), pile("Waiting", [2, 7], { now: [1] })]),
      frame("× takes 2 and 7. The answer is 14.", [bag("Note", [2, 3, 4, "+", "×"], { off: [0, 1, 2, 3, 4] }), pile("Waiting", [14], { good: [0] })]),
    ],
    asks: [
      pick("choice", "What is 5 1 2 + × ?", ["15", "7", "11"], "1 + 2 = 3, then 5 × 3 = 15."),
      pick("predict", "What does this print?", ["6", "-6", "4"], "b is popped first, so a - b is 10 - 4.", "s = [10, 4]\nb = s.pop()\na = s.pop()\nprint(a - b)"),
      pick("choice", "How do you write (1 + 2) × 3 in postfix?", ["1 2 + 3 ×", "1 2 3 + ×", "+ 1 2 × 3"], "The sum has to be finished before 3 is multiplied."),
    ],
    twist: {
      story: "The clerk now writes down losses too, with a minus sign. The generals notice at once that 8 minus 3 isn't 3 minus 8.",
      why: "For + it never mattered which value came off the stack first. For - it does: the first one you pop was written last, so it stands on the right of the minus.",
      task: code({
        fn: "readLosses", words: true, signs: { [-1]: "+", [-2]: "-" }, params: ["note"], gives: "amount", title: "Read the losses", brief: "note is a list of strings. Each one is a whole number such as \"12\", or a sign: \"+\" adds the two values on top, and \"-\" takes the top value away from the one below it. So 8 3 - is 5. Return the final value as a number. The note is always correct.",
        hints: ["Pop twice. Which of the two was written first?", "Try your code on 8 3 -. If you get -5, the two are the wrong way round.", "The result of a sign goes back on the stack, and it may be below 0."],
        tests: [["Lost shields", [8, 3, -2], 5], ["Left to right", [10, 4, -2, 3, -2], 3], ["Right side first", [10, 4, 3, -2, -2], 9], ["Below zero", [2, 7, -2], -5], ["One number", [8], 8], ["With reinforcements", [5, 1, 2, -1, -2, 6, -1], 8], ["A long war", [500, ...Array.from({ length: 100 }, () => [3, -2]).flat()], 200]],
        js: `function readLosses(note) {
  const waiting = [];
  for (const part of note) {
    if (part !== "+" && part !== "-") waiting.push(Number(part));
    else {
      const b = waiting.pop(), a = waiting.pop();
      waiting.push(part === "+" ? a + b : a - b);
    }
  }
  return waiting[0];
}`,
        py: `def readLosses(note):
    waiting = []
    for part in note:
        if part not in ("+", "-"):
            waiting.append(int(part))
        else:
            b, a = waiting.pop(), waiting.pop()
            waiting.append(a + b if part == "+" else a - b)
    return waiting[0]`,
      }),
    },
    task: code({
      fn: "readNote", words: true, signs: SUMS, params: ["note"], gives: "amount", title: "Read the clerk's note", brief: "note is a list of strings. Each one is a whole number such as \"12\", or a sign: \"+\" adds and \"*\" multiplies the two values on top. Return the final value as a number. The note is always correct.",
      hints: ["Turn every number into a real number, and push it.", "For \"+\" or \"*\", pop two values and push their sum or product."],
      tests: [["Water wagons", [2, 3, 4, -1, -2], 14], ["Left to right", [1, 2, -1, 3, -2], 9], ["One number", [8], 8], ["Times zero", [5, 0, -2, 7, -1], 7], ["Deep", [1, 1, 1, 1, -1, -1, -1], 4], ["Bigger numbers", [12, 10, -2, 5, -1], 125], ["200 wagons", Array.from({ length: 399 }, (_, i) => (i < 200 ? 1 : -1)), 200]],
      js: `function readNote(note) {
  const waiting = [];
  for (const part of note) {
    if (part !== "+" && part !== "*") waiting.push(Number(part));
    else {
      const b = waiting.pop(), a = waiting.pop();
      waiting.push(part === "+" ? a + b : a * b);
    }
  }
  return waiting[0];
}`,
      py: `def readNote(note):
    waiting = []
    for part in note:
        if part not in ("+", "*"):
            waiting.append(int(part))
        else:
            b, a = waiting.pop(), waiting.pop()
            waiting.append(a + b if part == "+" else a * b)
    return waiting[0]`,
    }),
  }),
  quest("next-watchtower", "meadow", {
    tale: ["A line of watchtowers guards the eastern wall. A fire signal is seen only by a taller tower further along.", "For each tower, the scouts walk east until they find a taller one, and the wall is very long.", "Find out how far every signal has to travel.", "The enemy moves at dawn. A signal with no one to see it leaves a hole in the wall."],
    idea: ["Monotonic stack", "Keep the towers still waiting for a taller one. A new tower answers every shorter one on top, then waits itself.", "Use it for the next or previous greater or smaller value.", "O(n): each tower is pushed and popped once", "O(n)", "Looking right from every tower is O(n²) when heights fall. The stack never looks at an answered tower again."],
    example: (() => {
      const h = [5, 3, 4, 8], out: Frame[] = [], wait: number[] = [];
      h.forEach((v, i) => {
        const gone: number[] = [];
        while (wait.length && h[wait[wait.length - 1]] < v) gone.push(wait.pop()!);
        const asks: [string, string[], string] | undefined = i === 3 ? ["Which waiting towers does 8 answer?", ["4 and 5", "Only 4", "3, 4 and 5"], "Both are shorter than 8. The 3 was already answered by 4."] : undefined;
        out.push(frame(gone.length ? `${v} is taller than ${gone.map((k) => h[k]).join(" and ")}, so ${gone.length > 1 ? "those towers have" : "that tower has"} an answer.` : `${v} answers nobody, so it waits.`, [row("Towers", h, { now: [i], good: gone }), pile("Waiting before", [...wait, ...[...gone].reverse()].map((k) => h[k]))], asks));
        wait.push(i);
      });
      return [...out, frame("8 never finds a taller tower. Whoever is left has no answer.", [row("Towers", h, { hold: [3] }), pile("Waiting", [8])])];
    })(),
    asks: [
      pick("choice", "Heights 2, 9, 4, 6. Which is the next taller tower after 4?", ["6", "9", "There is none"], "It has to be further along, so 9 doesn't count."),
      pick("cost", "There's a while loop inside a for loop. Why is it still O(n)?", ["Each tower is popped at most once", "The towers are sorted", "The while loop runs once per tower"], "One tower may pop many, but n towers can't be popped more than n times altogether."),
      pick("world", "For each day, you want the wait until a warmer day. What do you do?", ["Keep the days still waiting on a stack", "Sort the days by temperature", "Use binary search"], "A warmer day is the next greater value."),
    ],
    twist: {
      story: "The wall has been finished, and it now runs around the whole fortress. After the last tower comes the first one again.",
      why: "A tower near the end may find its answer at the beginning. So you walk around twice: the first round fills the stack, and the second one serves those who are still waiting.",
      task: code({
        fn: "signalsAround", params: ["towers"], gives: "count", title: "Signals around the ring", brief: "The towers stand in a ring, so after the last comes the first. Each tower's signal travels on to the next taller tower. Add up how many places every signal travels. A signal that goes all the way around without finding a taller tower counts 0.",
        hints: ["What does the last tower see if the wall goes on with tower 0?", "Walk over 2n places, and use i % n to find the tower.", "Towers that are still waiting after two rounds have no taller one. Push each tower only in the first round."],
        tests: [["The ring wall", [5, 3, 4, 8], 5], ["Always falling", [9, 7, 5], 3], ["Always rising", [1, 2, 3], 2], ["Equal towers", [4, 4, 4], 0], ["Around the corner", [6, 1, 2], 2], ["No towers", [], 0], ["400 falling towers", { n: 400, start: 400, step: -1 }, 79800]],
        js: `function signalsAround(towers) {
  const h = [...towers], n = h.length, waiting = [];
  let steps = 0;
  for (let i = 0; i < 2 * n; i++) {
    while (waiting.length && h[waiting[waiting.length - 1]] < h[i % n]) steps += i - waiting.pop();
    if (i < n) waiting.push(i);
  }
  return steps;
}`,
        py: `def signalsAround(towers):
    h = list(towers)
    n, waiting, steps = len(h), [], 0
    for i in range(2 * n):
        while waiting and h[waiting[-1]] < h[i % n]:
            steps += i - waiting.pop()
        if i < n:
            waiting.append(i)
    return steps`,
      }),
    },
    task: code({
      fn: "signalSteps", params: ["towers"], gives: "count", title: "Follow the signals", brief: "Each tower's signal travels to the next taller tower on its right. Add up how many places every signal travels. A signal that no tower can see counts 0.",
      hints: ["Copy the heights, and keep a stack of indexes that are still waiting.", "While the tower on top is shorter than tower i, pop it and add i minus its index."],
      tests: [["The eastern wall", [5, 3, 4, 8], 5], ["Always falling", [9, 7, 5], 0], ["Always rising", [1, 2, 3], 2], ["Equal towers", [4, 4, 5], 3], ["No towers", [], 0], ["800 rising towers", { n: 800, start: 1, step: 1 }, 799]],
      js: `function signalSteps(towers) {
  const h = [...towers], waiting = [];
  let steps = 0;
  for (let i = 0; i < h.length; i++) {
    while (waiting.length && h[waiting[waiting.length - 1]] < h[i]) steps += i - waiting.pop();
    waiting.push(i);
  }
  return steps;
}`,
      py: `def signalSteps(towers):
    h = list(towers)
    waiting = []
    steps = 0
    for i in range(len(h)):
        while waiting and h[waiting[-1]] < h[i]:
            steps += i - waiting.pop()
        waiting.append(i)
    return steps`,
    }),
  }),
  quest("widest-banner", "meadow", {
    tale: ["For the victory feast, one rectangular banner will hang across neighbouring towers of the keep.", "It must not rise above any tower it covers, and there are thousands of ways to place it.", "Find the area of the largest banner that fits.", "The Iron Seal is sewn into the largest one that fits exactly. Any other size, and the seamstress cuts it up."],
    idea: ["Largest rectangle with a stack", "Keep rising heights on a stack. When a lower tower comes, every taller one on top has found its right edge, and the one below it is its left edge.", "Use it when each item reaches out until something smaller stops it.", "O(n)", "O(n)", "Growing a banner from each tower is O(n²). The stack finds both edges of every banner in a single walk."],
    example: [
      frame("Heights 2, 4, 5, 1. While they rise, just stack them.", [row("Towers", [2, 4, 5, 1], { now: [0, 1, 2] }), pile("Rising", [2, 4, 5])]),
      frame("1 is lower than 5. The banner of height 5 ends here: width 1, area 5.", [row("Towers", [2, 4, 5, 1], { now: [3], good: [2] }), pile("Rising", [2, 4], {}), bag("Best", [5])], ["4 is next to be popped. How wide is its banner?", ["2, because it also covers the 5", "1", "3"], "It reaches from just after the 2 up to just before the 1."]),
      frame("4 × 2 = 8 is the new best.", [row("Towers", [2, 4, 5, 1], { now: [3], good: [1, 2] }), pile("Rising", [2]), bag("Best", [8], { good: [0] })]),
      frame("2 reaches over three towers: 2 × 3 = 6. Then 1 covers all four, with area 4. The answer is 8.", [row("Towers", [2, 4, 5, 1], { good: [1, 2] }), bag("Best", [8], { good: [0] })]),
    ],
    asks: [
      pick("choice", "What is the largest banner over heights 3, 3, 3?", ["9", "3", "6"], "Height 3 across all three towers."),
      pick("choice", "What stops a banner of height h from getting wider?", ["The first tower lower than h on each side", "The first taller tower", "The end of the stack"], "Taller towers can be covered. Lower ones can't."),
      bug("Banners that reach the last tower are missed. Which line has to change?", "stack, best = [], 0\nfor i, h in enumerate(towers):\n    while stack and towers[stack[-1]] > h:\n        height = towers[stack.pop()]\n        left = stack[-1] if stack else -1\n        best = max(best, height * (i - left - 1))\n    stack.append(i)", 2, "Towers left on the stack never get popped. Add a tower of height 0 at the end: enumerate(towers + [0])."),
    ],
    twist: {
      story: "The seamstress has only square cloth left. The banner must be as wide as it is high.",
      why: "The stack still finds, for every height, how far it can stretch. But a square needs both, so the shorter of height and width decides, and the largest area may give a poor square.",
      task: code({
        fn: "squareBanner", params: ["towers"], gives: "amount", title: "Hang a square banner", brief: "Return the side of the largest square that fits under neighbouring towers. Each tower is 1 wide. Without towers, return 0.",
        hints: ["Your last program knows a height and a width whenever it pops a tower.", "How big is the largest square inside a rectangle of 2 by 7?", "Compare sides, not areas."],
        tests: [["The keep", [2, 4, 5, 1], 2], ["Wide but low", [1, 1, 1, 1, 1, 1, 1, 3, 3], 2], ["A dip in the middle", [3, 3, 1, 4, 4, 4], 3], ["One tower", [7], 1], ["All equal", [3, 3, 3], 3], ["No towers", [], 0], ["400 rising towers", { n: 400, start: 1, step: 1 }, 200]],
        js: `function squareBanner(towers) {
  const h = [...towers, 0], rising = [];
  let best = 0;
  for (let i = 0; i < h.length; i++) {
    while (rising.length && h[rising[rising.length - 1]] > h[i]) {
      const height = h[rising.pop()];
      const left = rising.length ? rising[rising.length - 1] : -1;
      best = Math.max(best, Math.min(height, i - left - 1));
    }
    rising.push(i);
  }
  return best;
}`,
        py: `def squareBanner(towers):
    h = list(towers) + [0]
    rising, best = [], 0
    for i, top in enumerate(h):
        while rising and h[rising[-1]] > top:
            height = h[rising.pop()]
            left = rising[-1] if rising else -1
            best = max(best, min(height, i - left - 1))
        rising.append(i)
    return best`,
      }),
    },
    task: code({
      fn: "widestBanner", params: ["towers"], gives: "amount", title: "Hang the banner", brief: "Return the area of the largest rectangle that fits under neighbouring towers. Each tower is 1 wide.",
      hints: ["Copy the heights and add a 0 at the end, so that everything gets popped.", "When you pop a height at index i, its width is i - left - 1, where left is the new top of the stack, or -1."],
      tests: [["The keep", [2, 4, 5, 1], 8], ["A dip in the middle", [2, 1, 5, 6, 2, 3], 10], ["All equal", [3, 3, 3], 9], ["One tower", [7], 7], ["No towers", [], 0], ["400 rising towers", { n: 400, start: 1, step: 1 }, 40200]],
      js: `function widestBanner(towers) {
  const h = [...towers, 0], rising = [];
  let best = 0;
  for (let i = 0; i < h.length; i++) {
    while (rising.length && h[rising[rising.length - 1]] > h[i]) {
      const height = h[rising.pop()];
      const left = rising.length ? rising[rising.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    rising.push(i);
  }
  return best;
}`,
      py: `def widestBanner(towers):
    h = list(towers) + [0]
    rising, best = [], 0
    for i in range(len(h)):
        while rising and h[rising[-1]] > h[i]:
            height = h[rising.pop()]
            left = rising[-1] if rising else -1
            best = max(best, height * (i - left - 1))
        rising.append(i)
    return best`,
    }),
  }),
];
