// The Code stage and the boss battles: write code, run it, watch the result.
"use client";
import { useEffect, useState } from "react";
import { explain } from "@/game/judge/explain";
import { READING, LANGUAGE_NAMES, starterFor, type Language } from "@/game/judge/languages";
import { runCode } from "@/game/judge/run";
import type { RunResult, Task } from "@/game/judge/types";
import type { Boss, Idea, Theme } from "@/content/missions";
import type { Algorithm } from "@/game/lessons/trace";
import { codeIn } from "@/game/lessons/trace-code";
import { BONUS_XP } from "@/game/progress/progress";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import { LanguagePicker, useLanguage } from "@/features/mission/parts/useLanguage";
import CodeEditor from "@/features/mission/parts/CodeEditor";
import type { Onward } from "../show/Celebration";
import Show from "../show/Show";

const n = (x: number) => x.toLocaleString("en-US");
const FAIL = { wrong: "Trap triggered: wrong answer", slow: "Game over: buried by sand", endless: "Game over: the loop never ended", error: "The map can't be read" };

type Props = { mission: string; theme: Theme; task: Task; boss?: Boss; /** Earned by clearing this stage. */ xp: number; /** Offered after a win. */ onward?: Onward; idea?: Idea; /** The walkthrough, whose code doubles as the model answer. */ trace?: Algorithm; onClear: () => void; /** Solved without asking for a hint. */ onUnaided?: () => void };

/** Write code, run it, and watch it play out. With a boss, every test passed is a hit. */
export default function CodeStage(props: Props) {
  const language = useLanguage();
  // Each language keeps its own code, so switching starts a fresh workbench.
  return <Workbench key={language} language={language} {...props} />;
}

