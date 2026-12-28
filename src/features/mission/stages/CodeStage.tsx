// The Code stage and the boss battles: write code, run it, watch the result.
"use client";
import { useEffect, useRef, useState } from "react";
import { sceneFor } from "@/content/presentation";
import { BESIDE_BOSS } from "@/game/presentation/presentation";
import Device from "@/features/stage/Device";
import Dock from "@/features/stage/Dock";
import LocalArt from "@/features/stage/LocalArt";
import Scenery from "@/features/stage/Scenery";
import { usePresentation } from "@/features/stage/usePresentation";
import { explain } from "@/game/judge/explain";
import { draftKey, LANGUAGE_NAMES, nodeClass, readingOf, starterFor, type Language } from "@/game/judge/languages";
import { amountOf, answerText, givesNode, givesWords, isTold, nearIn, onNodes, placesOf, realValue, ringSpots, roadsOf, secondOf, shown as inCode, textOf, wordsIn } from "@/game/judge/nodes";
import { net, tree } from "@/game/lessons/frames";
import { map, trie } from "@/content/labs/make";
import Board from "@/features/mission/parts/Board";
import { runCode } from "@/game/judge/run";
import type { RunResult, Task } from "@/game/judge/types";
import type { Boss, Idea, Twist } from "@/content/missions";
import type { Algorithm } from "@/game/lessons/trace";
import { codeIn } from "@/game/lessons/trace-code";
import { BONUS_XP } from "@/game/progress/progress";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import { LanguagePicker, useLanguage } from "@/features/mission/parts/useLanguage";
import CodeEditor from "@/features/mission/parts/CodeEditor";
import type { Onward } from "../show/Celebration";
import Show from "../show/Show";
import { sizeOf, valueAt, type Test } from "@/game/judge/types";
import { note } from "@/game/progress/journal";
import { trouble, troubleIn } from "@/game/progress/mastery";

const n = (x: number) => x.toLocaleString("en-US");
const FAIL = { wrong: "Trap triggered: wrong answer", slow: "Game over: buried by sand", endless: "Game over: the loop never ended", error: "The map can't be read" };

const shownList = (task: Task, { list }: Test) => { const size = sizeOf(list), some = Array.from({ length: Math.min(size, 12) }, (_, i) => (task.words ? inCode(realValue(task, valueAt(list, i))) : valueAt(list, i))); return `[${some.join(", ")}${size > 12 ? ", ..." : ""}]`; };

/** The first input as a picture: a tree, a trie, or a chain of nodes with arrows. */
function pictureOf(task: Task, { list }: Test) {
  if (task.trie) { const words = wordsIn(list); return trie(words, { tags: Object.fromEntries(words.map((w) => [w, words.filter((x) => x === w).length])) }); }
  if (!task.chain || !Array.isArray(list)) return tree(placesOf(task, list));
  const spots = Object.fromEntries(Object.entries(ringSpots(list)).map(([id, [x, y]]) => [id, [x, y * 0.56] as [number, number]]));
  return net(spots, list.flatMap((to, i): [string, string][] => (to < 0 ? [] : [[String(i), String(to)]])), { way: true, tags: { 0: "head" } });
}

