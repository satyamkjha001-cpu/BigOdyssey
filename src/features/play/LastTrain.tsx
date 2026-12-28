// The Last Train: the mini-game of Queue City. Its rules live in src/game/play/lastTrain.ts.
"use client";
import Link from "next/link";
import { useState } from "react";
import { GAMES } from "@/content/games";
import LocalArt from "@/features/stage/LocalArt";
import { BAG, CLEAN, HEARTS, ROOM, WAVES, gateName, newGame, nextWave, secondsLeft, send, tick, waitIn, type Event, type Game, type Traveller } from "@/game/play/lastTrain";
import { GameDoor, GameFrame, GoButton, MoveLog, Result, useBest, useClock, useEventSound, useKeys } from "./GameFrame";

const LAND = "queue-city";
const SOUNDS: Parameters<typeof useEventSound<Event>>[1] = { came: "step", join: "close", full: "wrong-side", late: "too-big", served: "pass", wave: "open", clear: "open", won: "won", lost: "lost" };
const bagsLeft = (t: Traveller) => Math.ceil(t.work / BAG);
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

function advice(g: Game): string {
  const first = g.waiting[0];
  if (g.last.event === "late") return "A train left without its traveller. That cost you a heart.";
  if (g.last.event === "full") return "That line is full. Choose another.";
  if (g.waiting.length > 2) return "The entrance is filling up. Send them on!";
  if (g.wave > 1) return "";
  if (!first) return "Look at the bags in each line while you wait.";
  return g.lines.every((l) => !l.length) ? `Send ${first.name} to a gate. Tap a line.` : `Where will ${first.name} be served soonest? Count bags, not people.`;
}

/** A traveller with the seconds until the train above and the bags below. */
function One({ g, t }: { g: Game; t: Traveller }) {
  const s = secondsLeft(g, t);
  return (
    <span className="lt-one">
      <span className={`lt-due ${t.missed ? "lt-missed" : s <= 5 ? "lt-hurry" : s <= 10 ? "lt-soonish" : ""}`}>{t.missed ? "late" : `${s}s`}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/art/games/person-${(t.id % 7) + 1}.webp`} alt="" />
      <span className="lt-bags">{Array.from({ length: bagsLeft(t) }, (_, i) => <i key={i} />)}</span>
    </span>
  );
}
const told = (g: Game, t: Traveller) => `${t.name}, ${count(bagsLeft(t), "bag")}, ${t.missed ? "missed the train" : `train in ${count(secondsLeft(g, t), "second")}`}`;

export default function LastTrain() { return <GameDoor land={LAND}><Play /></GameDoor>; }

function Play() {
  const [game, setGame] = useState<Game | null>(null);
  const [relaxed, setRelaxed] = useState(false);
  const phase = game?.phase, playing = phase === "playing", over = phase === "won" || phase === "lost";
  const { best, before, begin } = useBest("last-train", over, game?.score ?? 0, !relaxed);
  const act = (move: (g: Game) => Game) => setGame((g) => g && move(g));
  useClock(playing, (ms) => act((g) => tick(g, ms)));
  useEventSound(game?.last, SOUNDS);
  useKeys(playing, (k) => { if ("123".includes(k)) act((g) => send(g, Number(k) - 1)); });
  const start = () => { begin(); setGame(newGame(relaxed)); };

  const card = () => (
    <>
      {!game && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">Catch the last train</h2>
        <p className="mt-2">Travellers walk in with bags to check and a train to catch. Send each one to a line.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5"><li>A gate serves only whoever is at the <strong>front</strong>. Nobody overtakes.</li><li>Every bag takes {BAG / 1000} seconds.</li><li>The number above each head is how many seconds are left before the train leaves.</li></ul>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 font-bold"><input id="mg-relaxed" type="checkbox" className="h-5 w-5 accent-[#a62c1a]" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} />Stop the clock while I choose</label>
        {best > 0 && <p>Your best score: <strong>{best}</strong></p>}
      </>}
      {phase === "between" && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">{game!.missed ? `Wave ${game!.wave} is through` : "Everybody made it!"}</h2>
        <p className="mt-2">{game!.missed ? <>{count(game!.missed, "traveller")} missed the train. The shortest line isn&apos;t always the fastest: <strong>one person with five bags takes longer than three with one.</strong></> : <>Not one missed train. That earns <strong>{CLEAN} bonus points</strong>.</>}</p>
        {game!.wave === 3 && <p className="mt-2 font-bold">A third gate opens, and more travellers are coming.</p>}
      </>}
      {over && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">{phase === "won" ? "The city sleeps!" : "Too many missed trains"}</h2>
        <Result score={game!.score} wave={game!.wave} waves={WAVES} before={before} best={best} counts={!relaxed} />
        <p className="mt-2"><strong>You just used queues.</strong> First in, first out: how long you wait depends on everything in front of you, and on nothing behind you.</p>
      </>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {phase === "between" ? <GoButton id="mg-next" onClick={() => act((g) => nextWave(g))}>Wave {game!.wave + 1}</GoButton> : <GoButton id="mg-start" onClick={start}>{game ? "Play again" : "Play"}</GoButton>}
        {over && <button id="mg-change" className="btn" onClick={() => setGame(null)}>Change the clock</button>}
        {over && <Link href={`/missions/${GAMES[LAND].level}`} className="btn flex items-center">Write it in code</Link>}
      </div>
    </>
  );

  const first = game?.waiting[0], text = game && playing ? advice(game) : "";
  return (
    <GameFrame land={LAND} look="lt" facts={game && { wave: game.wave, waves: WAVES, score: game.score, hearts: game.hearts, of: HEARTS }} card={playing ? null : { id: phase ?? "start", body: card() }}>
      {game && <>
        <section className="lt-door" aria-label="Entrance">
          <LocalArt land={LAND} />
          <div className="lt-next"><p>{first ? "Next" : "Nobody waits"}</p>{game.waiting.slice(0, 3).map((t) => <One key={t.id} g={game} t={t} />)}{game.waiting.length > 3 && <strong>+{game.waiting.length - 3}</strong>}<span className="sr-only">{first && told(game, first)}</span></div>
          {game.coming.length > 0 && <div className="lt-soon"><p>Soon</p>{game.coming.slice(0, 2).map((t) => <One key={t.id} g={game} t={t} />)}</div>}
        </section>
        <div className="lt-middle"><div className="mg-say"><p id="mg-advice" aria-live="polite">{text}</p><MoveLog log={game.log} count={game.last.count} /></div></div>
        <section className="lt-lines" aria-label="Lines">
          {game.lines.map((line, i) => (
            <button key={i} id={`lt-line-${i}`} className={`lt-line ${first && line.length < ROOM ? "lt-wants" : ""}`} disabled={!playing} onClick={() => act((g) => send(g, i))} aria-label={`Line ${gateName(i)}: ${line.length ? `from the front, ${line.map((t) => told(game, t)).join("; ")}. ${count(waitIn(line), "second")} of work` : "empty"}`}>
              <span className="lt-gate"><b>{gateName(i)}</b></span>
              {line.map((t) => <One key={t.id} g={game} t={t} />)}
            </button>
          ))}
        </section>
      </>}
    </GameFrame>
  );
}
