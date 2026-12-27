"use client";
import Link from "next/link";
import { useProgress } from "@/account/store";
import { findKingdom, stagesOf } from "@/game/world/curriculum";
import { isMissionCleared, missionLock, missionXp, nextStage, NO_PROGRESS, prerequisites, isKingdomComplete, isKingdomOpen } from "@/game/world/progress";
import AccountLink from "./AccountLink";
import { useState } from "react";
import { STORIES } from "@/game/world/stories";
import { Vista } from "./Landmark";
import Opening from "./Opening";
import { storyHeard, useStoriesHeard } from "./useStories";
import XpBadge from "./XpBadge";
import { Lock } from "./mission/MissionPage";

export default function KingdomPage({ slug }: { slug: string }) {
  const saved = useProgress();
  const heard = useStoriesHeard();
  const [again, setAgain] = useState(false);
  const progress = saved ?? NO_PROGRESS;
  const k = findKingdom(slug)!;
  if (!saved || !heard) return <main className="h-dvh bg-wood" aria-busy="true" />;
  if (again || !heard.includes(slug)) return <Opening kingdom={k} open={isKingdomOpen(progress, k)} onDone={() => { storyHeard(slug); setAgain(false); scrollTo(0, 0); }} />;
  const { seal } = STORIES[slug];
  return (
    <main className="min-h-dvh">
      <header className="bg-wood text-white">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Link href="/" className="inline-flex min-h-11 items-center font-bold underline">Treasure map</Link>
          <div className="flex items-center gap-3"><AccountLink /><XpBadge progress={saved} /></div>
        </div>
        <div className="h-[clamp(170px,32vw,340px)] border-y-4 border-[#a9803f]"><Vista slug={k.slug} land={k.land} /></div>
        <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
          <h1 className="font-title text-[clamp(28px,5vw,48px)] leading-tight">{k.name}</h1>
          <p className="mt-1 text-lg">{k.topic}. {isKingdomComplete(progress, k) ? `You hold ${seal}.` : `Clear each mission to win ${seal}.`}</p>
          <button id="story-again" className="min-h-11 cursor-pointer font-bold underline" onClick={() => setAgain(true)}>Hear the story again</button>
        </div>
      </header>
      <div className="px-4 pb-16 pt-8 sm:px-6" style={{ background: `color-mix(in srgb, ${k.land[0]} 45%, #f0deb0)` }}>
        <ol className="mx-auto grid max-w-[820px] gap-8">
          {k.locations.map((l) => (
            <li key={l.name}>
              <h2 className="font-title text-2xl">{l.name}</h2>
              <p>{l.topic}</p>
              <ul className="mt-3 grid gap-3">
                {l.missions.map((x) => {
                  const lock = missionLock(progress, x);
                  const cleared = isMissionCleared(progress, x);
                  const needs = lock.open ? [] : lock.missions.length ? lock.missions.map((y) => y.name) : [`all of ${lock.kingdom!.name}`];
                  const next = nextStage(progress, x);
                  const done = stagesOf(x).length - (next ? stagesOf(x).length - stagesOf(x).indexOf(next) : 0);
                  return (
                    <li key={x.slug} className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl p-4 ${lock.open && x.built ? "bg-pale" : "bg-pale/60"} ${x.finale ? "outline-4 outline-ember" : ""}`}>
                      <div className="flex-1 basis-60">
                        <h3 className="text-xl font-bold leading-tight">{x.finale && "Boss: "}{x.name}</h3>
                        <p>{x.concept}</p>
                        {!lock.open && <p className="mt-1 text-[15px]">Needs {needs.join(", ")}</p>}
                        {lock.open && !x.built && prerequisites(x).length > 0 && <p className="mt-1 text-[15px]">Follows {prerequisites(x).map((y) => y.name).join(", ")}</p>}
                      </div>
                      {!x.built ? <p className="flex items-center gap-2 font-bold">{!lock.open && <Lock />}Coming soon</p>
                        : !lock.open ? <p className="flex items-center gap-2 font-bold"><Lock />Locked</p>
                        : <div className="flex items-center gap-4">
                            <p className="text-right text-[15px] leading-tight"><strong className="block">{missionXp(x)} XP</strong>{cleared ? "Cleared" : `${done} of ${stagesOf(x).length} stages`}</p>
                            <Link href={`/missions/${x.slug}`} className={`btn flex items-center ${cleared ? "" : "btn-go"}`}>{cleared ? "Replay" : done ? "Continue" : x.finale ? "Fight" : "Start"}</Link>
                          </div>}
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
