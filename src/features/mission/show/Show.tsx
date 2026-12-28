// The full-screen performance of the player's code: every test is acted out, then celebrated or mourned.
"use client";
import { useEffect, useRef, useState } from "react";
import { FRAMES } from "@/content/heroes";
import { ROOT, trie } from "@/content/labs/make";
import type { Boss } from "@/content/missions";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import { setSound, useSound } from "@/features/shared/useSound";
import { explain } from "@/game/judge/explain";
import { givesWords, isTold, onNodes, placesOf, realValue, ringSpots, roadsOf, secondOf, textOf, trieOf, wordsIn } from "@/game/judge/nodes";
import { sizeOf, valueAt, type Task, type Test, type TestResult } from "@/game/judge/types";
import { playSound } from "@/scenes/sound";
import { Defeat, Victory, type Onward } from "./Celebration";
import { BOXES, cheerFor, lengthOf, momentAt, prizeAt } from "./showPlan";

const n = (x: number) => x.toLocaleString("en-US");
/** A pause after each test, long enough to read the cheer. */
const HOLD = 950;
const TITLES = { wrong: "Wrong answer", slow: "Time limit exceeded", endless: "The loop never ended", error: "The code broke" };

type Props = { task: Task; tests: TestResult[]; /** The run plays in front of this land. */ land: string; boss?: Boss; xp: number; onward?: Onward; /** The last test has been shown. */ onEnd: () => void; onClose: () => void };

