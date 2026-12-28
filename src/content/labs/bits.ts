// The labs of the Bit Lighthouse.
import { grid } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, lamps, numbers, span, swap, whole, widthOf } from "./make";

const bin = (v: number, w: number) => v.toString(2).padStart(w, "0");
/** Where a single place stands in a row of lamps. */
const at = (bit: number, w: number) => w - 1 - Math.log2(bit);
const count = (a: number[]) => { const m = new Map<number, number>(); for (const v of a) m.set(v, (m.get(v) ?? 0) + 1); return [...m]; };
const signals = (max: number, help?: string) => numbers("Signals", { max, high: 63, help: help ?? `1 to ${max} numbers from 0 to 63.` });
const head = (name: string, v: number, w: number, m: object = {}) => grid(name, [[...bin(v, w)]], m, undefined, [String(v)]);

export const BIT_LABS: Lab[] = [
  lab("lit-lanterns", {
    fields: [signals(6)],
    tries: [[[11, 4, 0]], [[13, 6, 9]]],
    plan: ["Look at the next signal", "Some lamp is lit: put out the last lit one, and count it", "All its lamps are dark: go on", "Return the count"],
    run(f, a) {
      const v = [...a], w = widthOf(a); let lit = 0;
      a.forEach((_, y) => {
        f.at(0, `Signal ${a[y]} is ${bin(a[y], w)}.`, [lamps("Lamps", v, w, { hold: whole(y, w) })], { lit });
        while (v[y]) {
          const low = v[y] & -v[y]; lit++;
          f.at(1, `${v[y]} & ${v[y] - 1} = ${v[y] & (v[y] - 1)}. The last lit lamp goes out. Count: ${lit}.`, [lamps("Lamps", v, w, { now: [[y, at(low, w)]], hold: whole(y, w) })], { n: v[y], lit });
          v[y] &= v[y] - 1;
        }
        f.at(2, "Nothing is lit here any more.", [lamps("Lamps", v, w, { off: whole(y, w) })], { lit });
      });
      f.at(3, `${lit} ${lit === 1 ? "lamp was" : "lamps were"} lit.`, [lamps("Lamps", a, w)], { lit });
      return lit;
    },
    tell: (r) => `${r} ${r === 1 ? "lamp is" : "lamps are"} lit in all signals together.`,
    hunts: [hunt("The top row is 11. Tap its only dark lamp.", "0:0,1", "1011 = 8 + 2 + 1. The place worth 4 is dark."), hunt("Tap the lamp worth 8 in the top row.", "0:0,0", "Each place is worth twice as much as the one on its right."), hunt("The second signal has a single lit lamp. Tap it.", "0:1,1", "100 is 4 in binary.")],
    edges: ["0 has no lit lamp.", "All lamps lit, such as 63.", "Powers of two have exactly one."],
    slips: ["Counting digits instead of ones.", "Looping while n is not 0, but forgetting to change n."],
    gaps: [
      gap("n &= «n - 1»)", "n &= «n - 1»", "Which number has the last lit lamp off and all below it on?", "n & (n - 1) puts out exactly the last lit lamp."),
      gap("n > «0»;", "lit = «0»\n", "JavaScript: when are all lamps dark? Python: how many lamps were counted at the start?", "0 stands for no lamp at all."),
      gap("lit«++»;", "lit «+= 1»", "One lamp went out. What about the counter?", "Every round puts out one lamp, so rounds and lamps are equal."),
    ],
    guard: {
      name: "Wick Wraith", title: "Snuffer of Lamps", motion: "hover", throws: "sparks",
      says: ["Fffft. One out. Fffft. Two out. How many were there?", "That lamp was already dark. Like me.", "All counted... all snuffed... ffft."],
      ask: "Tap the lamp that goes out next.",
      curse: swap("n &= n - 1", "n &= n - 2", "n &= n - 1", "n &= n - 2", "The wraith puts out the wrong lamps. What does n - 1 do that n - 2 doesn't?"),
      dare: { ask: "Send three signals or more with exactly one lit lamp each, all different.", done: (a, _, _s, r) => a.length >= 3 && r === a.length && new Set(a).size === a.length && a.every((v) => v > 0 && (v & (v - 1)) === 0), answer: [[1, 2, 4]], why: "Only one round per signal. The trick takes as many rounds as lamps are lit, not as many as there are places." },
    },
  }),
  lab("the-odd-signal", {
    fields: [signals(9, "1 to 9 numbers from 0 to 63. Every number twice, except one.")],
    tries: [[[5, 3, 5]], [[9, 4, 12, 4, 9]], [[7, 1, 7, 1, 2]], [[6]], [[8, 8, 3]]],
    rule: (a) => (count(a).some(([, n]) => n > 2) || count(a).filter(([, n]) => n === 1).length !== 1 ? "Every signal has to be there exactly twice, except one that comes only once." : null),
    plan: ["Begin with 0 in mind: all lamps dark", "Hold the next signal against it", "Where the signal is lit, the lamp in mind flips", "Pairs have cancelled out: what is left is the answer"],
    run(f, a) {
      const w = widthOf(a); let left = 0;
      f.at(0, "You remember one number, nothing more.", [lamps("Signals", a, w), head("In mind", 0, w)], { mind: 0 });
      a.forEach((v, y) => {
        const off = span(0, y).flatMap((k) => whole(k, w));
        f.at(1, `Signal ${v}. In mind: ${left}.`, [lamps("Signals", a, w, { now: whole(y, w), off }), head("In mind", left, w)], { mind: left });
        const was = left; left ^= v;
        const flips = span(0, w).filter((x) => bin(v, w)[x] === "1").map((x): [number, number] => [0, x]);
        f.at(2, `${was} XOR ${v} = ${left}.`, [lamps("Signals", a, w, { hold: whole(y, w), off }), head("In mind", left, w, { hold: flips })], { mind: left });
      });
      f.at(3, `Only ${left} is left.`, [lamps("Signals", a, w, { good: whole(a.indexOf(left), w) }), head("In mind", left, w, { good: whole(0, w) })], { mind: left });
      return left;
    },
    tell: (r) => `The signal that came only once is ${r}.`,
    hunts: [hunt("Tap a lamp of the signal that has no partner.", ["0:1,0", "0:1,1", "0:1,2"], "3 comes only once. 5 comes twice."), hunt("5 is 101. Tap the lamp in the top row that never flips anything.", "0:0,1", "Dark lamps change nothing."), hunt("5 comes again in the last row. Tap the lamp there that flips the leftmost one back.", "0:2,0", "Flipping twice is like not flipping at all. That's why pairs vanish.")],
    edges: ["Only one signal.", "The lonely signal is 0.", "It comes first, or last."],
    slips: ["Adding instead of XOR. Sums don't cancel out.", "Keeping a set of everything seen. It works, but needs O(n) memory."],
    gaps: [
      gap("left «^=» signals[i];", "left «^=» signal", "Which sign flips lamps, so that pairs cancel out?", "XOR gives 1 where two bits differ, and x XOR x is 0."),
      gap("let left = «0»;", "left = «0»", "Which number changes nothing with XOR?", "0 XOR x is x."),
      gap("return «left»;", "return «left»", "All pairs have vanished. What remains?", "The lonely signal has nothing that could cancel it."),
    ],
    guard: {
      name: "Fog Siren", title: "Singer in Pairs", motion: "sway", throws: "waves",
      says: ["Ooo-ooo. Everything I sing, I sing twice. Except once.", "Ooo... that one had a partner.", "You kept only one note... in your head... ooo."],
      ask: "Which signal comes next?",
      curse: swap("left ^= signals[i];", "left |= signals[i];", "left ^= signal", "left |= signal", "The siren never lets a lamp go dark again. What should happen to pairs?"),
      dare: { ask: "Send at least seven signals where the number in mind goes back to 0 just before the last one.", done: (a, _, _s, r) => a.length >= 7 && r === a.at(-1), answer: [[1, 2, 3, 1, 2, 3, 9]], why: "All pairs were complete before the last signal. One number in memory is enough, for any length: O(n) time and O(1) space." },
    },
  }),
  lab("single-lamps", {
    fields: [signals(7)],
    tries: [[[8, 6, 1, 12, 16]], [[4, 10, 0, 32, 7]]],
    plan: ["Look at the next signal", "It is 0: no lamp is lit", "Compare n with n - 1: do they share a lit lamp?", "They share none: exactly one lamp was lit", "They share one: several lamps are lit", "Return how many pure signals there are"],
    run(f, a) {
      const w = widthOf(a); let pure = 0; const good: [number, number][] = [];
      a.forEach((n, y) => {
        f.at(0, `Signal ${n} is ${bin(n, w)}.`, [lamps("Signals", a, w, { now: whole(y, w), good })], { pure });
        if (!n) { f.at(1, "All lamps are dark, so it isn't pure.", [lamps("Signals", a, w, { off: whole(y, w), good })], { pure }); return; }
        const both = n & (n - 1), check = (m: object = {}) => grid("n, n - 1 and both", [[...bin(n, w)], [...bin(n - 1, w)], [...bin(both, w)]], m, undefined, ["n", "n-1", "&"]);
        f.at(2, `${n} & ${n - 1} = ${both}.`, [lamps("Signals", a, w, { hold: whole(y, w), good }), check({ hold: whole(2, w) })], { pure });
        if (!both) { pure++; good.push(...whole(y, w)); f.at(3, "Nothing is left: a single lamp was lit.", [lamps("Signals", a, w, { good }), check({ good: whole(2, w) })], { pure }); }
        else f.at(4, `${both} is left, so more than one lamp is lit.`, [lamps("Signals", a, w, { off: whole(y, w), good }), check({ hold: whole(2, w) })], { pure });
      });
      f.at(5, `${pure} pure ${pure === 1 ? "signal" : "signals"}.`, [lamps("Signals", a, w, { good })], { pure });
      return pure;
    },
    tell: (r) => `${r} ${r === 1 ? "signal has" : "signals have"} exactly one lit lamp.`,
    hunts: [hunt("The top row is 8. Tap its only lit lamp.", "0:0,1", "01000. A power of two has a single 1."), hunt("8 - 1 is 7, or 00111. Tap a lamp in the top row that is lit in 7 but not in 8.", ["0:0,2", "0:0,3", "0:0,4"], "Taking 1 away turns the lit lamp off, and all to its right on. So 8 & 7 = 0."), hunt("Tap a lit lamp that spoils the second signal.", ["0:1,2", "0:1,3"], "6 is 00110: two lamps.")],
    edges: ["0 isn't a power of two, though 0 & -1 is 0.", "1 is one: 2 to the power of 0.", "Numbers one above or below a power of two."],
    slips: ["Forgetting to rule out 0.", "Leaving out the brackets around n & (n - 1). In JavaScript, the comparison would come first."],
    gaps: [
      gap("if («n > 0» &&", "if «n > 0» and", "Which signal has to be ruled out first?", "0 has no lit lamp, but the trick alone would let it pass."),
      gap("(n & («n - 1»)) ===", "(n & («n - 1»)) ==", "Which number has the last lit lamp off?", "n & (n - 1) removes one lamp. If that leaves 0, there was only one."),
      gap("(n - 1)) === «0»)", "(n - 1)) == «0»)", "What remains if there was only one lamp?", "Nothing is lit any more."),
    ],
    guard: {
      name: "Blinding Prism", title: "One Light Made Many", motion: "spin", throws: "sparks",
      says: ["Pure light? I split it. Seven colours! No, eight!", "That one had more than one light.", "A single... clear... beam..."],
      ask: "Which signal comes next?",
      curse: swap("if (n > 0 && ", "if (", "if n > 0 and ", "if ", "The prism lets complete darkness pass as pure light."),
      dare: { ask: "Send at least five signals with at least two lit lamps each: not one of them pure.", done: (a, _, _s, r) => a.length >= 5 && r === 0 && !a.includes(0), answer: [[3, 5, 6, 7, 9]], why: "One subtraction and one AND per signal: O(1), instead of looking at every place." },
    },
  }),
  lab("crew-rosters", {
    fields: [numbers("Crews", { max: 6, high: 63, help: "1 to 6 numbers from 0 to 63. Each lit place is a sailor." })],
    tries: [[[10, 5, 3]], [[12, 3, 6, 16]]],
    plan: ["Take a crew", "Lay another crew over it, with AND", "No sailor is in both: the pair can sail", "A sailor would be in two boats: no", "Return how many pairs can sail"],
    run(f, a) {
      const w = widthOf(a); let pairs = 0;
      a.forEach((x, i) => {
        f.at(0, `Crew ${i} is ${bin(x, w)}.`, [lamps("Crews", a, w, { hold: whole(i, w), off: span(0, i).flatMap((k) => whole(k, w)) })], { pairs });
        for (let j = i + 1; j < a.length; j++) {
          const both = x & a[j], shared = span(0, w).filter((k) => bin(both, w)[k] === "1");
          f.at(1, `${x} & ${a[j]} = ${both}.`, [lamps("Crews", a, w, { hold: whole(i, w), now: whole(j, w) }), head("In both crews", both, w, { hold: shared.map((k): [number, number] => [0, k]) })], { pairs });
          if (!both) { pairs++; f.at(2, `Nobody is in both. Pair number ${pairs}.`, [lamps("Crews", a, w, { good: [...whole(i, w), ...whole(j, w)] })], { pairs }); }
          else f.at(3, `${shared.length} ${shared.length === 1 ? "sailor is" : "sailors are"} in both crews.`, [lamps("Crews", a, w, { hold: whole(i, w), off: whole(j, w) })], { pairs });
        }
      });
      f.at(4, `${pairs} ${pairs === 1 ? "pair" : "pairs"} can sail together.`, [lamps("Crews", a, w)], { pairs });
      return pairs;
    },
    tell: (r) => `${r} ${r === 1 ? "pair of crews has" : "pairs of crews have"} no sailor in common.`,
    hunts: [hunt("The columns are sailors 8, 4, 2 and 1. Tap a sailor of the last crew.", ["0:2,2", "0:2,3"], "3 is 0011: sailors 2 and 1."), hunt("Tap the sailor in the top crew who is in the last crew, too.", "0:0,2", "1010 and 0011 share the place worth 2."), hunt("The top two crews share nobody. Tap a sailor of the second crew.", ["0:1,1", "0:1,3"], "1010 and 0101: wherever one is lit, the other is dark. AND gives 0.")],
    edges: ["An empty crew sails with anyone.", "Equal crews share everybody, unless they are empty.", "One crew: no pair."],
    slips: ["Writing c[i] & c[j] == 0 without brackets. In JavaScript, the comparison comes first.", "Counting each pair twice."],
    gaps: [
      gap("(c[i] «&» c[j]) === 0", "(c[i] «&» c[j]) == 0", "Which sign keeps only the places that are lit in both?", "AND gives 1 only where both have a 1."),
      gap("let j = «i + 1»;", "range(«i + 1», len(c))", "Each pair only once: where does the second crew begin?", "Pairs with earlier crews were already checked."),
      gap("c[j]) === «0»)", "c[j]) == «0»", "What does AND give if nobody is in both?", "No place is lit in both, so the number is 0."),
    ],
    guard: {
      name: "Barnacle Bosun", title: "Double-Booker of Crews", motion: "stomp", throws: "bones",
      says: ["You row here AND there! What do you mean, you're only one person?", "Man overboard! They were in both boats.", "Every sailor in one boat... that's mutiny!"],
      ask: "Which crew is laid over the first one next?",
      curse: swap("(c[i] & c[j]) === 0", "(c[i] ^ c[j]) !== 0", "(c[i] & c[j]) == 0", "(c[i] ^ c[j]) != 0", "The bosun asks whether the crews differ. What should he ask?"),
      dare: { ask: "Put together at least four crews, none empty, where every pair can sail.", done: (a, _, _s, r) => a.length >= 4 && !a.includes(0) && r === (a.length * (a.length - 1)) / 2, answer: [[1, 2, 4, 8]], why: "Every sailor is in one crew only. A single AND compares 32 sailors at once, though there are still O(n²) pairs." },
    },
  }),
  lab("two-odd-signals", {
    fields: [signals(8, "2 to 8 numbers from 0 to 63. Every number twice, except two.")],
    tries: [[[5, 3, 5, 6]], [[9, 4, 12, 4, 9, 7]], [[1, 2]], [[10, 3, 3, 8]], [[0, 7]]],
    rule: (a) => (count(a).some(([, n]) => n > 2) || count(a).filter(([, n]) => n === 1).length !== 2 ? "Every signal has to be there exactly twice, except two that come only once." : null),
    plan: ["XOR all signals: pairs vanish, the two lonely ones stay mixed", "Choose one lamp where the two differ", "This signal has the lamp lit: it goes into the group", "This one doesn't: leave it out", "The group gives one lonely signal, and XOR the other"],
    run(f, a) {
      const w = widthOf(a); let both = 0;
      a.forEach((v, y) => { both ^= v; f.at(0, `XOR with ${v}: ${both}.`, [lamps("Signals", a, w, { now: whole(y, w), off: span(0, y).flatMap((k) => whole(k, w)) }), head("Both mixed", both, w)], { both }); });
      const bit = both & -both, col = at(bit, w); let one = 0;
      f.at(1, `${both} is the two lonely ones mixed. They differ at the place worth ${bit}.`, [lamps("Signals", a, w, { hold: a.map((_, y): [number, number] => [y, col]) }), head("Both mixed", both, w, { hold: [[0, col]] })], { both, bit });
      const inside: number[] = [];
      a.forEach((v, y) => {
        const yes = (v & bit) > 0;
        if (yes) { one ^= v; inside.push(y); }
        f.at(yes ? 2 : 3, yes ? `${v} is lit there. The group's XOR is now ${one}.` : `${v} is dark there.`, [lamps("Signals", a, w, { now: [[y, col]], good: inside.flatMap((k) => whole(k, w)) }), head("Group", one, w)], { bit, one });
      });
      const two = both ^ one;
      f.at(4, `One is ${one}. The other is ${both} XOR ${one} = ${two}. The smaller is ${Math.min(one, two)}.`, [lamps("Signals", a, w, { good: [...whole(a.indexOf(one), w), ...whole(a.indexOf(two), w)] }), head("The other", two, w)], { one, two });
      return Math.min(one, two);
    },
    tell: (r) => `The smaller of the two lonely signals is ${r}.`,
    hunts: [hunt("Tap a lamp of a signal that comes only once.", ["0:1,0", "0:1,1", "0:1,2", "0:3,0", "0:3,1", "0:3,2"], "3 and 6. The two 5s cancel out."), hunt("3 is 011 and 6 is 110. Tap a lamp of 6 at a place where they differ.", ["0:3,0", "0:3,2"], "At the places worth 4 and 1. One such place is enough to separate them."), hunt("Choose the place worth 1. Tap the lamp of 3 there.", "0:1,2", "3 is lit there, 6 isn't. The two 5s are both lit, so they stay together and still cancel out.")],
    edges: ["Only the two lonely ones.", "One of them is 0.", "They differ in a single place."],
    slips: ["Stopping after the first XOR. It holds both, mixed together.", "Choosing a place where the two are equal. Then they land in the same group."],
    gaps: [
      gap("const bit = both & «-both»;", "bit = both & «-both»", "Which trick keeps only the lowest lit lamp?", "both & -both leaves exactly the last 1. There, the two signals differ."),
      gap("if («signal & bit») one", "if «signal & bit»:", "Which signals belong to the group?", "All that are lit at the chosen place. Pairs always land in the same group."),
      gap("Math.min(one, «both ^ one»);", "min(one, «both ^ one»)", "You know both mixed, and you know one. What's the other?", "Take one out of the mix again, with XOR."),
    ],
    guard: {
      name: "Storm Twins", title: "Two Voices in One Thunder", motion: "flap", throws: "sparks",
      says: ["We speak as one! We speak as ONE! Now tell us apart!", "Wrong twin! WRONG TWIN!", "Apart... at last... I never liked him anyway."],
      ask: "What is looked at next?",
      curse: swap("if (signal & bit)", "if (!(signal & both))", "if signal & bit:", "if not signal & both:", "The twins mix up the one lamp with all the lamps in which they differ."),
      dare: { ask: "Send at least six signals where the two lonely ones differ only at the place worth 8.", done: (a) => { const [x, y] = count(a).filter(([, n]) => n === 1).map(([v]) => v); return a.length >= 6 && (x ^ y) === 8; }, answer: [[1, 9, 2, 2, 5, 5]], why: "Even one lamp of difference is enough to split them. Two passes and three numbers in memory: O(n) time, O(1) space." },
    },
  }),
];
