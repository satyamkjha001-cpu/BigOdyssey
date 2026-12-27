// The shape of a boss battle. Everything a boss says, shows, asks and tests is data; the arena only plays it.
import type { Task } from "@/game/judge/types";
import type { Ask } from "@/game/lessons/asks";
import type { Input, Picture, Step } from "@/game/battle/picture";

/** What a battle measures. Each one points to the level that teaches it. */
export const SKILLS = { concept: "Understanding the problem", choice: "Choosing the algorithm", steps: "Reasoning step by step", code: "Writing the code", edge: "Handling edge cases", cost: "Time and space" } as const;
export type Skill = keyof typeof SKILLS;

/** One way to solve the problem, and how many steps it takes for n things in the worst case. */
export type Way = { name: string; how: string; steps: (n: number) => number; time: string; space: string };

export type Battle = {
  slug: string;
  land: string;
  name: string;
  /** A few words under the name, as on a theatre poster. */
  title: string;
  /** Its picture in public/art/bosses and its moving parts in rigs.json. */
  art: string;
  /** What protects it. It breaks piece by piece as the player proves each skill. */
  defence: { name: string; shape: "wall" | "ring" | "web" | "plates" | "chain"; colour: number };
  /** The opening: what happened here, told in two or three short lines. The boss speaks the taunt. */
  story: string[];
  taunt: string;
  goal: string;

  understand: { problem: string; input: string; output: string; limits: string[]; example: string; asks: Ask[] };
  /** The run that is shown, and the one the player works through. */
  sample: Input;
  drill: Input;
  /** The algorithm in plain words. Steps point at its lines. */
  plan: string[];
  /** Runs the real algorithm and films it. */
  run: (input: Input) => Step[];
  /** The input as it looks in the arena, with what the player's code has opened so far. */
  look: (input: Input, path: number[]) => Picture;
  /** Why this algorithm suits the problem. */
  why: string;
  choose: Ask;
  practice: Ask[];
  task: Task;
  ways: [slow: Way, fast: Way];
  edge: Ask;
  costs: Ask[];

  lines: { /** After a right answer. */ hit: string[]; /** After a mistake: about the thinking, never about the player. */ miss: string[]; /** When the code fails. */ fail: string; beaten: string; restored: string };
  concepts: string[];
  /** The level to go back to for each skill. */
  revise: Record<Skill, string>;
};
