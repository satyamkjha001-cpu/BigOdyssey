// The Challenge stage: a few questions in different formats. Every one has to be solved; solving all first time earns a bonus.
"use client";
import { useEffect, useState } from "react";
import type { Idea } from "@/content/missions";
import { FORMATS, type Ask } from "@/game/lessons/asks";
import { BONUS_XP } from "@/game/progress/progress";

type Props = { asks: Ask[]; idea: Idea; flawless: boolean; onSlip?: () => void; onClear: () => void; onFlawless: () => void };

export function Challenge({ asks, idea, flawless, onSlip, onClear, onFlawless }: Props) {
  const [k, setK] = useState(0);
  /** Which questions had a wrong try, and which are solved. */
  const [slips, setSlips] = useState<number[]>([]);
  const [solved, setSolved] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const done = solved.length === asks.length;
  const clean = done && !slips.length;
  useEffect(() => { if (done) onClear(); if (clean) onFlawless(); }, [done, clean, onClear, onFlawless]);
  const over = k === asks.length;
  const again = () => { setK(0); setSlips([]); setSolved([]); setRound(round + 1); };
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <ol className="flex gap-1.5" aria-label="Challenges">
          {asks.map((_, i) => <li key={i} className={`h-4 flex-1 border-2 border-[#0b1220] ${solved.includes(i) ? (slips.includes(i) ? "bg-[#ecc24e]" : "bg-[#3f8a3a]") : i === k ? "bg-ember" : "bg-white/60"}`}><span className="sr-only">{`Challenge ${i + 1}: ${solved.includes(i) ? "solved" : "not solved"}`}</span></li>)}
        </ol>
        {!over ? (
          <Question key={`${round}-${k}`} ask={asks[k]} number={k + 1} last={k === asks.length - 1} onSlip={() => { onSlip?.(); setSlips((s) => (s.includes(k) ? s : [...s, k])); }} onSolve={() => setSolved((s) => (s.includes(k) ? s : [...s, k]))} onNext={() => setK(k + 1)} />
        ) : (
          <section id="result" className="mt-5" aria-live="polite">
            <h2 className="font-title text-4xl">{clean ? "Flawless!" : "Challenge complete"}</h2>
            <p className="mt-1 text-lg">You got {asks.length - slips.length} of {asks.length} right first time.{clean ? ` Bonus: +${BONUS_XP.flawless} XP.` : flawless ? "" : ` Get them all right first time to earn ${BONUS_XP.flawless} bonus XP.`}</p>
            <h3 className="mt-4 text-xl font-bold">Remember</h3>
            <p className="max-w-[70ch]">{idea.when}</p>
            <p className="mt-2 max-w-[70ch]"><strong>Time:</strong> {idea.time} <strong className="ml-2">Space:</strong> {idea.space}</p>
            <button id="again" className="btn mt-4" onClick={again}>Play the challenges again</button>
          </section>
        )}
      </div>
    </div>
  );
}

const Code = ({ text }: { text: string }) => <pre className="mt-3 overflow-x-auto bg-[#111a2b] px-4 py-3 font-mono text-[15px] leading-7 text-white">{text}</pre>;
const same = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);

