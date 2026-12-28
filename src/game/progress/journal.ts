// How a level went: tries, slips and hints. It is told at the end of the level, and never changes XP or locks. What the player understands is kept in mastery.ts.
export type Journal = { parts: string[]; gapSlips: number; gapsShown: number; askSlips: number; runs: number; submits: number; steps?: number; limit?: number; language?: string; hints: number; duelSlips: number; repairs: number; dares: number };
export const NEW_JOURNAL: Journal = { parts: [], gapSlips: 0, gapsShown: 0, askSlips: 0, runs: 0, submits: 0, hints: 0, duelSlips: 0, repairs: 0, dares: 0 };
const key = (slug: string) => `big-odyssey-journal:${slug}`;

export function readJournal(slug: string): Journal {
  try {
    const saved = JSON.parse(localStorage.getItem(key(slug)) ?? "{}"), out: Record<string, unknown> = { ...NEW_JOURNAL };
    for (const [k, v] of Object.entries(saved ?? {})) if (k === "parts" ? Array.isArray(v) : ["number", "string"].includes(typeof v)) out[k] = v;
    return out as Journal;
  } catch { return { ...NEW_JOURNAL }; }
}
export function note(slug: string, change: (j: Journal) => Partial<Journal>) {
  const j = readJournal(slug), next = { ...j, ...change(j) };
  try { localStorage.setItem(key(slug), JSON.stringify(next)); } catch { /* Not saved in private windows. */ }
}

/** What to say about a level, best first. */
export function review(j: Journal): { good: string[]; better: string[] } {
  const good: string[] = [], better: string[] = [], times = (n: number) => (n === 1 ? "once" : `${n} times`);
  if (j.gapsShown) better.push(`You had ${j.gapsShown === 1 ? "one gap" : `${j.gapsShown} gaps`} shown to you. Play Fill in again without that.`); else if (!j.gapSlips) good.push("You filled every gap at the first try."); else good.push("You filled every gap yourself.");
  if (j.askSlips) better.push(`You slipped ${times(j.askSlips)} in the questions. Read the explanations once more.`); else good.push("Not one wrong answer in the questions.");
  if (j.submits > 1) better.push(`Your code passed on submission ${j.submits}. Try small tests with Run before you submit.`); else if (j.submits === 1) good.push("Your code passed at the first submission.");
  if (j.hints) better.push(`You used ${j.hints === 1 ? "a hint" : `${j.hints} hints`}. Write the code again tomorrow without one.`);
  if (j.duelSlips) better.push(`The boss caught you ${times(j.duelSlips)}. Step through the visualizer and predict each move.`); else good.push("The boss never touched you in the duel.");
  return { good, better };
}
