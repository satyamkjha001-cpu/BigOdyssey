// The Learn stage.
"use client";
import { useEffect, useState } from "react";
import IdeaPanel from "../parts/IdeaPanel";
import ArrayStrip from "../parts/ArrayStrip";
import type { StageProps } from "./types";

/** Read the idea, then pass a short test. */
export function Learn({ mission, lesson, cleared, onClear }: StageProps) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  const right = lesson.quiz.filter((q, i) => picked[i] === q.right).length;
  const done = right === lesson.quiz.length;
  useEffect(() => { if (done) onClear(); }, [done, onClear]);
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6">
        <h2 className="font-title text-4xl">Learn the idea</h2>
        {mission.idea && <div className="mt-4"><IdeaPanel idea={mission.idea} /></div>}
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
          <h2 className="font-title text-4xl">Quick test</h2>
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