/** Pairs and lists as they stand in a program. */
const listed = (v: unknown): string => (Array.isArray(v) ? `[${v.map(listed).join(", ")}]` : String(v));
/** Input and examples for roads and lists of neighbours. */
function RoadFacts({ task }: { task: Task }) {
  const [first, second] = task.params, near = task.graph === "near", sizes = task.tests.map((t) => amountOf(task, t.list, t.target)), big = Math.max(...sizes);
  return (
    <details id="facts" open className="mb-3 max-w-[62ch] bg-sand px-3 py-2">
      <summary className="cursor-pointer font-bold">Input, output and examples</summary>
      <p className="mt-1"><strong>Input:</strong> {first}, {near ? `a list of lists${task.priced ? " of pairs" : ""}` : "a list of pairs"}{second ? `, and ${second}, a whole number` : ""}. <strong>Output:</strong> one whole number.</p>
      <p className="mt-1"><strong>Limits:</strong> {n(Math.min(...sizes))} to {n(big)} {near ? "lists" : "roads"}. With {n(big)}, you may {near ? `open a list at most ${n(task.limit(big))} times` : `read at most ${n(task.limit(big))} roads`}, counting repeats.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">{task.tests.slice(0, 2).map((t) => {
        const count = nearIn({ ...task, graph: "near" }, t.list, t.target).length;
        // A road that is written down twice is drawn once.
        const roads = roadsOf(task, t.list).filter(([a, b], i, all) => all.findIndex(([x, y]) => (x === a && y === b) || (!task.way && x === b && y === a)) === i);
        return <figure key={t.name} className="min-w-0 border-2 border-[#0b1220] bg-[#fff3d2] p-2"><Board panels={[map(roads.flat(), count, { way: task.way, count: task.priced ? 3 : 2 })]} /><figcaption className="mt-1 break-words font-mono text-[14px]">{first} = {listed(near ? nearIn(task, t.list, t.target) : roadsOf(task, t.list))}<br />{task.fn}({first}{isTold(task, t.target) ? `, ${t.target}` : ""}) → {t.expected}</figcaption></figure>;
      })}</div>
    </details>
  );
}

