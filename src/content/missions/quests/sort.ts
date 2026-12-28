// The quests of Sorting Volcano.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const upTo = (k: number) => Array.from({ length: k }, (_, i) => i);
function bubbles(): Frame[] {
  const a = [5, 2, 4, 1], out = [frame("Four fire stones. Compare neighbours, and swap a pair that is the wrong way round.", [row("Stones", a)])];
  for (let end = a.length - 1; end > 0; end--) for (let i = 0; i < end; i++) {
    const [x, y] = [a[i], a[i + 1]], done = upTo(4).filter((k) => k > end);
    if (x > y) [a[i], a[i + 1]] = [y, x];
    out.push(frame(x > y ? `${x} is bigger than ${y}, so they swap.` : `${x} and ${y} are in order. Leave them.`, [row("Stones", a, { now: [i, i + 1], good: done })],
      end === 3 && i === 2 ? ["The first pass is over. What is certain now?", ["The biggest stone is in its final place", "All stones are sorted"], "The biggest stone wins every comparison, so it is carried to the end."] : undefined));
  }
  return [...out, frame("Everything is in place.", [row("Stones", a, { good: upTo(4) })])];
}
function embers(): Frame[] {
  const a = [7, 3, 9, 1, 5], out = [frame("Find the smallest ember and put it first. Then do the same with the rest.", [row("Embers", a)])];
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
    out.push(frame(`Look through indexes ${i} to 4. The smallest is ${a[m]}, at index ${m}.`, [row("Embers", a, { now: [m], good: upTo(i), hold: [i] })], i === 1 ? ["Where does it go?", ["To index 1, swapping with the ember there", "To the end of the row"], "Index 0 is finished, so index 1 is the next free place."] : undefined));
    [a[i], a[m]] = [a[m], a[i]];
    out.push(frame(`${a[i]} takes index ${i}.`, [row("Embers", a, { good: upTo(i + 1) })]));
  }
  return [...out, frame("The last one is the biggest, so it is already right.", [row("Embers", a, { good: upTo(5) })])];
}
function coals(): Frame[] {
  const a = [6, 2, 8, 4], out = [frame("Hold the coals like cards. The first one alone is sorted.", [row("Hand", a, { good: [0] })])];
  for (let i = 1; i < a.length; i++) {
    const v = a[i]; let j = i;
    out.push(frame(`Pick up ${v}.`, [row("Hand", a, { now: [i], good: upTo(i) })], i === 3 ? ["Which coals have to move right to make room for 4?", ["8 and 6", "Only 8", "2, 6 and 8"], "Both are bigger than 4. 2 is smaller, so 4 goes just after it."] : undefined));
    while (j > 0 && a[j - 1] > v) { a[j] = a[j - 1]; j--; }
    a[j] = v;
    out.push(frame(j === i ? `${v} is already in place.` : `Bigger coals move right, and ${v} drops in at index ${j}.`, [row("Hand", a, { now: [j], good: upTo(i + 1) })]));
  }
  return out;
}

