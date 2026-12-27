/**
 * Rules of the Search Desert mission. Nothing here knows about Phaser or React,
 * so a 3D view can replace the 2D one without touching this file.
 * Positions are 0-based; people see them as position + 1.
 */

export type Side = "left" | "right";
export type Phase = "choose" | "decide" | "won" | "lost";

export type Opening = {
  index: number;
  value: number;
  /** Tombs still possible just before this one was opened. */
  rangeSize: number;
  /** Tombs this opening removes even if the scroll is on the larger side. */
  guaranteed: number;
  /** Tombs actually removed. Null until a side is buried. */
  removed: number | null;
};

export type MissionEvent = "start" | "too-small" | "too-big" | "buried" | "wrong-side" | "won" | "lost";

export type Mission = {
  readonly values: readonly number[];
  readonly targetIndex: number;
  readonly target: number;
  readonly maxTorches: number;
  torches: number;
  lo: number;
  hi: number;
  phase: Phase;
  openings: Opening[];
  wrongSides: number;
  event: MissionEvent;
};

/** How many tombs stand in the desert. */
export const TOMBS = 1000;
/** Ten halvings are enough for 1,000 tombs. */
export const TORCHES = 10;

/** Small seeded generator, so a mission can be replayed exactly. */
function randomFrom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** How many openings pure halving needs to reach a position. */
export function halvingSteps(length: number, index: number): number {
  let lo = 0;
  let hi = length - 1;
  for (let steps = 1; lo <= hi; steps++) {
    const mid = (lo + hi) >> 1;
    if (mid === index) return steps;
    if (mid < index) lo = mid + 1;
    else hi = mid - 1;
  }
  return Infinity;
}

/** Makes a desert. The same seed always gives the same one. */
export function createMission(seed: number, tombs = TOMBS, torches = TORCHES): Mission {
  const random = randomFrom(seed);
  const values: number[] = [];
  let value = 0;
  let pace = 4;
  for (let i = 0; i < tombs; i++) {
    // The gaps change along the row, so the target's size doesn't give away its position.
    if (i % 60 === 0) pace = 1 + Math.floor(random() ** 3 * 30);
    value += 1 + Math.floor(random() * pace);
    values.push(value);
  }
  // Skip scrolls that halving would stumble on early, or that walking would reach quickly.
  const interesting = values
    .map((_, i) => i)
    .filter((i) => i >= tombs * 0.15 && halvingSteps(tombs, i) >= Math.log2(tombs) - 3);
  const targetIndex = interesting[Math.floor(random() * interesting.length)];
  return {
    values, targetIndex, target: values[targetIndex], maxTorches: torches, torches,
    lo: 0, hi: tombs - 1, phase: "choose", openings: [], wrongSides: 0, event: "start",
  };
}

/** Spends a torch to read one tomb. Moves that aren't allowed change nothing. */
export function openTomb(m: Mission, index: number): Mission {
  if (m.phase !== "choose" || !Number.isInteger(index) || index < m.lo || index > m.hi) return m;
  const value = m.values[index];
  const opening: Opening = {
    index, value,
    rangeSize: m.hi - m.lo + 1,
    guaranteed: Math.min(index - m.lo, m.hi - index) + 1,
    removed: null,
  };
  const next = { ...m, torches: m.torches - 1, openings: [...m.openings, opening] };
  if (index === m.targetIndex) return { ...next, phase: "won", event: "won" };
  if (next.torches === 0) return { ...next, phase: "lost", event: "lost" };
  return { ...next, phase: "decide", event: value < m.target ? "too-small" : "too-big" };
}

/** Removes one side. Choosing the wrong side costs a torch. */
export function bury(m: Mission, side: Side): Mission {
  if (m.phase !== "decide") return m;
  const last = m.openings[m.openings.length - 1];
  const correct: Side = last.value < m.target ? "left" : "right";
  if (side !== correct) {
    const torches = m.torches - 1;
    return {
      ...m, torches, wrongSides: m.wrongSides + 1,
      phase: torches === 0 ? "lost" : "decide",
      event: torches === 0 ? "lost" : "wrong-side",
    };
  }
  const lo = side === "left" ? last.index + 1 : m.lo;
  const hi = side === "right" ? last.index - 1 : m.hi;
  const removed = last.rangeSize - (hi - lo + 1);
  return {
    ...m, lo, hi, phase: "choose", event: "buried",
    openings: [...m.openings.slice(0, -1), { ...last, removed }],
  };
}

export type Badge = { name: string; how: string; earned: boolean };

/** The awards for a finished mission. */
export function badges(m: Mission): Badge[] {
  const won = m.phase === "won";
  return [
    { name: "Scroll found", how: "Reach the scroll before dark", earned: won },
    { name: "Steady hand", how: "Never bury the wrong side", earned: won && m.wrongSides === 0 },
    {
      name: "Master of halves", how: "Open near the middle every time",
      earned: won && m.openings.every((o) => o.guaranteed / o.rangeSize >= 0.4),
    },
  ];
}
