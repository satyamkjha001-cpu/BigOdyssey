/**
 * Input for one test: a written-out list, or evenly spaced numbers for sizes too big to write.
 * `turn` moves that many numbers from the front to the back.
 */
export type ListInput = number[] | { n: number; start: number; step: number; turn?: number };
/** The number at one position. The programs built for each language follow the same rule. */
export const valueAt = (list: ListInput, i: number) => (Array.isArray(list) ? list[i] : list.start + list.step * ((i + (list.turn ?? 0)) % list.n));
export type Test = { name: string; list: ListInput; target?: number; expected: number | string };
export type Task = {
  /** The function the student writes. */
  fn: string;
  params: string[];
  title: string;
  /** The code gets the root of a binary tree. Tests write it floor by floor: the children of i are 2i + 1 and 2i + 2, and -1 is an empty place. */
  tree?: boolean;
  /** The code gets the first node of a linked list, and may turn its links. Tests write it as next[i], the node after node i, with -1 at the end. The value of a node is its number. */
  chain?: boolean;
  /** The code gets a real string. Tests write its letters as numbers, with a = 1. */
  text?: boolean;
  /** With `text` or `words`: how the code sees some of the numbers, such as "(" for 1. In a list, all others are written as digits: "12". */
  signs?: Record<number, string>;
  /** The second input is a string too: the first `target` letters of the text. */
  phrase?: boolean;
  /**
   * The task is about a trie. With "build", the code gets the list of words and a TrieNode class to build with.
   * With "root", it gets the root of a trie in which the words of the test are planted already.
   */
  trie?: "build" | "root";
  /**
   * The task is about a graph. Tests write it as roads: town, town, town, town and so on, with a price after each pair when it is `priced`.
   * With "roads", the code gets the list of pairs. With "near", it gets the list of neighbours of each town.
   */
  graph?: "roads" | "near";
  /** Each entry in a list of neighbours is a pair: the town and the price of the road there. */
  priced?: boolean;
  /** Roads go one way only. */
  way?: boolean;
  /** `target` is the number of towns. The code isn't told, because it is the length of the list. */
  sized?: boolean;
  /** The values are words. Without a tree or a trie, the code gets a list of strings. Tests keep them as numbers: see codeOf in nodes.ts. */
  words?: boolean;
  brief: string;
  /**
   * What the function returns: a position (the usual), the value itself, how many, an amount that isn't in the list,
   * one node of a chain (tests expect its value, or -1 for none), or the first node of a whole chain (tests expect it as chainText writes it).
   */
  gives?: "value" | "count" | "amount" | "node" | "list";
  starter: string;
  /** Shown one at a time, on request. Boss battles have none. */
  hints: string[];
  /** Openings allowed for a list of this size. */
  limit: (n: number) => number;
  tests: Test[];
  /** A correct answer in JavaScript. */
  answer: string;
  /** The same answer in Python. When it is there, the player can compare after winning. */
  python?: string;
};
export type Verdict = "pass" | "wrong" | "slow" | "endless" | "error";
export type TestResult = {
  name: string;
  size: number;
  limit: number;
  verdict: Verdict;
  /** Openings used. Stops at the limit. */
  steps: number;
  /** Positions opened, in order. */
  path: number[];
  got?: string;
  expected: number | string;
  /** The path holds places in a tree instead of positions in a list. */
  tree?: boolean;
  /** The path holds nodes of a linked list. */
  chain?: boolean;
  /** The path holds nodes of a trie. */
  trie?: boolean;
  /** The path holds towns whose list of neighbours was opened. */
  graph?: boolean;
  /** The path holds places in a string. */
  text?: boolean;
  gives?: Task["gives"];
  message?: string;
};
export type RunResult = { tests: TestResult[]; syntax?: string; /** Why nothing could be run, when it is not the code's fault. */ unavailable?: string };
export const sizeOf = (list: ListInput) => (Array.isArray(list) ? list.length : list.n);
