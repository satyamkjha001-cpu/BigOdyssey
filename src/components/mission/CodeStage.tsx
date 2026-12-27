"use client";
import { useCallback, useEffect, useState } from "react";
import { explain } from "@/game/judge/explain";
import { READING, LANGUAGE_NAMES, starterFor, type Language } from "@/game/judge/languages";
import { runCode } from "@/game/judge/run";
import type { RunResult, Task } from "@/game/judge/types";
import type { Boss } from "@/game/world/missions";
import { LanguagePicker, useLanguage } from "../useLanguage";
import CodeEditor from "./CodeEditor";
import Replay from "./Replay";

const n = (x: number) => x.toLocaleString("en-US");
const FAIL = { wrong: "Trap triggered: wrong answer", slow: "Game over: buried by sand", endless: "Game over: the loop never ended", error: "The map can't be read" };

type Props = { mission: string; task: Task; boss?: Boss; onClear: () => void };

/** Write code, run it, and watch it play out. With a boss, every test passed is a hit. */
export default function CodeStage(props: Props) {
  const language = useLanguage();
  // Each language keeps its own code, so switching starts a fresh workbench.
  return <Workbench key={language} language={language} {...props} />;
}

function Workbench({ language, mission, task, boss, onClear }: Props & { language: Language }) {
  const stage = boss ? "boss" : "code";
  const starter = starterFor(task, language);
  const key = `big-odyssey-code:${mission}:${stage}:${language}`;
  const [code, setCode] = useState(() => { try { return localStorage.getItem(key) ?? starter; } catch { return starter; } });
  const [run, setRun] = useState<RunResult | null>(null);
  const [at, setAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [hints, setHints] = useState(0);
  useEffect(() => { try { localStorage.setItem(key, code); } catch { /* Not saved in private windows. */ } }, [key, code]);

  const total = task.tests.length;
  const shown = run ? run.tests.slice(0, at) : [];
  const playing = !!run && at < run.tests.length;
  const passed = shown.filter((t) => t.verdict === "pass").length;
  const won = passed === total;
  const bad = shown.find((t) => t.verdict !== "pass");
  useEffect(() => { if (won) onClear(); }, [won, onClear]);

  const go = async () => {
    if (busy || playing) return;
    setBusy(true);
    setRun(null);
    setAt(0);
    setRun(await runCode(language, code, task, mission, stage));
    setBusy(false);
  };
  const next = useCallback(() => setAt((x) => x + 1), []);
  const current = run?.tests[Math.min(at, run.tests.length - 1)];
  const health = ((total - passed) / total) * 100;
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] items-start gap-x-8 gap-y-5 px-4 py-5 sm:px-6 md:grid-cols-2">
        <section>
          <h2 className="font-title text-3xl">{task.title}</h2>
          <p className="mt-2 mb-3 max-w-[62ch]">{task.brief}</p>
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1"><LanguagePicker disabled={busy || playing} /><p className="text-[15px]">{READING[language](task.params[0])}</p></div>
          <CodeEditor id="code" indent={language === "javascript" ? 2 : 4} value={code} onChange={setCode} onRun={go} />
          <div className="mt-3 flex flex-wrap gap-3">
            <button id="run" className="btn btn-go flex-1 basis-48" disabled={busy || playing} onClick={go}>{busy ? "Running" : boss ? "Attack with this code" : "Run the code"}</button>
            <button id="reset-code" className="btn" onClick={() => setCode(starter)}>Start over</button>
            {hints < task.hints.length && <button id="hint" className="btn" onClick={() => setHints(hints + 1)}>{hints ? "Another hint" : "Give me a hint"}</button>}
          </div>
          {hints > 0 && <ol className="mt-3 list-decimal space-y-1 pl-6">{task.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol>}
          <p className="mt-3 text-[15px]">Every element you read costs one step.{boss && " Boss battles have no hints."}</p>
        </section>
        <section aria-live="polite">
          {boss && (
            <div className="mb-4 flex items-center gap-4 rounded-xl bg-nile p-3 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={passed} src={`/art/${boss.art}.svg`} alt="" className={`h-28 w-28 object-contain sm:h-32 sm:w-32 ${passed ? "boss-hit" : ""} ${won ? "opacity-40 grayscale" : ""}`} />
              <div className="flex-1">
                <p className="font-title text-2xl leading-tight">{boss.name}</p>
                <p>{won ? "Defeated!" : bad ? "Is that all you have?" : boss.taunt}</p>
                <div className="mt-2 h-4 overflow-hidden rounded-full bg-black/40" role="img" aria-label={`Boss health ${Math.round(health)}%`}><div id="health" className="h-full bg-ember transition-all duration-500" style={{ width: `${health}%` }} /></div>
              </div>
            </div>
          )}
          {current ? <Replay key={run!.tests.indexOf(current)} result={current} over={!playing} onDone={next} /> : (
            <div className="flex h-56 items-center justify-center rounded-xl bg-sand p-6 text-center text-lg">{busy ? `Preparing your ${LANGUAGE_NAMES[language]} code` : "Run your code and the explorer will act it out here."}</div>
          )}
          {playing && <button id="skip" className="mt-2 min-h-11 cursor-pointer px-2 font-bold underline" onClick={() => setAt(run.tests.length)}>Skip to the result</button>}
          {run?.unavailable && <div id="verdict" className="mt-3 rounded-xl bg-nile p-4 text-white"><p className="font-title text-xl">The code didn't run</p><p className="mt-1">{run.unavailable}</p></div>}
          {!playing && (bad || run?.syntax) && (
            <div id="verdict" className="mt-3 rounded-xl bg-ember p-4 text-white"><p className="font-title text-xl">{bad ? FAIL[bad.verdict as keyof typeof FAIL] : FAIL.error}</p><p className="mt-1 break-words">{bad ? explain(bad) : run!.syntax}</p></div>
          )}
          {won && <div id="verdict" className="mt-3 rounded-xl bg-[#c3d48a] p-4"><p className="font-title text-xl">{boss ? `${boss.name} is defeated` : "Every test cleared"}</p><p className="mt-1">The last test had {n(run!.tests.at(-1)!.size)} elements and took {n(run!.tests.at(-1)!.steps)} of {n(run!.tests.at(-1)!.limit)} steps.</p></div>}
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
    </div>
  );
}
