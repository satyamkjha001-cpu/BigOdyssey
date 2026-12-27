// Arriving in a land: the hero walks in, Pip flies along, and then Pip tells the land's story.
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Kingdom } from "@/content/curriculum";
import { arrivalLines } from "@/content/guide";
import { HEROES } from "@/content/heroes";
import Speech from "@/features/guide/Speech";
import { useHero } from "@/features/hero/useHero";
import Vista from "./Vista";

/** How long the arrival lasts before Pip starts talking. Shorter on upright screens, where the page below makes room to see the hero. */
const ARRIVAL = { wide: 3400, tall: 1700 };

/** Plays the arrival, then the story. A tap anywhere jumps ahead to the story. */
export default function Opening({ kingdom: k, open, onDone }: { kingdom: Kingdom; open: boolean; onDone: () => void }) {
  const hero = useHero();
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setArrived(true), still ? 0 : matchMedia("(orientation: portrait)").matches ? ARRIVAL.tall : ARRIVAL.wide);
    return () => clearTimeout(timer);
  }, []);
  return (
    <main className="flex h-dvh flex-col overflow-clip bg-wood short:flex-row" onClick={() => setArrived(true)}>
      <div className="relative min-h-0 min-w-0 flex-1 overflow-clip">
        <div className="land-in h-full"><Vista hero={hero} slug={k.slug} arriving /></div>
        {/* Clouds part as the land comes into view. */}
        <span className="veil veil-left" aria-hidden="true" /><span className="veil veil-right" aria-hidden="true" />
        <h1 className="arrival-title pointer-events-none absolute inset-x-0 top-[9%] max-sm:top-[13%] short:top-[20%] px-4 text-center font-title leading-[.95] text-white [text-shadow:0_4px_0_#0b1220,0_0_18px_#0b1220]">
          <span className="block text-[clamp(22px,3.4vw,40px)]">Welcome to</span><span className="block text-[clamp(40px,9vw,104px)] text-[#ffd76a] short:text-5xl">{k.name}</span>
        </h1>
        <Link href="/" className="absolute left-3 top-3 inline-flex min-h-11 items-center bg-night/85 px-3 text-[15px] font-bold text-white underline">Treasure map</Link>
      </div>
      {arrived && (
        <section className="story-in overflow-y-auto border-t-4 border-[#e3b04b] bg-pale short:flex short:items-center short:border-l-4 short:border-t-0">
          <div className="mx-auto w-full max-w-[860px] px-4 py-4 sm:px-6 sm:py-6 short:py-3">
            <Speech id="story" lines={arrivalLines(HEROES.find((h) => h.id === hero)!.name, k, open)} doneLabel={open ? "Begin the hunt" : "See what lies ahead"} onDone={onDone} />
          </div>
        </section>
      )}
    </main>
  );
}