/** Input, output, limits and examples, all taken from the tests themselves. */
function Facts({ task, language }: { task: Task; language: Language }) {
  if (task.graph) return <RoadFacts task={task} />;
  const sizes = task.tests.map((t) => amountOf(task, t.list)), big = Math.max(...sizes), [first, second] = task.params;
  if (onNodes(task)) return (
    <details id="facts" open className="mb-3 max-w-[62ch] bg-sand px-3 py-2">
      <summary className="cursor-pointer font-bold">Input, output and examples</summary>
      <p className="mt-1"><strong>Input:</strong> {first}, {task.chain ? "the first node of a linked list" : task.trie ? "the root of a trie" : "the top node of a tree"}{second ? `, and ${second}, ${task.words ? (task.trie ? "a string" : "a word") : "a whole number"}` : ""}. <strong>Output:</strong> {givesNode(task) ? (task.gives === "list" ? "the first node of the finished list" : "a node") : givesWords(task) ? "a string" : "one whole number"}.</p>
      <pre id="node-class" className="mt-2 overflow-x-auto bg-[#111a2b] px-3 py-2 font-mono text-[14px] leading-6 text-white">{nodeClass(task, language)}</pre>
      <p className="mt-2"><strong>Limits:</strong> {n(Math.min(...sizes))} to {n(big)} nodes. With {n(big)}, you may take at most {n(task.limit(big))} steps from node to node.{task.trie ? " In the pictures, the small number beside a node is its ends, where it isn't 0." : ""}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-[3fr_2fr]">{task.tests.slice(0, 2).map((t) => <figure key={t.name} className="min-w-0 border-2 border-[#0b1220] bg-[#fff3d2] p-2"><Board panels={[pictureOf(task, t)]} /><figcaption className="mt-1 break-words font-mono text-[14px]">{task.fn}({first}{t.target === undefined ? "" : `, ${inCode(realValue(task, t.target))}`}) → {answerText(t.expected, task.gives)}</figcaption></figure>)}</div>
    </details>
  );
  if (task.text) return (
    <details id="facts" open className="mb-3 max-w-[62ch] bg-sand px-3 py-2">
      <summary className="cursor-pointer font-bold">Input, output and examples</summary>
      <p className="mt-1"><strong>Input:</strong> {second ? `${first} and ${second}, two strings` : `${first}, a string`}. <strong>Output:</strong> one whole number.</p>
      <p className="mt-1"><strong>Limits:</strong> {n(Math.min(...sizes))} to {n(big)} {task.signs ? "signs" : "letters"}. With {n(big)}, you may read at most {n(task.limit(big))} {task.signs ? "signs" : "letters"}, counting repeats.</p>
      {task.tests.slice(0, 2).map((t) => <p key={t.name} className="mt-1 break-words font-mono text-[14px]">{task.fn}({inCode(textOf(t.list, task.signs))}{t.target === undefined ? "" : `, ${inCode(secondOf(task, t.list, t.target))}`}) → {t.expected}</p>)}
    </details>
  );
  return (
    <details id="facts" open className="mb-3 max-w-[62ch] bg-sand px-3 py-2">
      <summary className="cursor-pointer font-bold">Input, output and examples</summary>
      <p className="mt-1"><strong>Input:</strong> {first}, a list of {task.words ? "strings" : "whole numbers"}{second ? `, and ${second}, ${task.words ? "a string" : "a whole number"}` : ""}. <strong>Output:</strong> one whole number.</p>
      <p className="mt-1"><strong>Limits:</strong> {n(Math.min(...sizes))} to {n(big)} {task.words ? (task.signs ? "strings" : "words") : "numbers"} in the list. With {n(big)}, you may read at most {n(task.limit(big))} of them.</p>
      {task.trie && <><p className="mt-1"><strong>To build with:</strong> this class is there already.</p><pre id="node-class" className="mt-1 mb-2 overflow-x-auto bg-[#111a2b] px-3 py-2 font-mono text-[14px] leading-6 text-white">{nodeClass(task, language)}</pre></>}
      {task.tests.slice(0, 2).map((t) => <p key={t.name} className="mt-1 overflow-x-auto whitespace-nowrap font-mono text-[14px]">{task.fn}({shownList(task, t)}{t.target === undefined ? "" : `, ${inCode(realValue(task, t.target))}`}) → {t.expected}</p>)}
    </details>
  );
}

type Props = { mission: string; land: string; task: Task; boss?: Boss; /** Earned by clearing this stage. */ xp: number; /** Offered after a win. */ onward?: Onward; idea?: Idea; /** The walkthrough, whose code doubles as the model answer. */ trace?: Algorithm; onClear: () => void; /** Solved without asking for a hint. */ onUnaided?: () => void; /** The code to begin with, instead of an empty function. */ start?: (language: Language) => string; /** Said above the editor. */ clue?: string; /** What the code is for, in the words of the story. */ story?: string; /** The task with changed rules. It says what had to change after the win. */ twist?: Pick<Twist, "why" | "time" | "space"> };

/** Write code, run it, and watch it play out. With a boss, every test passed is a hit. */
export default function CodeStage(props: Props) {
  const language = useLanguage();
  // Each language keeps its own code, so switching starts a fresh workbench.
  return <Workbench key={language} language={language} {...props} />;
}

function Workbench({ language, mission, land, task, boss, xp, onward, idea, trace, onClear, onUnaided, start, clue, story, twist }: Props & { language: Language }) {
  const hero = useHero();
  const stage = boss ? "boss" : twist ? "twist" : "code";
  const starter = start?.(language) ?? starterFor(task, language);
  const key = draftKey(task, mission, stage, language);
  const [code, setCode] = useState(() => { try { return localStorage.getItem(key) ?? starter; } catch { return starter; } });
  const [run, setRun] = useState<RunResult | null>(null);
  // A boss shows itself first. Elsewhere, whoever has already begun goes straight back to work.
  const play = usePresentation(sceneFor(land, mission), { boss: !!boss, only: boss ? BESIDE_BOSS : undefined, begun: !boss && code !== starter }), { view, phase, send } = play;
  /** The full-screen show is on, and whether it has reached its ending. */
  const [open, setOpen] = useState(false);
  const [ended, setEnded] = useState(false);
  const [busy, setBusy] = useState(false);
  /** The quick run of the example tests, before submitting. */
  const [sample, setSample] = useState<RunResult | null>(null);
  // Remembered, so that leaving and coming back doesn't hide that a hint was used.
  const [hints, setHints] = useState(() => { try { return Math.min(task.hints.length, Number(localStorage.getItem(`${key}:hints`)) || 0); } catch { return 0; } });
  const hint = () => { setHints(hints + 1); note(mission, (j) => ({ hints: j.hints + 1 })); trouble(mission, "hint"); try { localStorage.setItem(`${key}:hints`, String(hints + 1)); } catch { /* Not saved in private windows. */ } };
  useEffect(() => { try { localStorage.setItem(key, code); } catch { /* Not saved in private windows. */ } }, [key, code]);

  const total = task.tests.length;
  const shown = run ? run.tests.slice(0, ended ? run.tests.length : 0) : [];
  const playing = open && !ended;
  const passed = shown.filter((t) => t.verdict === "pass").length;
  const won = passed === total;
  const bad = shown.find((t) => t.verdict !== "pass");
  const alone = won && !hints;
  const last = run?.tests.at(-1);
  useEffect(() => { if (won && !boss && !twist && last) note(mission, () => ({ steps: last.steps, limit: last.limit, language })); }, [won, boss, twist, last, mission, language]);
  useEffect(() => { if (won) onClear(); if (alone) onUnaided?.(); }, [won, alone, onClear, onUnaided]);
  const model = boss ? null : trace ? { code: codeIn(trace, language).code.join("\n"), language } : task.python && language !== "javascript" ? { code: task.python, language: "python" as const } : { code: task.answer, language: "javascript" as const };

  const samples = task.tests.slice(0, 2);
  const tryOut = async () => {
    if (busy || playing) return;
    setBusy(true);
    setSample(null);
    const result = await runCode(language, code, { ...task, tests: samples }, mission, stage);
    setSample({ ...result, tests: result.tests.slice(0, samples.length) });
    note(mission, (j) => ({ runs: j.runs + 1 }));
    setBusy(false);
  };
  const go = async () => {
    if (busy || playing) return;
    setSample(null);
    if (boss) note(mission, (j) => ({ repairs: j.repairs + 1 })); else if (!won && !twist) note(mission, (j) => ({ submits: j.submits + 1 }));
    setBusy(true);
    setRun(null);
    setEnded(false);
    const result = await runCode(language, code, task, mission, stage);
    setRun(result);
    // What went wrong comes back in the practice room. With `start`, the code came with a planted mistake.
    const went = won ? null : troubleIn(result.tests, samples.length);
    if (went) trouble(mission, start ? "repair" : went);
    // Code that never ran has nothing to act out.
    if (result.tests.length) { setOpen(true); send("run"); }
    else { setEnded(true); send("fail"); }
    setBusy(false);
  };
  /** The show has told how it ended, so the screen can move on. */
  const finish = () => { setEnded(true); if (run) send(run.tests.length === total && run.tests.every((t) => t.verdict === "pass") ? "pass" : "fail"); };
  // On a small screen the explanation of a failure lies far below the editor.
  const notes = useRef<HTMLElement>(null);
  useEffect(() => { if (phase === "trouble" && view.editorPosition === "fullscreen") notes.current?.scrollIntoView({ block: "nearest" }); }, [phase, view.editorPosition]);
  const near: [number, number] = phase === "won" || !view.editorVisible ? [0.5, 0.38] : view.editorPosition === "side" ? [0.8, 0.5] : view.editorPosition === "bottom" ? [0.4, 0.22] : [0.72, 0.6];
  const health = ((total - passed) / total) * 100;
  return (
    <div className="play" data-phase={phase} data-place={view.editorPosition} data-mode={view.mode} style={{ "--size": `${view.size}%` } as React.CSSProperties}>
      <div className="play-world">
        <Scenery land={land} level={mission} shot={view.shot} at={near} dim={!!boss && !won} />
        <div className="cast" aria-hidden="true">
          <HeroArt id={hero} alive className="cast-hero" />
          {!view.editorVisible && <Device kind={play.scene.device.kind} lit={won} className="cast-device" />}
          {phase === "world" && !boss && <LocalArt land={land} className="cast-local" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {boss && <img src={`/art/bosses/${boss.art}.webp`} alt="" className={`pixels cast-guard ${won ? "guard-down" : "guard-lurk"}`} />}
        </div>
      </div>
      {phase === "world" && (
        <section className="tale tale-over" aria-label="Before you write">
          <p className="font-title text-2xl leading-none text-ember">{boss ? `${boss.name} drops its guard` : task.title}</p>
          <p className="mt-1 max-w-[70ch] text-lg">{boss ? (clue ?? task.brief) : twist ? "The rules have changed, so your last program won't do." : `${play.scene.device.line}`}</p>
          {!boss && story && <p className="mt-1 max-w-[70ch] font-bold">{story}</p>}
          <button id="open-editor" className="btn btn-go mt-3" onClick={() => send("open")}>{code !== starter ? "Back to my code" : boss ? "Strike at its code" : play.scene.device.open}</button>
        </section>
      )}
      <Dock play={play}>
        <div className="dock-read">
          <h3 className="font-title text-4xl leading-none">{task.title}</h3>
          {story && <p className="mt-2 max-w-[62ch]">{story}</p>}
          <p className="mt-2 mb-3 max-w-[62ch]">{task.brief}</p>
          {clue && <p id="clue" className="mb-3 max-w-[62ch] bg-ember px-3 py-2 font-bold text-white">{clue}</p>}
          {!boss && <Facts task={task} language={language} />}
        </div>
        <div className="dock-write">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1"><LanguagePicker disabled={busy || playing} /><p className="text-[15px]">{readingOf(task, language)}</p></div>
          <CodeEditor id="code" indent={language === "javascript" ? 2 : 4} value={code} onChange={setCode} onRun={go} />
          <div className="mt-3 flex flex-wrap gap-3">
            <button id="run" className="btn btn-go flex-1 basis-48" disabled={busy || playing} onClick={go}>{busy ? "Running" : boss ? "Attack with this code" : "Submit"}</button>
            {!boss && <button id="try-code" className="btn" disabled={busy || playing} onClick={tryOut}>Run the examples</button>}
            <button id="reset-code" className="btn" onClick={() => setCode(starter)}>Start over</button>
            {hints < task.hints.length && <button id="hint" className="btn" onClick={hint}>{hints ? "Another hint" : "Give me a hint"}</button>}
          </div>
          {hints > 0 && <ol className="mt-3 list-decimal space-y-1 pl-6">{task.hints.slice(0, hints).map((h) => <li key={h}>{h}</li>)}</ol>}
          <p className="mt-3 text-[15px]">{task.graph ? (task.graph === "near" ? "Every list you open costs one step." : "Every road you read costs one step.") : onNodes(task) ? "Every move to another node costs one step." : `Every ${task.text ? (task.signs ? "sign" : "letter") : task.words ? (task.signs ? "string" : "word") : "element"} you read costs one step.`}{boss ? " Boss battles have no hints." : onUnaided ? ` Solving it without hints earns ${BONUS_XP.unaided} bonus XP.` : ""}</p>
        </div>
      </Dock>
      <section ref={notes} id="notes" hidden={phase === "world" || phase === "running"} className="play-notes" aria-live="polite">
          {boss && (
            <div className="mb-4 flex items-center gap-4 rounded-xl bg-nile p-3 text-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={passed} src={`/art/bosses/${boss.art}.webp`} alt="" className={`boss-face h-28 w-28 object-contain sm:h-32 sm:w-32 ${passed ? "boss-hit" : ""} ${won ? "opacity-40 grayscale" : ""}`} />
              <div className="flex-1">
                <p className="font-title text-[32px] leading-tight">{boss.name}</p>
                <p>{won ? "Defeated!" : bad ? "Is that all you have?" : boss.taunt}</p>
                <div className="mt-2 h-4 overflow-hidden  bg-black/40" role="img" aria-label={`Boss health ${Math.round(health)}%`}><div id="health" className="h-full bg-ember transition-all duration-500" style={{ width: `${health}%` }} /></div>
              </div>
            </div>
          )}
          {!run && <p className="bg-nile px-3 py-1.5 text-white">{busy ? `Preparing your ${LANGUAGE_NAMES[language]} code` : "Submit your code, and your hero acts it out on the full screen."}</p>}
          {phase === "won" && <button id="open-editor" className="btn mb-3" onClick={() => send("open")}>Look at my code</button>}
          {sample && !run && (
            <div id="sample" className="mt-3 bg-nile p-4 text-white">
              <p className="font-title text-[26px]">{sample.unavailable ? "The code didn't run" : sample.syntax ? "The code can't be read" : sample.tests.length === samples.length && sample.tests.every((t) => t.verdict === "pass") ? "Both examples work" : "Not yet"}</p>
              {(sample.unavailable || sample.syntax) && <p className="break-words">{sample.unavailable ?? sample.syntax}</p>}
              {sample.tests.map((t) => <p key={t.name} className="mt-1 break-words"><strong>{t.name}:</strong> {t.verdict === "pass" ? `returned ${typeof t.expected === "string" || task.gives === "node" ? answerText(t.expected, task.gives) : t.got}, as it should.` : explain(t)}</p>)}
              {!sample.syntax && !sample.unavailable && <p className="mt-2 text-[15px]">Submit runs all {total} tests, with edge cases and larger {task.tree ? "trees" : task.trie === "root" ? "tries" : task.graph ? "maps" : task.text ? "strings" : "lists"}.</p>}
            </div>
          )}
          {run?.unavailable && <div id="verdict" className="mt-3 rounded-xl bg-nile p-4 text-white"><p className="font-title text-[26px]">The code didn't run</p><p className="mt-1">{run.unavailable}</p></div>}
          {!playing && (bad || run?.syntax) && (
            <details open id="verdict" className="pop bg-ember p-4 text-white"><summary className="cursor-pointer font-title text-[26px] leading-tight">{bad ? FAIL[bad.verdict as keyof typeof FAIL] : FAIL.error}</summary><p className="mt-1 break-words">{bad ? explain(bad) : run!.syntax}</p></details>
          )}
          {won && <div id="verdict" className="mt-3 rounded-xl bg-[#c3d48a] p-4"><p className="font-title text-[26px]">{boss ? `${boss.name} is defeated` : "Every test cleared"}</p><p className="mt-1">The last test had {n(run!.tests.at(-1)!.size)} {task.tree || task.chain ? "nodes" : task.text ? (task.signs ? "signs" : "letters") : "elements"} and took {n(run!.tests.at(-1)!.steps)} of {n(run!.tests.at(-1)!.limit)} steps.{alone && onUnaided ? ` Solved without a hint: +${BONUS_XP.unaided} bonus XP.` : ""}</p>{twist && <p id="what-changed" className="mt-2"><strong>What had to change:</strong> {twist.why}</p>}{boss && onward?.onClick && <button id="go-on" className="btn btn-go mt-3" onClick={onward.onClick}>{onward.label}</button>}</div>}
          {won && model && (
            <details id="model" className="mt-3 bg-nile p-4 text-white">
              <summary className="cursor-pointer font-bold">Compare with a model answer in {LANGUAGE_NAMES[model.language]}</summary>
              <pre className="mt-2 overflow-x-auto bg-[#111a2b] p-3 font-mono text-[15px] leading-6">{model.code}</pre>
              {idea && <p className="mt-2"><strong>Time:</strong> {twist?.time ?? idea.time} <strong className="ml-2">Space:</strong> {twist?.space ?? idea.space}</p>}
            </details>
          )}
          {ended && !!run?.tests.length && <button id="watch" className="btn mt-3" onClick={() => setOpen(true)}>Watch it again</button>}
          <ol className="play-tests">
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
      {open && !!run?.tests.length && <Show task={task} tests={run.tests} land={land} boss={boss} xp={xp} onward={onward} onEnd={finish} onClose={() => setOpen(false)} />}
    </div>
  );
}
