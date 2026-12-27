// The stages before the code: understand the problem, watch the algorithm, then run it by hand.
"use client";
import { useEffect, useRef, useState } from "react";
import type { Battle } from "@/content/bosses";
import type { Step } from "@/game/battle/picture";
import { useCalm } from "@/features/shared/useEffects";
import Board from "../parts/Board";
import Quiz, { type Answered } from "../parts/Quiz";

export type StageProps = { battle: Battle; onAnswer: Answered; onDone: () => void };

/** The plan in plain words, with the running line lit. */
export function Plan({ lines, at }: { lines: string[]; at?: number }) {
  return <ol className="grid gap-0.5 text-[15px]" aria-label="The plan">{lines.map((l, i) => <li key={l} aria-current={i === at ? "step" : undefined} className={`flex gap-2 px-2 py-1 ${i === at ? "bg-[#ffd76a] font-bold" : ""}`}><span className="opacity-60">{i + 1}</span>{l}</li>)}</ol>;
}
/** What the algorithm remembers right now. */
export function Facts({ step }: { step: Step }) {
  return <dl className="flex flex-wrap gap-2 text-[15px]">{[...(step.facts ?? []), ["steps so far", step.ops] as [string, number]].map(([k, v]) => <div key={k} className="flex gap-1.5 bg-nile px-2.5 py-1 text-white"><dt>{k}</dt><dd className="font-bold text-[#ffd76a]">{v}</dd></div>)}</dl>;
}

/** Four short cards, one at a time. The question comes when all have been read. */
export function Understand({ battle, onAnswer, onDone }: StageProps) {
  const u = battle.understand;
  const cards = [["Problem", u.problem], ["Input", u.input], ["Output", u.output], ["Rules", null], ["Example", u.example]] as const;
  const [open, setOpen] = useState(0);
  const [read, setRead] = useState([0]);
  const [ask, setAsk] = useState(false);
  const turn = (i: number) => { setOpen(i); setRead((r) => (r.includes(i) ? r : [...r, i])); };
  const all = read.length === cards.length;
  return (
    <>
      <Board picture={battle.look(battle.sample, [])} label={`The problem's data: ${battle.sample.list.join(", ")}`} />
      <div className="bb-panel">
        {ask ? <Quiz asks={u.asks.map((a) => ({ ask: a, skill: "concept" }))} onAnswer={onAnswer} then="See how it can be done" onDone={onDone} /> : (
          <>
            <div role="tablist" aria-label="The problem" className="flex flex-wrap gap-2">{cards.map(([name], i) => <button key={name} role="tab" id={`card-${i}`} aria-selected={i === open} onClick={() => turn(i)} className={`min-h-11 cursor-pointer border-2 border-[#0b1220] px-3 font-bold ${i === open ? "bg-nile text-white" : read.includes(i) ? "bg-white" : "bg-[#ffd76a]"}`}>{name}</button>)}</div>
            <div role="tabpanel" className="mt-3 min-h-20 max-w-[68ch] text-lg">{cards[open][1] ?? <ul className="list-disc pl-6">{u.limits.map((l) => <li key={l}>{l}</li>)}</ul>}</div>
            <button id="card-next" className="btn btn-go mt-3" onClick={() => (all ? setAsk(true) : turn(cards.findIndex((_, i) => !read.includes(i))))}>{all ? "Answer the boss" : "Read on"}</button>
          </>
        )}
      </div>
    </>
  );
}

