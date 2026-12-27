"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { badges, bury, createMission, openTomb, TOMBS, type Mission, type Side } from "@/game/rules/search";
import { guideLine, lesson } from "@/game/rules/guide";
import { playSound } from "@/game/view/sound";
import type { MissionView } from "@/game/view/mount";

const n = (x: number) => x.toLocaleString("en-US");
const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/** `onWin` runs once the scroll is found. */
export default function SearchDesert({ onWin }: { onWin: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const view = useRef<MissionView | null>(null);
  const seed = useRef(0);
  const [mission, setMission] = useState<Mission | null>(null);
  const [selected, setSelected] = useState(0);
  const [sound, setSound] = useState(true);
  const [showEnd, setShowEnd] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ mission, selected });

  useEffect(() => {
    latest.current = { mission, selected };
    view.current?.show({ mission, selected });
  }, [mission, selected]);

  useEffect(() => {
    let live = true;
    const parent = stage.current!;
    const font = `${getComputedStyle(document.documentElement).getPropertyValue("--font-title-face")}, Rockwell, serif`;
    Promise.all([import("@/game/view/mount"), document.fonts.load(`400 20px ${font}`)])
      .then(([{ mountDesert }]) => {
        if (!live) return;
        const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        view.current = mountDesert(parent, { font, reducedMotion, onPick: setSelected });
        view.current.show(latest.current);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
      view.current?.destroy();
      view.current = null;
    };
  }, []);

  const over = mission?.phase === "won" || mission?.phase === "lost";
  useEffect(() => {
    if (!over) return setShowEnd(false);
    // Let the sand finish falling before the results cover it.
    const t = setTimeout(() => setShowEnd(true), mission?.phase === "lost" ? 3300 : 1700);
    return () => clearTimeout(t);
  }, [over, mission?.phase]);

  const begin = useCallback((s: number) => {
    seed.current = s;
    setShowEnd(false);
    setSelected(0);
    setMission(createMission(s));
  }, []);

  const apply = (next: Mission) => {
    if (next === mission) return;
    if (sound) playSound(next.event);
    if (next.phase === "won") onWin();
    setMission(next);
    if (next.phase === "choose") setSelected(next.lo);
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-sand short:flex-row short:overflow-hidden">
      <section className="relative min-h-[260px] flex-1 short:min-h-0 short:min-w-0" aria-label="The desert">
        <div ref={stage} className="absolute inset-0 overflow-hidden" aria-hidden="true" />
        {failed && <p className="absolute inset-x-4 top-24 rounded-xl bg-pale p-4 text-center">The desert couldn&apos;t be drawn in this browser. You can still play with the controls below.</p>}
        {mission ? <Hud mission={mission} sound={sound} onSound={() => setSound(!sound)} /> : <Start onStart={() => begin(newSeed())} />}
      </section>
      {mission && (
        <Controls mission={mission} selected={selected} onSelect={setSelected}
          onOpen={() => apply(openTomb(mission, selected))} onBury={(side) => apply(bury(mission, side))} />
      )}
      {mission && showEnd && <Ending mission={mission} onRetry={() => begin(seed.current)} onNew={() => begin(newSeed())} />}
    </div>
  );
}

function Start({ onStart }: { onStart: () => void }) {
  return (
    <div className="absolute inset-x-0 top-0 flex flex-col items-center px-5 pt-[7vh] text-center short:pt-3 text-white">
      <h1 className="font-title text-[clamp(38px,7vw,76px)] leading-none short:text-[38px] [text-shadow:0_4px_0_#4a2d18]">Search Desert</h1>
      <p className="mt-4 max-w-[52ch] text-xl font-bold text-ink short:mt-2">A thousand tombs. One scroll. Ten torches before dark.</p>
      <button id="start" className="btn btn-go mt-5 px-8 text-xl" onClick={onStart}>Light the first torch</button>
    </div>
  );
}

