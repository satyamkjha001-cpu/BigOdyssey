// The home screen: a top bar and the whole world on one screen. The landscape is drawn by scripts/art/draw_map.py.
"use client";
import Link from "next/link";
import { useCallback, useState } from "react";
import { forgetLevels } from "@/game/progress/mastery";
import { resetProgress, useAccount, useProgress } from "@/features/account/store";
import { DEFAULT_HERO, HEROES } from "@/content/heroes";
import { welcomeLines } from "@/content/guide";
import GuideDialog from "@/features/guide/GuideDialog";
import { markHeard, useHeard } from "@/features/guide/useHeard";
import { KINGDOMS, type Kingdom } from "@/content/curriculum";
import map from "@/content/map.json";
import { NO_PROGRESS, levelOf, totalXp } from "@/game/progress/progress";
import AccountLink from "@/features/account/AccountLink";
import HeroArt from "@/features/hero/HeroArt";
import HeroPicker from "@/features/hero/HeroPicker";
import LandCard from "./LandCard";
import { goalOf, landStatus, statusText, type LandStatus } from "./landStatus";
import { Lock } from "@/features/shared/Lock";
import { useChosenHero } from "@/features/hero/useHero";

type Slug = keyof typeof map.wide.spots;
type Chart = { w: number; h: number; spots: Record<string, number[]> };
const percent = (n: number, of: number) => `${(n / of) * 100}%`;

/** Where a land stands on both drawings. The stylesheet picks one by the screen's shape. */
function spotStyle(slug: string) {
  const at = (chart: Chart) => [percent(chart.spots[slug][0], chart.w), percent(chart.spots[slug][1], chart.h)];
  const [wx, wy] = at(map.wide);
  const [tx, ty] = at(map.tall);
  return { "--wx": wx, "--wy": wy, "--tx": tx, "--ty": ty } as React.CSSProperties;
}

/** Opens the card on the half of the map where the land is not. */
const cardSide = (slug: string) => `${map.wide.spots[slug as Slug][0] > map.wide.w / 2 ? "card-left" : "card-right"} ${map.tall.spots[slug as Slug][1] > map.tall.h / 2 ? "card-top" : "card-bottom"}`;

/** One land: a large tap area over its landmark, with a numbered name tag underneath. */
function Place({ land: k, number, status: s, next, chosen, onChoose, children }: { land: Kingdom; number: number; status: LandStatus; /** Where to go now. */ next: boolean; chosen: boolean; onChoose: () => void; children?: React.ReactNode }) {
  return (
    <li className={`place ${next || chosen ? "z-10" : ""}`} style={spotStyle(k.slug)}>
      <button id={`land-${k.slug}`} onClick={onChoose} aria-pressed={chosen} aria-label={`${number}. ${k.name}, ${k.topic}. ${statusText(s)}`} className="group flex w-full cursor-pointer flex-col items-center">
        <span className={`landmark ${chosen ? "landmark-on" : ""}`}>{children}</span>
        <span className={`plate ${next ? "plate-next" : s.won ? "plate-won" : s.open ? "" : "plate-locked"}`}>
          <span className="plate-number">{s.won ? "✓" : s.open ? number : <Lock />}</span>
          {/* Wide maps have room for the land's name. Phones show the shorter topic. */}
          <span className="plate-name">{k.name}</span><span className="plate-topic">{k.topic}</span>
        </span>
      </button>
    </li>
  );
}

