// The shape of a lab: everything a level needs so that players can explore, experiment, fill gaps and fight its boss.
import type { Frame, Panel } from "@/game/lessons/frames";

/** What a player may type into one box. Every kind ends up as the numbers that the coding task takes. */
export type Field = { label: string; help: string } & (
  | { kind: "numbers"; min: number; max: number; low: number; high: number; sorted?: boolean; unique?: boolean; /** How some of the numbers are typed and shown. */ signs?: Record<number, string>; /** Only signs, one after the other without commas. */ tight?: boolean }
  | { kind: "number"; low: number; high: number }
  /** Letters a to z, kept as 1 to 26. */
  | { kind: "letters"; min: number; max: number }
  /** A tree floor by floor. A dash is an empty place, kept as -1. */
  | { kind: "tree"; max: number; low: number; high: number; /** The nodes hold short words, kept as numbers in alphabetical order. */ words?: boolean }
  | { kind: "word"; /** Small letters only, as in a trie. */ low?: boolean; /** A ? may stand for a letter. */ faded?: boolean }
  /** A list of short words. */
  | { kind: "words"; min: number; max: number }
  /** Roads such as 0-1, or 0-1:7 with a price. */
  | { kind: "roads"; max: number; towns: number; priced?: boolean; way?: boolean }
);
/** The list, and the extra number when the task has one. */
export type Input = [list: number[], target?: number];
/** One moment of a run: the line of the plan that is at work, and the values it keeps. */
export type Shot = Frame & { line: number; vars: Record<string, string | number> };

export interface Film {
  readonly shots: Shot[];
  /** Records one moment. Panel 0 is always the structure itself, with `now` on what the algorithm looks at. */
  at(line: number, text: string, panels: Panel[], vars?: Record<string, string | number>): void;
}

/** A gap in the model answer. «» marks what is missing; the words around it only say where. */
export type Gap = { js: string; py: string; hint: string; why: string };
export type Hunt = { ask: string; /** Panel and place, such as 0:3. Any of them counts. */ want: string[]; why: string };
export type Motion = "hover" | "sway" | "stomp" | "coil" | "flap" | "spin" | "lurk" | "bounce";
export type Shotkind = "stones" | "waves" | "sparks" | "webs" | "leaves" | "gears" | "ink" | "bones";
/** The guard of one level. */
export type Guard<A extends number | string = number> = {
  name: string;
  title: string;
  motion: Motion;
  throws: Shotkind;
  /** The opening line, the line when it hits you, and the line when it falls. */
  says: [opening: string, hit: string, end: string];
  /** Asked before each move of the duel. */
  ask: string;
  /** One mistake put into the code: what is right, then what the boss wrote. Missing when the boss brings a task of its own. */
  curse?: { js: [string, string]; py: [string, string]; clue: string };
  /** The last blow: build an input that does this. */
  dare: { ask: string; done: (list: number[], target: number, shots: Shot[], answer: A) => boolean; answer: Input; why: string };
};

/** `A` is what the algorithm gives back. */
export type Lab<A extends number | string = number> = {
  slug: string;
  fields: Field[];
  /** The first is on the bench at the start. The second is what the boss fights with. */
  tries: Input[];
  /** The algorithm in plain words. Each shot points at a line. */
  plan: string[];
  /** Runs the real algorithm, films it, and returns its answer. */
  run: (film: Film, list: number[], target: number) => A;
  /** What the answer means, in words. */
  tell: (answer: A, list: number[], target: number) => string;
  /** Anything the boxes alone can't check. Returns what is wrong. */
  rule?: (list: number[], target: number) => string | null;
  /** What lies there to explore, when the start of the first example shows too little. */
  scene?: Panel[];
  hunts: Hunt[];
  edges: string[];
  slips: string[];
  gaps: Gap[];
  guard: Guard<A>;
};
