// The quests of String Woods. The code gets real strings. Tests write the letters as numbers: a is 1, b is 2, and so on.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { code, quest } from "./make";
import type { Mission } from "../types";

/** A word as the tests keep it. */
const w = (word: string) => [...word].map((c) => c.charCodeAt(0) - 96);
const L = (word: string) => [...word];

export const STRING_QUESTS: Mission[] = [
  quest("mirror-words", "meadow", {
    tale: ["Some trees on Mirror Path spell the same word whichever way you walk past them.", "The path opens only at true mirror words, and some trees are wrong by a single letter.", "Decide whether a word reads the same forwards and backwards.", "Step past a false mirror and the path closes behind you for a year."],
    idea: ["Palindrome check", "Compare the first letter with the last, then move one step in from both sides. One mismatch settles it.", "Use it whenever something has to match its own reverse.", "O(n): at most n / 2 pairs", "O(1): two positions", "Building the reversed word and comparing is just as fast to write and O(n) too, but needs O(n) extra space and never stops early."],
    example: [
      frame("Is LEVEL a mirror word? Start at both ends.", [row("Word", L("LEVEL"), { now: [0, 4] })]),
      frame("L matches L. Step inwards.", [row("Word", L("LEVEL"), { now: [1, 3], good: [0, 4] })], ["E matches E. Does the V in the middle need a partner?", ["No, it mirrors itself", "Yes, the word fails"], "With an odd number of letters, the middle one is its own mirror image."]),
      frame("Every pair matched, so it's a mirror word.", [row("Word", L("LEVEL"), { good: [0, 1, 2, 3, 4] })]),
      frame("LEMON fails at the first pair: L is not N. No need to look further.", [row("Word", L("LEMON"), { now: [0, 4] })]),
    ],
    asks: [
      pick("choice", "Which word is a mirror word?", ["ROTATOR", "ROTATE", "MIRROR"], "R-O-T-A-T-O-R reads the same from both ends."),
      pick("predict", "What does this print?", ["False", "True"], "n and b are compared first, and they differ.", "s = \"noob\"\nprint(s == s[::-1])"),
      bug("This should check for a mirror word. Which line is wrong?", "i, j = 0, len(s)\nwhile i < j:\n    if s[i] != s[j]: return False\n    i += 1\n    j -= 1\nreturn True", 1, "The last index is len(s) - 1. This starts one place past the end."),
    ],
    twist: {
      story: "The path has a new keeper who can repair signs. He doesn't ask whether a word is a mirror, but how many letters he has to repaint to make it one.",
      why: "One mismatch no longer settles it. You go on to the middle and count every pair that doesn't match, because repainting one letter of a pair is enough to fix it.",
      task: code({
        fn: "lettersToRepaint", text: true, params: ["word"], gives: "count", title: "Repaint the sign", brief: "word is a string of small letters. Return the fewest letters that have to be changed so that it reads the same both ways. An empty string needs none.",
        hints: ["If the first and the last letter differ, how many of the two do you have to change?", "Don't stop at the first pair that differs.", "Each pair costs 0 or 1, and no pair touches another one."],
        tests: [["LEVEL", w("level"), 0], ["LEMON", w("lemon"), 2], ["One pair is wrong: ABCA", w("abca"), 1], ["Nothing fits: ABCDEF", w("abcdef"), 3], ["One letter", w("a"), 0], ["Empty word", [], 0], ["300 equal letters", { n: 300, start: 5, step: 0 }, 0]],
        js: `function lettersToRepaint(word) {
  let i = 0, j = word.length - 1, repaint = 0;
  while (i < j) {
    if (word[i] !== word[j]) repaint++;
    i++;
    j--;
  }
  return repaint;
}`,
        py: `def lettersToRepaint(word):
    i, j = 0, len(word) - 1
    repaint = 0
    while i < j:
        if word[i] != word[j]:
            repaint += 1
        i += 1
        j -= 1
    return repaint`,
      }),
    },
    task: code({
      fn: "isMirror", text: true, params: ["word"], gives: "count", title: "Open the mirror path", brief: `word is a string of small letters. Return 1 if it reads the same both ways, or 0 if not. An empty string is a mirror.`,
      hints: ["Use one index from the left and one from the right.", "Return 0 at the first pair that differs, and 1 if the indexes meet."],
      tests: [["LEVEL", w("level"), 1], ["LEMON", w("lemon"), 0], ["Even length: NOON", w("noon"), 1], ["Wrong in the middle: ABCA", w("abca"), 0], ["Empty word", [], 1], ["900 equal letters", { n: 900, start: 1, step: 0 }, 1]],
      js: `function isMirror(word) {
  let i = 0, j = word.length - 1;
  while (i < j) {
    if (word[i] !== word[j]) return 0;
    i++;
    j--;
  }
  return 1;
}`,
      py: `def isMirror(word):
    i, j = 0, len(word) - 1
    while i < j:
        if word[i] != word[j]:
            return 0
        i += 1
        j -= 1
    return 1`,
    }),
  }),
  quest("shuffled-letters", "meadow", {
    tale: ["A squirrel has shaken two signs, and the letters of both lie in order of falling: first one sign, then the other.", "The owls claim both signs used the same letters. The rangers aren't so sure.", "Find out how many letters would have to change to make the two signs match.", "If they match, it was the squirrel. If not, someone has been swapping the signs that keep travellers off the cliff."],
    idea: ["Counting letters", "Two words are anagrams when every letter appears equally often. Count up for one word and down for the other.", "Use it when order doesn't matter and only the amounts do.", "O(n)", "O(1): 26 counters, however long the words", "Sorting both words and comparing also works, but costs O(n log n). Trying every arrangement is hopeless: ten letters have over three million."],
    example: [
      frame("Are STONE and NOTES made of the same letters?", [row("First", L("STONE")), row("Second", L("NOTES"))]),
      frame("Count up for the first word.", [row("First", L("STONE"), { now: [0, 1, 2, 3, 4] }), bag("Counts", ["E 1", "N 1", "O 1", "S 1", "T 1"])]),
      frame("Count down for the second.", [row("Second", L("NOTES"), { now: [0, 1, 2, 3, 4] }), bag("Counts", ["E 0", "N 0", "O 0", "S 0", "T 0"], { good: [0, 1, 2, 3, 4] })], ["Every count is 0. What does that mean?", ["They are anagrams", "They are the same word", "They share no letters"], "Each letter was used equally often. The order can still differ."]),
      frame("With STONE and STOVE, N is left at +1 and V at -1. One letter has to change.", [bag("Counts", ["E 0", "N +1", "O 0", "S 0", "T 0", "V -1"], { now: [1, 5] })]),
    ],
    asks: [
      pick("choice", "Which pair are anagrams?", ["listen and silent", "apple and pale", "bread and board"], "Both use e, i, l, n, s and t once. Different lengths can never match."),
      pick("predict", "What does this print?", ["1", "2", "0"], "Only c is left over: a and b cancel out.", "from collections import Counter\nleft = Counter(\"abc\") - Counter(\"bad\")\nprint(sum(left.values()))"),
      pick("cost", "The words grow from 10 letters to 10 million. How many counters do you need?", ["Still 26", "10 million", "About 23"], "There is one for each letter of the alphabet, so the space is O(1)."),
    ],
    twist: {
      story: "The rangers have given up on two signs. They want to melt all letters down into one sign that is a mirror word, and throw away as few as possible.",
      why: "The two halves don't matter any more, only how often each letter appears in all. In a mirror word letters come in pairs, and a single one may stand alone in the middle.",
      task: code({
        fn: "lettersToDrop", text: true, params: ["letters"], gives: "count", title: "One mirror from all letters", brief: "letters is a string. You may put its letters in any order. Return how many letters have to be left out, at least, so that the rest can form a word that reads the same both ways.",
        hints: ["What do you know about the counts of the letters in LEVEL? And in NOON?", "A letter that appears an odd number of times has one without a partner.", "One letter without a partner can stand in the middle. How many of the others have to go?"],
        tests: [["LEELV", w("leelv"), 0], ["STONE", w("stone"), 4], ["Two without a partner: AAB and C", w("aabc"), 1], ["Three of a kind: AAABBB", w("aaabbb"), 1], ["All in pairs: ABAB", w("abab"), 0], ["No letters", [], 0], ["301 equal letters", { n: 301, start: 9, step: 0 }, 0]],
        js: `function lettersToDrop(letters) {
  const counts = {};
  for (const letter of letters) counts[letter] = (counts[letter] ?? 0) + 1;
  const alone = Object.values(counts).filter((count) => count % 2 === 1).length;
  return Math.max(0, alone - 1);
}`,
        py: `from collections import Counter

def lettersToDrop(letters):
    counts = Counter(letters)
    alone = sum(count % 2 for count in counts.values())
    return max(0, alone - 1)`,
      }),
    },
    task: code({
      fn: "lettersToChange", text: true, params: ["letters"], gives: "count", title: "Compare the signs", brief: "letters is a string that holds both signs. Its first half is one word and its second half is the other, and both have the same length. Return how many letters of the first must change to make them anagrams.",
      hints: ["Count up over the first half and down over the second.", "Add up only the counts above 0: each is a letter with no partner."],
      tests: [["STONE and NOTES", w("stonenotes"), 0], ["STONE and STOVE", w("stonestove"), 1], ["Nothing shared", w("abcxyz"), 3], ["Repeats: AAB and ABB", w("aababb"), 1], ["Empty signs", [], 0], ["Two rows of 200 equal letters", { n: 400, start: 5, step: 0 }, 0]],
      js: `function lettersToChange(letters) {
  const counts = {}, half = letters.length / 2;
  for (let i = 0; i < letters.length; i++) {
    const letter = letters[i];
    counts[letter] = (counts[letter] ?? 0) + (i < half ? 1 : -1);
  }
  return Object.values(counts).reduce((sum, c) => sum + Math.max(0, c), 0);
}`,
      py: `def lettersToChange(letters):
    counts, half = {}, len(letters) // 2
    for i in range(len(letters)):
        letter = letters[i]
        counts[letter] = counts.get(letter, 0) + (1 if i < half else -1)
    return sum(c for c in counts.values() if c > 0)`,
    }),
  }),
  quest("hidden-phrase", "meadow", {
    tale: ["Isolde hid the same short phrase several times along a wall of letters in Owl Hollow.", "The wall is long, copies can overlap, and the owls lose their place when they start again from the beginning.", "Count how often the wall repeats its own opening letters.", "The number of copies is the number of steps to the hidden door. One wrong count leads to the owls' larder."],
    idea: ["Substring search", "Place the phrase at each position and compare letter by letter, stopping at the first mismatch.", "Use it to find a word in a text. For long repetitive texts, use the prefix table from KMP.", "O(n × m) at worst, usually close to O(n). KMP: O(n)", "O(1), or O(m) for KMP's table", "KMP remembers how much of the phrase already matched, so it never rereads the text. The simple way is easier to get right and fine for short phrases."],
    example: [
      frame("Find ANA in BANANA. Try position 0: B isn't A.", [row("Wall", L("BANANA"), { now: [0] }), bag("Phrase", L("ANA"))]),
      frame("Position 1: A, N, A. All three match.", [row("Wall", L("BANANA"), { good: [1, 2, 3] }), bag("Phrase", L("ANA"))], ["Where do you try next?", ["Position 2", "Position 4, after the match"], "Copies can overlap. Jumping past the match would miss one."]),
      frame("Position 2 starts with N, so it fails at once.", [row("Wall", L("BANANA"), { now: [2] })]),
      frame("Position 3 matches again. Two copies, sharing one A.", [row("Wall", L("BANANA"), { good: [3, 4, 5] })]),
    ],
    asks: [
      pick("choice", "How often does AA appear in AAAA, counting overlaps?", ["3", "2", "4"], "It starts at positions 0, 1 and 2."),
      pick("fill", "The text has n letters and the phrase has m. Which start positions are possible?", ["for i in range(n - m + 1):", "for i in range(n):", "for i in range(n - m):"], "The last start is n - m, and range leaves out its end.", "________\n    if text[i:i + m] == phrase:\n        count += 1"),
      pick("faster", "The simple search is slow on AAAA...AB. What does KMP do better?", ["It uses what already matched, so it never goes back in the text", "It sorts the letters first", "It checks only every second position"], "After a partial match, KMP knows how much of the phrase still fits."),
    ],
    twist: {
      story: "The owls want to cut the phrase out of the wall as often as they can. Two copies that share a letter can't both be cut out.",
      why: "After a match you may not move on by one letter any more, because the next copy would use the same letters. You jump over the whole phrase, and taking the earliest copy leaves the most room.",
      task: code({
        fn: "copiesToCut", text: true, phrase: true, params: ["wall", "phrase"], gives: "count", title: "Cut out the copies", brief: "wall and phrase are strings, and the wall begins with the phrase. Return the most copies of the phrase that can be cut out of the wall when no letter is used twice.", limit: (size) => Math.max(60, size * 12),
        hints: ["The first copy starts at 0. What is the earliest place where the next one may start?", "Without a match, go on by one letter. With a match, by how many?", "A while loop is easier here than a for loop, because the steps differ."],
        tests: [["ANANA and ANA", w("anana"), 1, 3], ["AAAA and AA", w("aaaa"), 2, 2], ["A letter in between: ABCAB", w("abcab"), 2, 2], ["Only the first", w("abcd"), 1, 2], ["The whole wall", w("owl"), 1, 3], ["500 equal letters", { n: 500, start: 3, step: 0 }, 50, 10]],
        js: `function copiesToCut(wall, phrase) {
  let count = 0, i = 0;
  while (i + phrase.length <= wall.length) {
    let k = 0;
    while (k < phrase.length && wall[i + k] === phrase[k]) k++;
    if (k === phrase.length) {
      count++;
      i += k;
    } else i++;
  }
  return count;
}`,
        py: `def copiesToCut(wall, phrase):
    count = i = 0
    while i + len(phrase) <= len(wall):
        k = 0
        while k < len(phrase) and wall[i + k] == phrase[k]:
            k += 1
        if k == len(phrase):
            count += 1
            i += k
        else:
            i += 1
    return count`,
      }),
    },
    task: code({
      fn: "countPhrase", text: true, phrase: true, params: ["wall", "phrase"], gives: "count", title: "Count the copies", brief: "wall and phrase are strings, and the wall begins with the phrase. Return how many times the phrase appears in the wall, counting the first one and any overlaps.",
      hints: ["The phrase can start anywhere from 0 to the length of the wall minus the length of the phrase.", "At each start, compare letter by letter and stop at the first mismatch."], limit: (size) => Math.max(60, size * 12),
      tests: [["ANANA and ANA", w("anana"), 2, 3], ["AAAA and AA", w("aaaa"), 3, 2], ["Only the first", w("abcd"), 1, 2], ["The whole wall", w("owl"), 1, 3], ["500 equal letters", { n: 500, start: 3, step: 0 }, 491, 10]],
      js: `function countPhrase(wall, phrase) {
  let count = 0;
  for (let i = 0; i + phrase.length <= wall.length; i++) {
    let k = 0;
    while (k < phrase.length && wall[i + k] === phrase[k]) k++;
    if (k === phrase.length) count++;
  }
  return count;
}`,
      py: `def countPhrase(wall, phrase):
    count = 0
    for i in range(len(wall) - len(phrase) + 1):
        k = 0
        while k < len(phrase) and wall[i + k] == phrase[k]:
            k += 1
        if k == len(phrase):
            count += 1
    return count`,
    }),
  }),
  quest("no-letter-twice", "meadow", {
    tale: ["The oldest owl sings a long song, and only its longest stretch without a repeated note opens her tree.", "Each time a note comes back, the listeners start over from the next note, and night is short.", "Find the length of the longest stretch with no letter twice.", "She sings once every ten years. Miss it and the Whispering Seal stays inside the tree."],
    idea: ["A window that grows and shrinks", "Let the right edge move on. When a letter repeats, move the left edge just past its earlier place.", "Use it for the longest or shortest stretch that obeys a rule.", "O(n): both edges only move forwards", "O(k) for k different letters", "Checking every stretch is O(n²) or worse. Here nothing before the earlier copy can start a valid stretch, so skipping it is safe."],
    example: (() => {
      const s = L("ABCADB"), out: Frame[] = [], last: Record<string, number> = {};
      let left = 0, best = 0;
      s.forEach((c, i) => {
        const again = last[c] !== undefined && last[c] >= left;
        if (again) left = last[c] + 1;
        last[c] = i; best = Math.max(best, i - left + 1);
        const marks = { now: [i], hold: s.map((_, k) => k).filter((k) => k >= left && k < i), off: s.map((_, k) => k).filter((k) => k < left) };
        out.push(frame(again ? `${c} is already in the window. Move left past it, to ${left}.` : `${c} is new, so the window grows to ${i - left + 1}.`, [row("Song", s, marks), bag("Best", [best])], i === 4 ? ["The window is B, C, A, D. How long is the best so far?", ["4", "3", "5"], "Indexes 1 to 4 hold four different letters."] : undefined));
      });
      return out;
    })(),
    asks: [
      pick("choice", "What is the longest stretch without repeats in ABBA?", ["2", "3", "4"], "AB and BA both have 2. Anything longer contains BB."),
      bug("ABBA gives 3 here instead of 2. Which line is wrong?", "last, left, best = {}, 0, 0\nfor i, c in enumerate(s):\n    if c in last:\n        left = last[c] + 1\n    last[c] = i\n    best = max(best, i - left + 1)", 4, "At the final A, left jumps back from 2 to 1. It must never move backwards: left = max(left, last[c] + 1)."),
      pick("cost", "There are two edges. Why is this O(n) and not O(n²)?", ["Each edge moves forwards at most n times", "The alphabet is small", "The song is sorted"], "Together the edges make at most 2n moves."),
    ],
    twist: {
      story: "The birds have changed the contest. Repeats are welcome now, but a song may use no more than two different notes.",
      why: "The window still grows on the right and shrinks on the left, but a repeated note is no reason to shrink. You count the notes inside, and move the left edge until one kind has left completely.",
      space: "O(1): never more than three different letters",
      task: code({
        fn: "longestDuet", text: true, params: ["song"], gives: "count", title: "Sing with two notes", brief: "song is a string in which each letter is a note. Return the length of the longest stretch of neighbours that uses at most two different letters.",
        hints: ["When does the window have to shrink now?", "Keep a count for each letter in the window. How do you see that a letter has gone completely?", "Move the left edge while there are three kinds in the window."],
        tests: [["ABCADB", w("abcadb"), 2], ["ABBA", w("abba"), 4], ["The best is in the middle: CABABD", w("cababd"), 4], ["All the same", w("zzzz"), 4], ["One note", w("q"), 1], ["Silence", [], 0], ["400 notes", Array.from({ length: 400 }, (_, i) => (i < 150 ? (i % 3) + 1 : (i % 2) + 5)), 250]],
        js: `function longestDuet(song) {
  const inside = new Map();
  let left = 0, best = 0;
  for (let i = 0; i < song.length; i++) {
    const note = song[i];
    inside.set(note, (inside.get(note) ?? 0) + 1);
    while (inside.size > 2) {
      const gone = song[left++];
      inside.set(gone, inside.get(gone) - 1);
      if (inside.get(gone) === 0) inside.delete(gone);
    }
    best = Math.max(best, i - left + 1);
  }
  return best;
}`,
        py: `def longestDuet(song):
    inside = {}
    left = best = 0
    for i in range(len(song)):
        note = song[i]
        inside[note] = inside.get(note, 0) + 1
        while len(inside) > 2:
            gone = song[left]
            inside[gone] -= 1
            if inside[gone] == 0:
                del inside[gone]
            left += 1
        best = max(best, i - left + 1)
    return best`,
      }),
    },
    task: code({
      fn: "longestSolo", text: true, params: ["song"], gives: "count", title: "Hear the longest stretch", brief: "song is a string in which each letter is a note. Return the length of the longest stretch of neighbours in which no letter appears twice.",
      hints: ["Remember the last index at which each note was heard.", "When a note repeats, set left to the bigger of left and its last index + 1."],
      tests: [["ABCADB", w("abcadb"), 4], ["ABBA", w("abba"), 2], ["All the same", w("zzzz"), 1], ["Silence", [], 0], ["The alphabet, sung 23 times", Array.from({ length: 598 }, (_, i) => (i % 26) + 1), 26]],
      js: `function longestSolo(song) {
  const last = new Map();
  let left = 0, best = 0;
  for (let i = 0; i < song.length; i++) {
    const note = song[i];
    if (last.has(note)) left = Math.max(left, last.get(note) + 1);
    last.set(note, i);
    best = Math.max(best, i - left + 1);
  }
  return best;
}`,
      py: `def longestSolo(song):
    last = {}
    left = best = 0
    for i, note in enumerate(song):
        if note in last:
            left = max(left, last[note] + 1)
        last[note] = i
        best = max(best, i - left + 1)
    return best`,
    }),
  }),
  quest("longest-echo", "meadow", {
    tale: ["In the deepest part of the woods, one long inscription hides a mirror phrase that unlocks the seal.", "Most of the letters are noise, and the mirror could start and end anywhere.", "Find the length of the longest mirror phrase inside the inscription.", "The wood lets each traveller speak one phrase. Say a shorter mirror and it falls silent for good."],
    idea: ["Expand around the centre", "Every mirror phrase has a centre. Start at each possible centre and grow outwards while both sides match.", "Use it for mirror phrases inside a text. It joins the mirror check with a scan.", "O(n²)", "O(1)", "Checking every stretch is O(n³). A table of smaller answers is O(n²) time but also O(n²) space. Manacher's algorithm reaches O(n), and is much harder to write."],
    example: [
      frame("Look inside CABBAD. There are two kinds of centres: a letter, and a gap between two letters.", [row("Letters", L("CABBAD"))]),
      frame("Centre on the letter at index 1: C and B differ, so the mirror is just A.", [row("Letters", L("CABBAD"), { hold: [1], now: [0, 2] })]),
      frame("Centre on the gap between indexes 2 and 3: B matches B.", [row("Letters", L("CABBAD"), { good: [2, 3] })], ["What do you compare next?", ["Indexes 1 and 4", "Indexes 0 and 5", "Indexes 3 and 4"], "Grow by one on each side."]),
      frame("A matches A, then C and D differ. The longest echo is ABBA, with length 4.", [row("Letters", L("CABBAD"), { good: [1, 2, 3, 4], now: [0, 5] })]),
    ],
    asks: [
      pick("choice", "How many centres does a word of 5 letters have?", ["9", "5", "10"], "5 letters plus the 4 gaps between them."),
      bug("This never finds ABBA, only mirrors of odd length. Which line is incomplete?", "best = 0\nfor i in range(len(s)):\n    best = max(best, grow(i, i))\nreturn best", 3, "It only grows from letters. Gaps are centres too, so it also needs grow(i, i + 1)."),
      pick("cost", "Growing from one centre takes up to n / 2 steps, and there are 2n - 1 centres. What is the total?", ["O(n²)", "O(n)", "O(n log n)"], "About n centres times n steps."),
    ],
    twist: {
      story: "The seal doesn't open for the longest mirror alone. It hums once for every mirror phrase in the inscription, even for a single letter, and you must know the number.",
      why: "The centres and the growing stay the same. But every step outwards that still matches is a mirror phrase of its own, so you count the steps instead of keeping the longest.",
      task: code({
        fn: "countEchoes", text: true, params: ["letters"], gives: "count", title: "Count every mirror", brief: "letters is a string. Return how many of its runs of neighbours read the same both ways. A single letter counts, and equal runs at different places count separately.", limit: (size) => Math.max(120, size * size * 2),
        hints: ["How many mirror phrases have their centre at the B of ABA?", "Each time both sides match, you have found one more.", "Don't forget the centres between two letters."],
        tests: [["ABA", w("aba"), 4], ["CABBAD", w("cabbad"), 8], ["AAA", w("aaa"), 6], ["No repeats", w("abcd"), 4], ["Nothing written", [], 0], ["100 equal letters", { n: 100, start: 2, step: 0 }, 5050]],
        js: `function countEchoes(letters) {
  let count = 0;
  const grow = (i, j) => {
    while (i >= 0 && j < letters.length && letters[i] === letters[j]) {
      count++;
      i--;
      j++;
    }
  };
  for (let i = 0; i < letters.length; i++) {
    grow(i, i);
    grow(i, i + 1);
  }
  return count;
}`,
        py: `def countEchoes(letters):
    def grow(i, j):
        found = 0
        while i >= 0 and j < len(letters) and letters[i] == letters[j]:
            found += 1
            i -= 1
            j += 1
        return found

    return sum(grow(i, i) + grow(i, i + 1) for i in range(len(letters)))`,
      }),
    },
    task: code({
      fn: "longestEcho", text: true, params: ["letters"], gives: "count", title: "Speak the longest echo", brief: "letters is a string. Return the length of its longest run of neighbours that reads the same both ways.",
      hints: ["Write a helper that grows from a left and a right index while both letters match.", "For every i, grow from (i, i) and from (i, i + 1)."], limit: (size) => Math.max(120, size * size * 2),
      tests: [["CABBAD", w("cabbad"), 4], ["RACECARS", w("racecars"), 7], ["No repeats", w("abcd"), 1], ["Nothing written", [], 0], ["The whole text", w("noon"), 4], ["100 equal letters", { n: 100, start: 2, step: 0 }, 100]],
      js: `function longestEcho(letters) {
  let best = 0;
  const grow = (i, j) => {
    while (i >= 0 && j < letters.length && letters[i] === letters[j]) {
      i--;
      j++;
    }
    best = Math.max(best, j - i - 1);
  };
  for (let i = 0; i < letters.length; i++) {
    grow(i, i);
    grow(i, i + 1);
  }
  return best;
}`,
      py: `def longestEcho(letters):
    def grow(i, j):
        while i >= 0 and j < len(letters) and letters[i] == letters[j]:
            i -= 1
            j += 1
        return j - i - 1

    return max((max(grow(i, i), grow(i, i + 1)) for i in range(len(letters))), default=0)`,
    }),
  }),
];
