// The Shield Tower: the mini-game of Stack Fortress. Its rules live in src/game/play/shieldTower.ts.
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { findKingdom } from "@/content/curriculum";
import { GAMES } from "@/content/games";
import { FRAMES } from "@/content/heroes";
import { useProgress } from "@/features/account/store";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import { setSound, useSound } from "@/features/shared/useSound";
import LocalArt from "@/features/stage/LocalArt";
import { HEARTS, ROOM, WAVES, give, newGame, nextWave, takeFromCart, tick, tidyBonus, touchTower, towerName, buries, type Event, type Game } from "@/game/play/shieldTower";
import { isKingdomOpen } from "@/game/progress/progress";
import { playSound } from "@/scenes/sound";

const LAND = "stack-fortress";
const BEST = "big-odyssey-best:shield-tower";
const SOUNDS: Partial<Record<Event, Parameters<typeof playSound>[0]>> = { lift: "step", put: "close", full: "wrong-side", wrong: "wrong-side", late: "too-big", served: "pass", wave: "open", won: "won", lost: "lost" };
const readBest = () => { try { return Number(localStorage.getItem(BEST)) || 0; } catch { return 0; } };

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

export default function ShieldTower() {
  const progress = useProgress(), land = findKingdom(LAND)!, back = `/kingdoms/${LAND}`;
  if (!progress) return <main className="h-dvh bg-wood" aria-busy="true" />;
  if (!isKingdomOpen(progress, land)) return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-nile px-6 text-center text-white">
      <h1 className="font-title text-4xl">{GAMES[LAND].name} is locked</h1><p className="max-w-[46ch] text-lg">Reach {land.name} first.</p>
      <Link href="/" className="btn btn-go flex items-center">Back to the treasure map</Link>
    </main>
  );
  return <Play back={back} />;
}

