// The boss at the end of a level, in three rounds: play the algorithm by hand, mend or write the code, then build the input that beats it.
"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Boss } from "@/content/missions";
import HeroArt from "@/features/hero/HeroArt";
import { useHero } from "@/features/hero/useHero";
import Board from "@/features/mission/parts/Board";
import { filmOf, movesIn } from "@/game/labs/film";
import type { Guard, Lab } from "@/game/labs/types";
import { scriptFor } from "@/game/labs/gaps";
import type { Task } from "@/game/judge/types";
import { note, readJournal } from "@/game/progress/journal";
import { mark as record } from "@/game/progress/mastery";
import { useLanguage } from "@/features/mission/parts/useLanguage";
import Trial from "./Exercise";
import InputBench from "./InputBench";

const SHIELDS = 3;
const ROUNDS = ["Match its moves", "Break its code", "The last blow"];
type Blow = { by: "hero" | "boss"; id: number } | null;

/** Saved when the boss has fallen but its item is not won yet, so that nobody has to fight it twice. */
const DOWN = "boss/down";
type Props = { lab: Lab; task: Task; /** What the player wins. */ item: string; /** Won on an earlier visit, so nothing has to be proven again. */ cleared: boolean; land: string; boss: Boss; /** The code round, which needs the code runner. */ code: (won: () => void) => ReactNode; onWin: () => void };
export default function LevelBoss({ lab, task, item, cleared, land, boss, code, onWin }: Props) {
  const { guard } = lab;
  const [round, setRound] = useState(() => (!cleared && readJournal(lab.slug).parts.includes(DOWN) ? 4 : -1));
  const language = useLanguage();
  const [health, setHealth] = useState(round === 4 ? 0 : 100);
  const [shields, setShields] = useState(SHIELDS);
  const [blow, setBlow] = useState<Blow>(null);
  const [says, setSays] = useState(guard.says[0]);
  const hit = (left: number) => { setHealth(left); setBlow((b) => ({ by: "hero", id: (b?.id ?? 0) + 1 })); };
  /** Returns true when the last shield is gone. */
  const struck = () => { setBlow((b) => ({ by: "boss", id: (b?.id ?? 0) + 1 })); setSays(guard.says[1]); if (shields > 1) { setShields(shields - 1); return false; } setShields(SHIELDS); return true; };
  const next = (left: number) => { hit(left); setShields(SHIELDS); setRound(round + 1); };
  if (round === 1) return code(() => { if (guard.curse) record(lab.slug, "bug", true); next(33); });
  if (round === 4) return <div className="sheet h-full overflow-y-auto"><div className="mx-auto max-w-[1000px] px-4 py-5 sm:px-6"><Trial lab={lab} task={task} script={scriptFor(language)} prize={`the ${item}`} onDone={() => { setRound(3); onWin(); }} /></div></div>;
  return (
    <div className={`guard-fight ${round === -1 || round === 3 ? "guard-face" : ""}`}>
      <Stand guard={guard} art={boss.art} land={land} health={health} shields={shields} blow={blow} says={round === 3 ? guard.says[2] : says} fallen={round === 3} tall={round === -1} />
      <div className="guard-work">
        {round === -1 && <section>
          <h2 className="font-title text-4xl leading-tight">{guard.name}, {guard.title}</h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-3">{["Play the algorithm by hand. Every right move lands a hit.", guard.curse ? "It has spoiled your code with one mistake. Find it, and pass every test." : boss.task.brief, "Build an input that beats it for good."].map((t, i) => <li key={t} className="bg-nile p-3 text-white"><p className="font-bold text-[#ffd76a]">{i + 1}. {ROUNDS[i]}</p><p>{t}</p></li>)}</ol>
          <p className="mt-3">You have {SHIELDS} shields. A wrong move costs one, and when all are gone the round begins again.{cleared ? "" : ` When it falls, a few questions on new data stand between you and the ${item}.`}</p>
          <button id="fight" className="btn btn-go mt-4" onClick={() => setRound(0)}>Fight</button>
        </section>}
        {round === 0 && <Duel lab={lab} onHit={(part) => { hit(100 - part * 33); setSays("Lucky. Again!"); }} onMiss={() => { note(lab.slug, (j) => ({ duelSlips: j.duelSlips + 1 })); return struck(); }} onWin={() => next(67)} />}
        {round === 2 && <LastBlow lab={lab} onMiss={() => { note(lab.slug, (j) => ({ dares: j.dares + 1 })); struck(); }} onWin={() => { hit(0); setRound(3); if (cleared) return onWin(); note(lab.slug, (j) => ({ parts: [...new Set([...j.parts, DOWN])] })); }} />}
        {round === 3 && <section id="boss-down"><h2 className="font-title text-4xl leading-tight">{guard.name} is beaten</h2><p className="mt-1 max-w-[70ch] text-lg">{guard.dare.why}</p>{!cleared && <button id="to-trial" className="btn btn-go mt-3" onClick={() => setRound(4)}>Claim the {item}</button>}</section>}
      </div>
    </div>
  );
}

/** The two fighters in the level's land. */
function Stand({ guard, art, land, health, shields, blow, says, fallen, tall }: { guard: Guard; art: string; land: string; health: number; shields: number; blow: Blow; says: string; fallen: boolean; tall: boolean }) {
  const hero = useHero();
  return (
    <div className={`pixels relative guard-stand shrink-0 overflow-hidden border-b-4 border-[#0b1220] bg-cover bg-[center_85%] ${tall ? "h-[clamp(210px,42dvh,420px)]" : "h-[clamp(150px,27dvh,270px)]"}`} style={{ backgroundImage: `linear-gradient(rgb(15 20 40 / .5), rgb(15 20 40 / .12)), url(/art/lands/${land}.webp)` }}>
      <div className="absolute inset-x-0 top-0 z-10 flex flex-wrap items-center gap-x-5 gap-y-1 bg-night/80 px-4 py-2 text-white sm:px-6">
        <p className="font-title text-2xl leading-none">{guard.name}</p>
        <div className="h-4 min-w-32 flex-1 border-2 border-[#0b1220] bg-black/50" role="img" aria-label={`${guard.name}: ${health}% strength left`}><div id="guard-health" className="h-full bg-[#e0452c] transition-[width] duration-500" style={{ width: `${health}%` }} /></div>
        <p aria-label={`${shields} of ${SHIELDS} shields`}>{Array.from({ length: SHIELDS }, (_, i) => <span key={i} aria-hidden="true" className={`guard-shield ${i < shields ? "" : "opacity-25"}`} />)}</p>
      </div>
      <div key={blow?.by === "boss" ? `h${blow.id}` : "h"} className={`guard-hero absolute bottom-1 left-[12%] h-[52%] ${blow?.by === "boss" ? "stumble" : ""}`}><HeroArt id={hero} alive className="h-full" /></div>
      <div className={`guard-${fallen ? "down" : guard.motion} guard-body absolute bottom-0 right-[10%] h-[74%]`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={blow?.by === "hero" ? blow.id : 0} src={`/art/bosses/${art}.webp`} alt="" className={`pixels h-full object-contain ${blow?.by === "hero" ? "boss-hit" : ""}`} />
      </div>
      {blow && <div key={blow.id} aria-hidden="true" className={blow.by === "boss" ? `volley volley-${guard.throws}` : "volley volley-hero"}>{Array.from({ length: 5 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>}
      <p id="guard-says" key={says} className="guard-says pop absolute right-[calc(10%+min(34vw,300px))] top-[34%] max-w-[min(46vw,340px)] border-4 border-[#0b1220] bg-white px-3 py-1.5 font-bold text-ink max-sm:left-3 max-sm:right-auto max-sm:top-[24%] max-sm:max-w-[60vw] max-sm:text-[15px]">{says}</p>
    </div>
  );
}

/** Round one: the algorithm runs on new data, and the player makes every move before it does. */
function Duel({ lab, onHit, onMiss, onWin }: { lab: Lab; onHit: (part: number) => void; onMiss: () => boolean; onWin: () => void }) {
  const run = useMemo(() => filmOf(lab, lab.tries[1]), [lab]), moves = useMemo(() => movesIn(run.shots), [run]);
  const [m, setM] = useState(0);
  const [mark, setMark] = useState<Record<string, "yes" | "no" | "on">>({});
  const [misses, setMisses] = useState(0);
  const [said, setSaid] = useState("");
  const over = m === moves.length, shot = run.shots[over ? run.shots.length - 1 : moves[m].shot];
  const [list, target] = lab.tries[1];
  const tap = (id: string) => {
    if (over) return;
    const { right, shot: at } = moves[m];
    if (right.includes(id)) { if (!misses) record(lab.slug, "next", true); onHit((m + 1) / moves.length); setSaid(`Hit! ${run.shots[at + 1].text}`); setMark({}); setMisses(0); setM(m + 1); return; }
    if (!misses) record(lab.slug, "next", false);
    const lost = onMiss();
    if (lost) { setM(0); setMark({}); setMisses(0); setSaid(`Your shields are gone, so the round starts again. The right move was: ${run.shots[at + 1].text}`); return; }
    setMisses(misses + 1);
    setMark({ [id]: "no", ...(misses ? { [right[0]]: "on" as const } : {}) });
    setSaid(misses ? `Blocked. I've marked the right place. ${run.shots[at + 1].text}` : `Blocked. The plan says: ${lab.plan[run.shots[at + 1].line]}.`);
  };
  return (
    <section id="duel" data-right={over ? "" : moves[m].right[0]}>
      <h2 className="font-title text-3xl leading-tight">{over ? "It staggers back" : lab.guard.ask}</h2>
      <p className="mt-1">{shot.text}</p>
      <div id="board" className="mt-2 flex min-h-[130px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={shot.panels} tap={over ? null : { onTap: tap, mark }} /></div>
      {Object.keys(shot.vars).length > 0 && <dl className="mt-2 flex flex-wrap gap-2">{Object.entries(shot.vars).map(([k, v]) => <div key={k} className="flex gap-2 bg-sand px-3 py-1"><dt>{k}</dt><dd className="font-bold">{v}</dd></div>)}</dl>}
      <p id="duel-says" className="mt-2 min-h-[3em] font-bold" aria-live="polite">{said || (over ? "" : `Tap the right place. Move ${m + 1} of ${moves.length}.`)}</p>
      {over && <><p>{lab.tell(run.answer, list, target ?? 0)}</p><button id="to-code" className="btn btn-go mt-3" onClick={onWin}>On to its code</button></>}
    </section>
  );
}

/** Round three: know the algorithm so well that you can choose the input that brings out its best or worst. */
function LastBlow({ lab, onMiss, onWin }: { lab: Lab; onMiss: () => void; onWin: () => void }) {
  const { dare } = lab.guard;
  const [tries, setTries] = useState(0);
  const [said, setSaid] = useState("");
  return (
    <section id="dare">
      <h2 className="font-title text-3xl leading-tight">Build the input that ends this</h2>
      <p className="mt-1 mb-3 max-w-[70ch] text-xl font-bold">{dare.ask}</p>
      <InputBench key={tries > 2 ? "shown" : "own"} lab={lab} first={tries > 2 ? dare.answer : lab.tries[1]} go="Strike with this" examples={false} onRun={([list, target], run) => {
        if (dare.done(list, target ?? 0, run.shots, run.answer)) return onWin();
        setTries(tries + 1); onMiss();
        setSaid(`That input ran in ${run.shots.length} steps. ${lab.tell(run.answer, list, target ?? 0)} It isn't what the dare asks for.${tries > 1 ? " I've put one that works in the boxes. Look at why it works, then strike." : ""}`);
      }} />
      <p id="dare-says" className="mt-2 min-h-[3em] font-bold" aria-live="polite">{said}</p>
    </section>
  );
}
