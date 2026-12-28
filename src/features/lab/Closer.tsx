// The end of Learn: how the idea works line by line, where it gets tricky, and what usually goes wrong.
"use client";
import { useMemo, useState } from "react";
import Board from "@/features/mission/parts/Board";
import { filmOf } from "@/game/labs/film";
import type { Lab } from "@/game/labs/types";

export default function Closer({ lab, onDone, onward }: { lab: Lab; onDone: () => void; onward?: () => void }) {
  /** The first example shows most lines. The others fill in what it never reaches. */
  const shots = useMemo(() => lab.tries.flatMap((t) => filmOf(lab, t).shots), [lab]);
  const [line, setLine] = useState(0);
  const shot = shots.find((s) => s.line === line) ?? shots[0];
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1100px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">How it works, line by line</h2>
        <p className="mt-1">Choose a line to see it at work.</p>
        <div className="mt-3 grid grid-cols-1 items-start gap-5 md:grid-cols-2">
          <ol className="min-w-0 bg-[#111a2b] py-2 text-white">{lab.plan.map((l, i) => <li key={l}><button id={`plan-${i}`} aria-pressed={i === line} onClick={() => setLine(i)} className={`flex min-h-11 w-full cursor-pointer gap-3 px-3 py-2 text-left ${i === line ? "bg-[#ecc24e] font-bold text-ink" : "hover:bg-white/15"}`}><span className="opacity-70">{i + 1}</span>{l}</button></li>)}</ol>
          <div className="min-w-0"><div id="board" className="flex min-h-[150px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={shot.panels} /></div><p className="mt-2 min-h-[3em]" aria-live="polite">{shot.text}</p></div>
        </div>
        <div className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
          <section><h3 className="text-xl font-bold">Edge cases to think of</h3><ul className="mt-1 list-disc space-y-1 pl-5">{lab.edges.map((e) => <li key={e}>{e}</li>)}</ul></section>
          <section><h3 className="text-xl font-bold text-ember">Common mistakes</h3><ul className="mt-1 list-disc space-y-1 pl-5">{lab.slips.map((e) => <li key={e}>{e}</li>)}</ul></section>
        </div>
        <button id="understood-all" className="btn btn-go mt-5" onClick={() => { onDone(); onward?.(); }}>I've got it</button>
      </div>
    </div>
  );
}
