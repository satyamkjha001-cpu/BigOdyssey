"use client";
import Link from "next/link";
import { useState } from "react";
import type { Kingdom } from "@/game/world/curriculum";
import { STORIES } from "@/game/world/stories";
import { Vista } from "./Landmark";

/** Tells a land's story, one beat at a time, before its missions appear. */
export default function Opening({ kingdom: k, open, onDone }: { kingdom: Kingdom; open: boolean; onDone: () => void }) {
  const { beats, seal } = STORIES[k.slug];
  const [at, setAt] = useState(0);
  const last = at === beats.length - 1;
  return (
    <main className="flex h-dvh flex-col bg-wood short:flex-row">
      <div className="min-h-0 flex-1"><Vista slug={k.slug} land={k.land} /></div>
      <section className="max-h-[70%] overflow-y-auto border-t-4 border-[#a9803f] bg-pale short:max-h-none short:w-1/2 short:border-l-4 short:border-t-0">
        <div className="mx-auto flex max-w-[720px] flex-col px-5 py-5 sm:py-7 short:py-3">
          <div className="flex items-center justify-between gap-4 text-[15px] font-bold">
            <Link href="/" className="inline-flex min-h-11 items-center underline">Treasure map</Link>
            {!last && <button id="skip-story" className="min-h-11 cursor-pointer underline" onClick={onDone}>Skip the story</button>}
          </div>
          <h1 className="font-title text-[clamp(26px,5vw,42px)] leading-tight short:text-2xl">{k.name}</h1>
          <p key={at} id="beat" aria-live="polite" className="unroll mt-3 min-h-[7.5em] text-lg sm:min-h-[5em] sm:text-xl short:min-h-0 short:text-base">{beats[at]}</p>
          {last && <p className="mt-2 font-bold">{k.slug === "complexity-citadel" ? "Here lies" : "Hidden here:"} {seal}</p>}
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-[15px]">{at + 1} of {beats.length}</p>
            <div className="flex gap-3">
              {at > 0 && <button id="story-back" className="btn" onClick={() => setAt(at - 1)}>Back</button>}
              <button id="story-next" className="btn btn-go" onClick={() => (last ? onDone() : setAt(at + 1))}>{!last ? "Go on" : open ? "Begin the hunt" : "See what lies ahead"}</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
