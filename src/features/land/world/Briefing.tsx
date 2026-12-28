// Opens when a place on the map is chosen: its story, its problem and the idea that helps.
"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { DIFFICULTIES, type Kingdom } from "@/content/curriculum";
import { itemOf } from "@/content/items";
import { lessonsNow } from "@/content/lessons";
import ItemBag from "../ItemBag";
import ItemIcon from "@/features/shared/ItemIcon";
import { ACTS } from "@/game/battle/record";
import type { Progress } from "@/game/progress/progress";
import { Lock } from "@/features/shared/Lock";
import type { Level } from "./levels";

export const Hardness = ({ level }: { level: number }) => <span className="inline-flex items-center gap-1.5"><span className="flex gap-0.5" aria-hidden="true">{DIFFICULTIES.map((d, k) => <i key={d} className={`block h-3 w-2 ${k < level ? "bg-[#ffb84a]" : "bg-white/25"}`} />)}</span>{DIFFICULTIES[level - 1]}</span>;

export default function Briefing({ land, progress, level, onClose }: { land: Kingdom; progress: Progress; level: Level; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); }, []);
  const { info, open, cleared } = level, item = itemOf(info.slug), { tale, idea, story, boss } = lessonsNow(land.slug)?.missions.find((x) => x.slug === info.slug) ?? {};
  return (
    <dialog ref={box} id="briefing" className="briefing" aria-labelledby="briefing-name" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current!.close(); }}>
      <div className="briefing-page">
        <div className="briefing-art" style={{ backgroundImage: `url(/art/adventure/${land.slug}/land.webp)`, "--spot": `var(--at-${info.slug}, 50% 50%)` } as React.CSSProperties}>
          <p className="briefing-place">{level.place}</p>
        </div>
        <div className="p-4 sm:p-6">
          <p className="font-bold text-ember">{info.finale ? "Final boss" : `Level ${level.number}`}{cleared ? ", cleared" : ""}</p>
          <h2 id="briefing-name" className="font-title text-[clamp(32px,6vw,48px)] leading-none">{level.hidden ? "Something hides here" : info.name}</h2>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 bg-nile px-3 py-1.5 text-white"><Hardness level={info.difficulty} /><strong>{level.xp} XP</strong><span>{info.finale ? `${ACTS.length - 1} stages and a victory` : `${level.done} of ${level.stages} stages`}</span></p>
          {level.hidden ? <div className="mt-4"><ItemBag land={land} progress={progress} /></div> : <>
          {!open && <p className="mt-3 flex items-center gap-2 bg-[#0b1220] px-3 py-2 text-white"><Lock /><span><strong>The gate is shut.</strong> First clear {level.needs}.</span></p>}
          <p className="mt-3 max-w-[62ch]">{tale?.scene ?? story}</p>
          {boss && <p className="mt-3 max-w-[62ch]"><strong>{boss.name}</strong> guards this place: “{boss.taunt}”</p>}
          {tale && <dl className="mt-3 grid gap-3">
            <div><dt className="font-bold">The problem</dt><dd className="max-w-[62ch]">{tale.problem}</dd></div>
            <div><dt className="font-bold">Your mission</dt><dd className="max-w-[62ch]">{tale.goal}</dd></div>
          </dl>}
          <p className="mt-3"><strong>You will learn:</strong> {idea?.name ?? info.concept}</p>
          {item ? <p className="mt-3 flex items-center gap-3 border-3 border-[#e3b04b] bg-[#ffe9a8] px-3 py-2"><ItemIcon level={info.slug} won={cleared} /><span><strong>{cleared ? "You won" : "You will win"}: {item.name}.</strong> {item.power}</span></p> : <div className="mt-4"><ItemBag land={land} progress={progress} /></div>}
          </>}
        </div>
      </div>
      <div className="flex flex-wrap justify-end gap-3 border-t-4 border-[#e3b04b] bg-nile px-4 py-3">
        <button id="briefing-close" className="btn" onClick={() => box.current!.close()}>Back to the map</button>
        {open && <Link id="briefing-go" href={`/missions/${info.slug}`} className="btn btn-go flex items-center">{level.action}</Link>}
      </div>
    </dialog>
  );
}
