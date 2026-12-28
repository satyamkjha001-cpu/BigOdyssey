// The quests of Recursion Mountains.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const RECURSION_QUESTS: Mission[] = [
  quest("last-echo", "meadow", {
    tale: ["Shout into the cave and a smaller voice repeats you, then a smaller one, and so on.", "Climbers who never told their echo when to stop are still up there, still calling.", "Add up a row of stones by trusting a smaller echo with the rest, and tell it when to stop.", "Without an ending the cave fills with sound until the roof comes down."],
    idea: ["Recursion and the base case", "A function solves a small part and calls itself for the rest. The base case answers the smallest version directly.", "Use it when a problem contains a smaller copy of itself: folders, trees, halves of a list.", "O(n) for one call per item", "O(n), because each waiting call takes memory", "A loop does the same sum with O(1) memory. Recursion pays off when the smaller parts branch, as in trees."],
    example: [
      frame("sum of 4, 2, 5. Take the first, and leave the rest to an echo.", [row("Stones", [4, 2, 5], { now: [0] }), pile("Waiting", ["4 + ?"])]),
      frame("The echo does the same with 2, 5.", [row("Stones", [4, 2, 5], { now: [1], off: [0] }), pile("Waiting", ["4 + ?", "2 + ?"])]),
      frame("And the next with 5.", [row("Stones", [4, 2, 5], { now: [2], off: [0, 1] }), pile("Waiting", ["4 + ?", "2 + ?", "5 + ?"])], ["The last echo gets an empty row. What does it answer?", ["0, without calling again", "It calls again"], "This is the base case. Nothing adds up to 0."]),
      frame("Now the answers come back: 5 + 0 = 5, then 2 + 5 = 7.", [row("Stones", [4, 2, 5], { good: [1, 2] }), pile("Waiting", ["4 + 7"])]),
      frame("And 4 + 7 = 11.", [row("Stones", [4, 2, 5], { good: [0, 1, 2] }), bag("Answer", [11], { good: [0] })]),
    ],
    asks: [
      bug("This never ends. Which line has to change?", "def countdown(n):\n    if n == 0:\n        return\n    print(n)\n    countdown(n)", 5, "It calls itself with the same n, so it never gets closer to 0. It should be countdown(n - 1)."),
      pick("predict", "What does this print?", ["24", "10", "0"], "4 × 3 × 2 × 1, and the base case returns 1.", "def f(n):\n    if n == 1:\n        return 1\n    return n * f(n - 1)\nprint(f(4))"),
      pick("choice", "What does every recursion need?", ["A base case, and calls that move towards it", "A loop inside", "A global variable"], "Without a base case, or without getting closer to it, the calls never stop."),
    ],
    twist: {
      story: "Deeper in the cave the echo comes back turned round. Whatever the smaller echo calls, this stone takes it away instead of adding it.",
      why: "The base case and the walk stay the same, but the step changes: a stone minus the answer of the rest. You don't have to work out the signs yourself, because each call already hands back the right number.",
      task: code({
        fn: "echoTurned", params: ["stones"], gives: "amount", title: "Answer the turned echo", brief: "Return the first stone minus the turned echo of all the stones after it. The turned echo of an empty row is 0. So [5, 3, 1] gives 5 - (3 - (1 - 0)) = 3.",
        hints: ["What does the function return for an empty row?", "Trust the call for the rest, and take its answer away from this stone.", "Write the brackets of [5, 3, 1] on paper. Each pair of brackets is one call."],
        tests: [["The cave", [5, 3, 1], 3], ["Silence", [], 0], ["One stone", [9], 9], ["Two stones", [2, 7], -5], ["Below zero", [-3, 3, -1], -7], ["200 stones", { n: 200, start: 1, step: 1 }, -100]],
        js: `function echoTurned(stones) {
  const from = (i) => {
    if (i === stones.length) return 0;
    return stones[i] - from(i + 1);
  };
  return from(0);
}`,
        py: `def echoTurned(stones):
    def turned(i):
        if i == len(stones):
            return 0
        return stones[i] - turned(i + 1)
    return turned(0)`,
      }),
    },
    task: code({
      fn: "echoSum", params: ["stones"], gives: "amount", title: "Trust the echo", brief: "Return the sum of all stones, or 0 for an empty row. A loop passes too, but try it with a function that calls itself.",
      hints: ["Write a helper from(i) that returns the sum from index i to the end.", "Its base case is i equal to the length, which gives 0. Otherwise it returns stones[i] + from(i + 1)."],
      tests: [["The cave", [4, 2, 5], 11], ["Silence", [], 0], ["One stone", [9], 9], ["Below zero", [-3, 3, -1], -1], ["200 stones", { n: 200, start: 1, step: 1 }, 20100]],
      js: `function echoSum(stones) {
  const from = (i) => {
    if (i === stones.length) return 0;
    return stones[i] + from(i + 1);
  };
  return from(0);
}`,
      py: `def echoSum(stones):
    def from_index(i):
        if i == len(stones):
            return 0
        return stones[i] + from_index(i + 1)
    return from_index(0)`,
    }),
  }),
  quest("echo-chain", "meadow", {
    tale: ["A rescue team goes down into the cave on a chain of ropes, each climber waiting for the one below.", "The climbers mix up who may move first, and the ropes get tangled.", "Understand which call waits, which works, and in what order they finish.", "If the top climber leaves first, everyone below stays in the dark."],
    idea: ["The call stack", "Each call waits, with its own variables, until the call it made returns. The last one to start is the first to finish.", "Think of it when you trace a recursion, read an error's trace, or meet a stack overflow.", "One push and one pop per call", "O(depth): every waiting call takes memory", "A loop with your own stack does the same without the depth limit. It is safer for very deep data, and harder to read."],
    example: [
      frame("climb(3) begins and prints 3. Then it calls climb(2).", [pile("Call stack", ["climb(3)"], { now: [0] }), bag("Printed", [3])]),
      frame("climb(2) prints 2 and calls climb(1), which prints 1.", [pile("Call stack", ["climb(3)", "climb(2)", "climb(1)"], { now: [2] }), bag("Printed", [3, 2, 1])]),
      frame("climb(1) calls climb(0), which returns at once.", [pile("Call stack", ["climb(3)", "climb(2)", "climb(1)", "climb(0)"], { now: [3] }), bag("Printed", [3, 2, 1])], ["Which call goes on now?", ["climb(1)", "climb(3)", "All of them"], "The one that made the call has been waiting at the top of the stack."]),
      frame("Each call finishes the line after its own call. If that line prints \"up\", it happens on the way back.", [pile("Call stack", ["climb(3)", "climb(2)"], { now: [1] }), bag("Printed", [3, 2, 1, "up 1"])]),
      frame("climb(3), the first to start, is the last to finish.", [pile("Call stack", []), bag("Printed", [3, 2, 1, "up 1", "up 2", "up 3"], { good: [3, 4, 5] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["1 2 3", "3 2 1", "3 3 3"], "The print comes after the call, so the deepest call prints first.", "out = []\ndef f(n):\n    if n == 0:\n        return\n    f(n - 1)\n    out.append(str(n))\nf(3)\nprint(\" \".join(out))"),
      order("f(2) calls f(1), which calls f(0). Put the events in order.", ["f(2) starts", "f(1) starts", "f(0) starts", "f(0) returns", "f(1) returns", "f(2) returns"], "Last in, first out, just like the shields in the Stack Fortress."),
      pick("world", "Your program says \"maximum recursion depth exceeded\". What is the likeliest cause?", ["The base case is never reached", "The computer is too slow", "A variable has a bad name"], "Calls pile up until the stack is full."),
    ],
    twist: {
      story: "The guide wants to be sure that nobody is lost. Each climber now calls twice: once before going down, and once more when everyone below has finished.",
      why: "What stands before the call happens on the way down, and what stands after it happens on the way back. That is why the second half is the first one in reverse.",
      task: code({
        fn: "callsTwice", params: ["climbers"], gives: "amount", title: "Call on the way down and up", brief: "Each climber has a digit from 0 to 9. A climber calls it out, then waits until everyone below has finished, then calls it out again. Return the number that all calls spell. There are at most 4 climbers, and an empty chain gives 0.",
        hints: ["Keep the number so far in a variable outside the function that calls itself.", "Adding a digit at the end means: times 10, plus the digit.", "One line goes before the recursive call, and the same line again after it."],
        tests: [["Three climbers", [3, 2, 1], 321123], ["One climber", [7], 77], ["Zero in front", [0, 5], 550], ["Same digits", [4, 4], 4444], ["Four climbers", [1, 9, 0, 2], 19022091], ["Nobody", [], 0]],
        js: `function callsTwice(climbers) {
  let spoken = 0;
  const climb = (i) => {
    if (i === climbers.length) return;
    const digit = climbers[i];
    spoken = spoken * 10 + digit;
    climb(i + 1);
    spoken = spoken * 10 + digit;
  };
  climb(0);
  return spoken;
}`,
        py: `def callsTwice(climbers):
    spoken = 0

    def climb(i):
        nonlocal spoken
        if i == len(climbers):
            return
        digit = climbers[i]
        spoken = spoken * 10 + digit
        climb(i + 1)
        spoken = spoken * 10 + digit

    climb(0)
    return spoken`,
      }),
    },
    task: code({
      fn: "chainCall", params: ["climbers"], title: "The call on the way back", brief: "Each climber has a digit from 0 to 9, and calls it out only after everyone below has finished. So the last climber calls first. Return the number that the calls spell. An empty chain gives 0.",
      hints: ["Let a function ask the next climber first, and do its own work afterwards.", "If the rest has spelled below, this climber makes it below * 10 + digit."],
      tests: [["Three climbers", [3, 2, 1], 123], ["One climber", [7], 7], ["Same digits", [4, 4, 4], 444], ["Zero at the end", [5, 1, 0], 15], ["Nobody", [], 0], ["Nine climbers", [9, 8, 7, 6, 5, 4, 3, 2, 1], 123456789]],
      js: `function chainCall(climbers) {
  const climb = (i) => {
    if (i === climbers.length) return 0;
    const below = climb(i + 1);
    return below * 10 + climbers[i];
  };
  return climb(0);
}`,
      py: `def chainCall(climbers):
    def climb(i):
        if i == len(climbers):
            return 0
        below = climb(i + 1)
        return below * 10 + climbers[i]

    return climb(0)`,
    }),
  }),
  quest("two-paths", "meadow", {
    tale: ["At the Forked Pass you can always take one ledge or skip one and take two at once. Some ledges are broken.", "The guides argue about how many safe ways there are to the top.", "Count every way up that avoids the broken ledges.", "The more ways up, the more climbers can escape an avalanche together. The guides must know the real number."],
    idea: ["Branching recursion", "The number of ways from here is the ways after one step plus the ways after two.", "Use it when every position offers a few choices, and the answers of the choices add up.", "O(2ⁿ) if done simply, O(n) if answers are remembered", "O(n) for the depth", "Simple branching solves the same smaller problems over and over. Remembering answers fixes that, and you'll study it in the Dynamic Programming Kingdom."],
    example: [
      frame("From ledge 0 to ledge 3, by steps of 1 or 2. The first choice splits the problem.", [tree(["0", "1", "2"], { now: [0] })]),
      frame("From 1 you can reach 2 or 3. From 2, only 3, because 4 is past the top.", [tree(["0", "1", "2", "2", "3", "3", null], { good: [4, 5] })], ["What does a branch that lands exactly on 3 count as?", ["1 way", "3 ways", "0 ways"], "One complete way up. This is a base case."]),
      frame("From 2, the last step reaches 3. In all: 1-2-3, 1-3 and 2-3. That's 3 ways.", [tree(["0", "1", "2", "2", "3", "3", null], { good: [3, 4, 5] })]),
      frame("Position 2 was solved twice. On a high mountain this repetition explodes, so write each answer down.", [tree(["0", "1", "2", "2", "3", "3", null], { hold: [2, 3] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["5", "4", "8"], "f(4) = f(3) + f(2) = 3 + 2.", "def f(n):\n    if n <= 1:\n        return 1\n    return f(n - 1) + f(n - 2)\nprint(f(4))"),
      pick("cost", "Each call makes two more, down to depth 40. Roughly how many calls can that be?", ["Over a hundred million", "About 80", "About 1,600"], "The number of calls grows exponentially. This function makes about 330 million of them at n = 40."),
      pick("choice", "A ledge is broken. What does the recursion return there?", ["0, because no way goes through it", "1, to skip it", "It ends the program"], "Zero ways add nothing to the total."),
    ],
    twist: {
      story: "The guides have found one long rope. With it you can cross a single broken ledge on your way up, but only one.",
      why: "The ledge alone no longer tells how many ways are left, because it matters whether the rope is still there. So a call needs two facts, and the notes have to be kept for both of them.",
      space: "O(n) for the depth, with two notes per ledge",
      task: code({
        fn: "waysWithRope", params: ["ledges"], gives: "count", title: "Climb with one rope", brief: "ledges[i] is 1 if ledge i is safe and 0 if it's broken. You start on ledge 0 and move up 1 or 2 ledges at a time. Return how many ways lead to the last ledge that touch at most one broken ledge. Ledge 0 is always safe, but the last one may be broken.", limit: (size) => Math.max(20, size * 4),
        hints: ["Which two facts do you need to know at a ledge to count the ways from there?", "Stepping on a broken ledge uses up the rope. Without a rope, it gives 0 ways.", "If you remember answers, the note has to hold the ledge and the rope."],
        tests: [["Four safe ledges", [1, 1, 1, 1], 3], ["One is broken", [1, 1, 0, 1], 3], ["Two broken in a row", [1, 0, 0, 1], 2], ["The top is broken", [1, 1, 0], 2], ["Already there", [1], 1], ["Three broken in a row", [1, 0, 0, 0, 1], 1], ["Four broken in a row", [1, 0, 0, 0, 0, 1], 0], ["30 safe ledges", { n: 30, start: 1, step: 0 }, 832040]],
        js: `function waysWithRope(ledges) {
  const known = new Map();
  const from = (i, rope) => {
    if (i >= ledges.length) return 0;
    const note = i * 2 + rope;
    if (known.has(note)) return known.get(note);
    const left = ledges[i] === 1 ? rope : rope - 1;
    let ways = 0;
    if (left >= 0) ways = i === ledges.length - 1 ? 1 : from(i + 1, left) + from(i + 2, left);
    known.set(note, ways);
    return ways;
  };
  return from(0, 1);
}`,
        py: `def waysWithRope(ledges):
    known = {}

    def ways_from(i, rope):
        if i >= len(ledges):
            return 0
        if (i, rope) not in known:
            left = rope if ledges[i] == 1 else rope - 1
            if left < 0:
                ways = 0
            elif i == len(ledges) - 1:
                ways = 1
            else:
                ways = ways_from(i + 1, left) + ways_from(i + 2, left)
            known[(i, rope)] = ways
        return known[(i, rope)]

    return ways_from(0, 1)`,
      }),
    },
    task: code({
      fn: "waysUp", params: ["ledges"], gives: "count", title: "Count the ways up", brief: "ledges[i] is 1 if ledge i is safe and 0 if it's broken. You start on ledge 0 and move up 1 or 2 ledges at a time. Return how many ways lead to the last ledge without touching a broken one. Ledge 0 is always safe.",
      hints: ["from(i) is 0 past the end or on a broken ledge, and 1 on the last ledge.", "Otherwise it is from(i + 1) + from(i + 2). Remember the answers, or long rows run out of steps."],
      tests: [["Four safe ledges", [1, 1, 1, 1], 3], ["One is broken", [1, 1, 0, 1], 1], ["Two broken in a row", [1, 0, 0, 1], 0], ["Already there", [1], 1], ["The top is broken", [1, 1, 0], 0], ["30 ledges", { n: 30, start: 1, step: 0 }, 832040]],
      js: `function waysUp(ledges) {
  const known = new Map();
  const from = (i) => {
    if (i >= ledges.length) return 0;
    if (known.has(i)) return known.get(i);
    let ways = 0;
    if (ledges[i] === 1) ways = i === ledges.length - 1 ? 1 : from(i + 1) + from(i + 2);
    known.set(i, ways);
    return ways;
  };
  return from(0);
}`,
      py: `def waysUp(ledges):
    known = {}

    def ways(i):
        if i >= len(ledges):
            return 0
        if i not in known:
            if ledges[i] == 0:
                known[i] = 0
            elif i == len(ledges) - 1:
                known[i] = 1
            else:
                known[i] = ways(i + 1) + ways(i + 2)
        return known[i]

    return ways(0)`,
    }),
  }),
  quest("pack-the-bag", "meadow", {
    tale: ["The rope bridge holds an exact weight. Lighter, and the wind takes you. Heavier, and it snaps.", "You have a few supplies with different weights, and can't tell by eye which ones fit together.", "Count the selections that reach the exact weight.", "You cross once, with no way back. The more choices you know, the better the supplies you can keep."],
    idea: ["Subsets by take or leave", "For each item, try taking it and try leaving it. After the last item, check the result.", "Use it when the number of items is small and any combination could be the answer.", "O(2ⁿ): two choices per item", "O(n) for the depth", "Nested loops would need one loop per item. Greedy picking is fast but can miss valid combinations. For big inputs with small weights, a table is better."],
    example: [
      frame("Supplies 2, 3 and 5, and the bridge holds 5. Decide on 2 first.", [bag("Supplies", [2, 3, 5], { now: [0] }), tree(["0", "2", "0"], { tags: { 1: "take", 2: "leave" } })]),
      frame("Then decide on 3, in both branches.", [bag("Supplies", [2, 3, 5], { now: [1] }), tree(["0", "2", "0", "5", "2", "3", "0"], { hold: [3, 4, 5, 6] })], ["The first branch has reached 5. What about item 5 there?", ["It has to be left out", "It has to be taken", "It doesn't matter"], "5 + 5 would be too heavy, so only leaving it keeps this branch valid."]),
      frame("Two selections work: 2 with 3, and 5 alone.", [bag("Selections", ["2 + 3", "5"], { good: [0, 1] })]),
      frame("Three items gave 2 × 2 × 2 = 8 selections to check.", [bag("All sums", [10, 5, 7, 2, 8, 3, 5, 0], { good: [1, 6] })]),
    ],
    asks: [
      pick("choice", "How many different selections can you make from 6 items, counting the empty one?", ["64", "36", "12"], "There are two choices per item: 2⁶."),
      order("Put one step of the search in order.", ["If all items are decided, check the weight", "Take the item and explore the rest", "Leave the item and explore the rest", "Return the two counts added together"], "First the base case, then both branches, then the total."),
      pick("faster", "All weights are positive. When can you give up a branch early?", ["When it's already too heavy", "When it contains the first item", "When it's empty"], "More supplies can only add weight. Cutting hopeless branches is called pruning."),
    ],
    twist: {
      story: "Every piece you carry has to be tied down with a knot, and your fingers are freezing. You want the exact weight with as few pieces as possible.",
      why: "The choice is still take or leave, but the two answers aren't added. You keep the smaller one, and a dead end must cost so much that it never wins.",
      task: code({
        fn: "fewestPieces", params: ["supplies", "target"], gives: "amount", title: "Tie fewer knots", brief: "Return the fewest supplies that weigh exactly target together, or -1 if no selection does. All weights are above 0, and each supply can be taken once.",
        hints: ["For each supply, compare two worlds: with it and without it.", "Taking a supply costs 1 piece more than the best answer for the rest.", "Let a dead end return infinity, and turn that into -1 at the very end."],
        tests: [["The practice bag", [2, 3, 5], 1, 5], ["Three small ones", [1, 1, 1], 2, 2], ["Impossible", [4, 6], -1, 5], ["Take nothing", [4, 6], 0, 0], ["Not the heaviest first", [7, 5, 5, 1, 1, 1], 2, 10], ["Eighteen supplies", { n: 18, start: 1, step: 0 }, 9, 9]],
        js: `function fewestPieces(supplies, target) {
  const items = [...supplies];
  const explore = (i, left) => {
    if (left === 0) return 0;
    if (left < 0 || i === items.length) return Infinity;
    return Math.min(1 + explore(i + 1, left - items[i]), explore(i + 1, left));
  };
  const best = explore(0, target);
  return best === Infinity ? -1 : best;
}`,
        py: `def fewestPieces(supplies, target):
    items = list(supplies)

    def explore(i, left):
        if left == 0:
            return 0
        if left < 0 or i == len(items):
            return float("inf")
        return min(1 + explore(i + 1, left - items[i]), explore(i + 1, left))

    best = explore(0, target)
    return -1 if best == float("inf") else best`,
      }),
    },
    task: code({
      fn: "countBags", params: ["supplies", "target"], gives: "count", title: "Balance the bridge", brief: "Return how many selections of supplies weigh exactly target. Two supplies of equal weight are still different supplies. All weights are above 0.",
      hints: ["Copy the supplies first. try(i, left) counts the selections from item i onwards that weigh exactly left.", "It is try(i + 1, left - weight) + try(i + 1, left). At the end, it's 1 if left is 0."],
      tests: [["The practice bag", [2, 3, 5], 2, 5], ["Equal weights", [1, 1, 1], 3, 2], ["Impossible", [4, 6], 0, 5], ["Take nothing", [4, 6], 1, 0], ["Eighteen supplies", { n: 18, start: 1, step: 0 }, 48620, 9]],
      js: `function countBags(supplies, target) {
  const items = [...supplies];
  const explore = (i, left) => {
    if (left < 0) return 0;
    if (i === items.length) return left === 0 ? 1 : 0;
    return explore(i + 1, left - items[i]) + explore(i + 1, left);
  };
  return explore(0, target);
}`,
      py: `def countBags(supplies, target):
    items = list(supplies)

    def explore(i, left):
        if left < 0:
            return 0
        if i == len(items):
            return 1 if left == 0 else 0
        return explore(i + 1, left - items[i]) + explore(i + 1, left)

    return explore(0, target)`,
    }),
  }),
  quest("climbing-orders", "meadow", {
    tale: ["A team of climbers must go up one rope in single file, and they have different strengths.", "Neighbours on the rope have to be close enough in strength to hold each other.", "Count the orders in which the team can climb safely.", "If a strong climber falls below a weak one, the rope takes both. This team has children waiting at home."],
    idea: ["Permutations with backtracking", "Choose who goes next from those left, go on with the rest, then undo the choice and try somebody else.", "Use it when the order matters and every arrangement might count: seating, routes, schedules.", "O(n!): 10 climbers have over 3 million orders", "O(n)", "Making all orders and testing each afterwards wastes time. Checking the rule at every choice drops bad beginnings at once."],
    example: [
      frame("Strengths 1, 2 and 4. Neighbours may differ by 2 at most. Start with 1.", [bag("Rope", [1], { now: [0] }), bag("Waiting", [2, 4])]),
      frame("Next comes 2, since the difference is 1. Then 4, with a difference of 2. One safe order.", [bag("Rope", [1, 2, 4], { good: [0, 1, 2] }), bag("Waiting", [])]),
      frame("Go back to 1, and try 4 next.", [bag("Rope", [1, 4], { now: [1] }), bag("Waiting", [2])], ["Is this allowed?", ["No, they differ by 3", "Yes, 2 is still to come"], "The rule is broken already, so there's no point in going on."]),
      frame("Undo and start with 2. Neither 1 then 4 nor 4 then 1 works.", [bag("Rope", [2, 1], { now: [1] }), bag("Waiting", [4])]),
      frame("Starting with 4 gives 4, 2, 1. There are 2 safe orders.", [bag("Rope", [4, 2, 1], { good: [0, 1, 2] })]),
    ],
    asks: [
      pick("choice", "In how many orders can 5 climbers go up, without any rule?", ["120", "25", "32"], "5 × 4 × 3 × 2 × 1."),
      bug("This finds only one order. Which line is missing something after it?", "def go(rope):\n    if len(rope) == n: found.append(list(rope))\n    for c in climbers:\n        if c not in rope:\n            rope.append(c)\n            go(rope)", 6, "After exploring, the choice has to be undone with rope.pop(). Otherwise the rope stays full."),
      pick("cost", "Trying all orders of 10 takes 1 second. About how long do 12 take?", ["Over 2 minutes", "1.2 seconds", "4 seconds"], "It takes 11 × 12 = 132 times as long."),
    ],
    twist: {
      story: "At the summit the team has to stand in a circle around the seal, all holding the rope. Now the last climber is tied to the first one as well.",
      why: "One pair more has to fit, and you can only check it when everybody is placed. So each search has to remember who came first until the very end.",
      task: code({
        fn: "safeCircles", params: ["climbers", "target"], gives: "count", title: "Close the circle", brief: "Return how many orders of the climbers have neighbours that differ by at most target, where the last and the first are neighbours too. Orders that begin with a different climber count separately. All strengths are different, and there are 1 to 7 climbers.",
        hints: ["Your search for a safe row does most of the work already.", "When the last climber is placed, one more pair has to be compared.", "Pass the first climber along through the calls."],
        tests: [["The practice team", [1, 2, 4], 0, 2], ["No rule matters", [1, 2, 3], 6, 9], ["The ends are too far apart", [1, 2, 3, 4], 0, 1], ["Up on one side, down on the other", [1, 2, 3, 4], 8, 2], ["Two climbers", [1, 3], 2, 2], ["One climber", [5], 1, 0], ["Seven climbers", { n: 7, start: 1, step: 1 }, 14, 2]],
        js: `function safeCircles(climbers, target) {
  const team = [...climbers], used = team.map(() => false);
  const close = (a, b) => Math.abs(a - b) <= target;
  const go = (first, last, count) => {
    if (count === team.length) return close(first, last) ? 1 : 0;
    let orders = 0;
    for (let i = 0; i < team.length; i++) {
      if (used[i] || (count > 0 && !close(team[i], last))) continue;
      used[i] = true;
      orders += go(count ? first : team[i], team[i], count + 1);
      used[i] = false;
    }
    return orders;
  };
  return go(0, 0, 0);
}`,
        py: `def safeCircles(climbers, target):
    team = list(climbers)
    used = [False] * len(team)

    def go(first, last, count):
        if count == len(team):
            return 1 if abs(first - last) <= target else 0
        orders = 0
        for i, climber in enumerate(team):
            if used[i] or (count > 0 and abs(climber - last) > target):
                continue
            used[i] = True
            orders += go(first if count else climber, climber, count + 1)
            used[i] = False
        return orders

    return go(0, 0, 0)`,
      }),
    },
    task: code({
      fn: "safeOrders", params: ["climbers", "target"], gives: "count", title: "Order the team", brief: "Return how many orders of the climbers have neighbours that differ by at most target. All strengths are different, and there are at most 8 climbers.",
      hints: ["Keep the last climber on the rope and which climbers are used.", "For each unused climber who fits, mark them, recurse, and unmark them."],
      tests: [["The practice team", [1, 2, 4], 2, 2], ["No rule matters", [1, 2, 3], 6, 9], ["Only up or down", [1, 2, 3, 4], 2, 1], ["Impossible", [1, 9], 0, 3], ["One climber", [5], 1, 0], ["Seven climbers", { n: 7, start: 1, step: 1 }, 5040, 7]],
      js: `function safeOrders(climbers, target) {
  const team = [...climbers], used = team.map(() => false);
  const go = (last, count) => {
    if (count === team.length) return 1;
    let orders = 0;
    for (let i = 0; i < team.length; i++) {
      if (used[i] || (count > 0 && Math.abs(team[i] - last) > target)) continue;
      used[i] = true;
      orders += go(team[i], count + 1);
      used[i] = false;
    }
    return orders;
  };
  return go(0, 0);
}`,
      py: `def safeOrders(climbers, target):
    team = list(climbers)
    used = [False] * len(team)

    def go(last, count):
        if count == len(team):
            return 1
        orders = 0
        for i, climber in enumerate(team):
            if used[i] or (count > 0 and abs(climber - last) > target):
                continue
            used[i] = True
            orders += go(climber, count + 1)
            used[i] = False
        return orders

    return go(0, 0)`,
    }),
  }),
  quest("ice-maze", "meadow", {
    tale: ["The last echo comes from the far corner of a maze of ice.", "Every wall looks the same, and those who don't remember their steps walk in circles until they freeze.", "Count all routes through the maze that never step on the same tile twice.", "The ice shifts at midnight and closes most of the routes. You need to know how many there were to start with."],
    idea: ["Backtracking in a grid", "Mark the tile, try all four directions, then unmark it so that other routes can use it.", "Use it for mazes, puzzles and boards where a choice can turn out to be wrong.", "O(3ⁿ) at worst for n open tiles", "O(n) for the marks and the depth", "Breadth-first search finds the shortest route much faster, but visits each tile once and can't list every route."],
    example: [
      frame("S is the start, E the end, # a wall. Mark S and look around.", [grid("Maze", [["S", "", ""], ["", "#", ""], ["", "", "E"]], { now: [[0, 0]] })]),
      frame("Go right along the top, then down to E. One route.", [grid("Maze", [["S", "", ""], ["", "#", ""], ["", "", "E"]], { good: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]] })]),
      frame("Step back, tile by tile.", [grid("Maze", [["S", "", ""], ["", "#", ""], ["", "", "E"]], { now: [[0, 0]], hold: [[0, 1]] })], ["What must you do when you leave a tile?", ["Unmark it", "Keep it marked", "Turn it into a wall"], "Another route may need it."]),
      frame("From S you can also go down, then right to E. That makes two routes.", [grid("Maze", [["S", "", ""], ["", "#", ""], ["", "", "E"]], { good: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]] })]),
    ],
    asks: [
      order("Put the visit to one tile in order.", ["Return 0 if it's outside, a wall or marked", "Return 1 if it's the exit", "Mark the tile", "Add up the routes in all four directions", "Unmark the tile and return the total"], "Check first, mark before you explore, and unmark at the very end."),
      pick("choice", "What happens if you never mark tiles?", ["You step back and forth forever", "You find fewer routes", "Nothing changes"], "Two neighbouring tiles would send you back and forth until the stack is full."),
      pick("faster", "You only want the shortest way out of a huge maze. What do you use?", ["Breadth-first search", "Backtracking over all routes", "Sorting the tiles"], "It spreads out evenly and reaches the exit by a shortest way, visiting each tile once."),
    ],
    twist: {
      story: "Each tile of the maze holds a splinter of the last seal. You want to pick up as many as you can on a single way through.",
      why: "Adding routes up is easy, because a dead end adds 0. For the longest route you compare instead, so a dead end has to be worth less than any real route, or it would count as one.",
      task: code({
        fn: "longestRoute", params: ["maze", "target"], gives: "count", title: "Take the long way through", brief: "maze holds the rows of a grid one after another, and target is its width. 1 is open and 0 is a wall. Routes lead from the first tile to the last, moving up, down, left or right, without using a tile twice. Return how many tiles the longest route uses, with the first and the last, or 0 if there is no route.",
        hints: ["Each tile adds 1 to the best answer among its four neighbours.", "What should a wall return, so that it can never win against a real route?", "Set the tile free again after its four calls, as before."],
        tests: [["The practice maze", [1, 1, 1, 1, 0, 1, 1, 1, 1], 5, 3], ["Open 3 by 3", [1, 1, 1, 1, 1, 1, 1, 1, 1], 9, 3], ["Two rows", [1, 1, 1, 1, 1, 1], 6, 3], ["Blocked", [1, 0, 0, 1], 0, 2], ["A corridor", [1, 1, 1], 3, 3], ["The start is a wall", [0, 1, 1, 1], 0, 2], ["One tile", [1], 1, 1], ["Open 4 by 4", { n: 16, start: 1, step: 0 }, 15, 4]],
        js: `function longestRoute(maze, target) {
  const tiles = [...maze], rows = tiles.length / target;
  const go = (r, c) => {
    const at = r * target + c;
    if (r < 0 || c < 0 || r >= rows || c >= target || tiles[at] === 0) return -Infinity;
    if (at === tiles.length - 1) return 1;
    tiles[at] = 0;
    const best = Math.max(go(r + 1, c), go(r - 1, c), go(r, c + 1), go(r, c - 1));
    tiles[at] = 1;
    return best + 1;
  };
  return Math.max(0, go(0, 0));
}`,
        py: `def longestRoute(maze, target):
    tiles = list(maze)
    rows = len(tiles) // target

    def go(r, c):
        at = r * target + c
        if r < 0 or c < 0 or r >= rows or c >= target or tiles[at] == 0:
            return float("-inf")
        if at == len(tiles) - 1:
            return 1
        tiles[at] = 0
        best = max(go(r + 1, c), go(r - 1, c), go(r, c + 1), go(r, c - 1))
        tiles[at] = 1
        return best + 1

    return max(0, go(0, 0))`,
      }),
    },
    task: code({
      fn: "iceRoutes", params: ["maze", "target"], gives: "count", title: "Count the routes", brief: "maze holds the rows of a grid one after another, and target is its width. 1 is open and 0 is a wall. Return how many routes lead from the first tile to the last, moving up, down, left or right, without using a tile twice.",
      hints: ["Tile (r, c) is at index r * target + c. Copy the maze so that you can mark tiles.", "Set a tile to 0 while you explore from it, then set it back to 1."],
      tests: [["The practice maze", [1, 1, 1, 1, 0, 1, 1, 1, 1], 2, 3], ["Blocked", [1, 0, 0, 1], 0, 2], ["A corridor", [1, 1, 1], 1, 3], ["Open 3 by 3", [1, 1, 1, 1, 1, 1, 1, 1, 1], 12, 3], ["The start is a wall", [0, 1, 1, 1], 0, 2], ["Open 4 by 4", { n: 16, start: 1, step: 0 }, 184, 4]],
      js: `function iceRoutes(maze, target) {
  const tiles = [...maze], rows = tiles.length / target;
  const go = (r, c) => {
    const at = r * target + c;
    if (r < 0 || c < 0 || r >= rows || c >= target || tiles[at] === 0) return 0;
    if (at === tiles.length - 1) return 1;
    tiles[at] = 0;
    const routes = go(r + 1, c) + go(r - 1, c) + go(r, c + 1) + go(r, c - 1);
    tiles[at] = 1;
    return routes;
  };
  return go(0, 0);
}`,
      py: `def iceRoutes(maze, target):
    tiles = list(maze)
    rows = len(tiles) // target

    def go(r, c):
        at = r * target + c
        if not (0 <= r < rows and 0 <= c < target) or tiles[at] == 0:
            return 0
        if at == len(tiles) - 1:
            return 1
        tiles[at] = 0
        routes = go(r + 1, c) + go(r - 1, c) + go(r, c + 1) + go(r, c - 1)
        tiles[at] = 1
        return routes

    return go(0, 0)`,
    }),
  }),
];
