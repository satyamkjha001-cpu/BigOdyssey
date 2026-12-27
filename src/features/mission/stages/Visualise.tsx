// The Visualise stage.
"use client";
import { useEffect, useMemo, useState } from "react";
import { codeIn } from "@/game/lessons/trace-code";
import Realm from "../parts/Realm";
import { Split } from "../parts/Split";
import { LanguagePicker, useLanguage } from "../parts/useLanguage";
import type { StageProps } from "./types";

/** Watch the algorithm run beside its code. */
export function Visualise({ mission, lesson, onClear }: StageProps) {
  const { steps } = lesson.trace;
  const { code, lineOf } = codeIn(lesson.trace, useLanguage());
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const end = k === steps.length - 1;
  useEffect(() => { if (end) { setPlaying(false); onClear(); } }, [end, onClear]);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setK((x) => Math.min(x + 1, steps.length - 1)), slow ? 2600 : 1400);
    return () => clearInterval(t);
  }, [playing, slow, steps.length]);
  const s = steps[k];
  const state = useMemo(() => ({ values: lesson.values, shown: steps.slice(0, k + 1).flatMap((x) => (x.i === null ? [] : [x.i])), free: false, at: s.i, best: s.best, found: s.found, lo: s.lo, hi: s.hi }), [lesson, steps, k, s]);
  return (
    <Split world={<Realm theme={mission.theme} state={state} />}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 short:grid-cols-1">
        <div>
        <LanguagePicker />
        <pre className="mt-2 overflow-x-auto rounded-xl bg-nile py-2 text-[15px] leading-7 text-white">
          {code.map((line, i) => <span key={i} className={`block w-max min-w-full px-4 ${i === lineOf(s.line) ? "bg-[#ecc24e] font-bold text-ink" : ""}`}>{line}</span>)}
        </pre>
        </div>
        <div>
          <p className="min-h-[3em] text-lg" aria-live="polite">{s.text}</p>
          <dl className="mt-1 flex flex-wrap gap-2">{Object.entries(s.vars).map(([name, v]) => <div key={name} className="flex gap-2 rounded-lg bg-sand px-3 py-1"><dt>{name}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button id="play" className="btn btn-go" onClick={() => { if (end) setK(0); setPlaying(!playing); }}>{playing ? "Pause" : end ? "Play again" : "Play"}</button>
            <button id="step-back" className="btn" disabled={k === 0} onClick={() => { setPlaying(false); setK(k - 1); }}>Back</button>
            <button id="step-next" className="btn" disabled={end} onClick={() => { setPlaying(false); setK(k + 1); }}>Step</button>
            <label className="flex min-h-11 cursor-pointer items-center gap-2"><input id="slow" type="checkbox" className="h-5 w-5 accent-[#a62c1a]" checked={slow} onChange={(e) => setSlow(e.target.checked)} />Slow</label>
            <span className="text-[15px]">Step {k + 1} of {steps.length}</span>
          </div>
        </div>
      </div>
    </Split>
  );
}