/** Works out the state of every land, then draws the top bar, the map and the hero. */
export default function WorldMap() {
  const saved = useProgress();
  const chosen = useChosenHero();
  const heard = useHeard();
  const [picking, setPicking] = useState(false);
  const progress = saved ?? NO_PROGRESS;
  const hero = chosen ?? DEFAULT_HERO;
  const started = Object.keys(progress.cleared).length > 0;
  const xp = totalXp(progress);
  const goal = goalOf(progress);
  const won = KINGDOMS.filter((k) => landStatus(progress, k).won).length;
  const [open, setOpen] = useState<string | null>(null);
  const shown = KINGDOMS.find((k) => k.slug === open);
  const close = useCallback(() => { setOpen(null); if (open) document.getElementById(`land-${open}`)?.focus({ preventScroll: true }); }, [open]);

  return (
    <main className="world-page bg-ocean text-white">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b-4 border-[#0b1220] bg-night px-3 py-2 sm:px-5">
        <button id="change-hero" onClick={() => setPicking(true)} aria-label="Change your hero" className="flex h-11 w-11 shrink-0 cursor-pointer items-end justify-center overflow-hidden border-2 border-[#e3b04b] bg-[#22304a]">
          <HeroArt id={hero} className="-mb-6 h-[70px] shrink-0" />
        </button>
        <div className="mr-auto">
          <h1 className="font-title text-[28px] leading-none text-[#ffd76a] sm:text-4xl">Big Odyssey</h1>
          <p className="mt-0.5 text-[15px] leading-tight max-sm:hidden short:hidden">Win fifteen seals to open Isolde Marr&apos;s vault.</p>
        </div>
        <p className="text-[15px] font-bold leading-tight sm:text-base"><span id="seals">{won}/{KINGDOMS.length - 1} seals</span><span className="mx-1.5 text-[#8296b8]">·</span>Level {levelOf(xp)}<span className="max-sm:hidden"><span className="mx-1.5 text-[#8296b8]">·</span><span id="xp">{xp} XP</span></span></p>
        {started && <Link id="practice" href="/practice" className="inline-flex min-h-11 items-center px-2 font-bold text-white underline">Practice</Link>}
        <AccountLink />
        {goal.playable && <Link id="go" href={`/kingdoms/${goal.land.slug}`} className="pixel-btn max-sm:min-w-0 max-sm:flex-1">{started ? `Continue: ${goal.land.name}` : "Begin here"}</Link>}
      </header>

      <div className="world-view">
        <div className="world">
          {/* The browser downloads only the drawing that suits the screen. */}
          <picture><source media="(orientation: landscape)" srcSet="/art/map/wide.webp" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/art/map/tall.webp" alt="" className="sea-edge absolute inset-0 h-full w-full" /></picture>
          {[0, 1, 2].map((i) => <span key={i} className={`cloud cloud-${i}`} aria-hidden="true" />)}
          <ol>
            {KINGDOMS.map((k, i) => (
              <Place key={k.slug} land={k} number={i + 1} status={landStatus(progress, k)} next={goal.playable && k === goal.land} chosen={k.slug === open} onChoose={() => setOpen(k.slug)}>
                {saved && k === goal.land && <span className="pin"><span className="pin-face"><HeroArt id={hero} alive className="map-hero" /></span></span>}
              </Place>
            ))}
          </ol>
        </div>
        {shown && <LandCard land={shown} number={KINGDOMS.indexOf(shown) + 1} status={landStatus(progress, shown)} side={cardSide(shown.slug)} onShow={setOpen} onClose={close} />}
      </div>
      {saved && chosen && !picking && heard && !heard.includes("welcome") && <GuideDialog lines={welcomeLines(HEROES.find((h) => h.id === hero)!.name, goal.land.name)} doneLabel="Show me where" onDone={() => { markHeard("welcome"); setOpen(goal.land.slug); }} />}
      {(picking || chosen === null) && <HeroPicker current={hero} first={chosen === null} onClose={() => setPicking(false)}>{started && <StartAgain />}</HeroPicker>}
    </main>
  );
}

/** Erases everything. Kept inside the hero window, away from accidental taps on the map. */
function StartAgain() {
  const account = useAccount();
  const [failed, setFailed] = useState(false);
  const erase = () => { setFailed(false); resetProgress().then(forgetLevels, () => setFailed(true)); };
  return (
    <details className="mt-3 text-center">
      <summary className="min-h-11 cursor-pointer content-center font-bold underline">Start the journey again</summary>
      <p>This erases your XP and unlocked missions {account?.player ? "from your account, on every device" : "in this browser"}, and the practice notes in this browser. It can&apos;t be undone.</p>
      <button id="erase" className="pixel-btn mt-3" onClick={erase}>Erase my progress</button>
      <p aria-live="polite" className="mt-2 font-bold">{failed && "Your progress wasn't erased. Check your connection and try again."}</p>
    </details>
  );
}
