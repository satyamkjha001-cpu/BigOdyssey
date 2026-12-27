// Trie Grove: the Word Eater, who bites names short.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, click, film, pitch, row, seen, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

/** Words are numbers whose digits are letters: 1 is A, 9 is I. */
const word = (v: number) => [...String(v)].map((d) => String.fromCharCode(64 + Number(d))).join("");

function run({ list, target = 0 }: Input) {
  const f = film(), counts = new Map<string, number>(), name = word(target), words = list.map(word);
  // Every branch gets its place from the finished trie, so nothing jumps while it grows.
  const leaves = [...new Set(words)].sort(), all = [...new Set(leaves.flatMap((w) => [...w].map((_, k) => w.slice(0, k + 1))))], deep = Math.max(1, ...leaves.map((w) => w.length));
  const spot = (p: string) => { const under = leaves.map((w, k) => (w.startsWith(p) ? k : -1)).filter((k) => k >= 0); return 8 + ((under[0] + under.at(-1)!) / 2 + 0.5) * (84 / leaves.length); };
  const show = (at: string | null, adding = "", good = ""): Picture => {
    const items: Item[] = [{ id: "root", x: 50, y: 6, art: "bud", label: "•", tone: at === "" ? "now" : "hold", size: 0.7 }], links: Link[] = [];
    for (const p of all) if (counts.has(p)) {
      items.push({ id: `t${p}`, x: spot(p), y: 6 + p.length * (34 / deep), art: "bud", label: p.at(-1), note: `${counts.get(p)} ${counts.get(p) === 1 ? "word" : "words"}`, side: "right", tone: p === good ? "good" : p === at ? "now" : adding.startsWith(p) ? "hold" : at !== null && at.startsWith(p) ? "hold" : at !== null ? "off" : undefined, size: 0.8 });
      links.push({ id: `b${p}`, a: p.length > 1 ? `t${p.slice(0, -1)}` : "root", b: `t${p}`, tone: adding.startsWith(p) || (at !== null && at.startsWith(p)) ? "hold" : undefined });
    }
    return { items, links, words: [{ id: "n", x: 14, y: 4, text: `Name: ${name}`, tone: "hold" }] };
  };
  f.shot(`The grove starts with a bare root. Each word is planted letter by letter, and ${name} is among them.`, show(null), 0, { ask: undefined });
  words.forEach((w, k) => {
    let fresh = 0;
    for (let i = 1; i <= w.length; i++) { f.tick(); const p = w.slice(0, i); if (!counts.has(p)) fresh++; counts.set(p, (counts.get(p) ?? 0) + 1); }
    const nx = words[k + 1], shared = nx ? [...nx].filter((_, i) => counts.has(nx.slice(0, i + 1))).length : 0;
    f.shot(fresh === w.length ? `${w} shares nothing yet, so it grows ${fresh} new ${fresh === 1 ? "branch" : "branches"}.` : `${w} shares its first ${w.length - fresh} ${w.length - fresh === 1 ? "letter" : "letters"} with an earlier word. ${fresh ? `It only grows ${fresh} more.` : "It needs no new branch."}`, show(null, w), 1, { facts: [["branches", counts.size]], ask: nx ? choice(`Next word: ${nx}. How many new branches does it need?`, [String(nx.length - shared), ...[nx.length, nx.length - shared + 1, 0].filter((x, i, a) => x !== nx.length - shared && a.indexOf(x) === i).map(String)].slice(0, 3), `${shared ? `${nx.slice(0, shared)} is there already, so ${nx.length - shared} of ${nx.length} letters are new.` : `No word starts with ${nx[0]} yet, so all ${nx.length} letters are new.`}`) : undefined });
  });
  const step = (i: number) => click(`We've typed “${name.slice(0, i) || "nothing"}”. Which branch comes next for ${name}?`, [`t${name.slice(0, i + 1)}`], `The next letter of ${name} is ${name[i]}. Follow that branch from where you are.`);
  f.shot(`Now type ${name}, one letter at a time, until only one word is left.`, show(""), 2, { facts: [["letters", 0], ["words left", words.length]], ask: step(0) });
  for (let i = 1; i <= name.length; i++) {
    f.tick();
    const p = name.slice(0, i), left = counts.get(p) ?? 0;
    if (left === 1) { f.shot(`After ${p} only one word is left. ${i} ${i === 1 ? "letter is" : "letters are"} enough.`, show(p, "", p), 4, { facts: [["letters", i], ["words left", 1]], result: i }); return f.steps; }
    f.shot(`${p} still fits ${left} words. ${i < name.length ? "Type another letter." : "And there are no letters left."}`, show(p), 3, { facts: [["letters", i], ["words left", left]], ask: i < name.length ? step(i) : undefined });
  }
  f.shot(`${name} is the beginning of another word, so it can never be the only one. The answer is -1.`, show(name), 5, { result: -1 });
  return f.steps;
}

