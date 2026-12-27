// Achievements are worked out from the saved stages, so there is nothing extra to store.
import { ALL_MISSIONS, KINGDOMS, findMission, type MissionInfo } from "@/content/curriculum";
import { hasStage, isKingdomComplete, isMissionCleared, type Progress } from "./progress";

export type Achievement = { id: string; name: string; text: string; have: number; need: number; done: boolean };

const count = (p: Progress, test: (info: MissionInfo) => boolean) => ALL_MISSIONS.filter((x) => p.cleared[x.slug] && test(x)).length;

/** Every achievement, with how far the player is. */
export function achievementsOf(p: Progress): Achievement[] {
  const cleared = count(p, (x) => isMissionCleared(p, x));
  const coded = count(p, (x) => hasStage(p, x.slug, "code"));
  const flawless = count(p, (x) => hasStage(p, x.slug, "flawless"));
  const unaided = count(p, (x) => hasStage(p, x.slug, "unaided"));
  const worlds = KINGDOMS.filter((k) => isKingdomComplete(p, k)).length;
  const list: [string, string, string, number, number][] = [
    ["first-steps", "First Steps", "Clear your first level", cleared, 1],
    ["pathfinder", "Pathfinder", "Clear 10 levels", cleared, 10],
    ["veteran", "Veteran", "Clear 40 levels", cleared, 40],
    ["seal-bearer", "Seal Bearer", "Complete a world", worlds, 1],
    ["halfway", "Halfway There", "Complete 8 worlds", worlds, 8],
    ["sharp-mind", "Sharp Mind", "Finish 5 challenges without a mistake", flawless, 5],
    ["perfectionist", "Perfectionist", "Finish 25 challenges without a mistake", flawless, 25],
    ["coder", "Spellwright", "Write 10 working algorithms", coded, 10],
    ["lone-coder", "Lone Coder", "Write 5 algorithms without a hint", unaided, 5],
    ["expert", "Expert", "Clear 3 Expert levels", count(p, (x) => x.difficulty === 5 && isMissionCleared(p, findMission(x.slug)!)), 3],
  ];
  return list.map(([id, name, text, have, need]) => ({ id, name, text, have: Math.min(have, need), need, done: have >= need }));
}
