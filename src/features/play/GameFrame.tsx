// What every mini-game shares: the lock, the bar at the top, the cards between waves, the clock, the keys and the best score.
"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { findKingdom } from "@/content/curriculum";
import { GAMES } from "@/content/games";
import { useProgress } from "@/features/account/store";
import { setSound, useSound } from "@/features/shared/useSound";
import { isKingdomOpen } from "@/game/progress/progress";
import { playSound } from "@/scenes/sound";

/** Shows the game once its land can be reached. */
export function GameDoor({ land, children }: { land: string; children: ReactNode }) {
  const progress = useProgress(), k = findKingdom(land)!;
  if (!progress) return <main className="h-dvh bg-wood" aria-busy="true" />;
  if (isKingdomOpen(progress, k)) return children;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-nile px-6 text-center text-white">
      <h1 className="font-title text-4xl">{GAMES[land].name} is locked</h1><p className="max-w-[46ch] text-lg">Reach {k.name} first.</p>
      <Link href="/" className="btn btn-go flex items-center">Back to the treasure map</Link>
    </main>
  );
}

/** Calls `step` with the milliseconds that passed. It stands still while the page is hidden. */
export function useClock(running: boolean, step: (ms: number) => void) {
  const latest = useRef(step);
  useEffect(() => { latest.current = step; });
  useEffect(() => {
    if (!running) return;
    let then = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(), gone = Math.min(300, now - then); then = now;
      if (!document.hidden) latest.current(gone);
    }, 100);
    return () => clearInterval(timer);
  }, [running]);
}

/** Single letters and digits, while the game runs. */
export function useKeys(running: boolean, press: (key: string) => void) {
  const latest = useRef(press);
  useEffect(() => { latest.current = press; });
  useEffect(() => {
    if (!running) return;
    const down = (e: KeyboardEvent) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) latest.current(e.key.toLowerCase()); };
    addEventListener("keydown", down);
    return () => removeEventListener("keydown", down);
  }, [running]);
}

/** Plays the sound of the last thing that happened. */
export function useEventSound<E extends string>(last: { event: E; count: number } | undefined, sounds: Partial<Record<E, Parameters<typeof playSound>[0]>>) {
  const sound = useSound(), event = last?.event, count = last?.count;
  useEffect(() => { const s = event && sounds[event]; if (sound && count && s) playSound(s); }, [event, count]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** The best score in this browser. `before` is the one to beat, as it was when the game began. */
export function useBest(game: string, over: boolean, score: number, counts: boolean) {
  const key = `big-odyssey-best:${game}`;
  const read = () => { try { return Number(localStorage.getItem(key)) || 0; } catch { return 0; } };
  const [best, setBest] = useState(read), [before, setBefore] = useState(best);
  useEffect(() => {
    if (!over || !counts || score <= read()) return;
    try { localStorage.setItem(key, String(score)); } catch { /* Lasts until the page closes. */ }
    setBest(score);
  }, [over, counts, score]); // eslint-disable-line react-hooks/exhaustive-deps
  return { best, before, begin: () => setBefore(best) };
}

/** How the score of a finished game compares. */
export function Result({ score, wave, waves, before, best, counts }: { score: number; wave: number; waves: number; before: number; best: number; counts: boolean }) {
  return <p className="mt-2 text-lg">{counts ? <>You scored <strong>{score}</strong> and reached wave {wave} of {waves}. {score > before ? (before ? `Your old best was ${before}!` : "That's your first score to beat.") : best > 0 && `Your best is ${best}.`}</> : <>You reached wave {wave} of {waves}.</>}</p>;
}

type Facts = { wave: number; waves: number; score: number; /** Left out when hearts can't be lost. */ hearts?: number; of: number };
export function GameFrame({ land, look, facts, children, card }: { land: string; /** The class that styles this game. */ look: string; facts: Facts | null; children: ReactNode; /** Covers the game before, between and after the waves. */ card: { id: string; body: ReactNode } | null }) {
  const sound = useSound();
  return (
    <main className={`mg ${look}`} style={{ backgroundImage: ["ground", "mid", "far", "sky"].map((l) => `url(/art/show/${land}/${l}.webp)`).join(", ") }}>
      <header className="mg-bar">
        <div className="min-w-0"><Link href={`/kingdoms/${land}`} className="inline-flex min-h-8 items-center text-[15px] font-bold underline">{findKingdom(land)!.name}</Link><h1 className="truncate font-title text-2xl leading-none sm:text-3xl">{GAMES[land].name}</h1></div>
        {facts && <dl className="mg-facts">
          <div><dt>Wave</dt><dd>{facts.wave}/{facts.waves}</dd></div>
          {facts.hearts !== undefined && <div><dt className="sr-only">Hearts</dt><dd aria-label={`${facts.hearts} of ${facts.of}`} className="text-[#ff8a70]">{"♥".repeat(facts.hearts)}<span className="opacity-30">{"♥".repeat(facts.of - facts.hearts)}</span></dd></div>}
          <div><dt>Score</dt><dd id="mg-score">{facts.score}</dd></div>
        </dl>}
        <button className="hud-btn" aria-pressed={sound} aria-label="Sound" title={sound ? "Sound on" : "Sound off"} onClick={() => setSound(!sound)}><svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2z" fill="currentColor" />{sound ? <path d="M13.5 6.5q3 3.5 0 7M15.5 4q5 6 0 12" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M13 7l5 6M18 7l-5 6" stroke="currentColor" strokeWidth="2" />}</svg></button>
      </header>
      {children}
      {card && <div className="mg-cover"><section className="mg-card pop" key={card.id} aria-labelledby="mg-title">{card.body}</section></div>}
    </main>
  );
}

/** The last few moves, written as code. */
export function MoveLog({ log, count }: { log: string[]; count: number }) {
  return <ol className="mg-log" aria-label="Your moves as code">{log.map((line, i) => <li key={count - log.length + i}>{line}</li>)}</ol>;
}

/** The main button of a card. It takes the focus, so that Enter goes on. */
export function GoButton({ id, onClick, children }: { id: string; onClick: () => void; children: ReactNode }) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus(), []);
  return <button ref={button} id={id} className="btn btn-go" onClick={onClick}>{children}</button>;
}
