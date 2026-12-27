// The questions of the Challenge stage. No drawing here.
import { placed } from "./frames";

export const FORMATS = {
  choice: "Choose the answer", predict: "Predict the output", fill: "Complete the code", bug: "Find the bug", order: "Arrange the steps",
  world: "Real-world problem", faster: "Make it faster", cost: "Time and space",
} as const;
export type Format = keyof typeof FORMATS;
type Common = { format: Format; ask: string; why: string };
export type Ask =
  | (Common & { kind: "pick"; code?: string; options: string[]; right: number })
  /** `line` is where the mistake is, counted from 0. */
  | (Common & { kind: "line"; code: string; line: number })
  /** `steps` is in the right order. `shown` lists the same steps mixed up, by position. */
  | (Common & { kind: "order"; steps: string[]; shown: number[] });

/** A question with options. Write the right one first. */
export const pick = (format: Exclude<Format, "bug" | "order">, ask: string, options: string[], why: string, code?: string): Ask => ({ kind: "pick", format, ask, why, code, ...placed(ask, options) });
/** Code with one wrong line, counted from 1 as the player sees it. */
export const bug = (ask: string, code: string, line: number, why: string): Ask => ({ kind: "line", format: "bug", ask, code, line: line - 1, why });
/** Steps in the right order. They are shown mixed up. */
export const order = (ask: string, steps: string[], why: string): Ask => {
  const shown = steps.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 5) - ((b * 7 + 3) % 5) || b - a);
  return { kind: "order", format: "order", ask, steps, shown, why };
};
