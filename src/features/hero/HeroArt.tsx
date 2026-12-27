// Draws a hero on ordinary pages. The game scenes use heroSprite.ts instead.
import { FRAMES, POSE, heroSheet, type HeroId } from "@/content/heroes";

type Props = { id: HeroId; /** Which picture of the row to show. */ pose?: number; /** Breathe gently instead of standing still. */ alive?: boolean } & React.SVGProps<SVGSVGElement>;

/** One pose of a hero. The SVG window shows a single picture out of the row. */
export default function HeroArt({ id, pose = FRAMES.idle[0], alive, ...rest }: Props) {
  return (
    <svg viewBox={`${pose * POSE.width} 0 ${POSE.width} ${POSE.height}`} aria-hidden="true" {...rest}>
      <image href={heroSheet(id)} width={POSE.width * POSE.count} height={POSE.height} className={`pixels ${alive ? "breathe" : ""}`} />
    </svg>
  );
}
