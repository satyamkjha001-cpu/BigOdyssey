// The level and XP shown at the top of land and mission pages.
import { XP_PER_LEVEL, levelOf, totalXp, type Progress } from "@/game/progress/progress";

export default function XpBadge({ progress }: { progress: Progress | null }) {
  const xp = progress ? totalXp(progress) : 0;
  return (
    <div className="w-36 shrink-0 rounded-xl bg-nile px-3 py-1.5 text-white">
      <p className="flex justify-between text-[15px] font-bold leading-snug"><span>Level {levelOf(xp)}</span><span id="xp">{xp} XP</span></p>
      <div className="mt-1 h-2 overflow-hidden  bg-black/35">
        <div className="h-full  bg-[#ecc24e] transition-all duration-500" style={{ width: `${((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100}%` }} />
      </div>
    </div>
  );
}
