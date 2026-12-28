// The quests of Bit Lighthouse.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

const bits = (n: number, width = 4) => [...n.toString(2).padStart(width, "0")];

export const BIT_QUESTS: Mission[] = [
  quest("lit-lanterns", "meadow", {
    tale: ["Lantern Row speaks to ships with a line of lamps, each either lit or dark.", "The new keeper sees only lamps, not the numbers they spell, and has to report how much oil they burn.", "Read the lamps as binary numbers and count those that are lit.", "If the oil runs out at midnight, the reef will take the next ship."],
    idea: ["Bits and masks", "A number is a row of ones and zeros, worth 1, 2, 4, 8 and so on. n & 1 reads the last bit, and n >> 1 moves the row along.", "Use it for flags, permissions, compact sets, or talking to hardware.", "O(bits)", "O(1)", "A list of true and false is easier to read, but takes far more memory. Bits test or change many flags in a single step."],
    example: [
      frame("Four lamps: 1 0 1 1. Their places are worth 8, 4, 2 and 1.", [grid("Lamps", [["8", "4", "2", "1"], bits(11)], { good: [[1, 0], [1, 2], [1, 3]] })], ["Which number is it?", ["11", "13", "3"], "8 + 2 + 1 = 11."]),
      frame("n & 1 keeps only the last lamp. It's lit, so count 1.", [grid("n = 11", [bits(11)], { now: [[0, 3]] }), bag("Lit", [1])]),
      frame("n >> 1 moves all lamps one place to the right: 5. The last one is lit again.", [grid("n = 5", [bits(5)], { now: [[0, 3]] }), bag("Lit", [2])]),
      frame("Then 2, whose last lamp is dark, and 1. Three lamps in total.", [grid("n = 1", [bits(1)], { now: [[0, 3]] }), bag("Lit", [3], { good: [0] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["1010", "1100", "101"], "10 = 8 + 2.", "print(bin(10)[2:])"),
      pick("choice", "How do you light lamp k without touching the others?", ["n | (1 << k)", "n & (1 << k)", "n + k"], "1 << k is a row with only lamp k lit. OR keeps every lamp that's lit in either row."),
      pick("choice", "What does n & 1 tell you?", ["Whether n is odd", "Whether n is above 1", "Half of n"], "The last bit is worth 1, and all others are even."),
    ],
    twist: {
      story: "Oil is cheap this winter, but the switches are worn out. The keeper wants to know how many times a lamp has to be switched when the signals are shown one after another.",
      why: "Lit lamps don't matter by themselves any more, only those that change. XOR leaves a 1 exactly where two signals differ, so you count the bits of a ^ b.",
      task: code({
        fn: "lampsSwitched", params: ["signals"], gives: "count", title: "Count the switches", brief: "The signals are shown in order, starting with the first. Return how many lamps are switched on or off in all while going from each signal to the next. All signals are 0 or more, and showing the first one doesn't count.",
        hints: ["Going from 1011 to 1000 switches two lamps. Which ones?", "Which operation gives 1 where two bits are different?", "Count the lit bits of that number, as you did before."],
        tests: [["Three signals", [11, 4, 0], 5], ["No change", [7, 7, 7], 0], ["All on, all off", [0, 255, 0], 16], ["One signal", [9], 0], ["No signals", [], 0], ["0 to 255", { n: 256, start: 0, step: 1 }, 502]],
        js: `function lampsSwitched(signals) {
  const s = [...signals];
  let switched = 0;
  for (let i = 0; i + 1 < s.length; i++) {
    for (let n = s[i] ^ s[i + 1]; n > 0; n &= n - 1) switched++;
  }
  return switched;
}`,
        py: `def lampsSwitched(signals):
    s = list(signals)
    switched = 0
    for i in range(len(s) - 1):
        n = s[i] ^ s[i + 1]
        while n > 0:
            n &= n - 1
            switched += 1
    return switched`,
      }),
    },
    task: code({
      fn: "lampsLit", params: ["signals"], gives: "count", title: "Order the oil", brief: "Return how many bits are 1 in all signals together. All signals are 0 or more.",
      hints: ["For each signal, add n & 1, then move with n >> 1 until n is 0.", "n & (n - 1) puts out the lowest lit lamp, which saves steps."],
      tests: [["Three signals", [11, 4, 0], 4], ["All dark", [0, 0], 0], ["All lit", [255], 8], ["No signals", [], 0], ["0 to 255", { n: 256, start: 0, step: 1 }, 1024]],
      js: `function lampsLit(signals) {
  let lit = 0;
  for (let i = 0; i < signals.length; i++) {
    for (let n = signals[i]; n > 0; n &= n - 1) lit++;
  }
  return lit;
}`,
      py: `def lampsLit(signals):
    lit = 0
    for n in signals:
        while n:
            n &= n - 1
            lit += 1
    return lit`,
    }),
  }),
  quest("the-odd-signal", "meadow", {
    tale: ["Every ship in the fog sends its signal twice. Tonight, one signal came only once.", "The log is hundreds of lines long, and the keeper's notebook got wet, so nothing can be written down.", "Find the single signal while remembering just one number.", "That ship sent its first signal and then fell silent. It must be near the rocks."],
    idea: ["XOR", "XOR gives 1 where two bits differ. A number XOR itself is 0, and XOR 0 changes nothing, so pairs vanish.", "Use it to cancel pairs, find a missing item, or toggle flags.", "O(n)", "O(1)", "A set also finds it in O(n), but needs O(n) memory. Sorting puts pairs together for O(n log n)."],
    example: [
      frame("The log is 5, 3, 5. Start with 0.", [bag("Log", [5, 3, 5]), grid("Memory", [bits(0)])]),
      frame("XOR with 5, which is 0101.", [bag("Log", [5, 3, 5], { now: [0] }), grid("Memory", [bits(5)], { good: [[0, 1], [0, 3]] })]),
      frame("XOR with 3, which is 0011. Bits that differ become 1.", [bag("Log", [5, 3, 5], { now: [1], off: [0] }), grid("5, 3, result", [bits(5), bits(3), bits(6)], { good: [[2, 1], [2, 2]] })], ["Next comes 5 again. What will be left?", ["3", "6", "0"], "The two 5s cancel each other, even with a 3 between them."]),
      frame("0110 XOR 0101 = 0011, which is 3. The lonely ship is found.", [bag("Log", [5, 3, 5], { good: [1], off: [0, 2] }), grid("Memory", [bits(3)], { good: [[0, 2], [0, 3]] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["7", "0", "9"], "The 4s and the 9s cancel, and 7 is left.", "x = 0\nfor n in [4, 9, 7, 4, 9]:\n    x ^= n\nprint(x)"),
      pick("choice", "Why does the order of the numbers not matter?", ["XOR gives the same result in any order", "The log is sorted", "Pairs are always neighbours"], "Like addition, XOR can be rearranged freely, so pairs can be brought together."),
      pick("choice", "Every number appears three times and one appears once. Does plain XOR work?", ["No, three copies don't cancel", "Yes, as before"], "Three equal numbers XOR to the number itself. You'd count each bit modulo 3 instead."),
    ],
    twist: {
      story: "The ships have become careful and send every signal three times. The lonely ship still sends only once.",
      why: "XOR makes pairs disappear, but the third copy stays. So you count each lamp on its own: how often it was lit, divided by three, leaves a remainder only where the lonely signal is lit.",
      time: "O(n × b) for signals with b bits",
      task: code({
        fn: "lonelyAmongThree", params: ["signals"], gives: "amount", title: "Three copies of everything", brief: "Every signal appears exactly three times, except one that appears once. Return that one. All signals are from 0 to 1,000,000, which fits in 20 bits.",
        hints: ["What does XOR leave of three equal numbers?", "Look at one lamp only. How often is it lit if the lonely signal doesn't use it?", "Count each of the 20 lamps. Where the count isn't a multiple of 3, the lonely signal is lit."],
        tests: [["The foggy night", [5, 3, 5, 5], 3], ["Only one", [8], 8], ["Mixed up", [2, 9, 2, 7, 9, 2, 9], 7], ["A silent zero", [6, 6, 0, 6], 0], ["Big numbers", [70000, 70000, 999999, 70000], 999999], ["400 signals", [...Array.from({ length: 399 }, (_, i) => i % 133), 500], 500]],
        js: `function lonelyAmongThree(signals) {
  const lit = Array(20).fill(0);
  for (let i = 0; i < signals.length; i++) {
    const signal = signals[i];
    for (let b = 0; b < 20; b++) lit[b] += (signal >> b) & 1;
  }
  return lit.reduce((lonely, count, b) => (count % 3 ? lonely | (1 << b) : lonely), 0);
}`,
        py: `def lonelyAmongThree(signals):
    lit = [0] * 20
    for signal in signals:
        for b in range(20):
            lit[b] += (signal >> b) & 1
    lonely = 0
    for b in range(20):
        if lit[b] % 3:
            lonely |= 1 << b
    return lonely`,
      }),
    },
    task: code({
      fn: "lonelySignal", params: ["signals"], title: "Find the silent ship", brief: "Every signal appears exactly twice, except one that appears once. Return that one.",
      hints: ["Start with 0.", "XOR every signal into it. In most languages that is ^."],
      tests: [["The foggy night", [5, 3, 5], 3], ["Only one", [8], 8], ["At the end", [1, 2, 1, 2, 9], 9], ["A silent zero", [6, 0, 6], 0], ["Big numbers", [70000, 5, 70000], 5]],
      js: `function lonelySignal(signals) {
  let left = 0;
  for (let i = 0; i < signals.length; i++) left ^= signals[i];
  return left;
}`,
      py: `def lonelySignal(signals):
    left = 0
    for signal in signals:
        left ^= signal
    return left`,
    }),
  }),
  quest("single-lamps", "meadow", {
    tale: ["The Signal Tower answers only to pure signals, in which a single lamp is lit.", "Checking each lamp of each signal takes too long, and the storm is moving fast.", "Tell in a single step whether exactly one lamp is lit.", "An impure signal turns the great lamp the wrong way, towards the rocks."],
    idea: ["The n - 1 trick", "Subtracting 1 puts out the lowest lit lamp and lights all those below it. n & (n - 1) therefore removes the lowest lit lamp.", "Use it to test for powers of two, or to walk over just the lit bits.", "O(1) per number", "O(1)", "Dividing by 2 again and again also works, in O(log n). Counting all the bits does too, but takes longer."],
    example: [
      frame("8 is 1000, with one lamp lit. 7 is 0111.", [grid("8 and 7", [bits(8), bits(7)], { good: [[0, 0]], hold: [[1, 1], [1, 2], [1, 3]] })], ["What is 8 & 7?", ["0", "15", "8"], "No lamp is lit in both rows."]),
      frame("6 is 0110, and 5 is 0101. Together, 0100 is left.", [grid("6, 5, both", [bits(6), bits(5), bits(4)], { good: [[2, 1]] })]),
      frame("It isn't 0, so 6 has more than one lamp. It is no power of two.", [grid("Left over", [bits(4)], { now: [[0, 1]] })]),
      frame("Be careful with 0. 0 & anything is 0, but no lamp is lit at all.", [grid("0", [bits(0)])]),
    ],
    asks: [
      pick("choice", "Which of these numbers has exactly one lit bit?", ["64", "48", "63"], "64 is 2 to the power of 6."),
      bug("This says that 0 is a power of two. Which line is wrong?", "def pure(n):\n    # exactly one bit is lit\n    return n & (n - 1) == 0", 3, "In Python this even compares first: write n > 0 and (n & (n - 1)) == 0."),
      pick("world", "Memory often comes in sizes like 256 or 1,024. Why does that help computers?", ["Such sizes can be handled by shifting and masking bits", "They are easy to remember", "They are always even"], "The remainder by 1,024 is just the last 10 bits, with no division needed."),
    ],
    twist: {
      story: "The harbour has changed its code. A ship in danger now lights every lamp from the first one up to its last, with no gap: 1, 11, 111 and so on.",
      why: "The same trick works from the other side. Adding 1 to a row of ones carries all the way through and leaves no lamp in common, so n & (n + 1) is 0.",
      task: code({
        fn: "unbrokenSignals", params: ["signals"], gives: "count", title: "Every lamp up to the last", brief: "Return how many signals have all their lamps lit from the lowest bit up to the highest, without a gap. In binary these are 1, 11, 111 and so on. 0 has no lamp lit and doesn't count. All signals are 0 or more.",
        hints: ["Which numbers are 1, 11, 111 and 1111 in binary?", "What do you get if you add 1 to 111? Which lamps do the two numbers share?", "It is the trick from before with + instead of -. Don't forget 0."],
        tests: [["The storm", [7, 6, 1, 12, 15], 3], ["Zero is dark", [0, 0, 3], 1], ["A gap", [5, 11, 23], 0], ["Only the highest lamp", [8, 16], 0], ["No signals", [], 0], ["1 to 600", { n: 600, start: 1, step: 1 }, 9]],
        js: `function unbrokenSignals(signals) {
  let unbroken = 0;
  for (let i = 0; i < signals.length; i++) {
    const n = signals[i];
    if (n > 0 && (n & (n + 1)) === 0) unbroken++;
  }
  return unbroken;
}`,
        py: `def unbrokenSignals(signals):
    unbroken = 0
    for n in signals:
        if n > 0 and n & (n + 1) == 0:
            unbroken += 1
    return unbroken`,
      }),
    },
    task: code({
      fn: "pureSignals", params: ["signals"], gives: "count", title: "Count the pure signals", brief: "Return how many signals have exactly one bit set. All signals are 0 or more.",
      hints: ["0 doesn't count.", "n & (n - 1) is 0 if n has at most one bit. Mind the brackets."],
      tests: [["The storm", [8, 6, 1, 12, 16], 3], ["Zero isn't pure", [0, 0, 2], 1], ["None", [3, 5, 7], 0], ["No signals", [], 0], ["1 to 600", { n: 600, start: 1, step: 1 }, 10]],
      js: `function pureSignals(signals) {
  let pure = 0;
  for (let i = 0; i < signals.length; i++) {
    const n = signals[i];
    if (n > 0 && (n & (n - 1)) === 0) pure++;
  }
  return pure;
}`,
      py: `def pureSignals(signals):
    return sum(1 for n in signals if n > 0 and (n & (n - 1)) == 0)`,
    }),
  }),
  quest("crew-rosters", "meadow", {
    tale: ["Lifeboat crews are written on wooden tags, with a notch for each sailor.", "Two boats can sail at the same time only if no sailor belongs to both crews. Comparing names takes all night.", "Compare two whole crews in one step, and count the pairs that can sail together.", "Two ships are sinking at once. You need two crews with nobody in both."],
    idea: ["Sets as bitmasks", "Give each sailor one bit. A crew is one number. AND shows who is in both crews, OR shows everyone together.", "Use it for sets with few possible members, such as up to 32 or 64.", "O(1) to compare two crews, O(n²) for all pairs", "O(1) per crew", "Hash sets have no limit on members, but comparing them takes a step per member. A mask compares all of them at once."],
    example: [
      frame("Sailors A, B, C and D each have one bit. The crew A, C is 1010.", [grid("Crew 1", [bits(10)], { good: [[0, 0], [0, 2]] }, ["A", "B", "C", "D"])]),
      frame("Crew 2 is B, D: 0101. Compare them with AND.", [grid("Crews 1 and 2", [bits(10), bits(5)], { hold: [[0, 0], [0, 2], [1, 1], [1, 3]] }, ["A", "B", "C", "D"])], ["What is 1010 & 0101?", ["0, nobody is in both", "15, everybody"], "No column has two ones."]),
      frame("Crew 3 is C, D: 0011. With crew 1, the C remains: they can't both sail.", [grid("Crews 1 and 3, both", [bits(10), bits(3), bits(2)], { now: [[2, 2]] }, ["A", "B", "C", "D"])]),
      frame("Of the three pairs, only 1 and 2 can sail together.", [bag("Pairs", ["1+2", "1+3", "2+3"], { good: [0], off: [1, 2] })]),
    ],
    asks: [
      pick("choice", "Crew X is 1100 and crew Y is 0110. Who is in at least one of them?", ["1110", "0100", "1010"], "OR lights a bit that is lit in either crew."),
      pick("choice", "How do you test whether sailor number k is in a crew?", ["crew & (1 << k)", "crew | (1 << k)", "crew == k"], "The result is 0 if the bit is off, and not 0 if it's on."),
      pick("world", "A file can be readable, writable and executable. How do systems often store this?", ["As three bits in one number", "As three files", "As a sentence"], "In rwx permissions, the number 6 is 110: readable and writable."),
    ],
    twist: {
      story: "For the great rescue, two crews go out together, and between them they must bring every sailor. It doesn't matter any more if somebody is on both lists.",
      why: "AND asked who is in both crews. OR gathers everybody who is in at least one, and the pair is right when that gives a 1 for each sailor.",
      task: code({
        fn: "completePairs", params: ["crews", "target"], gives: "count", title: "Bring every sailor", brief: "Each crew is a number whose bits are its sailors. There are target sailors, so the lowest target bits are used. Return how many pairs of crews have every sailor in at least one of the two.", limit: (size) => Math.max(20, size * (size + 1)),
        hints: ["Which operation joins two crews into one?", "What number has its lowest target bits all lit? Try 1 << target.", "Compare the joined crew with that number for every pair."],
        tests: [["Three crews", [10, 5, 7], 2, 4], ["One each", [1, 2, 4], 0, 3], ["One crew has everybody", [7, 0, 2], 2, 3], ["Overlapping is fine", [6, 3], 1, 3], ["One crew", [3], 0, 2], ["40 full crews", { n: 40, start: 15, step: 0 }, 780, 4]],
        js: `function completePairs(crews, target) {
  const c = [...crews], everybody = (1 << target) - 1;
  let pairs = 0;
  for (let i = 0; i < c.length; i++) {
    for (let j = i + 1; j < c.length; j++) {
      if ((c[i] | c[j]) === everybody) pairs++;
    }
  }
  return pairs;
}`,
        py: `def completePairs(crews, target):
    c = list(crews)
    everybody = (1 << target) - 1
    pairs = 0
    for i in range(len(c)):
        for j in range(i + 1, len(c)):
            if c[i] | c[j] == everybody:
                pairs += 1
    return pairs`,
      }),
    },
    task: code({
      fn: "crewPairs", params: ["crews"], gives: "count", title: "Launch two boats", brief: "Each crew is a number whose bits are its sailors. Return how many pairs of crews have no sailor in common.", limit: (n) => Math.max(20, n * n + n),
      hints: ["Copy the crews and compare every pair once: j starts at i + 1.", "A pair is fine if (a & b) is 0."],
      tests: [["Three crews", [10, 5, 3], 1], ["One each", [1, 2, 4], 3], ["Somebody is everywhere", [9, 3, 5], 0], ["One crew", [6], 0], ["An empty crew fits all", [0, 7, 7], 2], ["60 equal crews", { n: 60, start: 1, step: 0 }, 0]],
      js: `function crewPairs(crews) {
  const c = [...crews];
  let pairs = 0;
  for (let i = 0; i < c.length; i++) {
    for (let j = i + 1; j < c.length; j++) {
      if ((c[i] & c[j]) === 0) pairs++;
    }
  }
  return pairs;
}`,
      py: `def crewPairs(crews):
    c = list(crews)
    return sum((c[i] & c[j]) == 0 for i in range(len(c)) for j in range(i + 1, len(c)))`,
    }),
  }),
  quest("two-odd-signals", "meadow", {
    tale: ["The storm is at its height. Every ship signalled twice, except two, which signalled only once.", "The trick with one lonely signal now returns a strange number that belongs to neither ship.", "Separate the two lonely signals and find both.", "Two ships, two crews, one keeper. The Beacon Seal is on board one of them."],
    idea: ["Splitting by one bit", "XOR of everything gives a XOR b. Any bit lit in it differs between a and b, so use it to split the signals into two groups.", "Use it when XOR mixes two answers and you need them apart.", "O(n)", "O(1)", "A set solves it in O(n) with O(n) memory. The bit trick needs only two numbers, however long the log is."],
    example: [
      frame("The log is 5, 3, 5, 6. XOR of all of it: 3 ^ 6 = 0101.", [bag("Log", [5, 3, 5, 6]), grid("3, 6, XOR", [bits(3), bits(6), bits(5)], { good: [[2, 1], [2, 3]] })]),
      frame("The last bit of the XOR is lit.", [grid("3, 6, XOR", [bits(3), bits(6), bits(5)], { now: [[2, 3]] })], ["What does that say?", ["3 and 6 differ in that bit", "Both have that bit"], "XOR is 1 exactly where they differ."]),
      frame("Split the log by that bit. Equal signals always land in the same group.", [bag("Bit is 1", [5, 3, 5], { hold: [0, 1, 2] }), bag("Bit is 0", [6])]),
      frame("XOR each group on its own: 3 and 6. Both ships are found.", [bag("Bit is 1", [5, 3, 5], { good: [1], off: [0, 2] }), bag("Bit is 0", [6], { good: [0] })]),
    ],
    asks: [
      pick("choice", "What does n & -n give?", ["The lowest lit bit of n", "Always 0", "The highest lit bit"], "In the way computers store negative numbers, only the lowest lit bit survives."),
      order("Put the plan in order.", ["XOR all the signals", "Pick one lit bit of the result", "Split the signals by that bit", "XOR each group separately"], "After the split, each group is the easy problem with one lonely signal."),
      pick("choice", "Why does a pair never get separated?", ["Equal numbers have equal bits", "Pairs stand next to each other", "They cancel before the split"], "Both copies have the same value in the chosen bit."),
    ],
    twist: {
      story: "The storm has passed, and the ships report in by number. Each number should come once, but two ships stay silent, and nobody has written down which.",
      why: "There are no pairs in the list, so you make them: XOR in every number that should be there. The ships that answered cancel out, and the two silent ones are left to be split by one bit.",
      task: code({
        fn: "smallerSilent", params: ["signals"], gives: "amount", title: "Two ships are silent", brief: "signals holds n different numbers from 0 to n + 1, in any order, so exactly two of them are missing. Return the smaller of the two.",
        hints: ["Before, everything but the two came in pairs. How can you give every number that is there a partner?", "XOR all signals, and then all numbers from 0 to n + 1. What is left?", "Split both groups, the signals and the numbers, by one bit in which the two silent ones differ."],
        tests: [["After the storm", [4, 0, 2, 5], 1], ["Nobody answered", [], 0], ["Zero is silent", [2, 1], 0], ["The last two are silent", [1, 0, 2], 3], ["Far apart", [1, 2, 3, 4, 5, 6, 7], 0], ["The first and the third", [1, 3, 4], 0], ["300 ships", Array.from({ length: 300 }, (_, i) => (i < 77 ? i : i < 200 ? i + 1 : i + 2)), 77]],
        js: `function smallerSilent(signals) {
  const all = [...signals];
  for (let i = signals.length + 1; i >= 0; i--) all.push(i);
  let both = 0;
  for (const n of all) both ^= n;
  const bit = both & -both;
  let one = 0;
  for (const n of all) if (n & bit) one ^= n;
  return Math.min(one, both ^ one);
}`,
        py: `def smallerSilent(signals):
    everyone = list(signals)
    everyone += range(len(everyone) + 2)
    both = 0
    for n in everyone:
        both ^= n
    bit = both & -both
    one = 0
    for n in everyone:
        if n & bit:
            one ^= n
    return min(one, both ^ one)`,
      }),
    },
    task: code({
      fn: "smallerLonely", params: ["signals"], title: "Save both ships", brief: "Every signal appears exactly twice, except two different ones that appear once. Return the smaller of those two.",
      hints: ["XOR all signals, then take one lit bit with x & -x.", "XOR only the signals that have that bit. That gives one answer, and XOR with x gives the other."],
      tests: [["The height of the storm", [5, 3, 5, 6], 3], ["Only the two", [9, 2], 2], ["One is zero", [0, 4, 7, 7], 0], ["Far apart", [1, 1, 1024, 3, 2, 2], 3]],
      js: `function smallerLonely(signals) {
  let both = 0;
  for (let i = 0; i < signals.length; i++) both ^= signals[i];
  const bit = both & -both;
  let one = 0;
  for (let i = 0; i < signals.length; i++) {
    const signal = signals[i];
    if (signal & bit) one ^= signal;
  }
  return Math.min(one, both ^ one);
}`,
      py: `def smallerLonely(signals):
    both = 0
    for signal in signals:
        both ^= signal
    bit = both & -both
    one = 0
    for signal in signals:
        if signal & bit:
            one ^= signal
    return min(one, both ^ one)`,
    }),
  }),
];
