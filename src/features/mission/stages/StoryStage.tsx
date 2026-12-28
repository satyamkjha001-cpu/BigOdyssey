// The Story stage: the problem to solve, told in the land itself, before any theory.
"use client";
import { useEffect, useRef, useState } from "react";
import { DIFFICULTIES, type MissionInfo } from "@/content/curriculum";
import { HEROES } from "@/content/heroes";
import type { Tale } from "@/content/missions";
import { LOCALS } from "@/content/stories";
import PipArt from "@/features/guide/PipArt";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import Scenery from "@/features/stage/Scenery";
import type { Guard } from "@/game/labs/types";
import type { Shot } from "@/game/presentation/presentation";
import type { Onward } from "../show/Celebration";

type Props = { land: string; info: MissionInfo; tale: Tale; guard: Guard; art: string; onward: Onward; onClear: () => void };
type Line = { who: string; text: string; shot: Shot; dim?: boolean };
/** Helpers who aren't people have no picture to stand there with. */
const NO_PICTURE = ["search-desert", "string-woods"];

/** One line at a time, while the camera flies to the place of the level. Accepting the mission clears the stage. */
export function StoryStage({ land, info, tale, guard, art, onward, onClear }: Props) {
  const hero = useHero(), local = LOCALS[land];
  const lines: Line[] = [
    { who: "", text: tale.scene, shot: "wide" }, { who: local, text: tale.problem, shot: "near" }, { who: local, text: tale.stakes, shot: "close" },
    { who: guard.name, text: guard.says[0], shot: "close", dim: true }, { who: "Pip", text: `So this is our mission: ${tale.goal}`, shot: "near" },
  ];
  const [at, setAt] = useState(0);
  const line = lines[at], last = at === lines.length - 1, evil = line.who === guard.name;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, [last]);
  const other = HEROES.find((h) => h.id !== hero)!.id;
  return (
    <div className="play-world" id="story-scene">
      <Scenery land={land} level={info.slug} shot={line.shot} dim={line.dim} />
      {!at && <div className="battle-title"><h2 className="font-title">{info.name}</h2><p>{DIFFICULTIES[info.difficulty - 1]}</p></div>}
      <div className="cast" aria-hidden="true">
        <HeroArt id={hero} alive className="cast-hero" />
        <PipArt className={`cast-pip ${line.who === "Pip" ? "cast-speaks" : ""}`} />
        {!NO_PICTURE.includes(land) && at > 0 && !evil && <HeroArt id={other} alive className={`cast-local ${line.who === local ? "cast-speaks" : ""}`} />}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {evil && <img src={`/art/bosses/${art}.webp`} alt="" className={`pixels cast-guard guard-${guard.motion}`} />}
      </div>
      <section className="tale tale-over" aria-label="Story">
        <div key={at} className="ending-in" aria-live="polite">{line.who && <p className="font-title text-2xl leading-none text-ember">{line.who}</p>}<p id={last ? "objective" : undefined} className={`mt-1 min-h-[3em] max-w-[70ch] text-lg sm:text-xl ${last ? "font-bold" : ""}`}>{line.text}</p></div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[15px] font-bold">{at + 1} / {lines.length}</span>
          <div className="flex items-center gap-3">
            {at > 0 && <button id="tale-back" className="min-h-11 cursor-pointer font-bold underline" onClick={() => setAt(at - 1)}>Back</button>}
            {!last && <button id="tale-skip" className="min-h-11 cursor-pointer font-bold underline" onClick={() => setAt(lines.length - 1)}>Skip</button>}
            {last ? <button ref={button} id="accept" className="btn btn-go" onClick={() => { onClear(); onward.onClick?.(); }}>Take the mission</button> : <button ref={button} id="tale-next" className="btn btn-go" onClick={() => setAt(at + 1)}>Go on</button>}
          </div>
        </div>
      </section>
    </div>
  );
}