function Workbench({ language, mission, theme, task, boss, xp, onward, idea, trace, onClear, onUnaided }: Props & { language: Language }) {
  const hero = useHero();
  const stage = boss ? "boss" : "code";
  const starter = starterFor(task, language);
  const key = `big-odyssey-code:${mission}:${stage}:${language}`;
  const [code, setCode] = useState(() => { try { return localStorage.getItem(key) ?? starter; } catch { return starter; } });
  const [run, setRun] = useState<RunResult | null>(null);
  /** The full-screen show is on, and whether it has reached its ending. */
  const [open, setOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);
  // Remembered, so that leaving and coming back doesn't hide that a hint was used.
  const [hints, setHints] = useState(() => { try { return Math.min(task.hints.length, Number(localStorage.getItem(`${key}:hints`)) || 0); } catch { return 0; } });
  const hint = () => { setHints(hints + 1); try { localStorage.setItem(`${key}:hints`, String(hints + 1)); } catch { /* Not saved in private windows. */ } };
  useEffect(() => { try { localStorage.setItem(key, code); } catch { /* Not saved in private windows. */ } }, [key, code]);

  const total = task.tests.length;
  const shown = run ? run.tests.slice(0, ended ? run.tests.length : 0) : [];
  const playing = open && !ended;
  const passed = shown.filter((t) => t.verdict === "pass").length;
  const won = passed === total;
  const bad = shown.find((t) => t.verdict !== "pass");
  const alone = won && !hints;
  useEffect(() => { if (won) onClear(); if (alone) onUnaided?.(); }, [won, alone, onClear, onUnaided]);
  const model = boss ? null : trace ? { code: codeIn(trace, language).code.join("\n"), language } : task.python && language !== "javascript" ? { code: task.python, language: "python" as const } : { code: task.answer, language: "javascript" as const };

  const go = async () => {
    if (busy || playing) return;
    setBusy(true);
    setRun(null);
    setEnded(false);
    const result = await runCode(language, code, task, mission, stage);
    setRun(result);
    // Code that never ran has nothing to act out.
    if (result.tests.length) setOpen(true);
    else setEnded(true);
    setBusy(false);
  };
  const health = ((total - passed) / total) * 100;
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] items-start gap-x-8 gap-y-5 px-4 py-5 sm:px-6 md:grid-cols-2">
        <section>
          <h2 className="font-title text-4xl">{task.title}</h2>
          <p className="mt-2 mb-3 max-w-[62ch]">{task.brief}</p>
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1"><LanguagePicker disabled={busy || playing} /><p className="text-[15px]">{READING[language](task.params[0])}</p></div>
          <CodeEditor id="code" indent={language === "javascript" ? 2 : 4} value={code} onChange={setCode} onRun={go} />
          <div className="mt-3 flex flex-wrap gap-3">
            <button id="run" className="btn btn-go flex-1 basis-48" disabled={busy || playing} onClick={go}>{busy ? "Running" : boss ? "Attack with this code" : "Run the code"}</button>
            <button id="reset-code" className="btn" onClick={() => setCode(starter)}>Start over</button>
            {hints < task.hints.length && <button id="hint" className="btn" onClick={hint}>{hints ? "Another hint" : "Give me a hint"}</button>}
          </div>
          {hints > 0 && <ol className="mt-3 list-decimal space-y-1 pl-6">{task.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol>}
          <p className="mt-3 text-[15px]">Every element you read costs one step.{boss ? " Boss battles have no hints." : onUnaided ? ` Solving it without hints earns ${BONUS_XP.unaided} bonus XP.` : ""}</p>
        </section>
        <section aria-live="polite">
          {boss && (
            <div className="mb-4 flex items-center gap-4 rounded-xl bg-nile p-3 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={passed} src={`/art/bosses/${boss.art}.webp`} alt="" className={`h-28 w-28 object-contain sm:h-32 sm:w-32 ${passed ? "boss-hit" : ""} ${won ? "opacity-40 grayscale" : ""}`} />
              <div className="flex-1">
                <p className="font-title text-[32px] leading-tight">{boss.name}</p>
                <p>{won ? "Defeated!" : bad ? "Is that all you have?" : boss.taunt}</p>
                <div className="mt-2 h-4 overflow-hidden  bg-black/40" role="img" aria-label={`Boss health ${Math.round(health)}%`}><div id="health" className="h-full bg-ember transition-all duration-500" style={{ width: `${health}%` }} /></div>
              </div>
            </div>
          )}
          {!run && (
            <div className={`relative h-48 border-4 border-[#0b1220] bg-cover bg-bottom ${theme === "desert" ? "bg-[url(/art/lands/search-desert.webp)]" : "bg-[url(/art/lands/array-kingdom.webp)]"}`}>
              <p className="m-3 bg-nile px-3 py-1.5 text-center text-white">{busy ? `Preparing your ${LANGUAGE_NAMES[language]} code` : "Run your code to watch your hero act it out on the full screen."}</p>
              <HeroArt id={hero} alive className="absolute bottom-2 left-[36%] h-24 -translate-x-1/2" />
            </div>
          )}
          {run?.unavailable && <div id="verdict" className="mt-3 rounded-xl bg-nile p-4 text-white"><p className="font-title text-[26px]">The code didn't run</p><p className="mt-1">{run.unavailable}</p></div>}
          {!playing && (bad || run?.syntax) && (
            <div id="verdict" className="mt-3 rounded-xl bg-ember p-4 text-white"><p className="font-title text-[26px]">{bad ? FAIL[bad.verdict as keyof typeof FAIL] : FAIL.error}</p><p className="mt-1 break-words">{bad ? explain(bad) : run!.syntax}</p></div>
          )}
          {won && <div id="verdict" className="mt-3 rounded-xl bg-[#c3d48a] p-4"><p className="font-title text-[26px]">{boss ? `${boss.name} is defeated` : "Every test cleared"}</p><p className="mt-1">The last test had {n(run!.tests.at(-1)!.size)} elements and took {n(run!.tests.at(-1)!.steps)} of {n(run!.tests.at(-1)!.limit)} steps.{alone && onUnaided ? ` Solved without a hint: +${BONUS_XP.unaided} bonus XP.` : ""}</p></div>}
          {won && model && (
            <details id="model" className="mt-3 bg-nile p-4 text-white">
              <summary className="cursor-pointer font-bold">Compare with a model answer in {LANGUAGE_NAMES[model.language]}</summary>
              <pre className="mt-2 overflow-x-auto bg-[#111a2b] p-3 font-mono text-[15px] leading-6">{model.code}</pre>
              {idea && <p className="mt-2"><strong>Time:</strong> {idea.time} <strong className="ml-2">Space:</strong> {idea.space}</p>}
            </details>
          )}
          {ended && !!run?.tests.length && <button id="watch" className="btn mt-3" onClick={() => setOpen(true)}>Watch it again</button>}
          <ol className="mt-3 grid gap-1.5">
            {task.tests.map((t, i) => {
              const r = shown[i];
              return (
                <li key={t.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 text-[15px]">
                  <span className="font-bold">{t.name}</span>
                  <span className={r && r.verdict !== "pass" ? "font-bold text-ember" : ""}>{!r ? "Waiting" : r.verdict === "pass" ? `Passed, ${n(r.steps)} ${r.steps === 1 ? "step" : "steps"}` : "Failed"}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      {open && !!run?.tests.length && <Show task={task} tests={run.tests} theme={theme} boss={boss} xp={xp} onward={onward} onEnd={() => setEnded(true)} onClose={() => setOpen(false)} />}
    </div>
  );
}