export const wordEater: Battle = {
  slug: "word-eater", land: "trie-grove", name: "The Word Eater", title: "It leaves only first letters", art: "word-eater",
  defence: { name: "Thorns of Letters", shape: "web", colour: 0x9affe0 },
  story: ["In the deep grove, the Word Eater bites names off the trees. What's left is only how they begin.", "Isolde's name hangs among the others. The fewer letters you need to call it, the less the beast hears."],
  taunt: "Mmm, names! So many begin alike. Say yours, slowly, letter by letter...",
  goal: "Find how many letters it takes until only one name can be meant.",
  understand: {
    problem: "You type a name letter by letter. After how many letters is it the only word in the grove that still fits?",
    input: "words: each word written with digits, 1 for A up to 9 for I. target: the name, which is one of them", output: "The number of letters needed", limits: ["If other words fit even after the last letter, return -1.", "All words are different.", "Words can have up to 9 letters."],
    example: "Words CAB, CAD and BED: for BED one letter is enough. For CAB you need three.",
    asks: [pick("predict", "The words are HA and HAD. How many letters does HA need?", ["-1: HAD still fits", "2", "1"], "Even after both letters, HAD begins the same way. HA can never be the only one left.")],
  },
  sample: { list: [312, 314, 254, 3189, 25], target: 314 }, drill: { list: [812, 814, 95, 8145], target: 812 },
  plan: ["Start with an empty root", "Plant each word, and count the words on every branch", "Walk along the letters of the name", "More than one word here? Take the next letter", "Exactly one? Return the letters used", "Letters used up? Return -1"],
  run,
  look: ({ list }, path) => ({ items: row(list, { art: "leaf", y: 26, label: word, tone: seen(path), size: Math.min(1.1, pitch(list.length) / 8) }) }),
  why: "Words that begin alike share branches in a trie. If each branch knows how many words pass through it, one walk along the name shows when you're alone.",
  choose: pick("world", "What makes a trie good at questions about beginnings?", ["Words with the same beginning share one path", "It keeps the words sorted by length", "It stores each word only as a number"], "The path is the beginning. Everything below a branch starts with the same letters."),
  practice: [
    bug("The counts are wrong for words that share a beginning. Which line is wrong?", "for w in words:\n    node = root\n    for letter in w:\n        if letter not in node.next:\n            node.next[letter] = Node()\n            node.next[letter].count += 1\n        node = node.next[letter]", 6, "The count only grows when a branch is new. It must grow every time a word passes through, so it belongs outside the if."),
    order("Arrange planting one word.", ["Stand at the root", "Look for a branch with the next letter", "Grow it if it's missing", "Step onto it and add 1 to its count", "Go on with the next letter"], "You can only step onto a branch that exists, and every word that passes has to be counted."),
  ],
  task: code({
    fn: "lettersNeeded", params: ["words", "target"], gives: "count", title: "Whisper the name", brief: "Words are written with the digits 1 to 9 as letters, so 123 is the word 1, 2, 3. target is one of the words, and all words are different. Return how many of its letters are needed until no other word starts the same way, or -1 if that never happens.",
    limit: (n) => Math.max(20, n * 3), hints: ["Turn each number into text first, to get its letters.", "A map from each beginning to its count works like a trie: for 314, count 3, 31 and 314.", "Then go through the beginnings of target and return the first length whose count is 1."],
    tests: [["The grove", [312, 314, 254, 3189, 25], 3, 314], ["One letter is enough", [312, 314, 95], 1, 95], ["Hidden in another", [25, 254], -1, 25], ["The longer one", [25, 254], 3, 254], ["Alone", [777], 1, 777], ["Different lengths", [1, 21, 221, 2221], 2, 21], ["150 words", Array.from({ length: 150 }, (_, i) => Number([6561, 729, 81, 9, 1].map((k) => (Math.floor((i * 389) / k) % 9) + 1).join(""))), 3, 56182]],
    js: "function lettersNeeded(words, target) {\n  const counts = new Map();\n  for (let i = 0; i < words.length; i++) {\n    const word = String(words[i]);\n    for (let k = 1; k <= word.length; k++) {\n      const start = word.slice(0, k);\n      counts.set(start, (counts.get(start) ?? 0) + 1);\n    }\n  }\n  const name = String(target);\n  for (let k = 1; k <= name.length; k++) if (counts.get(name.slice(0, k)) === 1) return k;\n  return -1;\n}",
    py: "def lettersNeeded(words, target):\n    counts = {}\n    for number in words:\n        word = str(number)\n        for k in range(1, len(word) + 1):\n            counts[word[:k]] = counts.get(word[:k], 0) + 1\n    name = str(target)\n    for k in range(1, len(name) + 1):\n        if counts[name[:k]] == 1:\n            return k\n    return -1",
  }),
  ways: [
    { name: "Check all words again", how: "For every letter typed, scan the whole grove.", steps: (n) => n * 9, time: "O(n · letters) for each name", space: "O(1)" },
    { name: "Walk the trie", how: "Once it's planted, only follow the name.", steps: () => 9, time: "O(letters) for each name", space: "O(all letters)" },
  ],
  edge: pick("choice", "Which name can never be told apart?", ["One that is the beginning of another word", "One with only one letter", "The longest one"], "Its last letter is a stop on the way to a longer word. So at least two words always pass through."),
  costs: [pick("cost", "Once the trie is planted, how long does one lookup take?", ["As long as the name has letters", "As long as there are words", "Always one step"], "One step for each letter. A million words or ten make no difference."), pick("faster", "You only have to answer for one single name, once. Is a trie worth it?", ["Not really: planting costs as much as one scan", "Yes, always", "No, tries are never faster"], "Planting reads every letter of every word. It pays off when many names are looked up in the same grove.")],
  lines: { hit: ["Mmf! That letter was sour.", "You found the fork.", "Fewer... leave me fewer..."], miss: ["That branch belongs to somebody else's name.", "How many words still pass there?"], fail: "Crunch. Your spell bit the wrong word. See which ones it read.", beaten: "Isolde... with an I... I never read that far...", restored: "The thorns turn into leaves, and every name hangs in its place again." },
  concepts: ["Shared prefixes", "Building a trie", "Counting along a path", "Planting once, asking often"],
  revise: { concept: "first-letters", choice: "finish-the-word", steps: "first-letters", code: "finish-the-word", edge: "shared-trunk", cost: "faded-letters" },
};
