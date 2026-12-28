// The labs of Hash Harbour.
import { bag, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, number, numbers, span, swap } from "./make";

export const HASH_LABS: Lab[] = [
  lab("one-step-crate", {
    fields: [numbers("Crate at each place", { low: -1, max: 10, help: "For place 0, 1, 2 and so on. -1 is an empty place." })],
    tries: [[[10, 6, 3, -1, 14]], [[12, 7, 20, 9, -1, 11]]],
    plan: ["The place of a crate comes from its number: number % places", "Look at the crate on the next place", "Work out where the harbour master would look for it", "She looks there and finds it", "She looks elsewhere, and never finds it", "Return how many she finds"],
    run(f, a) {
      const n = a.length, shown = a.map((v) => (v === -1 ? "" : v)); let found = 0; const good: number[] = [];
      f.at(0, `${n} places. Crate 12 would belong to place 12 % ${n} = ${12 % n}.`, [row("Places", shown)], { found });
      a.forEach((v, i) => {
        if (v === -1) { f.at(1, `Place ${i} is empty.`, [row("Places", shown, { now: [i], good })], { found }); return; }
        f.at(1, `Place ${i} holds crate ${v}.`, [row("Places", shown, { now: [i], good })], { found });
        const home = v % n;
        f.at(2, `${v} % ${n} = ${home}. She looks at place ${home}.`, [row("Places", shown, { now: [home], hold: [i], good })], { crate: v, home, found });
        if (home === i) { found++; good.push(i); f.at(3, `Crate ${v} is there. Found in one step.`, [row("Places", shown, { good })], { found }); }
        else f.at(4, `Crate ${v} stands at place ${i} instead. For her, it's lost.`, [row("Places", shown, { off: [i], good })], { found });
      });
      f.at(5, `She finds ${found} ${found === 1 ? "crate" : "crates"}.`, [row("Places", shown, { good })], { found });
      return found;
    },
    tell: (r) => `The harbour master finds ${r} ${r === 1 ? "crate" : "crates"}, each with a single look.`,
    hunts: [hunt("There are 5 places. Crate 10 belongs to place 10 % 5. Tap it.", "0:0", "10 % 5 = 0. No searching: the number itself says where."), hunt("Tap the place where crate 3 belongs.", "0:3", "3 % 5 = 3, but it stands at place 2. Nobody will find it there."), hunt("Tap crate 14. Then think: is it where it belongs?", "0:4", "14 % 5 = 4. Yes. Found in one step, among five crates or five million.")],
    edges: ["Empty places.", "One place: everything belongs to place 0.", "Numbers smaller than the count of places are their own place."],
    slips: ["Going through all places to find a crate. The number already tells you.", "Changing the count of places without moving the crates."],
    gaps: [
      gap("const crate = «places[i]»;", "crate = «places[i]»", "What stands at place i?", "i is the place, places[i] the crate."),
      gap("crate «%» places.length === i", "crate «%» len(places) == i", "The rest of a division is always a valid place.", "The remainder lies between 0 and the count of places minus one."),
      gap("if («crate !== -1» && crate", "if «crate != -1» and crate", "Which places have no crate to look for?", "Empty places don't count, even if the sum happens to fit."),
    ],
    guard: {
      name: "Hermit Crab Clerk", title: "Squatter of Places", motion: "lurk", throws: "stones",
      says: ["I moved into someone else's place. Find the owner!", "Pinch! Wrong place.", "One look and you knew? I'm moving out."],
      ask: "Tap the place that is looked at next: the next crate, or where its number says it belongs.",
      curse: swap("crate % places.length === i", "i % places.length === crate", "crate % len(places) == i", "i % len(places) == crate", "The crab has mixed up the crate and its place."),
      dare: { ask: "Fill at least five places with crates of 10 or more, each exactly where it belongs.", done: (a, _, _s, r) => a.length >= 5 && r === a.length && a.every((v) => v >= 10), answer: [[10, 11, 12, 13, 14]], why: "Now every lookup takes one step: O(1), as long as no two crates want the same place. That comes later in this harbour." },
    },
  }),
  lab("harbour-ledger", {
    fields: [numbers("Ledger")],
    tries: [[[7, 3, 7, 9, 7]], [[4, 8, 4, 2, 8, 4]], [[6, 2, 6, 2]]],
    plan: ["The map is empty", "Read the next line of the ledger", "Add one to the count of that type", "Go through the map and keep the highest count", "A tie: keep the smaller type", "Return the best type"],
    run(f, a) {
      const c = new Map<number, number>(); const keys = () => [...c.keys()];
      const book = (m: object = {}) => bag("Counts", [...c].map(([k, v]) => `${k}: ${v}`), m);
      f.at(0, "One entry per type, no matter how many lines.", [row("Ledger", a), book()], {});
      a.forEach((v, i) => {
        f.at(1, `Line ${i} says type ${v}.`, [row("Ledger", a, { now: [i], off: span(0, i) }), book()], {});
        c.set(v, (c.get(v) ?? 0) + 1);
        f.at(2, `Type ${v} has now come ${c.get(v)} ${c.get(v) === 1 ? "time" : "times"}.`, [row("Ledger", a, { off: span(0, i + 1) }), book({ now: [keys().indexOf(v)] })], {});
      });
      let best = -1, most = 0;
      for (const [k, v] of c) {
        const tie = v === most, wins = v > most || (tie && k < best);
        if (wins) { best = k; most = v; }
        f.at(tie ? 4 : 3, tie ? `Type ${k} also came ${v} ${v === 1 ? "time" : "times"}. The smaller type is ${best}.` : wins ? `Type ${k} leads with ${v}.` : `Type ${k} came only ${v} ${v === 1 ? "time" : "times"}.`, [row("Ledger", a), book({ now: [keys().indexOf(k)] })], { best, most });
      }
      f.at(5, `Type ${best} is the most common.`, [row("Ledger", a), book({ good: [keys().indexOf(best)] })], { best, most });
      return best;
    },
    tell: (r) => `Type ${r} appears most often.`,
    hunts: [hunt("Tap a line that says type 7.", ["0:0", "0:2", "0:4"], "There are three, so its count will be 3."), hunt("Tap the first type that appears only once.", "0:1", "3. The map will hold three entries for five lines."), hunt("Reading from the left: tap the line where a count reaches 2 for the first time.", "0:2", "The second 7. The map knew the first one without searching.")],
    edges: ["A tie between types.", "Only one type.", "Every type once: the smallest wins."],
    slips: ["Counting each type by going through the whole ledger again: O(n²).", "Adding to an entry that doesn't exist yet, without starting it at 0."],
    gaps: [
      gap("counts.get(type) ?? «0»", "counts.get(cargo, «0»)", "How often have you seen a type that isn't in the map?", "A new type starts at zero, then one is added."),
      gap("counts.set(type, «(counts.get(type) ?? 0) + 1»);", "counts[cargo] = «counts.get(cargo, 0) + 1»", "The old count, and one more.", "Reading and writing an entry is O(1) on average."),
      gap("count === most && «type < best»", "(«-counts[c]», c)", "JavaScript: which type wins a tie? Python: how do you put the highest count first when min looks for the smallest?", "The highest count comes first, and between equals the smaller type."),
    ],
    guard: {
      name: "Quill Squid", title: "Smudger of Ledgers", motion: "hover", throws: "ink",
      says: ["Eight arms, eight pens, eight different counts!", "Splotch! That entry was wrong.", "One entry per type... so tidy... I can't bear it."],
      ask: "What is touched next: a line of the ledger, or an entry of the map?",
      curse: swap("type < best", "type > best", "(-counts[c], c)", "(-counts[c], -c)", "The squid decides ties the wrong way. Which type should win?"),
      dare: { ask: "Write at least four lines with no type repeated, where the best type is on the last line.", done: (a, _, _s, r) => a.length >= 4 && new Set(a).size === a.length && r === a.at(-1), answer: [[9, 8, 7, 1]], why: "All counts are 1, so the smallest type wins the tie. The map now has as many entries as lines: O(n) memory at worst." },
    },
  }),
  lab("two-crates", {
    fields: [numbers("Crates", { unique: true, max: 10 }), number("Warehouses", 1, 10)],
    tries: [[[7, 3, 12, 2], 5], [[14, 9, 23, 5, 30, 12], 7]],
    plan: ["All warehouses are empty", "Take the next crate", "Its place is number % warehouses", "Someone is already there: count a collision", "Store it there", "Return how many collisions there were"],
    run(f, a, t) {
      const w: number[][] = span(0, t).map(() => []); let hits = 0;
      const houses = (m: object = {}) => row("Warehouses", w.map((x) => x.join(" ")), m);
      f.at(0, `${t} ${t === 1 ? "warehouse" : "warehouses"}.`, [row("Crates", a), houses()], { collisions: 0 });
      a.forEach((v, i) => {
        const p = v % t, rest = row("Crates", a, { hold: [i], off: span(0, i) });
        f.at(1, `Crate ${v}. Where does it go?`, [row("Crates", a, { now: [i], off: span(0, i) }), houses()], { collisions: hits });
        f.at(2, `${v} % ${t} = ${p}.`, [rest, houses({ now: [p] })], { place: p, collisions: hits });
        if (w[p].length) { hits++; f.at(3, `Warehouse ${p} already holds ${w[p].join(" and ")}. A collision!`, [rest, houses({ hold: [p] })], { place: p, collisions: hits }); }
        w[p].push(v);
        f.at(4, `Crate ${v} is stored in warehouse ${p}${w[p].length > 1 ? ", next to the others" : ""}.`, [row("Crates", a, { off: span(0, i + 1) }), houses({ good: [p] })], { collisions: hits });
      });
      f.at(5, `${hits} ${hits === 1 ? "crate" : "crates"} met another one.`, [row("Crates", a), houses()], { collisions: hits });
      return hits;
    },
    tell: (r) => `${r} ${r === 1 ? "crate arrives" : "crates arrive"} at a warehouse that isn't empty.`,
    hunts: [hunt("There are 5 warehouses. Tap a crate that goes to warehouse 3.", "0:1", "3 % 5 = 3."), hunt("Crate 7 goes to 7 % 5 = 2. Tap the first crate that meets it there.", "0:2", "12 % 5 = 2 as well. Two numbers, one place: a collision."), hunt("Tap the other crate that ends up in the same warehouse.", "0:3", "2 % 5 = 2. Three crates share one place, and a warehouse keeps them side by side.")],
    edges: ["One warehouse: everybody meets.", "More crates than warehouses: collisions are certain.", "No collision at all."],
    slips: ["Throwing out the old crate when a new one comes. Both have to be kept.", "Believing that collisions can be avoided for good. They can only be kept rare."],
    gaps: [
      gap("const place = «crates[i] % target»;", "place = «crate % target»", "The rest of the division gives the warehouse.", "Each number leads to one fixed place."),
      gap("if («used.has(place)») meetings++;", "if «place in used»:", "How do you know that someone is already there?", "The set remembers every warehouse that was used."),
      gap("used.add(«place»);", "used.add(«place»)", "What has to be remembered: the crate or its warehouse?", "Crates never repeat. What repeats are the places."),
    ],
    guard: {
      name: "Collision Crab Twins", title: "Two in One Shell", motion: "stomp", throws: "stones",
      says: ["This place is taken! No, it's mine! No, MINE!", "Bump! You didn't see us both.", "Fine. We'll share."],
      ask: "Tap what comes next: the next crate, or the warehouse it goes to.",
      curse: swap("used.add(place);", "used.add(crates[i]);", "used.add(place)", "used.add(crate)", "The twins write down the wrong thing. What do they need to remember?"),
      dare: { ask: "Bring at least four crates and at least four warehouses so that all crates end up in the same one.", done: (a, t, _, r) => a.length >= 4 && t >= 4 && r === a.length - 1, answer: [[0, 5, 10, 15], 5], why: "The worst case of a hash map: everything in one place, and a lookup is O(n) again. Good hash functions spread the crates, and lookups stay O(1) on average." },
    },
  }),
  lab("matching-cargo", {
    fields: [numbers("Crates", { max: 10 }), number("Weight wanted", 0, 200)],
    tries: [[[7, 2, 5, 8], 10], [[4, 9, 1, 6, 11, 3], 14], [[3, 4], 6]],
    plan: ["No crate was seen yet", "Take the next crate, and work out the partner it needs", "The partner was seen: done, return this index", "Otherwise remember this crate", "No pair fits: return -1"],
    run(f, a, t) {
      const seen: number[] = []; const set = (m: object = {}) => bag("Seen", seen, m);
      f.at(0, `Two crates have to weigh ${t} together.`, [row("Crates", a), set()], {});
      for (let i = 0; i < a.length; i++) {
        const need = t - a[i];
        f.at(1, `${a[i]} needs a partner of ${need}.`, [row("Crates", a, { now: [i], off: span(0, i) }), set()], { need });
        if (seen.includes(need)) { f.at(2, `${need} was seen before. ${need} + ${a[i]} = ${t}.`, [row("Crates", a, { good: [a.indexOf(need), i] }), set({ now: [seen.indexOf(need)] })], { need }); return i; }
        if (!seen.includes(a[i])) seen.push(a[i]);
        f.at(3, `${need} hasn't come by. Remember ${a[i]}.`, [row("Crates", a, { off: span(0, i + 1) }), set({ hold: [seen.indexOf(a[i])] })], { need });
      }
      f.at(4, `No two crates weigh ${t} together.`, [row("Crates", a), set()], {});
      return -1;
    },
    tell: (r, _, t) => (r < 0 ? `No pair weighs ${t}. The answer is -1.` : `The pair is complete at index ${r}.`),
    hunts: [hunt("The weight has to be 10. Tap the partner of 2.", "0:3", "10 - 2 = 8. You know exactly what to look for."), hunt("7 needs a 3. Tap any crate to check whether there is one: which is the closest in weight?", "0:1", "2 is the closest, but there's no 3. 7 stays alone."), hunt("Walking from the left, tap the crate where you first know the pair.", "0:3", "At 8 you remember that 2 came by. One pass was enough.")],
    edges: ["The partner would be the same crate: 5 for a weight of 10. It needs a second 5.", "No pair.", "Two pairs: the one that is complete first counts."],
    slips: ["Remembering the crate before looking for its partner. It would then find itself.", "Testing each pair: O(n²)."],
    gaps: [
      gap("seen.has(«target - weight»)", "if «target - weight» in seen:", "Which weight is still missing?", "Together they make target, so the partner is target minus this one."),
      gap("return «i»;", "return «i»\n", "What is asked: the weight, or the index?", "The index of the crate that completes the pair."),
      gap("seen.add(«weight»);", "seen.add(«weight»)", "What may a later crate look for?", "Later crates ask whether their partner was here."),
    ],
    guard: {
      name: "Scale-Tail Pangolin", title: "Tipper of Balances", motion: "coil", throws: "gears",
      says: ["Too light! Too heavy! You'll be weighing until winter.", "Clonk! Those two don't balance.", "Balanced. On the first try. Hmph."],
      ask: "What is touched next: a crate, or a weight you remember?",
      curse: swap("if (seen.has(target - weight)) return i;\n    seen.add(weight);", "seen.add(weight);\n    if (seen.has(target - weight)) return i;", "if target - weight in seen:\n            return i\n        seen.add(weight)", "seen.add(weight)\n        if target - weight in seen:\n            return i", "The pangolin swapped two steps. When does a crate pair up with itself?"),
      dare: { ask: "Load at least four crates where the pair is made of two equal weights.", done: (a, t, _, r) => a.length >= 4 && r > 0 && a[r] * 2 === t, answer: [[5, 1, 2, 5], 10], why: "The first 5 didn't count itself, because it was remembered only after looking. One pass, O(n) time for O(n) memory." },
    },
  }),
  lab("longest-fleet", {
    fields: [numbers("Ships", { max: 10 })],
    tries: [[[8, 3, 5, 4, 9]], [[12, 6, 13, 5, 14, 7, 4]]],
    plan: ["Put all ships into a set", "Take a ship: is there one with the number before it?", "Yes: it isn't the first of its fleet, so skip it", "No: a fleet starts here. Count on while the next number is there", "The number after it is missing: the fleet is complete", "Return the largest fleet"],
    run(f, a) {
      const s = [...new Set(a)]; let best = 0; const at = (v: number) => s.indexOf(v);
      f.at(0, "In a set you can ask for any number in one step.", [bag("Fleet set", s)], { best });
      for (const x of s) {
        const prev = at(x - 1);
        f.at(1, `Ship ${x}. Is there a ${x - 1}? ${prev >= 0 ? "Yes." : "No."}`, [bag("Fleet set", s, { now: [at(x)], hold: prev >= 0 ? [prev] : [] })], { best });
        if (prev >= 0) { f.at(2, `${x} belongs to a fleet that starts earlier. Skip it.`, [bag("Fleet set", s, { off: [at(x)] })], { best }); continue; }
        let size = 1; const fleet = [at(x)];
        while (at(x + size) >= 0) { f.at(3, `${x + size} is there too.`, [bag("Fleet set", s, { good: fleet, now: [at(x + size)] })], { size: size + 1, best }); fleet.push(at(x + size)); size++; }
        best = Math.max(best, size);
        f.at(4, `There is no ${x + size}. This fleet has ${size} ${size === 1 ? "ship" : "ships"}.`, [bag("Fleet set", s, { good: fleet })], { size, best });
      }
      f.at(5, `The largest fleet has ${best} ${best === 1 ? "ship" : "ships"}.`, [bag("Fleet set", s)], { best });
      return best;
    },
    tell: (r) => `The largest fleet has ${r} ${r === 1 ? "ship" : "ships"} in a row.`,
    hunts: [hunt("Tap the first ship of the fleet 3, 4, 5.", "0:1", "3. There is no 2, so a fleet starts here."), hunt("8 is there. Tap the ship that comes right after it.", "0:4", "9. And there's no 10, so that fleet has two ships."), hunt("Tap a ship that is not the first of its fleet.", ["0:2", "0:3", "0:4"], "Its number minus one is there too. Counting from it would be wasted work.")],
    edges: ["The same number twice counts once.", "No two numbers in a row: the answer is 1.", "All ships in one fleet."],
    slips: ["Counting from every ship, also from the middle of a fleet. That can cost O(n²).", "Sorting first. It works, but costs O(n log n)."],
    gaps: [
      gap("if (fleet.has(«x - 1»)) continue;", "if «x - 1» in fleet:", "When is x not the first of its fleet?", "Only the first ship of each fleet starts a count, so every ship is counted once."),
      gap("while (fleet.has(«x + size»))", "while «x + size» in fleet:", "Which number would come next?", "With size ships counted from x, the next is x + size."),
      gap("best = Math.max(best, «size»);", "best = max(best, «size»)", "What did you just count?", "Each fleet is measured once, and the largest is kept."),
    ],
    guard: {
      name: "Ghost Galleon", title: "Ship Without a Number", motion: "sway", throws: "bones",
      says: ["Forty-one... forty-two... which of us is missing?", "That ship was never in my fleet.", "All numbered... all found... we may rest."],
      ask: "Which ship does the count turn to next?",
      curse: swap("fleet.has(x - 1)", "fleet.has(x + 1)", "if x - 1 in fleet:", "if x + 1 in fleet:", "The galleon lets counts begin at the wrong end of a fleet."),
      dare: { ask: "Send at least six ships, all different, where not a single one is skipped.", done: (a, _, shots) => a.length >= 6 && new Set(a).size === a.length && !shots.some((s) => s.line === 2), answer: [[1, 3, 5, 7, 9, 11]], why: "Every ship is a fleet of its own. In any case each ship is asked about at most three times, so the search is O(n)." },
    },
  }),
];
