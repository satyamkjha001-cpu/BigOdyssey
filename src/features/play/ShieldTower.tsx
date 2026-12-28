// The Shield Tower: the mini-game of Stack Fortress. Its rules live in src/game/play/shieldTower.ts.
"use client";
import Link from "next/link";
import { useState } from "react";
import { GAMES } from "@/content/games";
import { FRAMES } from "@/content/heroes";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import LocalArt from "@/features/stage/LocalArt";
import { HEARTS, ROOM, WAVES, give, newGame, nextWave, takeFromCart, tick, tidyBonus, touchTower, towerName, buries, type Event, type Game } from "@/game/play/shieldTower";
import { GameDoor, GameFrame, GoButton, MoveLog, Result, useBest, useClock, useEventSound, useKeys } from "./GameFrame";

const LAND = "stack-fortress";
const SOUNDS: Parameters<typeof useEventSound<Event>>[1] = { lift: "step", put: "close", full: "wrong-side", wrong: "wrong-side", late: "too-big", served: "pass", wave: "open", won: "won", lost: "lost" };

/** What to say right now. The first wave explains itself one step at a time. */
function advice(g: Game): string {
  const { held, orders, cart, last } = g, want = orders[0];
  if (last.event === "late") return "Too slow! That cost you a heart.";
  if (last.event === "wrong") return `Hild wants the ${want}, not the ${held!.shield}.`;
  if (last.event === "full" && held) return g.towers.every((t) => t.length < ROOM) || !cart.length ? "Your hands are full. Put this one down first." : "No room there. Try another tower.";
  if (last.event === "empty") return held ? "" : "Nothing to take there.";
  if (held?.shield === want) return `That's the ${want}! Give it to Hild.`;
  if (g.wave === 1) {
    if (held) return g.towers.some((t, i) => !buries(g, i, held.shield) && t.length) ? "Put it on a shield that is wanted later, or on an empty tower." : g.towers.some((t) => !t.length) ? "Put it on a tower. An empty one hides nothing." : "Put it on a tower.";
    if (g.towers.some((t) => t.at(-1) === want)) return `The ${want} is on top. Lift it off its tower.`;
    if (cart.length) return "Lift the next shield off the cart.";
    return `The ${want} is buried. Move what lies on top.`;
  }
  return "";
}

function Shield({ n, className = "" }: { n: number; className?: string }) {
  return <span className={`tw-shield font-title ${className}`} style={{ backgroundImage: `url(/art/games/shield-${n}.webp)` }}>{n}</span>;
}

export default function ShieldTower() { return <GameDoor land={LAND}><Play /></GameDoor>; }

