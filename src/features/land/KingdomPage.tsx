// A land: its opening story on the first visit, then its adventure map. The same levels are also there as a list.
"use client";
import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/features/account/store";
import { findKingdom, missionsOf } from "@/content/curriculum";
import { isMissionCleared, NO_PROGRESS, isKingdomComplete, isKingdomOpen } from "@/game/progress/progress";
import AccountLink from "@/features/account/AccountLink";
import { STORIES } from "@/content/stories";
import Opening from "./Opening";
import { markHeard, useHeard } from "@/features/guide/useHeard";
import XpBadge from "@/features/account/XpBadge";
import Achievements from "@/features/shared/Achievements";
import { setCalm, useCalm } from "@/features/shared/useEffects";
import AdventureMap from "./world/AdventureMap";
import LevelTrail from "./LevelTrail";

/** Shows the story until it has been heard, then the map. */
export default function KingdomPage({ slug }: { slug: string }) {
  const saved = useProgress();
  const heard = useHeard();
  const calm = useCalm();
  const [again, setAgain] = useState(false);
  const [list, setList] = useState(false);
  const progress = saved ?? NO_PROGRESS;
  const k = findKingdom(slug)!;
  if (!saved || !heard) return <main className="h-dvh bg-wood" aria-busy="true" />;
  if (again || !heard.includes(slug)) return <Opening kingdom={k} open={isKingdomOpen(progress, k)} onDone={() => { markHeard(slug); setAgain(false); scrollTo(0, 0); }} />;
  const { seal } = STORIES[slug];
  const won = missionsOf(k).filter((x) => isMissionCleared(progress, x)).length, all = missionsOf(k).length;
  const status = isKingdomComplete(progress, k) ? `You hold ${seal}.` : `Clear every level to win ${seal}.`;
  const choices = (
    <>
      <button id="toggle-view" className="hud-link" onClick={() => { setList(!list); scrollTo(0, 0); }}>{list ? "Show the map" : "Show as a list"}</button>
      <button id="story-again" className="hud-link" onClick={() => setAgain(true)}>Hear the story again</button>
      <button id="effects" className="hud-link" aria-pressed={calm} onClick={() => setCalm(!calm)}>{calm ? "Turn on full effects" : "Reduce effects"}</button>
    </>
  );
  return (
    <main className={list ? "min-h-dvh" : "relative flex h-dvh flex-col overflow-hidden bg-night"}>
      <header className="relative z-20 border-b-4 border-[#e3b04b] bg-wood text-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-3 px-3 py-1.5 sm:px-5">
          <div className="min-w-0">
            <Link href="/" className="inline-flex min-h-8 items-center text-[15px] font-bold underline">Treasure map</Link>
            <h1 className="truncate font-title text-[clamp(26px,4vw,40px)] leading-none">{k.name}</h1>
          </div>
          <p className="max-w-[46ch] text-center text-[15px] leading-snug max-lg:hidden">{k.topic}. {status}</p>
          <div className="flex items-center gap-3">
            <p className="whitespace-nowrap font-bold" aria-label={`${won} of ${all} levels cleared`}><span className="text-[#ffd76a]" aria-hidden="true">★</span> {won}/{all}</p>
            <XpBadge progress={saved} />
            <details className="hud-menu"><summary aria-label="More">☰</summary><div><AccountLink />{choices}</div></details>
          </div>
        </div>
      </header>
      {list ? (
        <div className="px-4 pb-16 pt-6 sm:px-6" style={{ background: `color-mix(in srgb, ${k.land[0]} 45%, #f0deb0)` }}>
          <p className="mx-auto mb-4 max-w-[900px] text-lg">{k.topic}. {status}</p>
          <LevelTrail land={k} progress={progress} />
          <div className="mx-auto mt-6 max-w-[900px]"><Achievements progress={progress} /></div>
        </div>
      ) : <AdventureMap key={slug} land={k} progress={progress} />}
    </main>
  );
}
