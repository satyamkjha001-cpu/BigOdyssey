// The Story stage: the problem to solve, before any theory.
"use client";
import type { Tale } from "@/content/missions";
import type { MissionInfo } from "@/content/curriculum";
import { DIFFICULTIES } from "@/content/curriculum";
import HeroArt from "@/features/hero/HeroArt";
import PipArt from "@/features/guide/PipArt";
import { useHero } from "@/features/hero/useHero";
import type { Onward } from "../show/Celebration";

type Props = { land: string; info: MissionInfo; tale: Tale; onward: Onward; onClear: () => void };

/** What is happening, what is wrong, what to do and why it matters. Accepting the mission clears the stage. */
export function StoryStage({ land, info, tale, onward, onClear }: Props) {
  const hero = useHero();
  const parts = [["What's happening", tale.scene], ["The problem", tale.problem], ["Your mission", tale.goal], ["Why it matters", tale.stakes]];
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="relative h-[clamp(120px,26dvh,260px)] border-b-4 border-[#e3b04b] bg-cover bg-[center_78%] pixels" style={{ backgroundImage: `url(/art/lands/${land}.webp)` }}>
        <div className="mx-auto flex h-full max-w-[1000px] items-end gap-3 px-4 sm:px-6"><HeroArt id={hero} alive className="h-[72%]" /><PipArt className="mb-1 h-[38%]" /></div>
      </div>
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">{info.name}</h2>
        <p className="font-bold">{DIFFICULTIES[info.difficulty - 1]}</p>
        <dl className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2">
          {parts.map(([name, text], i) => (
            <div key={name} className="unroll" style={{ animationDelay: `${i * 0.18}s`, animationFillMode: "backwards" }}>
              <dt className={`text-xl font-bold ${i === 2 ? "text-ember" : ""}`}>{name}</dt><dd className="mt-0.5 max-w-[60ch]">{text}</dd>
            </div>
          ))}
        </dl>
        <button id="accept" className="btn btn-go mt-6" onClick={() => { onClear(); onward.onClick?.(); }}>Take the mission</button>
      </div>
    </div>
  );
}