function Play() {
  const hero = useHero();
  const [game, setGame] = useState<Game | null>(null);
  const [relaxed, setRelaxed] = useState(false);
  const phase = game?.phase, playing = phase === "playing", over = phase === "won" || phase === "lost";
  const { best, before, begin } = useBest("shield-tower", over, game?.score ?? 0, !relaxed);
  const act = (move: (g: Game) => Game) => setGame((g) => g && move(g));
  useClock(playing, (ms) => act((g) => tick(g, ms)));
  useEventSound(game?.last, SOUNDS);
  useKeys(playing, (k) => { if (k === "c") act(takeFromCart); else if (k === "g") act(give); else if ("123".includes(k)) act((g) => touchTower(g, Number(k) - 1)); });
  const start = () => { begin(); setGame(newGame(relaxed)); };
  const held = game?.held, share = game ? Math.min(1, game.left / game.patience) : 1, text = game && playing ? advice(game) : "";
  const ready = !!game && !!held && held.shield === game.orders[0];
  const card = () => (
    <>
      {!game && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">Guard the shields</h2>
        <p className="mt-2">Shields arrive on a cart. Captain Hild calls for them in the order she shows you.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5"><li>Pile the shields on the towers. Five fit on each.</li><li>You can only touch the <strong>top</strong> of a tower.</li><li>Give Hild the shield she wants before her patience runs out.</li></ul>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 font-bold"><input id="mg-relaxed" type="checkbox" className="h-5 w-5 accent-[#a62c1a]" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} />No clock, I want to think</label>
        {best > 0 && <p>Your best score: <strong>{best}</strong></p>}
      </>}
      {phase === "between" && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">{game!.digs ? `Wave ${game!.wave} cleared` : "A perfect pile!"}</h2>
        <p className="mt-2">{game!.digs ? <>You had to move {game!.digs} {game!.digs === 1 ? "shield" : "shields"} out of the way. Before you put one down, ask: <strong>is anything under it wanted sooner?</strong></> : <>You never had to dig. That earns <strong>{tidyBonus(game!)} bonus points</strong>.</>}</p>
        {game!.wave === 4 && <p className="mt-2 font-bold">A third tower opens, and more shields are coming.</p>}
      </>}
      {over && <>
        <h2 id="mg-title" className="font-title text-4xl leading-none">{phase === "won" ? "The fortress is ready!" : "Hild ran out of patience"}</h2>
        <Result score={game!.score} wave={game!.wave} waves={WAVES} before={before} best={best} counts={!relaxed} />
        <p className="mt-2"><strong>You just used a stack.</strong> The last shield you put down is the first you can take. Good players put what is wanted last at the bottom.</p>
      </>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {phase === "between" ? <GoButton id="mg-next" onClick={() => act((g) => nextWave(g))}>Wave {game!.wave + 1}</GoButton> : <GoButton id="mg-start" onClick={start}>{game ? "Play again" : "Play"}</GoButton>}
        {over && <button id="mg-change" className="btn" onClick={() => { setGame(null); }}>Change the clock</button>}
        {over && <Link href={`/missions/${GAMES[LAND].level}`} className="btn flex items-center">Write it in code</Link>}
      </div>
    </>
  );
  return (
    <GameFrame land={LAND} look="tw" facts={game && { wave: game.wave, waves: WAVES, score: game.score, hearts: game.relaxed ? undefined : game.hearts, of: HEARTS }} card={playing ? null : { id: phase ?? "start", body: card() }}>
      {game && <>
        <section className="tw-orders" aria-label="Orders">
          <button id="tw-give" className={`tw-hild ${ready ? "tw-ready" : ""}`} disabled={!playing} onClick={() => act(give)} aria-label={game.orders.length ? `Give to Captain Hild. She wants shield ${game.orders[0]}` : "Captain Hild"}>
            <LocalArt key={game.orders.length} land={LAND} talks className="h-[clamp(64px,13dvh,120px)]" />
            {game.orders.length > 0 && <span className="tw-want"><span className="font-bold">Give me</span><Shield key={game.orders[0]} n={game.orders[0]} className="pop" />
              {!game.relaxed && <span className="tw-patience" role="img" aria-label="Patience"><i style={{ width: `${share * 100}%`, background: share < 0.3 ? "#ff5a2a" : share < 0.6 ? "#ffd76a" : "#7fd46a" }} /></span>}</span>}
          </button>
          {game.orders.length > 1 && <div className="tw-then"><p className="font-bold">Then</p><ol>{game.orders.slice(1).map((n) => <li key={n}><Shield n={n} /></li>)}</ol></div>}
        </section>

        <div className="tw-middle">
          <div className="tw-hero">{held && <span key={held.shield} className="pop"><Shield n={held.shield} /></span>}<HeroArt id={hero} pose={held ? FRAMES.jump : FRAMES.idle[0]} /></div>
          <div className="mg-say"><p id="mg-advice" aria-live="polite">{text}</p><MoveLog log={game.log} count={game.last.count} /></div>
        </div>

        <section className="tw-yard" aria-label="Yard">
          <button id="tw-cart" className="tw-cart" disabled={!playing} onClick={() => act(takeFromCart)} aria-label={game.cart.length ? `Cart. Next shield ${game.cart[0]}, ${game.cart.length} left` : "Cart, empty"}>
            {game.cart.length > 1 && <span className="tw-queue">then {game.cart.slice(1, 4).join(", ")}{game.cart.length > 4 && " …"}</span>}
            {game.cart.length > 0 && <Shield key={game.cart[0]} n={game.cart[0]} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/games/cart.webp" alt="" className="pixels" /><span className="mg-name">Cart <kbd>C</kbd></span>
          </button>
          {game.towers.map((tower, i) => (
            <button key={i} id={`tw-tower-${i}`} className={`tw-tower ${held && tower.length < ROOM ? "tw-open" : ""}`} disabled={!playing} onClick={() => act((g) => touchTower(g, i))} aria-label={`Tower ${towerName(i)}: ${tower.length ? `from the top, ${[...tower].reverse().join(", ")}` : "empty"}`}>
              <span className="tw-pile">{Array.from({ length: ROOM }, (_, k) => (tower[k] ? <Shield key={tower[k]} n={tower[k]} className={k === tower.length - 1 ? "tw-top" : ""} /> : <span key={`gap${k}`} className="tw-gap" />))}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/games/plinth.webp" alt="" className="pixels" /><span className="mg-name">{towerName(i)} <kbd>{i + 1}</kbd></span>
            </button>
          ))}
        </section>
      </>}

    </GameFrame>
  );
}
