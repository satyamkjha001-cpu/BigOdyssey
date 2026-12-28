// The four languages and the code each one starts with.
import { givesNode, givesWords, onNodes } from "./nodes";
import type { Task } from "./types";

/** In the order the menu shows them. */
export const LANGUAGES = ["python", "java", "cpp", "javascript"] as const;
export type Language = (typeof LANGUAGES)[number];
/** Python, Java and C++ need the runner on the player's own computer. A public site offers only what the browser runs by itself. */
export const playable = (env = process.env.NODE_ENV): readonly Language[] => (env === "production" ? ["javascript"] : LANGUAGES);
/** The names people read. */
export const LANGUAGE_NAMES: Record<Language, string> = { python: "Python", java: "Java", cpp: "C++", javascript: "JavaScript" };

/** How to read the row in each language. Java can't use square brackets on it. */
export const READING: Record<Language, (row: string) => string> = {
  python: (r) => `Read with ${r}[i]. Its size is len(${r}).`,
  java: (r) => `Read with ${r}.get(i). Its size is ${r}.length().`,
  cpp: (r) => `Read with ${r}[i]. Its size is ${r}.size().`,
  javascript: (r) => `Read with ${r}[i]. Its size is ${r}.length.`,
};

/** The same for a string. */
const LETTERS: Record<Language, (text: string) => string> = {
  python: (t) => `Read a letter with ${t}[i]. The length is len(${t}).`,
  java: (t) => `Read a letter with ${t}.charAt(i). The length is ${t}.length().`,
  cpp: (t) => `Read a letter with ${t}[i]. The length is ${t}.size().`,
  javascript: (t) => `Read a letter with ${t}[i]. The length is ${t}.length.`,
};

