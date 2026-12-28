// Short ways to write a quest, so that each world's file is mostly story.
import type { ListInput, Task } from "@/game/judge/types";
import type { Ask } from "@/game/lessons/asks";
import type { Frame } from "@/game/lessons/frames";
import { onePass } from "../numbers";
import type { Mission, Theme, Twist } from "../types";

type Parts = {
  tale: [scene: string, problem: string, goal: string, stakes: string];
  idea: [name: string, what: string, when: string, time: string, space: string, versus: string];
  example: Frame[];
  asks: Ask[];
  task?: Task;
  twist?: Twist;
};
export const quest = (slug: string, theme: Theme, { tale: [scene, problem, goal, stakes], idea: [name, what, when, time, space, versus], twist, ...rest }: Parts): Mission => ({
  slug, theme, story: scene, tale: { scene, problem, goal, stakes }, idea: { name, what, when, time, space, versus }, twist, quest: rest,
});

type Code = {
  fn: string; tree?: boolean; chain?: boolean; text?: boolean; phrase?: boolean; words?: boolean; trie?: Task["trie"]; graph?: Task["graph"]; priced?: boolean; way?: boolean; sized?: boolean; signs?: Task["signs"]; params: string[]; title: string; brief: string; gives?: Task["gives"]; hints: string[]; limit?: Task["limit"];
  tests: [name: string, list: ListInput, expected: number | string, target?: number][];
  /** Model answers. The player can compare after solving it, and the tests run both. */
  js: string; py: string;
};
export const code = ({ js, py, tests, limit = onePass, ...rest }: Code): Task => ({
  ...rest, limit, starter: `function ${rest.fn}(${rest.params.join(", ")}) {\n\n}\n`, answer: js.trim() + "\n", python: py.trim() + "\n",
  tests: tests.map(([name, list, expected, target]) => ({ name, list, expected, ...(target === undefined ? {} : { target }) })),
});
