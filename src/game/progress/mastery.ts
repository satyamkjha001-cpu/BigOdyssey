// What a player has shown to understand in each level, one skill at a time, and what went wrong in the code. It chooses the next exercise. No drawing here.
import type { TestResult } from "@/game/judge/types";
export const MASTERY = {
  next: "Follow the algorithm", line: "Know the next step", answer: "Predict the result", edge: "Handle edge cases", cost: "Judge the work", bug: "Find the mistake",
} as const;
export type Mastery = keyof typeof MASTERY;
/** What can go wrong while writing code, the skill that helps against it, and how the practice room explains its choice. */
export const TROUBLES = {
  example: { skill: "answer", why: "Your code gave a wrong answer to an example here." },
  special: { skill: "edge", why: "Your code worked on the examples here, but failed a later test." },
  slow: { skill: "cost", why: "Your code took too many steps here." },
  stuck: { skill: "line", why: "Your code got stuck in a loop here." },
  hint: { skill: "line", why: "You asked for a hint while writing code here." },
  repair: { skill: "bug", why: "Your repair of the boss's code didn't pass every test." },
} as const satisfies Record<string, { skill: Mastery; why: string }>;
export type Trouble = keyof typeof TROUBLES;
/**
 * The last answers for each skill, oldest first: 1 for right at the first try, 0 for wrong. `at` is when the level was last practised.
 * `code` counts what went wrong in the code and hasn't been practised away. It steers the practice room only: it never makes an item harder to win.
 */
export type Marks = Partial<Record<Mastery, string>> & { at?: number; code?: Partial<Record<Trouble, number>> };
const KEEP = 6, MOST = 3;
const key = (slug: string) => `big-odyssey-mastery:${slug}`;

export function readMarks(slug: string): Marks {
  try {
    const saved = JSON.parse(localStorage.getItem(key(slug)) ?? "{}"), out: Marks = {};
    for (const s of Object.keys(MASTERY) as Mastery[]) if (typeof saved?.[s] === "string" && /^[01]+$/.test(saved[s])) out[s] = saved[s].slice(-KEEP);
    if (Number.isFinite(saved?.at)) out.at = saved.at;
    for (const t of Object.keys(TROUBLES) as Trouble[]) { const n = Math.min(MOST, Math.floor(Number(saved?.code?.[t]))); if (n > 0) out.code = { ...out.code, [t]: n }; }
    return out;
  } catch { return {}; }
}
const save = (slug: string, m: Marks) => { try { localStorage.setItem(key(slug), JSON.stringify(m)); } catch { /* Not saved in private windows. */ } return m; };
/** The code trouble that this skill helps against, the most frequent first. */
const troublesFor = (m: Marks, skill: Mastery) => (Object.keys(m.code ?? {}) as Trouble[]).filter((t) => TROUBLES[t].skill === skill && m.code![t]).sort((a, b) => m.code![b]! - m.code![a]!);
/** In the practice room, a right answer also takes away one piece of the code trouble it helps against. The questions of the level itself come too soon after the code for that. */
export function marked(m: Marks, skill: Mastery, right: boolean, at: number, practice = false): Marks {
  const [t] = right && practice ? troublesFor(m, skill) : [];
  return { ...m, [skill]: `${m[skill] ?? ""}${right ? 1 : 0}`.slice(-KEEP), at, ...(t ? { code: { ...m.code, [t]: m.code![t]! - 1 } } : {}) };
}
export const mark = (slug: string, skill: Mastery, right: boolean, practice = false): Marks => save(slug, marked(readMarks(slug), skill, right, Date.now(), practice));

export const troubled = (m: Marks, t: Trouble, at: number): Marks => ({ ...m, at: m.at ?? at, code: { ...m.code, [t]: Math.min(MOST, (m.code?.[t] ?? 0) + 1) } });
export const trouble = (slug: string, t: Trouble): Marks => save(slug, troubled(readMarks(slug), t, Date.now()));
/** What a failed run says about the player. Null for a slip of the keyboard, such as a misspelled name or a missing return. `examples` is how many tests were shown beforehand. */
export function troubleIn(tests: Pick<TestResult, "verdict" | "path" | "got">[], examples: number): Trouble | null {
  const at = tests.findIndex((t) => t.verdict !== "pass"), bad = tests[at];
  if (!bad) return null;
  if (bad.verdict === "endless") return "stuck";
  if (bad.verdict === "slow") return new Set(bad.path.slice(-20)).size <= 2 ? "stuck" : "slow";
  if (bad.got === "nothing" && bad.verdict === "wrong") return null;
  return at >= examples ? "special" : bad.verdict === "wrong" ? "example" : null;
}

