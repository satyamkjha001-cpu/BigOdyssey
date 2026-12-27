// The quests of Complexity Citadel.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

export const BIGO_QUESTS: Mission[] = [
  quest("growing-towers", "meadow", {
    tale: ["The Citadel's towers grow by themselves whenever a new traveller arrives.", "One gains a brick per traveller, another doubles every time. The builders only look at how tall they are today.", "Learn to tell how fast a tower grows, not how tall it is now.", "The fastest tower will crush the city, and today it's the smallest of all."],
    idea: ["Time complexity", "Big O says how the work grows with the input. Constant factors and smaller parts are left out.", "Use it to compare algorithms before you build them, and to foresee what big data will do.", "O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), from slow growth to fast", "The same letters describe memory", "A stopwatch measures one computer on one day. Big O holds for all of them, but hides constants, so for small inputs the simpler method can win."],
    example: (() => {
      const grow = (n: number) => grid(`Steps for n = ${n}`, [["1", String(n), String(n * n), n > 20 ? "a million" : String(2 ** n)]], { now: n > 20 ? [[0, 3]] : [] }, ["O(1)", "O(n)", "O(n²)", "O(2ⁿ)"]);
      return [
        frame("Four towers, with 4 travellers. They look much alike.", [grow(4)]),
        frame("Twice as many travellers.", [grow(8)], ["What happened to O(n²)?", ["It grew 4 times", "It doubled", "It stayed the same"], "Twice the input in both dimensions: 2 × 2 = 4."]),
        frame("At 20 travellers, O(2ⁿ) passes a million steps.", [grid("Steps for n = 20", [["1", "20", "400", "1,048,576"]], { now: [[0, 3]] }, ["O(1)", "O(n)", "O(n²)", "O(2ⁿ)"])]),
        frame("3n + 50 also counts as O(n). For large n, only the shape of the growth matters.", [grid("Steps", [["80", "350", "30,050"]], {}, ["n = 10", "n = 100", "n = 10,000"])]),
      ];
    })(),
    asks: [
      pick("cost", "What is the time complexity of this code?", ["O(n)", "O(1)", "O(n²)"], "Two loops one after the other make 2n steps, and the 2 is left out.", "for x in items:\n    print(x)\nfor x in items:\n    print(x)"),
      pick("choice", "An algorithm takes n² + 100n steps. What is its complexity?", ["O(n²)", "O(100n)", "O(n² + 100n)"], "For large n, the square is far bigger than the rest."),
      order("Put these in order, from the slowest growth to the fastest.", ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"], "For a million items that's 1, 20, a million, 20 million and a million million steps."),
      pick("choice", "Reading list[5] from a list of a million items takes how long?", ["O(1)", "O(n)", "O(log n)"], "The place is worked out directly from the index."),
    ],
  }),
  quest("nested-halls", "meadow", {
    tale: ["Behind each door in the Nested Halls is another hall with just as many doors.", "Guards checked ten doors in a minute, and promised to check a thousand in an hour. That was a week ago.", "Work out how much work loops inside loops really do.", "The thief leaves at dawn. If the search takes too long, nobody will be standing at the right door."],
    idea: ["Multiply inside, add after", "A loop inside a loop multiplies the steps. Loops one after the other only add up.", "Use it to read the cost straight from the code.", "O(n²) for two nested loops over n items", "O(1), unless something is stored", "Often the inner loop only searches for something. A set or a map does that in O(1), and turns O(n²) into O(n)."],
    example: [
      frame("For each of 4 doors, check 4 doors again.", [grid("Checks", [["1", "", "", ""], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]], { now: [[0, 0]] })]),
      frame("After the first round, 4 checks are done.", [grid("Checks", [["1", "2", "3", "4"], ["", "", "", ""], ["", "", "", ""], ["", "", "", ""]], { good: [[0, 0], [0, 1], [0, 2], [0, 3]] })], ["How many will it be in total?", ["16", "8", "4"], "4 rounds with 4 checks each."]),
      frame("If the inner loop starts after the outer one, about half is left: 6 pairs.", [grid("Pairs only", [["", "1", "2", "3"], ["", "", "4", "5"], ["", "", "", "6"], ["", "", "", ""]], { good: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] })]),
      frame("Half of n² is still O(n²). Twice the doors, still four times the work.", [grid("Pairs", [["6", "28", "120"]], {}, ["4 doors", "8 doors", "16 doors"])]),
    ],
    asks: [
      pick("predict", "What does this print?", ["10", "25", "20"], "4 + 3 + 2 + 1 + 0.", "n = 5\ncount = 0\nfor i in range(n):\n    for j in range(i + 1, n):\n        count += 1\nprint(count)"),
      pick("cost", "What is the time complexity?", ["O(n²)", "O(n)", "O(n³)"], "`in` on a list looks through the whole list. It's a hidden inner loop.", "for x in items:\n    if x * 2 in items:\n        print(x)"),
      pick("faster", "How do you bring that last code down to O(n)?", ["Put the items in a set first", "Sort the items", "Use a while loop"], "Looking in a set is O(1) on average."),
      pick("cost", "One loop runs over n customers, the loop inside it over m products. What is the complexity?", ["O(n × m)", "O(n + m)", "O(n²)"], "They're two different sizes, so both stay in the formula."),
    ],
  }),
  quest("halving-stairs", "meadow", {
    tale: ["The Halving Stairs lead down into the vault, and each flight skips half of the steps that are left.", "Nobody believes that a stairway with a billion steps can be walked in half a minute.", "Learn why halving makes huge problems small.", "The vault closes in thirty seconds, and it's a billion steps down."],
    idea: ["Logarithms", "log n is how often you can halve n until 1 is left. Each doubling of the input adds just one step.", "Expect it wherever the problem is cut by a fixed share: binary search, balanced trees, heaps.", "O(log n)", "O(1) in a loop, O(log n) with recursion", "O(log n) beats O(n) by far, but needs structure, such as sorted data. O(n log n) means log n rounds with n steps each, as in merge sort."],
    example: [
      frame("16 steps. Halve them.", [bag("Steps left", [16], { now: [0] })]),
      frame("8, then 4.", [bag("Steps left", [16, 8, 4], { now: [2] })], ["How many halvings until 1 is left?", ["4 in total", "8 in total", "16 in total"], "16, 8, 4, 2, 1: four halvings, so log₂ 16 = 4."]),
      frame("Done after 4 halvings.", [bag("Steps left", [16, 8, 4, 2, 1], { good: [4] })]),
      frame("Doubling the stairs adds a single halving each time.", [grid("Halvings", [["4", "5", "10", "20", "30"]], { good: [[0, 4]] }, ["16", "32", "1,024", "a million", "a billion"])]),
    ],
    asks: [
      pick("predict", "What does this print?", ["6", "32", "64"], "64 is halved 6 times: 32, 16, 8, 4, 2, 1.", "n, steps = 64, 0\nwhile n > 1:\n    n //= 2\n    steps += 1\nprint(steps)"),
      pick("cost", "What is the time complexity?", ["O(n log n)", "O(n²)", "O(log n)"], "The inner loop doubles j, so it runs log n times for each of the n rounds.", "for i in range(n):\n    j = 1\n    while j < n:\n        j *= 2"),
      pick("choice", "Binary search needs 20 looks for a million items. How many for two million?", ["21", "40", "20 million"], "One more halving gets you back to a million."),
      pick("choice", "Which loop is NOT logarithmic?", ["One that subtracts 2 each time", "One that divides by 3 each time", "One that doubles each time"], "Subtracting a fixed amount takes n / 2 steps, which is O(n)."),
    ],
  }),
  quest("cellar-space", "meadow", {
    tale: ["The Citadel's cellar is full to the ceiling with copies of copies of old lists.", "Every clerk who wanted to be faster kept another copy, and now the floor is giving way.", "Judge how much extra memory an algorithm needs, and when it is worth it.", "The last seal lies beneath the cellar. If the ceiling comes down, it's buried for good."],
    idea: ["Space complexity", "Count the extra memory as the input grows: new lists, maps, and waiting recursive calls.", "Think of it with huge data, small devices, or deep recursion.", "Often traded against memory: more memory, less time", "O(1) for a few variables, O(n) for a copy, O(depth) for recursion", "A set makes finding duplicates O(n) but takes O(n) memory. Sorting in place takes O(n log n) and hardly any. Neither is always better."],
    example: [
      frame("Method one: compare every pair. Slow, but it only needs two positions.", [row("List", [4, 7, 2, 7], { now: [0], hold: [1] }), bag("Extra memory", ["i", "j"])]),
      frame("Method two: remember everything in a set.", [row("List", [4, 7, 2, 7], { now: [3] }), bag("Extra memory", [4, 7, 2], { hold: [1] })], ["What did the speed cost?", ["Memory for up to n items", "Nothing", "The order of the list"], "O(n) time and O(n) space, instead of O(n²) time and O(1) space."]),
      frame("Method three: sort in place. Duplicates end up next to each other.", [row("List", [2, 4, 7, 7], { good: [2, 3] }), bag("Extra memory", ["i"])]),
      frame("Three correct answers with different prices.", [grid("Time and memory", [["n²", "n", "n log n"], ["1", "n", "1"]], { good: [[0, 1], [1, 0], [1, 2]] }, ["pairs", "set", "sort"])]),
    ],
    asks: [
      pick("cost", "How much extra space does this need?", ["O(n)", "O(1)", "O(n²)"], "The new list has one entry per item.", "def doubled(items):\n    out = []\n    for x in items:\n        out.append(x * 2)\n    return out"),
      pick("cost", "How much space does this need?", ["O(n), for the waiting calls", "O(1), it stores nothing", "O(log n)"], "Each call waits on the stack until the next one returns.", "def total(items, i=0):\n    if i == len(items):\n        return 0\n    return items[i] + total(items, i + 1)"),
      pick("world", "A sensor with tiny memory has to report the highest of a billion readings. What do you do?", ["Keep only the highest so far", "Store all and sort them", "Store all in a set"], "One variable is enough: O(1) space, and one pass."),
      pick("faster", "A table keeps n rows, but each row uses only the one before. What do you change?", ["Keep only two rows", "Keep twice as many rows", "Use recursion"], "Old rows are never read again, so they can go."),
    ],
  }),
];
