// The window for choosing one of the two heroes.
"use client";
import { useEffect, useRef } from "react";
import { HEROES, type HeroId } from "@/content/heroes";
import { TALE } from "@/content/stories";
import HeroArt from "./HeroArt";
import { chooseHero } from "./useHero";

/** Asks who will make the journey. Opens by itself on a first visit, and later from the map's top bar. */
export default function HeroPicker({ current, first, onClose, children }: { current: HeroId; /** A new player also hears what the hunt is about. */ first: boolean; onClose: () => void; /** Shown under the heroes. */ children?: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);
  const pick = (id: HeroId) => { chooseHero(id); onClose(); };
  return (
    // Closing with Escape keeps the current hero.
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); pick(current); }} aria-labelledby="hero-title"
      className="m-auto max-h-[96dvh] w-[min(640px,calc(100vw-24px))] overflow-y-auto border-4 border-[#e3b04b] bg-night p-4 text-white backdrop:bg-black/60 sm:p-6">
      <h2 id="hero-title" className="text-center font-title text-3xl leading-tight sm:text-4xl">Choose your hero</h2>
      <p className="mt-1 text-center">{first && <span className="short:hidden">{TALE} </span>}You can switch heroes at any time.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {HEROES.map((h) => (
          <button key={h.id} id={`hero-${h.id}`} onClick={() => pick(h.id)} className="group flex cursor-pointer flex-col items-center border-4 border-[#3b4a68] bg-[#22304a] p-3 text-center hover:border-[#e3b04b] focus-visible:border-[#e3b04b]">
            <HeroArt id={h.id} alive className="h-[clamp(110px,26dvh,200px)] transition-transform group-hover:-translate-y-1" />
            <strong className="mt-2 font-title text-3xl leading-none">{h.name}</strong>
            <span className="font-bold text-[#8fe3e0]">{h.role}</span>
            <span className="mt-1 text-[15px] leading-snug short:hidden">{h.about}</span>
          </button>
        ))}
      </div>
      {children}
    </dialog>
  );
}
