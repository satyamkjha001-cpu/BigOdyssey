// The Explore stage.
"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import ArrayStrip from "../parts/ArrayStrip";
import Found from "../parts/Found";
import Realm from "../parts/Realm";
import { Split } from "../parts/Split";
import type { StageProps } from "./types";

/** Walk along the row and read the numbers, until the treasure is found or every number is known. */
export function Explore({ mission, lesson, cleared, onward, onClear }: StageProps) {
  const all = lesson.values.map((_, i) => i);
  /** The banner only greets a fresh win, not a later visit. */
  const [greet, setGreet] = useState(!cleared);
  const [shown, setShown] = useState<number[]>(cleared ? all : []);
  const reach = useCallback((i: number) => setShown((s) => (s.includes(i) ? s : [...s, i])), []);
  const treasure = lesson.treasure;
  const found = treasure !== undefined && shown.includes(treasure) ? treasure : undefined;
  const done = cleared || (treasure === undefined ? shown.length === all.length : found !== undefined);
  useEffect(() => { if (done) onClear(); }, [done, onClear]);
  const state = useMemo(() => ({ values: lesson.values, shown, free: true, at: null, found }), [lesson, shown, found]);
  return (
    <Split world={<div className="relative h-full"><Realm theme={mission.theme} state={state} onReach={reach} />{done && greet && <Found title={found === undefined ? `You read every ${lesson.thing}!` : `Treasure found at index ${found}!`} onward={onward} onStay={() => setGreet(false)} />}</div>}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto] short:grid-cols-1">
        <div>
          <p className="text-lg" aria-live="polite">{done ? lesson.exploreDone : <>{mission.story} <strong>{lesson.exploreGoal}</strong></>}</p>
          <p className="mt-1 text-[15px] pointer-coarse:hidden">Arrow keys or A and D to walk, Shift to run, Space to jump. Keep walking to climb over what is in your way.</p>
        </div>
        <ArrayStrip values={lesson.values.map((v, i) => (shown.includes(i) ? v : "?"))} />
      </div>
    </Split>
  );
}
