// The quests of Trie Grove. The code gets real words, and a TrieNode class or a trie that is planted already.
import { bag, chain, frame, grid, net, pile, row, tree, type Frame } from "@/game/lessons/frames";
import { bug, order, pick } from "@/game/lessons/asks";
import { codeOf, wordList } from "@/game/judge/nodes";
import { code, quest } from "./make";
import type { Mission } from "../types";

/** Many different words: every number becomes one, with a for 0 up to j for 9. */
const many = (count: number, start: number) => Array.from({ length: count }, (_, i) => codeOf([...String(start + i)].map((d) => "abcdefghij"[Number(d)]).join("")));
const words = net({ root: [50, 6], c: [28, 22], d: [76, 22], a: [28, 38], o: [76, 38], t: [16, 53], r: [40, 53], g: [76, 53] }, [["root", "c"], ["root", "d"], ["c", "a"], ["d", "o"], ["a", "t"], ["a", "r"], ["o", "g"]]);
const grove = (now: string[], good: string[] = [], hold: string[] = []) => ({ ...net({ root: [50, 6], c: [28, 22], d: [76, 22], a: [28, 38], o: [76, 38], t: [16, 53], r: [40, 53], g: [76, 53] }, [["root", "c"], ["root", "d"], ["c", "a"], ["d", "o"], ["a", "t"], ["a", "r"], ["o", "g"]], { now, good, hold }) });

