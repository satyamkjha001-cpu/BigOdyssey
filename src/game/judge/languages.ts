// The four languages and the code each one starts with.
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

/** The code a player starts from: a special starter if there is one, otherwise an empty function. */
export function starterFor(task: Task, language: Language): string {
  if (language === "javascript") return task.starter;
  const special = SPECIAL[task.fn]?.[language];
  if (special) return special;
  const [row, ...rest] = task.params;
  if (language === "python") return `def ${task.fn}(${task.params.join(", ")}):\n    pass\n`;
  const inputs = [`${language === "java" ? "Row" : "Row&"} ${row}`, ...rest.map((p) => `int ${p}`)].join(", ");
  return `${language === "java" ? "static " : ""}int ${task.fn}(${inputs}) {\n\n}\n`;
}
