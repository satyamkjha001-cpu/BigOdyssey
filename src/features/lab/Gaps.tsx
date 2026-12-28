// The first part of Fill in: real programs with something missing. An answer is right when the program works with it.
"use client";
import { useEffect, useState } from "react";
import { useLanguage, LanguagePicker } from "@/features/mission/parts/useLanguage";
import { explain } from "@/game/judge/explain";
import { runCode } from "@/game/judge/run";
import type { Task } from "@/game/judge/types";
import { holeOf, plain, scriptFor, type Script } from "@/game/labs/gaps";
import type { Lab } from "@/game/labs/types";
import { note } from "@/game/progress/journal";

const HARD = ["Warm-up", "Trickier", "The heart of it"];
export default function Gaps({ lab, task, onDone }: { lab: Lab; task: Task; onDone: () => void }) {
  const language = useLanguage(), script = scriptFor(language);
  const [k, setK] = useState(0);
  const [solved, setSolved] = useState<number[]>([]);
  const all = solved.length === lab.gaps.length;
  useEffect(() => { if (all) onDone(); }, [all, onDone]);
  return (
    <div className="h-full overflow-y-auto bg-pale">
      <div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6">
        <h2 className="font-title text-4xl leading-tight">Something is missing</h2>
        <p className="mt-1 mb-3 max-w-[70ch]">{task.brief} Type what belongs in the gap. Anything that makes the program work is right.</p>
        <LanguagePicker />
        {language !== script && <p className="mt-1 text-[15px]">These programs are written in Python.</p>}
        <ol className="mt-3 flex gap-2">{lab.gaps.map((_, i) => <li key={i} className="flex-1"><button id={`gap-tab-${i}`} aria-current={i === k ? "step" : undefined} disabled={i > solved.length} onClick={() => setK(i)} className={`min-h-11 w-full cursor-pointer border-2 border-[#0b1220] px-2 font-bold disabled:cursor-default disabled:opacity-50 ${i === k ? "bg-nile text-white" : solved.includes(i) ? "bg-[#c3d48a]" : "bg-white/60"}`}>{solved.includes(i) ? "✓ " : ""}{HARD[i] ?? `Gap ${i + 1}`}</button></li>)}</ol>
        <One key={`${script}-${k}`} lab={lab} task={task} script={script} k={k} last={k === lab.gaps.length - 1} onSolve={() => setSolved((s) => (s.includes(k) ? s : [...s, k]))} onNext={() => setK(k + 1)} />
      </div>
    </div>
  );
}

function One({ lab, task, script, k, last, onSolve, onNext }: { lab: Lab; task: Task; script: Script; k: number; last: boolean; onSolve: () => void; onNext: () => void }) {
  const gap = lab.gaps[k], hole = holeOf(task, gap, script);
  const [text, setText] = useState("");
  const [state, setState] = useState<"open" | "busy" | "right" | "shown">("open");
  const [wrong, setWrong] = useState("");
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState(false);
  const over = state === "right" || state === "shown";
  const solve = (how: "right" | "shown") => { setState(how); setWrong(""); onSolve(); };
  const check = async () => {
    if (state !== "open" || !text.trim()) return;
    if (plain(text) === plain(hole.missing)) return solve("right");
    setState("busy");
    const r = await runCode(script, hole.before + text + hole.after, task, lab.slug, "code");
    const bad = r.tests.find((t) => t.verdict !== "pass");
    if (!r.syntax && !r.unavailable && !bad && r.tests.length === task.tests.length) return solve("right");
    setState("open");
    setTries(tries + 1);
    note(lab.slug, (j) => ({ gapSlips: j.gapSlips + 1 }));
    setWrong(r.unavailable ? "That isn't what is missing here." : r.syntax ? `The program can't be read with that in the gap. ${r.syntax}` : bad ? `I ran the program with your answer. On the test “${bad.name}”: ${explain(bad)}` : "The program stopped before it was done.");
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); check(); }}>
      <div className="mt-3 overflow-x-auto bg-[#111a2b] px-4 py-3 font-mono text-[15px] leading-7 text-white"><pre className="font-mono">{hole.before}{over ? <mark id="filled" className="bg-[#c3d48a] px-1 font-bold text-ink">{state === "shown" ? hole.missing : text}</mark> : <input id="gap" autoCapitalize="off" autoComplete="off" spellCheck={false} maxLength={90} aria-label="What is missing" value={text} readOnly={state === "busy"} onChange={(e) => setText(e.target.value)} className="min-h-9 border-2 border-[#ecc24e] bg-white px-2 text-ink" style={{ width: `${Math.max(12, text.length + 4)}ch` }} />}{hole.after}</pre></div>
      {!over && <div className="mt-3 flex flex-wrap gap-3">
        <button id="check" className="btn btn-go" disabled={state === "busy" || !text.trim()}>{state === "busy" ? "Running it" : "Check"}</button>
        {!hint && <button id="gap-hint" type="button" className="btn" onClick={() => setHint(true)}>Give me a hint</button>}
        {tries > 1 && <button id="show-gap" type="button" className="btn" onClick={() => { note(lab.slug, (j) => ({ gapsShown: j.gapsShown + 1 })); solve("shown"); }}>Show the answer</button>}
      </div>}
      <div id="feedback" aria-live="polite">
        {hint && !over && <p className="mt-3 max-w-[70ch]"><strong>Hint:</strong> {gap.hint}</p>}
        {wrong && <div className="mt-3 bg-ember p-4 text-white"><p className="font-title text-[26px]">Not yet</p><p className="break-words">{wrong}</p>{tries > 1 && !hint && <p className="mt-1">{gap.hint}</p>}</div>}
        {over && <div className="mt-3 bg-[#c3d48a] p-4"><p className="font-title text-[26px]">{state === "shown" ? "This is what was missing" : "It runs"}</p><p className="max-w-[70ch]">{gap.why}</p>{!last && <button id="next-gap" type="button" className="btn btn-go mt-3" onClick={onNext}>Next gap</button>}</div>}
      </div>
    </form>
  );
}