/** How to read a tree in each language, with the class as the player may imagine it. Java reads through methods, so that every look can be counted. */
export const NODE: Record<Language, { read: (root: string) => string; made: (value: string) => string }> = {
  python: { read: (r) => `Read with ${r}.value, ${r}.left and ${r}.right. A missing child is None.`, made: (v) => `class TreeNode:\n    value: ${v}\n    left: TreeNode | None\n    right: TreeNode | None` },
  java: { read: (r) => `Read with ${r}.value(), ${r}.left() and ${r}.right(). A missing child is null.`, made: (v) => `class TreeNode {\n    ${v} value();\n    TreeNode left();\n    TreeNode right();\n}` },
  cpp: { read: (r) => `Read with ${r}->value, ${r}->left and ${r}->right. A missing child is nullptr.`, made: (v) => `struct TreeNode {\n    ${v} value;\n    TreeNode* left;\n    TreeNode* right;\n};` },
  javascript: { read: (r) => `Read with ${r}.value, ${r}.left and ${r}.right. A missing child is null.`, made: (v) => `class TreeNode {\n  value; // ${v}\n  left;  // TreeNode or null\n  right; // TreeNode or null\n}` },
};
/** The same for a linked list, whose links may be turned. */
export const STONE: Record<Language, { read: (head: string) => string; made: string }> = {
  python: { read: (h) => `Read with ${h}.value and ${h}.next, and turn a link with ${h}.next = other. After the last node comes None.`, made: "class ListNode:\n    value: int\n    next: ListNode | None" },
  java: { read: (h) => `Read with ${h}.value() and ${h}.next(), and turn a link with ${h}.setNext(other). After the last node comes null.`, made: "class ListNode {\n    int value();\n    ListNode next();\n    void setNext(ListNode next);\n}" },
  cpp: { read: (h) => `Read with ${h}->value and ${h}->next, and turn a link with ${h}->next = other. After the last node comes nullptr.`, made: "struct ListNode {\n    int value;\n    ListNode* next;\n};" },
  javascript: { read: (h) => `Read with ${h}.value and ${h}.next, and turn a link with ${h}.next = other. After the last node comes null.`, made: "class ListNode {\n  value; // number\n  next;  // ListNode or null\n}" },
};
/** A trie: built by the player, or planted already. Java and C++ read a planted one like the other nodes, so that every look can be counted. */
export const TRIE: Record<"build" | "root", Record<Language, { read: (root: string) => string; made: string }>> = {
  build: {
    python: { read: () => "TrieNode() makes an empty node.", made: "class TrieNode:\n    next: dict[str, TrieNode]  # empty at first\n    count: int = 0\n    ends: int = 0" },
    java: { read: () => "new TrieNode() makes an empty node.", made: "class TrieNode {\n    Map<Character, TrieNode> next; // empty at first\n    int count = 0;\n    int ends = 0;\n}" },
    cpp: { read: () => "new TrieNode() makes an empty node.", made: "struct TrieNode {\n    map<char, TrieNode*> next; // empty at first\n    int count = 0;\n    int ends = 0;\n};" },
    javascript: { read: () => "new TrieNode() makes an empty node.", made: "class TrieNode {\n  next = {};  // letter to TrieNode\n  count = 0;\n  ends = 0;\n}" },
  },
  root: {
    python: { read: (r) => `Read with ${r}.next.get(letter), ${r}.count and ${r}.ends. A missing branch is None.`, made: "class TrieNode:\n    next: dict[str, TrieNode]\n    count: int  # words that pass here\n    ends: int   # words that end here" },
    java: { read: (r) => `Read with ${r}.next().get(letter), ${r}.count() and ${r}.ends(). A missing branch is null.`, made: "class TrieNode {\n    Map<Character, TrieNode> next();\n    int count(); // words that pass here\n    int ends();  // words that end here\n}" },
    cpp: { read: (r) => `Read with ${r}->next[letter], ${r}->count and ${r}->ends. A missing branch is nullptr.`, made: "struct TrieNode {\n    map<char, TrieNode*> next;\n    int count; // words that pass here\n    int ends;  // words that end here\n};" },
    javascript: { read: (r) => `Read with ${r}.next[letter], ${r}.count and ${r}.ends. A missing branch is undefined.`, made: "class TrieNode {\n  next;  // letter to TrieNode\n  count; // words that pass here\n  ends;  // words that end here\n}" },
  },
};
/** Lists of neighbours, or the list of roads to make them from. With a price, each entry is a pair. */
const GRAPH: Record<"near" | "roads" | "priced", Record<Language, (all: string) => string>> = {
  near: {
    python: (r) => `Open a list with ${r}[i]. There are len(${r}) lists.`,
    java: (r) => `Open a list with ${r}.get(i). There are ${r}.size() lists.`,
    cpp: (r) => `Graph works like a vector<vector<int>>. Open a list with ${r}[i]. There are ${r}.size() lists.`,
    javascript: (r) => `Open a list with ${r}[i]. There are ${r}.length lists.`,
  },
  roads: {
    python: (r) => `Read a road with a, b = ${r}[i]. There are len(${r}) roads.`,
    java: (r) => `Read a road with ${r}.get(i). Its towns are at [0] and [1]. There are ${r}.length() roads.`,
    cpp: (r) => `Read a road with auto [a, b] = ${r}[i]. There are ${r}.size() roads.`,
    javascript: (r) => `Read a road with const [a, b] = ${r}[i]. There are ${r}.length roads.`,
  },
  priced: {
    python: (r) => `Go through a list with for town, price in ${r}[i]. There are len(${r}) lists.`,
    java: (r) => `Go through a list with for (int[] road : ${r}.get(i)). road[0] is the town and road[1] the price. There are ${r}.size() lists.`,
    cpp: (r) => `Graph works like a vector<vector<pair<int, int>>>. Go through a list with for (auto [town, price] : ${r}[i]). There are ${r}.size() lists.`,
    javascript: (r) => `Go through a list with for (const [town, price] of ${r}[i]). There are ${r}.length lists.`,
  },
};
const TEXT: Record<Language, string> = { python: "str", java: "String", cpp: "string", javascript: "string" };
const WHOLE: Record<Language, string> = { python: "int", java: "int", cpp: "int", javascript: "number" };
/** How to get the number out of a string such as "12". */
const DIGITS: Record<Language, string> = { python: 'int("12") gives the number 12.', java: 'Integer.parseInt("12") gives the number 12. Compare strings with equals.', cpp: 'stoi("12") gives the number 12.', javascript: 'Number("12") gives the number 12.' };
/** What stands beside the editor about the first input. */
export const readingOf = (task: Task, l: Language) => (task.graph ? GRAPH[task.priced ? "priced" : task.graph][l](task.params[0]) : task.trie === "root" ? TRIE.root[l].read(task.params[0]) : task.trie ? `${READING[l](task.params[0])} ${TRIE.build[l].read("")}` : task.text ? LETTERS[l](task.params[0]) : task.chain ? STONE[l].read(task.params[0]) : task.tree ? NODE[l].read(task.params[0]) : `${READING[l](task.params[0])}${task.words && task.signs ? ` ${DIGITS[l]}` : ""}`);
export const nodeClass = (task: Task, l: Language) => (task.trie ? TRIE[task.trie][l].made : task.chain ? STONE[l].made : NODE[l].made((task.words ? TEXT : WHOLE)[l]));

