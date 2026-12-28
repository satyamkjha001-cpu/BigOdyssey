// The items of a land: which ones the player holds, what each does, and which level gives the others.
import Link from "next/link";
import { findMission, type Kingdom } from "@/content/curriculum";
import { itemsOf } from "@/content/items";
import ItemIcon from "@/features/shared/ItemIcon";
import { holdsItem, type Progress } from "@/game/progress/progress";

export default function ItemBag({ land, progress }: { land: Kingdom; progress: Progress }) {
  const items = itemsOf(land), won = items.filter((x) => holdsItem(progress, x.level)).length;
  return (
    <section className="bag" aria-labelledby="bag-title">
      <h2 id="bag-title" className="font-title text-[32px] leading-tight">Items of {land.name}</h2>
      <p>{won} of {items.length} won. {won === items.length ? "You hold everything you need for the final boss." : "The final boss shows itself when you hold them all, and each one breaks one of its wards."}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">{items.map((x) => {
        const mine = holdsItem(progress, x.level), level = findMission(x.level)!;
        return (
          <li key={x.level} className={`flex items-center gap-3 border-3 p-2.5 ${mine ? "border-[#e3b04b] bg-white/70" : "border-[#0b1220]/25 bg-white/30"}`}>
            <ItemIcon level={x.level} won={mine} className="h-14 w-14" />
            <div className="min-w-0"><p className="font-bold leading-tight">{x.name}</p>
              {mine ? <p className="text-[15px] leading-snug">{x.power}</p> : <p className="text-[15px] leading-snug">Win it in <Link href={`/missions/${x.level}`} className="font-bold underline">{level.name}</Link></p>}</div>
          </li>
        );
      })}</ul>
    </section>
  );
}
