// Makes exercises for any level by running its real algorithm on new inputs. No drawing here.
import type { Task } from "@/game/judge/types";
import { placed, type Panel } from "@/game/lessons/frames";
import type { Ask } from "@/game/lessons/asks";
import type { Mastery } from "@/game/progress/mastery";
import { movesIn, type Run } from "./film";
import { answerIn, cursed, type Script } from "./gaps";
import { invent, oddInputs, type Shaped } from "./shape";
import type { Lab } from "./types";

/** Tap the right place on the board. */
export type TapAsk = { kind: "tap"; ask: string; right: string[]; why: string };
export type Drill = {
  skill: Mastery;
  /** Where the run stands, in words and in pictures. */
  text?: string; panels?: Panel[];
  /** The input, box by box. */
  given?: [label: string, text: string][];
  ask: Ask | TapAsk;
  /** The whole run, to watch after a slip. */
  run?: Run;
};
type Random = () => number;
type Maker = (lab: Lab, task: Task, script: Script, random: Random, size: number) => Drill | null;

const given = (lab: Lab, s: Shaped) => lab.fields.map((f, i): [string, string] => [f.label, s.texts[i] || "empty"]);
const some = <T>(list: T[], random: Random) => list[Math.floor(random() * list.length)];
/** Tries a few inputs until one makes a good exercise. */
function search(make: () => Drill | null, times = 25): Drill | null { for (let i = 0; i < times; i++) { const d = make(); if (d) return d; } return null; }
const pick = (format: "predict" | "cost", ask: string, options: string[], why: string, seed: string): Ask => ({ kind: "pick", format, ask, why, ...placed(seed, options) });

/** Asks for the result. The wrong options are results of nearly the same input. */
function result(lab: Lab, task: Task, s: Shaped, skill: Mastery, random: Random): Drill | null {
  const right = String(s.run.answer), wrong = new Set<string>();
  for (let i = 0; i < 14 && wrong.size < 3; i++) { const w = String(invent(lab, random, random()).run.answer); if (w !== right) wrong.add(w); }
  if (typeof s.run.answer === "number") for (const d of [1, -1, 2]) if (wrong.size < 3 && s.run.answer + d >= 0) wrong.add(String(s.run.answer + d));
  if (wrong.size < 2) return null;
  const input = given(lab, s);
  return { skill, panels: s.run.shots[0].panels, given: input, run: s.run, ask: pick("predict", `${task.brief} What comes out for this input?`, [right, ...wrong], lab.tell(s.run.answer, s.input[0], s.input[1] ?? 0), input.join()) };
}

const MAKERS: Record<Mastery, Maker> = {
  next: (lab, _t, _s, random, size) => search(() => {
    const s = invent(lab, random, size), moves = movesIn(s.run.shots, 99);
    if (!moves.length) return null;
    const m = some(moves, random), shot = s.run.shots[m.shot];
    return { skill: "next", text: shot.text, panels: shot.panels, given: given(lab, s), run: s.run, ask: { kind: "tap", ask: lab.guard.ask, right: m.right, why: s.run.shots[m.shot + 1].text } };
  }),
  line: (lab, _t, _s, random, size) => search(() => {
    const s = invent(lab, random, size), { shots } = s.run, k = Math.floor(random() * (shots.length - 1));
    if (shots.length < 3 || shots[k].line === shots[k + 1].line) return null;
    const right = lab.plan[shots[k + 1].line], others = lab.plan.filter((l) => l !== right).sort(() => random() - 0.5).slice(0, 3), input = given(lab, s);
    return { skill: "line", text: shots[k].text, panels: shots[k].panels, given: input, run: s.run, ask: pick("predict", "Which step of the plan comes next?", [right, ...others], shots[k + 1].text, `${input.join()}${k}`) };
  }),
  answer: (lab, task, _s, random, size) => search(() => result(lab, task, invent(lab, random, size), "answer", random)),
  edge: (lab, task, _s, random) => { const odd = oddInputs(lab); return search(() => (odd.length ? result(lab, task, some(odd, random), "edge", random) : null)); },
  cost: (lab, _t, _s, random, size) => search(() => {
    const [a, b] = [invent(lab, random, size), invent(lab, random, size)].sort((x, y) => y.run.shots.length - x.run.shots.length), [m, n] = [a.run.shots.length, b.run.shots.length];
    if (m - n < 2) return null;
    const say = (s: Shaped) => given(lab, s).map(([l, t]) => `${l}: ${t}`).join("\n");
    return { skill: "cost", ask: pick("cost", "Which input makes the algorithm take more steps?", [say(a), say(b)], `It took ${m} steps, the other one ${n}. ${lab.tell(a.run.answer, a.input[0], a.input[1] ?? 0)}`, say(a) + say(b)), run: a.run };
  }, 60),
  bug: (lab, task, script) => {
    if (!lab.guard.curse) return null;
    const good = answerIn(task, script).trimEnd().split("\n"), code = cursed(task, lab.guard, script).trimEnd(), line = code.split("\n").findIndex((l, i) => l !== good[i]);
    return { skill: "bug", ask: { kind: "line", format: "bug", ask: `${task.brief} One line of this program is wrong. Tap it.`, code, line, why: lab.guard.curse.clue } };
  },
};
/** Null when this level has no exercise of that kind. */
export const makeDrill = (skill: Mastery, lab: Lab, task: Task, script: Script, random: Random, size = 0.5) => MAKERS[skill](lab, task, script, random, size);
/** The skills a level can ask for. */
export const skillsOf = (lab: Lab): Mastery[] => ["line", "next", "answer", "edge", "cost", ...(lab.guard.curse ? (["bug"] as const) : [])];