/** A film of the real algorithm. It plays by itself, or one step at a time. */
export function Discover({ battle, onAnswer, onDone }: StageProps) {
  const [steps] = useState(() => battle.run(battle.sample));
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ask, setAsk] = useState(false);
  const last = at === steps.length - 1, step = steps[at];
  useEffect(() => {
    if (!playing || last) return;
    // Longer sentences stay longer.
    const timer = setTimeout(() => setAt(at + 1), 1300 + step.say.length * 32);
    return () => clearTimeout(timer);
  }, [playing, at, last, step]);
  const go = (to: number) => { setPlaying(false); setAt(Math.max(0, Math.min(steps.length - 1, to))); };
  return (
    <>
      <Board picture={step.picture} label={step.say} />
      <div className="bb-panel">
        {ask ? <><p className="mb-3 max-w-[70ch] border-l-4 border-ember pl-3 text-lg">{battle.why}</p><Quiz asks={[{ ask: battle.choose, skill: "choice" }]} onAnswer={onAnswer} then="Now I'll try it" onDone={onDone} /></> : (
          <div className="grid gap-x-6 gap-y-3 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
            <div>
              <p id="say" className="min-h-[3em] text-lg font-bold" aria-live="polite">{step.say}</p>
              <div className="mt-2"><Facts step={step} /></div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button id="film-back" className="btn" disabled={!at} onClick={() => go(at - 1)}>Back</button>
                {last ? <button id="film-done" className="btn btn-go" onClick={() => setAsk(true)}>Why does this work?</button> : <button id="film-next" className="btn btn-go" onClick={() => go(at + 1)}>Next step</button>}
                {last ? <button id="film-again" className="btn" onClick={() => { setAt(0); setPlaying(true); }}>Watch again</button> : <button id="film-play" className="btn" aria-pressed={playing} onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</button>}
                <span className="text-[15px]">Step {at + 1} of {steps.length}</span>
              </div>
            </div>
            <Plan lines={battle.plan} at={step.line} />
          </div>
        )}
      </div>
    </>
  );
}

/** The same algorithm on new data. This time the player says what happens next. */
export function Practice({ battle, onAnswer, onDone }: StageProps) {
  const [steps] = useState(() => battle.run(battle.drill));
  const calm = useCalm();
  const [at, setAt] = useState(0);
  const [misses, setMisses] = useState(0);
  const [tried, setTried] = useState<string | null>(null);
  const [right, setRight] = useState(false);
  const [quiz, setQuiz] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const step = steps[at], ask = step.ask, last = at === steps.length - 1;
  const asked = steps.slice(0, at).filter((s) => s.ask).length, total = steps.filter((s) => s.ask).length;
  const move = () => { setAt(at + 1); setMisses(0); setTried(null); setRight(false); };
  const answer = (value: string, ok: boolean) => {
    if (right) return;
    setTried(value);
    onAnswer("steps", ok);
    if (!ok) return setMisses(misses + 1);
    setRight(true);
    timer.current = window.setTimeout(move, calm ? 500 : 900);
  };
  // After a second miss, the answer itself is lit.
  const lit = misses > 1 || right;
  const picks = ask && "pick" in ask ? ask.pick : null;
  return (
    <>
      <Board picture={step.picture} label={step.say} onPick={picks && !right ? (id) => answer(id, picks.includes(id)) : undefined} wrong={!right && picks ? tried ?? undefined : undefined} help={picks && lit ? picks : undefined} />
      <div className="bb-panel">
        {quiz ? <Quiz asks={battle.practice.map((a) => ({ ask: a, skill: "steps" }))} onAnswer={onAnswer} then="I'm ready to write the code" onDone={onDone} /> : (
          <div className="grid gap-x-6 gap-y-3 md:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
            <div aria-live="polite">
              <p className="text-[15px]">{step.say}</p>
              {ask && <p id="ask" className="mt-1 text-xl font-bold">{ask.q}{picks && <span className="block text-[15px] font-normal">Choose it in the picture above.</span>}</p>}
              {ask && "options" in ask && <div className="mt-2 grid gap-2">{ask.options.map((o, i) => <button key={o} id={`option-${i}`} disabled={right} onClick={() => answer(o, i === ask.right)} className={`min-h-11 px-3 py-1.5 text-left font-bold ${lit && i === ask.right ? "bg-[#c3d48a]" : tried === o ? "bg-[#ffb3a3]" : "cursor-pointer bg-nile text-white hover:brightness-125"}`}>{o}</button>)}</div>}
              {right && <p id="feedback" className="mt-2 font-bold text-[#2f6b2b]">Right.</p>}
              {!right && misses > 0 && ask && <p id="feedback" className="mt-2 border-l-4 border-ember pl-3"><strong>Not yet.</strong> {ask.no}{misses > 1 ? " The answer is lit in green." : " Try again."}</p>}
              {!ask && !last && <button id="drill-next" className="btn btn-go mt-3" onClick={move}>Go on</button>}
              {last && <button id="drill-done" className="btn btn-go mt-3" onClick={() => setQuiz(true)}>Face the next test</button>}
              <p className="mt-3 text-[15px]">{Math.min(asked + (right ? 1 : 0), total)} of {total} decisions made</p>
            </div>
            <div><Plan lines={battle.plan} at={step.line} /><div className="mt-2"><Facts step={step} /></div></div>
          </div>
        )}
      </div>
    </>
  );
}
