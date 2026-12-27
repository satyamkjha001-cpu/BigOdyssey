// The Example stage: the algorithm in pictures, stopping now and then to ask what comes next.
"use client";
import { useEffect, useState } from "react";
import type { Frame } from "@/game/lessons/frames";
import Board from "../parts/Board";

export function Example({ name, frames, onClear }: { name: string; frames: Frame[]; onClear: () => void }) {
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  /** The option picked for each question, by frame. */
  const [picks, setPicks] = useState<Record<number, number>>({});
  const f = frames[k];
  const end = k === frames.length - 1;
  const waiting = !!f.pause && picks[k] !== f.pause.right;
  const finished = end && !waiting;
  useEffect(() => { if (finished) onClear(); }, [finished, onClear]);
  useEffect(() => {
    if (!playing || waiting || end) return;
    const t = setTimeout(() => setK(k + 1), 2200);
    return () => clearTimeout(t);
  }, [playing, waiting, end, k]);
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">{name}, step by step</h2>
        <div id="board" className="mt-4 flex min-h-[200px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={f.panels} /></div>
        <p id="frame-text" className="mt-3 min-h-[3em] max-w-[70ch] text-lg" aria-live="polite">{f.text}</p>
        {f.pause && (
          <fieldset className="mb-4 bg-nile p-4 text-white">
            <legend className="float-left mb-2 w-full text-lg font-bold">{f.pause.q}</legend>
            <div className="clear-both flex flex-wrap gap-2">
              {f.pause.options.map((o, i) => <button key={o} id={`pause-${i}`} disabled={!waiting} aria-pressed={picks[k] === i} onClick={() => setPicks({ ...picks, [k]: i })} className={`min-h-11 px-4 py-2 text-left font-bold ${picks[k] === i ? (i === f.pause!.right ? "bg-[#c3d48a] text-ink" : "bg-[#ffb3a3] text-ink") : "bg-white/15"} ${waiting ? "cursor-pointer hover:bg-white/25" : ""}`}>{o}</button>)}
            </div>
            {picks[k] !== undefined && <p className="mt-2" aria-live="polite">{waiting ? "Not quite. Look at the picture and try again." : `Right. ${f.pause.why}`}</p>}
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button id="step-next" className="btn btn-go" disabled={end || waiting} onClick={() => { setPlaying(false); setK(k + 1); }}>Next step</button>
          <button id="step-back" className="btn" disabled={k === 0} onClick={() => { setPlaying(false); setK(k - 1); }}>Back</button>
          <button id="play" className="btn" onClick={() => { if (end) setK(0); setPlaying(end || !playing); }}>{end ? "Watch again" : playing ? "Pause" : "Play"}</button>
          <span className="text-[15px]">Step {k + 1} of {frames.length}</span>
        </div>
      </div>
    </div>
  );
}