/** Covers the screen until the player closes it. Escape skips to the ending, and closes that too. */
export default function Show({ task, tests, land, boss, xp, onward, onEnd, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hero = useHero();
  const sound = useSound();
  const [at, setAt] = useState(0);
  const [t, setT] = useState(0);
  const [over, setOver] = useState(false);
  const r = tests[at];
  const test = task.tests[at];
  const good = r.verdict === "pass";
  const last = at === tests.length - 1 || !good;
  const won = over && tests.length === task.tests.length && tests.every((x) => x.verdict === "pass");

  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);

  // One clock per test: `t` runs from 0 to 1, then there is a short pause for the cheer.
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    if (over) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The first and last tests get their full time. The ones between are quicker.
    const length = still ? 1 : lengthOf(r) * (at === 0 || last ? 1 : 0.6);
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const gone = performance.now() - start;
      setT(Math.min(1, gone / length));
      if (gone < length + (good ? HOLD : 250)) { frame = requestAnimationFrame(tick); return; }
      if (last) setOver(true);
      else { setT(0); setAt(at + 1); }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [r, at, last, good, over]);
  useEffect(() => { if (over) end.current(); }, [over]);

  const skip = () => { setAt(tests.length - 1); setT(1); setOver(true); };
  const done = t === 1;
  const reads = Math.min(12, Math.floor(t * Math.min(12, r.path.length)));
  useEffect(() => { if (sound && !over && r.path.length && !done) playSound("step", reads); }, [reads, at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sound && done && !over && good) playSound("pass"); }, [done, at]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (sound && over) playSound(won ? "won" : "lost"); }, [over]); // eslint-disable-line react-hooks/exhaustive-deps

  const lost = r.verdict === "slow" || r.verdict === "endless";
  const used = r.verdict === "endless" ? r.limit * t : r.steps * t;
  const left = Math.max(0, Math.ceil(r.limit - used));
  const passed = at + (good && done ? 1 : 0);
  const health = 1 - passed / task.tests.length;
  // Nodes and links are drawn in the air, and need calm scenery behind them.
  const asGrove = onNodes(task) && (task.trie || task.graph ? r.size : sizeOf(test.list)) <= 15;
  // Sand fills the ground first. It only climbs over the boxes when time is nearly gone.
  const share = r.limit ? used / r.limit : 0;
  const sand = share < 0.7 ? "0%" : `${((share - 0.7) / 0.3) * (lost ? 100 : 30)}%`;
  return (
    <dialog ref={dialog} id="show" aria-label="Your code in action" onCancel={(e) => { e.preventDefault(); if (over) onClose(); else skip(); }}
      className={`show ${asGrove ? "show-aside" : ""}`} style={{ backgroundImage: ["ground", "mid", "far", "sky"].map((layer) => `url(/art/show/${land}/${layer}.webp)`).join(", ") }}>
      <header className="relative z-20 flex items-start gap-3 bg-night/90 px-3 py-2 text-white sm:px-6 sm:py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-title text-[26px] leading-none sm:text-4xl">{r.name}</p>
          <ol className="mt-1.5 flex gap-1" aria-label={`Test ${at + 1} of ${task.tests.length}`}>{task.tests.map((x, i) => <li key={x.name} className={`h-2.5 w-6 max-w-[9vw] border border-black/60 ${i < passed ? "bg-[#7fd46a]" : i === at ? (done && !good ? "bg-[#ff5a2a]" : "bg-[#ffd76a]") : "bg-white/20"}`} />)}</ol>
        </div>
        <div className="w-[clamp(120px,24vw,260px)] text-right">
          <p className="font-title text-[26px] leading-none sm:text-4xl"><span id="clock">{n(left)}</span> <span className="font-body text-[14px] font-bold">steps left</span></p>
          <div className="mt-1.5 h-2.5 border border-black/60 bg-white/20"><div className={`h-full ${left < r.limit * 0.3 ? "bg-[#ff5a2a]" : "bg-[#ffd76a]"}`} style={{ width: `${r.limit ? (left / r.limit) * 100 : 0}%` }} /></div>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div className="absolute left-3 top-3 z-10 flex flex-col items-start gap-2 sm:left-6">
          {isTold(task, test.target) && <p className="bg-pale px-3 py-1 font-bold text-ink">{task.gives === "amount" ? `${task.params[1][0].toUpperCase()}${task.params[1].slice(1)}:` : "Looking for"} <span className="font-title text-2xl font-normal">{task.words || task.phrase ? secondOf(task, test.list, test.target) : n(test.target)}</span></p>}
        </div>
        {boss && !over && (
          <div className="absolute right-3 top-3 z-0 flex w-[clamp(110px,26dvh,240px)] flex-col items-center sm:right-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={passed} src={`/art/bosses/${boss.art}.webp`} alt="" className={`pixels h-[clamp(80px,24dvh,230px)] object-contain ${passed ? "boss-hit" : ""}`} />
            <div className="mt-1 h-3.5 w-full border-2 border-[#0b1220] bg-night" role="img" aria-label={`${boss.name}: ${Math.round(health * 100)}% health`}><div className="h-full bg-[#e0452c] transition-[width] duration-500" style={{ width: `${health * 100}%` }} /></div>
          </div>
        )}
        {done && good && !over && <p key={at} className={`pop absolute inset-x-0 z-10 short:top-2 text-center ${onNodes(task) ? "top-[10%]" : "top-[24%]"}`}><span className="inline-block border-4 border-[#0b1220] bg-[#c3d48a] px-5 py-2 font-title text-[clamp(26px,5vw,52px)] leading-none text-ink">{cheerFor(task, test, r)}</span></p>}
        {asGrove ? <Grove task={task} test={test} r={r} t={t} land={land} hidden={over && (lost || won)} alone={over} /> : <Row task={task} test={test} r={r} t={t} land={land} hidden={over && (lost || won)} alone={over} />}
        <div className="show-sand" style={{ height: over && lost ? "100%" : sand }} aria-hidden="true" />
      </div>

      {!over && (
        <div className="absolute inset-x-0 bottom-0 z-20 flex justify-between p-3">
          <button id="show-sound" className="btn btn-plain" aria-pressed={sound} onClick={() => setSound(!sound)}>Sound {sound ? "on" : "off"}</button>
          <button id="skip" className="btn" onClick={skip}>Skip to the result</button>
        </div>
      )}
      <p className="sr-only" aria-live="polite">{over ? "" : done ? (good ? cheerFor(task, test, r) : TITLES[r.verdict as keyof typeof TITLES]) : ""}</p>
      {over && (won
        ? <Victory hero={hero} boss={boss} xp={xp} onward={onward} onClose={onClose} summary={`All ${tests.length} tests passed. The last had ${n(r.size)} ${task.graph ? (task.graph === "near" ? "lists" : "roads") : onNodes(task) ? "nodes" : task.text ? (task.signs ? "signs" : "letters") : "elements"} and took ${n(r.steps)} of ${n(r.limit)} steps.`} />
        : <Defeat hero={hero} buried={lost} title={TITLES[r.verdict as keyof typeof TITLES] ?? "Not finished"} reason={explain(r)} onClose={onClose} />)}
    </dialog>
  );
}