type Asking = { ask: Ask; /** Above the question. Usually its number and format. */ title?: string; /** On the button that leads on. */ then?: string; number: number; last: boolean; onSlip: () => void; onSolve: () => void; onNext: () => void };
/** One question of any format, with its explanation. Boss battles use it too. */
export function Question({ ask, title, then, number, last, onSlip, onSolve, onNext }: Asking) {
  const [tried, setTried] = useState<number | null>(null);
  /** Positions placed so far, for steps to arrange. */
  const [placed, setPlaced] = useState<number[]>([]);
  const full = ask.kind === "order" && placed.length === ask.steps.length;
  const right = ask.kind === "order" ? full && same(placed, ask.steps.map((_, i) => i)) : tried === (ask.kind === "pick" ? ask.right : ask.line);
  const wrong = !right && (tried !== null || full);

  const answer = (i: number) => {
    if (right) return;
    setTried(i);
    if (i === (ask.kind === "pick" ? ask.right : ask.kind === "line" ? ask.line : -1)) onSolve(); else onSlip();
  };
  const place = (i: number) => {
    if (ask.kind !== "order") return;
    const next = [...placed, i];
    setPlaced(next);
    if (next.length < ask.steps.length) return;
    if (same(next, ask.steps.map((_, j) => j))) onSolve(); else onSlip();
  };
  const look = (i: number, target: number) => (tried !== i ? "bg-nile text-white" : i === target ? "bg-[#c3d48a] text-ink" : "bg-[#ffb3a3] text-ink");
  const firstBad = placed.findIndex((s, i) => s !== i);
  return (
    <section className="mt-4">
      <p className="font-bold text-ember">{title ?? `Challenge ${number}: ${FORMATS[ask.format]}`}</p>
      <h2 className="mt-1 max-w-[62ch] text-2xl font-bold leading-snug">{ask.ask}</h2>
      {ask.kind === "pick" && (
        <>
          {ask.code && <Code text={ask.code} />}
          <div className="mt-4 grid gap-2">
            {ask.options.map((o, i) => <button key={o} id={`answer-${i}`} aria-pressed={tried === i} onClick={() => answer(i)} className={`min-h-12 whitespace-pre-wrap px-4 py-2 text-left font-bold ${ask.format === "fill" ? "font-mono text-[15px]" : ""} ${look(i, ask.right)} ${right ? "" : "cursor-pointer hover:brightness-125"}`}>{o}</button>)}
          </div>
        </>
      )}
      {ask.kind === "line" && (
        <div className="mt-3 overflow-x-auto bg-[#111a2b] py-2 font-mono text-[15px] text-white"><div className="w-max min-w-full">
          {ask.code.split("\n").map((l, i) => <button key={i} id={`line-${i}`} aria-pressed={tried === i} onClick={() => answer(i)} className={`block min-h-11 w-full whitespace-pre px-3 text-left ${tried === i ? look(i, ask.line) : "hover:bg-white/15"} ${right ? "" : "cursor-pointer"}`}><span className="mr-4 opacity-60">{i + 1}</span>{l}</button>)}
        </div></div>
      )}
      {ask.kind === "order" && (
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div><p className="mb-2 font-bold">Tap the steps in order</p>
            <div className="grid gap-2">{ask.shown.map((i) => <button key={i} id={`step-${i}`} disabled={placed.includes(i)} onClick={() => place(i)} className="min-h-12 cursor-pointer bg-nile px-4 py-2 text-left font-bold text-white hover:brightness-125 disabled:cursor-default disabled:opacity-35">{ask.steps[i]}</button>)}</div>
          </div>
          <div><p className="mb-2 font-bold">Your order</p>
            <ol className="grid list-decimal gap-2 pl-6">{placed.map((s, i) => <li key={s} className={`px-3 py-2 ${full ? (s === i ? "bg-[#c3d48a]" : "bg-[#ffb3a3]") : "bg-white/60"}`}>{ask.steps[s]}</li>)}</ol>
            {!right && placed.length > 0 && <button id="undo" className="btn mt-3" onClick={() => setPlaced(full ? placed.slice(0, firstBad) : placed.slice(0, -1))}>{full ? "Fix from the first mistake" : "Undo"}</button>}
          </div>
        </div>
      )}
      <div id="feedback" aria-live="polite">
        {wrong && <div className="mt-4 bg-ember p-4 text-white"><p className="font-title text-[26px]">Not quite</p><p>{ask.kind === "order" ? `Step ${firstBad + 1} is too early or too late. ${ask.why}` : `${ask.why} Try again.`}</p></div>}
        {right && <div className="mt-4 bg-[#c3d48a] p-4"><p className="font-title text-[26px]">Correct</p><p>{ask.why}</p><button id="next-ask" className="btn btn-go mt-3" onClick={onNext}>{then ?? (last ? "See my result" : "Next challenge")}</button></div>}
      </div>
    </section>
  );
}
