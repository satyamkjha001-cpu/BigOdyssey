// A mission: its header, the stage tabs with their locks, and the stage being played.
"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { recordClear, useProgress } from "@/features/account/store";
import { findMission, KINGDOMS, kingdomOf, missionsOf, stagesOf, type Stage } from "@/content/curriculum";
import { stageLines } from "@/content/guide";
import { HEROES } from "@/content/heroes";
import BossBattle from "@/features/battle/BossBattle";
import GuideDialog from "@/features/guide/GuideDialog";
import PipArt from "@/features/guide/PipArt";
import { markHeard, useHeard } from "@/features/guide/useHeard";
import { useHero } from "@/features/hero/useHero";
import { findContent } from "@/content/missions";
import { hasStage, isKingdomComplete, isMissionCleared, isStageOpen, missionLock, nextStage, stageXp } from "@/game/progress/progress";
import SearchDesert from "@/features/mission/stages/SearchDesert";
import { Lock } from "@/features/shared/Lock";
import XpBadge from "@/features/account/XpBadge";
import CodeStage from "@/features/mission/stages/CodeStage";
import FillIn from "@/features/mission/stages/FillIn";
import { Challenge } from "./stages/Challenge";
import { Example } from "./stages/Example";
import { QuestLearn } from "./stages/QuestLearn";
import { StoryStage } from "./stages/StoryStage";
import { Explore } from "./stages/Explore";
import { Interact } from "./stages/Interact";
import { Learn } from "./stages/Learn";
import { Visualise } from "./stages/Visualise";

const NAMES: Record<Stage, string> = { story: "Story", explore: "Explore", learn: "Learn", interact: "Interact", visualise: "Visualise", fill: "Fill in", example: "Example", challenge: "Challenge", code: "Code", boss: "Boss battle" };

