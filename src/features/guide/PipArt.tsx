// Draws Pip the owl. The picture comes from scripts/art/draw_guide.py.
"use client";
import { useEffect, useState } from "react";

/** Which picture of the row each movement uses, and how long each is shown. */
const MOVES = { rest: { frames: [0, 0, 0, 0, 0, 0, 0, 3], ms: 380 }, talk: { frames: [0, 2, 0, 2, 2, 0], ms: 110 }, fly: { frames: [0, 1], ms: 170 } };

/** Pip, resting, talking or flying. Stands still for players who prefer less motion. */
export default function PipArt({ move = "rest", ...rest }: { move?: keyof typeof MOVES } & React.SVGProps<SVGSVGElement>) {
  const [tick, setTick] = useState(0);
  const { frames, ms } = MOVES[move];
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setTick((t) => t + 1), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return (
    <svg viewBox={`${frames[tick % frames.length] * 40} 0 40 40`} aria-hidden="true" {...rest}>
      <image href="/art/guide/pip.webp" width="160" height="40" className="pixels" />
    </svg>
  );
}
