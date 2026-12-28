// One exercise made from the real algorithm, and the trial that picks the next one by what the player hasn't shown yet.
"use client";
import { useCallback, useEffect, useState } from "react";
import Board from "@/features/mission/parts/Board";
import { Question } from "@/features/mission/stages/Challenge";
import type { Task } from "@/game/judge/types";
import { makeDrill, skillsOf, type Drill, type TapAsk } from "@/game/labs/drill";
import type { Run } from "@/game/labs/film";
import type { Script } from "@/game/labs/gaps";
import type { Lab } from "@/game/labs/types";
import { mark, MASTERY, nextSkill, proven, readMarks, streak, type Marks, type Mastery } from "@/game/progress/mastery";

/** Steps through a run, to see why an answer is right. */
function Replay({ run, lab }: { run: Run; lab: Lab }) {
  const [k, setK] = useState(0), last = run.shots.length - 1, s = run.shots[k];
  return (
    <details id="replay" className="mt-4 border-4 border-[#0b1220] bg-white/60 p-3">
      <summary className="min-h-8 cursor-pointer font-bold">Watch this run step by step</summary>
      <div className="mt-2 bg-[#fff3d2] p-3"><Board panels={s.panels} /></div>
      <p className="mt-2 font-bold">{lab.plan[s.line]}</p><p className="min-h-[3em]">{s.text}</p>
      <div className="flex flex-wrap items-center gap-2"><button className="btn" disabled={!k} onClick={() => setK(k - 1)}>Step back</button><button className="btn" disabled={k === last} onClick={() => setK(k + 1)}>Step forward</button><span>Step {k + 1} of {last + 1}</span></div>
    </details>
  );
}

function TapQuestion({ ask, panels, title, then, onSlip, onSolve, onNext }: { ask: TapAsk; panels: NonNullable<Drill["panels"]>; title: string; then: string; onSlip: () => void; onSolve: () => void; onNext: () => void }) {
  const [at, setAt] = useState<string | null>(null), [slips, setSlips] = useState(0);
  const right = at !== null && ask.right.includes(at);
  const tap = (id: string) => { if (right) return; setAt(id); if (ask.right.includes(id)) onSolve(); else { setSlips(slips + 1); onSlip(); } };
  return (
    <section className="mt-4">
      <p className="font-bold text-ember">{title}</p>
      <h2 className="mt-1 max-w-[62ch] text-2xl font-bold leading-snug">{ask.ask}</h2>
      <div id="board" className="mt-3 grid min-h-[130px] items-center border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={panels} tap={{ onTap: tap, mark: { ...(slips > 1 && !right ? { [ask.right[0]]: "on" as const } : {}), ...(at ? { [at]: right ? ("yes" as const) : ("no" as const) } : {}) } }} /></div>
      <div id="feedback" aria-live="polite">
        {at === null ? <p className="mt-2">Tap the place on the board.</p> : right ? <div className="mt-4 bg-[#c3d48a] p-4"><p className="font-title text-[26px]">Correct</p><p>{ask.why}</p><button id="next-ask" className="btn btn-go mt-3" onClick={onNext}>{then}</button></div>
          : <div className="mt-4 bg-ember p-4 text-white"><p className="font-title text-[26px]">Not quite</p><p>{slips > 1 ? `I've marked the right place. ${ask.why}` : "Look at what the text says has just happened, then tap again."}</p></div>}
      </div>
    </section>
  );
}

/** Shows an exercise. `onFirst` tells whether the first answer was right. */
export function Exercise({ drill, lab, then, onFirst, onNext }: { drill: Drill; lab: Lab; then: string; onFirst: (right: boolean) => void; onNext: () => void }) {
  const [first, setFirst] = useState<boolean | null>(null), [solved, setSolved] = useState(false);
  const { ask } = drill, title = MASTERY[drill.skill];
  const answered = (right: boolean) => { if (right) setSolved(true); if (first === null) { setFirst(right); onFirst(right); } };
  const common = { title, then, onSlip: () => answered(false), onSolve: () => answered(true), onNext };
  return (
    <div id="exercise" data-skill={drill.skill} data-right={ask.kind === "tap" ? ask.right[0] : ask.kind === "pick" ? ask.right : ask.kind === "line" ? ask.line : ""}>
      {drill.given && <dl className="mt-4 grid gap-2">{drill.given.map(([name, text]) => <div key={name} className="bg-sand px-3 py-1.5"><dt className="inline font-bold">{name}: </dt><dd className="inline break-words">{text}</dd></div>)}</dl>}
      {drill.text && <p className="mt-3 text-lg">{drill.text}</p>}
      {ask.kind === "tap" ? <TapQuestion ask={ask} panels={drill.panels!} {...common} />
        : <>{drill.panels && <div className="mt-3 border-4 border-[#0b1220] bg-[#fff3d2] p-4"><Board panels={drill.panels} /></div>}<Question ask={ask} number={1} last={false} {...common} /></>}
      {solved && drill.run && <Replay run={drill.run} lab={lab} />}
    </div>
  );
}

