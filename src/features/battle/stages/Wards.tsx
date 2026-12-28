// The outer wards of a final boss. Each one is a problem that only one of the land's items solves, so the player has to know which technique fits.
"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { findMission, type Kingdom } from "@/content/curriculum";
import { itemsOf, wardsOf, type Item } from "@/content/items";
import Board from "@/features/mission/parts/Board";
import ItemIcon from "@/features/shared/ItemIcon";
import { useCalm } from "@/features/shared/useEffects";
import { filmOf } from "@/game/labs/film";
import type { Lab } from "@/game/labs/types";

/** A long film is cut to this many pictures. */
const PICTURES = 12;
type Props = { land: Kingdom; labs: Lab[]; boss: string; /** How many wards were broken on an earlier visit. */ from: number; /** Whether the player may use the item of a level. */ holds: (level: string) => boolean; onAnswer: (item: Item, right: boolean) => void; onBroken: (count: number) => void; onDone: () => void };

export default function Wards({ land, labs, boss, from, holds, onAnswer, onBroken, onDone }: Props) {
  const calm = useCalm(), wards = useMemo(() => wardsOf(land), [land]), bag = useMemo(() => itemsOf(land), [land]);
  const [at, setAt] = useState(Math.min(from, wards.length - 1));
  const [wrong, setWrong] = useState<Item[]>([]);
  const [broken, setBroken] = useState(false);
  const ward = wards[at], last = at === wards.length - 1, mine = holds(ward.level), lit = wrong.length > 1;
  const use = (item: Item) => {
    const right = item === ward;
    onAnswer(ward, right);
    if (right) { setBroken(true); setWrong([]); onBroken(at + 1); } else setWrong([...wrong, item]);
  };
  // On a phone the list of items is longer than the screen, so bring what changed into view.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    document.getElementById(wrong.length ? "feedback" : "wards")?.scrollIntoView({ block: wrong.length ? "nearest" : "start", behavior: calm ? "auto" : "smooth" });
  }, [at, broken, wrong, calm]);
  const next = () => { if (last) return onDone(); setAt(at + 1); setWrong([]); setBroken(false); };
  const slip = wrong.at(-1);
  return (
    <div className="bb-panel" id="wards">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="font-bold">Ward {at + 1} of {wards.length}</p>
        <ol className="flex flex-wrap gap-1.5" aria-label={`${at + (broken ? 1 : 0)} of ${wards.length} wards broken`}>{wards.map((w, i) => { const gone = i < at || (i === at && broken); return <li key={w.level} className={`grid h-9 w-9 place-items-center border-2 border-[#0b1220] ${gone ? "bg-[#c3d48a]" : i === at ? "bg-ember text-white" : "bg-nile text-white"}`} aria-hidden="true">{gone ? <ItemIcon level={w.level} className="h-7 w-7" /> : <span className="font-title text-xl leading-none">{i + 1}</span>}</li>; })}</ol>
      </div>
      {broken ? <Work lab={labs.find((x) => x.slug === ward.level)!} item={ward} last={last} boss={boss} onNext={next} /> : (
        <>
          <h2 id="ward" className="mt-2 max-w-[62ch] text-xl font-bold leading-snug sm:text-2xl">“{ward.ward}”</h2>
          {mine ? <p className="mt-1.5">Which item breaks this ward?</p>
            : <p id="ward-missing" className="mt-2 border-l-4 border-ember pl-3"><strong>You don&apos;t hold the item for this ward.</strong> It waits at the end of <Link href={`/missions/${ward.level}`} className="font-bold underline">{findMission(ward.level)!.name}</Link>.</p>}
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 2xl:grid-cols-3">{bag.map((x) => {
            const held = holds(x.level), out = wrong.includes(x);
            return <li key={x.level}><button id={`item-${x.level}`} disabled={!held || out} onClick={() => use(x)} className={`flex h-full min-h-16 w-full items-center gap-3 border-3 px-2.5 py-1.5 text-left ${out ? "border-[#0b1220]/40 bg-[#ffb3a3]" : lit && x === ward ? "cursor-pointer border-[#3f8a3a] bg-[#c3d48a]" : held ? "cursor-pointer border-[#0b1220] bg-white hover:bg-[#ffe9a8]" : "border-[#0b1220]/30 bg-white/40"}`}>
              <ItemIcon level={x.level} won={held} /><span className="min-w-0"><strong className="block leading-tight">{x.name}</strong><span className="block text-[15px] leading-snug">{held ? x.power : "Not won yet"}</span></span></button></li>;
          })}</ul>
          <div aria-live="polite">{slip && <p id="feedback" className="mt-3 border-l-4 border-ember pl-3"><strong>The {slip.name} bounces off.</strong> The sign to look for: {ward.when} {lit ? "The right item is lit in green." : "Try another item."}</p>}</div>
        </>
      )}
    </div>
  );
}

/** The item at work: the level's real algorithm on the boss's data, cut to its main moments. */
function Work({ lab, item, last, boss, onNext }: { lab: Lab; item: Item; last: boolean; boss: string; onNext: () => void }) {
  const calm = useCalm(), button = useRef<HTMLButtonElement>(null);
  const { shots, tell } = useMemo(() => {
    const input = lab.tries[1], run = filmOf(lab, input), n = run.shots.length, k = Math.min(n, PICTURES);
    return { shots: Array.from({ length: k }, (_, i) => run.shots[k < 2 ? n - 1 : Math.round((i * (n - 1)) / (k - 1))]), tell: lab.tell(run.answer, input[0], input[1] ?? 0) };
  }, [lab]);
  const [k, setK] = useState(calm ? shots.length - 1 : 0), end = k === shots.length - 1;
  useEffect(() => {
    if (end) return button.current?.focus({ preventScroll: true });
    const t = setTimeout(() => setK(k + 1), 650);
    return () => clearTimeout(t);
  }, [k, end]);
  return (
    <div className="mt-2">
      <p className="flex items-center gap-3"><ItemIcon level={item.level} className="pop h-14 w-14" /><span><strong className="block text-xl leading-tight">The {item.name} breaks the ward!</strong>{item.power}</span></p>
      <div className="mt-3 flex min-h-[170px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-3"><div className="mx-auto w-full max-w-[clamp(300px,58dvh,560px)]"><Board panels={shots[k].panels} /></div></div>
      <p id="ward-answer" className="mt-2 min-h-[3em] text-lg" aria-live="polite">{end ? <strong>{tell}</strong> : shots[k].text}</p>
      <div className="mt-1 flex flex-wrap gap-3">
        <button ref={button} id="ward-next" className="btn btn-go" onClick={onNext}>{last ? `Face ${boss}` : "Next ward"}</button>
        {end ? !calm && <button id="ward-again" className="btn" onClick={() => setK(0)}>Watch again</button> : <button id="ward-end" className="btn" onClick={() => setK(shots.length - 1)}>Show the answer</button>}
      </div>
    </div>
  );
}
