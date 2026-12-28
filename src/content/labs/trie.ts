// The labs of Trie Grove. Words are written with the digits 1 to 9 as letters.
import { bag, grid, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, names, number, numbers, span, starts, swap, trie, whole } from "./make";

const HELP = "Up to 5 words of 1 to 4 letters. The digits 1 to 9 are the letters.";
const words = (max = 5) => numbers("Words", { max, low: 1, high: 9999, help: HELP });
const letters = (a: number[]) => (a.some((v) => String(v).includes("0")) ? "Only the digits 1 to 9 are letters here. 0 is none of them." : null);
const all = (list: string[]) => [...new Set(list.flatMap(starts))];

export const TRIE_LABS: Lab[] = [
  lab("first-letters", {
    fields: [words()],
    tries: [[[123, 124, 456]], [[21, 23, 213, 31]]],
    rule: letters,
    plan: ["Only the root stands", "Take the next word, and begin at the root", "The branch for this letter is there: walk along it", "It isn't: grow it, and count it", "Return how many branches were grown"],
    run(f, a) {
      const w = names(a), grown = new Set<string>();
      const board = (i: number, m: object = {}) => [trie(w, { off: all(w).filter((x) => !grown.has(x)), ...m }), row("Words", w, i < w.length ? { hold: [i], off: span(0, i) } : {})];
      f.at(0, "The pale branches don't exist yet.", board(w.length), { branches: 0 });
      w.forEach((word, i) => {
        f.at(1, `Plant ${word}.`, board(i, { hold: ["root"] }), { branches: grown.size });
        for (const s of starts(word)) {
          if (grown.has(s)) f.at(2, `Letter ${s.at(-1)}: this branch is there already.`, board(i, { now: [s] }), { branches: grown.size });
          else { grown.add(s); f.at(3, `Letter ${s.at(-1)}: no branch yet. Grow number ${grown.size}.`, board(i, { now: [s] }), { branches: grown.size }); }
        }
      });
      f.at(4, `All words are planted with ${grown.size} ${grown.size === 1 ? "branch" : "branches"}.`, board(w.length), { branches: grown.size });
      return grown.size;
    },
    tell: (r, a) => `The words have ${names(a).join("").length} letters, but only need ${r} ${r === 1 ? "branch" : "branches"}.`,
    hunts: [hunt("Every word starts at the same place. Tap it.", "0:root", "The root holds no letter. Every walk begins there."), hunt("Tap the last branch that 123 and 124 share.", "0:12", "Both begin with 1, 2. That wood is needed only once."), hunt("Tap a branch where a word ends.", ["0:123", "0:124", "0:456"], "Reading the letters from the root down spells the word.")],
    edges: ["The same word twice needs no new wood.", "One word is the beginning of another.", "Words that share nothing: a branch for each letter."],
    slips: ["Starting the next word where the last one ended, instead of at the root.", "Counting letters instead of new branches."],
    gaps: [
      gap("let node = «root»;", "node = «root»\n", "Where does every word begin?", "Each word is a walk from the root."),
      gap("if («!node[letter]»)", "if «letter not in node»:", "When does a new branch have to grow?", "Only if no earlier word went this way."),
      gap("node = «node[letter]»;", "node = «node[letter]»", "The branch is there now. Where do you go?", "One letter further along the branch."),
    ],
    guard: {
      name: "Bud Beetle", title: "Eater of Beginnings", motion: "flap", throws: "leaves",
      says: ["Crunch. Every new branch is a snack. How many will you grow for me?", "That one was there already. Crunch.", "So little wood for so many names... I starve."],
      ask: "Which branch does the word walk to next?",
      curse: swap("let node = root;", "let node = {};", "node = root\n", "node = {}\n", "The beetle lets no word find the wood of the others."),
      dare: { ask: "Plant at least four different words with the fewest branches possible: as many branches as words.", done: (a, _, _s, r) => new Set(a).size >= 4 && r === new Set(a).size, answer: [[1, 12, 123, 1234]], why: "Each word is the beginning of the next, so each adds one branch. Planting costs O(length) per word, however many words there are." },
    },
  }),
  lab("finish-the-word", {
    fields: [words(), number("Beginning", 1, 9999, "1 to 4 letters, with the digits 1 to 9.")],
    tries: [[[123, 124, 456], 12], [[21, 213, 214, 35], 21], [[12, 13], 14]],
    rule: (a, t) => letters([...a, t]),
    plan: ["Plant all words, and count at each branch how many pass it", "Start at the root", "Follow the next letter of the beginning", "There is no such branch: no word begins like this", "Read the count at this branch"],
    run(f, a, t) {
      const w = names(a), count: Record<string, number> = {}, want = String(t);
      const board = (m: object = {}) => [trie(w, { tags: { ...count }, off: all(w).filter((x) => !count[x]), ...m }), bag("Beginning", [...want])];
      f.at(0, "The words will be planted one after the other.", board(), {});
      for (const word of w) { for (const s of starts(word)) count[s] = (count[s] ?? 0) + 1; f.at(0, `Plant ${word}, and count one more at each of its branches.`, board({ hold: starts(word) }), {}); }
      f.at(1, `Which words begin with ${want}? Start at the root.`, board({ now: ["root"] }), {});
      for (const s of starts(want)) {
        if (!count[s]) { f.at(3, `No branch for ${s.at(-1)} here. No word begins with ${want}.`, board({ hold: s.length > 1 ? starts(s.slice(0, -1)) : ["root"] }), { count: 0 }); return 0; }
        f.at(2, `Letter ${s.at(-1)}: ${count[s]} ${count[s] === 1 ? "word goes" : "words go"} this way.`, board({ now: [s], hold: starts(s).slice(0, -1) }), { count: count[s] });
      }
      f.at(4, `The count here says ${count[want]}. The words themselves needn't be visited.`, board({ good: [want, ...all(w).filter((x) => x.startsWith(want))] }), { count: count[want] });
      return count[want];
    },
    tell: (r, _, t) => `${r} ${r === 1 ? "word begins" : "words begin"} with ${t}.`,
    hunts: [hunt("You type 1, then 2. Tap the branch where you stand.", "0:12", "Two steps from the root, and you know the beginning is there."), hunt("Tap a word that completes 12.", ["0:123", "0:124"], "Everything below this branch begins with 12."), hunt("Tap a branch that you never have to look at.", ["0:4", "0:45", "0:456"], "The first letter ruled them out at once.")],
    edges: ["No word has this beginning.", "The beginning is a whole word itself: it counts.", "The same word twice counts twice."],
    slips: ["Comparing the beginning with every word. With a million words, that happens at each key press.", "Counting only at the ends of words, and having to search all branches below."],
    gaps: [
      gap("node«.count++»;", "node[\"count\"] «+= 1»", "What do you note at each branch a word passes?", "The count says how many words go this way."),
      gap("if (!node) return «0»;", "if node is None:\n            return «0»", "The branch is missing. How many words is that?", "Without the branch no word begins like this."),
      gap("return «node.count»;", "return «node[\"count\"]»", "You stand at the end of the beginning. Where is the answer?", "It was counted while planting, so one read is enough."),
    ],
    guard: {
      name: "Parrot of Half Words", title: "Finisher of Sentences", motion: "flap", throws: "leaves",
      says: ["Awk! You start, I finish! You start, I fin... awk!", "Wrong word! Wrong word!", "Awk. You finished ME."],
      ask: "Which branch comes next?",
      curse: swap("node.count++;", "node.count = 1;", "node[\"count\"] += 1", "node[\"count\"] = 1", "The parrot forgets the words that came before."),
      dare: { ask: "Plant at least four different words, and type a single letter with which all of them begin.", done: (a, t, _, r) => new Set(a).size >= 4 && t < 10 && r === a.length, answer: [[51, 52, 53, 54], 5], why: "One step from the root gave the answer: O(length of the beginning). It wouldn't matter if there were a million words." },
    },
  }),
  lab("shared-trunk", {
    fields: [words()],
    tries: [[[1234, 1256, 1299]], [[7785, 7781, 7712, 773]]],
    rule: letters,
    plan: ["The whole first word is the trunk", "Hold the trunk against the next word, letter by letter", "A letter differs or is missing: cut the trunk off there", "The trunk fits this word", "Return how long the trunk is"],
    run(f, a) {
      const w = names(a), n = Math.max(...w.map((x) => x.length)); let long = w[0].length;
      const cells = w.map((x) => span(0, n).map((k) => x[k] ?? ""));
      const board = (m: object = {}) => [grid("Words", cells, { good: whole(0, long), ...m }, span(0, n).map(String), w.map((_, i) => String(i)))];
      f.at(0, `The first word is ${w[0]}. The trunk can't be longer than that.`, board(), { trunk: w[0] });
      for (let i = 1; i < w.length; i++) {
        let k = 0;
        while (k < long) {
          const ok = w[i][k] === w[0][k];
          f.at(1, `Letter ${k}: the trunk has ${w[0][k]}, word ${i} has ${w[i][k] ?? "nothing"}.`, board({ now: [[i, k]], hold: whole(i, k) }), { trunk: w[0].slice(0, long) });
          if (!ok) break;
          k++;
        }
        if (k < long) { long = k; f.at(2, long ? `Cut the trunk to ${w[0].slice(0, long)}.` : "Nothing is left of the trunk.", board({ hold: whole(i, k) }), { trunk: w[0].slice(0, long) || "empty" }); }
        else f.at(3, `Word ${i} begins with the whole trunk.`, board({ hold: whole(i, k) }), { trunk: w[0].slice(0, long) || "empty" });
      }
      f.at(4, long ? `All words share ${w[0].slice(0, long)}.` : "The words share no beginning.", board({ good: w.flatMap((_, y) => whole(y, long)) }), { trunk: w[0].slice(0, long) || "empty" });
      return long;
    },
    tell: (r) => `The shared trunk has ${r} ${r === 1 ? "letter" : "letters"}.`,
    hunts: [hunt("Compare words 0 and 1. Tap the first letter of word 1 that differs.", "0:1,2", "5 instead of 3. The trunk ends just before it."), hunt("Tap a letter in the first column.", ["0:0,0", "0:1,0", "0:2,0"], "All three are 1, so the trunk has at least one letter."), hunt("Tap the last letter of the trunk, in word 0.", "0:0,1", "The trunk is 12. In a trie, it's the walk from the root to the first fork.")],
    edges: ["One word: it is the trunk itself.", "The first letters already differ: 0.", "One word is shorter than the trunk."],
    slips: ["Reading past the end of a shorter word.", "Comparing only the first two words."],
    gaps: [
      gap("let shared = «String(words[0])»;", "shared = «names[0]»", "What is the longest possible trunk?", "The first word is a safe start. It can only get shorter."),
      gap("while («!word.startsWith(shared)»)", "while «not name.startswith(shared)»:", "When does the trunk have to be cut?", "As long as the word doesn't begin with it."),
      gap("shared = shared.slice(0, «-1»);", "shared = shared[:«-1»]", "Which letter is cut off?", "The last one. -1 counts from the end."),
    ],
    guard: {
      name: "Trunk Borer", title: "Splitter of Families", motion: "coil", throws: "leaves",
      says: ["I bore in where the names split. Do you know the spot?", "Too deep. That's no longer shared.", "Solid wood... all the way..."],
      ask: "Which letter is compared next?",
      curse: swap("let i = 1;", "let i = 2;", "names[1:]", "names[2:]", "The borer hides one word from you."),
      dare: { ask: "Give at least three words, the first with four letters, where the last word alone cuts the trunk down to nothing.", done: (a, _, shots, r) => a.length >= 3 && a[0] > 999 && r === 0 && shots.filter((s) => s.line === 2).length === 1 && shots.at(-2)!.line === 2, answer: [[1234, 1234, 5]], why: "One word can end it all, so every word must be read. At worst, each letter is compared once: O(total letters)." },
    },
  }),
  lab("faded-letters", {
    fields: [words(), number("Carving", 1, 9999, "1 to 4 digits. 0 is a faded letter, but not in first place.")],
    tries: [[[123, 143, 124], 103], [[31, 325, 345, 375], 305], [[12, 13], 45]],
    rule: letters,
    plan: ["All words are planted, and the search starts at the root", "The letter is readable: follow only that branch", "No such branch: this way ends", "The letter has faded: try every branch that exists", "The carving is used up: does a word end here?"],
    run(f, a, t) {
      const w = names(a), p = String(t), nodes = all(w); let found = 0; const good: string[] = [];
      const board = (at: string, k: number, m: object = {}) => [trie(w, { hold: at ? starts(at) : ["root"], good, tags: Object.fromEntries(w.map((x) => [x, "end"])), ...m }), row("Carving", [...p].map((c) => (c === "0" ? "?" : c)), k < p.length ? { hold: [k] } : {})];
      f.at(0, `The carving says ${p.replaceAll("0", "?")}.`, board("", 0), { found });
      const fits = (at: string, k: number): number => {
        if (k === p.length) { const n = w.filter((x) => x === at).length; found += n; if (n) good.push(at); f.at(4, n ? `A word ends here: ${at} fits.` : `${at} is only a beginning. No word ends here.`, board(at, k), { found }); return n; }
        if (p[k] !== "0") {
          const to = at + p[k];
          if (!nodes.includes(to)) { f.at(2, `No branch for ${p[k]} here.`, board(at, k), { found }); return 0; }
          f.at(1, `Letter ${p[k]} is readable. Follow it.`, board(at, k, { now: [to] }), { found });
          return fits(to, k + 1);
        }
        const kids = nodes.filter((x) => x.length === at.length + 1 && x.startsWith(at));
        if (!kids.length) f.at(3, "Faded, but no branch goes on from here.", board(at, k), { found });
        let sum = 0;
        for (const c of kids) { f.at(3, `Faded: try ${c.at(-1)}.`, board(at, k, { now: [c] }), { found }); sum += fits(c, k + 1); }
        return sum;
      };
      return fits("", 0);
    },
    tell: (r, _, t) => `${r} ${r === 1 ? "word fits" : "words fit"} ${String(t).replaceAll("0", "?")}.`,
    hunts: [hunt("The carving is 1 ? 3. Tap the only branch to follow first.", "0:1", "The 1 is readable, so there's no choice."), hunt("The second letter has faded. Tap a branch that has to be tried.", ["0:12", "0:14"], "Both exist. Seven other letters needn't be tried, because no word goes there."), hunt("Tap a word that fits.", ["0:123", "0:143"], "Both end in 3. 124 doesn't.")],
    edges: ["Words that are too short or too long.", "A carving without faded letters.", "Everything but the first letter has faded."],
    slips: ["Trying all nine letters at each blank, instead of the branches that exist.", "Counting a beginning as a word, though no word ends there."],
    gaps: [
      gap("if (k === «pattern.length») return node.ends;", "if k == «len(pattern)»:", "When is the whole carving read?", "All letters are matched. Now a word has to end here."),
      gap("return fits(node.next[pattern[k]], «k + 1»);", "return fits(node[\"next\"].get(pattern[k]), «k + 1»)", "One letter is done. Which comes next?", "One step down the trie, one letter further in the carving."),
      gap("if (pattern[k] !== «\"0\"») return", "if pattern[k] != «\"0\"»:", "How is a faded letter written?", "Every other letter allows only one branch."),
    ],
    guard: {
      name: "Moss Eraser", title: "Drinker of Letters", motion: "lurk", throws: "leaves",
      says: ["Slurp. That letter was delicious. Guess which it was!", "Bleh. No word grows there.", "You read what I ate..."],
      ask: "Which branch does the search try next?",
      curse: swap("return node.ends;", "return 1;", "return node[\"ends\"]", "return 1", "The moss calls every beginning a word."),
      dare: { ask: "Plant at least four different words of three letters that all fit a carving with only one readable letter.", done: (a, t, _, r) => new Set(a).size >= 4 && r === a.length && [...String(t)].filter((c) => c !== "0").length === 1 && t > 99, answer: [[111, 122, 133, 144], 100], why: "With so many blanks the search visits every branch: O(all letters) at worst. Each readable letter cuts away whole parts of the grove." },
    },
  }),
  lab("opposite-twins", {
    fields: [numbers("Trunks", { max: 5, high: 15, help: "1 to 5 numbers from 0 to 15, which is 4 leaves each." })],
    tries: [[[5, 2, 4]], [[9, 3, 1, 8]]],
    plan: ["Plant the next trunk, leaf by leaf, as 0s and 1s", "Look for its opposite: at each leaf, the other kind would be best", "The other kind is there: take it, and gain this place", "Only the same kind is there: go on without a gain", "Keep the best difference", "Return the best"],
    run(f, a) {
      const w = a.map((v) => v.toString(2).padStart(4, "0")), grown = new Set<string>(); let best = 0;
      const board = (i: number, m: object = {}) => [trie(w, { off: all(w).filter((x) => !grown.has(x)), ...m }), row("Trunks", w, i < w.length ? { hold: [i], off: span(0, i) } : {})];
      a.forEach((v, i) => {
        starts(w[i]).forEach((s) => grown.add(s));
        f.at(0, `Plant ${v}, which is ${w[i]}.`, board(i, { hold: starts(w[i]) }), { best });
        let at = "", value = 0;
        f.at(1, `The perfect opposite would be ${[...w[i]].map((b) => 1 - Number(b)).join("")}. Start at the root.`, board(i, { hold: ["root"] }), { value, best });
        [...w[i]].forEach((b, k) => {
          const other = at + (1 - Number(b)), place = 2 ** (3 - k), ok = grown.has(other);
          at = ok ? other : at + b; if (ok) value += place;
          f.at(ok ? 2 : 3, ok ? `${b} meets ${1 - Number(b)}. That gains ${place}.` : `There is no ${1 - Number(b)} here. Follow ${b}, and gain nothing.`, board(i, { now: [at], hold: starts(at).slice(0, -1) }), { value, best });
        });
        best = Math.max(best, value);
        f.at(4, `${v} XOR ${parseInt(at, 2)} = ${value}. The best is ${best}.`, board(i, { good: starts(at) }), { value, best });
      });
      f.at(5, `The most opposite pair differs by ${best}.`, board(w.length), { best });
      return best;
    },
    tell: (r) => `The largest XOR of two trunks is ${r}.`,
    hunts: [hunt("5 is 0101. Tap the branch where it ends.", "0:0101", "Four leaves, read from the root down."), hunt("At the second leaf, 5 has a 1. Tap the branch of the other kind.", "0:00", "A 0 there gains 4, because the second place is worth 4."), hunt("Follow it down to the most opposite partner of 5. Tap where it ends.", "0:0010", "2 is 0010. 0101 XOR 0010 = 0111, which is 7.")],
    edges: ["Only one trunk: 0.", "Two equal trunks: 0.", "A trunk and its exact opposite: 15."],
    slips: ["Starting at the smallest place. A gain of 8 is worth more than 4, 2 and 1 together, so the biggest comes first.", "Comparing all pairs, which costs O(n²)."],
    gaps: [
      gap("if (other[«1 - bit»]) {", "if «1 - bit» in other:", "bit is 0 or 1. How do you write the opposite?", "1 - 0 is 1, and 1 - 1 is 0."),
      gap("value += «1 << b»;", "value += «1 << b»", "What is place b worth?", "Place b is worth 2 to the power of b, and 1 << b shifts a 1 there."),
      gap("best = Math.max(best, «value»);", "best = max(best, «value»)", "What did this walk gain?", "Each trunk looks for its best partner. The best of all wins."),
    ],
    guard: {
      name: "Light and Dark Moth", title: "Two Wings, One Lie", motion: "flap", throws: "leaves",
      says: ["Light. Dark. Light. Dark. Find the wing that matches me least!", "Too much alike.", "Opposites... at last... I may rest."],
      ask: "Which branch does the search take next?",
      curse: swap("if (other[1 - bit]) {", "if (!other[bit]) {", "if 1 - bit in other:", "if bit not in other:", "The moth looks for what is alike instead of opposite."),
      dare: { ask: "Plant at least three trunks whose best XOR is 15, without using 0 or 15.", done: (a, _, _s, r) => a.length >= 3 && r === 15 && !a.includes(0) && !a.includes(15), answer: [[5, 10, 3]], why: "0101 and 1010 differ in every leaf. Each trunk takes one walk of fixed length, so all pairs are covered in O(n)." },
    },
  }),
];
