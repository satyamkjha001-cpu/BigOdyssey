// What a battle showed about the player: which skills are firm, and which need practice. No screen code here.
import { findMission } from "@/content/curriculum";
import { SKILLS, type Battle, type Skill } from "@/content/bosses/types";

/** The stages of a battle, in order. */
export const ACTS = ["story", "wards", "understand", "discover", "practice", "code", "optimise", "victory"] as const;
export type Act = (typeof ACTS)[number];
export const ACT_NAMES: Record<Act, string> = { story: "The challenge", wards: "Break the wards", understand: "Understand", discover: "Discover", practice: "Practise", code: "Write the code", optimise: "Make it better", victory: "Victory" };

type Tally = { right: number; wrong: number };
export type BattleRecord = {
  /** The furthest act opened so far. */
  reached: Act;
  skills: Partial<Record<Skill, Tally>>;
  /** Runs of the player's code, and how many of them failed. */
  runs: number; failed: number;
  hints: number;
  /** Outer wards broken so far, and the levels whose item was not recognised at once. */
  wards: number;
  slips: string[];
  /** Time spent in the battle. */
  seconds: number;
  /** The best run of the largest test. */
  best?: { size: number; steps: number; limit: number };
};
export const newRecord = (): BattleRecord => ({ reached: "story", skills: {}, runs: 0, failed: 0, hints: 0, wards: 0, slips: [], seconds: 0 });

export function answered(r: BattleRecord, skill: Skill, right: boolean): BattleRecord {
  const old = r.skills[skill] ?? { right: 0, wrong: 0 };
  return { ...r, skills: { ...r.skills, [skill]: { right: old.right + (right ? 1 : 0), wrong: old.wrong + (right ? 0 : 1) } } };
}
/** An item was used on a ward. A slip also points to the level that gives the right item. */
export function usedItem(r: BattleRecord, level: string, right: boolean): BattleRecord {
  const next = answered(r, "choice", right);
  return right || r.slips.includes(level) ? next : { ...next, slips: [...r.slips, level] };
}
/** Opens an act. Going back never closes a later one. */
export const reach = (r: BattleRecord, act: Act): BattleRecord => (ACTS.indexOf(act) > ACTS.indexOf(r.reached) ? { ...r, reached: act } : r);
export const isOpen = (r: BattleRecord, act: Act) => ACTS.indexOf(act) <= ACTS.indexOf(r.reached);
export function ran(r: BattleRecord, passed: boolean, last?: { size: number; steps: number; limit: number }): BattleRecord {
  const best = passed && last && (!r.best || last.steps < r.best.steps) ? last : r.best;
  return { ...answered(r, "code", passed), runs: r.runs + 1, failed: r.failed + (passed ? 0 : 1), best };
}

export type Level = "mastered" | "practise" | "open";
/** One slip is part of learning. From two on, a skill needs practice when a third of the answers or more were wrong. Code may fail twice. */
export function levelOf(r: BattleRecord, skill: Skill): Level {
  const t = r.skills[skill];
  if (!t?.right) return t?.wrong ? "practise" : "open";
  if (skill === "code") return t.wrong > 2 || r.hints > 1 ? "practise" : "mastered";
  return t.wrong > 1 && t.wrong / (t.right + t.wrong) >= 0.34 ? "practise" : "mastered";
}
/** The levels worth playing again, each with the skills it trains. */
export function advice(b: Battle, r: BattleRecord): { slug: string; skills: string[] }[] {
  const found = new Map<string, string[]>();
  for (const s of Object.keys(SKILLS) as Skill[]) if (levelOf(r, s) === "practise") found.set(b.revise[s], [...(found.get(b.revise[s]) ?? []), SKILLS[s]]);
  for (const level of r.slips) found.set(level, [...(found.get(level) ?? []), "Knowing when to use its item"]);
  return [...found].map(([slug, skills]) => ({ slug, skills }));
}
/** Share of all answers that were right, from 0 to 100. */
export function accuracy(r: BattleRecord): number {
  const all = Object.values(r.skills).reduce((a, t) => ({ right: a.right + t.right, wrong: a.wrong + t.wrong }), { right: 0, wrong: 0 });
  return all.right + all.wrong ? Math.round((all.right / (all.right + all.wrong)) * 100) : 0;
}

const count = (x: unknown) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
/** Reads a saved record. Anything damaged starts afresh. */
export function parseRecord(text: string | null): BattleRecord {
  try {
    const x = JSON.parse(text ?? "null");
    if (!x || typeof x !== "object") return newRecord();
    const skills: BattleRecord["skills"] = {};
    for (const s of Object.keys(SKILLS) as Skill[]) { const t = x.skills?.[s]; if (t) skills[s] = { right: count(t.right), wrong: count(t.wrong) }; }
    const best = x.best && count(x.best.limit) ? { size: count(x.best.size), steps: count(x.best.steps), limit: count(x.best.limit) } : undefined;
    return { reached: ACTS.includes(x.reached) ? x.reached : "story", skills, runs: count(x.runs), failed: count(x.failed), hints: count(x.hints), wards: count(x.wards), slips: Array.isArray(x.slips) ? x.slips.filter((s: unknown) => typeof s === "string" && findMission(s)) : [], seconds: count(x.seconds), best };
  } catch { return newRecord(); }
}
