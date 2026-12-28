// The Interact stage: the player's own input, the real algorithm, and full control over its run.
"use client";
import { useEffect, useMemo, useState } from "react";
import Board from "@/features/mission/parts/Board";
import { filmOf, movesIn, type Run } from "@/game/labs/film";
import { mark } from "@/game/progress/mastery";
import type { Input, Lab } from "@/game/labs/types";
import InputBench from "./InputBench";

const SPEEDS = [["Slow", 2600], ["Normal", 1400], ["Fast", 600], ["Very fast", 200]] as const;
/** Up to this many predictions in one run, spread over all of it. */
const GUESSES = 5;
const guessesIn = (run: Run) => { const all = movesIn(run.shots, 99), n = Math.min(GUESSES, all.length); return Array.from({ length: n }, (_, i) => all[Math.floor((i * all.length) / n)]); };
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
  /** Predictions: the player says where the algorithm looks next, before it does. */
  const [predict, setPredict] = useState(true);
  const [told, setTold] = useState<Record<number, boolean>>({});
  const [slip, setSlip] = useState<string | null>(null);
  const [verdict, setVerdict] = useState("");
  const guesses = useMemo(() => guessesIn(run), [run]);
  const guess = predict && !(k in told) ? guesses.find((g) => g.shot === k) : undefined, asking = !!guess;
  const hits = Object.values(told).filter(Boolean).length, asked = Object.keys(told).length;
  /** The inputs run to the end so far, to compare the work. */
  const [done, setDone] = useState<{ size: number; steps: number }[]>([]);
  const own = !same(input, lab.tries[0]);
  useEffect(() => { if (end && own) onDone(); }, [end, own, onDone]);
  useEffect(() => {
    if (!playing) return;
    if (end) { setPlaying(false); return; }
    if (asking) return;
    const t = setTimeout(() => setK(k + 1), SPEEDS[speed][1]);
    return () => clearTimeout(t);
  }, [playing, end, k, speed, asking]);
  const size = input[0].length, steps = shots.length;
  useEffect(() => { if (end) setDone((d) => (d.some((x) => x.size === size && x.steps === steps) ? d : [...d, { size, steps }].slice(-5))); }, [end, size, steps]);
  const settle = (right: boolean, said: string) => { mark(lab.slug, "next", right); setTold({ ...told, [k]: right }); setSlip(null); setVerdict(said); setK(k + 1); };
  const tap = (id: string) => {
    if (!guess) return;
    if (guess.right.includes(id)) settle(!slip, slip ? "Yes, there. This one counts as a slip, so watch for the same move again." : "You saw it coming.");
    else if (slip) settle(false, `It went elsewhere: step ${shots[k + 1].line + 1} of the plan, "${lab.plan[shots[k + 1].line]}".`);
    else { setSlip(id); setVerdict(`Not there. The next step of the plan is: ${lab.plan[shots[k + 1].line]}. One more try.`); }
  };
  const forward = () => { if (!asking) { setVerdict(""); to(k + 1); } };
  const play = () => { if (end) setK(0); setPlaying(end || !playing); if (end || !playing) setBig(true); };
  // Space plays, the arrows step, F fills the screen, and Escape goes back. Boxes and buttons keep their own keys.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, select, textarea, button, a, summary, dialog") && e.key !== "Escape" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " ") play(); else if (e.key === "ArrowRight") forward(); else if (e.key === "ArrowLeft") to(k - 1); else if (e.key.toLowerCase() === "f") setBig(!big); else if (e.key === "Escape" && big) setBig(false); else return;
      e.preventDefault();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });
  const to = (x: number) => { setPlaying(false); setSlip(null); setVerdict(""); setK(Math.max(0, Math.min(last, x))); };
  return (
    <div className={`sheet viz h-full overflow-y-auto ${big ? "viz-big" : ""}`}>
      <div className="mx-auto max-w-[1240px] px-4 py-5 sm:px-6">
        <div className="viz-setup">
        <h2 className="font-title text-4xl leading-tight">Run it on your own data</h2>
        <p className="mt-1 mb-3 max-w-[70ch]">Change the input, start it, and follow every step. To clear this stage, run an input of your own to the end.</p>
        <InputBench lab={lab} first={lab.tries[0]} go="Use this input" onRun={(i, r) => { setInput(i); setRun(r); setK(0); setPlaying(false); setTold({}); setSlip(null); setVerdict(""); }} />
        </div>
        <div className="viz-run mt-4 grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="viz-main min-w-0">
            <div id="board" className="flex min-h-[200px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={s.panels} tap={guess ? { onTap: tap, mark: slip ? { [slip]: "no" } : {} } : null} /></div>
            {guess && <div id="predict" data-right={guess.right[0]} className="mt-2 flex flex-wrap items-center gap-3 bg-nile p-3 text-white"><p className="min-w-0 flex-1 basis-60"><strong className="text-[#ffd76a]">Your prediction: </strong>{lab.guard.ask}</p><button id="skip-guess" className="btn" onClick={() => settle(false, "Watch where it goes, and try the next one.")}>I don&apos;t know</button></div>}
            {verdict && <p id="verdict" className="mt-2 font-bold" aria-live="polite">{verdict}</p>}
            <p id="frame-text" className="mt-2 min-h-[3em] text-lg" aria-live={playing ? "off" : "polite"}>{s.text}</p>
            <label className="flex items-center gap-3 text-[15px]"><span className="shrink-0">Step {k + 1} of {last + 1}</span><input id="scrub" type="range" min={0} max={last} value={k} onChange={(e) => to(Number(e.target.value))} className="h-11 min-w-0 flex-1 accent-[#a62c1a]" /></label>
            <div className="flex flex-wrap items-center gap-2">
              <button id="play" className="btn btn-go" onClick={play}>{playing ? "Pause" : end ? "Play again" : k ? "Resume" : "Play"}</button>
              <button id="step-back" className="btn" disabled={!k} onClick={() => to(k - 1)}>Step back</button>
              <button id="step-next" className="btn" disabled={end || asking} onClick={forward}>Step forward</button>
              <button id="run-all" className="btn" disabled={end} onClick={() => to(last)}>Run to the end</button>
              <button id="reset-run" className="btn" disabled={!k} onClick={() => { to(0); setTold({}); }}>Reset</button>
              <label className="flex min-h-11 items-center gap-2 font-bold">Speed<select id="speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="min-h-11 border-4 border-[#0b1220] bg-white px-2">{SPEEDS.map(([name], i) => <option key={name} value={i}>{name}</option>)}</select></label>
              <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold"><input id="predicting" type="checkbox" checked={predict} onChange={(e) => { setPredict(e.target.checked); setSlip(null); setVerdict(""); }} className="h-5 w-5 accent-[#a62c1a]" />Let me predict</label>
              <button id="expand" className="btn" aria-pressed={big} onClick={() => setBig(!big)}>{big ? "Change the input" : "Fill the screen"}</button>
            </div>
          </div>
          <div className="viz-side min-w-0">
            <details open><summary className="cursor-pointer font-bold">The plan</summary>
            <ol id="plan" className="mt-1 bg-[#111a2b] py-2 text-white">{lab.plan.map((line, i) => <li key={line} aria-current={i === s.line ? "step" : undefined} className={`flex gap-3 px-3 py-1.5 ${i === s.line ? "bg-[#ecc24e] font-bold text-ink" : ""}`}><span className="opacity-70">{i + 1}</span>{line}</li>)}</ol></details>
            {Object.keys(s.vars).length > 0 && <><h3 className="mt-3 font-bold">Values right now</h3><dl id="vars" className="mt-1 flex flex-wrap gap-2">{Object.entries(s.vars).map(([name, v]) => <div key={name} className="flex gap-2 bg-sand px-3 py-1"><dt>{name}</dt><dd className="font-bold">{v}</dd></div>)}</dl></>}
            {end && <p id="output" className="pop mt-3 bg-[#c3d48a] p-3 text-lg font-bold">{lab.tell(answer, input[0], input[1] ?? 0)}</p>}
            {end && asked > 0 && <p id="guessed" className="mt-2 font-bold">You predicted {hits} of {asked} moves.</p>}
            {end && <p className="mt-2">It took {steps} steps.</p>}
            {end && done.length > 1 && <table id="work" className="mt-2 w-full bg-white/60 text-left text-ink"><caption className="text-left font-bold">Your runs compared</caption><thead><tr><th className="px-2">Values in the input</th><th className="px-2">Steps</th></tr></thead><tbody>{done.map((d, i) => <tr key={i} className="border-t border-[#0b1220]/20"><td className="px-2">{d.size}</td><td className="px-2">{d.steps}</td></tr>)}</tbody></table>}
            {end && !own && <p className="mt-2">That was the first example. Now change the input and run it again.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
