// The labs of Sorting Volcano.
import { bag, grid, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, groups, hunt, lab, number, numbers, span, swap } from "./make";

const joined = (a: number[]) => a.join(", ");

export const SORT_LABS: Lab[] = [
  lab("stones-in-order", {
    fields: [numbers("Stones")],
    tries: [[[2, 5, 3, 7, 6]], [[4, 1, 6, 8, 3, 9]]],
    plan: ["Start with no breaks counted", "Compare a stone with its right neighbour", "Left is bigger: count one break", "Return how many breaks there are"],
    run(f, a) {
      let breaks = 0;
      f.at(0, "A sorted row never steps down. Look at each pair of neighbours.", [row("Stones", a)], { breaks });
      for (let i = 0; i + 1 < a.length; i++) {
        f.at(1, `Compare ${a[i]} and ${a[i + 1]}. ${a[i] > a[i + 1] ? "The row steps down here." : "That's in order."}`, [row("Stones", a, { now: [i + 1], hold: [i] })], { breaks });
        if (a[i] > a[i + 1]) { breaks++; f.at(2, `${a[i]} > ${a[i + 1]}: break number ${breaks}.`, [row("Stones", a, { hold: [i, i + 1] })], { breaks }); }
      }
      f.at(3, breaks ? `${breaks} ${breaks === 1 ? "break" : "breaks"}: the row isn't sorted.` : "No break at all: the row is sorted.", [row("Stones", a)], { breaks });
      return breaks;
    },
    tell: (r) => (r ? `The row steps down ${r} ${r === 1 ? "time" : "times"}.` : "The row is sorted. The answer is 0."),
    hunts: [hunt("Tap the first stone that is bigger than its right neighbour.", "0:1", "5 stands before 3. That's a break."), hunt("Tap the stone that would come last in a sorted row.", "0:3", "7 is the biggest."), hunt("One stone has no right neighbour. Tap it.", "0:4", "The last one. A loop that compares neighbours has to stop one before the end.")],
    edges: ["One stone, or none: nothing to compare, so 0.", "Equal neighbours are in order.", "The row falls all the way: every pair is a break."],
    slips: ["Comparing the last stone with a neighbour that doesn't exist.", "Counting equal neighbours as a break."],
    gaps: [
      gap("let breaks = «0»;", "breaks = «0»", "How many breaks have you seen before you start?", "Counters begin at zero."),
      gap("i + 1 < «stones.length»", "range(«len(stones) - 1»)", "The last stone has no right neighbour.", "The loop has to stop one before the end, because it also reads i + 1."),
      gap("if («stones[i] > stones[i + 1]»)", "if «stones[i] > stones[i + 1]»:", "When does the row step down?", "A break is a stone that is bigger than the next. Equal ones are fine."),
    ],
    guard: {
      name: "Rumblestone", title: "Shaker of Rows", motion: "stomp", throws: "stones",
      says: ["Nice row you have there. RUMBLE! Now count the damage.", "You overlooked a crack!", "All quiet... in perfect order..."],
      ask: "Which stone is compared next?",
      curse: swap("stones[i] > stones[i + 1]", "stones[i] >= stones[i + 1]", "stones[i] > stones[i + 1]", "stones[i] >= stones[i + 1]", "Rumblestone calls equal stones a crack. Are they?"),
      dare: { ask: "Lay at least five stones so that every pair of neighbours is a break.", done: (a, _, _s, r) => a.length >= 5 && r === a.length - 1, answer: [[5, 4, 3, 2, 1]], why: "A falling row has the most breaks: n - 1. It's the worst case for many of the sorts you'll meet in this land." },
    },
  }),
  lab("rising-bubbles", {
    fields: [numbers("Stones", { max: 8 })],
    tries: [[[5, 2, 4, 1]], [[3, 6, 1, 5, 2]]],
    plan: ["Copy the row", "Compare two neighbours", "Wrong way round: swap them", "The biggest has reached the end of the round", "When one stone is left, the row is sorted"],
    run(f, src) {
      const a = [...src]; let swaps = 0, compares = 0, pass = 1;
      f.at(0, "Bubble sort only ever touches two neighbours.", [row("Stones", a)], { swaps });
      for (let end = a.length - 1; end > 0; end--, pass++) {
        const good = span(end + 1, a.length);
        for (let i = 0; i < end; i++) {
          compares++;
          f.at(1, `Round ${pass}: compare ${a[i]} and ${a[i + 1]}.`, [row("Stones", a, { now: [i, i + 1], good })], { round: pass, compares, swaps });
          if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; swaps++; f.at(2, `${a[i + 1]} is bigger, so they swap.`, [row("Stones", a, { hold: [i, i + 1], good })], { round: pass, compares, swaps }); }
        }
        f.at(3, `${a[end]} has bubbled to its place.`, [row("Stones", a, { good: span(end, a.length) })], { round: pass, compares, swaps });
      }
      f.at(4, `Sorted: ${joined(a)}.`, [row("Stones", a, { good: span(0, a.length) })], { compares, swaps });
      return swaps;
    },
    tell: (r, a) => `Sorted: ${joined([...a].sort((x, y) => x - y))}. That took ${r} ${r === 1 ? "swap" : "swaps"}.`,
    hunts: [hunt("Which stone will be the first to reach its final place? Tap it.", "0:0", "5 is the biggest. In round one it swaps with everyone it meets."), hunt("Tap the stone that has the longest way to go to the left.", "0:3", "1 belongs at the start, but moves only one place each round."), hunt("Tap the right one of the first pair that is compared.", "0:1", "5 and 2. They're the wrong way round.")],
    edges: ["A sorted row: no swaps, though the rounds still run.", "Equal stones never swap.", "Two stones: one comparison."],
    slips: ["Comparing up to the very end each round, and reading past the row.", "Swapping equal stones, which makes needless work."],
    gaps: [
      gap("let end = «a.length - 1»;", "range(«len(a) - 1», 0, -1)", "Where does the biggest stone belong?", "In the first round the biggest moves to the last index."),
      gap("if («a[i] > a[i + 1]»)", "if «a[i] > a[i + 1]»:", "When are two neighbours the wrong way round?", "The bigger one has to go right."),
      gap("[a[i], a[i + 1]] = [«a[i + 1], a[i]»];", "a[i], a[i + 1] = «a[i + 1], a[i]»", "Write the two the other way round.", "Both are read before either is written, so nothing gets lost."),
    ],
    guard: {
      name: "Bubbling Magma", title: "Riser from Below", motion: "bounce", throws: "sparks",
      says: ["Blub. The biggest always rises. Can you see who swaps?", "Blub! Burnt your fingers.", "Cooled... from big... to small."],
      ask: "Tap one of the two stones that are compared next.",
      curse: swap("i < end;", "i < end - 1;", "for i in range(end):", "for i in range(end - 1):", "Each round ends too early. Which pair is never compared?"),
      dare: { ask: "Give at least four stones that need as many swaps as possible: every comparison has to end in a swap.", done: (a, _, shots, r) => a.length >= 4 && r === shots.filter((s) => s.line === 1).length, answer: [[4, 3, 2, 1]], why: "A falling row needs n × (n - 1) / 2 swaps. That's why bubble sort is O(n²), and far too slow for a million stones." },
    },
  }),
  lab("smallest-ember", {
    fields: [numbers("Embers", { max: 8 })],
    tries: [[[7, 3, 9, 1, 5]], [[6, 2, 8, 4, 1, 7]]],
    plan: ["Take the first free place", "Compare the next ember with the smallest so far", "A smaller one: remember it instead", "Lift the smallest into the free place", "It is already in place: no lift", "All places are filled"],
    run(f, src) {
      const a = [...src]; let lifts = 0;
      for (let i = 0; i < a.length - 1; i++) {
        let m = i; const good = span(0, i);
        f.at(0, `Place ${i} is free. ${a[i]} is the smallest so far.`, [row("Embers", a, { good, hold: [i], tags: { [i]: "min" } })], { place: i, lifts });
        for (let j = i + 1; j < a.length; j++) {
          f.at(1, `Is ${a[j]} smaller than ${a[m]}?`, [row("Embers", a, { good, hold: [m], now: [j], tags: { [m]: "min" } })], { place: i, smallest: a[m], lifts });
          if (a[j] < a[m]) { m = j; f.at(2, `Yes. ${a[m]} is the new smallest.`, [row("Embers", a, { good, hold: [m], tags: { [m]: "min" } })], { place: i, smallest: a[m], lifts }); }
        }
        if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; lifts++; f.at(3, `${a[i]} goes to place ${i}, and ${a[m]} takes its old place.`, [row("Embers", a, { good: span(0, i + 1), hold: [m] })], { place: i, lifts }); }
        else f.at(4, `${a[i]} is already where it belongs.`, [row("Embers", a, { good: span(0, i + 1) })], { place: i, lifts });
      }
      f.at(5, `Sorted: ${joined(a)}.`, [row("Embers", a, { good: span(0, a.length) })], { lifts });
      return lifts;
    },
    tell: (r, a) => `Sorted: ${joined([...a].sort((x, y) => x - y))}. That took only ${r} ${r === 1 ? "lift" : "lifts"}.`,
    hunts: [hunt("Which ember belongs at index 0? Tap it.", "0:3", "1 is the smallest. Selection sort looks for it first."), hunt("Which ember has to make room for it?", "0:0", "7 stands at index 0. The two change places."), hunt("Tap the ember that never has to move at all: it belongs at index 1 and stands there.", "0:1", "3 is the second smallest. No lift for it.")],
    edges: ["A sorted row: many comparisons, but not one lift.", "Equal embers: the first one is taken.", "One ember."],
    slips: ["Lifting on every smaller ember, instead of once at the end of the round.", "Looking for the smallest from index 0 again, among embers that are done."],
    gaps: [
      gap("let m = «i»;", "m = «i»", "Which ember is the smallest you know when a round starts?", "The free place itself holds the first candidate."),
      gap("let j = «i + 1»;", "range(«i + 1», len(a))", "Where do the embers begin that you haven't compared?", "Everything before i is done, and i is the candidate."),
      gap("if («a[j] < a[m]») m = j;", "if «a[j] < a[m]»:", "You want the smallest.", "m always points at the smallest ember seen in this round."),
    ],
    guard: {
      name: "Cinder Imp", title: "Hider of the Coolest", motion: "flap", throws: "sparks",
      says: ["I hid the coolest one right under your nose.", "Ouch! That one's hot!", "One lift each? That's unfair!"],
      ask: "Which ember is compared next?",
      curse: swap("if (m !== i) {", "if (m === i) {", "if m != i:", "if m == i:", "The imp lifts at the wrong time. When does the free place need another ember?"),
      dare: { ask: "Lay at least four embers that end up sorted without a single lift.", done: (a, _, _s, r) => a.length >= 4 && r === 0, answer: [[1, 2, 3, 4]], why: "No lifts, but still 6 comparisons for 4 embers. Selection sort always compares O(n²) times. It saves lifts, not looks." },
    },
  }),
  lab("card-of-coals", {
    fields: [numbers("Coals", { max: 8 })],
    tries: [[[6, 2, 8, 4]], [[5, 3, 7, 1, 6]]],
    plan: ["The first coal is a sorted row of its own", "Take the next coal in your hand", "A bigger coal on the left: move it one place right", "Put the coal into the gap", "All coals are in place"],
    run(f, src) {
      const a = [...src]; let shifts = 0;
      f.at(0, `${a[0]} alone is in order.`, [row("Coals", a, { good: [0] })], { shifts });
      for (let i = 1; i < a.length; i++) {
        const v = a[i]; let j = i;
        f.at(1, `Take ${v}. Everything on its left is in order.`, [row("Coals", a, { good: span(0, i), now: [i] })], { hand: v, shifts });
        while (j > 0 && a[j - 1] > v) {
          a[j] = a[j - 1]; j--; shifts++;
          const seen: (number | string)[] = [...a]; seen[j] = "_";
          f.at(2, `${a[j + 1]} is bigger than ${v}, so it moves right.`, [row("Coals", seen, { now: [j], hold: [j + 1] })], { hand: v, gap: j, shifts });
        }
        a[j] = v;
        f.at(3, `${v} goes to index ${j}.`, [row("Coals", a, { good: span(0, i + 1) })], { shifts });
      }
      f.at(4, `Sorted: ${joined(a)}.`, [row("Coals", a, { good: span(0, a.length) })], { shifts });
      return shifts;
    },
    tell: (r, a) => `Sorted: ${joined([...a].sort((x, y) => x - y))}. Coals moved right ${r} ${r === 1 ? "time" : "times"}.`,
    hunts: [hunt("The first coal needs no work. Tap the one that is taken second.", "0:1", "2. It will slide in front of 6."), hunt("Tap the coal that is already bigger than everything before it.", "0:2", "8 goes nowhere. Such coals cost just one look."), hunt("Tap a coal that has to make room for the 4.", ["0:0", "0:2"], "6 and 8 are bigger than 4, so both move right. 2 stays.")],
    edges: ["A sorted row: no moves at all, and only O(n) looks.", "A falling row: every coal moves past all before it.", "Equal coals stay in their old order."],
    slips: ["Writing over the coal in your hand before saving it.", "Checking a[j - 1] before j > 0, which reads outside the row."],
    gaps: [
      gap("const v = «a[i]»;", "v = «a[i]»", "Which coal do you take in your hand?", "It has to be saved, because its place will be written over."),
      gap("while («j > 0» && a[j - 1] > v)", "while «j > 0» and a[j - 1] > v:", "When is there still something on the left?", "At index 0 there is no left neighbour, and this check has to come first."),
      gap("a[j] = «a[j - 1]»;", "a[j] = «a[j - 1]»", "The bigger coal moves one place to the right.", "The gap wanders left, until the coal in your hand fits."),
    ],
    guard: {
      name: "Coal Troll", title: "Dealer of Hot Hands", motion: "stomp", throws: "sparks",
      says: ["Here, catch! And another! Keep them in order, will you?", "You dropped one. Hot, eh?", "What a hand. I fold."],
      ask: "Tap the place that the plan turns to next: the coal you take, or the gap that opens.",
      curse: swap("a[j] = v;", "a[i] = v;", "a[j] = v", "a[i] = v", "The troll puts the coal back in the wrong place. Where did the gap end up?"),
      dare: { ask: "Deal at least five coals that need only a single move in total.", done: (a, _, _s, r) => a.length >= 5 && r === 1, answer: [[1, 2, 4, 3, 5]], why: "Nearly sorted rows are insertion sort's strength: about O(n). On a falling row it needs O(n²)." },
    },
  }),
  lab("two-rivers", {
    fields: [numbers("Stones", { max: 8 })],
    tries: [[[6, 3, 8, 1]], [[5, 2, 7, 4, 1, 6]]],
    plan: ["Cut the row in half until single stones are left", "Compare the front stones of two sorted rivers", "The left one is smaller or equal: take it", "The right one is smaller: take it, and count a crossing for each stone still waiting on the left", "One river is empty: the rest follows as it is", "All rivers have become one"],
    run(f, src) {
      let count = 0; const a = [...src];
      const board = (lo: number, hi: number, m: object = {}, out: number[] = []) => [row("Stones", a, { off: [...span(0, lo), ...span(hi, a.length)], ...m }), bag("Joined so far", out)];
      const sort = (lo: number, hi: number) => {
        if (hi - lo < 2) return;
        const mid = lo + ((hi - lo) >> 1);
        f.at(0, `Cut ${joined(a.slice(lo, hi))} into ${joined(a.slice(lo, mid))} and ${joined(a.slice(mid, hi))}.`, board(lo, hi, { hold: span(lo, mid) }), { crossings: count });
        sort(lo, mid); sort(mid, hi);
        const out: number[] = []; let i = lo, j = mid;
        while (i < mid && j < hi) {
          f.at(1, `Two sorted rivers. Compare ${a[i]} and ${a[j]}.`, board(lo, hi, { now: [i, j] }, out), { crossings: count });
          if (a[i] <= a[j]) { out.push(a[i++]); f.at(2, `Take ${out.at(-1)} from the left.`, board(lo, hi, { good: [...span(lo, i), ...span(mid, j)] }, out), { crossings: count }); }
          else { out.push(a[j++]); count += mid - i; f.at(3, `Take ${out.at(-1)} from the right. It passes ${mid - i} waiting ${mid - i === 1 ? "stone" : "stones"}.`, board(lo, hi, { good: [...span(lo, i), ...span(mid, j)] }, out), { crossings: count }); }
        }
        const rest = [...a.slice(i, mid), ...a.slice(j, hi)];
        out.push(...rest); out.forEach((v, k) => { a[lo + k] = v; });
        f.at(4, `${joined(rest)} ${rest.length === 1 ? "is" : "are"} left over and can follow at once.`, board(lo, hi, { good: span(lo, hi) }, out), { crossings: count });
      };
      if (a.length < 2) f.at(0, "A single stone is already sorted.", board(0, a.length), { crossings: 0 });
      sort(0, a.length);
      f.at(5, `Sorted: ${joined(a)}. ${count} crossings.`, [row("Stones", a, { good: span(0, a.length) })], { crossings: count });
      return count;
    },
    tell: (r, a) => `Sorted: ${joined([...a].sort((x, y) => x - y))}. On the way, ${r} ${r === 1 ? "pair" : "pairs"} crossed.`,
    hunts: [hunt("Merge sort cuts the row in the middle. Tap the first stone of the right half.", "0:2", "8. Left: 6 and 3. Right: 8 and 1."), hunt("Tap the stone that has to pass all others.", "0:3", "1 stands behind 6, 3 and 8. That's three crossings."), hunt("Once both halves are sorted, 3, 6 and 1, 8: which stone is taken first? Tap it.", "0:3", "You only compare the two fronts, 3 and 1. The smallest of all must be one of them.")],
    edges: ["One stone or none is already sorted.", "An odd number: the halves differ by one.", "Equal stones: the left one goes first, so their order stays."],
    slips: ["Forgetting the stones that are left when one side runs out.", "Counting one crossing instead of all that still wait on the left."],
    gaps: [
      gap("if (a.length < «2») return a;", "if len(a) < «2»:", "Which rows are sorted without doing anything?", "Rows with one stone or none end the cutting."),
      gap("if («left[i] <= right[j]»)", "if «left[i] <= right[j]»:", "The smaller front goes first. And if both are equal?", "With <= the left one wins a tie, so equal stones never count as crossing."),
      gap("count += «left.length - i»;", "count += «len(left) - i»", "How many stones are still waiting on the left?", "The left river is sorted, so all that wait there are bigger too."),
    ],
    guard: {
      name: "Forked Salamander", title: "Where Two Fires Meet", motion: "sway", throws: "sparks",
      says: ["Two streams, one throat. Pour them in the right order!", "You took from the wrong river.", "Two rivers... one bed... good night."],
      ask: "Tap one of the two fronts that are compared next.",
      curse: swap("left.length - i", "1", "len(left) - i", "1", "The salamander counts only one crossing at a time. Who else was passed?"),
      dare: { ask: "Give at least four stones where every pair crosses.", done: (a, _, _s, r) => a.length >= 4 && r === (a.length * (a.length - 1)) / 2, answer: [[4, 3, 2, 1]], why: "All pairs cross in a falling row, n × (n - 1) / 2 of them. Merge sort still counted them in O(n log n), by jumping past whole groups." },
    },
  }),
  lab("pivot-stone", {
    fields: [numbers("Stones", { max: 10 }), number("Rank you want", 1, 10)],
    tries: [[[8, 2, 6, 3, 5], 3], [[9, 4, 7, 1, 8, 3, 6], 2]],
    rule: (a, k) => (k > a.length ? `There are only ${a.length} stones, so there is no rank ${k}.` : null),
    plan: ["Choose a pivot from the stones that are left", "Compare a stone with the pivot: smaller left, bigger right", "The rank lies among the smaller ones: keep only those", "The rank lies among the bigger ones: keep those, and lower the rank", "The rank is the pivot itself: return it"],
    run(f, src, k) {
      let left = span(0, src.length);
      while (true) {
        const p = left[left.length >> 1], pivot = src[p], off = span(0, src.length).filter((i) => !left.includes(i)), small: number[] = [], big: number[] = [];
        const board = (m: object) => [row("Stones", src, { off, ...m, tags: { [p]: "pivot" } }), bag("Smaller", small.map((i) => src[i])), bag("Bigger", big.map((i) => src[i]))];
        f.at(0, `The pivot is ${pivot}. You want rank ${k}.`, board({ hold: [p] }), { rank: k, pivot });
        for (const i of left) {
          if (i === p) continue;
          if (src[i] < pivot) small.push(i); else if (src[i] > pivot) big.push(i);
          f.at(1, `${src[i]} is ${src[i] < pivot ? "smaller" : src[i] > pivot ? "bigger" : "equal, so it stays with the pivot"}.`, board({ hold: [p], now: [i] }), { rank: k, pivot });
        }
        const upTo = left.length - big.length;
        if (k <= small.length) { f.at(2, `${small.length} are smaller, and rank ${k} is one of them.`, board({ hold: small }), { rank: k, pivot }); left = small; }
        else if (k > upTo) { k -= upTo; f.at(3, `Rank ${k + upTo} is past the pivot. Among the bigger ones it has rank ${k}.`, board({ hold: big }), { rank: k, pivot }); left = big; }
        else { f.at(4, `${small.length} are smaller, so rank ${k} is the pivot, ${pivot}.`, board({ good: [p] }), { rank: k, pivot }); return pivot; }
      }
    },
    tell: (r, _, k) => `The stone of rank ${k} is ${r}.`,
    hunts: [hunt("The smith picks the middle stone as pivot. Tap it.", "0:2", "6. Now every other stone goes left or right of it."), hunt("Tap a stone that goes to the bigger side.", "0:0", "Only 8 is bigger than 6."), hunt("How many are smaller than 6? You want rank 3. Tap the stone that has it.", "0:4", "2, 3 and 5 are smaller: three stones. Rank 3 is the biggest of them, 5. The 8 can be forgotten.")],
    edges: ["All stones are equal: the first pivot is the answer.", "The pivot happens to be the smallest or the biggest: only one stone is ruled out.", "Rank 1 and rank n."],
    slips: ["Always taking the first stone as pivot. On a sorted row that is the slowest choice.", "Forgetting to lower the rank when going to the bigger side."],
    gaps: [
      gap("a.filter((v) => «v < pivot»)", "[v for v in a if «v < pivot»]", "Which stones go to the left?", "The left group holds everything smaller than the pivot."),
      gap("const upToPivot = «a.length - bigger.length»;", "up_to_pivot = «len(a) - len(bigger)»", "How many stones are smaller than or equal to the pivot?", "All stones, without the bigger ones."),
      gap("k -= «upToPivot»;", "k -= «up_to_pivot»", "How many stones in front of the bigger ones did you just throw away?", "Those stones no longer count, so the rank shrinks by that many."),
    ],
    guard: {
      name: "Anvil Ogre", title: "Master of the Pivot", motion: "stomp", throws: "stones",
      says: ["Smaller left! Bigger right! And you? Under the hammer!", "Wrong side of the anvil!", "You found my rank... zero."],
      ask: "Which stone is compared with the pivot next?",
      curse: swap("k -= upToPivot;", "k -= smaller.length;", "k -= up_to_pivot", "k -= len(smaller)", "The ogre forgets the pivot itself when he lowers the rank."),
      dare: { ask: "Give at least five stones, all different, and a rank that the very first pivot already hits.", done: (a, _, shots) => a.length >= 5 && new Set(a).size === a.length && shots.filter((s) => s.line === 0).length === 1, answer: [[1, 2, 3, 4, 5], 3], why: "The middle stone was exactly the one of rank 3. A good pivot halves the pile: O(n) on average. A bad one every time costs O(n²)." },
    },
  }),
  lab("ember-tally", {
    fields: [numbers("Embers", { high: 9 })],
    tries: [[[2, 0, 3, 2, 1, 2, 0]], [[4, 1, 7, 4, 9, 1, 5]]],
    plan: ["Set up one counter for each heat level", "Add one to the counter of this ember's level", "Go through the counters and add them up", "Past the middle: this level is the answer"],
    run(f, a) {
      const counts = Array(10).fill(0); const top = span(0, 10).map(String), mid = Math.floor(a.length / 2);
      const board = (m: object, now?: number) => [row("Embers", a, m), grid("Counters", [counts], now === undefined ? {} : { hold: [[0, now]] }, top)];
      f.at(0, "Ten levels, ten counters, all at 0.", board({}), {});
      a.forEach((v, i) => { counts[v]++; f.at(1, `Level ${v}: its counter is now ${counts[v]}.`, board({ now: [i], off: span(0, i) }, v), { i }); });
      let seen = 0;
      for (let h = 0; h < 10; h++) {
        seen += counts[h];
        f.at(2, `Up to level ${h} there are ${seen} embers.`, board({ off: span(0, a.length) }, h), { middle: mid, seen });
        if (seen > mid) { f.at(3, `${seen} is more than ${mid}, so index ${mid} of the sorted row holds ${h}.`, [row("Embers", [...a].sort((x, y) => x - y), { good: [mid] }), grid("Counters", [counts], { good: [[0, h]] }, top)], { middle: mid, seen }); return h; }
      }
      return -1;
    },
    tell: (r, a) => `In order: ${joined([...a].sort((x, y) => x - y))}. The one in the middle is ${r}.`,
    hunts: [hunt("Tap an ember of level 2.", ["0:0", "0:3", "0:5"], "There are three of them. Where they stood doesn't matter, only how many."), hunt("Tap the only ember of level 3.", "0:2", "Its counter will say 1."), hunt("In order, two embers of level 0 come first. Tap the level that comes right after them.", "0:4", "Level 1. From the counters alone you can write the sorted row: 0, 0, 1, 2, 2, 2, 3.")],
    edges: ["All embers have the same level.", "A level nobody has: its counter stays 0 and is passed over.", "One ember."],
    slips: ["Using it when values can be anything up to a billion. You would need a billion counters.", "Looking for the level with the biggest counter. That's the most common, not the middle."],
    gaps: [
      gap("Array(«10»).fill(0)", "counts = [0] * «10»", "How many levels are there, from 0 to 9?", "One counter for each possible level."),
      gap("counts[«embers[i]»]++;", "counts[«heat»] += 1\n    middle", "Which counter belongs to this ember?", "The ember's level is the index of its counter."),
      gap("if («seen > middle»)", "if «seen > middle»:", "The middle index has to be covered.", "Index middle is the element number middle + 1, so more than middle embers are needed."),
    ],
    guard: {
      name: "Ash Counter", title: "Weigher of Embers", motion: "hover", throws: "sparks",
      says: ["Thousands of embers. Compare them all, I'll wait. For years.", "Lost count? Start over!", "Ten counters... that's all you needed?"],
      ask: "Which ember is counted next?",
      curse: swap("if (seen > middle)", "if (seen >= middle)", "if seen > middle:", "if seen >= middle:", "The Ash Counter stops one ember too soon."),
      dare: { ask: "Give at least five embers where one level holds more than half of all, but level 0 appears as well.", done: (a, _, _s, r) => a.length >= 5 && a.includes(0) && r > 0 && a.filter((x) => x === r).length > a.length / 2, answer: [[0, 7, 7, 7, 7]], why: "A value that fills more than half must cover the middle. You found it in O(n), without comparing two embers even once." },
    },
  }),
  lab("great-forge", {
    fields: [numbers("Shifts", { min: 2, max: 14, high: 24, help: "Start, end, start, end and so on, in hours from 0 to 24." })],
    tries: [[[1, 5, 3, 8, 6, 9]], [[2, 6, 1, 4, 5, 9, 3, 7]]],
    rule: (a) => (a.length % 2 ? "Every shift needs a start and an end, so give an even count of numbers." : groups(a, 2).some(([s, e]) => e <= s) ? "Every shift has to end after it starts." : null),
    plan: ["Sort all starts, and sort all ends", "Take the next start", "Someone finished before it: their anvil is free again", "The new smith takes an anvil", "Return the most anvils in use at once"],
    run(f, a) {
      const starts = groups(a, 2).map((g) => g[0]).sort((x, y) => x - y), ends = groups(a, 2).map((g) => g[1]).sort((x, y) => x - y);
      let used = 0, most = 0, e = 0;
      const board = (i: number, m: object = {}) => [row("Starts", starts, { off: span(0, i), ...m }), row("Ends", ends, { off: span(0, e), hold: e < ends.length ? [e] : [] })];
      f.at(0, "The starts in order, and the ends in order. Who belongs to whom doesn't matter.", board(0), { used, most });
      starts.forEach((s, i) => {
        f.at(1, `A smith starts at ${s}. The next end is at ${ends[e]}.`, board(i, { now: [i] }), { used, most });
        while (ends[e] <= s) { used--; e++; f.at(2, `The shift until ${ends[e - 1]} is over. One anvil is free.`, board(i, { hold: [i] }), { used, most }); }
        used++; most = Math.max(most, used);
        f.at(3, `Now ${used} ${used === 1 ? "anvil is" : "anvils are"} in use.`, board(i + 1), { used, most });
      });
      f.at(4, `At the busiest moment, ${most} anvils were needed.`, board(starts.length), { most });
      return most;
    },
    tell: (r) => `The forge needs ${r} ${r === 1 ? "anvil" : "anvils"}.`,
    hunts: [hunt("These are the starts, in order. Tap the first smith to arrive.", "0:0", "Hour 1. The first anvil is taken."), hunt("The first shift ends at 5. Tap the smith who starts before that and needs a second anvil.", "0:1", "Hour 3. Two smiths work at once."), hunt("Tap the smith who can use an anvil that is free again.", "0:2", "Hour 6: the one who worked until 5 has gone. So two anvils are enough for three shifts.")],
    edges: ["A shift ends exactly when another starts: they share an anvil.", "All shifts at the same time: one anvil each.", "One shift."],
    slips: ["Comparing every shift with every other, which is O(n²).", "Using < instead of <=, so that touching shifts count as overlapping."],
    gaps: [
      gap("starts.sort((a, b) => «a - b»);", "starts, ends = «sorted(times[0::2])»,", "From early to late.", "Sorting is what makes one pass enough."),
      gap("while («ends[e] <= start»)", "while «ends[e] <= start»:", "Whose shift is over when this one starts?", "An end at the very same moment counts as over."),
      gap("most = «Math.max(most, used)»;", "most = «max(most, used)»", "Remember the busiest moment.", "Anvils in use go up and down. The answer is their peak."),
    ],
    guard: {
      name: "Overtime Furnace", title: "Devourer of Shifts", motion: "coil", throws: "sparks",
      says: ["Everyone works at once! MORE ANVILS! MORE!", "Too few anvils. Crunch!", "Cooled down... shift over..."],
      ask: "Which start is handled next?",
      curse: swap("ends[e] <= start", "ends[e] < start", "ends[e] <= start", "ends[e] < start", "A smith leaves at the very hour another arrives. The furnace won't let them share."),
      dare: { ask: "Plan at least four shifts that all fit on a single anvil, with no pause between them.", done: (a, _, _s, r) => { const g = groups(a, 2).sort((x, y) => x[0] - y[0]); return g.length >= 4 && r === 1 && g.every((x, i) => !i || x[0] === g[i - 1][1]); }, answer: [[0, 5, 5, 9, 9, 12, 12, 20]], why: "Shifts that only touch never overlap. Sorting took O(n log n), and the pass after it O(n)." },
    },
  }),
];
