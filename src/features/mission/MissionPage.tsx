// A mission: its header, the stage tabs with their locks, and the stage being played.
"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { recordClear, useProgress } from "@/features/account/store";
import { findMission, KINGDOMS, kingdomOf, missionsOf, stagesOf, type Stage } from "@/content/curriculum";
import { stageLines } from "@/content/guide";
import { HEROES } from "@/content/heroes";
import ItemBag from "@/features/land/ItemBag";
import { itemOf } from "@/content/items";
import BossBattle from "@/features/battle/BossBattle";
import GuideDialog from "@/features/guide/GuideDialog";
import PipArt from "@/features/guide/PipArt";
import { markHeard, useHeard } from "@/features/guide/useHeard";
import { useHero } from "@/features/hero/useHero";
import { hasStage, isKingdomComplete, isMissionCleared, isStageOpen, missionLock, missionXp, nextStage, stageXp } from "@/game/progress/progress";
import SearchDesert from "@/features/mission/stages/SearchDesert";
import Closer from "@/features/lab/Closer";
import Complete from "@/features/lab/Complete";
import Gaps from "@/features/lab/Gaps";
import LevelBoss from "@/features/lab/LevelBoss";
import Parts from "@/features/lab/Parts";
import Scout from "@/features/lab/Scout";
import Visualizer from "@/features/lab/Visualizer";
import Workshop from "@/features/lab/Workshop";
import { LessonsFailed, useLessons } from "@/features/shared/useLessons";
import { cursed } from "@/game/labs/gaps";
import { note } from "@/game/progress/journal";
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
import { STAGE_MODES } from "@/content/presentation";
import Scenery from "@/features/stage/Scenery";

const NAMES: Record<Stage, string> = { story: "Story", explore: "Explore", learn: "Learn", interact: "Interact", fill: "Fill in", code: "Code", boss: "Boss battle" };

