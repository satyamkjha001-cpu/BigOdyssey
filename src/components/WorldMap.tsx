"use client";
import Link from "next/link";
import { useState } from "react";
import { resetProgress, useAccount, useProgress } from "@/account/store";
import { KINGDOMS, missionsOf, type Kingdom } from "@/game/world/curriculum";
import map from "@/game/world/map.json";
import { NO_PROGRESS, isKingdomComplete, isKingdomOpen, isMissionCleared } from "@/game/world/progress";
import { STORIES, TALE } from "@/game/world/stories";
import AccountLink from "./AccountLink";
import Landmark from "./Landmark";
import XpBadge from "./XpBadge";
import { Lock } from "./mission/MissionPage";

type Chart = { w: number; h: number; spots: Record<string, number[]>; legs: string[] };
const share = (n: number, of: number) => `${(n / of) * 100}%`;

/** The dashed road. The part already travelled is inked in red. */
function Trail({ chart, travelled, className }: { chart: Chart; travelled: number; className: string }) {
  const [x, y] = chart.spots["complexity-citadel"];
  return (
    <svg viewBox={`0 0 ${chart.w} ${chart.h}`} className={`absolute inset-0 h-full w-full ${className}`} aria-hidden="true" fill="none" strokeLinecap="round">
      {chart.legs.map((d, i) => <path key={i} d={d} stroke={i < travelled ? "#a62c1a" : "#4a2d18"} strokeOpacity={i < travelled ? 1 : 0.7} strokeWidth={i < travelled ? 6 : 4} strokeDasharray="12 13" />)}
      <path d={`M${x - 92} ${y - 46}l26 26m0-26l-26 26`} stroke="#a62c1a" strokeWidth="9" />
    </svg>
  );
}

function Place({ land: k, number, open, won, status, play }: { land: Kingdom; number: number; open: boolean; won: boolean; status: string; play?: string }) {
  const [wx, wy] = (map.wide as Chart).spots[k.slug];
  const [tx, ty] = (map.tall as Chart).spots[k.slug];
  const at = { "--wx": share(wx, map.wide.w), "--wy": share(wy, map.wide.h), "--tx": share(tx, map.tall.w), "--ty": share(ty, map.tall.h) } as React.CSSProperties;
  return (
    <li className="place" style={at}>
      <Link href={`/kingdoms/${k.slug}`} className="group block text-center text-ink">
        <span className={`icon block transition-transform duration-200 group-hover:-translate-y-1.5 ${open ? "" : "opacity-80 sepia-[.75] saturate-50"}`}><Landmark slug={k.slug} /></span>
        <strong className="ink-label block font-title text-[15px] leading-tight min-[1200px]:text-[17px]">{number}. {k.name}</strong>
        <span className="ink-label block text-[15px] leading-snug">{k.topic}</span>
        <span className={`ink-label flex items-center justify-center gap-1.5 text-[15px] font-bold leading-snug ${won ? "text-ember" : ""}`}>{!open && <Lock />}{status}</span>
        {play && <span className="mt-1 inline-block rounded-lg bg-ember px-4 py-1.5 font-bold text-white shadow-[0_3px_0_#6a180c]">{play}</span>}
      </Link>
    </li>
  );
}

export default function WorldMap() {
  const saved = useProgress();
  const progress = saved ?? NO_PROGRESS;
  const started = Object.keys(progress.cleared).length > 0;
  const won = KINGDOMS.filter((k) => isKingdomComplete(progress, k));
  const seals = KINGDOMS.length - 1;
  const describe = (k: Kingdom) => {
    const built = missionsOf(k).filter((x) => x.built);
    const open = isKingdomOpen(progress, k);
    const cleared = built.filter((x) => isMissionCleared(progress, x)).length;
    const complete = won.includes(k);
    const status = !open ? "Sealed" : !built.length ? "Coming soon" : complete ? "Seal won" : `${cleared} of ${built.length} ${built.length === 1 ? "mission" : "missions"}`;
    return { open, won: complete, status, play: open && built.length && !complete ? (started ? "Continue" : "Begin here") : undefined };
  };
  return (
    <main className="min-h-dvh bg-wood px-3 pb-14 pt-4 text-white sm:px-6">
      <div className="mx-auto mb-4 flex max-w-[1400px] flex-wrap items-center justify-end gap-3">
        <p id="seals" className="mr-auto font-bold">{won.length} of {seals} seals</p>
        <AccountLink /><XpBadge progress={saved} />
      </div>
      <p className="mx-auto mb-5 max-w-[68ch] text-center text-lg">{TALE}</p>
      <div className="chart">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <picture><source media="(min-width: 64rem)" srcSet="/art/map-wide.webp" /><img src="/art/map-tall.webp" alt="" className="absolute inset-0 h-full w-full" /></picture>
        <Trail chart={map.wide} travelled={won.length} className="wide-only" />
        <Trail chart={map.tall} travelled={won.length} className="tall-only" />
        <header className="chart-title text-center text-ink">
          <h1 className="font-title text-[8.4cqw] leading-none lg:text-[3.9cqw]">Big Odyssey</h1>
          <p className="mt-[1cqw] whitespace-nowrap text-[3.3cqw] font-bold leading-none lg:mt-[.5cqw] lg:text-[1.35cqw]">Learn algorithms. Find the treasure.</p>
        </header>
        <ol>{KINGDOMS.map((k, i) => <Place key={k.slug} land={k} number={i + 1} {...describe(k)} />)}</ol>
      </div>
      {won.length > 0 && <p className="mx-auto mt-6 max-w-[68ch] text-center"><strong>Seals you hold:</strong> {won.map((k) => STORIES[k.slug].seal).join(", ")}</p>}
      {started && <StartAgain />}
    </main>
  );
}

function StartAgain() {
  const account = useAccount();
  const [failed, setFailed] = useState(false);
  const erase = () => { setFailed(false); resetProgress().catch(() => setFailed(true)); };
  return (
    <details className="mx-auto mt-10 max-w-[1240px] text-white">
      <summary className="flex min-h-11 cursor-pointer items-center font-bold">Start the journey again</summary>
      <p className="my-2">This erases your XP and unlocked missions {account?.player ? "from your account, on every device" : "in this browser"}. It can&apos;t be undone.</p>
      <button id="erase" className="btn btn-go" onClick={erase}>Erase my progress</button>
      <p aria-live="polite" className="mt-3 font-bold">{failed && "Your progress wasn't erased. Check your connection and try again."}</p>
    </details>
  );
}
