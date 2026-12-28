// The end of a level: what was won, what was learned, how it went and where the road leads.
"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import type { Idea } from "@/content/missions";
import type { Item } from "@/content/items";
import ItemIcon from "@/features/shared/ItemIcon";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import { FRAMES } from "@/content/heroes";
import { LANGUAGE_NAMES, type Language } from "@/game/judge/languages";
import type { Lab } from "@/game/labs/types";
import { readJournal, review } from "@/game/progress/journal";
import { MASTERY, proven, readMarks, slips, type Mastery } from "@/game/progress/mastery";

const n = (x: number) => x.toLocaleString("en-US");
type Props = { item: Item; /** The land whose final boss the item is for. */ land: string; lab: Lab; name: string; concept: string; idea: Idea; xp: number; art: string; map: { href: string; name: string }; next?: { href: string; name: string }; onClose: () => void };
export default function Complete({ item, land, lab, name, concept, idea, xp, art, map, next, onClose }: Props) {
  const hero = useHero(), dialog = useRef<HTMLDialogElement>(null);
  const j = useMemo(() => readJournal(lab.slug), [lab]), { good, better } = review(j);
  const marks = useMemo(() => readMarks(lab.slug), [lab]), skills = (Object.keys(MASTERY) as Mastery[]).filter((s) => marks[s] || slips(marks, s));
  useEffect(() => { const d = dialog.current!; if (!d.open) d.showModal(); /* The first link is at the end, and opening would jump there. */ document.getElementById("complete-title")!.focus({ preventScroll: true }); d.scrollTop = 0; }, []);
  return (
    <dialog ref={dialog} id="complete" aria-labelledby="complete-title" onCancel={(e) => { e.preventDefault(); onClose(); }} className="complete">
      <div className="relative overflow-hidden border-b-4 border-[#e3b04b] bg-[#101a33] px-4 pb-3 pt-5 text-center text-white">
        <div className="rays" aria-hidden="true" />
        <div className="relative flex items-end justify-center gap-6">
          <HeroArt id={hero} pose={FRAMES.jump} className="cheer-hero h-[clamp(70px,16dvh,130px)]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/bosses/${art}.webp`} alt="" className="boss-falls pixels h-[clamp(60px,14dvh,110px)]" />
        </div>
        <h2 id="complete-title" tabIndex={-1} className="outline-none pop relative font-title text-[clamp(32px,6vw,60px)] leading-none text-[#ffd76a]">{name} complete!</h2>
        <p className="relative mt-1 text-xl font-bold">+{xp} XP from this level</p>
      </div>
      <section id="item-won" className="flex items-center gap-4 border-b-4 border-[#e3b04b] bg-[#ffe9a8] px-5 py-3 text-ink sm:px-8">
        <ItemIcon level={item.level} className="pop h-[72px] w-[72px]" />
        <div><h3 className="text-2xl font-bold leading-tight">You won the {item.name}!</h3><p>{item.power} <strong>Use it when:</strong> {item.when}</p><p className="text-[15px]">The final boss of {land} has a ward that only this item breaks.</p></div>
      </section>
      <div className="grid gap-x-10 gap-y-4 bg-pale px-5 py-4 text-ink sm:grid-cols-2 sm:px-8">
        <section><h3 className="text-xl font-bold">What you learned</h3><p>{concept}: {idea.what}</p><p className="mt-1"><strong>Time:</strong> {idea.time}. <strong>Space:</strong> {idea.space}.</p></section>
        <section><h3 className="text-xl font-bold">Your code</h3><p>{j.steps === undefined ? "Passed every test." : `Passed every test${j.language ? ` in ${LANGUAGE_NAMES[j.language as Language] ?? j.language}` : ""}. The largest one took ${n(j.steps)} of ${n(j.limit ?? 0)} steps.`}</p></section>
        <section><h3 className="text-xl font-bold">What went well</h3><ul className="list-disc pl-5">{(good.length ? good : ["You finished every stage."]).map((t) => <li key={t}>{t}</li>)}</ul></section>
        <section><h3 className="text-xl font-bold">What to practise</h3>{better.length ? <ul className="list-disc pl-5">{better.map((t) => <li key={t}>{t}</li>)}</ul> : <p>Nothing. That was a perfect run.</p>}</section>
        {skills.length > 0 && <section id="skills" className="sm:col-span-2"><h3 className="text-xl font-bold">What you proved</h3><ul className="mt-1 flex flex-wrap gap-2">{skills.map((s) => <li key={s} className={`px-2 py-1 font-bold ${proven(marks[s]) && !slips(marks, s) ? "bg-[#3f8a3a] text-white" : "bg-[#ecc24e]"}`}>{MASTERY[s]}{slips(marks, s) ? ": practise again" : ""}</li>)}</ul>{skills.some((s) => slips(marks, s)) && <p className="mt-1">The practice room on the treasure map will bring those back.</p>}</section>}
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          {next && <Link id="next-level" href={next.href} className="btn btn-go flex items-center">Next: {next.name}</Link>}
          <Link id="to-map" href={map.href} className={`btn flex items-center ${next ? "" : "btn-go"}`}>Back to {map.name}</Link>
          <button id="stay" className="btn" onClick={onClose}>Stay here</button>
        </div>
      </div>
    </dialog>
  );
}