/** One right answer is enough, unless there was a slip lately. Then it takes two in a row. */
export const proven = (marks: string | undefined) => !!marks && (marks.slice(-3).includes("0") ? marks.endsWith("11") : marks.endsWith("1"));
/** Right answers since the last slip. */
export const streak = (marks = "") => marks.length - marks.lastIndexOf("0") - 1;
export const slipsIn = (marks = "") => [...marks].filter((x) => x === "0").length;
/** Everything that went wrong lately with a skill, in the questions and in the code. */
export const slips = (m: Marks, s: Mastery) => slipsIn(m[s]) + troublesFor(m, s).reduce((n, t) => n + m.code![t]!, 0);

/** The skill to practise next: one that isn't proven, the shakiest first, and not the one just asked if there is another. Null when all are proven. */
export function nextSkill(m: Marks, all: Mastery[], just?: Mastery): Mastery | null {
  const open = all.filter((s) => !proven(m[s])).sort((a, b) => slipsIn(m[b]) - slipsIn(m[a]));
  return open.find((s) => s !== just) ?? open[0] ?? null;
}
/** How much a level needs practice: slips weigh most, in questions and in code, then the days since the last time. */
export const need = (m: Marks, now: number) => (Object.keys(MASTERY) as Mastery[]).reduce((n, s) => n + slips(m, s) * 2 + (proven(m[s]) ? 0 : 1), 0) + Math.min(14, (now - (m.at ?? 0)) / 86_400_000);

/** The marks of every level played in this browser. */
export function readAllMarks(): Record<string, Marks> {
  const out: Record<string, Marks> = {};
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(key(""))) { const slug = k.slice(key("").length), m = readMarks(slug); if (Object.keys(m).some((x) => x !== "at")) out[slug] = m; } } catch { /* Nothing to read. */ }
  return out;
}
export type Turn = { slug: string; skill: Mastery; /** What went wrong in the code, if that is why. */ why?: string };
/** Chooses a round: the levels that need it most, each with the skill that slipped most. Only skills the player has already met, in a question or in code that went wrong. */
export function planRound(all: Record<string, Marks>, now: number, size: number): Turn[] {
  // Failed code says more than a hint that was asked for.
  const failed = (m: Marks, s: Mastery) => Number(troublesFor(m, s).some((t) => t !== "hint"));
  const settled = (m: Marks, s: Mastery) => Number(proven(m[s]) && !troublesFor(m, s).length);
  const turns = Object.entries(all).filter(([slug]) => /^[a-z-]+$/.test(slug)).sort((a, b) => need(b[1], now) - need(a[1], now)).map(([slug, m]) => {
    const met = (Object.keys(MASTERY) as Mastery[]).filter((s) => m[s] || slips(m, s)).sort((a, b) => settled(m, a) - settled(m, b) || slips(m, b) - slips(m, a) || failed(m, b) - failed(m, a) || streak(m[a]) - streak(m[b]));
    return met.map((skill): Turn => { const [t] = troublesFor(m, skill); return { slug, skill, ...(t ? { why: TROUBLES[t].why } : {}) }; });
  });
  // One from each level first, so that the topics are mixed. Then a second from each, and so on.
  const out: Turn[] = [];
  for (let i = 0; out.length < size && turns.some((t) => t[i]); i++) for (const t of turns) if (t[i] && out.length < size) out.push(t[i]);
  return out;
}
/** Goes with erasing all progress. */
export function forgetLevels() {
  try { for (const k of Object.keys(localStorage)) if (/^big-odyssey-(mastery|journal):/.test(k)) localStorage.removeItem(k); } catch { /* Nothing was saved. */ }
}
