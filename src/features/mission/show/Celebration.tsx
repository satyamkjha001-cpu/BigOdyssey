// The moments after the last test: treasure and confetti for a win, sand or a trap for a loss.
"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FRAMES, type HeroId } from "@/content/heroes";
import type { Boss } from "@/content/missions";
import HeroArt from "@/features/hero/HeroArt";

/** Where the player can go after winning. */
export type Onward = { label: string; href?: string; onClick?: () => void };

const COLOURS = ["#ffd76a", "#ff5a2a", "#7fd46a", "#5fb8ea", "#f29fb9", "#ffffff"];
/** Scattered but the same every time, so nothing jumps when the screen redraws. */
const scatter = (i: number, k: number) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;

/** Coloured squares falling over the whole screen. */
const Confetti = () => <div className="confetti" aria-hidden="true">{Array.from({ length: 80 }, (_, i) => (
  <i key={i} style={{ left: `${(i * 37) % 100}%`, background: COLOURS[i % COLOURS.length], "--fall": `${2.6 + Math.abs(scatter(i, 1)) * 2.4}s`, "--wait": `${Math.abs(scatter(i, 2)) * 2.4}s`, "--sway": `${scatter(i, 3) * 90}px`, "--size": `${7 + (i % 4) * 3}px` } as React.CSSProperties} />
))}</div>;

/** Coins flying out of the chest. */
const Coins = () => <>{Array.from({ length: 26 }, (_, i) => <i key={i} className="coin" style={{ "--x": `${scatter(i, 5) * 260}px`, "--y": `${-90 - Math.abs(scatter(i, 6)) * 190}px`, "--wait": `${0.75 + (i % 6) * 0.07}s` } as React.CSSProperties} />)}</>;

type Win = { hero: HeroId; boss?: Boss; xp: number; summary: string; onward?: Onward; onClose: () => void };

/** The chest opens, or the boss falls. */
export function Victory({ hero, boss, xp, summary, onward, onClose }: Win) {
  const main = useRef<HTMLElement | null>(null);
  useEffect(() => { main.current?.focus({ preventScroll: true }); }, []);
  const hold = (e: HTMLElement | null) => { main.current = e; };
  return (
    <div id="victory" className="ending bg-[#101a33]/75">
      <div className="rays" aria-hidden="true" />
      <Confetti />
      <div className="relative flex max-h-full flex-col items-center px-4 text-center text-white">
        <div className="flex items-end justify-center gap-2 sm:gap-6">
          <HeroArt id={hero} pose={FRAMES.jump} className="cheer-hero h-[clamp(84px,24dvh,190px)]" />
          <div className="relative w-[clamp(110px,30dvh,230px)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/show/chest.webp" alt="" className="pixels chest-shut absolute inset-x-0 bottom-0 w-full" /><img src="/art/show/chest-open.webp" alt="" className="pixels chest-open w-full" />
            <Coins />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {boss && <img src={`/art/bosses/${boss.art}.webp`} alt="" className="boss-falls pixels h-[clamp(70px,20dvh,160px)]" />}
        </div>
        <h2 className="pop mt-3 font-title text-[clamp(38px,8vw,84px)] leading-[.9] text-[#ffd76a] [text-shadow:0_4px_0_#0b1220]">{boss ? `${boss.name} is defeated!` : "Treasure found!"}</h2>
        <p className="mt-2 text-lg font-bold short:text-base">{summary}</p>
        {xp > 0 && <p className="mt-2 border-2 border-[#ffd76a] bg-night px-4 py-1 font-title text-[28px] leading-none short:hidden">+{xp} XP</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {onward && (onward.href ? <Link ref={hold} id="show-next" href={onward.href} className="btn btn-go flex items-center">{onward.label}</Link> : <button ref={hold} id="show-next" className="btn btn-go" onClick={onward.onClick}>{onward.label}</button>)}
          <button ref={onward ? undefined : hold} id="show-close" className="btn" onClick={onClose}>See my results</button>
        </div>
      </div>
    </div>
  );
}

/** Says what went wrong, and leads back to the code. */
export function Defeat({ hero, buried, title, reason, onClose }: { hero: HeroId; buried: boolean; title: string; reason: string; onClose: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => { back.current?.focus({ preventScroll: true }); }, []);
  return (
    <div id="defeat" className={`ending ${buried ? "" : "bg-[#4a0f12]/70"}`}>
      <div className="relative flex max-h-full flex-col items-center px-4 text-center">
        {/* Under the sand, only the weapon still shows. */}
        <HeroArt id={hero} pose={buried ? FRAMES.token : FRAMES.idle[0]} className={`h-[clamp(70px,22dvh,170px)] ${buried ? "-rotate-6" : "stumble"}`} />
        <h2 className={`pop mt-2 font-title text-[clamp(36px,7vw,72px)] leading-[.9] ${buried ? "text-ink" : "text-white [text-shadow:0_4px_0_#0b1220]"}`}>{title}</h2>
        <p className="mt-3 max-w-[56ch] border-3 border-[#0b1220] bg-pale px-4 py-2 text-ink">{reason}</p>
        <button ref={back} id="show-close" className="btn btn-go mt-4" onClick={onClose}>Back to my code</button>
      </div>
    </div>
  );
}