/** Starters that hold more than an empty function. */
const SPECIAL: Record<string, Partial<Record<Language, string>>> = {
  findTreasure: {
    python: "def findTreasure(stones, target):\n    # Visit every index, starting at 0.\n    pass\n",
    java: "static int findTreasure(Row stones, int target) {\n    // Visit every index, starting at 0.\n\n}\n",
    cpp: "int findTreasure(Row& stones, int target) {\n    // Visit every index, starting at 0.\n\n}\n",
  },
  tallest: {
    python: "def tallest(towers):\n    best = towers[0]\n    # Compare every other tower with best.\n\n    return best\n",
    java: "static int tallest(Row towers) {\n    int best = towers.get(0);\n    // Compare every other tower with best.\n\n    return best;\n}\n",
    cpp: "int tallest(Row& towers) {\n    int best = towers[0];\n    // Compare every other tower with best.\n\n    return best;\n}\n",
  },
  findScroll: {
    python: "def findScroll(tombs, target):\n    # This checks one by one. How far does it get?\n    for i in range(len(tombs)):\n        if tombs[i] == target:\n            return i\n    return -1\n",
    java: "static int findScroll(Row tombs, int target) {\n    // This checks one by one. How far does it get?\n    for (int i = 0; i < tombs.length(); i++) {\n        if (tombs.get(i) == target) return i;\n    }\n    return -1;\n}\n",
    cpp: "int findScroll(Row& tombs, int target) {\n    // This checks one by one. How far does it get?\n    for (int i = 0; i < tombs.size(); i++) {\n        if (tombs[i] == target) return i;\n    }\n    return -1;\n}\n",
  },
};

/** Where a player's draft is kept. Tasks that moved from numbers to nodes, strings, words or roads start afresh, because the old drafts can't work any more. */
/** The rounds of a level in which the player writes code. */
export type CodeRound = "code" | "twist" | "boss";
export const draftKey = (task: Task, level: string, stage: CodeRound, language: Language) => `big-odyssey-code:${level}:${stage}${onNodes(task) ? ":nodes" : task.text ? ":text" : task.words ? ":words" : task.graph ? ":roads" : ""}:${language}`;

/** The code a player starts from: a special starter if there is one, otherwise an empty function. */
export function starterFor(task: Task, language: Language): string {
  if (language === "javascript") return task.starter;
  const special = SPECIAL[task.fn]?.[language];
  if (special) return special;
  const [row, ...rest] = task.params;
  if (language === "python") return `def ${task.fn}(${task.params.join(", ")}):\n    pass\n`;
  const node = (name: string) => (language === "java" ? name : `${name}*`);
  const first = task.text ? TEXT[language] : task.chain ? node("ListNode") : task.tree ? node("TreeNode") : task.trie === "root" ? node("TrieNode") : task.graph === "near" ? (language === "java" ? `List<List<${task.priced ? "int[]" : "Integer"}>>` : "Graph&") : language === "java" ? "Row" : "Row&", kind = task.words || task.phrase ? TEXT[language] : "int";
  const inputs = [`${first} ${row}`, ...rest.map((p) => `${kind} ${p}`)].join(", ");
  return `${language === "java" ? "static " : ""}${givesNode(task) ? node("ListNode") : givesWords(task) ? TEXT[language] : "int"} ${task.fn}(${inputs}) {\n\n}\n`;
}
