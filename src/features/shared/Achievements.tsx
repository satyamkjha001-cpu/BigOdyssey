// The player's achievements, with progress towards the ones still to win.
import { achievementsOf } from "@/game/progress/achievements";
import type { Progress } from "@/game/progress/progress";

export default function Achievements({ progress }: { progress: Progress }) {
  const list = achievementsOf(progress);
  return (
    <section id="achievements">
      <h2 className="font-title text-[32px] leading-tight">Achievements</h2>
      <p>{list.filter((a) => a.done).length} of {list.length} won</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {list.map((a) => (
          <li key={a.id} className={`border-3 p-3 ${a.done ? "border-[#e3b04b] bg-nile text-white" : "border-[#0b1220]/30 bg-white/40"}`}>
            <p className="font-bold">{a.done ? "★ " : ""}{a.name}</p>
            <p className="text-[15px]">{a.text}</p>
            {!a.done && <div className="mt-1.5 flex items-center gap-2 text-[14px]"><div className="h-2 flex-1 bg-black/20"><div className="h-full bg-ember" style={{ width: `${(a.have / a.need) * 100}%` }} /></div>{a.have} of {a.need}</div>}
          </li>
        ))}
      </ul>
    </section>
  );
}
