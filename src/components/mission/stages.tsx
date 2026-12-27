"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Mission } from "@/game/world/missions";
import { movesOf } from "@/game/world/trace";
import { codeIn } from "@/game/world/trace-code";
import { LanguagePicker, useLanguage } from "../useLanguage";
import ArrayStrip from "./ArrayStrip";
import Realm from "./Realm";

type Lesson = NonNullable<Mission["lesson"]>;
export type StageProps = { mission: Mission; lesson: Lesson; cleared: boolean; onClear: () => void };

const Split = ({ world, children }: { world: React.ReactNode; children: React.ReactNode }) => (
  <div className="flex h-full flex-col short:flex-row">
    <div className="min-h-[240px] flex-1 short:min-h-0 short:min-w-0">{world}</div>
    <div className="max-h-[58%] overflow-y-auto bg-pale short:max-h-none short:w-1/2"><div className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6">{children}</div></div>
  </div>
);

export function Explore({ mission, lesson, cleared, onClear }: StageProps) {
  const all = lesson.values.map((_, i) => i);
  const [shown, setShown] = useState<number[]>(cleared ? all : []);
  const reach = useCallback((i: number) => setShown((s) => (s.includes(i) ? s : [...s, i])), []);
  const done = shown.length === all.length;
  useEffect(() => { if (done) onClear(); }, [done, onClear]);
  const state = useMemo(() => ({ values: lesson.values, shown, free: true, at: null }), [lesson, shown]);
  return (
    <Split world={<Realm theme={mission.theme} state={state} onReach={reach} />}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-[minmax(0,1fr)_auto] short:grid-cols-1">
        <div>
          <p className="text-lg" aria-live="polite">{done ? lesson.exploreDone : <>{mission.story} <strong>{lesson.exploreGoal}</strong></>}</p>
          <p className="mt-1 text-[15px] pointer-coarse:hidden">Arrow keys or A and D to walk, Shift to run, Space to jump.</p>
        </div>
        <ArrayStrip values={lesson.values.map((v, i) => (shown.includes(i) ? v : "?"))} />
      </div>
    </Split>
  );
}

export function Learn({ lesson, cleared, onClear }: StageProps) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const right = lesson.quiz.filter((q, i) => picked[i] === q.right).length;
  const done = right === lesson.quiz.length;
  useEffect(() => { if (done) onClear(); }, [done, onClear]);
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
        <h2 className="font-title text-3xl">Learn the idea</h2>
        <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-7 md:grid-cols-2">
          {lesson.cards.map((c) => (
            <section key={c.title}>
              <h3 className="text-xl font-bold">{c.title}</h3>
              <p className="mt-1 mb-3 max-w-[62ch]">{c.text}</p>
              {c.strip && <><ArrayStrip {...c.strip} /><p className="mt-1 text-[15px]">{c.strip.caption}</p></>}
            </section>
          ))}
        </div>
      </div>
      <div className="bg-nile text-white">
        <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
          <h2 className="font-title text-3xl">Quick test</h2>
          <p className="mt-1">{done ? "All correct. You're ready to try it by hand." : cleared ? "You've passed this test before. Answer again to practise." : `Get all ${lesson.quiz.length} right to move on. You can change an answer.`}</p>
          <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-3">
            {lesson.quiz.map((q, i) => (
              <fieldset key={q.ask}>
                <legend className="font-bold">{q.ask}</legend>
                <div className="mt-2 grid gap-2">
                  {q.options.map((o, k) => {
                    const on = picked[i] === k;
                    return <button key={o} id={`q${i}-${k}`} aria-pressed={on} className={`min-h-11 cursor-pointer rounded-lg px-3 py-2 text-left font-bold ${on ? (k === q.right ? "bg-[#c3d48a] text-ink" : "bg-[#ffb3a3] text-ink") : "bg-white/15 hover:bg-white/25"}`} onClick={() => setPicked({ ...picked, [i]: k })}>{o}</button>;
                  })}
                </div>
                <p className="mt-2 min-h-[3em] text-[15px]" aria-live="polite">{picked[i] === undefined ? "" : picked[i] === q.right ? `Correct. ${q.why}` : "Not quite. Look at the cards above and try again."}</p>
              </fieldset>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Interact({ mission, lesson, onClear }: StageProps) {
  const moves = useMemo(() => movesOf(lesson.trace), [lesson]);
  const last = lesson.trace.steps[lesson.trace.steps.length - 1];
  const [turn, setTurn] = useState(0);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [slips, setSlips] = useState(0);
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
  const state = useMemo(() => ({ values: lesson.values, shown: seen, free: false, at, best, found }), [lesson, seen.length, at, best, found]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Split world={<Realm theme={mission.theme} state={state} onPick={go} />}>
      <div className="grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2 short:grid-cols-1">
        <div>
          <p className="text-lg font-bold">{done ? `Done. ${last.text}` : lesson.interactGoal}</p>
          <p id="note" className="mt-1 min-h-[3em]" aria-live="polite">{done ? (slips ? `You slipped ${slips} ${slips === 1 ? "time" : "times"} on the way.` : "Not a single slip.") : note || (open ? "" : "Pick an index below, or tap a stone.")}</p>
        </div>
        <div>
          <ArrayStrip values={lesson.values.map((v, i) => (seen.includes(i) ? v : "?"))} mark={found !== undefined ? [found] : at !== null ? [at] : []} onPick={go} />
          {open && !done && (
            <div ref={question} className="mt-2 pb-2">
              <p className="font-bold">{move.choice!.ask}</p>
              <div className="mt-2 flex flex-wrap gap-3">{move.choice!.options.map((o, k) => <button key={o} id={`choice-${k}`} className="btn flex-1" onClick={() => answer(k)}>{o}</button>)}</div>
            </div>
          )}
          {done && <button className="btn mt-2" onClick={() => { setTurn(0); setSlips(0); setNote(""); }}>Try it again</button>}
        </div>
      </div>
    </Split>
  );
}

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