function Hud({ mission: m, sound, onSound }: { mission: Mission; sound: boolean; onSound: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-5 short:p-3">
      <div className="flex flex-col items-start gap-2">
        <div className="rounded-xl bg-pale px-3 py-2 sm:px-4">
          <p className="text-[15px] leading-tight">Find scroll</p>
          <p id="target" className="font-title text-3xl leading-none">{n(m.target)}</p>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="rounded-xl bg-nile px-3 py-2 text-white" role="img" aria-label={`${m.torches} of ${m.maxTorches} torches left`}>
          <div className="flex gap-0.5 sm:gap-1 short:gap-0.5">
            {Array.from({ length: m.maxTorches }, (_, i) => <Torch key={i} lit={i < m.torches} />)}
          </div>
          <p className="mt-1 text-right text-[15px] font-bold leading-tight">{m.torches} {m.torches === 1 ? "torch" : "torches"} left</p>
        </div>
        <button id="sound" className="pointer-events-auto min-h-11 cursor-pointer rounded-lg bg-pale px-3 text-[15px] font-bold" aria-pressed={sound} onClick={onSound}>
          Sound {sound ? "on" : "off"}
        </button>
      </div>
    </div>
  );
}

function Torch({ lit }: { lit: boolean }) {
  return (
    <svg viewBox="0 0 16 34" className="h-8 w-3 sm:h-9 sm:w-4 short:h-7 short:w-3" aria-hidden="true">
      <path d="M6 16h4l-1 17H7z" fill={lit ? "#d6a95e" : "#4d7a80"} />
      <path d="M4 13h8l-1 5H5z" fill={lit ? "#8a3b22" : "#3a666c"} />
      {lit && <><path d="M8 0c6 6 6 9 5 12-2 3-8 3-10 0C2 8 7 6 8 0z" fill="#ff5a2a" /><path d="M8 6c3 3 3 5 2 6-1 2-3 2-4 0-1-2 2-3 2-6z" fill="#ffe27a" /></>}
    </svg>
  );
}

type ControlProps = { mission: Mission; selected: number; onSelect: (i: number) => void; onOpen: () => void; onBury: (s: Side) => void };