export const SORT_QUESTS: Mission[] = [
  quest("stones-in-order", "desert", {
    tale: ["The volcano sleeps as long as its fire stones lie in rising order. This morning, smoke is rising.", "An earthquake moved some stones, and nobody can tell how bad it is.", "Measure the disorder: count the places where a stone is bigger than the one after it.", "The smiths will only light the forge if you can prove that the row is broken."],
    idea: ["Checking order", "A row is sorted when no stone is bigger than its right neighbour. Checking neighbours is enough.", "Use it before sorting, or before you trust a binary search.", "O(n): each pair once", "O(1)", "Comparing every stone with every other finds the same thing in O(n²). Neighbours are enough, because order passes along the row."],
    example: [
      frame("Is this row sorted? Compare each stone with its right neighbour.", [row("Stones", [2, 5, 3, 7, 6])]),
      frame("2 then 5: fine.", [row("Stones", [2, 5, 3, 7, 6], { now: [0, 1] })]),
      frame("5 then 3.", [row("Stones", [2, 5, 3, 7, 6], { now: [1, 2] })], ["What does this pair tell you?", ["The row isn't sorted", "Nothing yet"], "One pair that falls is enough to prove it."]),
      frame("7 then 6 falls as well. There are two breaks, so the row needs sorting.", [row("Stones", [2, 5, 3, 7, 6], { now: [3, 4], hold: [1, 2] })]),
    ],
    asks: [
      pick("choice", "Which row is sorted from smallest to largest?", ["[1, 4, 4, 9]", "[1, 4, 3, 9]", "[9, 4, 4, 1]"], "Equal neighbours are fine. Only a fall breaks the order."),
      pick("predict", "What does this print?", ["2", "1", "3"], "8 to 3 falls, and 6 to 1 falls.", "a = [8, 3, 6, 1]\nbreaks = 0\nfor i in range(len(a) - 1):\n    if a[i] > a[i + 1]:\n        breaks += 1\nprint(breaks)"),
      pick("world", "Why do shops keep their price list sorted?", ["So that one price can be found quickly", "So that it takes less memory", "So that prices never repeat"], "Order lets you halve the list with each look. It doesn't change how many prices there are."),
    ],
    twist: {
      story: "The smiths can't wait for the whole row to be sorted. They'll start on the longest stretch of neighbours that is in order already.",
      why: "Before, every break was simply counted. Now a break ends one stretch and starts the next, so you need two numbers: the length of this stretch and the best length so far.",
      task: code({
        fn: "longestCalm", params: ["stones"], gives: "count", title: "Find the longest calm stretch", brief: "Return the length of the longest stretch of neighbours in which no stone is bigger than the one after it. An empty row gives 0.",
        hints: ["Count how long the current stretch is.", "When a stone is smaller than the one before it, a new stretch begins, and its length is 1.", "Compare with the best length after every stone, or you'll miss a stretch that runs to the end."],
        tests: [["After the earthquake", [2, 5, 3, 7, 6], 2], ["Already sorted", [1, 2, 2, 3], 4], ["Upside down", [9, 5, 1], 1], ["The best is at the end", [8, 1, 6, 2, 3, 3, 9], 4], ["No stones", [], 0], ["400 rising stones", { n: 400, start: 1, step: 2 }, 400]],
        js: `function longestCalm(stones) {
  let best = 0, length = 0, before = -Infinity;
  for (let i = 0; i < stones.length; i++) {
    const stone = stones[i];
    length = stone >= before ? length + 1 : 1;
    best = Math.max(best, length);
    before = stone;
  }
  return best;
}`,
        py: `def longestCalm(stones):
    best, length = 0, 0
    before = float("-inf")
    for stone in stones:
        length = length + 1 if stone >= before else 1
        best = max(best, length)
        before = stone
    return best`,
      }),
    },
    task: code({
      fn: "countBreaks", params: ["stones"], gives: "count", title: "Measure the damage", brief: "Return how many stones are bigger than the stone right after them. A sorted row gives 0.",
      hints: ["Stop at the second to last index, because the last stone has no right neighbour."],
      tests: [["After the earthquake", [2, 5, 3, 7, 6], 2], ["Already sorted", [1, 2, 2, 3], 0], ["Upside down", [9, 5, 1], 2], ["One stone", [4], 0], ["400 falling stones", { n: 400, start: 800, step: -2 }, 399]],
      js: `function countBreaks(stones) {
  let breaks = 0;
  for (let i = 0; i + 1 < stones.length; i++) {
    if (stones[i] > stones[i + 1]) breaks++;
  }
  return breaks;
}`,
      py: `def countBreaks(stones):
    breaks = 0
    for i in range(len(stones) - 1):
        if stones[i] > stones[i + 1]:
            breaks += 1
    return breaks`,
    }),
  }),
  quest("rising-bubbles", "desert", {
    tale: ["Old Brakka sorts fire stones the way his grandfather did: only touching two neighbours at a time.", "His bridge is so narrow that no stone can be carried past another, only swapped.", "Work out how many swaps Brakka will need.", "Each swap cools the bridge a little. If he runs out of time halfway, the stones and Brakka go into the lava."],
    idea: ["Bubble sort", "Pass along the row and swap neighbours that are out of order. Big values rise to the end like bubbles.", "Use it to learn, or on tiny or nearly sorted rows.", "O(n²), or O(n) if already sorted and you stop early", "O(1): it sorts in place", "Merge sort needs O(n log n), which is far less on big rows. Bubble sort's strengths are simplicity and keeping equal items in order."],
    example: bubbles(),
    asks: [
      pick("choice", "After one full pass over [4, 9, 2, 7], what is the row?", ["[4, 2, 7, 9]", "[2, 4, 7, 9]", "[4, 2, 9, 7]"], "9 swaps with 2, then with 7. One pass only guarantees the biggest."),
      pick("faster", "The row is often sorted already. How can bubble sort notice?", ["Stop when a pass makes no swaps", "Run fewer passes", "Start from the right"], "A pass without a swap means that every neighbour is in order, so you're done after O(n)."),
      bug("This should be bubble sort. Which line is wrong?", "for end in range(len(a) - 1, 0, -1):\n    for i in range(end):\n        if a[i] > a[i + 1]:\n            a[i] = a[i + 1]", 4, "This overwrites one stone with the other, so a value is lost. The two must be swapped."),
    ],
    twist: {
      story: "Brakka has learned to stop: as soon as a pass changes nothing, he goes home. The bridge cools once for every pass that he does need.",
      why: "Swaps no longer count one by one. A pass counts once, whether it makes one swap or a hundred, so each pass has to remember if anything moved.",
      time: "O(n × passes): O(n) for a sorted row, O(n²) at worst", space: "O(n) for the copy",
      task: code({
        fn: "countPasses", params: ["stones"], gives: "count", title: "Count Brakka's passes", brief: "Bubble sort goes over the row again and again, from left to right, until nothing moves. Return how many passes make at least one swap. Copy the stones first: the original row can't be changed.",
        hints: ["Use a loop that repeats while the last pass has moved something.", "Before each pass, note that nothing has moved yet. Every swap changes that note.", "Count the pass when it is over, and only if something moved."],
        tests: [["Brakka's row", [5, 2, 4, 1], 3], ["Already sorted", [1, 2, 3], 0], ["A big stone in front", [9, 1, 2, 3], 1], ["A small stone at the back", [2, 3, 4, 1], 3], ["Equal stones", [2, 2, 1], 2], ["60 falling stones", { n: 60, start: 100, step: -1 }, 59]],
        js: `function countPasses(stones) {
  const a = [...stones];
  let passes = 0, moved = true;
  while (moved) {
    moved = false;
    for (let i = 0; i + 1 < a.length; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        moved = true;
      }
    }
    if (moved) passes++;
  }
  return passes;
}`,
        py: `def countPasses(stones):
    a = list(stones)
    passes, moved = 0, True
    while moved:
        moved = False
        for i in range(len(a) - 1):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                moved = True
        if moved:
            passes += 1
    return passes`,
      }),
    },
    task: code({
      fn: "countSwaps", params: ["stones"], gives: "count", title: "Count Brakka's swaps", brief: "Return how many swaps of neighbours bubble sort needs. Copy the stones first: the original row can't be changed.",
      hints: ["Copy stones into a new list, then run bubble sort on the copy.", "Add 1 each time you swap."],
      tests: [["Brakka's row", [5, 2, 4, 1], 5], ["Already sorted", [1, 2, 3], 0], ["Upside down", [4, 3, 2, 1], 6], ["Equal stones", [2, 2, 1], 2], ["60 falling stones", { n: 60, start: 100, step: -1 }, 1770]],
      js: `function countSwaps(stones) {
  const a = [...stones];
  let swaps = 0;
  for (let end = a.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swaps++;
      }
    }
  }
  return swaps;
}`,
      py: `def countSwaps(stones):
    a = list(stones)
    swaps = 0
    for end in range(len(a) - 1, 0, -1):
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swaps += 1
    return swaps`,
    }),
  }),
  quest("smallest-ember", "desert", {
    tale: ["The embers must be placed on the altar from coolest to hottest.", "Lifting an ember burns your gloves, but looking at one costs nothing.", "Sort the embers while lifting as few as possible.", "You have one pair of gloves. When they burn through, the ceremony ends and the mountain wakes."],
    idea: ["Selection sort", "Find the smallest value that is left, and swap it into the next place. Repeat.", "Use it when moving items is expensive and comparing is cheap.", "O(n²), even on a sorted row", "O(1)", "It makes at most n - 1 swaps, far fewer than bubble sort. But it can't stop early, and it may change the order of equal items."],
    example: embers(),
    asks: [
      order("Put one round of selection sort in order.", ["Assume the first unsorted value is the smallest", "Compare it with every other unsorted value", "Remember the index of anything smaller", "Swap the smallest into the first unsorted place"], "The swap comes last, once you're sure which one is smallest."),
      pick("cost", "How many swaps does selection sort make for 1,000 embers, at most?", ["999", "1,000,000", "10"], "One per place, and the last place fills itself."),
      pick("predict", "What does this print?", ["[1, 8, 6, 4]", "[1, 4, 6, 8]", "[4, 8, 6, 1]"], "One round only: 1 swaps with the 4 at the front.", "a = [4, 8, 6, 1]\nm = 0\nfor j in range(1, 4):\n    if a[j] < a[m]:\n        m = j\na[0], a[m] = a[m], a[0]\nprint(a)"),
    ],
    twist: {
      story: "The priest needs only the coolest few embers today. The others may lie as they are, and your gloves should last until tomorrow.",
      why: "Selection sort finishes one place per round. After target rounds the first target places are final, so you can stop there and leave the rest unsorted.",
      time: "O(n × target): one search for each ember you need", space: "O(n) for the copy",
      task: code({
        fn: "heatOfCoolest", params: ["embers", "target"], gives: "amount", title: "Take only the coolest", brief: "Return the total heat of the target coolest embers. target is never more than the number of embers, and 0 embers have no heat.",
        hints: ["What is certain about the front of the row after two rounds of selection sort?", "Run only target rounds, and add up the ember that each round puts in place."],
        tests: [["The altar", [7, 3, 9, 1, 5], 4, 2], ["None at all", [4, 2], 0, 0], ["Equal embers", [2, 2, 1], 3, 2], ["All of them", [5, 4, 3], 12, 3], ["One ember", [6], 6, 1], ["600 falling embers", { n: 600, start: 700, step: -1 }, 1055, 10]],
        js: `function heatOfCoolest(embers, target) {
  const a = [...embers];
  let heat = 0;
  for (let i = 0; i < target; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[m]) m = j;
    }
    [a[i], a[m]] = [a[m], a[i]];
    heat += a[i];
  }
  return heat;
}`,
        py: `def heatOfCoolest(embers, target):
    a = list(embers)
    heat = 0
    for i in range(target):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
        heat += a[i]
    return heat`,
      }),
    },
    task: code({
      fn: "countLifts", params: ["embers"], gives: "count", title: "Save your gloves", brief: "Return how many swaps selection sort makes, going from smallest to largest. Don't count a round where the smallest is already in place. If the smallest value repeats, take the first one.",
      hints: ["Work on a copy of the row.", "In round i, find the index m of the smallest value from i onwards. Swap and count only if m isn't i."],
      tests: [["The altar", [7, 3, 9, 1, 5], 2], ["Already sorted", [1, 2, 3], 0], ["Upside down", [5, 4, 3, 2, 1], 2], ["One ember", [6], 0], ["80 falling embers", { n: 80, start: 200, step: -1 }, 40]],
      js: `function countLifts(embers) {
  const a = [...embers];
  let lifts = 0;
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[m]) m = j;
    }
    if (m !== i) {
      [a[i], a[m]] = [a[m], a[i]];
      lifts++;
    }
  }
  return lifts;
}`,
      py: `def countLifts(embers):
    a = list(embers)
    lifts = 0
    for i in range(len(a) - 1):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        if m != i:
            a[i], a[m] = a[m], a[i]
            lifts += 1
    return lifts`,
    }),
  }),
  quest("card-of-coals", "desert", {
    tale: ["Coals come down the chute one at a time, and each must be in place before the next one lands.", "You can't wait for all of them to arrive before you start sorting.", "Keep the coals you hold in order as each new one arrives.", "The forge draws from your hand at any moment. A coal out of order cracks the blade being made."],
    idea: ["Insertion sort", "Keep the left part sorted. Take the next value, move bigger ones right, and drop it into the gap.", "Use it when items arrive one by one, or when the row is short or nearly sorted.", "O(n²), but O(n) on a nearly sorted row", "O(1)", "Selection sort always does all of its comparisons. Insertion sort does little when little is wrong, so real libraries use it for short pieces."],
    example: coals(),
    asks: [
      pick("world", "You add one new name to a long, sorted guest list. Which method fits?", ["Insertion: slide it into place", "Selection: search for the smallest again", "Bubble: pass over the list n times"], "Everything else is in order already, so one insertion finishes the job."),
      pick("fill", "Which condition keeps moving bigger coals to the right?", ["while j > 0 and a[j - 1] > v:", "while j > 0 and a[j - 1] < v:", "while a[j - 1] > v:"], "Move on while the left neighbour is bigger, and check j > 0 so you don't fall off the front.", "v = a[i]\nj = i\n________\n    a[j] = a[j - 1]\n    j -= 1\na[j] = v"),
      pick("cost", "Which row makes insertion sort slowest?", ["One in falling order", "One in rising order", "One where all values are equal"], "Every new value has to pass everything before it."),
    ],
    twist: {
      story: "Each time a coal lands, the forge draws heat from the middle of your hand. The smith wants to know how much it drew in all.",
      why: "Sorting once at the end can't answer this, because the middle is needed after every coal. Insertion sort keeps the hand in order all the time, so the middle can be read at any moment.",
      task: code({
        fn: "sumOfMiddles", params: ["coals"], gives: "amount", title: "Feed the forge as they land", brief: "The coals land one by one. After each one, look at your sorted hand and note the coal at index n / 2, rounded down, where n is how many you hold now. Return the sum of all notes.",
        hints: ["Keep a sorted list and put each new coal in its place.", "After each insertion, read the middle before the next coal lands.", "With one coal the middle is index 0. With two or three it is index 1."],
        tests: [["The chute", [6, 2, 8, 4], 24], ["Three coals", [3, 1, 2], 8], ["Already sorted", [1, 2, 3, 4], 8], ["Equal coals", [5, 5], 10], ["No coals", [], 0], ["60 falling coals", { n: 60, start: 60, step: -1 }, 2730]],
        js: `function sumOfMiddles(coals) {
  const hand = [];
  let sum = 0;
  for (let i = 0; i < coals.length; i++) {
    const coal = coals[i];
    let j = hand.length;
    while (j > 0 && hand[j - 1] > coal) {
      hand[j] = hand[j - 1];
      j--;
    }
    hand[j] = coal;
    sum += hand[Math.floor(hand.length / 2)];
  }
  return sum;
}`,
        py: `def sumOfMiddles(coals):
    hand = []
    total = 0
    for coal in coals:
        hand.append(coal)
        j = len(hand) - 1
        while j > 0 and hand[j - 1] > coal:
            hand[j] = hand[j - 1]
            j -= 1
        hand[j] = coal
        total += hand[len(hand) // 2]
    return total`,
      }),
    },
    task: code({
      fn: "countShifts", params: ["coals"], gives: "count", title: "Sort as they land", brief: "Return how many times insertion sort moves a coal one place to the right to make room.",
      hints: ["Copy the row. For each i from 1, save v = a[i] and walk left.", "Count 1 for every bigger coal you move right."],
      tests: [["The chute", [6, 2, 8, 4], 3], ["Already sorted", [1, 2, 3, 4], 0], ["Upside down", [3, 2, 1], 3], ["Equal coals", [5, 5, 5], 0], ["One late coal", [2, 3, 4, 5, 1], 4], ["60 falling coals", { n: 60, start: 60, step: -1 }, 1770]],
      js: `function countShifts(coals) {
  const a = [...coals];
  let shifts = 0;
  for (let i = 1; i < a.length; i++) {
    const v = a[i];
    let j = i;
    while (j > 0 && a[j - 1] > v) {
      a[j] = a[j - 1];
      j--;
      shifts++;
    }
    a[j] = v;
  }
  return shifts;
}`,
      py: `def countShifts(coals):
    a = list(coals)
    shifts = 0
    for i in range(1, len(a)):
        v = a[i]
        j = i
        while j > 0 and a[j - 1] > v:
            a[j] = a[j - 1]
            j -= 1
            shifts += 1
        a[j] = v
    return shifts`,
    }),
  }),
  quest("two-rivers", "desert", {
    tale: ["Two rivers of fire meet at the forge, each carrying stones in rising order.", "The smiths used to mix both into one heap and sort it again, wasting the order they already had.", "Join sorted rows into one, and use that to sort a whole mountain of stones.", "There are thousands of stones and the lava is a day away. The slow sorts would take a month."],
    idea: ["Merge sort", "Split the row in half until single stones remain, then merge sorted halves by always taking the smaller front stone.", "Use it on large data, when equal items must keep their order, or when data comes in sorted pieces.", "O(n log n), always", "O(n) for merging", "Quick sort is often faster and needs less memory, but its worst case is O(n²). The simple sorts are O(n²) on any big scattered row."],
    example: [
      frame("Split until every piece has one stone. One stone is always sorted.", [row("Whole", [6, 3, 8, 1]), bag("Pieces", ["6", "3", "8", "1"])]),
      frame("Merge neighbours: 3 and 6, then 1 and 8.", [bag("Left", [3, 6], { good: [0, 1] }), bag("Right", [1, 8], { good: [0, 1] })]),
      frame("Now merge the two halves. Only the front stones matter.", [bag("Left", [3, 6], { now: [0] }), bag("Right", [1, 8], { now: [0] }), bag("Merged", [])], ["Which stone goes first?", ["1", "3", "6"], "Both halves are sorted, so the smallest of all must be at one of the two fronts."]),
      frame("Take 1. Now 3 and 8 are at the front.", [bag("Left", [3, 6], { now: [0] }), bag("Right", [8], { now: [0] }), bag("Merged", [1], { good: [0] })]),
      frame("Take 3, then 6. The left side is empty.", [bag("Left", []), bag("Right", [8], { now: [0] }), bag("Merged", [1, 3, 6], { good: [0, 1, 2] })]),
      frame("Take the rest. Each level of merging touches every stone once, and there are only log n levels.", [bag("Merged", [1, 3, 6, 8], { good: [0, 1, 2, 3] })]),
    ],
    asks: [
      order("Put merge sort in order.", ["Return if there is one stone or none", "Split the row in half", "Sort each half the same way", "Merge the two sorted halves"], "Small pieces are sorted first. Merging is the last thing that happens at each level."),
      pick("choice", "How many levels of splitting do 1,024 stones need?", ["10", "512", "1,024"], "Halving 1,024 ten times leaves single stones."),
      bug("This merges two sorted lists. Which line is wrong?", "out = []\nwhile left and right:\n    if left[0] <= right[0]: out.append(left.pop(0))\n    else: out.append(right.pop(0))\nreturn out", 5, "When one side runs out, the other may still hold stones. They have to be added: out + left + right."),
    ],
    twist: {
      story: "This time the rivers aren't joined. The smiths want to know which stone sizes both rivers carry, because those can be forged in pairs.",
      why: "It is still the walk of a merge, with a finger on the front of each river. But now a stone counts only when both fronts are equal, and then both fingers move.",
      time: "O(n): each step passes at least one stone", space: "O(1): two positions",
      task: code({
        fn: "sharedStones", params: ["stones", "target"], gives: "count", title: "Compare the two rivers", brief: "The first target numbers are the left river, and the rest are the right river. Each river rises from stone to stone and never repeats a number. Return how many numbers are in both rivers.",
        hints: ["Start one position at index 0 and the other at index target.", "If one front is smaller, it can't be in the other river any more. Move past it.", "Stop as soon as one river is used up."],
        tests: [["Two short rivers", [1, 3, 6, 3, 6, 8], 2, 3], ["Nothing in common", [1, 2, 3, 4], 0, 2], ["The same river twice", [2, 5, 9, 2, 5, 9], 3, 3], ["The left river is dry", [4, 7], 0, 0], ["Very different lengths", [5, 1, 2, 3, 4, 5], 1, 1], ["Two rivers of 400", Array.from({ length: 800 }, (_, i) => (i < 400 ? i * 2 : (i - 400) * 3)), 134, 400]],
        js: `function sharedStones(stones, target) {
  let i = 0, j = target, shared = 0;
  while (i < target && j < stones.length) {
    const left = stones[i], right = stones[j];
    if (left === right) shared++;
    if (left <= right) i++;
    if (right <= left) j++;
  }
  return shared;
}`,
        py: `def sharedStones(stones, target):
    i, j, shared = 0, target, 0
    while i < target and j < len(stones):
        left, right = stones[i], stones[j]
        if left == right:
            shared += 1
        if left <= right:
            i += 1
        if right <= left:
            j += 1
    return shared`,
      }),
    },
    task: code({
      fn: "countCrossings", params: ["stones"], gives: "count", title: "Count the crossings", brief: "A crossing is a pair where a bigger stone comes anywhere before a smaller one. Return how many there are. Merge sort can count them as it works.",
      hints: ["Copy the row, then write a helper that sorts a list and returns its count.", "When you take a stone from the right half, it crosses every stone still waiting in the left half."],
      tests: [["The forge", [6, 3, 8, 1], 4], ["Already sorted", [1, 2, 3], 0], ["Upside down", [4, 3, 2, 1], 6], ["Equal stones", [2, 2, 1, 1], 4], ["No stones", [], 0], ["2,000 falling stones", { n: 2000, start: 2000, step: -1 }, 1999000]],
      js: `function countCrossings(stones) {
  let count = 0;
  const sort = (a) => {
    if (a.length < 2) return a;
    const half = a.length >> 1;
    const left = sort(a.slice(0, half)), right = sort(a.slice(half));
    const out = [];
    let i = 0, j = 0;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) out.push(left[i++]);
      else {
        out.push(right[j++]);
        count += left.length - i;
      }
    }
    return [...out, ...left.slice(i), ...right.slice(j)];
  };
  sort([...stones]);
  return count;
}`,
      py: `def countCrossings(stones):
    def sort(a):
        if len(a) < 2:
            return a, 0
        half = len(a) // 2
        left, x = sort(a[:half])
        right, y = sort(a[half:])
        out, count, i, j = [], x + y, 0, 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i])
                i += 1
            else:
                out.append(right[j])
                j += 1
                count += len(left) - i
        return out + left[i:] + right[j:], count
    return sort(list(stones))[1]`,
    }),
  }),
  quest("pivot-stone", "desert", {
    tale: ["The master smith never sorts the whole pile. She picks one stone and shouts: smaller left, bigger right!", "Today the king wants only the third smallest stone, and sorting everything would take too long.", "Use a pivot to find the stone of a given rank.", "Only that stone fits the lock on the seal's chamber, and every other one will jam it."],
    idea: ["Quick sort and partitioning", "Pick a pivot, put smaller values on its left and bigger ones on its right. The pivot is now in its final place. Repeat on the sides.", "Use it for fast general sorting in memory, or to find the k-th smallest by following one side only.", "O(n log n) on average, O(n²) with unlucky pivots", "O(log n) for the calls when done in place", "Merge sort never has a bad day but needs O(n) extra space. Choosing a random pivot makes quick sort's bad day very unlikely."],
    example: [
      frame("Choose a pivot. Here it's the last stone, 5.", [row("Stones", [8, 2, 6, 3, 5], { hold: [4] })]),
      frame("Smaller stones go left, bigger ones go right.", [bag("Smaller", [2, 3]), bag("Pivot", [5], { hold: [0] }), bag("Bigger", [8, 6])], ["What is certain about the 5?", ["It's in its final place", "It's the middle value", "Its neighbours are final"], "Two stones are smaller, so 5 belongs at index 2, whatever happens to the sides."]),
      frame("Do the same on each side. 2 and 3 are in order, 8 and 6 become 6 and 8.", [row("Stones", [2, 3, 5, 6, 8], { good: [0, 1, 2, 3, 4] })]),
      frame("Do you only need the 4th smallest? Three stones are at or before the pivot, so look only among the bigger ones.", [bag("Smaller", [2, 3], { off: [0, 1] }), bag("Pivot", [5], { off: [0] }), bag("Bigger", [8, 6], { now: [0, 1] })]),
    ],
    asks: [
      pick("choice", "[7, 1, 9, 4] is split around the pivot 4. Which stones go left?", ["Only 1", "1 and 7", "7, 1 and 9"], "Only 1 is smaller than 4, so 4 ends up at index 1."),
      pick("cost", "When is quick sort slow if the last stone is always the pivot?", ["When the row is already sorted", "When the row is well mixed", "When the row is short"], "Each split then removes only the pivot, which gives n rounds and O(n²)."),
      pick("faster", "How do you make that bad case very unlikely?", ["Pick a random pivot", "Always pick the first stone", "Sort twice"], "No fixed arrangement of the stones can be bad for every random choice."),
    ],
    twist: {
      story: "The next lock counts from the top, and it doesn't care how many stones have the same size. It wants the third biggest size, not the third biggest stone.",
      why: "Two things turn round. You follow the bigger side first, and equal stones use up a single rank, so the repeats have to go before you count.",
      space: "O(n) for the different sizes",
      task: code({
        fn: "sizeOfRank", params: ["stones", "target"], gives: "amount", title: "The size of the right rank", brief: "Return the target-th biggest size, where 1 means the biggest. Stones of equal size share one rank. Return -1 if there are fewer than target different sizes. All sizes are above 0.",
        hints: ["What happens to the ranks if you first throw out every repeat?", "Split around a pivot as before, but look among the bigger ones first.", "If exactly target - 1 sizes are bigger than the pivot, the pivot is the answer."],
        tests: [["The smith's pile", [8, 2, 6, 3, 5], 5, 3], ["The biggest repeats", [9, 9, 4, 9, 7], 7, 2], ["Only one size", [3, 3, 3], -1, 2], ["The smallest", [4, 9, 1], 1, 3], ["No stones", [], -1, 1], ["900 sorted stones", { n: 900, start: 5, step: 2 }, 1785, 10]],
        js: `function sizeOfRank(stones, target) {
  let a = [...new Set([...stones])], k = target;
  while (a.length) {
    const pivot = a[Math.floor(Math.random() * a.length)];
    const bigger = a.filter((v) => v > pivot);
    if (k <= bigger.length) a = bigger;
    else if (k === bigger.length + 1) return pivot;
    else {
      a = a.filter((v) => v < pivot);
      k -= bigger.length + 1;
    }
  }
  return -1;
}`,
        py: `import random

def sizeOfRank(stones, target):
    a, k = list(set(stones)), target
    while a:
        pivot = random.choice(a)
        bigger = [v for v in a if v > pivot]
        if k <= len(bigger):
            a = bigger
        elif k == len(bigger) + 1:
            return pivot
        else:
            a = [v for v in a if v < pivot]
            k -= len(bigger) + 1
    return -1`,
      }),
    },
    task: code({
      fn: "stoneOfRank", params: ["stones", "target"], gives: "value", title: "The stone of the right rank", brief: "Return the target-th smallest stone. 1 means the smallest. target is always valid, and equal stones each count.",
      hints: ["Split a copy into smaller, equal and bigger around a pivot.", "If target fits inside smaller, search there. If it fits within smaller plus equal, the pivot is the answer. Otherwise search bigger with a reduced target."],
      tests: [["The smith's pile", [8, 2, 6, 3, 5], 5, 3], ["The smallest", [4, 9, 1], 1, 1], ["The biggest", [4, 9, 1], 9, 3], ["Equal stones", [3, 1, 3, 3], 3, 2], ["900 sorted stones", { n: 900, start: 5, step: 2 }, 903, 450]],
      js: `function stoneOfRank(stones, target) {
  let a = [...stones], k = target;
  while (true) {
    const pivot = a[Math.floor(Math.random() * a.length)];
    const smaller = a.filter((v) => v < pivot), bigger = a.filter((v) => v > pivot);
    const upToPivot = a.length - bigger.length;
    if (k <= smaller.length) a = smaller;
    else if (k <= upToPivot) return pivot;
    else {
      a = bigger;
      k -= upToPivot;
    }
  }
}`,
      py: `import random

def stoneOfRank(stones, target):
    a, k = list(stones), target
    while True:
        pivot = random.choice(a)
        smaller = [v for v in a if v < pivot]
        bigger = [v for v in a if v > pivot]
        up_to_pivot = len(a) - len(bigger)
        if k <= len(smaller):
            a = smaller
        elif k <= up_to_pivot:
            return pivot
        else:
            a = bigger
            k -= up_to_pivot`,
    }),
  }),
  quest("ember-tally", "desert", {
    tale: ["A landslide drops hundreds of thousands of embers, but each has one of only a few heat levels.", "Comparing them two by two is hopeless, even with the best sort.", "Sort without comparing: count how many embers there are of each level.", "The vents close in an hour. After that, the heat has nowhere to go but up."],
    idea: ["Counting sort", "Count how often each value appears, then write the values back in order.", "Use it for whole numbers from a small, known range, such as ages, grades or levels.", "O(n + k), where k is the size of the range", "O(k) for the counts, plus the output", "No sort that compares can beat O(n log n). Counting avoids comparing, but wastes memory if the range is huge."],
    example: [
      frame("Seven embers with levels from 0 to 3.", [bag("Embers", [2, 0, 3, 2, 1, 2, 0]), row("Counts", [0, 0, 0, 0])]),
      frame("Walk past once, adding 1 to the count of each level.", [bag("Embers", [2, 0, 3, 2, 1, 2, 0], { hold: [0, 1, 2, 3, 4, 5, 6] }), row("Counts", [2, 1, 3, 1], { now: [0, 1, 2, 3] })], ["What does the 3 at index 2 mean?", ["Three embers have level 2", "Two embers have level 3"], "The index is the level, and the value is how many."]),
      frame("Write each level as often as it was counted.", [row("Counts", [2, 1, 3, 1]), bag("Sorted", [0, 0, 1, 2, 2, 2, 3], { good: [0, 1, 2, 3, 4, 5, 6] })]),
    ],
    asks: [
      pick("world", "Which data suits counting sort best?", ["A million exam grades from 0 to 100", "Ten bank balances up to a billion", "A thousand names"], "Many values with a small range. A billion counters for ten balances would be absurd."),
      pick("predict", "What does this print?", ["[1, 0, 2, 1]", "[0, 2, 2, 3]", "[1, 2, 1]"], "There is one 0, no 1, two 2s and one 3.", "counts = [0] * 4\nfor v in [2, 3, 0, 2]:\n    counts[v] += 1\nprint(counts)"),
      pick("cost", "There are n values from 0 to k. What is the time?", ["O(n + k)", "O(n log n)", "O(n × k)"], "One pass over the values, and one over the counters."),
    ],
    twist: {
      story: "Night falls, and frost creeps over the landslide. Some embers are now colder than zero.",
      why: "A counter can't have a negative index. So every level is shifted by 20 on the way in, and shifted back on the way out.",
      task: code({
        fn: "middleChill", params: ["embers"], gives: "value", title: "The middle ember in the frost", brief: "Every ember is from -20 to 20. Return the value that would be at index n / 2, rounded down, if the row were sorted. There is always at least one ember.",
        hints: ["How many different levels are there from -20 to 20?", "Which index would you give to level -20? And to level 0?", "Counter 0 belongs to -20, so the ember v is counted at v + 20."],
        tests: [["Frost on the landslide", [-2, 0, 3, -5, 1], 0], ["Two embers", [4, -9], 4], ["One cold ember", [-7], -7], ["The coldest and the hottest", [20, -20, -20], -20], ["All frozen", [-3, -1, -2, -4], -2], ["5,000 equal embers", { n: 5000, start: -8, step: 0 }, -8]],
        js: `function middleChill(embers) {
  const counts = Array(41).fill(0);
  for (let i = 0; i < embers.length; i++) counts[embers[i] + 20]++;
  const middle = Math.floor(embers.length / 2);
  let seen = 0;
  for (let k = 0; k < counts.length; k++) {
    seen += counts[k];
    if (seen > middle) return k - 20;
  }
}`,
        py: `def middleChill(embers):
    counts = [0] * 41
    for heat in embers:
        counts[heat + 20] += 1
    middle = len(embers) // 2
    seen = 0
    for k in range(41):
        seen += counts[k]
        if seen > middle:
            return k - 20`,
      }),
    },
    task: code({
      fn: "middleHeat", params: ["embers"], gives: "value", title: "The middle ember", brief: "Every ember is from 0 to 9. Return the value that would be at index n / 2, rounded down, if the row were sorted. There is always at least one ember.",
      hints: ["Make ten counters and count each value.", "Walk the counters from 0, adding them up, until the total is more than n / 2 rounded down."],
      tests: [["The landslide", [2, 0, 3, 2, 1, 2, 0], 2], ["Two embers", [9, 1], 9], ["One ember", [4], 4], ["All equal", [5, 5, 5], 5], ["Mostly cold", [0, 0, 0, 9, 9], 0], ["5,000 equal embers", { n: 5000, start: 7, step: 0 }, 7]],
      js: `function middleHeat(embers) {
  const counts = Array(10).fill(0);
  for (let i = 0; i < embers.length; i++) counts[embers[i]]++;
  const middle = Math.floor(embers.length / 2);
  let seen = 0;
  for (let heat = 0; heat < 10; heat++) {
    seen += counts[heat];
    if (seen > middle) return heat;
  }
}`,
      py: `def middleHeat(embers):
    counts = [0] * 10
    for heat in embers:
        counts[heat] += 1
    middle = len(embers) // 2
    seen = 0
    for heat in range(10):
        seen += counts[heat]
        if seen > middle:
            return heat`,
    }),
  }),
  quest("great-forge", "desert", {
    tale: ["The Great Forge is lit at last. Each smith has written down when their shift starts and ends.", "Shifts overlap, the list is in no order, and every smith at work needs an anvil of their own.", "Find out how many anvils are needed at the busiest moment.", "Anvils take a year to cast. One too few, and a smith stands idle while the last stone cools."],
    idea: ["Sorting as a first step", "Sort the start times and the end times. Then walk through both like a clock: a start needs an anvil, an end frees one.", "Use it when events overlap, or when a problem gets easy once things are in order.", "O(n log n) for sorting, then O(n)", "O(n) for the sorted times", "Comparing every shift with every other is O(n²). Counting minute by minute depends on how long the day is, not on how many shifts there are."],
    example: [
      frame("Three shifts: 1 to 5, 3 to 8 and 6 to 9. Sort starts and ends separately.", [row("Starts", [1, 3, 6]), row("Ends", [5, 8, 9]), bag("Anvils", [0])]),
      frame("The clock reaches 1, a start. One anvil in use.", [row("Starts", [1, 3, 6], { now: [0] }), row("Ends", [5, 8, 9]), bag("Anvils", [1])]),
      frame("Next is the start at 3, before any end. Two anvils.", [row("Starts", [1, 3, 6], { now: [1], off: [0] }), row("Ends", [5, 8, 9]), bag("Anvils", [2], { hold: [0] })], ["What happens next?", ["The end at 5 frees an anvil", "The start at 6 needs a third anvil"], "5 comes before 6, so an anvil is free by then."]),
      frame("Down to one at 5, back to two at 6. The most at once was 2.", [row("Starts", [1, 3, 6], { off: [0, 1, 2] }), row("Ends", [5, 8, 9], { off: [0] }), bag("Most at once", [2], { good: [0] })]),
    ],
    asks: [
      pick("choice", "Shifts are 1 to 4 and 4 to 7, and an anvil can be reused at once. How many are needed?", ["1", "2", "0"], "The first smith leaves at 4, exactly when the second arrives."),
      order("Put the plan in order.", ["Collect the starts and the ends", "Sort both lists", "Take the earlier of the next start and the next end", "Add an anvil for a start, or free one for an end", "Remember the most in use at once"], "Without sorting, there would be no next event to take."),
      pick("world", "Which question is the same problem?", ["How many meeting rooms does an office need?", "Which meeting is the longest?", "How many meetings are there?"], "Meetings are shifts, and rooms are anvils."),
    ],
    twist: {
      story: "The anvils are ready, but coal is short. The Great Forge burns only while at least one smith is at work, and you have to order the fuel.",
      why: "Starts and ends can't be sorted apart any more, because you need to know which stretch of time each shift covers. So the pairs stay together, sorted by start, and overlapping ones are joined.",
      task: code({
        fn: "hoursLit", params: ["shifts"], gives: "amount", title: "Order the coal", brief: "shifts holds pairs: start, end, start, end and so on. Return for how many hours at least one smith is at work. Hours in which several shifts overlap count only once.",
        hints: ["Make a list of pairs and sort it by start.", "Remember until when the forge is lit already.", "A shift adds only the hours after that moment, and nothing if it ends before it."],
        tests: [["The first day", [1, 5, 3, 8, 6, 9], 8], ["A break at noon", [1, 4, 6, 7], 4], ["One inside another", [1, 9, 2, 3, 4, 5], 8], ["Out of order", [8, 9, 1, 3, 2, 4], 4], ["No shifts", [], 0], ["300 short shifts", { n: 600, start: 0, step: 1 }, 300]],
        js: `function hoursLit(shifts) {
  const pairs = [];
  for (let i = 0; i < shifts.length; i += 2) pairs.push([shifts[i], shifts[i + 1]]);
  pairs.sort((a, b) => a[0] - b[0]);
  let hours = 0, litUntil = -Infinity;
  for (const [start, end] of pairs) {
    if (end <= litUntil) continue;
    hours += end - Math.max(start, litUntil);
    litUntil = end;
  }
  return hours;
}`,
        py: `def hoursLit(shifts):
    times = list(shifts)
    pairs = sorted(zip(times[0::2], times[1::2]))
    hours, lit_until = 0, float("-inf")
    for start, end in pairs:
        if end <= lit_until:
            continue
        hours += end - max(start, lit_until)
        lit_until = end
    return hours`,
      }),
    },
    task: code({
      fn: "anvilsNeeded", params: ["shifts"], gives: "count", title: "Equip the Great Forge", brief: "shifts holds pairs: start, end, start, end and so on. Return the most shifts running at the same moment. A shift that ends at 5 doesn't overlap one that starts at 5.",
      hints: ["Even positions are starts, odd positions are ends. Put them in two lists and sort both.", "If the next start is before the next end, one more anvil is in use. Otherwise one is freed."],
      tests: [["The first day", [1, 5, 3, 8, 6, 9], 2], ["Back to back", [1, 4, 4, 7], 1], ["All at once", [1, 9, 2, 9, 3, 9], 3], ["Out of order", [8, 9, 1, 3, 2, 4], 2], ["No shifts", [], 0], ["300 growing shifts", { n: 600, start: 0, step: 1 }, 1]],
      js: `function anvilsNeeded(shifts) {
  const starts = [], ends = [];
  for (let i = 0; i < shifts.length; i += 2) {
    starts.push(shifts[i]);
    ends.push(shifts[i + 1]);
  }
  starts.sort((a, b) => a - b);
  ends.sort((a, b) => a - b);
  let used = 0, most = 0, e = 0;
  for (const start of starts) {
    while (ends[e] <= start) {
      e++;
      used--;
    }
    used++;
    most = Math.max(most, used);
  }
  return most;
}`,
      py: `def anvilsNeeded(shifts):
    times = list(shifts)
    starts, ends = sorted(times[0::2]), sorted(times[1::2])
    used = most = e = 0
    for start in starts:
        while ends[e] <= start:
            e += 1
            used -= 1
        used += 1
        most = max(most, used)
    return most`,
    }),
  }),
];
