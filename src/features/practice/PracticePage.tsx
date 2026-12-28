// The practice room: a short round of new exercises from levels already played, the shakiest first. Answers, failed code tests and hints all count.
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { findMission, kingdomOf } from "@/content/curriculum";
import { Practise } from "@/features/lab/Exercise";
import { useLanguage } from "@/features/mission/parts/useLanguage";
import { LessonsFailed, useLessons } from "@/features/shared/useLessons";
import { scriptFor } from "@/game/labs/gaps";
import { MASTERY, planRound, readAllMarks, slips, type Mastery, type Turn } from "@/game/progress/mastery";

const ROUND = 5;
export default function PracticePage() {
  const [turns, setTurns] = useState<Turn[] | null>(null);
  const [k, setK] = useState(0);
  const [right, setRight] = useState(0);
  const deal = () => { setTurns(planRound(readAllMarks(), Date.now(), ROUND)); setK(0); setRight(0); };
  useEffect(deal, []);
  if (!turns) return <main className="min-h-dvh bg-pale" aria-busy="true" />;
  const turn = turns[k];
  return (
    <main className="min-h-dvh bg-pale px-4 pb-14 pt-4 text-ink sm:px-6">
      <div className="mx-auto max-w-[1000px]">
        <Link id="to-map" href="/" className="inline-flex min-h-11 items-center font-bold underline">Treasure map</Link>
        <h1 className="font-title text-4xl leading-tight">Practice room</h1>
        {!turns.length ? <p id="no-practice" className="mt-2 max-w-[60ch] text-lg">Nothing to practise yet. Play a level, and what you find hard in its questions or its code will wait for you here.</p>
          : turn ? <Round key={k} turn={turn} count={`${k + 1} of ${turns.length}`} onNext={(ok) => { setRight(right + (ok ? 1 : 0)); setK(k + 1); }} />
          : <section id="practised" className="mt-3" aria-live="polite">
            <p className="text-xl font-bold">You got {right} of {turns.length} right at the first try.</p>
            <Shaky />
            <button id="more-practice" className="btn btn-go mt-4" onClick={deal}>Practise again</button>
          </section>}
      </div>
    </main>
  );
}

function Round({ turn, count, onNext }: { turn: Turn; count: string; onNext: (right: boolean) => void }) {
  const land = kingdomOf(turn.slug), { lessons, failed } = useLessons(land.slug), script = scriptFor(useLanguage());
  if (failed) return <LessonsFailed />;
  if (!lessons) return <p className="mt-3" aria-busy="true">Fetching the next exercise</p>;
  const lab = lessons.labs.find((x) => x.slug === turn.slug)!, c = lessons.missions.find((x) => x.slug === turn.slug)!;
  return <>
    <p id="turn" className="mt-1 text-lg"><strong>{count}</strong>, from {findMission(turn.slug)!.name} in {land.name}</p>
    {turn.why && <p id="why-this" className="mt-2 max-w-[70ch] bg-[#ecc24e] px-3 py-2"><strong>Why this one?</strong> {turn.why}</p>}
    <Practise lab={lab} task={(c.lesson ?? c.quest)!.task!} script={script} skill={turn.skill} onNext={onNext} />
  </>;
}

/** What still goes wrong most often, over all levels. */
function Shaky() {
  const all = Object.values(readAllMarks()), sums = (Object.keys(MASTERY) as Mastery[]).map((s) => [s, all.reduce((n, m) => n + slips(m, s), 0)] as const).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  return sums.length ? <><h2 className="mt-3 text-xl font-bold">Where you slip most</h2><ol className="list-decimal pl-6">{sums.slice(0, 3).map(([s, n]) => <li key={s}>{MASTERY[s]}: {n} recent {n === 1 ? "slip" : "slips"}</li>)}</ol></> : <p className="mt-2">No recent slips anywhere.</p>;
}
