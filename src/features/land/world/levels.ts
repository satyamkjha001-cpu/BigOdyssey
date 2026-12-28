// What the map, the hover card, the briefing and the list all need to know about each level of a land.
import { missionsOf, stagesOf, type Kingdom, type MissionInfo } from "@/content/curriculum";
import { hasStage, isMissionCleared, missionLock, missionXp, nextStage, type Progress } from "@/game/progress/progress";

export type Level = { info: MissionInfo; number: number; open: boolean; cleared: boolean; started: boolean; done: number; stages: number; xp: number; place: string; /** A final boss that hasn't shown itself yet. */ hidden: boolean; /** What to clear first, in words. */ needs: string; /** What the button says. */ action: string };

export function levelsOf(land: Kingdom, progress: Progress): Level[] {
  return missionsOf(land).map((info, i) => {
    const lock = missionLock(progress, info), cleared = isMissionCleared(progress, info), stages = stagesOf(info), done = stages.filter((s) => hasStage(progress, info.slug, s)).length, started = done > 0 && nextStage(progress, info) !== null;
    return {
      info, number: i + 1, open: lock.open, hidden: !!info.finale && !lock.open, cleared, started, done, stages: stages.length, xp: missionXp(info), place: land.locations.find((l) => l.missions.includes(info))!.name,
      needs: lock.open ? "" : info.finale && lock.missions.length ? `${lock.missions.length} more ${lock.missions.length === 1 ? "item" : "items"}` : lock.missions.length ? lock.missions.map((y) => y.name).join(", ") : `all of ${lock.kingdom!.name}`,
      action: cleared ? "Replay" : started ? "Continue" : info.finale ? "Fight" : "Start",
    };
  });
}
/** The level to play now: the first that is open and not cleared, or the last one when all are done. */
export const currentLevel = (levels: Level[]) => levels.find((l) => l.open && !l.cleared) ?? levels.filter((l) => l.open).at(-1) ?? levels[0];
