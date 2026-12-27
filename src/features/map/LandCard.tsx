// The card that opens when a land is tapped: what it teaches, how far the player is, and what to do next.
"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Kingdom } from "@/content/curriculum";
import { STORIES } from "@/content/stories";
import type { LandStatus } from "./landStatus";

type Props = { land: Kingdom; number: number; status: LandStatus; /** The card opens on the side of the map away from the land. */ side: string; onShow: (slug: string) => void; onClose: () => void };

/** Sits over the map without covering the chosen land. Escape or the cross closes it. */
export default function LandCard({ land, number, status: s, side, onShow, onClose }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, [land]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [onClose]);
  return (
    <section id="land-card" aria-labelledby="land-title" className={`land-card ${side}`}>
      <div className="relative h-[clamp(56px,12dvh,132px)] shrink-0 border-b-3 border-[#e3b04b] bg-cover bg-[center_78%]" style={{ backgroundImage: `url(/art/lands/${land.slug}.webp)` }}>
        <button id="card-close" onClick={onClose} aria-label="Close" className="absolute right-1.5 top-1.5 h-11 w-11 cursor-pointer border-2 border-white/80 bg-night/85 text-2xl leading-none">×</button>
      </div>
      <div className="min-h-0 overflow-y-auto px-3 pt-3 sm:px-4">
        <h2 id="land-title" ref={title} tabIndex={-1} className="font-title text-[28px] leading-none outline-none">{number}. {land.name}</h2>
        <p className="mt-1 font-bold text-[#8fe3e0]">Teaches {land.topic.toLowerCase()}</p>
        <p className="mt-2 text-[15px] leading-snug max-sm:line-clamp-2 short:hidden">{STORIES[land.slug].beats[0]}</p>
        {s.built > 0 && s.open && (
          <div className="mt-3">
            <p className="text-[15px] font-bold">{s.won ? `${STORIES[land.slug].seal} is yours` : `${s.cleared} of ${s.built} ${s.built === 1 ? "level" : "levels"} done`}</p>
            <div className="mt-1 h-3 border-2 border-[#0b1220] bg-black/40"><div className="h-full bg-[#7fd46a]" style={{ width: `${(s.cleared / s.built) * 100}%` }} /></div>
          </div>
        )}
        {!s.open && <p className="mt-3 text-[15px] font-bold text-[#ffd76a]">Locked. Finish {s.before!.name} to open it.</p>}
        {s.open && !s.built && <p className="mt-3 font-bold text-[#ffd76a]">Levels here are still being built.</p>}
      </div>
      {/* Kept outside the scrolling part, so the button is always in sight. */}
      <div className="flex shrink-0 flex-wrap gap-2 p-3 sm:p-4">
        {s.open ? <Link id="enter" href={`/kingdoms/${land.slug}`} className="pixel-btn flex-1">{s.won ? "Visit again" : s.built ? (s.cleared ? "Carry on here" : "Enter this land") : "Hear its story"}</Link>
          : <><button id="show-before" className="pixel-btn flex-1" onClick={() => onShow(s.goal)}>Show me where to go</button><Link href={`/kingdoms/${land.slug}`} className="inline-flex min-h-11 items-center px-2 font-bold underline">Hear its story</Link></>}
      </div>
    </section>
  );
}
