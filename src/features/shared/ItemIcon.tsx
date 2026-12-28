// The picture of a level's item. An item still to be won is only a shadow.
export default function ItemIcon({ level, won = true, className = "h-12 w-12" }: { level: string; won?: boolean; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/art/items/${level}.webp`} alt="" className={`pixels shrink-0 ${won ? "" : "opacity-45 brightness-0"} ${className}`} />;
}
