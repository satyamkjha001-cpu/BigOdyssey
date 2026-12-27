// What Pip says: one line at a time, typed out, with buttons to move on, go back or skip.
"use client";
import { useEffect, useRef, useState } from "react";
import PipArt from "./PipArt";
import { setVoice, useCanSpeak, useSpoken, useVoice } from "./useVoice";

/** Letters per second. */
const SPEED = 48;

/** One line being spoken. The whole text is laid out from the start, so nothing moves while it is typed. */
function Line({ id, text }: { id: string; text: string }) {
  const [shown, setShown] = useState(0);
  const typing = shown < text.length;
  useSpoken(text);
  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick() {
      const letters = still ? text.length : Math.floor(((performance.now() - start) / 1000) * SPEED);
      setShown((now) => Math.max(now, Math.min(text.length, letters)));
      if (letters < text.length) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return (
    <div className="flex items-start gap-3 sm:gap-5" onClick={() => setShown(text.length)}>
      <PipArt move={typing ? "talk" : "rest"} className="pip-in h-[clamp(64px,13dvh,120px)] shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-title text-2xl leading-none text-ember">Pip</p>
        <p id={`${id}-text`} className="sr-only" aria-live="polite">{text}</p>
        <p className="mt-1.5 min-h-[4.4em] text-lg leading-snug sm:min-h-[3em] sm:text-xl short:min-h-0 short:text-base" aria-hidden="true">{text.slice(0, shown)}<span className="opacity-0">{text.slice(shown)}</span></p>
      </div>
    </div>
  );
}

type Props = { /** Starts the ids of the buttons: story-next, story-back and so on. */ id: string; lines: string[]; doneLabel: string; onDone: () => void };

/** The whole talk. */
export default function Speech({ id, lines, doneLabel, onDone }: Props) {
  const [at, setAt] = useState(0);
  const voice = useVoice();
  const canSpeak = useCanSpeak();
  const next = useRef<HTMLButtonElement>(null);
  const last = at === lines.length - 1;
  // Enter moves the talk along, without reaching for the mouse.
  useEffect(() => { next.current?.focus({ preventScroll: true }); }, []);
  return (
    <div>
      <Line key={at} id={id} text={lines[at]} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex items-center gap-4 text-[15px] font-bold">
          {lines.length > 1 && <span aria-label={`Part ${at + 1} of ${lines.length}`}>{at + 1} / {lines.length}</span>}
          {canSpeak && <button id={`${id}-voice`} className="min-h-11 cursor-pointer underline" aria-pressed={voice} onClick={() => setVoice(!voice)}>{voice ? "Stop reading aloud" : "Read aloud"}</button>}
          {!last && <button id={`${id}-skip`} className="min-h-11 cursor-pointer underline" onClick={onDone}>Skip</button>}
        </div>
        <div className="ml-auto flex gap-3">
          {at > 0 && <button id={`${id}-back`} className="btn" onClick={() => setAt(at - 1)}>Back</button>}
          <button ref={next} id={`${id}-next`} className="btn btn-go" onClick={() => (last ? onDone() : setAt(at + 1))}>{last ? doneLabel : "Go on"}</button>
        </div>
      </div>
    </div>
  );
}
