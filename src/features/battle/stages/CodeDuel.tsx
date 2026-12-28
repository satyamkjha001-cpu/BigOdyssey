// The player's own code against the boss. What moves on the board is the path the code really took.
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Battle } from "@/content/bosses";
import { explain } from "@/game/judge/explain";
import { answerText, lowOf, nearIn, shown as inCode, textOf, wordsIn } from "@/game/judge/nodes";
import { draftKey, LANGUAGE_NAMES, nodeClass, readingOf, starterFor, type Language } from "@/game/judge/languages";
import { runCode } from "@/game/judge/run";
import { sizeOf, valueAt, type RunResult, type Test, type TestResult } from "@/game/judge/types";
import CodeEditor from "@/features/mission/parts/CodeEditor";
import { LanguagePicker, useLanguage } from "@/features/mission/parts/useLanguage";
import Dock from "@/features/stage/Dock";
import type { Play } from "@/features/stage/usePresentation";
import Board from "../parts/Board";

const n = (x: number) => x.toLocaleString("en-US");
const FAIL = { wrong: "Wrong answer", slow: "Too many steps", endless: "The loop never ended", error: "The code stopped", pass: "" };
/** More things than this don't fit on the board. */
const FITS = 24;

type Props = { battle: Battle; /** Says what the screen shows right now. */ play: Play; /** Every run, with the last test when all passed. */ onRun: (passed: boolean, last?: TestResult) => void; onHint: () => void; onHit: () => void; onFail: () => void; done: boolean; onDone: () => void };
export default function CodeDuel(props: Props) {
  const language = useLanguage();
  return <Duel key={language} language={language} {...props} />;
}

