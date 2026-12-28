// A final boss: eight acts in one arena, from the story to the victory. All words, pictures and tests come from the battle's data.
"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Battle, Skill } from "@/content/bosses";
import type { Lab } from "@/game/labs/types";
import type { Kingdom } from "@/content/curriculum";
import { locksOff } from "@/content/testing";
import { ACT_NAMES, ACTS, answered, isOpen, newRecord, parseRecord, ran, reach, usedItem, type Act, type BattleRecord } from "@/game/battle/record";
import { holdsItem, type Progress } from "@/game/progress/progress";
import { useHero } from "@/features/hero/useHero";
import type { Onward } from "@/features/mission/show/Celebration";
import { Lock } from "@/features/shared/Lock";
import { setCalm, useCalm } from "@/features/shared/useEffects";
import { setSound, useSound } from "@/features/shared/useSound";
import { playSound } from "@/scenes/sound";
import { sceneFor } from "@/content/presentation";
import { usePresentation } from "@/features/stage/usePresentation";
import { BESIDE_BOSS } from "@/game/presentation/presentation";
import Arena, { type Beat } from "./parts/Arena";
import CodeDuel from "./stages/CodeDuel";
import { Optimise, Victory } from "./stages/Ending";
import { Discover, Practice, Understand } from "./stages/Lessons";
import Wards from "./stages/Wards";

type Props = { battle: Battle; /** The labs of the land, whose items break the wards. */ labs: Lab[]; slug: string; land: Kingdom; progress: Progress; xp: number; cleared: boolean; onward: Onward; onClear: () => void };
const keyOf = (slug: string) => `big-odyssey-boss:${slug}`;

