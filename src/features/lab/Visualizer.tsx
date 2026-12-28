// The Interact stage: the player's own input, the real algorithm, and full control over its run.
"use client";
import { useEffect, useState } from "react";
import Board from "@/features/mission/parts/Board";
import { filmOf, type Run } from "@/game/labs/film";
import type { Input, Lab } from "@/game/labs/types";
import InputBench from "./InputBench";

const SPEEDS = [["Slow", 2600], ["Normal", 1400], ["Fast", 600], ["Very fast", 200]] as const;
const same = (a: Input, b: Input) => a[1] === b[1] && a[0].join() === b[0].join();

export default function Visualizer({ lab, onDone }: { lab: Lab; onDone: () => void }) {
  const [input, setInput] = useState<Input>(lab.tries[0]);
  const [run, setRun] = useState<Run>(() => filmOf(lab, lab.tries[0]));
  const [k, setK] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  /** The picture fills the whole stage, and the rest waits at its edge. */
  const [big, setBig] = useState(false);
  const { shots, answer } = run, last = shots.length - 1, end = k === last, s = shots[k];
  const own = !same(input, lab.tries[0]);
  useEffect(() => { if (end && own) onDone(); }, [end, own, onDone]);
  useEffect(() => {
    if (!playing) return;
    if (end) { setPlaying(false); return; }
    const t = setTimeout(() => setK(k + 1), SPEEDS[speed][1]);
    return () => clearTimeout(t);
  }, [playing, end, k, speed]);
  const play = () => { if (end) setK(0); setPlaying(end || !playing); if (end || !playing) setBig(true); };
  // Space plays, the arrows step, F fills the screen, and Escape goes back. Boxes and buttons keep their own keys.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, select, textarea, button, a, summary, dialog") && e.key !== "Escape" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " ") play(); else if (e.key === "ArrowRight") to(k + 1); else if (e.key === "ArrowLeft") to(k - 1); else if (e.key.toLowerCase() === "f") setBig(!big); else if (e.key === "Escape" && big) setBig(false); else return;
      e.preventDefault();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });
  const to = (x: number) => { setPlaying(false); setK(Math.max(0, Math.min(last, x))); };
  return (
    <div className={`sheet viz h-full overflow-y-auto ${big ? "viz-big" : ""}`}>
      <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
        <div className="viz-setup">
        <h2 className="font-title text-4xl leading-tight">Run it on your own data</h2>
        <p className="mt-1 mb-3 max-w-[70ch]">Change the input, start it, and follow every step. To clear this stage, run an input of your own to the end.</p>
        <InputBench lab={lab} first={lab.tries[0]} go="Use this input" onRun={(i, r) => { setInput(i); setRun(r); setK(0); setPlaying(false); }} />
        </div>
        <div className="viz-run mt-4 grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="viz-main min-w-0">
            <div id="board" className="flex min-h-[200px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={s.panels} /></div>
            <p id="frame-text" className="mt-2 min-h-[3em] text-lg" aria-live={playing ? "off" : "polite"}>{s.text}</p>
            <label className="flex items-center gap-3 text-[15px]"><span className="shrink-0">Step {k + 1} of {last + 1}</span><input id="scrub" type="range" min={0} max={last} value={k} onChange={(e) => to(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-[#a62c1a]" /></label>
            <div className="flex flex-wrap items-center gap-2">
              <button id="play" className="btn btn-go" onClick={play}>{playing ? "Pause" : end ? "Play again" : k ? "Resume" : "Play"}</button>
              <button id="step-back" className="btn" disabled={!k} onClick={() => to(k - 1)}>Step back</button>
              <button id="step-next" className="btn" disabled={end} onClick={() => to(k + 1)}>Step forward</button>
              <button id="run-all" className="btn" disabled={end} onClick={() => to(last)}>Run to the end</button>
              <button id="reset-run" className="btn" disabled={!k} onClick={() => to(0)}>Reset</button>
              <label className="flex min-h-11 items-center gap-2 font-bold">Speed<select id="speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="min-h-11 border-4 border-[#0b1220] bg-white px-2">{SPEEDS.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
              <button id="expand" className="btn" aria-pressed={big} onClick={() => setBig(!big)}>{big ? "Change the input" : "Fill the screen"}</button>
            </div>
          </div>
          <div className="viz-side min-w-0">
            <details open><summary className="cursor-pointer font-bold">The plan</summary>
            <ol id="plan" className="mt-1 bg-[#111a2b] py-2 text-white">{lab.plan.map((line, i) => <li key={line} aria-current={i === s.line ? "step" : undefined} className={`flex gap-3 px-3 py-1.5 ${i === s.line ? "bg-[#ecc24e] font-bold text-ink" : ""}`}><span className="opacity-70">{i + 1}</span>{line}</li>)}</ol></details>
            {Object.keys(s.vars).length > 0 && <><h3 className="mt-3 font-bold">Values right now</h3><dl id="vars" className="mt-1 flex flex-wrap gap-2">{Object.entries(s.vars).map(([name, v]) => <div key={name} className="flex gap-2 bg-sand px-3 py-1"><dt>{name}</dt><dd className="font-bold">{v}</dd></div>)}</dl></>}
            {end && <p id="output" className="pop mt-3 bg-[#c3d48a] p-3 text-lg font-bold">{lab.tell(answer, input[0], input[1] ?? 0)}</p>}
            {end && !own && <p className="mt-2">That was the first example. Now change the input and run it again.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
