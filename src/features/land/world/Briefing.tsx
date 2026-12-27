// Opens when a place on the map is chosen: its story, its problem and the idea that helps.
"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { DIFFICULTIES } from "@/content/curriculum";
import { findContent } from "@/content/missions";
import { Lock } from "@/features/shared/Lock";
import type { Level } from "./levels";

export const Hardness = ({ level }: { level: number }) => <span className="inline-flex items-center gap-1.5"><span className="flex gap-0.5" aria-hidden="true">{DIFFICULTIES.map((d, k) => <i key={d} className={`block h-3 w-2 ${k < level ? "bg-[#ffb84a]" : "bg-white/25"}`} />)}</span>{DIFFICULTIES[level - 1]}</span>;

export default function Briefing({ land, level, onClose }: { land: string; level: Level; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); }, []);
  const { info, open, cleared } = level, { tale, idea, story, boss } = findContent(info.slug)!;
  return (
    <dialog ref={box} id="briefing" className="briefing" aria-labelledby="briefing-name" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current!.close(); }}>
      <div className="briefing-page">
        <div className="briefing-art" style={{ backgroundImage: `url(/art/adventure/${land}/land.webp)`, "--spot": `var(--at-${info.slug}, 50% 50%)` } as React.CSSProperties}>
          <p className="briefing-place">{level.place}</p>
        </div>
        <div className="p-4 sm:p-6">
          <p className="font-bold text-ember">{info.finale ? "Final boss" : `Level ${level.number}`}{cleared ? ", cleared" : ""}</p>
          <h2 id="briefing-name" className="font-title text-[clamp(32px,6vw,48px)] leading-none">{info.name}</h2>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 bg-nile px-3 py-1.5 text-white"><Hardness level={info.difficulty} /><strong>{level.xp} XP</strong><span>{info.finale ? "Six stages and a victory" : `${level.done} of ${level.stages} stages`}</span></p>
          {!open && <p className="mt-3 flex items-center gap-2 bg-[#0b1220] px-3 py-2 text-white"><Lock /><span><strong>The gate is shut.</strong> First clear {level.needs}.</span></p>}
          <p className="mt-3 max-w-[62ch]">{tale?.scene ?? story}</p>
          {boss && <p className="mt-3 max-w-[62ch]"><strong>{boss.name}</strong> guards this place: “{boss.taunt}”</p>}
          {tale && <dl className="mt-3 grid gap-3">
            <div><dt className="font-bold">The problem</dt><dd className="max-w-[62ch]">{tale.problem}</dd></div>
            <div><dt className="font-bold">Your mission</dt><dd className="max-w-[62ch]">{tale.goal}</dd></div>
          </dl>}
          <p className="mt-3"><strong>You will learn:</strong> {idea?.name ?? info.concept}</p>
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t-4 border-[#e3b04b] bg-nile px-4 py-3">
        <button id="briefing-close" className="btn" onClick={() => box.current!.close()}>Back to the map</button>
        {open && <Link id="briefing-go" href={`/missions/${info.slug}`} className="btn btn-go flex items-center">{level.action}</Link>}
      </div>
    </dialog>
  );
}
