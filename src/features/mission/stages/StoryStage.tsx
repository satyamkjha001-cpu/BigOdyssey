// The Story stage: the problem to solve, before any theory.
"use client";
import { LOCALS } from "@/content/stories";
import type { Guard } from "@/game/labs/types";
import type { Tale } from "@/content/missions";
import type { MissionInfo } from "@/content/curriculum";
import { DIFFICULTIES } from "@/content/curriculum";
import HeroArt from "@/features/hero/HeroArt";
import PipArt from "@/features/guide/PipArt";
import { useHero } from "@/features/hero/useHero";
import type { Onward } from "../show/Celebration";

type Props = { land: string; info: MissionInfo; tale: Tale; guard: Guard; art: string; onward: Onward; onClear: () => void };

/** Told as a conversation: the people of the land, the guard of the level, and Pip with the objective. Accepting the mission clears the stage. */
export function StoryStage({ land, info, tale, guard, art, onward, onClear }: Props) {
  const hero = useHero();
  const local = LOCALS[land];
  const talk = [["", tale.scene], [local, tale.problem], [local, tale.stakes], [guard.name, guard.says[0]], ["Pip", `So this is our mission: ${tale.goal}`]];
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="relative h-[clamp(120px,26dvh,260px)] border-b-4 border-[#e3b04b] bg-cover bg-[center_78%] pixels" style={{ backgroundImage: `url(/art/lands/${land}.webp)` }}>
        <div className="mx-auto flex h-full max-w-[1000px] items-end gap-3 px-4 sm:px-6"><HeroArt id={hero} alive className="h-[72%]" /><PipArt className="mb-1 h-[38%]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/bosses/${art}.webp`} alt="" className="pixels guard-lurk ml-auto h-[88%] object-contain" /></div>
      </div>
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">{info.name}</h2>
        <p className="font-bold">{DIFFICULTIES[info.difficulty - 1]}</p>
        <div className="mt-4 grid max-w-[70ch] gap-3">
          {talk.map(([who, text], i) => (
            <div key={text} className="unroll" style={{ animationDelay: `${i * 0.45}s`, animationFillMode: "backwards" }}>
              {!who ? <p className="text-lg">{text}</p> : <div className={`border-4 border-[#0b1220] px-4 py-2 ${who === guard.name ? "ml-auto w-fit bg-nile text-white" : who === "Pip" ? "bg-[#ecc24e]" : "w-fit bg-white"}`}><p className={`font-title text-xl leading-tight ${who === guard.name ? "text-[#ffb3a3]" : "text-ember"}`}>{who}</p><p id={who === "Pip" ? "objective" : undefined} className={who === "Pip" ? "text-lg font-bold" : ""}>{text}</p></div>}
            </div>
          ))}
        </div>
        <button id="accept" className="btn btn-go mt-6" onClick={() => { onClear(); onward.onClick?.(); }}>Take the mission</button>
      </div>
    </div>
  );
}
