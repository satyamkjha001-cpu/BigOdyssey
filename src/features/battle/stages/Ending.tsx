// After the code: is there a better way? Then the victory, and an honest look at what to practise.
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SKILLS, type Battle, type Skill } from "@/content/bosses/types";
import { findMission } from "@/content/curriculum";
import { accuracy, advice, levelOf, type BattleRecord } from "@/game/battle/record";
import type { Onward } from "@/features/mission/show/Celebration";
import Growth from "../parts/Growth";
import Quiz from "../parts/Quiz";
import type { StageProps } from "./Lessons";

export function Optimise({ battle, record, onAnswer, onDone }: StageProps & { record: BattleRecord }) {
  const [ask, setAsk] = useState(false);
  return (
    <>
      <div className="bb-board"><Growth ways={battle.ways} /></div>
      <div className="bb-panel">
        {ask ? <Quiz asks={[{ ask: battle.edge, skill: "edge" }, ...battle.costs.map((a) => ({ ask: a, skill: "cost" as const }))]} onAnswer={onAnswer} then="Strike the last blow" onDone={onDone} /> : (
          <>
            <h2 className="font-title text-3xl leading-none">How does the work grow?</h2>
            <p className="mt-2 max-w-[70ch]">Move the slider and compare the two ways. For small inputs they look alike. What happens to the gap?</p>
            {record.best && <p className="mt-2"><strong>Your code:</strong> {record.best.steps.toLocaleString("en-US")} readings for {record.best.size.toLocaleString("en-US")} things. Up to {record.best.limit.toLocaleString("en-US")} were allowed.</p>}
            <button id="grow-done" className="btn btn-go mt-3" onClick={() => setAsk(true)}>I see the difference</button>
          </>
        )}
      </div>
    </>
  );
}

const LEVELS = { mastered: ["★", "Mastered", "bg-[#c3d48a]"], practise: ["↻", "Needs practice", "bg-[#ffd9a0]"], open: ["·", "Not tested", "bg-white/60"] } as const;
const time = (s: number) => (s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min ${s % 60} s`);

export function Victory({ battle, record, xp, onward, onAgain }: { battle: Battle; record: BattleRecord; xp: number; onward: Onward; onAgain: () => void }) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  const back = advice(battle, record);
  const numbers: [string, string][] = [["Right answers", `${accuracy(record)}%`], ["Code runs", record.runs ? `${record.runs}, ${record.failed} failed` : "0"], ["Hints", String(record.hints)], ["Time", time(record.seconds)], ...(record.best ? [["Readings", `${record.best.steps} for ${record.best.size}`] as [string, string]] : [])];
  return (
    <div className="bb-panel victory" id="victory">
      <p className="text-lg italic">“{battle.lines.beaten}”</p>
      <h2 ref={title} tabIndex={-1} className="pop mt-1 font-title text-[clamp(34px,5vw,60px)] leading-[.9] text-ember outline-none">{battle.name} is defeated!</h2>
      <p className="mt-2 text-lg">{battle.lines.restored}</p>
      <p className="mt-3 flex flex-wrap items-center gap-2"><strong className="bg-night px-3 py-1 font-title text-[26px] font-normal leading-none text-[#ffd76a]">+{xp} XP</strong>{battle.concepts.map((c) => <span key={c} className="bg-nile px-2.5 py-1 text-[15px] font-bold text-white">{c}</span>)}</p>
      <div className="mt-4 grid gap-x-6 gap-y-4 lg:grid-cols-2">
        <section><h3 className="text-lg font-bold">Your skills in this battle</h3>
          <ul className="mt-1.5 grid gap-1">{(Object.keys(SKILLS) as Skill[]).map((s) => { const [mark, word, look] = LEVELS[levelOf(record, s)]; return <li key={s} className={`flex justify-between gap-3 px-2.5 py-1 text-[15px] ${look}`}><span>{SKILLS[s]}</span><strong className="whitespace-nowrap">{mark} {word}</strong></li>; })}</ul></section>
        <section><h3 className="text-lg font-bold">How it went</h3>
          <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">{numbers.map(([k, v]) => <div key={k} className="contents"><dt>{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
          {back.length > 0 && <div className="mt-3" id="advice"><h3 className="text-lg font-bold">Worth playing again</h3><ul className="mt-1 grid gap-1">{back.map(({ slug, skills }) => <li key={slug} className="text-[15px]"><Link href={`/missions/${slug}`} className="font-bold underline">{findMission(slug)!.name}</Link> for {skills.join(" and ").toLowerCase()}</li>)}</ul></div>}</section>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">{onward.href && <Link id="next-stage" href={onward.href} className="btn btn-go flex items-center">{onward.label}</Link>}<button id="battle-again" className="btn" onClick={onAgain}>Fight again</button></div>
    </div>
  );
}
