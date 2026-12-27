import { ALL_MISSIONS, KINGDOMS, findMission, kingdomOf, missionsOf, stagesOf, type Kingdom, type MissionInfo, type Stage } from "./curriculum";

/** Which stages of each mission are cleared. XP and locks are always worked out from this. */
export type Progress = { cleared: Record<string, Stage[]> };
export const NO_PROGRESS: Progress = { cleared: {} };

export const STAGE_XP: Record<Stage, number> = { explore: 10, learn: 15, interact: 20, visualise: 10, fill: 20, code: 45, boss: 60 };
export const FINALE_XP = 150;
export const XP_PER_LEVEL = 200;

export const stageXp = (info: MissionInfo, stage: Stage) => (info.finale ? FINALE_XP : STAGE_XP[stage]);
export const missionXp = (info: MissionInfo) => stagesOf(info).reduce((sum, s) => sum + stageXp(info, s), 0);

export const hasStage = (p: Progress, slug: string, stage: Stage) => p.cleared[slug]?.includes(stage) ?? false;
export const isMissionCleared = (p: Progress, info: MissionInfo) => !!info.built && stagesOf(info).every((s) => hasStage(p, info.slug, s));

export function clearStage(p: Progress, slug: string, stage: Stage): Progress {
  if (hasStage(p, slug, stage)) return p;
  return { cleared: { ...p.cleared, [slug]: [...(p.cleared[slug] ?? []), stage] } };
}

export function totalXp(p: Progress): number {
  return ALL_MISSIONS.reduce((sum, info) => sum + stagesOf(info).reduce((s, stage) => s + (hasStage(p, info.slug, stage) ? stageXp(info, stage) : 0), 0), 0);
}
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;

/** A kingdom is complete when every mission built so far is cleared. */
export function isKingdomComplete(p: Progress, k: Kingdom): boolean {
  const built = missionsOf(k).filter((x) => x.built);
  return built.length > 0 && built.every((x) => isMissionCleared(p, x));
}
export function isKingdomOpen(p: Progress, k: Kingdom): boolean {
  const i = KINGDOMS.indexOf(k);
  return i === 0 || isKingdomComplete(p, KINGDOMS[i - 1]);
}

/** Missions that come directly before this one: the previous playable one, plus its named prerequisites. */
export function prerequisites(info: MissionInfo): MissionInfo[] {
  const list = missionsOf(kingdomOf(info.slug));
  const before = list.slice(0, list.indexOf(info));
  // Skip missions still to be built when the mission itself is playable, so they never block it.
  const previous = (info.built ? before.filter((x) => x.built) : before).at(-1);
  const named = (info.requires ?? []).map((slug) => findMission(slug)!);
  return [...new Set([...(previous ? [previous] : []), ...named])];
}

export type Lock = { open: true } | { open: false; kingdom?: Kingdom; missions: MissionInfo[] };

/** Whether a mission can be entered and, if not, exactly what to clear first. */
export function missionLock(p: Progress, info: MissionInfo): Lock {
  const kingdom = kingdomOf(info.slug);
  const missing = prerequisites(info).filter((x) => !isMissionCleared(p, x));
  const previousKingdom = isKingdomOpen(p, kingdom) ? undefined : KINGDOMS[KINGDOMS.indexOf(kingdom) - 1];
  return missing.length || previousKingdom ? { open: false, kingdom: previousKingdom, missions: missing } : { open: true };
}

/** The first stage not cleared yet, or null when the mission is done. */
export const nextStage = (p: Progress, info: MissionInfo): Stage | null => stagesOf(info).find((s) => !hasStage(p, info.slug, s)) ?? null;

/** Reads saved progress, keeping only what the curriculum still knows. */
export function parseProgress(text: string | null): Progress {
  try {
    const cleared: Progress["cleared"] = {};
    const saved = JSON.parse(text ?? "{}")?.cleared ?? {};
    for (const info of ALL_MISSIONS) {
      const list: unknown[] = Array.isArray(saved[info.slug]) ? saved[info.slug] : [];
      // Filling in came later: whoever has already written the code doesn't need to go back for it.
      const stages = stagesOf(info).filter((s) => list.includes(s) || (s === "fill" && list.includes("code")));
      if (stages.length) cleared[info.slug] = stages;
    }
    return { cleared };
  } catch {
    return NO_PROGRESS;
  }
}
