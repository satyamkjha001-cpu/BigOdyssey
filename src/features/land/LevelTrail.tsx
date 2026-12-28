// The levels of a land as stops on a winding trail.
import Link from "next/link";
import { DIFFICULTIES, bonusesOf, missionsOf, stagesOf, type Kingdom } from "@/content/curriculum";
import { itemOf } from "@/content/items";
import ItemIcon from "@/features/shared/ItemIcon";
import { useLessons } from "@/features/shared/useLessons";
import { BONUS_XP, hasStage, isMissionCleared, missionLock, missionXp, nextStage, type Progress } from "@/game/progress/progress";
import { Lock } from "@/features/shared/Lock";

/** How far each stop swings to the side, as a share of the free space. */
const SWING = [0, 0.55, 1, 0.55];

export default function LevelTrail({ land, progress }: { land: Kingdom; progress: Progress }) {
  const levels = missionsOf(land), { lessons } = useLessons(land.slug);
  // The hero stands at the first level that is open and not finished.
  const here = levels.findIndex((x) => missionLock(progress, x).open && !isMissionCleared(progress, x));
  return (
    <ol className="trail mx-auto max-w-[900px]">
      {levels.map((x, i) => {
        const lock = missionLock(progress, x);
        const cleared = isMissionCleared(progress, x);
        const stages = stagesOf(x);
        const done = stages.filter((s) => hasStage(progress, x.slug, s)).length;
        const extra = bonusesOf(x);
        const won = extra.filter((b) => hasStage(progress, x.slug, b)).length;
        const content = lessons?.missions.find((m) => m.slug === x.slug);
        const place = land.locations.find((l) => l.missions.includes(x))!;
        const hidden = !!x.finale && !lock.open, item = itemOf(x.slug);
        const needs = lock.open ? "" : hidden && lock.missions.length ? `${lock.missions.length} more ${lock.missions.length === 1 ? "item" : "items"}` : lock.missions.length ? lock.missions.map((y) => y.name).join(", ") : `all of ${lock.kingdom!.name}`;
        const started = done > 0 && nextStage(progress, x) !== null;
        return (
          <li key={x.slug} id={`level-${x.slug}`} className="stop" style={{ "--swing": SWING[i % SWING.length] } as React.CSSProperties}>
            {place.missions[0] === x && <h2 className="stop-place font-title">{place.name}<span className="font-body text-[15px] font-bold"> {place.topic}</span></h2>}
            <article className={`stop-card ${lock.open ? "bg-pale" : "bg-[#e6d9b8] text-ink/80"} ${i === here ? "stop-here" : ""}`}>
              <div className={`stop-medal font-title ${cleared ? "bg-[#3f8a3a] text-white" : !lock.open ? "bg-[#0b1220] text-white" : i === here ? "bg-ember text-white" : "bg-[#ecc24e]"}`} aria-hidden="true">{cleared ? "✓" : lock.open ? i + 1 : <Lock />}</div>
              <div className="min-w-0 flex-1 basis-56">
                <h3 className="text-xl font-bold leading-tight"><span className="sr-only">Level {i + 1}: </span>{hidden ? "The final boss hides here" : <>{x.finale && "Boss: "}{x.name}</>}</h3>
                {!hidden && <p className="font-bold text-ember">{x.concept}</p>}
                <p className="mt-1 text-[15px] leading-snug">{hidden ? "It shows itself when you hold every item of this land." : content?.tale?.goal ?? content?.story}</p>
                {item && <p className="mt-1.5 flex items-center gap-2 text-[15px]"><ItemIcon level={x.slug} won={cleared} className="h-9 w-9" /><span><strong>{item.name}</strong>{cleared ? " won" : " to win"}</span></p>}
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[15px]">
                  <span className="flex items-center gap-1.5"><span className="flex gap-0.5" aria-hidden="true">{DIFFICULTIES.map((d, k) => <i key={d} className={`block h-3 w-2 ${k < x.difficulty ? "bg-ember" : "bg-black/20"}`} />)}</span>{DIFFICULTIES[x.difficulty - 1]}</span>
                  <strong>{missionXp(x)} XP</strong>
                  {extra.length > 0 && <span>{won === extra.length ? "All bonuses won" : `+${(extra.length - won) * BONUS_XP.flawless} bonus XP to win`}</span>}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {!lock.open ? <p className="max-w-[24ch] text-[15px]"><strong className="block">Locked</strong>Needs {needs}</p>
                  : <><p className="text-right text-[15px] leading-tight">{cleared ? "Cleared" : x.finale ? "Not beaten yet" : `${done} of ${stages.length} stages`}</p>
                    <Link href={`/missions/${x.slug}`} className={`btn flex items-center ${cleared ? "" : "btn-go"}`}>{cleared ? "Replay" : started ? "Continue" : x.finale ? "Fight" : "Start"}<span className="sr-only"> {x.name}</span></Link></>}
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