function Play({ back }: { back: string }) {
  const hero = useHero(), sound = useSound();
  const [game, setGame] = useState<Game | null>(null);
  const [relaxed, setRelaxed] = useState(false);
  const [best, setBest] = useState(readBest);
  /** The best score before this game, to tell whether it was beaten. */
  const [before, setBefore] = useState(best);
  const button = useRef<HTMLButtonElement>(null);
  const phase = game?.phase, playing = phase === "playing";

  // The clock stands still while the page is hidden.
  useEffect(() => {
    if (!playing) return;
    let then = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(), gone = Math.min(300, now - then); then = now;
      if (!document.hidden) setGame((g) => g && tick(g, gone));
    }, 100);
    return () => clearInterval(timer);
  }, [playing]);

  const event = game?.last.event, count = game?.last.count;
  useEffect(() => { const s = event && SOUNDS[event]; if (sound && count && s) playSound(s); }, [event, count]); // eslint-disable-line react-hooks/exhaustive-deps

  const score = game?.score ?? 0, over = phase === "won" || phase === "lost";
  useEffect(() => {
    if (!over || relaxed || score <= readBest()) return;
    try { localStorage.setItem(BEST, String(score)); } catch { /* Lasts until the page closes. */ }
    setBest(score);
  }, [over, relaxed, score]);
  useEffect(() => { if (!playing) button.current?.focus(); }, [playing]);

  const act = (move: (g: Game) => Game) => setGame((g) => g && move(g));
  useEffect(() => {
    if (!playing) return;
    const press = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "c") act(takeFromCart); else if (k === "g") act(give); else if ("123".includes(k)) act((g) => touchTower(g, Number(k) - 1));
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, [playing]);

  const start = () => { setBefore(readBest()); setGame(newGame(relaxed)); };
  const held = game?.held, share = game ? Math.min(1, game.left / game.patience) : 1, text = game && playing ? advice(game) : "";
  const ready = !!game && !!held && held.shield === game.orders[0];
  return (
    <main className="tw" style={{ backgroundImage: ["ground", "mid", "far", "sky"].map((l) => `url(/art/show/${LAND}/${l}.webp)`).join(", ") }}>
      <header className="tw-bar">
        <div className="min-w-0"><Link href={back} className="inline-flex min-h-8 items-center text-[15px] font-bold underline">Stack Fortress</Link><h1 className="truncate font-title text-2xl leading-none sm:text-3xl">The Shield Tower</h1></div>
        {game && <dl className="tw-facts">
          <div><dt>Wave</dt><dd>{game.wave}/{WAVES}</dd></div>
          {!game.relaxed && <div><dt className="sr-only">Hearts</dt><dd aria-label={`${game.hearts} of ${HEARTS}`} className="text-[#ff8a70]">{"♥".repeat(game.hearts)}<span className="opacity-30">{"♥".repeat(HEARTS - game.hearts)}</span></dd></div>}
          <div><dt>Score</dt><dd id="tw-score">{game.score}</dd></div>
        </dl>}
        <button className="hud-btn text-[13px]!" aria-pressed={sound} aria-label="Sound" title={sound ? "Sound on" : "Sound off"} onClick={() => setSound(!sound)}><svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2z" fill="currentColor" />{sound ? <path d="M13.5 6.5q3 3.5 0 7M15.5 4q5 6 0 12" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M13 7l5 6M18 7l-5 6" stroke="currentColor" strokeWidth="2" />}</svg></button>
      </header>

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
          <div className="tw-say"><p id="tw-advice" aria-live="polite">{text}</p><ol className="tw-log" aria-label="Your moves as code">{game.log.map((line, i) => <li key={`${game.last.count - game.log.length + i}`}>{line}</li>)}</ol></div>
        </div>

        <section className="tw-yard" aria-label="Yard">
          <button id="tw-cart" className="tw-cart" disabled={!playing} onClick={() => act(takeFromCart)} aria-label={game.cart.length ? `Cart. Next shield ${game.cart[0]}, ${game.cart.length} left` : "Cart, empty"}>
            {game.cart.length > 1 && <span className="tw-queue">then {game.cart.slice(1, 4).join(", ")}{game.cart.length > 4 && " …"}</span>}
            {game.cart.length > 0 && <Shield key={game.cart[0]} n={game.cart[0]} />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/art/games/cart.webp" alt="" className="pixels" /><span className="tw-name">Cart <kbd>C</kbd></span>
          </button>
          {game.towers.map((tower, i) => (
            <button key={i} id={`tw-tower-${i}`} className={`tw-tower ${held && tower.length < ROOM ? "tw-open" : ""}`} disabled={!playing} onClick={() => act((g) => touchTower(g, i))} aria-label={`Tower ${towerName(i)}: ${tower.length ? `from the top, ${[...tower].reverse().join(", ")}` : "empty"}`}>
              <span className="tw-pile">{Array.from({ length: ROOM }, (_, k) => (tower[k] ? <Shield key={tower[k]} n={tower[k]} className={k === tower.length - 1 ? "tw-top" : ""} /> : <span key={`gap${k}`} className="tw-gap" />))}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/games/plinth.webp" alt="" className="pixels" /><span className="tw-name">{towerName(i)} <kbd>{i + 1}</kbd></span>
            </button>
          ))}
        </section>
      </>}

      {!playing && (
        <div className="tw-cover">
          <section className="tw-card pop" key={phase ?? "start"} aria-labelledby="tw-title">
            {!game && <>
              <h2 id="tw-title" className="font-title text-4xl leading-none">Guard the shields</h2>
              <p className="mt-2">Shields arrive on a cart. Captain Hild calls for them in the order she shows you.</p>
              <ul className="mt-3 list-disc space-y-1 pl-5"><li>Pile the shields on the towers. Five fit on each.</li><li>You can only touch the <strong>top</strong> of a tower.</li><li>Give Hild the shield she wants before her patience runs out.</li></ul>
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 font-bold"><input id="tw-relaxed" type="checkbox" className="h-5 w-5 accent-[#a62c1a]" checked={relaxed} onChange={(e) => setRelaxed(e.target.checked)} />No clock, I want to think</label>
              {best > 0 && <p>Your best score: <strong>{best}</strong></p>}
            </>}
            {phase === "between" && <>
              <h2 id="tw-title" className="font-title text-4xl leading-none">{game!.digs ? `Wave ${game!.wave} cleared` : "A perfect pile!"}</h2>
              <p className="mt-2">{game!.digs ? <>You had to move {game!.digs} {game!.digs === 1 ? "shield" : "shields"} out of the way. Before you put one down, ask: <strong>is anything under it wanted sooner?</strong></> : <>You never had to dig. That earns <strong>{tidyBonus(game!)} bonus points</strong>.</>}</p>
              {game!.wave === 4 && <p className="mt-2 font-bold">A third tower opens, and more shields are coming.</p>}
            </>}
            {over && <>
              <h2 id="tw-title" className="font-title text-4xl leading-none">{phase === "won" ? "The fortress is ready!" : "Hild ran out of patience"}</h2>
              <p className="mt-2 text-lg">{relaxed ? <>You reached wave {game!.wave} of {WAVES}.</> : <>You scored <strong>{score}</strong> and reached wave {game!.wave} of {WAVES}. {score > before ? (before ? `Your old best was ${before}!` : "That's your first score to beat.") : `Your best is ${best}.`}</>}</p>
              <p className="mt-2"><strong>You just used a stack.</strong> The last shield you put down is the first you can take. Good players put what is wanted last at the bottom.</p>
            </>}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {phase === "between" ? <button ref={button} id="tw-next" className="btn btn-go" onClick={() => act((g) => nextWave(g))}>Wave {game!.wave + 1}</button> : <button ref={button} id="tw-start" className="btn btn-go" onClick={start}>{game ? "Play again" : "Play"}</button>}
              {over && <button id="tw-change" className="btn" onClick={() => { setGame(null); }}>Change the clock</button>}
              {over && <Link href={`/missions/${GAMES[LAND].level}`} className="btn flex items-center">Write it in code</Link>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