/** Opens on the first stage not cleared yet. Later stages stay locked until then. */
export default function MissionPage({ slug }: { slug: string }) {
  const progress = useProgress();
  const info = findMission(slug)!;
  const kingdom = kingdomOf(slug);
  const { lessons, failed } = useLessons(kingdom.slug);
  const [chosen, setChosen] = useState<Stage | null>(null);
  /** The player asked Pip to explain again. */
  const [asked, setAsked] = useState(false);
  /** The boss has just fallen. */
  const [finished, setFinished] = useState(false);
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
  useEffect(() => { document.getElementById(`stage-${stage}`)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [stage, !progress, !lessons]); // eslint-disable-line react-hooks/exhaustive-deps

  const home = `/kingdoms/${kingdom.slug}`;
  if (!progress || !stage) return <main className="h-dvh bg-pale" aria-busy="true" />;
  const lock = missionLock(progress, info);
  if (!lock.open && info.finale) {
    return (
      <main className="min-h-dvh bg-pale px-4 py-8 sm:px-6"><div className="mx-auto max-w-[900px]">
        <h1 className="font-title text-4xl leading-tight">The final boss hasn&apos;t shown itself yet</h1>
        <p className="mt-1 mb-5 max-w-[60ch] text-lg">It hides behind wards, and each item from {kingdom.name} breaks one of them. Win them all, and it has to come out.</p>
        <ItemBag land={kingdom} progress={progress} />
        <Link href={home} className="btn btn-go mt-5 inline-flex items-center">Back to {kingdom.name}</Link>
      </div></main>
    );
  }
  if (!lock.open) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-nile px-6 text-center text-white">
        <h1 className="font-title text-4xl">{info.name} is locked</h1>
        <p className="max-w-[46ch] text-lg">{lock.kingdom ? `Complete ${lock.kingdom.name} first.` : `Clear ${lock.missions.map((x) => x.name).join(" and ")} first.`}</p>
        <Link href={lock.kingdom ? `/kingdoms/${lock.kingdom.slug}` : home} className="btn btn-go flex items-center">Go there now</Link>
      </main>
    );
  }

  if (!lessons) return failed ? <LessonsFailed /> : <main className="h-dvh bg-pale" aria-busy="true" />;
  const content = lessons.missions.find((x) => x.slug === slug)!;

  const index = stages.indexOf(stage);
  const cleared = hasStage(progress, slug, stage);
  const following = stages[index + 1];
  const complete = isMissionCleared(progress, info);
  const list = missionsOf(kingdom).filter((x) => x.built);
  const nextMission = list[list.indexOf(info) + 1];
  const kingdomDone = isKingdomComplete(progress, kingdom);
  if (info.finale) {
    const world = KINGDOMS[KINGDOMS.indexOf(kingdom) + 1];
    return <BossBattle battle={lessons.battle} labs={lessons.labs} slug={slug} land={kingdom} progress={progress} xp={stageXp(info, "boss")} cleared={cleared} onClear={clear} onward={world ? { label: `Travel to ${world.name}`, href: `/kingdoms/${world.slug}` } : { label: "Back to the treasure map", href: "/" }} />;
  }
  const { quest, tale, idea } = content;
  // After a win in the full-screen show, one button leads to whatever comes next.
  const onward = following ? { label: `Next: ${NAMES[following]}`, onClick: () => setChosen(following) } : nextMission ? { label: `Next: ${nextMission.name}`, href: `/missions/${nextMission.slug}` } : { label: "Back to the treasure map", href: "/" };
  const coding = { mission: slug, land: kingdom.slug, idea, xp: stageXp(info, stage), onward, onClear: clear };
  const lab = lessons.labs.find((x) => x.slug === slug)!, task = (content.lesson ?? quest)!.task!;
  const boss = content.boss ?? { name: lab.guard.name, art: `levels/${slug}`, taunt: lab.guard.says[0], task };
  const parts = { slug, stage, cleared, onClear: clear };
  const props = { mission: content, lesson: content.lesson!, cleared, onward, onClear: clear };
  // Story and coding bring their own camera. Everything else plays in front of the place of the level.
  const mode = STAGE_MODES[stage], ownWorld = mode === "cinematic" || mode === "integrated-coding" || mode === "boss-battle";
  const talk = `${slug}:${stage}`;
  const place = kingdom.locations.find((l) => l.missions.includes(info))!.name;
  const talking = asked || (!info.quest && stage !== "story" && !!heard && !heard.includes(talk) && !cleared);
  return (
    <main className="mission" data-mode={mode}>
      <header className="mission-bar">
        <div className="mission-name">
          <div className="min-w-0">
            <Link href={home} className="inline-flex min-h-8 items-center text-[15px] font-bold underline">{kingdom.name}</Link>
            <h1 className="font-title text-2xl leading-none sm:text-3xl short:text-2xl">{info.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button id="ask-pip" onClick={() => setAsked(true)} className="flex min-h-11 cursor-pointer items-center gap-1.5 border-2 border-[#e3b04b] bg-nile px-1.5 text-[15px] font-bold hover:brightness-125" aria-label="Ask Pip what to do"><PipArt className="h-9 w-9" /><span className="pr-1 max-sm:hidden short:hidden">Ask Pip</span></button>
            <div className="short:hidden"><XpBadge progress={progress} /></div>
          </div>
        </div>
        <nav aria-label="Mission stages" className="mission-stages">
          <ol className="flex w-max gap-1">
            {stages.map((s, i) => {
              const done = hasStage(progress, slug, s);
              const open = isStageOpen(progress, info, s);
              return <li key={s}><button id={`stage-${s}`} disabled={!open} aria-current={s === stage ? "step" : undefined} title={open ? undefined : `Clear ${NAMES[stages[i - 1]]} first`} onClick={() => setChosen(s)}
                className={`flex min-h-11 items-center gap-1.5 whitespace-nowrap px-3 font-bold ${s === stage ? "bg-pale text-ink" : open ? "cursor-pointer bg-nile hover:brightness-125" : "bg-nile/45 text-white/75"}`}>{done ? "✓ " : ""}{NAMES[s]}{!open && <Lock />}</button></li>;
            })}
          </ol>
        </nav>
      </header>
      <div key={stage} className={`mission-set set-${mode}`}>
        {!ownWorld && <div className="play-world"><Scenery land={kingdom.slug} level={slug} shot={mode === "exploration" ? "near" : "close"} blur={mode !== "exploration"} /></div>}
        <div className="mission-play">
        {stage === "story" && <StoryStage land={kingdom.slug} info={info} tale={tale!} guard={lab.guard} art={boss.art} onward={onward} onClear={clear} />}
        {stage === "explore" && (quest ? <Scout lab={lab} scene={tale!.scene} onDone={clear} /> : <Explore {...props} />)}
        {stage === "learn" && <Parts {...parts} parts={[
          { id: "idea", name: "The idea", body: (done, go) => (quest ? <QuestLearn idea={idea!} goal={tale!.goal} onward={{ label: "", onClick: go }} onClear={done} /> : <Learn {...props} onClear={done} />) },
          ...(quest ? [{ id: "example", name: "Watch it", body: (done: () => void) => <Example name={idea!.name} frames={quest.example} onClear={done} /> }] : []),
          { id: "plan", name: "Line by line", body: (done) => <Closer lab={lab} onDone={done} onward={onward.onClick} /> },
        ]} />}
        {stage === "interact" && (quest ? <Parts {...parts} parts={[
          { id: "shape", name: "Change it", body: (done) => <Workshop lab={lab} onDone={done} /> },
          { id: "own", name: "Predict and run", body: (done) => <Visualizer lab={lab} onDone={done} /> },
        ]} /> : <Parts {...parts} parts={[
          { id: "hand", name: "By hand", body: (done, go) => (content.lesson!.interact === "desert" ? <SearchDesert onWin={done} /> : <Interact {...props} onward={{ label: "Next: beside the code", onClick: go }} onClear={done} />) },
          { id: "watch", name: "Beside the code", body: (done) => <Visualise {...props} onClear={done} /> },
          { id: "shape", name: "Change it", body: (done) => <Workshop lab={lab} onDone={done} /> },
          { id: "own", name: "Predict and run", body: (done) => <Visualizer lab={lab} onDone={done} /> },
        ]} />)}
        {stage === "fill" && (quest ? <Parts {...parts} parts={[
          { id: "gaps", name: "Mend the code", body: (done) => <Gaps lab={lab} task={task} onDone={done} /> },
          { id: "asks", name: "Questions", body: (done) => <Challenge asks={quest.asks} idea={idea!} flawless={hasStage(progress, slug, "flawless")} onSlip={() => note(slug, (j) => ({ askSlips: j.askSlips + 1 }))} onClear={done} onFlawless={flawless} /> },
        ]} /> : <FillIn {...props} />)}
        {stage === "code" && (content.twist ? <Parts {...parts} parts={[
          // The XP comes with the second win, because only both clear the stage.
          { id: "solve", name: "Write it", body: (done, go) => <CodeStage {...coding} xp={0} onward={{ label: "Next: the rules change", onClick: go }} onClear={done} story={tale!.goal} task={task} trace={content.lesson?.trace} onUnaided={unaided} /> },
          { id: "twist", name: "New rules", body: (done) => <CodeStage {...coding} onClear={done} story={content.twist!.story} task={content.twist!.task} twist={content.twist} /> },
        ]} /> : <CodeStage {...coding} story={tale!.goal} task={task} trace={content.lesson?.trace} onUnaided={unaided} />)}
        {stage === "boss" && <LevelBoss lab={lab} task={task} item={itemOf(slug)!.name} cleared={cleared} land={kingdom.slug} boss={boss} onWin={() => { clear(); setFinished(true); }}
          code={(won) => <CodeStage {...coding} onward={{ label: "The last blow", onClick: won }} onClear={() => {}} task={boss.task} boss={boss} start={lab.guard.curse && ((l) => cursed(task, lab.guard, l))} clue={lab.guard.curse?.clue} />} />}
        </div>
      </div>
      {talking && <GuideDialog key={talk} lines={stageLines(stage, HEROES.find((h) => h.id === hero)!.name, place, content)} doneLabel={stage === "boss" ? "I'm ready" : "Let's go"} arrival={!asked && stage === "explore" ? place : undefined} onDone={() => { markHeard(talk); setAsked(false); }} />}
      {finished && <Complete item={itemOf(slug)!} land={kingdom.name} lab={lab} name={info.name} concept={info.concept} idea={idea!} xp={missionXp(info)} art={boss.art} map={{ href: home, name: kingdom.name }} next={nextMission && { href: `/missions/${nextMission.slug}`, name: nextMission.name }} onClose={() => setFinished(false)} />}
      {cleared && stage !== "story" && (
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