/** Makes an exercise for the skill, harder with every right answer and small again after a slip. */
export const drillFor = (skill: Mastery, marks: Marks, lab: Lab, task: Task, script: Script) => makeDrill(skill, lab, task, script, Math.random, Math.min(1, 0.15 + streak(marks[skill]) * 0.25));

type Props = { lab: Lab; task: Task; script: Script; /** What proving everything opens. */ prize: string; onDone: () => void };
/** Asks until every skill of the level is proven. A slip brings an easier one of the same kind, and never sends the player back. */
export default function Trial({ lab, task, script, prize, onDone }: Props) {
  const all = skillsOf(lab);
  const [marks, setMarks] = useState<Marks>(() => readMarks(lab.slug));
  const [now, setNow] = useState<Drill | null>(null);
  const [round, setRound] = useState(0);
  const open = all.filter((s) => !proven(marks[s]));
  const next = useCallback((m: Marks, just?: Mastery) => {
    // A skill that slipped is asked again at once, while the explanation is fresh.
    const skill = just && !proven(m[just]) ? just : nextSkill(m, skillsOf(lab), just);
    if (!skill) return onDone();
    const drill = drillFor(skill, m, lab, task, script);
    // Can't happen in a tested level, but nobody may be stuck here.
    if (!drill) return onDone();
    setNow(drill); setRound((r) => r + 1);
    document.querySelector("#trial")?.closest(".overflow-y-auto")?.scrollTo({ top: 0 });
  }, [lab, task, script, onDone]);
  return (
    <section id="trial" data-open={open.join()}>
      <h2 className="font-title text-3xl leading-tight">{now ? "Prove it" : open.length ? `${prize} is almost yours` : "You have already proven it"}</h2>
      <ul className="mt-2 flex flex-wrap gap-2" aria-label="Skills">{all.map((s) => <li key={s} className={`px-2 py-1 text-[15px] font-bold ${proven(marks[s]) ? "bg-[#3f8a3a] text-white" : now?.skill === s ? "bg-[#ecc24e]" : "bg-white/70"}`}>{proven(marks[s]) ? "✓ " : ""}{MASTERY[s]}<span className="sr-only">{proven(marks[s]) ? ", proven" : ", not proven yet"}</span></li>)}</ul>
      {!now ? <>
        <p className="mt-3 max-w-[70ch] text-lg">{open.length ? `Show that you understand what you did. The questions use new data, so nobody can know them by heart. ${open.length === 1 ? "One skill is" : `${open.length} skills are`} left. After a slip you get an easier one of the same kind.` : `You showed every skill of this level on the way here.`}</p>
        <button id="start-trial" className="btn btn-go mt-4" onClick={() => next(marks)}>{open.length ? "Begin" : `Take ${prize}`}</button>
      </> : <Exercise key={round} drill={now} lab={lab} then={open.length ? "Go on" : `Take ${prize}`} onFirst={(right) => setMarks(mark(lab.slug, now.skill, right))} onNext={() => next(marks, now.skill)} />}
    </section>
  );
}

/** A card on the practice page. */
export function Practise({ lab, task, script, skill, onNext }: { lab: Lab; task: Task; script: Script; skill: Mastery; onNext: (right: boolean) => void }) {
  const [drill, setDrill] = useState<Drill | null>(null), [right, setRight] = useState(false);
  useEffect(() => { setDrill(drillFor(skill, readMarks(lab.slug), lab, task, script)); }, [lab, task, script, skill]);
  if (!drill) return null;
  return <Exercise drill={drill} lab={lab} then="Go on" onFirst={(r) => { setRight(r); mark(lab.slug, skill, r, true); }} onNext={() => onNext(right)} />;
}
