"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { recordClear, useProgress } from "@/account/store";
import { findMission, kingdomOf, missionsOf, stagesOf, type Stage } from "@/game/world/curriculum";
import { findContent } from "@/game/world/missions";
import { hasStage, isKingdomComplete, isMissionCleared, missionLock, nextStage, stageXp } from "@/game/world/progress";
import SearchDesert from "../SearchDesert";
import XpBadge from "../XpBadge";
import CodeStage from "./CodeStage";
import FillIn from "./FillIn";
import { Explore, Interact, Learn, Visualise } from "./stages";

const NAMES: Record<Stage, string> = { explore: "Explore", learn: "Learn", interact: "Interact", visualise: "Visualise", fill: "Fill in", code: "Code", boss: "Boss battle" };

export default function MissionPage({ slug }: { slug: string }) {
  const progress = useProgress();
  const info = findMission(slug)!;
  const content = findContent(slug)!;
  const kingdom = kingdomOf(slug);
  const [chosen, setChosen] = useState<Stage | null>(null);
  const [first, setFirst] = useState<Stage | null>(null);
  const stages = stagesOf(info);
  // Open at the first unfinished stage, and stay there when it is cleared.
  if (progress && !first) setFirst(nextStage(progress, info) ?? stages[0]);
  const stage = chosen ?? first;
  const clear = useCallback(() => { if (stage) recordClear(slug, stage); }, [slug, stage]);

  // On a phone the tabs scroll sideways, so keep the current one in sight.
  useEffect(() => { document.getElementById(`stage-${stage}`)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [stage, !progress]); // eslint-disable-line react-hooks/exhaustive-deps

  const home = `/kingdoms/${kingdom.slug}`;
  if (!progress || !stage) return <main className="h-dvh bg-pale" aria-busy="true" />;
  const lock = missionLock(progress, info);
  if (!lock.open) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-nile px-6 text-center text-white">
        <h1 className="font-title text-4xl">{info.name} is locked</h1>
        <p className="max-w-[46ch] text-lg">{lock.kingdom ? `Complete ${lock.kingdom.name} first.` : `Clear ${lock.missions.map((x) => x.name).join(" and ")} first.`}</p>
        <Link href={lock.kingdom ? `/kingdoms/${lock.kingdom.slug}` : home} className="btn btn-go flex items-center">Go there now</Link>
      </main>
    );
  }

  const index = stages.indexOf(stage);
  const cleared = hasStage(progress, slug, stage);
  const following = stages[index + 1];
  const complete = isMissionCleared(progress, info);
  const list = missionsOf(kingdom).filter((x) => x.built);
  const nextMission = list[list.indexOf(info) + 1];
  const kingdomDone = isKingdomComplete(progress, kingdom);
  const props = { mission: content, lesson: content.lesson!, cleared, onClear: clear };
  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-pale">
      <header className="bg-sea px-4 pt-3 text-white sm:px-6 short:flex short:items-end short:gap-5 short:pt-1">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 short:mx-0 short:shrink-0 short:pb-1">
          <div className="min-w-0">
            <Link href={home} className="inline-flex min-h-8 items-center text-[15px] font-bold underline">{kingdom.name}</Link>
            <h1 className="font-title text-lg leading-tight sm:text-2xl short:text-lg">{info.name}</h1>
          </div>
          <div className="short:hidden"><XpBadge progress={progress} /></div>
        </div>
        <nav aria-label="Mission stages" className="mx-auto mt-2 max-w-[1240px] overflow-x-auto short:mx-0 short:mt-0 short:min-w-0 short:flex-1">
          <ol className="flex w-max gap-1">
            {stages.map((s, i) => {
              const done = hasStage(progress, slug, s);
              const open = done || i === 0 || hasStage(progress, slug, stages[i - 1]);
              return <li key={s}><button id={`stage-${s}`} disabled={!open} aria-current={s === stage ? "step" : undefined} title={open ? undefined : `Clear ${NAMES[stages[i - 1]]} first`} onClick={() => setChosen(s)}
                className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-t-lg px-3 font-bold ${s === stage ? "bg-pale text-ink" : open ? "cursor-pointer bg-nile hover:brightness-125" : "bg-nile/45 text-white/75"}`}>{done ? "✓ " : ""}{NAMES[s]}{!open && <Lock />}</button></li>;
            })}
          </ol>
        </nav>
      </header>
      <div key={stage} className="min-h-0 flex-1">
        {stage === "explore" && <Explore {...props} />}
        {stage === "learn" && <Learn {...props} />}
        {stage === "interact" && (content.lesson!.interact === "desert" ? <SearchDesert onWin={clear} /> : <Interact {...props} />)}
        {stage === "visualise" && <Visualise {...props} />}
        {stage === "fill" && <FillIn {...props} />}
        {stage === "code" && <CodeStage mission={slug} task={content.lesson!.task} onClear={clear} />}
        {stage === "boss" && <CodeStage mission={slug} task={content.boss.task} boss={content.boss} onClear={clear} />}
      </div>
      {cleared && (
        <footer id="cleared" className="flex flex-wrap items-center justify-between gap-3 bg-[#ecc24e] px-4 py-2 sm:px-6 short:py-1">
          <p className="font-bold">{complete && !following ? (kingdomDone ? `${kingdom.name} is complete!` : `${info.name} is complete!`) : `${NAMES[stage]} cleared.`} +{stageXp(info, stage)} XP</p>
          {following ? <button id="next-stage" className="btn btn-go" onClick={() => setChosen(following)}>Next: {NAMES[following]}</button>
            : nextMission && complete ? <Link id="next-stage" href={`/missions/${nextMission.slug}`} className="btn btn-go flex items-center">Next: {nextMission.name}</Link>
            : <Link id="next-stage" href="/" className="btn btn-go flex items-center">Back to the treasure map</Link>}
        </footer>
      )}
    </main>
  );
}

export const Lock = () => <svg viewBox="0 0 16 18" className="inline h-4 w-3.5 shrink-0" aria-label="Locked"><path d="M4 8V5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="1" y="8" width="14" height="10" rx="2" fill="currentColor" /></svg>;