export default function BossBattle({ battle, labs, slug, land, progress, xp, cleared, onward, onClear }: Props) {
  const hero = useHero(), calm = useCalm(), sound = useSound();
  // The page is drawn only after the browser's progress is known, so storage is there.
  const [record, setRecord] = useState<BattleRecord>(() => { try { return parseRecord(localStorage.getItem(keyOf(slug))); } catch { return newRecord(); } });
  // A cleared boss without a record was beaten in another browser: everything is open.
  const known = cleared && record.reached !== "victory" ? reach(record, "victory") : record;
  const [act, setAct] = useState<Act>(() => (known.reached === "victory" ? "story" : known.reached));
  const [round, setRound] = useState(0);
  const [beat, setBeat] = useState<Beat>({ n: 0, kind: "talk" });
  const [said, setSaid] = useState(battle.taunt);
  const [hits, setHits] = useState(0);
  // The code act: the boss first, then the editor beside it, and the board alone while the code runs.
  const play = usePresentation(sceneFor(land.slug, slug), { boss: true, only: BESIDE_BOSS }), { reset } = play;
  const count = useRef({ hit: 0, miss: 0 });
  useEffect(() => { try { localStorage.setItem(keyOf(slug), JSON.stringify(record)); } catch { /* Not saved in private windows. */ } }, [slug, record]);
  useEffect(() => {
    if (act === "victory") return;
    const timer = setInterval(() => { if (document.visibilityState === "visible") setRecord((r) => ({ ...r, seconds: r.seconds + 5 })); }, 5000);
    return () => clearInterval(timer);
  }, [act]);
  useEffect(() => { document.getElementById(`act-${act}`)?.scrollIntoView({ block: "nearest", inline: "center" }); }, [act]);

  const noise = useCallback((event: Parameters<typeof playSound>[0], pitch = 0) => { if (sound) playSound(event, pitch); }, [sound]);
  const react = useCallback((kind: "strike" | "attack", words?: string) => {
    const good = kind === "strike", lines = good ? battle.lines.hit : battle.lines.miss;
    setSaid(words ?? lines[(good ? count.current.hit++ : count.current.miss++) % lines.length]);
    setBeat((b) => ({ n: b.n + 1, kind }));
    noise(good ? "pass" : "wrong-side");
  }, [battle, noise]);
  const answer = useCallback((skill: Skill, right: boolean) => { setRecord((r) => answered(r, skill, right)); react(right ? "strike" : "attack"); }, [react]);
  const enter = (next: Act) => {
    reset();
    setRecord((r) => reach(r, next)); setAct(next); setHits(0); setRound((x) => x + 1);
    if (next === "victory") { onClear(); noise("won"); } else setBeat((b) => ({ n: b.n + 1, kind: "talk" }));
  };
  /** From the tabs. Looking ahead while the locks are off neither saves progress nor gives XP. */
  const visit = (to: Act) => {
    if (isOpen(known, to)) return enter(to);
    reset(); setAct(to); setHits(0); setRound((x) => x + 1);
  };
  const again = () => { setRecord((r) => ({ ...newRecord(), reached: r.reached, best: r.best })); setSaid(battle.taunt); enter("story"); };

  const index = ACTS.indexOf(act), next = ACTS[index + 1], done = () => enter(next);
  // Behind the wards, each act that was finished took a piece of the defence. While code runs, every passed test cracks the next one.
  const shield = act === "victory" ? 0 : Math.max(1, 6 - Math.max(1, index - 1)) - (act === "code" && hits === battle.task.tests.length ? 1 : 0);
  const props = { battle, onAnswer: answer, onDone: done };
  const coding = act === "code", telling = act === "story" || (coding && play.phase === "world"), below = coding && play.view.editorVisible && play.view.editorPosition === "bottom";
  return (
    <main className="battle">
      <header className="bg-sea px-4 pt-2 text-white sm:px-6">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4">
          <div className="min-w-0"><Link href={`/kingdoms/${land.slug}`} className="inline-flex min-h-7 items-center text-[15px] font-bold underline">{land.name}</Link><h1 className="truncate font-title text-2xl leading-none sm:text-3xl">{battle.name}</h1></div>
          <div className="flex items-center gap-3">
            <div className="max-sm:hidden" role="img" aria-label={`${battle.defence.name}: ${shield} of 5 pieces still stand`}><p className="text-right text-[14px] font-bold">{battle.defence.name}</p><div className="mt-1 flex justify-end gap-1">{Array.from({ length: 5 }, (_, i) => <i key={i} className="block h-3 w-9 border-2 border-[#0b1220] transition-colors duration-500" style={{ background: i < shield ? `#${battle.defence.colour.toString(16).padStart(6, "0")}` : "#34486e" }} />)}</div></div>
            <details className="hud-menu"><summary aria-label="Settings">☰</summary><div><button id="sound" className="hud-link" aria-pressed={sound} onClick={() => setSound(!sound)}>{sound ? "Turn sound off" : "Turn sound on"}</button><button id="effects" className="hud-link" aria-pressed={calm} onClick={() => setCalm(!calm)}>{calm ? "Turn on full effects" : "Reduce effects"}</button></div></details>
          </div>
        </div>
        <nav aria-label="Acts of the battle" className="mx-auto mt-1.5 max-w-[1500px] overflow-x-auto"><ol className="flex w-max gap-1">
          {ACTS.map((a, i) => { const open = locksOff || isOpen(known, a); return <li key={a}><button id={`act-${a}`} disabled={!open} aria-current={a === act ? "step" : undefined} title={open ? undefined : `Finish “${ACT_NAMES[ACTS[i - 1]]}” first`} onClick={() => visit(a)} className={`flex min-h-10 items-center gap-1.5 whitespace-nowrap px-3 text-[15px] font-bold ${a === act ? "bg-pale text-ink" : open ? "cursor-pointer bg-nile hover:brightness-125" : "bg-nile/45 text-white/75"}`}>{ACT_NAMES[a]}{!open && <Lock />}</button></li>; })}
        </ol></nav>
      </header>
      <div className={`stage ${telling ? "stage-story" : act === "victory" ? "stage-end" : ""} ${coding ? "stage-code" : ""}`} data-below={below || undefined} style={{ "--size": `${play.view.size}%` } as React.CSSProperties}>
        <Arena battle={battle} hero={hero} wide={telling || below} shield={shield} beaten={act === "victory"} beat={beat} />
        {!telling && act !== "victory" && <p key={beat.n} className="boss-says" aria-live="polite"><strong>{battle.name}</strong>{said}</p>}
        <div key={`${act}-${round}`} className="stage-work">
          {act === "story" && <Story battle={battle} onTalk={() => setBeat((b) => ({ n: b.n + 1, kind: "talk" }))} onDone={done} />}
          {act === "wards" && <Wards land={land} labs={labs} boss={battle.name} from={record.wards} holds={(level) => locksOff || holdsItem(progress, level)} onDone={() => { setRecord((r) => ({ ...r, wards: 0 })); done(); }}
            onAnswer={(item, right) => { setRecord((r) => usedItem(r, item.level, right)); react(right ? "strike" : "attack"); }} onBroken={(n) => setRecord((r) => ({ ...r, wards: Math.max(r.wards, n) }))} />}
          {act === "understand" && <Understand {...props} />}
          {act === "discover" && <Discover {...props} />}
          {act === "practice" && <Practice {...props} />}
          {act === "code" && <CodeDuel battle={battle} play={play} done={isOpen(known, "optimise")} onDone={done} onHint={() => setRecord((r) => ({ ...r, hints: r.hints + 1 }))}
            onRun={(passed, last) => { setHits(0); setRecord((r) => ran(r, passed, last)); }} onHit={() => { setHits((h) => h + 1); react("strike"); }} onFail={() => react("attack", battle.lines.fail)} />}
          {act === "optimise" && <Optimise {...props} record={record} />}
          {act === "victory" && <Victory battle={battle} record={record} xp={xp} onward={onward} onAgain={again} />}
        </div>
      </div>
    </main>
  );
}

/** What happened here, then the boss's threat, then what there is to do. */
function Story({ battle, onTalk, onDone }: { battle: Battle; onTalk: () => void; onDone: () => void }) {
  const lines = [...battle.story.map((text) => ({ who: "", text })), { who: battle.name, text: battle.taunt }, { who: "Your task", text: battle.goal }];
  const [at, setAt] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { button.current?.focus({ preventScroll: true }); }, []);
  const last = at === lines.length - 1, { who, text } = lines[at];
  const go = () => { if (last) return onDone(); if (lines[at + 1].who === battle.name) onTalk(); setAt(at + 1); };
  return (
    <>
      {!at && <div className="battle-title"><h2 className="font-title">{battle.name}</h2><p>{battle.title}</p></div>}
      <section className="tale">
        <div key={at} className="ending-in" aria-live="polite">{who && <p className="font-title text-2xl leading-none text-ember">{who}</p>}<p className="mt-1 min-h-[3em] max-w-[70ch] text-lg sm:text-xl">{text}</p></div>
        <div className="mt-2 flex items-center justify-between gap-3"><span className="text-[15px] font-bold">{at + 1} / {lines.length}</span><div className="flex gap-3">{!last && <button id="tale-skip" className="min-h-11 cursor-pointer font-bold underline" onClick={onDone}>Skip</button>}<button ref={button} id="tale-next" className="btn btn-go" onClick={go}>{last ? "Accept the challenge" : "Go on"}</button></div></div>
      </section>
    </>
  );
}
