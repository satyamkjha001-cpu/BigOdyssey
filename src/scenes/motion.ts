// How the hero moves: speeds, gravity, and the sizes of everything solid. No drawing here, so it can be tested alone.

/** Solid sizes in world units. The hero and the stones can never overlap. */
export const HERO = { w: 32, h: 96 };
export const STONE = { w: 76, h: 110 };
/** Where the hero stands to read a stone: right beside it, not inside it. */
export const BESIDE = (STONE.w + HERO.w) / 2 + 4;

/** Change these to make the hero lighter, faster or heavier. */
export const FEEL = {
  gravity: 1900,
  /** Reaches about 175 units: enough to clear a stone, not a stone on a hill. */
  jump: 815,
  walk: 280,
  run: 430,
  /** How quickly the hero gets going and stops. Turning in the air is harder. */
  grip: 2600,
  airGrip: 1500,
  topFall: 950,
  /** Walking into a stone or ledge climbs it. Set to false to need the jump button. */
  climbs: true,
  /** A jump still counts this many milliseconds after walking off an edge. */
  lateJump: 90,
  /** A jump pressed this early happens on landing. */
  earlyJump: 130,
};

/** Moves a speed towards the one wanted, by no more than `most`. */
export const towards = (now: number, wanted: number, most: number) => (now < wanted ? Math.min(wanted, now + most) : Math.max(wanted, now - most));

export type Point = { x: number; y: number };
const ease = (k: number) => { const t = Math.min(1, Math.max(0, k)); return t * t * (3 - 2 * t); };

/** The height a leap must reach: above every stone between two places. `stones` gives the foot of each stone. */
export function leapTop(from: Point, to: Point, stones: Point[]) {
  const [low, high] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
  const between = stones.filter((s) => s.x > low - HERO.w && s.x < high + HERO.w && Math.abs(s.x - to.x) + Math.abs(s.x - from.x) < high - low + 1);
  return between.length ? Math.min(from.y, to.y, ...between.map((s) => s.y - STONE.h)) - 30 : null;
}

/** Where the hero's feet are at moment `k` (0 to 1) of a leap: up first, then across, then down. */
export function leapAt(from: Point, to: Point, top: number, k: number): Point {
  const x = from.x + (to.x - from.x) * ease((k - 0.24) / 0.52);
  const up = Math.min(1, k / 0.35), down = Math.max(0, (k - 0.65) / 0.35);
  const y = k < 0.5 ? from.y + (top - from.y) * (1 - (1 - up) ** 2) : top + (to.y - top) * down ** 2;
  return { x, y };
}
