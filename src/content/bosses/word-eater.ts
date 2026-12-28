// Trie Grove: the Word Eater, who bites names short.
import { bug, order, pick } from "@/game/lessons/asks";
import { choice, click, film, pitch, row, seen, type Input, type Item, type Link, type Picture } from "@/game/battle/picture";
import { codeOf, lowOf, wordList } from "@/game/judge/nodes";
import { code } from "../missions/quests/make";
import type { Battle } from "./types";

const word = lowOf;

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
    input: "words: a list of words in small letters. name: one of these words", output: "The number of letters needed", limits: ["If other words fit even after the last letter, return -1.", "All words are different.", "Words can have up to 5 letters."],
    example: "Words cab, cad and bed: for bed one letter is enough. For cab you need three.",
    asks: [pick("predict", "The words are be and bed. How many letters does be need?", ["-1: bed still fits", "2", "1"], "Even after both letters, bed begins the same way. be can never be the only one left.")],
  },
  sample: { list: wordList("cab cad bed cave be"), target: codeOf("cad") }, drill: { list: wordList("hat ham ice hams"), target: codeOf("hat") },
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
    fn: "lettersNeeded", words: true, trie: "build", params: ["words", "name"], gives: "count", title: "Whisper the name", brief: "words is a list of strings in small letters, all different, and name is one of them. Return how many letters of name are needed until no other word starts the same way, or -1 if that never happens.",
    limit: (n) => Math.max(20, n * 3), hints: ["Plant every word in a trie. new TrieNode(), or TrieNode() in Python, makes a node.", "Add 1 to count at each node that a word steps onto.", "Then walk along name from the root, and return the letters used at the first node whose count is 1."],
    tests: [["The grove", wordList("cab cad bed cave be"), 3, codeOf("cad")], ["One letter is enough", wordList("cab cad ice"), 1, codeOf("ice")], ["Hidden in another", wordList("be bed"), -1, codeOf("be")], ["The longer one", wordList("be bed"), 3, codeOf("bed")], ["Alone", wordList("egg"), 1, codeOf("egg")], ["Different lengths", wordList("i at ash arch"), 2, codeOf("at")], ["150 words", Array.from({ length: 150 }, (_, i) => codeOf([6561, 729, 81, 9, 1].map((k) => "abcdefghi"[Math.floor((i * 389) / k) % 9]).join(""))), 3, codeOf("efahb")]],
    js: `function lettersNeeded(words, name) {
  const root = new TrieNode();
  for (let i = 0; i < words.length; i++) {
    let node = root;
    for (const letter of words[i]) {
      node = node.next[letter] ??= new TrieNode();
      node.count++;
    }
  }
  let node = root;
  for (let k = 0; k < name.length; k++) {
    node = node.next[name[k]];
    if (node.count === 1) return k + 1;
  }
  return -1;
}`,
    py: `def lettersNeeded(words, name):
    root = TrieNode()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = TrieNode()
            node = node.next[letter]
            node.count += 1
    node = root
    for k in range(len(name)):
        node = node.next[name[k]]
        if node.count == 1:
            return k + 1
    return -1`,
  }),
  ways: [
    { name: "Check all words again", how: "For every letter typed, scan the whole grove.", steps: (n) => n * 5, time: "O(n · letters) for each name", space: "O(1)" },
    { name: "Walk the trie", how: "Once it's planted, only follow the name.", steps: () => 5, time: "O(letters) for each name", space: "O(all letters)" },
  ],
  edge: pick("choice", "Which name can never be told apart?", ["One that is the beginning of another word", "One with only one letter", "The longest one"], "Its last letter is a stop on the way to a longer word. So at least two words always pass through."),
  costs: [pick("cost", "Once the trie is planted, how long does one lookup take?", ["As long as the name has letters", "As long as there are words", "Always one step"], "One step for each letter. A million words or ten make no difference."), pick("faster", "You only have to answer for one single name, once. Is a trie worth it?", ["Not really: planting costs as much as one scan", "Yes, always", "No, tries are never faster"], "Planting reads every letter of every word. It pays off when many names are looked up in the same grove.")],
  lines: { hit: ["Mmf! That letter was sour.", "You found the fork.", "Fewer... leave me fewer..."], miss: ["That branch belongs to somebody else's name.", "How many words still pass there?"], fail: "Crunch. Your spell bit the wrong word. See which ones it read.", beaten: "Isolde... with an I... I never read that far...", restored: "The thorns turn into leaves, and every name hangs in its place again." },
  concepts: ["Shared prefixes", "Building a trie", "Counting along a path", "Planting once, asking often"],
  revise: { concept: "first-letters", choice: "finish-the-word", steps: "first-letters", code: "finish-the-word", edge: "shared-trunk", cost: "faded-letters" },
};
