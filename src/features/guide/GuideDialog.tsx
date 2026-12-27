// Pip's window, laid over any screen that needs explaining.
"use client";
import { useEffect, useRef } from "react";
import Speech from "./Speech";

type Props = { lines: string[]; doneLabel: string; onDone: () => void; /** Announces a place: the screen opens like an eye and this name appears. */ arrival?: string };

/** Waits for the player. Escape skips the talk. */
export default function GuideDialog({ lines, doneLabel, onDone, arrival }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);
  return (
    <dialog ref={dialog} id="guide" aria-label="Pip, your guide" onCancel={(e) => { e.preventDefault(); onDone(); }} className="guide">
      {arrival && <><div className="iris" aria-hidden="true" /><p className="arrival-name absolute inset-x-0 top-[16%] px-4 text-center font-title text-[clamp(40px,9vw,92px)] leading-[.9] text-[#ffd76a] short:top-[6%]">{arrival}</p></>}
      <div className={`guide-panel ${arrival ? "guide-late" : ""}`}><div className="mx-auto max-w-[860px]"><Speech id="guide" lines={lines} doneLabel={doneLabel} onDone={onDone} /></div></div>
    </dialog>
  );
}
