// The shape of a mission: story, concept, lesson or worked example, tasks and boss.
import type { Task } from "@/game/judge/types";
import type { Ask } from "@/game/lessons/asks";
import type { Frame } from "@/game/lessons/frames";
import type { Algorithm } from "@/game/lessons/trace";

export type Strip = { values: (number | string)[]; mark?: number[]; faded?: number[]; caption: string };
export type Card = { title: string; text: string; strip?: Strip };
export type Question = { ask: string; options: string[]; right: number; why: string };
export type Theme = "meadow" | "desert";
export type Boss = { name: string; /** A picture in public/art/bosses. */ art: string; taunt: string; task: Task };
/** The Story stage: what is happening, what is wrong, what to achieve, and why it matters. */
export type Tale = { scene: string; problem: string; goal: string; stakes: string };
/** The algorithm that helps, without giving the solution away. */
export type Idea = { name: string; what: string; when: string; time: string; space: string; /** Compared with the other ways to do it. */ versus: string };
/** The same story with changed rules, so that the learned program no longer fits and has to be thought through again. */
export type Twist = { /** What is different now, in the words of the story. */ story: string; task: Task; /** What had to change in the program, told after the win. */ why: string; /** What the new answer costs, when that differs from the idea of the level. */ time?: string; space?: string };
export type Mission = {
  slug: string;
  theme: Theme;
  /** One or two sentences that Pip says. */
  story: string;
  /** Every mission has these two, except a land's final battle. */
  tale?: Tale;
  idea?: Idea;
  boss?: Boss;
  /** A second task in the Code stage. */
  twist?: Twist;
  /** A short level: a worked example, a set of challenges and, usually, code to write. */
  quest?: { example: Frame[]; asks: Ask[]; task?: Task };
  /** A full mission with a world to walk through. */
  lesson?: {
    thing: string;
    values: number[];
    /** Exploring ends at this index. Without it, every element has to be read. */
    treasure?: number;
    exploreGoal: string;
    exploreDone: string;
    cards: Card[];
    quiz: Question[];
    /** "desert" uses the full Search Desert game as the hands-on stage. */
    interact: "steps" | "desert";
    interactGoal: string;
    trace: Algorithm;
    task: Task;
  };
};