/** Opens on the first stage not cleared yet. Later stages stay locked until then. */
export default function MissionPage({ slug }: { slug: string }) {
  const progress = useProgress();
  const info = findMission(slug)!;
  const content = findContent(slug)!;
  const kingdom = kingdomOf(slug);
  const [chosen, setChosen] = useState<Stage | null>(null);
  /** The player asked Pip to explain again. */
  const [asked, setAsked] = useState(false);
  const heard = useHeard();
  const hero = useHero();
  const [first, setFirst] = useState<Stage | null>(null);
  const stages = stagesOf(info);
  // Open at the first unfinished stage, and stay there when it is cleared.
  if (progress && !first) setFirst(nextStage(progress, info) ?? stages[0]);
  const stage = chosen ?? first;
  const clear = useCallback(() => { if (stage) recordClear(slug, stage); }, [slug, stage]);
  const flawless = useCallback(() => recordClear(slug, "flawless"), [slug]);
  const unaided = useCallback(() => recordClear(slug, "unaided"), [slug]);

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
  if (info.finale) {
    const world = KINGDOMS[KINGDOMS.indexOf(kingdom) + 1];
    return <BossBattle slug={slug} land={kingdom} xp={stageXp(info, "boss")} cleared={cleared} onClear={clear} onward={world ? { label: `Travel to ${world.name}`, href: `/kingdoms/${world.slug}` } : { label: "Back to the treasure map", href: "/" }} />;
  }
  const { quest, tale, idea } = content;
  // After a win in the full-screen show, one button leads to whatever comes next.
  const onward = following ? { label: `Next: ${NAMES[following]}`, onClick: () => setChosen(following) } : nextMission ? { label: `Next: ${nextMission.name}`, href: `/missions/${nextMission.slug}` } : { label: "Back to the treasure map", href: "/" };
  const coding = { mission: slug, idea, theme: content.theme, xp: stageXp(info, stage), onward, onClear: clear };
  const props = { mission: content, lesson: content.lesson!, cleared, onward, onClear: clear };
  const talk = `${slug}:${stage}`;
  const place = kingdom.locations.find((l) => l.missions.includes(info))!.name;
  const talking = asked || (!info.quest && stage !== "story" && !!heard && !heard.includes(talk) && !cleared);
  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-pale">
      <header className="bg-sea px-4 pt-3 text-white sm:px-6 short:flex short:items-end short:gap-5 short:pt-1">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 short:mx-0 short:shrink-0 short:pb-1">
          <div className="min-w-0">
            <Link href={home} className="inline-flex min-h-8 items-center text-[15px] font-bold underline">{kingdom.name}</Link>
            <h1 className="font-title text-2xl leading-none sm:text-4xl short:text-2xl">{info.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button id="ask-pip" onClick={() => setAsked(true)} className="flex min-h-11 cursor-pointer items-center gap-1.5 border-2 border-[#e3b04b] bg-nile px-1.5 text-[15px] font-bold hover:brightness-125" aria-label="Ask Pip what to do"><PipArt className="h-9 w-9" /><span className="pr-1 max-sm:hidden short:hidden">Ask Pip</span></button>
            <div className="short:hidden"><XpBadge progress={progress} /></div>
          </div>
        </div>
        <nav aria-label="Mission stages" className="mx-auto mt-2 max-w-[1240px] overflow-x-auto short:mx-0 short:mt-0 short:min-w-0 short:flex-1">
          <ol className="flex w-max gap-1">
            {stages.map((s, i) => {
              const done = hasStage(progress, slug, s);
              const open = isStageOpen(progress, info, s);
              return <li key={s}><button id={`stage-${s}`} disabled={!open} aria-current={s === stage ? "step" : undefined} title={open ? undefined : `Clear ${NAMES[stages[i - 1]]} first`} onClick={() => setChosen(s)}
                className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-t-lg px-3 font-bold ${s === stage ? "bg-pale text-ink" : open ? "cursor-pointer bg-nile hover:brightness-125" : "bg-nile/45 text-white/75"}`}>{done ? "✓ " : ""}{NAMES[s]}{!open && <Lock />}</button></li>;
            })}
          </ol>
        </nav>
      </header>
      <div key={stage} className="min-h-0 flex-1">
        {stage === "explore" && <Explore {...props} />}
        {stage === "story" && <StoryStage land={kingdom.slug} info={info} tale={tale!} onward={onward} onClear={clear} />}
        {stage === "learn" && (quest ? <QuestLearn idea={idea!} goal={tale!.goal} onward={onward} onClear={clear} /> : <Learn {...props} />)}
        {stage === "example" && <Example name={idea!.name} frames={quest!.example} onClear={clear} />}
        {stage === "challenge" && <Challenge asks={quest!.asks} idea={idea!} flawless={hasStage(progress, slug, "flawless")} onClear={clear} onFlawless={flawless} />}
        {stage === "interact" && (content.lesson!.interact === "desert" ? <SearchDesert onWin={clear} /> : <Interact {...props} />)}
        {stage === "visualise" && <Visualise {...props} />}
        {stage === "fill" && <FillIn {...props} />}
        {stage === "code" && <CodeStage {...coding} task={(content.lesson ?? quest)!.task!} trace={content.lesson?.trace} onUnaided={unaided} />}
        {stage === "boss" && <CodeStage {...coding} task={content.boss!.task} boss={content.boss} />}
      </div>
      {talking && <GuideDialog key={talk} lines={stageLines(stage, HEROES.find((h) => h.id === hero)!.name, place, content)} doneLabel={stage === "boss" ? "I'm ready" : "Let's go"} arrival={!asked && (stage === "explore" || stage === "boss") ? place : undefined} onDone={() => { markHeard(talk); setAsked(false); }} />}
      {cleared && (
        <footer id="cleared" className="flex flex-wrap items-center justify-between gap-3 bg-[#ecc24e] px-4 py-2 sm:px-6 short:py-1">
          <p className="font-bold">{complete && !following ? (kingdomDone ? `${kingdom.name} is complete!` : `${info.name} is complete!`) : `${NAMES[stage]} cleared.`} +{stageXp(info, stage)} XP{complete && !following && nextMission ? ` ${nextMission.name} is unlocked.` : ""}</p>
          {following ? <button id="next-stage" className="btn btn-go" onClick={() => setChosen(following)}>Next: {NAMES[following]}</button>
            : nextMission && complete ? <Link id="next-stage" href={`/missions/${nextMission.slug}`} className="btn btn-go flex items-center">Next: {nextMission.name}</Link>
            : <Link id="next-stage" href="/" className="btn btn-go flex items-center">Back to the treasure map</Link>}
        </footer>
      )}
    </main>
  );
}