function Controls({ mission: m, selected, onSelect, onOpen, onBury }: ControlProps) {
  const pick = (i: number) => onSelect(Math.min(m.hi, Math.max(m.lo, i)));
  const choosing = m.phase === "choose";
  const pct = (i: number) => `${(i / TOMBS) * 100}%`;
  const rival = m.openings.length;
  return (
    <section className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-x-8 gap-y-4 px-4 pb-5 pt-1 sm:px-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] short:mx-0 short:w-1/2 short:grid-cols-1 short:content-start short:gap-y-2 short:overflow-y-auto short:pt-3" aria-label="Your move">
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/sphinx.svg" alt="Nefru the sphinx" className="w-16 shrink-0 sm:w-24" />
        <p id="guide" aria-live="polite" className="min-h-[6em] text-[17px] sm:text-lg short:min-h-[4.5em] short:text-[17px]">{guideLine(m)}</p>
      </div>
      <div>
        <div className="relative h-11 rounded-lg bg-nile">
          <div className="absolute inset-y-0 rounded-lg bg-pale transition-all duration-500" style={{ left: pct(m.lo), width: `max(4px, ${pct(m.hi - m.lo + 1)})` }} />
          {m.openings.map((o) => <span key={o.index} className="absolute inset-y-2 w-0.5 bg-ember" style={{ left: pct(o.index) }} />)}
          {choosing && (
            <input id="tomb" type="range" className="map-slider" min={1} max={TOMBS} value={selected + 1}
              aria-label="Tomb to open" aria-valuetext={`Tomb ${selected + 1}`} onChange={(e) => pick(Number(e.target.value) - 1)} />
          )}
        </div>
        <p className="mt-1.5 min-h-[2.9em] text-[15px]">
          {m.phase === "decide" ? `Tombs ${n(m.lo + 1)} to ${n(m.hi + 1)} were in play.` : `The scroll is somewhere in tombs ${n(m.lo + 1)} to ${n(m.hi + 1)}.`}{" "}
          {rival > 0 && <>Khepri the scarab checks one by one: it&apos;s at tomb {rival}.</>}
        </p>
        <div className="mt-3 flex min-h-[52px] flex-wrap gap-3">
          {choosing && (
            <>
              <button id="prev" className="btn btn-plain" aria-label="Previous tomb" onClick={() => pick(selected - 1)}>−1</button>
              <button id="open" className="btn btn-go min-w-44 flex-1" onClick={onOpen}>Open tomb {n(selected + 1)}</button>
              <button id="next" className="btn btn-plain" aria-label="Next tomb" onClick={() => pick(selected + 1)}>+1</button>
            </>
          )}
          {m.phase === "decide" && (
            <>
              <button id="bury-left" className="btn flex-1" onClick={() => onBury("left")}>Bury the left side</button>
              <button id="bury-right" className="btn flex-1" onClick={() => onBury("right")}>Bury the right side</button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Ending({ mission: m, onRetry, onNew }: { mission: Mission; onRetry: () => void; onNew: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
  }, []);
  const won = m.phase === "won";
  const used = m.maxTorches - m.torches;
  return (
    <dialog ref={dialog} onCancel={(e) => e.preventDefault()} aria-labelledby="end-title"
      className="m-auto max-h-[94dvh] w-[min(680px,calc(100vw-24px))] overflow-y-auto rounded-2xl bg-pale p-5 text-ink backdrop:bg-[#2c1746]/55 sm:p-8">
      <h2 id="end-title" tabIndex={-1} ref={(e) => e?.focus()} className="outline-none font-title text-[clamp(30px,6vw,46px)] leading-none">{won ? "Scroll found" : "Buried by night"}</h2>
      <p className="mt-3 text-lg">{guideLine(m)} {lesson(m)}</p>

      <h3 className="mt-5 text-lg font-bold">How the desert shrank</h3>
      <ol className="mt-2 grid gap-1">
        {m.openings.map((o) => (
          <li key={o.index} className="grid grid-cols-[5.5em_minmax(0,1fr)_3em] items-center gap-2 text-[15px]">
            <span>Tomb {o.index + 1}</span>
            <span className="h-3.5 rounded bg-sand" style={{ width: `max(3px, ${(o.rangeSize / TOMBS) * 100}%)` }} />
            <span className="text-right font-bold [font-variant-numeric:lining-nums_tabular-nums]">{n(o.rangeSize)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-[15px]">Bars show how many tombs were still possible when you opened each one.</p>

      <div className="mt-5 grid gap-3 rounded-xl bg-nile p-4 text-white sm:grid-cols-2">
        <p><strong className="block font-title text-3xl font-normal leading-tight">{used} {used === 1 ? "torch" : "torches"}</strong>{won ? "is all you needed" : "and the scroll is still hidden"}</p>
        <p><strong className="block font-title text-3xl font-normal leading-tight">{n(m.targetIndex + 1)} torches</strong>is what Khepri needs, one tomb at a time</p>
      </div>

      <ul className="mt-5 grid gap-2 sm:grid-cols-3">
        {badges(m).map((b) => (
          <li key={b.name} className={b.earned ? "" : "opacity-65"}>
            <strong className="block">{b.earned ? "✓ " : ""}{b.name}</strong>
            <span className="text-[15px]">{b.earned ? "Earned" : b.how}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap gap-3">
        <button id="again" className="btn btn-go flex-1" onClick={won ? onNew : onRetry}>{won ? "Play a new desert" : "Try this desert again"}</button>
        <button id="other" className="btn flex-1" onClick={won ? onRetry : onNew}>{won ? "Replay this one" : "New desert"}</button>
        {won && <button id="continue" className="btn btn-plain flex-1 whitespace-nowrap" onClick={() => dialog.current?.close()}>Continue mission</button>}
      </div>
    </dialog>
  );
}