export const TRIE_QUESTS: Mission[] = [
  quest("first-letters", "meadow", {
    tale: ["In the oldest grove, each branch is a letter, and a word is a walk from the root.", "The gardener wants to plant a list of names, and has only so many buds to grow new branches from.", "Work out how many branches the names need when equal beginnings share their wood.", "Each bud takes a century to grow. Order too few, and somebody's name is lost for good."],
    idea: ["Trie", "A tree of letters. Words that begin alike share the same path, and a mark shows where a word ends.", "Use it for many words with shared beginnings, or questions about prefixes.", "O(length) to add or find a word, however many words there are", "O(total letters) at worst", "A hash set finds whole words as fast, but knows nothing about beginnings. A sorted list finds prefixes in O(log n) steps, but adding to it is slow."],
    example: [
      frame("Plant CAT. Three new branches: C, A, T.", [grove([], ["c", "a", "t"], ["root"])]),
      frame("Now plant CAR.", [grove(["c", "a"], ["t"], ["root"])], ["How many new branches does it need?", ["1, only R", "3", "2"], "C and A are there already."]),
      frame("DOG shares nothing with them, so it needs three more: 7 in total for 9 letters.", [grove([], ["d", "o", "g"], ["root"])]),
      frame("To find CAR, walk C, A, R. Three steps, even in a grove of a million words.", [grove(["c", "a", "r"])]),
    ],
    asks: [
      pick("choice", "TEA is in a trie. Is TE in it as a word?", ["Only if the E is marked as the end of a word", "Yes, always", "No, never"], "The path exists either way. The mark tells a word from a mere beginning."),
      order("Plant a word in the right order.", ["Start at the root", "Take the next letter", "Create its branch if it's missing", "Move along that branch", "After the last letter, mark the end of the word"], "The middle three steps repeat for each letter."),
      pick("cost", "How long does it take to find a word of 6 letters among 10 million?", ["At most 6 steps", "About 23 steps", "10 million steps"], "One step per letter. The number of words doesn't matter."),
    ],
    twist: {
      story: "The names are planted. Now the gardener wants to hang a lantern wherever the way splits, so that nobody takes the wrong branch.",
      why: "The number of branches says nothing about where the way splits. You look at each node when the trie is finished, or at the moment when a node gets its second branch, and the root is a node too.",
      task: code({
        fn: "lanternsNeeded", words: true, trie: "build", params: ["words"], gives: "count", title: "Light the forks", brief: "words is a list of strings in small letters. Build a trie of them from TrieNode, and return how many of its nodes have two or more branches. The root counts too.",
        hints: ["When does a node become a fork?", "A third branch at the same node doesn't make a new fork.", "Count at the moment when you plant the second branch of a node, or walk through the finished trie."],
        tests: [["Three names", wordList("cat car dog"), 2], ["The same word twice", wordList("ivy ivy"), 0], ["One inside another", wordList("wind win"), 0], ["Three ways at once", wordList("ant bee cow"), 1], ["Nothing to plant", [], 0], ["100 names", many(100, 100), 11]],
        js: `function lanternsNeeded(words) {
  const root = new TrieNode();
  let forks = 0;
  for (let i = 0; i < words.length; i++) {
    let node = root;
    for (const letter of words[i]) {
      if (!node.next[letter]) {
        node.next[letter] = new TrieNode();
        if (Object.keys(node.next).length === 2) forks++;
      }
      node = node.next[letter];
    }
  }
  return forks;
}`,
        py: `def lanternsNeeded(words):
    root = TrieNode()
    forks = 0
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = TrieNode()
                if len(node.next) == 2:
                    forks += 1
            node = node.next[letter]
    return forks`,
      }),
    },
    task: code({
      fn: "countBranches", words: true, trie: "build", params: ["words"], gives: "count", title: "Order the buds", brief: "words is a list of strings in small letters. Build a trie of them from TrieNode, and return how many branches it needs, without counting the root.",
      hints: ["Walk each word from the root, letter by letter. next holds the branches of a node.", "Count 1 every time you have to create a branch."],
      tests: [["Three names", wordList("cat car dog"), 7], ["The same word twice", wordList("ivy ivy"), 3], ["One inside another", wordList("wind win"), 4], ["Nothing to plant", [], 0], ["Nothing shared", wordList("ant bee cow"), 9], ["100 names", many(100, 100), 111]],
      js: `function countBranches(words) {
  const root = new TrieNode();
  let branches = 0;
  for (let i = 0; i < words.length; i++) {
    let node = root;
    for (const letter of words[i]) {
      if (!node.next[letter]) {
        node.next[letter] = new TrieNode();
        branches++;
      }
      node = node.next[letter];
    }
  }
  return branches;
}`,
      py: `def countBranches(words):
    root = TrieNode()
    branches = 0
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = TrieNode()
                branches += 1
            node = node.next[letter]
    return branches`,
    }),
  }),
  quest("finish-the-word", "meadow", {
    tale: ["Say the start of a word, and the grove finishes it for you with every name it knows.", "Lately it answers slowly, because it compares your letters with every name ever planted.", "Count how many names continue a given beginning.", "A child is lost in the grove and can only say the first letters of the way home."],
    idea: ["Prefix search", "Walk down the letters of the beginning. Every word below that point continues it.", "Use it for suggestions as you type, phone books, or grouping by beginning.", "O(prefix length) if each branch stores its count", "O(total letters)", "Checking every word costs O(n × length) per question. That's fine once, but not for a million questions as people type."],
    example: [
      frame("The grove knows CAT, CAR and DOG. You say CA.", [words]),
      frame("Walk to C, then A.", [grove(["a"], [], ["root", "c"])], ["Where are the matching words?", ["Everywhere below A", "Everywhere below the root", "Only at A"], "Each path through this A begins with CA."]),
      frame("Below A lie T and R, so CAT and CAR match.", [grove([], ["t", "r"], ["c", "a"])]),
      frame("If each branch stores how many words pass through it, A already says 2, with no need to look below.", [net({ root: [50, 6], c: [28, 22], d: [76, 22], a: [28, 38], o: [76, 38] }, [["root", "c"], ["root", "d"], ["c", "a"], ["d", "o"]], { good: ["a"], tags: { root: 3, c: 2, a: 2, d: 1, o: 1 } })]),
    ],
    asks: [
      pick("choice", "The words are to, tea, ted and ten. How many begin with te?", ["3", "4", "1"], "tea, ted and ten."),
      pick("faster", "A search box asks for suggestions at every key press. How do you avoid starting again from the root?", ["Stay at the current branch and move one letter further", "Sort the words at each key press", "Build a new trie"], "Each new letter is a single step down."),
      bug("Counts for each branch are wrong. Which line is in the wrong place?", "node = root\nfor letter in word:\n    if letter not in node.next:\n        node.next[letter] = Node()\n        node.next[letter].count += 1\n    node = node.next[letter]", 5, "It counts only when a branch is new. Every word that passes has to add 1, so the line belongs outside the if."),
    ],
    twist: {
      story: "Travellers keep mistyping. The grove shall blink at the very first letter that leads nowhere, so it has to know how far a word can be followed.",
      why: "Falling off the trie used to mean 0. Now that place is the answer: you return how many letters worked before the branch was missing. How many names pass there doesn't matter.",
      task: code({
        fn: "lettersThatFit", words: true, trie: "build", params: ["words", "typed"], gives: "count", title: "How far does it lead?", brief: "words is a list of strings and typed is a string, all in small letters. Letter by letter, typed is followed through the trie of the words. Return how many letters can be followed before there is no branch any more.",
        hints: ["Build the trie as before, but you can leave out the counts.", "Follow the branches with typed. What do you know when one is missing?", "If no branch is missing, the answer is the length of typed."],
        tests: [["Wrong at the end", wordList("cat car dog"), 2, codeOf("cab")], ["All of it", wordList("cat car dog"), 3, codeOf("dog")], ["Longer than the word", wordList("to top"), 3, codeOf("topic")], ["Wrong at once", wordList("cat"), 0, codeOf("dog")], ["No words", [], 0, codeOf("cat")], ["400 names", many(400, 1111), 3, codeOf("bccz")]],
        js: `function lettersThatFit(words, typed) {
  const root = new TrieNode();
  for (let i = 0; i < words.length; i++) {
    let node = root;
    for (const letter of words[i]) node = node.next[letter] ??= new TrieNode();
  }
  let node = root, fit = 0;
  for (const letter of typed) {
    node = node.next[letter];
    if (!node) break;
    fit++;
  }
  return fit;
}`,
        py: `def lettersThatFit(words, typed):
    root = TrieNode()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = TrieNode()
            node = node.next[letter]
    node, fit = root, 0
    for letter in typed:
        if letter not in node.next:
            break
        node = node.next[letter]
        fit += 1
    return fit`,
      }),
    },
    task: code({
      fn: "countNames", words: true, trie: "build", params: ["words", "start"], gives: "count", title: "Finish the sentence", brief: "words is a list of strings and start is a string, all in small letters. Return how many of the words begin with start. A word begins with itself.",
      hints: ["Compare the first letters of each word with start.", "Or build a trie from TrieNode. Add 1 to count at each branch a word passes, then walk along start."],
      tests: [["Two of three", wordList("cat car dog"), 2, codeOf("ca")], ["The word itself", wordList("to top cat"), 2, codeOf("to")], ["Nobody", wordList("cat"), 0, codeOf("dog")], ["Too short to match", wordList("c ca"), 0, codeOf("cat")], ["Planted twice", wordList("oak oak elm"), 2, codeOf("o")], ["400 names", many(400, 1111), 100, codeOf("bc")]],
      js: `function countNames(words, start) {
  const root = new TrieNode();
  for (let i = 0; i < words.length; i++) {
    let node = root;
    for (const letter of words[i]) {
      node = node.next[letter] ??= new TrieNode();
      node.count++;
    }
  }
  let node = root;
  for (const letter of start) {
    node = node.next[letter];
    if (!node) return 0;
  }
  return node.count;
}`,
      py: `def countNames(words, start):
    root = TrieNode()
    for word in words:
        node = root
        for letter in word:
            if letter not in node.next:
                node.next[letter] = TrieNode()
            node = node.next[letter]
            node.count += 1
    node = root
    for letter in start:
        node = node.next.get(letter)
        if node is None:
            return 0
    return node.count`,
    }),
  }),
  quest("shared-trunk", "meadow", {
    tale: ["A family of names grows from a single trunk before it splits into branches.", "The carver wants to engrave the shared part once, but must not carve a letter that isn't in every name.", "Find how many letters all the names share at the start.", "Old wood can be carved only once. One letter too many, and a whole family has the wrong name."],
    idea: ["Longest common prefix", "Follow the trie from the root as long as there's exactly one branch and no word ends.", "Use it to find the shared start of paths, names or addresses.", "O(total letters)", "O(1) by comparing letters directly, O(total letters) with a trie", "For a single question, comparing the names letter by letter is simpler. The trie wins if names keep being added and you ask again."],
    example: [
      frame("The names are TREE, TRAY and TRIM.", [grid("Names", [[..."TREE"], [..."TRAY"], [..."TRIM"]])]),
      frame("Every name begins with T.", [grid("Names", [[..."TREE"], [..."TRAY"], [..."TRIM"]], { good: [[0, 0], [1, 0], [2, 0]] })]),
      frame("The second letter is R in all of them. Now the third.", [grid("Names", [[..."TREE"], [..."TRAY"], [..."TRIM"]], { good: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], now: [[0, 2], [1, 2], [2, 2]] })], ["E, A and I. What now?", ["Stop: the shared part is TR", "Skip this letter and go on"], "A prefix can't have a gap."]),
      frame("In a trie, this is the point where the trunk splits.", [net({ root: [50, 6], T: [50, 22], R: [50, 38], E: [24, 53], A: [50, 53], I: [76, 53] }, [["root", "T"], ["T", "R"], ["R", "E"], ["R", "A"], ["R", "I"]], { good: ["T", "R"] })]),
    ],
    asks: [
      pick("choice", "What is the longest common prefix of car, cart and care?", ["car", "ca", "cart"], "car ends there, so nothing longer can be shared by all."),
      pick("predict", "What does this print?", ["fl", "flo", "f"], "zip compares letter by letter and stops at the first difference.", "out = \"\"\nfor letters in zip(\"flower\", \"flow\", \"flight\"):\n    if len(set(letters)) > 1:\n        break\n    out += letters[0]\nprint(out)"),
      pick("choice", "The names are sorted. Which two do you have to compare?", ["The first and the last", "The first two", "All of them"], "In sorted order, the first and last differ the most. Whatever they share, all share."),
    ],
    twist: {
      story: "The family has split up. The carver now looks for the two names that are closest to each other, and wants to carve only what those two share.",
      why: "Not all names have to agree now, just the best two. Sorting puts names with the same beginning side by side, so comparing neighbours is enough and you don't have to try every pair.",
      time: "O(n log n) comparisons of words", space: "O(n) for the sorted names",
      task: code({
        fn: "closestNames", words: true, params: ["words"], gives: "count", title: "The two closest names", brief: "words is a list of strings in small letters. Return the largest number of letters that any two of them share at the start. The same word twice shares all of its letters. With fewer than two words, return 0.",
        hints: ["Comparing every pair is slow. In which order would close names stand side by side?", "In a sorted list, the best partner of a name is one of its neighbours.", "Compare two neighbours letter by letter, and stop where one of them ends."],
        tests: [["A family", wordList("tree oak trim elm tray"), 2], ["Nothing shared", wordList("oak elm"), 0], ["The same name twice", wordList("ash oak ash"), 3], ["One inside another", wordList("ashes elm ash"), 3], ["One name", wordList("ash"), 0], ["No names", [], 0], ["100 names", many(100, 7700), 3]],
        js: `function closestNames(words) {
  const sorted = [...words].sort();
  let best = 0;
  for (let i = 1; i < sorted.length; i++) {
    const a = sorted[i - 1], b = sorted[i];
    let k = 0;
    while (k < a.length && a[k] === b[k]) k++;
    best = Math.max(best, k);
  }
  return best;
}`,
        py: `def closestNames(words):
    names = sorted(words)
    best = 0
    for a, b in zip(names, names[1:]):
        k = 0
        while k < min(len(a), len(b)) and a[k] == b[k]:
            k += 1
        best = max(best, k)
    return best`,
      }),
    },
    task: code({
      fn: "sharedLetters", words: true, params: ["words"], gives: "count", title: "Carve the trunk", brief: "words is a list of strings in small letters. Return how many letters all of them share at the start. There is always at least one word.",
      hints: ["Start with the first word as the shared part.", "For each other word, shorten the shared part until the word begins with it."],
      tests: [["A family", wordList("tree tray trim"), 2], ["Nothing shared", wordList("oak elm"), 0], ["One name", wordList("ash"), 3], ["One inside another", wordList("ash ashes"), 3], ["The last one is different", wordList("star start arts"), 0], ["100 names", many(100, 7700), 2]],
      js: `function sharedLetters(words) {
  let shared = words[0];
  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    while (!word.startsWith(shared)) shared = shared.slice(0, -1);
  }
  return shared.length;
}`,
      py: `def sharedLetters(words):
    shared = words[0]
    for i in range(1, len(words)):
        word = words[i]
        while not word.startswith(shared):
            shared = shared[:-1]
    return len(shared)`,
    }),
  }),
  quest("faded-letters", "meadow", {
    tale: ["Rain has washed some letters off Isolde's carving. What's left reads C, a blank, T.", "Filling in every possible letter and searching each time takes too long, and some words have several blanks.", "Search the grove for words that fit a pattern with missing letters.", "One of those words opens the hidden hollow, and a wrong word shuts it for a hundred years."],
    idea: ["Wildcard search", "Follow the letter you know. At a blank, try every branch that really exists.", "Use it for crosswords, damaged texts, or searching with unknown letters.", "O(length) without blanks, up to O(all branches) with many", "O(length) for the recursion", "Trying all 26 letters for each blank gives 26 to the power of the blanks. The trie follows only branches that lead to real words."],
    example: [
      frame("The pattern is C ? T. Follow C.", [grove(["c"], [], ["root"])]),
      frame("The next letter is a blank.", [grove(["c"], [], ["root"])], ["Which branches do you try?", ["All that exist below C", "All 26 letters", "None"], "Only A exists here, so one try is enough."]),
      frame("Go to A, then look for T. It's there and ends a word: CAT fits.", [grove([], ["c", "a", "t"], ["root"])]),
      frame("For ? O ?, the D and C branches are both tried, but C has no O. Only DOG is left.", [grove([], ["d", "o", "g"], ["root", "c"])]),
    ],
    asks: [
      pick("choice", "The words are bat, bit, bot and bad. How many fit b?t?", ["3", "4", "1"], "bad ends in d."),
      order("Put the search at one node in order.", ["If the pattern is used up, answer whether a word ends here", "Read the next letter of the pattern", "If it's a blank, search all branches", "Otherwise search only the branch with that letter"], "The base case comes first, as in every recursion."),
      pick("cost", "Which pattern takes the most work?", ["????", "c?t?", "cat?"], "A blank at the start opens all branches at once. Early known letters cut off most of the tree."),
      pick("world", "Where else does this search help?", ["Crossword puzzles", "Adding up a bill", "Sorting photos by date"], "You know some letters and the length, and want every word that fits."),
    ],
    twist: {
      story: "These letters haven't faded, but the carver was in a hurry. In each word he may have cut one wrong letter, and nobody knows where.",
      why: "A blank told you where to branch out. Now it could be anywhere, so you try every branch at every place and carry along if the one mistake has been used up.",
      time: "O(length² × letters): one wrong letter at each place, then a straight path",
      task: code({
        fn: "countNearly", words: true, trie: "root", params: ["root", "carved"], gives: "count", title: "Allow one wrong letter", brief: "You get the root of a trie in which all words are planted. At each node, next holds its branches, and ends says how many words end there. carved is a string. Return how many words have the same length as carved and differ from it in at most one letter.",
        hints: ["What does a call have to know besides the node and the place in the word?", "A branch with the right letter is free. Every other branch costs the one mistake.", "Stop as soon as a second mistake would be needed."],
        tests: [["Two are close", wordList("cat dog car"), 2, codeOf("cat")], ["One letter off", wordList("cat dog cot"), 2, codeOf("cut")], ["Two letters off", wordList("oak elm"), 0, codeOf("ash")], ["Too short and too long", wordList("to tops top"), 1, codeOf("tip")], ["The first letter is wrong", wordList("cat bat hat"), 3, codeOf("rat")], ["100 names", many(100, 100), 19, codeOf("bcd")]],
        js: `function countNearly(root, carved) {
  const near = (node, k, wrong) => {
    if (k === carved.length) return node.ends;
    let sum = 0;
    for (const [letter, child] of Object.entries(node.next)) {
      const now = wrong + (letter === carved[k] ? 0 : 1);
      if (now <= 1) sum += near(child, k + 1, now);
    }
    return sum;
  };
  return near(root, 0, 0);
}`,
        py: `def countNearly(root, carved):
    def near(node, k, wrong):
        if k == len(carved):
            return node.ends
        total = 0
        for letter, child in node.next.items():
            now = wrong + (letter != carved[k])
            if now <= 1:
                total += near(child, k + 1, now)
        return total

    return near(root, 0, 0)`,
      }),
    },
    task: code({
      fn: "countFits", words: true, trie: "root", params: ["root", "pattern"], gives: "count", title: "Read the faded carving", brief: "You get the root of a trie in which all words are planted. At each node, next holds its branches, and ends says how many words end there. pattern is a string in which each ? is a faded letter that could be anything. Return how many words fit it. A word has to have the same length.",
      hints: ["Write a helper that takes a node and a position in the pattern. When the pattern is used up, the answer is ends.", "At a ?, search every branch in next and add up the results. Otherwise search one branch."],
      tests: [["Two fit", wordList("cat cut car"), 2, codeOf("c?t")], ["No blank", wordList("oak elm oak"), 2, codeOf("oak")], ["Too short and too long", wordList("to tone ton"), 1, codeOf("to?")], ["Only the first letter is left", wordList("ant bee ash"), 2, codeOf("a??")], ["The first letter has faded", wordList("cat bat bad"), 2, codeOf("?at")], ["Nothing fits", wordList("ivy iris"), 0, codeOf("f?r")], ["No words", [], 0, codeOf("a?")], ["200 words", many(200, 1000), 20, codeOf("b?c?")]],
      js: `function countFits(root, pattern) {
  const fits = (node, k) => {
    if (!node) return 0;
    if (k === pattern.length) return node.ends;
    if (pattern[k] !== "?") return fits(node.next[pattern[k]], k + 1);
    let sum = 0;
    for (const child of Object.values(node.next)) sum += fits(child, k + 1);
    return sum;
  };
  return fits(root, 0);
}`,
      py: `def countFits(root, pattern):
    def fits(node, k):
        if node is None:
            return 0
        if k == len(pattern):
            return node.ends
        if pattern[k] != "?":
            return fits(node.next.get(pattern[k]), k + 1)
        return sum(fits(child, k + 1) for child in node.next.values())

    return fits(root, 0)`,
    }),
  }),
  quest("opposite-twins", "meadow", {
    tale: ["In the deep grove, there are only two kinds of leaves, light and dark. Every trunk is a row of them.", "The Letter Seal opens for the two trunks that differ the most, and there are thousands of trunks.", "Find the pair whose difference, by XOR, is the largest.", "The hollow accepts a single pair. Any other, and the grove closes until the next eclipse."],
    idea: ["A trie of bits", "Store each number as a path of bits, highest first. For each number, walk down and take the opposite bit when you can.", "Use it for the largest or closest XOR, and for finding network routes by address prefix.", "O(n × b) for numbers with b bits", "O(n × b)", "Comparing all pairs is O(n²). The trie works because one higher bit is worth more than all lower bits together."],
    example: [
      frame("The numbers are 5 (101), 2 (010) and 4 (100). Paths go from the highest bit to the lowest.", [tree(["", "0", "1", null, "1", "0", null, null, null, "0", null, "0", "1", null, null])]),
      frame("Take 5, which is 101. Its first bit is 1.", [tree(["", "0", "1", null, "1", "0", null, null, null, "0", null, "0", "1", null, null], { hold: [2, 5, 12] })], ["Which branch do you want?", ["0, the opposite", "1, the same"], "Opposite bits give a 1 in the XOR, and the first bit is worth the most."]),
      frame("Then want 1, and then 0. Both exist, so you arrive at 010, which is 2.", [tree(["", "0", "1", null, "1", "0", null, null, null, "0", null, "0", "1", null, null], { good: [1, 4, 9] })]),
      frame("5 XOR 2 = 111, which is 7. It can't get any bigger with 3 bits.", [bag("Pair", ["101", "010", "111"], { good: [2] })]),
    ],
    asks: [
      pick("predict", "What does this print?", ["6", "2", "7"], "101 and 011 differ in the first two bits: 110.", "print(5 ^ 3)"),
      pick("choice", "Why start at the highest bit?", ["Winning it outweighs all lower bits together", "It changes the fastest", "Computers store it first"], "1000 is bigger than 0111."),
      pick("choice", "The opposite branch doesn't exist. What do you do?", ["Follow the same bit, which adds 0 there", "Give up on this number", "Start again at the root"], "You lose that bit, but may still win lower ones."),
    ],
    twist: {
      story: "The next lock wants the opposite: not the two trunks that differ the most, but the two that are most alike.",
      why: "In the trie you now follow the same bit whenever you can. And the order of the steps matters: search first and plant afterwards, or every trunk finds itself with a difference of 0.",
      task: code({
        fn: "mostAlike", params: ["trunks"], gives: "amount", title: "The two most alike", brief: "Return the smallest XOR of any two trunks, or 0 if there are fewer than two. Two equal trunks have an XOR of 0. All values are from 0 to 1023, which is 10 bits.",
        hints: ["At each bit, which branch keeps the XOR small?", "If a trunk is planted before you search with it, what does it find?", "The first trunk has nobody to compare with. Plant it and go on."],
        tests: [["Three trunks", [5, 2, 4], 1], ["Equal trunks", [9, 3, 9], 0], ["Only one", [8], 0], ["Far apart", [0, 1023, 512], 511], ["No trunks", [], 0], ["300 even trunks", { n: 300, start: 0, step: 2 }, 2]],
        js: `function mostAlike(trunks) {
  const root = {};
  let best = Infinity;
  for (let i = 0; i < trunks.length; i++) {
    const trunk = trunks[i];
    if (i > 0) {
      let node = root, value = 0;
      for (let b = 9; b >= 0; b--) {
        const bit = (trunk >> b) & 1;
        if (node[bit]) node = node[bit];
        else {
          value += 1 << b;
          node = node[1 - bit];
        }
      }
      best = Math.min(best, value);
    }
    let node = root;
    for (let b = 9; b >= 0; b--) node = node[(trunk >> b) & 1] ??= {};
  }
  return best === Infinity ? 0 : best;
}`,
        py: `def mostAlike(trunks):
    root = {}
    best = None
    for trunk in trunks:
        if root:
            node, value = root, 0
            for b in range(9, -1, -1):
                bit = trunk >> b & 1
                if bit in node:
                    node = node[bit]
                else:
                    value += 1 << b
                    node = node[1 - bit]
            best = value if best is None else min(best, value)
        node = root
        for b in range(9, -1, -1):
            node = node.setdefault(trunk >> b & 1, {})
    return best or 0`,
      }),
    },
    task: code({
      fn: "mostOpposite", params: ["trunks"], gives: "amount", title: "Find the opposite twins", brief: "Return the largest XOR of any two trunks, or 0 if there are fewer than two. All values are from 0 to 1023, which is 10 bits.",
      hints: ["Put each number into a trie of 10 bits, from bit 9 to bit 0.", "For each number, walk the trie. If the opposite bit exists, take it and add that bit's value."],
      tests: [["Three trunks", [5, 2, 4], 7], ["Equal trunks", [9, 9], 0], ["Only one", [8], 0], ["Far apart", [0, 1023, 512], 1023], ["300 trunks", { n: 300, start: 0, step: 1 }, 511]],
      js: `function mostOpposite(trunks) {
  const root = {};
  let best = 0;
  for (let i = 0; i < trunks.length; i++) {
    const trunk = trunks[i];
    let node = root;
    for (let b = 9; b >= 0; b--) node = node[(trunk >> b) & 1] ??= {};
    let other = root, value = 0;
    for (let b = 9; b >= 0; b--) {
      const bit = (trunk >> b) & 1;
      if (other[1 - bit]) {
        value += 1 << b;
        other = other[1 - bit];
      } else other = other[bit];
    }
    best = Math.max(best, value);
  }
  return best;
}`,
      py: `def mostOpposite(trunks):
    root = {}
    best = 0
    for trunk in trunks:
        node = root
        for b in range(9, -1, -1):
            node = node.setdefault((trunk >> b) & 1, {})
        other, value = root, 0
        for b in range(9, -1, -1):
            bit = (trunk >> b) & 1
            if 1 - bit in other:
                value += 1 << b
                other = other[1 - bit]
            else:
                other = other[bit]
        best = max(best, value)
    return best`,
    }),
  }),
];
