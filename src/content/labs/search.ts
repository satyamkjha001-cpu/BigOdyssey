// The labs of Search Desert.
import { bag, row } from "@/game/lessons/frames";
import type { Film, Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

/** Reads from left to right until the number turns up. */
function walk(f: Film, name: string, a: number[], t: number, said: [string, string]) {
  f.at(0, said[0], [row(name, a)], {});
  for (let i = 0; i < a.length; i++) {
    f.at(1, `Position ${i} holds ${a[i]}.`, [row(name, a, { now: [i], off: span(0, i) })], { i, value: a[i] });
    if (a[i] === t) { f.at(2, `That's it. Return ${i} and stop.`, [row(name, a, { good: [i], off: span(0, i) })], { i }); return i; }
  }
  f.at(3, said[1], [row(name, a, { off: span(0, a.length) })], {});
  return -1;
}

export const SEARCH_LABS: Lab[] = [
  lab("missing-number", {
    fields: [numbers("Crates", { max: 10, high: 10, unique: true, help: "All numbers from 0 up, in any order, with one left out." })],
    tries: [[[3, 0, 5, 1, 4]], [[6, 2, 0, 4, 1, 3]]],
    rule: (a) => (Math.max(...a) > a.length ? `With ${a.length} crates, the numbers may only go from 0 to ${a.length}.` : null),
    plan: ["Work out what all numbers from 0 to n add up to", "Take away each crate you see", "What is left is the missing number"],
    run(f, a) {
      const n = a.length; let left = (n * (n + 1)) / 2;
      f.at(0, `${n} crates, so the full set goes from 0 to ${n}. It adds up to ${n} × ${n + 1} / 2 = ${left}.`, [row("Crates", a)], { left });
      a.forEach((v, i) => { left -= v; f.at(1, `Take away ${v}: ${left} left.`, [row("Crates", a, { now: [i], off: span(0, i) })], { left }); });
      f.at(2, `Nothing else is missing, so it must be ${left}.`, [row("Crates", a, { off: span(0, n) }), bag("Missing", [left], { good: [0] })], { left });
      return left;
    },
    tell: (r) => `Crate ${r} is missing.`,
    hunts: [hunt("Tap the crate with the highest number.", "0:2", "5 is the highest, and there are 5 crates. A full set from 0 to 5 would have 6."), hunt("Tap crate 0.", "0:1", "It's easy to forget that 0 belongs to the set."), hunt("Find the crate that comes just before the gap in the counting: 0, 1, then...", "0:3", "After 1 comes 2, and there is no 2. You just searched the row again and again. A sum needs one pass.")],
    edges: ["0 itself is missing: the sum of the crates is already complete.", "The highest number is missing.", "Just one crate."],
    slips: ["Using n × (n - 1) / 2. The full set has one number more than there are crates.", "Searching for each number in turn, which costs O(n²)."],
    gaps: [
      gap("const n = «crates.length»;", "n = «len(crates)»", "How many crates are there?", "One number is missing, so n crates stand for the numbers 0 to n."),
      gap("n * («n + 1») / 2", "n * («n + 1») // 2", "The numbers from 1 to n add up to n times something, halved.", "Pair the first with the last: each pair makes n + 1, and there are n / 2 pairs."),
      gap("missing «-= crates[i]»;", "// 2 - «sum(crates)»", "Everything that is there has to go.", "What remains of the full sum is the number that nobody brought."),
    ],
    guard: {
      name: "Crate Goblin", title: "Thief of One Number", motion: "bounce", throws: "stones",
      says: ["One crate is mine. Guess which! No, count them. No, sort them!", "Hee hee, wrong crate!", "You never even searched. You just added!"],
      ask: "Which crate is taken away next?",
      curse: swap("(n + 1)", "(n - 1)", "(n + 1)", "(n - 1)", "The goblin has changed the full sum. What do the numbers 0 to n really add up to?"),
      dare: { ask: "Bring at least four crates so that nothing at all is left at the end.", done: (a, _, _s, r) => a.length >= 4 && r === 0, answer: [[1, 2, 3, 4]], why: "When 0 is missing, the crates already add up to the full sum. A check for \"left is 0, so nothing is missing\" would have been a bug." },
    },
  }),
  lab("lost-package", {
    fields: [numbers("Shelf", { unique: true }), number("Customer's number", 0, 99)],
    tries: [[[17, 4, 29, 11, 36, 8], 11], [[21, 5, 33, 14, 40, 9, 2], 9], [[5, 6, 7], 2]],
    plan: ["Start at the first position", "Read the number there", "If it is the customer's, return the position", "If the shelf ends, return -1"],
    run: (f, a, t) => walk(f, "Shelf", a, t, [`The customer wants ${t}. The shelf is in no order.`, `The shelf ends, and ${t} isn't on it.`]),
    tell: (r, a, t) => (r < 0 ? `Package ${t} isn't here. It took all ${a.length} reads to be sure, and the answer is -1.` : `Package ${t} is at position ${r}.`),
    hunts: [hunt("Tap package 29.", "0:2", "You found it by looking. A program only sees one position at a time."), hunt("A search for 17 would be the quickest of all. Tap where it ends.", "0:0", "The first read already hits: the best case."), hunt("Which package takes the most reads to find? Tap it.", "0:5", "The last one: six reads, as many as there are packages. That's the worst case.")],
    edges: ["The number isn't on the shelf.", "The shelf is empty: return -1 without reading.", "It stands at the very end."],
    slips: ["Returning -1 as soon as one package doesn't match.", "Returning the number instead of its position."],
    gaps: [
      gap("let i = «0»;", "for i in «range(len(shelf))»:", "Every position has to be visited, from the first on.", "Positions start at 0, and the loop has to reach each one."),
      gap("if («shelf[i] === target»)", "if «shelf[i] == target»:", "Compare what stands at this position with what the customer wants.", "i is only the position. The number itself is shelf[i]."),
      gap("}\n  return «-1»;", "return i\n    return «-1»", "What do you say when the whole shelf was read?", "This line is only reached if nothing matched, so it stands after the loop."),
    ],
    guard: {
      name: "Shelf Rat King", title: "Shuffler of Shelves", motion: "lurk", throws: "bones",
      says: ["I moved everything. Twice! Start sniffing.", "Skipped one, didn't you?", "Fine, fine. Check them all. You win."],
      ask: "Which position is read next?",
      curse: swap("}\n  return -1;", "}\n  return 0;", "return i\n    return -1", "return i\n    return 0", "The Rat King lies when a package isn't there. What should he say?"),
      dare: { ask: "Make the search read at least five positions for nothing: the package must not be there.", done: (a, _, _s, r) => a.length >= 5 && r === -1, answer: [[1, 2, 3, 4, 5], 9], why: "A search that finds nothing is always the slowest one. Without order, you can never stop early." },
    },
  }),
  lab("first-footprint", {
    fields: [numbers("Footprints"), number("Thief's size", 0, 99)],
    tries: [[[6, 2, 9, 2, 7, 2, 5], 2], [[8, 5, 3, 9, 4, 4, 8], 4], [[3, 1, 6], 2]],
    plan: ["Start at the first print", "Measure the print", "The first match is the answer, so stop", "No match anywhere: return -1"],
    run: (f, a, t) => walk(f, "Prints", a, t, [`The thief's size is ${t}. Where did they enter?`, `No print has size ${t}.`]),
    tell: (r, _, t) => (r < 0 ? `Size ${t} never appears. The answer is -1.` : `The trail of size ${t} begins at position ${r}.`),
    hunts: [hunt("The thief wears size 2. Tap the first print they left.", "0:1", "Position 1. All later prints of size 2 don't matter for this question."), hunt("Tap a print of size 2 that isn't the first.", ["0:3", "0:5"], "The size repeats. \"Where is it?\" has several answers now, but \"where first?\" has one."), hunt("When you've found the first, which print do you not need to read? Tap the nearest one after it.", "0:2", "Everything after the first match can stay unread.")],
    edges: ["Every print matches: the answer is 0.", "Only the last print matches.", "No match at all."],
    slips: ["Remembering each match and going on, which gives the last one.", "Reading to the end although the answer is known."],
    gaps: [
      gap("i < «prints.length»;", "for i in range(«len(prints)»):", "How far can the trail go?", "Every print may be the first match, even the last one."),
      gap("prints[i] === «target»", "prints[i] == «target»", "What are you comparing the print with?", "target is the thief's size."),
      gap("return «i»;", "return «i»\n", "Which value is the position?", "Returning at once also ends the loop. That is what makes it the first."),
    ],
    guard: {
      name: "Footpad Fennec", title: "The First Step", motion: "bounce", throws: "stones",
      says: ["My first step is the only one that matters. Did you see it?", "That's not where I came in!", "Caught at the very first print."],
      ask: "Which print is measured next?",
      curse: swap("return i;", "return prints.length - 1 - i;", "return i\n", "return len(prints) - 1 - i\n", "The fennec counts the position from the wrong end."),
      dare: { ask: "Lay at least five prints in which the thief's size appears twice or more, and make the search stop after a single read.", done: (a, t, _, r) => a.length >= 5 && r === 0 && a.filter((x) => x === t).length > 1, answer: [[4, 1, 4, 2, 3], 4], why: "The first match ends the search, no matter how many follow. Best case O(1), worst case O(n)." },
    },
  }),
  lab("last-footprint", {
    fields: [numbers("Footprints"), number("Thief's size", 0, 99)],
    tries: [[[6, 2, 9, 2, 7, 2, 5], 2], [[4, 8, 4, 1, 9, 3, 7], 4], [[3, 1, 6], 2]],
    plan: ["Start at the last print", "Measure the print", "The first match from the right is the last print, so stop", "No match anywhere: return -1"],
    run(f, a, t) {
      f.at(0, `Size ${t} again, but now you want the end of the trail. Begin on the right.`, [row("Prints", a)], {});
      for (let i = a.length - 1; i >= 0; i--) {
        f.at(1, `Position ${i} holds ${a[i]}.`, [row("Prints", a, { now: [i], off: span(i + 1, a.length) })], { i, value: a[i] });
        if (a[i] === t) { f.at(2, `Size ${t}. Nothing further right matched, so this is the last one.`, [row("Prints", a, { good: [i], off: span(i + 1, a.length) })], { i }); return i; }
      }
      f.at(3, `No print has size ${t}.`, [row("Prints", a, { off: span(0, a.length) })], {});
      return -1;
    },
    tell: (r, a, t) => (r < 0 ? `Size ${t} never appears. The answer is -1.` : `The trail of size ${t} ends at position ${r}, after ${a.length - r} ${a.length - r === 1 ? "read" : "reads"}.`),
    hunts: [hunt("Tap the last print of size 2.", "0:5", "Position 5. From the left you'd have to read everything to be sure of that."), hunt("Where should a search for the last print begin? Tap it.", "0:6", "At the right end. Then the first match you meet is the last one of the row."), hunt("From the right end, which print is read second?", "0:5", "i goes down by one each time: 6, then 5.")],
    edges: ["The match is at position 0: the loop must still reach it.", "Only one match: first and last are the same.", "An empty trail."],
    slips: ["Stopping at i > 0, which never reads position 0.", "Starting at length instead of length - 1."],
    gaps: [
      gap("let i = «prints.length - 1»;", "range(«len(prints) - 1», -1, -1)", "Which is the last position?", "A row of n prints ends at position n - 1."),
      gap("«i >= 0»; i--", "- 1, «-1», -1)", "Position 0 has to be read too.", "The loop may only end after position 0. In Python the stop value itself isn't visited, so it has to be -1."),
      gap("i >= 0; «i--»", "-1, «-1»):", "The search walks to the left.", "Each round goes one position down."),
    ],
    guard: {
      name: "Backwards Bandicoot", title: "Eraser of Trails", motion: "lurk", throws: "stones",
      says: ["My trail ends where you'd never begin. Behind you!", "You came from the wrong side.", "You walked it backwards. That was my trick!"],
      ask: "Which print is measured next?",
      curse: swap("i >= 0", "i > 0", "- 1, -1, -1", "- 1, 0, -1", "The bandicoot hides one print from your loop. Which one is never read?"),
      dare: { ask: "Lay at least five prints so that the search has to read every one of them, and still finds the thief.", done: (a, _, _s, r) => a.length >= 5 && r === 0, answer: [[7, 1, 2, 3, 4], 7], why: "Coming from the right, the worst place for a match is position 0. Choosing the right end to start from saves work, but not in the worst case." },
    },
  }),
  lab("sorted-shelves", {
    fields: [numbers("Shelf", { sorted: true }), number("Number to find", 0, 99)],
    tries: [[[3, 7, 12, 18, 25, 31, 44], 20], [[2, 6, 9, 15, 22, 30, 41], 22], [[2, 4, 6], 9]],
    plan: ["Start at the smallest number", "Read the next number", "If it is the one you want, return its position", "If it is already bigger, return -1 at once", "If the shelf ends, return -1"],
    run(f, a, t) {
      f.at(0, `Look for ${t} on a sorted shelf.`, [row("Shelf", a)], {});
      for (let i = 0; i < a.length; i++) {
        f.at(1, `Position ${i} holds ${a[i]}.`, [row("Shelf", a, { now: [i], off: span(0, i) })], { i, value: a[i] });
        if (a[i] === t) { f.at(2, `Found at position ${i}.`, [row("Shelf", a, { good: [i], off: span(0, i) })], { i }); return i; }
        if (a[i] > t) { f.at(3, `${a[i]} is bigger than ${t}, and everything after it is bigger still. ${t} can't be here.`, [row("Shelf", a, { hold: [i], off: [...span(0, i), ...span(i + 1, a.length)] })], { i }); return -1; }
      }
      f.at(4, `Even the biggest number is smaller than ${t}. It isn't here.`, [row("Shelf", a, { off: span(0, a.length) })], {});
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `${t} isn't on the shelf. The answer is -1.` : `${t} is at position ${r}.`),
    hunts: [hunt("You look for 20. Tap the first number that is bigger.", "0:4", "25. In a rising row, 20 would have to stand before it."), hunt("Between which numbers would 20 stand? Tap the one on its left.", "0:3", "18, then 20, then 25. The gap proves that it's missing."), hunt("How far do you have to read to know that 5 isn't here? Tap the last number you read.", "0:1", "7 is already bigger. Two reads instead of seven.")],
    edges: ["The number is smaller than everything: one read is enough.", "It is bigger than everything: the whole shelf is read.", "It is there: the early stop must not come before the match is checked."],
    slips: ["Stopping early on a shelf that isn't sorted.", "Stopping when the value is smaller instead of bigger."],
    gaps: [
      gap("if («v === target»)", "if «value == target»:", "First check for the match itself.", "A match ends the search with its position."),
      gap("if («v > target»)", "if «value > target»:", "When is it too late for the number to come?", "The row rises, so after a bigger value the target can't appear any more."),
      gap("if (v > target) return «-1»;", "if value > target:\n            return «-1»", "What do you say when it can't be here?", "That is certain now, so there is no need to read on."),
    ],
    guard: {
      name: "Dust Librarian", title: "Keeper of Rising Order", motion: "hover", throws: "leaves",
      says: ["Shhh. Everything here is in order. So why are you still reading?", "You read past the answer!", "You knew when to stop. Few do."],
      ask: "Which position is read next?",
      curse: swap("if (v > target)", "if (v < target)", "if value > target:", "if value < target:", "The librarian gives up at the wrong moment."),
      dare: { ask: "Build a shelf of at least five numbers in which the search fails after exactly one read.", done: (a, _, shots, r) => a.length >= 5 && r === -1 && shots.filter((s) => s.line === 1).length === 1, answer: [[10, 20, 30, 40, 50], 3], why: "Smaller than the smallest: one look proves it. Order turned the slowest case, a missing number, into the fastest." },
    },
  }),
  lab("scroll-of-halves", {
    fields: [numbers("Tombs", { max: 16, sorted: true, high: 999 }), number("Scroll to find", 0, 999)],
    tries: [[[3, 8, 12, 19, 24, 31, 40, 52, 67, 71], 67], [[4, 9, 13, 20, 26, 33, 41, 48, 55, 60, 72], 20], [[2, 5, 9, 14], 6]],
    plan: ["Every tomb is still possible", "Open the middle one", "If it is the scroll, return its index", "If it is too small, the left half is ruled out", "If it is too big, the right half is ruled out", "If no tomb is left, return -1"],
    run(f, a, t) {
      let lo = 0, hi = a.length - 1;
      const board = (m?: number, tone: "now" | "good" = "now") => [row("Tombs", a, { ...(m === undefined ? {} : { [tone]: [m] }), off: [...span(0, lo), ...span(hi + 1, a.length)], tags: lo > hi ? {} : { [lo]: lo === hi ? "lo hi" : "lo", ...(lo === hi ? {} : { [hi]: "hi" }) } })];
      f.at(0, `Find ${t}. All ${a.length} tombs are possible.`, board(), { lo, hi });
      while (lo <= hi) {
        const m = (lo + hi) >> 1, v = { lo, hi, middle: m, value: a[m] };
        f.at(1, `The middle of ${lo} and ${hi} is ${m}. It holds ${a[m]}.`, board(m), v);
        if (a[m] === t) { f.at(2, `That is the scroll. Return ${m}.`, board(m, "good"), v); return m; }
        if (a[m] < t) { lo = m + 1; f.at(3, `${a[m]} is smaller than ${t}. Everything up to index ${m} is ruled out.`, board(), { lo, hi }); }
        else { hi = m - 1; f.at(4, `${a[m]} is bigger than ${t}. Everything from index ${m} on is ruled out.`, board(), { lo, hi }); }
      }
      f.at(5, `No tomb is left. ${t} was never buried here.`, board(), { lo, hi });
      return -1;
    },
    tell: (r, a, t) => (r < 0 ? `${t} isn't in any of the ${a.length} tombs. The answer is -1.` : `Scroll ${t} lies in tomb ${r}.`),
    hunts: [hunt("Tap the tomb a halving search opens first.", "0:4", "Between 0 and 9 the middle is 4.5, rounded down to 4.")
      , hunt("You want 67, and tomb 4 holds 24. Tap the first tomb that is still possible.", "0:5", "24 is too small, so 0 to 4 are out. Half of the desert in one look."), hunt("Tap the scroll 67.", "0:8", "Index 8. One by one that takes nine looks. Halving needs three.")],
    edges: ["The number isn't there: lo passes hi, and the loop ends.", "Only one tomb.", "The first or the last tomb."],
    slips: ["Moving lo to the middle instead of one past it. With two tombs left, it never ends.", "Looping while lo < hi, which skips the last tomb."],
    gaps: [],
    guard: {
      name: "Sand Scorpion", title: "Digger of False Trails", motion: "lurk", throws: "sparks",
      says: ["What if your number was never buried here at all?", "Stung! That tomb was ruled out.", "Halved... and halved... and gone."],
      ask: "Which tomb is opened next?",
      dare: { ask: "Bury at least eight tombs so that the very first look finds the scroll.", done: (a, _, shots, r) => a.length >= 8 && r >= 0 && shots.filter((s) => s.line === 1).length === 1, answer: [[1, 2, 3, 4, 5, 6, 7, 8], 4], why: "The first look is always the middle: index 3 of 8. In the worst case it takes 4 looks for 8 tombs, and only 20 for a million." },
    },
  }),
  lab("first-and-last", {
    fields: [numbers("Wells", { max: 16, sorted: true }), number("Number to find", 0, 99)],
    tries: [[[4, 9, 15, 22, 22, 22, 22, 35, 41, 58], 22], [[3, 7, 7, 7, 12, 18, 18, 25, 30], 7]],
    plan: ["Every well is possible, and nothing is found yet", "Look at the middle well", "If it matches, remember it, but keep looking on the left", "If it is too small, go right", "If it is too big, go left", "Return the last match you remembered"],
    run(f, a, t) {
      let lo = 0, hi = a.length - 1, first = -1;
      const board = (now?: number) => [row("Wells", a, { now: now === undefined ? [] : [now], good: first < 0 ? [] : [first], off: [...span(0, lo), ...span(hi + 1, a.length)].filter((i) => i !== first) })], vars = () => ({ lo, hi, first });
      f.at(0, `Find the first ${t}. It may repeat.`, board(), vars());
      while (lo <= hi) {
        const m = (lo + hi) >> 1;
        f.at(1, `The middle of ${lo} and ${hi} is ${m}. It holds ${a[m]}.`, board(m), { ...vars(), middle: m });
        if (a[m] === t) { first = m; hi = m - 1; f.at(2, `A match at ${m}. An earlier one may still hide on the left.`, board(), vars()); }
        else if (a[m] < t) { lo = m + 1; f.at(3, `${a[m]} is too small. Go right.`, board(), vars()); }
        else { hi = m - 1; f.at(4, `${a[m]} is too big. Go left.`, board(), vars()); }
      }
      f.at(5, first < 0 ? `Nothing was remembered. ${t} isn't here.` : `Nothing is left to check. The first ${t} is at ${first}.`, board(), vars());
      return first;
    },
    tell: (r, _, t) => (r < 0 ? `No well holds ${t}. The answer is -1.` : `The first ${t} is at index ${r}.`),
    hunts: [hunt("Tap the first well that holds 22.", "0:3", "Index 3. It has a smaller number on its left."), hunt("Tap the last well that holds 22.", "0:6", "Index 6. Its right neighbour is bigger."), hunt("Halving looks at index 4 first and finds a 22. On which side may an earlier one hide? Tap the nearest well there.", "0:3", "To the left. So a match isn't the end of the search, only a candidate.")],
    edges: ["The number appears once: first and last are the same.", "Every well holds it.", "It isn't there."],
    slips: ["Returning at the first match, which can be any of them.", "Walking left from a match one by one. With a million equal numbers, that is slow again."],
    gaps: [],
    guard: {
      name: "Bandaged Guard", title: "Sleeper at the Oasis", motion: "sway", throws: "webs",
      says: ["You found where they begin. But how many are there?", "You stopped at the wrong well.", "Unwrapped, from first to last."],
      ask: "Which well is looked at next?",
      dare: { ask: "Fill at least eight wells so that the very first look is a match, and yet the first one is at index 0.", done: (a, _, shots, r) => a.length >= 8 && r === 0 && shots[2]?.line === 2, answer: [[5, 5, 5, 5, 5, 6, 7, 8], 5], why: "The match in the middle was only a candidate. Halving on to the left found the real first in O(log n)." },
    },
  }),
  lab("shifted-dunes", {
    fields: [numbers("Dunes", { max: 16, unique: true, help: "Rising numbers, turned once: some from the front moved to the back." }), number("Number to find", 0, 99)],
    tries: [[[41, 52, 60, 73, 88, 6, 13, 19, 27, 34], 13], [[30, 37, 45, 51, 3, 8, 14, 20, 26], 45], [[7, 9, 2, 4], 5]],
    rule: (a) => (a.filter((v, i) => v > a[(i + 1) % a.length]).length > 1 ? "That isn't a sorted row that was turned. It may drop only once, going round." : null),
    plan: ["Every dune is possible", "Look at the middle", "If it is the number, return its index", "Find the half that is in order, and check whether the number belongs there", "Keep that half, or the other one", "If nothing is left, return -1"],
    run(f, a, t) {
      let lo = 0, hi = a.length - 1;
      const board = (m?: number, hold: number[] = [], tone: "now" | "good" = "now") => [row("Dunes", a, { ...(m === undefined ? {} : { [tone]: [m] }), hold, off: [...span(0, lo), ...span(hi + 1, a.length)] })];
      f.at(0, `Find ${t} in a row that was sorted, then turned.`, board(), { lo, hi });
      while (lo <= hi) {
        const m = (lo + hi) >> 1;
        f.at(1, `The middle is index ${m}. It holds ${a[m]}.`, board(m), { lo, hi, middle: m });
        if (a[m] === t) { f.at(2, `Found ${t} at index ${m}.`, board(m, [], "good"), { lo, hi, middle: m }); return m; }
        const left = a[lo] <= a[m], inside = left ? a[lo] <= t && t < a[m] : a[m] < t && t <= a[hi];
        f.at(3, left ? `From ${a[lo]} to ${a[m]} the row rises. ${t} ${inside ? "belongs there" : "doesn't belong there"}.` : `From ${a[m]} to ${a[hi]} the row rises. ${t} ${inside ? "belongs there" : "doesn't belong there"}.`, board(undefined, left ? span(lo, m + 1) : span(m, hi + 1)), { lo, hi, middle: m });
        if (left === inside) hi = m - 1; else lo = m + 1;
        f.at(4, lo > hi ? "That half is empty." : `Go on between index ${lo} and ${hi}.`, board(), { lo, hi });
      }
      f.at(5, `Nothing is left. ${t} isn't here.`, board(), { lo, hi });
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `${t} isn't in the dunes. The answer is -1.` : `${t} is at index ${r}.`),
    hunts: [hunt("Tap the smallest number.", "0:5", "6, at index 5. That's where the old row began before it was turned."), hunt("Tap the only number that is bigger than its right neighbour.", "0:4", "88, then 6. A turned row has exactly one such drop."), hunt("Cut the row at index 4. Tap the first number of the right half.", "0:5", "Both halves, 41 to 88 and 6 to 34, are in order. One of them always is, wherever you cut.")],
    edges: ["The row wasn't turned at all.", "Only two dunes, or one.", "The number stands right at the drop."],
    slips: ["Comparing only with the middle, as in a sorted row.", "Forgetting the equal sign: with two dunes left, lo and the middle are the same."],
    gaps: [],
    guard: {
      name: "Dune Cobra", title: "She Who Turned the Row", motion: "coil", throws: "sparks",
      says: ["I coiled this row myself. Show me where I broke it!", "You trusted the wrong half!", "Uncoiled. Straight as a ruler."],
      ask: "Which dune is looked at next?",
      dare: { ask: "Turn a row of at least seven so that the number is the smallest of all, and the first look doesn't hit it.", done: (a, t, shots, r) => a.length >= 7 && r > 0 && t === Math.min(...a) && shots[2]?.line !== 2, answer: [[20, 30, 40, 50, 60, 5, 10], 5], why: "The smallest stands right after the drop, the hardest place. Still, one half is always in order, so each look halves the row." },
    },
  }),
  lab("water-ration", {
    fields: [numbers("Days the water lasts", { max: 14, high: 99, help: "One number for each ration from 0 jugs up. They never rise." }), number("Days needed", 1, 99)],
    tries: [[[99, 48, 24, 16, 12, 9, 8, 6, 6, 5], 7], [[99, 60, 30, 20, 15, 12, 10, 8, 7], 14]],
    rule: (a, t) => (a.some((v, i) => i > 0 && v > a[i - 1]) ? "More jugs a day can't make the water last longer. The numbers must never rise." : a[0] < t ? "Drinking nothing has to be enough. Make the first number at least as big as the days needed." : null),
    plan: ["Every ration is possible", "Try the ration in the middle", "If the water lasts, remember it and try a bigger one", "If it doesn't, try a smaller one", "Return the biggest ration that worked"],
    run(f, a, t) {
      let lo = 0, hi = a.length - 1, best = 0;
      const board = (m?: number) => [row("Days for each ration", a, { now: m === undefined ? [] : [m], good: lo > 0 || best > 0 ? [best] : [], off: [...span(0, lo), ...span(hi + 1, a.length)].filter((i) => i !== best) })];
      f.at(0, `The water must last ${t} days. Which is the biggest ration?`, board(), { lo, hi });
      while (lo <= hi) {
        const m = (lo + hi) >> 1;
        f.at(1, `Try ${m} jugs a day: the water lasts ${a[m]} days.`, board(m), { lo, hi, ration: m, best });
        if (a[m] >= t) { best = m; lo = m + 1; f.at(2, `${a[m]} days are enough. Remember ${m}, and try more.`, board(), { lo, hi, best }); }
        else { hi = m - 1; f.at(3, `${a[m]} days are too few. Try less.`, board(), { lo, hi, best }); }
      }
      f.at(4, `${best} jugs a day is the most you can drink.`, board(), { best });
      return best;
    },
    tell: (r, _, t) => `With ${r} ${r === 1 ? "jug" : "jugs"} a day, the water lasts at least ${t} days. One more would be too much.`,
    hunts: [hunt("Tap the days the water lasts at 3 jugs a day.", "0:3", "Index 3 holds 16. The index is the ration, the value is the result."), hunt("You need 7 days. Tap the biggest ration that is enough.", "0:6", "6 jugs last 8 days. 7 jugs last only 6."), hunt("Tap the smallest ration that is too much.", "0:7", "Every ration below works, and every one from here on fails. One border, so you can halve.")],
    edges: ["Even the biggest ration works.", "Only 0 works.", "Several rations give the same number of days."],
    slips: ["Trying every ration in turn. That works for ten, not for a million.", "Stopping at the first ration that works, though a bigger one might too."],
    gaps: [],
    guard: {
      name: "Thirst Djinn", title: "Drinker of Oases", motion: "hover", throws: "waves",
      says: ["No list this time, little one. Work it out before the sun does!", "Too much! The jugs are dry.", "Back... into... the bottle."],
      ask: "Which ration is tried next?",
      dare: { ask: "Give at least six rations where the biggest one of all still works.", done: (a, _, _s, r) => a.length >= 6 && r === a.length - 1, answer: [[99, 80, 70, 60, 50, 40], 40], why: "When everything works, the search goes right every time and still needs only log n tries. You searched the answers, not the data." },
    },
  }),
];
