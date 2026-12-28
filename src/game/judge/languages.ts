// The four languages and the code each one starts with.
import { givesNode, givesWords } from "./nodes";
import type { Task } from "./types";

/** In the order the menu shows them. */
export const LANGUAGES = ["python", "java", "cpp", "javascript"] as const;
export type Language = (typeof LANGUAGES)[number];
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
const TEXT: Record<Language, string> = { python: "str", java: "String", cpp: "string", javascript: "string" };
const WHOLE: Record<Language, string> = { python: "int", java: "int", cpp: "int", javascript: "number" };
/** What stands beside the editor about the first input. */
export const readingOf = (task: Task, l: Language) => (task.text ? LETTERS[l](task.params[0]) : task.chain ? STONE[l].read(task.params[0]) : task.tree ? NODE[l].read(task.params[0]) : READING[l](task.params[0]));
export const nodeClass = (task: Task, l: Language) => (task.chain ? STONE[l].made : NODE[l].made((task.words ? TEXT : WHOLE)[l]));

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

/** Where a player's draft is kept. Tasks that moved from lists to nodes or strings start afresh, because the old drafts can't work any more. */
export const draftKey = (task: Task, level: string, stage: "code" | "boss", language: Language) => `big-odyssey-code:${level}:${stage}${task.tree || task.chain ? ":nodes" : task.text ? ":text" : ""}:${language}`;

/** The code a player starts from: a special starter if there is one, otherwise an empty function. */
export function starterFor(task: Task, language: Language): string {
  if (language === "javascript") return task.starter;
  const special = SPECIAL[task.fn]?.[language];
  if (special) return special;
  const [row, ...rest] = task.params;
  if (language === "python") return `def ${task.fn}(${task.params.join(", ")}):\n    pass\n`;
  const node = (name: string) => (language === "java" ? name : `${name}*`);
  const first = task.text ? TEXT[language] : task.chain ? node("ListNode") : task.tree ? node("TreeNode") : language === "java" ? "Row" : "Row&", kind = task.words || task.phrase ? TEXT[language] : "int";
  const inputs = [`${first} ${row}`, ...rest.map((p) => `${kind} ${p}`)].join(", ");
  return `${language === "java" ? "static " : ""}${givesNode(task) ? node("ListNode") : givesWords(task) ? TEXT[language] : "int"} ${task.fn}(${inputs}) {\n\n}\n`;
}
