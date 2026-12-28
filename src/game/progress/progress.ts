import { ALL_MISSIONS, KINGDOMS, bonusesOf, findMission, kingdomOf, missionsOf, stagesOf, type Bonus, type Kingdom, type Mark, type MissionInfo, type Stage } from "@/content/curriculum";
import { locksOff } from "@/content/testing";

/** Which stages of each mission are cleared. XP and locks are always worked out from this. */
export type Progress = { cleared: Record<string, Mark[]> };
/** A new player. */
export const NO_PROGRESS: Progress = { cleared: {} };

/** XP for each stage. Writing code earns the most. */
export const STAGE_XP: Record<Stage, number> = { story: 5, explore: 10, learn: 30, interact: 30, fill: 35, code: 45, boss: 60 };
/** Extra XP for playing well. */
export const BONUS_XP: Record<Bonus, number> = { flawless: 15, unaided: 15 };
/** XP for beating a land's final boss. */
export const FINALE_XP = 150;
/** Every level needs the same XP. */
export const XP_PER_LEVEL = 200;

/** What one stage of a mission is worth. */
export const stageXp = (info: MissionInfo, stage: Stage) => (info.finale ? FINALE_XP : STAGE_XP[stage]);
/** What a whole mission is worth. */
export const missionXp = (info: MissionInfo) => stagesOf(info).reduce((sum, s) => sum + stageXp(info, s), 0);

/** Whether a stage is cleared. */
export const hasStage = (p: Progress, slug: string, stage: Mark) => p.cleared[slug]?.includes(stage) ?? false;
/** Whether every stage of a playable mission is cleared. */
export const isMissionCleared = (p: Progress, info: MissionInfo) => !!info.built && stagesOf(info).every((s) => hasStage(p, info.slug, s));

/** Whether a mission still blocks what comes after it. Levels finished before they grew longer don't. */
const isPassed = (p: Progress, info: MissionInfo) => isMissionCleared(p, info) || hasStage(p, info.slug, "veteran");

/** Whether the player holds the item of a level. It is won by clearing the level, so there is nothing extra to save. */
export const holdsItem = (p: Progress, level: string) => isPassed(p, findMission(level)!);

/** Adds a cleared stage. Returns a new object and never changes the old one. */
export function clearStage(p: Progress, slug: string, stage: Mark): Progress {
  if (hasStage(p, slug, stage)) return p;
  return { cleared: { ...p.cleared, [slug]: [...(p.cleared[slug] ?? []), stage] } };
}

/** All XP earned so far. */
export function totalXp(p: Progress): number {
  return ALL_MISSIONS.reduce((sum, info) => sum + stagesOf(info).reduce((s, stage) => s + (hasStage(p, info.slug, stage) ? stageXp(info, stage) : 0), 0) + bonusesOf(info).reduce((s, b) => s + (hasStage(p, info.slug, b) ? BONUS_XP[b] : 0), 0), 0);
}
/** Players start at level 1. */
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

/** A kingdom is complete when every mission built so far is cleared. */
export function isKingdomComplete(p: Progress, k: Kingdom): boolean {
  const built = missionsOf(k).filter((x) => x.built);
  return built.length > 0 && built.every((x) => isMissionCleared(p, x));
}
/** Whether anything in a mission has been played. New levels may be added before it, and must not lock it again. */
const isStarted = (p: Progress, info: MissionInfo) => !!p.cleared[info.slug]?.length;
/** The first land is always open. Each other one opens when the land before it is complete. */
export function isKingdomOpen(p: Progress, k: Kingdom): boolean {
  const i = KINGDOMS.indexOf(k);
  return locksOff || i === 0 || missionsOf(KINGDOMS[i - 1]).every((x) => !x.built || isPassed(p, x)) || missionsOf(k).some((x) => isStarted(p, x));
}

/** Missions that come directly before this one: the previous playable one, plus its named prerequisites. A final boss needs every level of its land, because each gives an item for the fight. */
export function prerequisites(info: MissionInfo): MissionInfo[] {
  const list = missionsOf(kingdomOf(info.slug));
  const before = list.slice(0, list.indexOf(info));
  if (info.finale) return before.filter((x) => x.built);
  // Skip missions still to be built when the mission itself is playable, so they never block it.
  const previous = (info.built ? before.filter((x) => x.built) : before).at(-1);
  const named = (info.requires ?? []).map((slug) => findMission(slug)!);
  return [...new Set([...(previous ? [previous] : []), ...named])];
}

export type Lock = { open: true } | { open: false; kingdom?: Kingdom; missions: MissionInfo[] };

/** Whether a mission can be entered and, if not, exactly what to clear first. */
export function missionLock(p: Progress, info: MissionInfo): Lock {
  if (locksOff || isStarted(p, info)) return { open: true };
  const kingdom = kingdomOf(info.slug);
  const missing = prerequisites(info).filter((x) => !isPassed(p, x));
  const previousKingdom = isKingdomOpen(p, kingdom) ? undefined : KINGDOMS[KINGDOMS.indexOf(kingdom) - 1];
  return missing.length || previousKingdom ? { open: false, kingdom: previousKingdom, missions: missing } : { open: true };
}

/** Whether a stage can be played: the first one, one already cleared, or the one after a cleared stage. */
export function isStageOpen(p: Progress, info: MissionInfo, stage: Stage): boolean {
  const before = stagesOf(info)[stagesOf(info).indexOf(stage) - 1];
  return locksOff || !before || hasStage(p, info.slug, stage) || hasStage(p, info.slug, before);
}

/** The first stage not cleared yet, or null when the mission is done. */
export const nextStage = (p: Progress, info: MissionInfo): Stage | null => stagesOf(info).find((s) => !hasStage(p, info.slug, s)) ?? null;

/** Levels that had no code to write in older versions. */
const WITHOUT_CODE = new Set(["new-bridge", "one-step-crate", "echo-chain", "family-tree", "faded-letters", "road-signs", "growing-towers", "nested-halls", "halving-stairs", "cellar-space"]);

/** Reads saved progress, keeping only what the curriculum still knows. */
export function parseProgress(text: string | null): Progress {
  try {
    const cleared: Progress["cleared"] = {};
    const saved = JSON.parse(text ?? "{}")?.cleared ?? {};
    for (const info of ALL_MISSIONS) {
      const list: unknown[] = Array.isArray(saved[info.slug]) ? saved[info.slug] : [];
      // Levels used to be shorter. The questions are now part of Fill in, which whoever wrote the code of a long level doesn't need to go back for.
      // The story stage came later too, so any later stage counts as having heard it.
      const stages: Mark[] = stagesOf(info).filter((s) => list.includes(s) || (s === "fill" && (list.includes("challenge") || (!info.quest && list.includes("code")))) || (s === "story" && list.includes("explore")));
      const finished = info.finale ? false : info.quest ? list.includes("challenge") && (list.includes("code") || WITHOUT_CODE.has(info.slug)) : list.includes("visualise") && list.includes("boss");
      if (finished || list.includes("veteran")) stages.push("veteran");
      stages.push(...bonusesOf(info).filter((b) => list.includes(b)));
      if (stages.length) cleared[info.slug] = stages;
    }
    return { cleared };
  } catch {
    return NO_PROGRESS;
  }
}
