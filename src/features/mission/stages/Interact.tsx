// The Interact stage.
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { movesOf } from "@/game/lessons/trace";
import ArrayStrip from "../parts/ArrayStrip";
import Found from "../parts/Found";
import Realm from "../parts/Realm";
import { Split } from "../parts/Split";
import type { StageProps } from "./types";

/** Make each decision of the algorithm by hand. */
export function Interact({ mission, lesson, onward, onClear }: StageProps) {
  const moves = useMemo(() => movesOf(lesson.trace), [lesson]);
  const last = lesson.trace.steps[lesson.trace.steps.length - 1];
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [slips, setSlips] = useState(0);
  const [greet, setGreet] = useState(true);
  const done = turn >= moves.length;
  useEffect(() => { if (done) onClear(); }, [done, onClear]);

  // On a small screen the question can open below the fold.
  const question = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) question.current?.scrollIntoView({ block: "nearest" }); }, [open]);

  const move = moves[Math.min(turn, moves.length - 1)];
  const slip = (text: string) => { setSlips((s) => s + 1); setNote(text); };
  const advance = (text: string) => { setNote(text); setOpen(false); setTurn((t) => t + 1); };
  const go = (i: number) => {
    if (done || open) return;
    if (i !== move.i) {
      if (move.lo !== undefined) return slip(i < move.lo || i > move.hi! ? `Index ${i} is already ruled out.` : `Open the middle of indexes ${move.lo} to ${move.hi}: (${move.lo} + ${move.hi}) / 2, rounded down, is ${move.i}.`);
      return slip(i < move.i! ? `Index ${i} is already checked. Going back costs time and tells you nothing new.` : `You'd skip index ${move.i}. The answer could be right there, so visit it first.`);
    }
    if (!move.choice) return advance(move.text);
    setNote("");
    setOpen(true);
  };
  const answer = (k: number) => {
    const c = move.choice!;
    if (k === c.right) advance(c.why);
    else slip(`Not this time. ${c.why}`);
  };
  const seen = moves.slice(0, turn + (open ? 1 : 0)).map((s) => s.i!);
  const at = open ? move.i : turn > 0 ? moves[turn - 1].i : null;
  const best = done ? last.best : turn > 0 ? moves[turn - 1].best : undefined;
  const found = done ? last.found : undefined;
  const state = useMemo(() => ({ values: lesson.values, shown: seen, free: false, at, best, found, lo: done ? undefined : move.lo, hi: done ? undefined : move.hi }), [lesson, seen.length, at, best, found, done, move]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Split world={<div className="relative h-full"><Realm theme={mission.theme} state={state} onPick={go} />{done && greet && <Found title={`Found at index ${last.found ?? last.best}!`} onward={onward} onStay={() => setGreet(false)} />}</div>}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2 short:grid-cols-1">
        <div>
          <p className="text-lg font-bold">{done ? `Done. ${last.text}` : lesson.interactGoal}</p>
          <p id="note" className="mt-1 min-h-[3em]" aria-live="polite">{done ? (slips ? `You slipped ${slips} ${slips === 1 ? "time" : "times"} on the way.` : "Not a single slip.") : note || (open ? "" : "Pick an index below, or tap a stone.")}</p>
        </div>
        <div>
          <ArrayStrip values={lesson.values.map((v, i) => (seen.includes(i) ? v : "?"))} mark={found !== undefined ? [found] : at !== null ? [at] : []} faded={done || move.lo === undefined ? [] : lesson.values.flatMap((_, i) => (i < move.lo! || i > move.hi! ? [i] : []))} onPick={go} />
          {open && !done && (
            <div ref={question} className="mt-2 pb-2">
              <p className="font-bold">{move.choice!.ask}</p>
              <div className="mt-2 flex flex-wrap gap-3">{move.choice!.options.map((o, k) => <button key={o} id={`choice-${k}`} className="btn flex-1" onClick={() => answer(k)}>{o}</button>)}</div>
            </div>
          )}
          {done && <button className="btn mt-2" onClick={() => { setTurn(0); setGreet(true); setSlips(0); setNote(""); }}>Try it again</button>}
        </div>
      </div>
    </Split>
  );
}