/** For long inputs: each opening is a dot, from left to right in time. */
function PathChart({ result, upto }: { result: TestResult; upto: number }) {
  const { path, size } = result, shown = path.slice(0, upto), x = (i: number) => 7 + (i / Math.max(1, path.length - 1)) * 88, y = (p: number) => 43 - (p / Math.max(1, size - 1)) * 34;
  // A thousand dots look the same as three hundred, and draw faster. Kept in groups of four, so code that reads two places in turn shows both.
  const skip = Math.ceil(shown.length / 300);
  return (
    <div className="bb-scroll"><svg viewBox="0 0 100 50" className="bb" role="img" aria-label={`Your code opened ${n(new Set(path).size)} of ${n(size)} positions in ${n(path.length)} readings.`}>
      <text x={7} y={5} fontSize={2.4} fill="#fff" fontWeight={700}>Position opened, reading by reading</text>
      <path d="M7 9V43H95" fill="none" stroke="#cfd6e4" strokeWidth={0.25} />
      <text x={6} y={10.5} fontSize={2.1} fill="#cfd6e4" textAnchor="end">{n(size - 1)}</text><text x={6} y={43.6} fontSize={2.1} fill="#cfd6e4" textAnchor="end">0</text><text x={95} y={46.6} fontSize={2.1} fill="#cfd6e4" textAnchor="end">{n(path.length)} readings</text>
      {path.length < 60 && <path d={shown.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p)}`).join("")} fill="none" stroke="#5fb8ea" strokeWidth={0.3} opacity={0.7} />}
      {shown.map((p, i) => ((i >> 2) % skip === 0 || i === shown.length - 1) && <circle key={i} cx={x(i)} cy={y(p)} r={i === shown.length - 1 ? 1.3 : 0.6} fill={i === shown.length - 1 ? "#ffb84a" : "#5fb8ea"} />)}
    </svg></div>
  );
}

/** Shows how far the code got in one test. */
function Replay({ battle, test, result, upto }: { battle: Battle; test: Test; result: TestResult; upto: number }) {
  if (result.size > FITS) return <PathChart result={result} upto={upto} />;
  const list = Array.from({ length: sizeOf(test.list) }, (_, i) => valueAt(test.list, i)), path = result.path.slice(0, upto);
  if (!list.length) return <Board picture={{ items: [], words: [{ id: "e", x: 50, y: 26, text: "This test is empty: there is nothing to read.", big: true }] }} label="An empty input" />;
  return <Board picture={battle.look({ list, target: test.target }, path)} label={path.length ? `Reading ${path.length}: position ${path.at(-1)}` : "Nothing read yet"} />;
}

function Duel({ battle, play, language, onRun, onHint, onHit, onFail, done, onDone }: Props & { language: Language }) {
  const { task, slug } = battle, starter = starterFor(task, language), key = draftKey(task, slug, "boss", language);
  const [code, setCode] = useState(() => { try { return localStorage.getItem(key) ?? starter; } catch { return starter; } });
  useEffect(() => { try { localStorage.setItem(key, code); } catch { /* Not saved in private windows. */ } }, [key, code]);
  const { phase, send } = play;
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<RunResult | null>(null);
  const [hints, setHints] = useState(0);
  const [failures, setFailures] = useState(0);
  /** The test on the board, how much of its path is drawn, and whether it is still moving. */
  const [k, setK] = useState(0);
  const [upto, setUpto] = useState(0);
  const [playing, setPlaying] = useState(false);
  const calls = useRef({ onRun, onHit, onFail });
  useEffect(() => { calls.current = { onRun, onHit, onFail }; });
  const result = run?.tests[k], length = result?.path.length ?? 0;
  /** Tests whose outcome has been shown. */
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!playing || !result || !run) return;
    const failing = result.verdict !== "pass";
    // A passed test takes about a second and a half; a failing one goes slowly enough to follow.
    const wait = failing ? Math.max(12, Math.min(420, 6000 / Math.max(1, length))) : Math.max(12, Math.min(260, 1200 / Math.max(1, length))), jump = Math.max(1, Math.ceil(length / 220));
    const timer = setTimeout(() => {
      if (upto < length) return setUpto(Math.min(length, upto + jump));
      if (shown <= k) { setShown(k + 1); if (failing) calls.current.onFail(); else calls.current.onHit(); }
      if (failing || k === run.tests.length - 1) { setPlaying(false); return send(failing ? "fail" : "pass"); }
      setK(k + 1); setUpto(0);
    }, upto < length ? wait : failing ? 200 : 650);
    return () => clearTimeout(timer);
  }, [playing, upto, length, k, result, run, shown, send]);

  const go = async () => {
    if (busy || playing) return;
    setBusy(true); send("run"); setRun(null); setK(0); setUpto(0); setShown(0);
    const next = await runCode(language, code, task, slug, "boss");
    const won = next.tests.length === task.tests.length && next.tests.every((t) => t.verdict === "pass");
    setRun(next); setBusy(false);
    if (next.unavailable) return send("fail");
    if (!won) setFailures(failures + 1);
    calls.current.onRun(won, won ? next.tests.reduce((a, b) => (b.size >= a.size ? b : a)) : undefined);
    if (next.tests.length) setPlaying(true); else { send("fail"); calls.current.onFail(); }
  };
  const watch = (i: number) => { setK(i); setUpto(0); setPlaying(true); send("watch"); };
  const over = !!run && !playing && !busy, bad = over ? run.tests.find((t) => t.verdict !== "pass") : undefined;
  const won = over && shown === task.tests.length && !bad;
  const start = useMemo(() => battle.look(battle.sample, []), [battle]);
  const hint = () => { setHints(hints + 1); onHint(); };
  const example = task.tests[0];
  const writing = play.view.editorVisible;
  // While the code runs, the board has the room to itself. Afterwards it lies on the first page of the editor.
  const board = (
      <section className="duel-board">
        <Tests task={task} run={run} shown={shown} at={run ? k : -1} onWatch={over ? watch : undefined} />
        {result && run ? <Replay battle={battle} test={task.tests[k]} result={result} upto={upto} /> : <Board picture={start} label="The data your code will read" />}
        <div aria-live="polite">
          {result && over && length > 0 && <label className="bb-panel flex flex-wrap items-center gap-x-3 !py-1 text-[15px] font-bold">Reading {upto} of {length}<input id="scrub" type="range" min={0} max={length} value={upto} onChange={(e) => setUpto(Number(e.target.value))} className="h-11 min-w-32 flex-1 accent-[#a62c1a]" /></label>}
          {busy && <p className="bb-panel font-bold">Preparing your {LANGUAGE_NAMES[language]} code.</p>}
          {playing && <p className="bb-panel font-bold">Test {k + 1}: {task.tests[k].name}. This is the path your code took.</p>}
          {run?.unavailable && <div id="verdict" className="bb-panel"><p className="font-title text-[26px]">The code didn&apos;t run</p><p>{run.unavailable}</p></div>}
          {over && (bad || run.syntax) && <div id="verdict" className="bb-panel !bg-ember text-white"><p className="font-title text-[26px] leading-tight">{bad ? `${FAIL[bad.verdict]} in “${bad.name}”` : "The code can't be read"}</p><p className="mt-1 break-words">{bad ? explain(bad) : run.syntax}</p></div>}
          {won && <div id="verdict" className="bb-panel !bg-[#c3d48a]"><p className="font-title text-[26px] leading-tight">Every test passed</p><p>Your code has cracked the {battle.defence.name}. One question is left: could it be done with less work?</p><button id="code-done" className="btn btn-go mt-3" onClick={onDone}>Make it better</button><button id="open-editor" className="btn ml-3" onClick={() => send("open")}>Look at my code</button></div>}
        </div>
      </section>
  );
  return (
    <div className="play play-boss" data-phase={phase} data-place={play.view.editorPosition} style={{ "--size": `${play.view.size}%` } as React.CSSProperties}>
      {phase === "world" && (
        <section className="tale" aria-label="Before you write">
          <p className="font-title text-2xl leading-none text-ember">{battle.name} drops its guard</p>
          <p className="mt-1 max-w-[70ch] text-lg">There is a crack in the {battle.defence.name}, just wide enough for a program. {task.brief}</p>
          <button id="open-editor" className="btn btn-go mt-3" onClick={() => send("open")}>{code === starter ? "Strike with code" : "Back to my code"}</button>
        </section>
      )}
      {!writing && phase !== "world" && board}
      <Dock play={play}>
        <div className="dock-read">
        {writing && (phase === "trouble" ? board : <details className="mb-3" open={play.view.editorPosition === "bottom"}><summary className="min-h-11 cursor-pointer py-2 font-bold">The data your code will read</summary>{board}</details>)}
        <h3 className="font-title text-3xl leading-none">{task.title}</h3>
        <p className="mt-2">{task.brief}</p>
        <p className="mt-1.5 text-[15px]"><strong>Example:</strong> {task.tree || task.chain ? `the ${task.tree ? "tree" : "path"} on the board, with ${task.params[1]} = ${example.target},` : task.text && !task.params[1] ? `${task.params[0]} = ${inCode(textOf(example.list))}` : task.graph === "near" ? `${task.params[0]} = [${nearIn(task, example.list).map((x) => `[${x.join(", ")}]`).join(", ")}]` : task.words ? `${task.params[0]} = [${wordsIn(example.list).map(inCode).join(", ")}], ${task.params[1]} = ${inCode(lowOf(example.target!))}` : task.params.map((p, i) => `${p} = ${i ? example.target : `[${Array.isArray(example.list) ? example.list.join(", ") : ""}]`}`).join(", ")} gives {answerText(example.expected, task.gives)}.</p>
        {task.trie && <pre id="node-class" className="mt-2 overflow-x-auto bg-[#111a2b] px-3 py-2 font-mono text-[14px] leading-6 text-white">{nodeClass(task, language)}</pre>}
        </div>
        <div className="dock-write">
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1"><LanguagePicker disabled={busy || playing} /><p className="text-[15px]">{readingOf(task, language)}</p></div>
        <CodeEditor id="code" indent={language === "javascript" ? 2 : 4} value={code} onChange={setCode} onRun={go} />
        <div className="mt-3 flex flex-wrap gap-3">
          <button id="run" className="btn btn-go flex-1 basis-40" disabled={busy || playing} onClick={go}>{busy ? "Running" : "Attack with this code"}</button>
          <button id="reset-code" className="btn" onClick={() => setCode(starter)}>Start over</button>
        </div>
        {done && !won && <button id="code-skip" className="btn mt-3" onClick={onDone}>You already won this part: go on</button>}
        <div className="mt-3">
          {failures > 1 && hints < task.hints.length && <p className="mb-1 font-bold">{failures > 3 ? "This one is hard. A hint now will save you time." : "Stuck? A hint may show the way."}</p>}
          {hints < task.hints.length && <button id="hint" className="min-h-11 cursor-pointer font-bold underline" onClick={hint}>{hints ? "Show another hint" : "Show a hint"}</button>}
          {hints > 0 && <ol className="mt-1 list-decimal space-y-1 pl-6">{task.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol>}
          {failures > 1 && <details className="mt-1"><summary className="min-h-11 cursor-pointer py-2 font-bold">See the plan again</summary><ol className="list-decimal pl-6">{battle.plan.map((p) => <li key={p}>{p}</li>)}</ol></details>}
        </div>
        </div>
      </Dock>
    </div>
  );
}

function Tests({ task, run, shown, at, onWatch }: { task: Battle["task"]; run: RunResult | null; shown: number; at: number; onWatch?: (i: number) => void }) {
  return (
    <ol className="mb-2 flex flex-wrap gap-1.5" aria-label="Tests">{task.tests.map((t, i) => {
      const r = i < shown ? run?.tests[i] : undefined, state = !r ? "waiting" : r.verdict === "pass" ? "passed" : "failed";
      return <li key={t.name}><button id={`test-${i}`} disabled={!r || !onWatch} onClick={() => onWatch?.(i)} title={r ? `${t.name}: ${state}, ${n(r.steps)} steps. Watch it again.` : t.name} className={`min-h-9 border-2 px-2 text-[14px] font-bold ${at === i ? "border-[#ffd76a]" : "border-[#0b1220]"} ${state === "passed" ? "bg-[#c3d48a]" : state === "failed" ? "bg-[#ffb3a3]" : "bg-nile text-white"} ${r && onWatch ? "cursor-pointer" : ""}`}>{state === "passed" ? "✓ " : state === "failed" ? "✗ " : ""}{t.name}<span className="sr-only">, {state}</span></button></li>;
    })}</ol>
  );
}
