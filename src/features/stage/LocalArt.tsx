// Draws whoever asks for help in a land. The pictures come from scripts/art/draw_locals.py.

/** One file holds two pictures side by side: mouth closed, mouth open. */
const WIDTH = 60, HEIGHT = 64;

export default function LocalArt({ land, talks, className = "" }: { land: string; talks?: boolean; className?: string }) {
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={`local ${className}`} aria-hidden="true">
      <image href={`/art/locals/${land}.webp`} width={WIDTH * 2} height={HEIGHT} className={`pixels ${talks ? "local-talks" : ""}`} />
    </svg>
  );
}
