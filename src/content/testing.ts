// A switch for trying out the game without playing through it.

/**
 * true:  every world, mission and stage is open.
 * false: the normal game, where each one opens the next.
 */
const UNLOCK_EVERYTHING = true;

/** Only works with `npm run dev`. The published game and the automatic tests always keep their locks. */
export const locksOff = UNLOCK_EVERYTHING && process.env.NODE_ENV === "development";