type Scene = { nodes: { i: number; label: number | string; x: number; y: number }[]; lines: { a: number; b: number; price?: number }[]; floors: number };
/** Towns in a ring, joined by their roads. */
function layMap(task: Task, test: Test, count: number): Scene {
  const spots = ringSpots(Array.from({ length: count }, (_, i) => (i + 1) % count));
  return { floors: 4, nodes: Object.entries(spots).map(([i, [x, y]]) => ({ i: Number(i), label: Number(i), x, y })), lines: roadsOf(task, test.list).map(([a, b, price]) => ({ a, b, price })) };
}
function growTree(task: Task, test: Test): Scene {
  const all = placesOf(task, test.list), floors = Math.floor(Math.log2(Math.max(1, all.length))) + 1;
  const nodes = all.flatMap((label, i) => { const floor = Math.floor(Math.log2(i + 1)); return label === null ? [] : [{ i, label, x: ((i + 1 - 2 ** floor + 0.5) / 2 ** floor) * 100, y: ((floor + 0.5) / floors) * 100 }]; });
  return { nodes, floors, lines: nodes.filter(({ i }) => i).map(({ i }) => ({ a: (i - 1) >> 1, b: i })) };
}
/** A trie, laid out as in the labs. */
function growTrie(test: Test): Scene {
  const words = wordsIn(test.list), all = trieOf(words), p = trie(words), spots = p.kind === "net" ? p.nodes : [];
  if (all.length < 2) return { floors: 4, lines: [], nodes: [{ i: 0, label: "root", x: 50, y: 50 }] };
  const floors = Math.max(...all.map((x) => x.length)) + 1;
  return {
    floors, lines: all.flatMap((x, b) => (b ? [{ a: all.indexOf(x.slice(0, -1)), b }] : [])),
    nodes: all.map((x, i) => ({ i, label: x.at(-1) ?? "root", x: spots.find((s) => s.id === (x || ROOT))!.x, y: ((x.length + 0.5) / floors) * 100 })),
  };
}
/** A linked list. Once the code has given back a list, the arrows show that one, so the player sees them turn. */
function layChain(task: Task, test: Test, finished: boolean): Scene {
  const next = test.list as number[], spots = ringSpots(next), after = finished && task.gives === "list" ? String(test.expected).split(" -> ").filter(Boolean).map(Number) : null;
  return {
    floors: 4, nodes: next.map((_, i) => ({ i, label: i, x: spots[i][0], y: spots[i][1] })),
    lines: after ? after.slice(1).map((b, k) => ({ a: after[k], b })) : next.flatMap((b, a) => (b < 0 ? [] : [{ a, b }])),
  };
}

