// The labs of String Woods.
import { bag, row } from "@/game/lessons/frames";
import type { Lab } from "@/game/labs/types";
import { gap, hunt, lab, letter, letters, number, span, swap } from "./make";

const w = (a: number[]) => a.map(letter);
const code = (s: string) => [...s].map((c) => c.charCodeAt(0) - 96);

export const STRING_LABS: Lab[] = [
  lab("mirror-words", {
    fields: [letters("Word")],
    tries: [[code("level")], [code("rotator")], [code("lemon")]],
    plan: ["Put i on the first letter and j on the last", "Compare the two letters", "Different: it's no mirror, return 0", "Equal: move both one step inwards", "They met: it's a mirror, return 1"],
    run(f, a) {
      let i = 0, j = a.length - 1;
      const board = (m: object = {}) => [row("Word", w(a), { good: [...span(0, i), ...span(j + 1, a.length)], ...m })];
      f.at(0, "One letter from each end. In a mirror word they always match.", board(), { i, j });
      while (i < j) {
        f.at(1, `Compare ${letter(a[i])} and ${letter(a[j])}.`, board({ now: [i, j], tags: { [i]: "i", [j]: "j" } }), { i, j });
        if (a[i] !== a[j]) { f.at(2, `${letter(a[i])} and ${letter(a[j])} differ. One pair is enough to know.`, board({ hold: [i, j] }), { i, j }); return 0; }
        i++; j--;
        f.at(3, "They match. Go one step inwards.", board(), { i, j });
      }
      f.at(4, "Every pair matched. A letter in the middle needs no partner.", [row("Word", w(a), { good: span(0, a.length) })], { i, j });
      return 1;
    },
    tell: (r, a) => (r ? `“${w(a).join("")}” reads the same both ways. The answer is 1.` : `“${w(a).join("")}” isn't a mirror. The answer is 0.`),
    hunts: [hunt("Tap the partner of the first letter.", "0:4", "The last letter. In level, both are l."), hunt("Tap the partner of index 1.", "0:3", "Index 3. The partner of i is length - 1 - i."), hunt("One letter has no partner. Tap it.", "0:2", "v is in the middle. It always matches itself.")],
    edges: ["One letter, or none: a mirror.", "An even length: no letter in the middle.", "Only the innermost pair differs."],
    slips: ["Comparing the word with a reversed copy. It works, but takes O(n) memory.", "Returning 1 after the first matching pair."],
    gaps: [
      gap("j = «word.length - 1»;", "i, j = 0, «len(word) - 1»", "Where is the last letter?", "j starts at the last index."),
      gap("return 0;\n    i++;\n    «j--;»", "i += 1\n        «j -= 1»", "i goes right. And j?", "Both fingers move inwards together."),
      gap("if («word[i] !== word[j]»)", "if «word[i] != word[j]»:", "When do you know it's no mirror?", "A single pair that differs settles it."),
    ],
    guard: {
      name: "Echo Fox", title: "Two Faces, One Tail", motion: "sway", throws: "leaves",
      says: ["I come and go the same way. Does your word?", "My other face saw that!", "Noon. A mirror. Clever cub."],
      ask: "Tap one of the two letters that are compared next.",
      curse: swap("i++;", "i += 2;", "i += 1", "i += 2", "The fox lets one finger skip letters."),
      dare: { ask: "Write a word of at least six letters whose first pairs all match, and only the innermost pair gives it away.", done: (a, _, shots, r) => a.length >= 6 && r === 0 && shots.filter((s) => s.line === 1).length === Math.floor(a.length / 2), answer: [code("abcxba")], why: "The slowest word is one that is almost a mirror: n / 2 comparisons, which is O(n). A word with different ends fails at once." },
    },
  }),
  lab("shuffled-letters", {
    fields: [letters("Both signs, one after the other", 2, 14, "An even number of letters: the first half is one word, the second half the other.")],
    tries: [[code("stonenotes")], [code("stonestove")]],
    rule: (a) => (a.length % 2 ? "Both words need the same length, so give an even number of letters." : null),
    plan: ["Set up a counter for each letter", "A letter of the first word: count one up", "A letter of the second word: count one down", "Add up what is left over"],
    run(f, a) {
      const counts = new Map<number, number>(), half = a.length / 2;
      const left = () => bag("Counters", [...counts].filter(([, v]) => v).map(([k, v]) => `${letter(k)} ${v > 0 ? "+" : ""}${v}`));
      f.at(0, `The first word is ${w(a.slice(0, half)).join("")}, the second ${w(a.slice(half)).join("")}.`, [row("Letters", w(a)), left()], {});
      a.forEach((v, i) => {
        const first = i < half; counts.set(v, (counts.get(v) ?? 0) + (first ? 1 : -1));
        f.at(first ? 1 : 2, `${letter(v)} ${first ? "goes up" : "goes down"} to ${counts.get(v)}.`, [row("Letters", w(a), { now: [i], off: span(0, i) }), left()], { i, half });
      });
      const extra = [...counts.values()].reduce((s, c) => s + Math.max(0, c), 0);
      f.at(3, extra ? `${extra} ${extra === 1 ? "letter of the first word finds" : "letters of the first word find"} no partner.` : "Every letter found its partner.", [row("Letters", w(a)), left()], { changes: extra });
      return extra;
    },
    tell: (r) => (r ? `${r} ${r === 1 ? "letter has" : "letters have"} to change.` : "The two words are anagrams. Nothing has to change."),
    hunts: [hunt("The two signs have five letters each. Tap the first letter of the second sign.", "0:5", "Index 5, half of 10. stone and notes."), hunt("Tap an s.", ["0:0", "0:9"], "One in each word. They cancel out: +1 and -1."), hunt("Tap the letter in the second word that cancels the t at index 1.", "0:7", "A letter only needs a partner somewhere, not at the same place.")],
    edges: ["Both words are equal.", "No letter in common: all have to change.", "A letter that comes twice in one word and once in the other."],
    slips: ["Comparing letter by letter at the same place. Anagrams may stand in any order.", "Adding up the minus counters as well, which counts each change twice."],
    gaps: [
      gap("half = «letters.length / 2»;", "{}, «len(letters) // 2»", "Where does the second word begin?", "Both words have the same length."),
      gap("i < half ? 1 : «-1»)", "1 if i < half else «-1»", "Letters of the second word take away what the first one added.", "Equal letters cancel out, and only the leftovers remain."),
      gap("Math.max(0, «c»)", "sum(c for c in counts.values() if «c > 0»)", "Only letters that the first word has too many of.", "Every surplus letter in the first word matches a missing one, so counting one side is enough."),
    ],
    guard: {
      name: "Scramble Squirrel", title: "Shaker of Signs", motion: "bounce", throws: "leaves",
      says: ["Shake, shake, shake! Which letters were yours again?", "Nope! That one fell from the other sign.", "All sorted into little piles... boring!"],
      ask: "Which letter is counted next?",
      curse: swap("i < half", "i <= half", "i < half", "i <= half", "The squirrel gives one letter of the second word to the first."),
      dare: { ask: "Write two signs of at least three letters each that share no letter at all.", done: (a, _, _s, r) => a.length >= 6 && r === a.length / 2, answer: [code("abcxyz")], why: "Nothing cancels, so every letter must change. One pass and 26 counters: O(n) time, and memory that never grows." },
    },
  }),
  lab("hidden-phrase", {
    fields: [letters("Wall", 1, 12), number("Length of the phrase", 1, 12)],
    tries: [[code("anana"), 3], [code("abaabab"), 3]],
    rule: (a, k) => (k > a.length ? "The phrase can't be longer than the wall." : null),
    plan: ["The first letters are the phrase", "Lay the phrase at the next place and compare a letter", "A letter differs: this place is out", "All letters match: count it", "Return how often it appeared"],
    run(f, a, t) {
      let count = 0; const phrase = w(a.slice(0, t));
      const board = (m: object, k?: number) => [row("Wall", w(a), m), row("Phrase", phrase, k === undefined ? {} : { now: [k] })];
      f.at(0, `The phrase is “${phrase.join("")}”.`, board({ hold: span(0, t) }), { count });
      for (let i = 0; i + t <= a.length; i++) {
        let k = 0;
        while (k < t) {
          const ok = a[i + k] === a[k];
          f.at(1, `Place ${i}: wall ${letter(a[i + k])}, phrase ${letter(a[k])}. ${ok ? "They match." : "They differ."}`, board({ now: [i + k], good: span(i, i + k) }, k), { place: i, k, count });
          if (!ok) break;
          k++;
        }
        if (k === t) { count++; f.at(3, `The whole phrase stands at place ${i}.`, board({ good: span(i, i + t) }), { place: i, count }); }
        else f.at(2, `No phrase at place ${i}.`, board({ off: [i] }), { place: i, count });
      }
      f.at(4, `The phrase appears ${count} ${count === 1 ? "time" : "times"}.`, board({}), { count });
      return count;
    },
    tell: (r, a, t) => `“${w(a.slice(0, t)).join("")}” appears ${r} ${r === 1 ? "time" : "times"} in “${w(a).join("")}”.`,
    hunts: [hunt("The phrase is ana. It stands at the start. Tap where it begins a second time.", "0:2", "Index 2. The two phrases share the a in the middle, and that's allowed."), hunt("At index 1 the phrase fails at once. Tap the letter that gives it away.", "0:1", "n isn't a, so the other letters needn't be read."), hunt("Tap the last index where a phrase of three letters still fits.", "0:2", "5 - 3 = 2. Beginning later, it would stick out of the wall.")],
    edges: ["The phrase is as long as the wall: it appears once.", "Overlapping phrases count separately.", "A phrase of a single letter."],
    slips: ["Jumping past a match by its whole length, which misses overlaps.", "Letting the phrase stick out at the right end."],
    gaps: [
      gap("i + phrase.length <= «wall.length»;", "range(len(wall) - len(phrase) + «1»)", "The phrase has to fit into the wall.", "The last place is the length of the wall minus that of the phrase, and it counts too."),
      gap("while (k < phrase.length && «wall[i + k] === phrase[k]») k++;", "while k < len(phrase) and «wall[i + k] == phrase[k]»:", "Compare letter k of the phrase with the wall, starting at i.", "The phrase is laid at place i, so its letter k lies on wall letter i + k."),
      gap("if («k === phrase.length») count++;", "if «k == len(phrase)»:", "How do you know that every letter matched?", "k only gets to the end of the phrase if no letter differed."),
    ],
    guard: {
      name: "Wall Whisperer", title: "Mouth in the Bark", motion: "lurk", throws: "leaves",
      says: ["I say it again. And again. How many times, little ears?", "That was only half a phrase.", "Hush... hush... silence."],
      ask: "Which letter of the wall is compared next?",
      curse: swap("i + phrase.length <= wall.length", "i + phrase.length < wall.length", "len(wall) - len(phrase) + 1", "len(wall) - len(phrase)", "The Whisperer hides one place on the wall from you. Which one is never tried?"),
      dare: { ask: "Write a wall of at least six letters where a phrase of at least three letters stands at every place where it fits.", done: (a, t, _, r) => a.length >= 6 && t >= 3 && r === a.length - t + 1, answer: [code("aaaaaa"), 3], why: "When everything matches, every place costs the whole phrase: O(n × m). Clever methods such as KMP avoid reading letters twice." },
    },
  }),
  lab("no-letter-twice", {
    fields: [letters("Song", 1, 14)],
    tries: [[code("abcadb")], [code("owlwood")]],
    plan: ["The stretch is empty, and no note was heard", "Read the next note", "Heard inside the stretch: move its start just past the old one", "Remember where this note was heard, and measure the stretch", "Return the longest one"],
    run(f, a) {
      const last = new Map<number, number>(); let left = 0, best = 0;
      const heard = () => bag("Last heard at", [...last].map(([k, v]) => `${letter(k)}: ${v}`));
      f.at(0, "No note has been sung yet.", [row("Song", w(a)), heard()], { left, best });
      a.forEach((v, i) => {
        f.at(1, `Note ${letter(v)} at ${i}. ${last.has(v) ? `It was last heard at ${last.get(v)}.` : "It's new."}`, [row("Song", w(a), { now: [i], hold: span(left, i), off: span(0, left) }), heard()], { left, best });
        if (last.has(v) && last.get(v)! + 1 > left) { left = last.get(v)! + 1; f.at(2, `That's inside the stretch, so it now starts at ${left}.`, [row("Song", w(a), { hold: span(left, i + 1), off: span(0, left) }), heard()], { left, best }); }
        last.set(v, i); best = Math.max(best, i - left + 1);
        f.at(3, `The stretch from ${left} to ${i} has ${i - left + 1} notes. The best is ${best}.`, [row("Song", w(a), { hold: span(left, i + 1), off: span(0, left) }), heard()], { left, best });
      });
      f.at(4, `The longest stretch without a repeat has ${best} notes.`, [row("Song", w(a)), heard()], { best });
      return best;
    },
    tell: (r) => `The longest stretch without a repeated note has ${r} ${r === 1 ? "note" : "notes"}.`,
    hunts: [hunt("Sing from the start. Tap the first note that was heard before.", "0:3", "a again. It was at index 0."), hunt("The stretch may not hold two a's. Tap its new first note.", "0:1", "b, just past the old a. Everything from there to here is still fine."), hunt("The longest stretch is bcad. Tap the note that ends it.", "0:5", "The second b. bcad has four different notes.")],
    edges: ["All notes are the same: the answer is 1.", "No note repeats: the whole song.", "The repeated note lies before the stretch: it must not pull the start back."],
    slips: ["Moving the start back to the left when the old note is long gone.", "Starting again from scratch after each repeat, which is O(n²)."],
    gaps: [
      gap("last.set(note, «i»);", "last[note] = «i»", "What do you want to remember about this note?", "The place where it was last heard tells you how far the start has to jump."),
      gap("best = Math.max(best, «i - left + 1»);", "best = max(best, «i - left + 1»)", "How many notes are there from left to i, both included?", "Both ends count, so one is added."),
      gap("left = Math.max(«left», last.get(note) + 1);", "left = max(«left», last[note] + 1)", "The start must never go back.", "If the old note is before the stretch, left stays where it is."),
    ],
    guard: {
      name: "Hiccup Owl", title: "Singer of Repeats", motion: "flap", throws: "leaves",
      says: ["Hoo hoo hic! Find a stretch where I don't repeat mys-hic-elf!", "Hic! You sang that already.", "Hoo... I held my breath the whole way."],
      ask: "Which note is read next?",
      curse: swap("Math.max(left, last.get(note) + 1)", "last.get(note) + 1", "max(left, last[note] + 1)", "last[note] + 1", "The owl pulls the start of the stretch back. When does that happen?"),
      dare: { ask: "Sing at least six notes in which one note repeats, and yet the start of the stretch never moves until the very last note.", done: (a, _, shots, r) => { const m = shots.filter((s) => s.line === 2); return a.length >= 6 && m.length === 1 && r === a.length - 1; }, answer: [code("abcdea")], why: "Five different notes, then a repeat. Each note enters the stretch once and leaves it at most once, so the whole song takes O(n)." },
    },
  }),
  lab("longest-echo", {
    fields: [letters("Inscription", 1, 10)],
    tries: [[code("cabbad")], [code("racecab")]],
    plan: ["Choose the next centre: a letter, or the gap after it", "Compare the letters on both sides", "Equal: the echo grows, so go one further out", "Different, or past the edge: this echo ends", "Return the length of the longest echo"],
    run(f, a) {
      let best = 0, at = [0, 0];
      const grow = (i: number, j: number, what: string) => {
        f.at(0, `The centre is ${what}.`, [row("Letters", w(a), { hold: i === j ? [i] : [i, j].filter((x) => x < a.length) })], { best });
        while (i >= 0 && j < a.length) {
          const ok = a[i] === a[j];
          if (i !== j) f.at(1, `Compare ${letter(a[i])} and ${letter(a[j])}.`, [row("Letters", w(a), { now: [i, j], good: span(i + 1, j) })], { best });
          if (!ok) break;
          i--; j++;
          f.at(2, `An echo of ${j - i - 1}.`, [row("Letters", w(a), { good: span(i + 1, j) })], { best });
        }
        const n = j - i - 1;
        if (n > best) { best = n; at = [i + 1, j]; }
        f.at(3, `This echo has ${n} ${n === 1 ? "letter" : "letters"}. The best has ${best}.`, [row("Letters", w(a), { hold: span(i + 1, j) })], { best });
      };
      a.forEach((v, i) => { grow(i, i, `the letter ${letter(v)} at ${i}`); if (i + 1 < a.length) grow(i, i + 1, `the gap after index ${i}`); });
      f.at(4, `The longest echo is “${w(a.slice(at[0], at[1])).join("")}”.`, [row("Letters", w(a), { good: span(at[0], at[1]) })], { best });
      return best;
    },
    tell: (r) => `The longest echo has ${r} ${r === 1 ? "letter" : "letters"}.`,
    hunts: [hunt("Two equal letters stand side by side. Tap one of them.", ["0:2", "0:3"], "bb is an echo whose centre is the gap between two letters."), hunt("Grow that echo by one letter to the left. Tap it.", "0:1", "a. On the right side there's an a as well: abba."), hunt("Grow once more to the left. Tap the letter that ends it.", "0:0", "c on the left, d on the right. They differ, so abba is as far as it goes.")],
    edges: ["One letter is an echo of length 1.", "Even lengths have their centre between two letters.", "The whole inscription is one echo."],
    slips: ["Trying only letters as centres. abba would never be found.", "Checking every start with every end, which costs O(n³)."],
    gaps: [
      gap("grow(i, «i + 1»);", "grow(i, «i + 1»)", "What is the centre of an echo with an even length?", "The gap between i and i + 1 is a centre too."),
      gap("while (i >= 0 && «j < letters.length» &&", "while i >= 0 and «j < len(letters)» and", "How far may the right side go?", "Both sides have to stay inside the inscription."),
      gap("best = Math.max(best, «j - i - 1»);", "return «j - i - 1»", "i and j have both gone one step too far.", "The echo lies strictly between them: j - i + 1, minus the two letters outside."),
    ],
    guard: {
      name: "Two-Headed Stag Beetle", title: "Same from Both Ends", motion: "stomp", throws: "leaves",
      says: ["Front or back? You can't tell. Find my middle, if you can!", "That's no centre of mine.", "You grew right through me."],
      ask: "Tap one of the two letters that are compared next.",
      curse: swap("grow(i, i + 1);", "grow(i, i);", "max(grow(i, i), grow(i, i + 1))", "grow(i, i)", "The beetle has hidden half of all centres."),
      dare: { ask: "Write at least six letters that are one single echo, with an even length.", done: (a, _, _s, r) => a.length >= 6 && a.length % 2 === 0 && r === a.length, answer: [code("abccba")], why: "Its centre is a gap. There are 2n - 1 centres, and each can grow up to n / 2 steps: O(n²) in the worst case, with no extra memory." },
    },
  }),
];
