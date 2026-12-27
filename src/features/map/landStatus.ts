// Works out how each land should look on the map. No drawing here.
import { KINGDOMS, missionsOf, type Kingdom } from "@/content/curriculum";
import { isKingdomComplete, isKingdomOpen, isMissionCleared, type Progress } from "@/game/progress/progress";

export type LandStatus = {
  open: boolean;
  won: boolean;
  /** Missions that can be played today, and how many are cleared. */
  built: number;
  cleared: number;
  /** The land to finish first. */
  before?: Kingdom;
  /** Where the player should go now. */
  goal: string;
};

/** The first open land with something left to play. When all of those are won, the next land still being built. */
export function goalOf(p: Progress): { land: Kingdom; playable: boolean } {
  const next = KINGDOMS.find((k) => isKingdomOpen(p, k) && !isKingdomComplete(p, k) && missionsOf(k).some((m) => m.built));
  return next ? { land: next, playable: true } : { land: KINGDOMS.find((k) => isKingdomOpen(p, k) && !isKingdomComplete(p, k)) ?? KINGDOMS[KINGDOMS.length - 1], playable: false };
}

/** Everything the map and the card need to know about one land. */
export function landStatus(p: Progress, k: Kingdom): LandStatus {
  const missions = missionsOf(k).filter((m) => m.built);
  return {
    open: isKingdomOpen(p, k), won: isKingdomComplete(p, k), built: missions.length,
    cleared: missions.filter((m) => isMissionCleared(p, m)).length,
    before: KINGDOMS[KINGDOMS.indexOf(k) - 1], goal: goalOf(p).land.slug,
  };
}

/** The same in a few words, for name tags and screen readers. */
export function statusText(s: LandStatus) {
  if (!s.open) return "Locked";
  if (!s.built) return "Coming soon";
  return s.won ? "Seal won" : `${s.cleared} of ${s.built} ${s.built === 1 ? "level" : "levels"}`;
}