/** A small tree or linked list, with the hero on the node that the code is looking at. */
function Grove({ task, test, r, t, land, hidden, alone }: { task: Task; test: Test; r: TestResult; t: number; land: string; hidden: boolean; alone: boolean }) {
  const hero = useHero(), right = t === 1 && r.verdict === "pass";
  if (hidden) return null;
  const round = !!task.chain || !!task.graph;
  const { nodes, lines, floors } = task.chain ? layChain(task, test, right) : task.graph ? layMap(task, test, r.size) : task.trie ? growTrie(test) : growTree(task, test), spot = (i: number) => nodes.find((x) => x.i === i)!;
  const { seen, at } = momentAt(test, r, t), here = at === null ? null : spot(at);
  return (
    <div id="grove" className={`show-grove ${round ? "show-chain" : ""}`} style={{ "--floors": task.trie ? floors * 1.6 : floors } as React.CSSProperties}>
      {!nodes.length && <p className="mx-auto mt-[20%] w-max bg-nile px-4 py-2 font-bold text-white">{task.graph ? "There are no towns" : task.chain ? "The list is empty" : "The tree is empty"}</p>}
      {task.graph ? (
        <svg viewBox="0 0 200 100" aria-hidden="true">{lines.map(({ a, b, price }, k) => {
          const [p, q] = [spot(a), spot(b)], lit = seen.includes(a) && seen.includes(b);
          return <g key={k}>{task.way || a === b ? <Arrow from={p} to={q} lit={lit} /> : <line x1={p.x * 2} y1={p.y} x2={q.x * 2} y2={q.y} stroke={lit ? "#ffe27a" : "#0b1220"} strokeWidth="1.8" />}{price !== undefined && <text x={p.x + q.x} y={(p.y + q.y) / 2 + 2.4} textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" stroke="#0b1220" strokeWidth="2.4" paintOrder="stroke">{price}</text>}</g>;
        })}</svg>
      ) : task.chain ? (
        <svg viewBox="0 0 200 100" aria-hidden="true">{lines.map(({ a, b }) => <Arrow key={`${a} ${b}`} from={spot(a)} to={spot(b)} lit={right && task.gives === "list" || seen.includes(b) && seen.includes(a)} />)}</svg>
      ) : (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{lines.map(({ a, b }) => <line key={b} x1={spot(a).x} y1={spot(a).y} x2={spot(b).x} y2={spot(b).y} vectorEffect="non-scaling-stroke" className={seen.includes(b) ? "stroke-[#ffe27a]" : "stroke-[#0b1220]"} strokeWidth={seen.includes(b) ? 7 : 5} />)}</svg>
      )}
      {nodes.map(({ i, label, x, y }) => <div key={i} className={`show-node ${i === at && t < 1 ? "show-now" : right && task.gives === "node" && i === test.expected ? "show-prize" : ""}`} style={{ left: `${x}%`, top: `${y}%`, backgroundImage: `url(/art/show/${land}/block.webp)` }}><span className={seen.includes(i) ? "text-[#ffe27a]" : "text-white/70"}>{label}</span></div>)}
      {!alone && here && <div className="show-climber" style={{ left: `${here.x}%`, top: `${here.y}%` }}><HeroArt id={hero} pose={t < 1 ? FRAMES.jump : FRAMES.idle[0]} /></div>}
      {right && givesWords(task) && test.expected !== "" && <p className="show-answer pop">{test.expected}</p>}
    </div>
  );
}
/** One link, from the edge of a node to the edge of the next. A node that points to itself gets a small ring. */
function Arrow({ from, to, lit }: { from: { x: number; y: number }; to: { x: number; y: number }; lit: boolean }) {
  const [x1, y1, x2, y2] = [from.x * 2, from.y, to.x * 2, to.y], far = Math.hypot(x2 - x1, y2 - y1), colour = lit ? "#ffe27a" : "#0b1220";
  if (!far) return <circle cx={x1} cy={y1 - 11} r="7" fill="none" stroke={colour} strokeWidth="1.8" />;
  const [ux, uy] = [(x2 - x1) / far, (y2 - y1) / far], ex = x2 - ux * 11, ey = y2 - uy * 11;
  return <g stroke={colour} fill={colour}><line x1={x1 + ux * 10} y1={y1 + uy * 10} x2={ex - ux * 4} y2={ey - uy * 4} strokeWidth="1.8" /><path d={`M${ex} ${ey}L${ex - ux * 6 - uy * 3.4} ${ey - uy * 6 + ux * 3.4}L${ex - ux * 6 + uy * 3.4} ${ey - uy * 6 - ux * 3.4}Z`} stroke="none" /></g>;
}

/** The array as a row of stone boxes, or one long wall when there are too many, with the hero on top. */
function Row({ task, test, r: result, t, land, hidden, alone }: { task: Task; test: Test; r: TestResult; t: number; land: string; hidden: boolean; /** The ending shows its own hero, so leave this one out. */ alone: boolean }) {
  const hero = useHero();
  // The path of a tree holds places floor by floor, and there can be more of them than nodes.
  const r = task.tree || task.chain ? { ...result, size: sizeOf(test.list) } : result;
  const boxes = r.size <= BOXES;
  const { seen } = momentAt(test, r, t);
  const steps = r.path.length;
  const i = Math.max(0, seen.length - 1);
  // Few reads: the hero leaps from box to box. Many reads: the hero runs.
  const leaping = steps <= 24;
  const part = Math.min(1, (t * steps - i) / 0.55);
  const air = leaping && t < 1 && part < 1;
  const middle = (index: number) => (r.size <= 1 ? 50 : boxes ? ((index + 0.5) / r.size) * 100 : 1.5 + (index / (r.size - 1)) * 97);
  const to = steps ? middle(Math.min(r.size - 1, Math.max(0, r.path[i]))) : 50;
  const from = i > 0 ? middle(Math.min(r.size - 1, Math.max(0, r.path[i - 1]))) : to;
  const x = leaping ? from + (to - from) * Math.max(0, part) : to;
  const lift = air ? Math.sin(Math.PI * Math.max(0, part)) * (i ? 1 : 0.5) : 0;
  const read = air ? seen.slice(0, -1) : seen;
  const now = read.length ? read[read.length - 1] : null;
  const value = now === null ? null : momentAt(test, r, (read.length - 0.5) / Math.max(1, steps)).value;
  const prize = t === 1 && r.verdict === "pass" ? prizeAt(task, test, r) : null;
  const pose = air ? FRAMES.jump : steps && t < 1 && !leaping ? FRAMES.walk[Math.floor(t * 40) % 4] : FRAMES.idle[0];
  const every = Math.ceil(read.length / 160) || 1;
  if (hidden) return null;
  return (
    <div className={`show-row ${boxes ? "" : "show-row-long"}`} style={{ "--boxes": Math.max(1, r.size) } as React.CSSProperties}>
      {r.size === 0 && <p className="mx-auto w-max bg-nile px-4 py-2 font-bold text-white">{task.text ? "The string is empty" : "The array is empty"}</p>}
      {boxes ? (
        <ol className="flex">{Array.from({ length: r.size }, (_, k) => {
          const known = read.includes(k);
          return (
            <li key={k} className={`show-box ${k === prize ? "show-prize" : now === k && t < 1 ? "show-now" : ""}`} style={{ backgroundImage: `url(/art/show/${land}/block.webp)` }}>
              <span className={`${task.words && !task.signs ? "show-word" : ""} ${known ? "text-[#ffe27a]" : "text-white/45"}`}>{known ? (task.text ? textOf(test.list, task.signs)[k] : task.graph ? roadsOf(task, test.list)[k].join("-") : realValue(task, valueAt(test.list, k))) : "?"}</span>
              <b>{k}</b>
            </li>
          );
        })}</ol>
      ) : (
        <div className="show-wall" style={{ backgroundImage: `url(/art/show/${land}/block.webp)` }}>
          {read.filter((_, k) => k % every === 0).map((index, k) => <i key={k} style={{ left: `${middle(index)}%` }} />)}
          <span className="left-0">{task.tree || task.trie === "root" ? "the root" : task.graph === "near" ? "list 0" : task.chain ? "node 0" : "index 0"}</span><span className="right-0">{task.tree ? "the lowest leaf" : `${task.graph === "near" ? "list" : onNodes(task) ? "node" : "index"} ${n(r.size - 1)}`}</span>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {prize !== null && <img src="/art/show/chest.webp" alt="" className="show-chest pixels" style={{ left: `${middle(prize)}%` }} />}
      <div className="show-hero" style={{ left: `${x}%`, transform: `translate(-50%, ${-lift * 62}%)` }}>
        {now !== null && !air && t < 1 && <p className="show-bubble" style={{ transform: `translateX(${(50 - x) * 0.9}%)` }}>{task.tree ? "node" : `${task.graph === "near" ? "list" : task.chain || task.trie === "root" ? "node" : "index"} ${n(now)}`}{value !== null && !task.chain && task.trie !== "root" && task.graph !== "near" && <> {task.tree ? "" : "holds "}<strong>{task.words ? realValue(task, value) : task.text ? textOf([value], task.signs) : task.graph ? roadsOf(task, test.list)[now].join("-") : n(value)}</strong></>}</p>}
        {prize === null && !alone && <HeroArt id={hero} pose={pose} />}
      </div>
      {prize !== null && <div className="show-hero" style={{ left: `${middle(prize) > 50 ? middle(prize) - (boxes ? 100 / r.size : 12) : middle(prize) + (boxes ? 100 / r.size : 12)}%`, transform: "translate(-50%, 0)" }}><HeroArt id={hero} pose={FRAMES.jump} className="cheer-hero" /></div>}
    </div>
  );
}
