// The pixel-art view of a land, behind its story and its title. Drawn by scripts/art/draw_scenes.py.
"use client";
import { useEffect, useState } from "react";
import { FRAMES, type HeroId } from "@/content/heroes";
import PipArt from "@/features/guide/PipArt";
import HeroArt from "@/features/hero/HeroArt";

/** What drifts through the air of each land, and which way: ash rises, snow falls, sand blows sideways. */
const AIR: Record<string, { color: string; dx: number; dy: number }> = {
  "array-kingdom": { color: "#fff6d5", dx: 40, dy: -14 },
  "search-desert": { color: "#ffe6a8", dx: 100, dy: 6 },
  "sorting-volcano": { color: "#ffb060", dx: 14, dy: -80 },
  "string-woods": { color: "#dcea9a", dx: 20, dy: 40 },
  "linked-list-riverlands": { color: "#ffffff", dx: 50, dy: 8 },
  "stack-fortress": { color: "#efe6cf", dx: 60, dy: 12 },
  "queue-city": { color: "#ffe3a0", dx: 24, dy: -18 },
  "hash-harbour": { color: "#ffffff", dx: -60, dy: -5 },
  "recursion-mountains": { color: "#ffffff", dx: -24, dy: 70 },
  "tree-kingdom": { color: "#c8e070", dx: 34, dy: 52 },
  "trie-grove": { color: "#eaf07a", dx: 16, dy: -24 },
  "graph-empire": { color: "#f9e3bf", dx: 70, dy: -6 },
  "dynamic-programming-kingdom": { color: "#ffb9cd", dx: 30, dy: 48 },
  "greedy-kingdom": { color: "#fff0a0", dx: 12, dy: 60 },
  "bit-lighthouse": { color: "#f6efc4", dx: 0, dy: -10 },
  "complexity-citadel": { color: "#ffeec2", dx: 10, dy: -36 },
};

/** The hero walking for as long as the arrival lasts, then standing. */
function Walker({ hero }: { hero: HeroId }) {
  const [step, setStep] = useState(0);
  const walking = step < 24;
  useEffect(() => {
    if (!walking) return;
    const timer = setTimeout(() => setStep((s) => (matchMedia("(prefers-reduced-motion: reduce)").matches ? 24 : s + 1)), 125);
    return () => clearTimeout(timer);
  }, [step, walking]);
  return <HeroArt id={hero} pose={walking ? FRAMES.walk[step % 4] : FRAMES.idle[0]} alive={!walking} x="150" y="124" width="48" height="56" />;
}

/** Fills its box, however wide or tall. The hero and the landmark stand near the middle so they are never cut off. */
export default function Vista({ slug, hero, arriving }: { slug: string; hero: HeroId; /** The hero walks in, with Pip flying behind. */ arriving?: boolean }) {
  const air = AIR[slug];
  return (
    <svg viewBox="0 0 480 200" preserveAspectRatio="xMidYMax slice" className="block h-full w-full" aria-hidden="true">
      <image href={`/art/lands/${slug}.webp`} width="480" height="200" className="pixels" />
      {arriving ? <><g className="walk-in"><Walker hero={hero} /></g><g className="fly-in"><PipArt move="fly" x="196" y="104" width="30" height="30" /></g></> : <HeroArt id={hero} alive x="150" y="124" width="48" height="56" />}
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} className="mote" x={110 + ((i * 67) % 260)} y={30 + ((i * 43) % 130)} width={1 + (i % 2)} height={1 + (i % 2)} fill={air.color}
          style={{ "--dx": `${air.dx}px`, "--dy": `${air.dy}px`, "--time": `${5 + (i % 5)}s`, "--wait": `${-(i % 7)}s` } as React.CSSProperties} />
      ))}
    </svg>
  );
}
