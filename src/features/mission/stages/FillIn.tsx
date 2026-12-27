// The Fill in stage: choose the right line for each gap in the code.
"use client";
import { useEffect, useMemo, useState } from "react";
import type { Language } from "@/game/judge/languages";
import { gapsIn } from "@/game/lessons/gaps";
import { codeIn } from "@/game/lessons/trace-code";
import { LanguagePicker, useLanguage } from "@/features/mission/parts/useLanguage";
import type { StageProps } from "./types";

/** Complete the algorithm's missing lines before writing all of it alone. */
export default function FillIn(props: StageProps) {
  const language = useLanguage();
  return <Puzzle key={language} language={language} {...props} />;
}

function Puzzle({ language, lesson, onClear }: StageProps & { language: Language }) {
  const { code } = codeIn(lesson.trace, language);
  const gaps = useMemo(() => gapsIn(lesson.trace, language), [lesson, language]);
  const [picks, setPicks] = useState<(number | null)[]>(() => gaps.map(() => null));
  const [active, setActive] = useState(0);
  const [checked, setChecked] = useState(false);
  const full = picks.every((p) => p !== null);
  const isRight = (k: number) => picks[k] === gaps[k].right;
  const won = checked && gaps.every((_, k) => isRight(k));
  useEffect(() => { if (won) onClear(); }, [won, onClear]);

  const pick = (o: number) => {
    const next = picks.map((p, k) => (k === active ? o : p));
    setPicks(next);
    setChecked(false);
    // Move on to the next empty line, if there is one.
    const empty = next.indexOf(null);
    if (empty >= 0) setActive(empty);
  };
  const check = () => {
    setChecked(true);
    const wrong = gaps.findIndex((_, k) => !isRight(k));
    if (wrong >= 0) setActive(wrong);
  };
  const gap = gaps[active];
  const chosen = picks[active];
  const wrongCount = gaps.filter((_, k) => !isRight(k)).length;
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] items-start gap-x-8 gap-y-5 px-4 py-5 sm:px-6 md:grid-cols-2">
        <section>
          <h2 className="font-title text-4xl">Fill in the missing lines</h2>
          <p className="mt-2 mb-3 max-w-[62ch]">{lesson.task.brief} Three lines are gone. Tap a gap, then choose the line that belongs there.</p>
          <LanguagePicker />
          <div className="mt-3 overflow-x-auto rounded-xl bg-[#111a2b] py-2 font-mono text-[15px] leading-7 text-white">
            <div className="w-max min-w-full">
              {code.map((line, i) => {
                const k = gaps.findIndex((g) => g.line === i);
                if (k < 0) return <div key={i} className="whitespace-pre px-4">{line}</div>;
                const p = picks[k];
                const look = checked ? (isRight(k) ? "bg-[#c3d48a] text-ink" : "bg-[#ffb3a3] text-ink") : p === null ? "bg-white/15" : "bg-[#f5e6c0] text-ink";
                const indent = line.match(/^ */)![0];
                return (
                  <button key={i} id={`gap-${k}`} aria-pressed={k === active} onClick={() => setActive(k)}
                    className={`my-1 block min-h-11 w-full cursor-pointer whitespace-pre border-l-8 px-2 text-left font-bold ${k === active ? "border-[#ecc24e]" : "border-transparent"} ${look}`}>
                    {p === null ? `${indent}Line ${i + 1} is missing` : gaps[k].options[p].code}{checked && <span className="sr-only">{isRight(k) ? " (correct)" : " (wrong)"}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        <section>
          <h3 className="text-xl font-bold">Line {gap.line + 1}: {gap.asks}</h3>
          <div className="mt-3 grid gap-2">
            {gap.options.map((o, k) => (
              <button key={o.code} id={`option-${k}`} aria-pressed={chosen === k} onClick={() => pick(k)}
                className={`min-h-12 cursor-pointer whitespace-pre-wrap break-words rounded-lg px-4 py-2 text-left font-mono text-[15px] ${chosen === k ? "bg-[#ecc24e] font-bold text-ink" : "bg-nile text-white hover:brightness-125"}`}>{o.code.trim()}</button>
            ))}
          </div>
          <button id="check" className="btn btn-go mt-4 w-full" disabled={!full || checked} onClick={check}>{full ? "Check my lines" : `Fill ${picks.filter((p) => p === null).length} more to check`}</button>
          <div id="feedback" aria-live="polite">
            {checked && !won && (
              <div className="mt-4 rounded-xl bg-ember p-4 text-white">
                <p className="font-title text-[26px]">{wrongCount === 1 ? "One line isn't right yet" : `${wrongCount} lines aren't right yet`}</p>
                <p className="mt-1">{isRight(active) ? `Line ${gap.line + 1} is correct. Look at the red ones.` : `Line ${gap.line + 1}: ${gap.options[chosen!].why}`}</p>
              </div>
            )}
            {won && <div className="mt-4 rounded-xl bg-[#c3d48a] p-4"><p className="font-title text-[26px]">The algorithm is whole again</p><p className="mt-1">Next, write it yourself.</p></div>}
          </div>
        </section>
      </div>
    </div>
  );
}
