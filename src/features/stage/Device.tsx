// The things in the world that hold the code editor, drawn pixel by pixel: each letter is one square of colour.
import type { DeviceKind } from "@/game/presentation/presentation";

const INK: Record<string, string> = { k: "#0b1220", w: "#8a5a34", d: "#5f3b22", p: "#f5e6c0", s: "#dcb878", g: "#8d93a3", h: "#c9cfdb", n: "#26344f", l: "#8fe3e0", y: "#ffd76a", r: "#a62c1a", v: "#566078" };
const ART: Record<DeviceKind, string[]> = {
  book: ["..kkkkkkk..kkkkkkk..", ".kpppppppkkpppppppk.", "krpsssspppppsssspprk", "krpppppppkkppppppprk", "krpssssspkkpssssspkk", "krpppppppkkppppppprk", "krpsssspppkpssssppk.", "krpppppppkkppppppprk", "krrrrrrrrkkrrrrrrrrk", ".kkkkkkkkkkkkkkkkkk.", "......kwwwwwwk......", ".......kwwwwk.......", ".......kwwwwk.......", ".....kkwwwwwwkk.....", ".....kwwwwwwwwk....."],
  table: ["....................", "...kkkkkkkkkkkkkk...", "..kpppppppppppppsk..", "..kpprrpppnnpppppk..", ".kpppprrrppnnpppppk.", ".kpppppprrrpppyyppk.", "kppppppppprrppyypppk", "kkkkkkkkkkkkkkkkkkkk", "kwwwwwwwwwwwwwwwwwwk", "kkkkkkkkkkkkkkkkkkkk", ".kwwk..........kwwk.", ".kddk..........kddk.", ".kddk..........kddk.", ".kddk..........kddk.", ".kkkk..........kkkk."],
  terminal: ["...kkkkkkkkkkkkkk...", "..kggggggggggggggk..", "..kgkkkkkkkkkkkkgk..", "..kgkllnnnnnnnnkgk..", "..kgknnllllnnnnkgk..", "..kgknnllnnnnnnkgk..", "..kgknnnnllllnnkgk..", "..kgkllnnnnnnnnkgk..", "..kgkkkkkkkkkkkkgk..", "..kggggggggggrgygk..", ".kkkkkkkkkkkkkkkkkk.", ".khghghghghghghghhk.", "kghghghghghghghghghk", "kvvvvvvvvvvvvvvvvvvk", "kkkkkkkkkkkkkkkkkkkk"],
  workstation: ["kkkkkkkk....kkkkkkkk", "knnnnnnk.yy.knnnnnnk", "knllnnnk.kk.knnyynnk", "knnnllnk.kk.knyyyynk", "knllllnk.kk.knnyynnk", "knnnnnnk.kk.knnnnnnk", "kkkkkkkk.kk.kkkkkkkk", "..kggk...kk...kggk..", "kkkkkkkkkkkkkkkkkkkk", "kvrvyvlvvvvvvhhhvrvk", "kvvvvvvvvvvvvvvvvvvk", "kkkkkkkkkkkkkkkkkkkk", ".kvvvk........kvvvk.", ".kvvvk........kvvvk.", ".kkkkk........kkkkk."],
  computer: [".....kkkkkkkkkk.....", "...kkhhhhhhhhhhkk...", "..khhggggggggggghk..", "..khgkkkkkkkkkkggk..", ".khggklllnnlllkgggk.", ".khggknnlnnlnnkgggk.", ".khggklllnnlllkgvgk.", ".khggklnnnnnnlkgggk.", ".khggklllnnlllkvggk.", ".khgvgkkkkkkkkggggk.", ".kggggggyyyyggggvgk.", ".kgvggggggggggggggk.", "kkggggvgggggggvgggkk", "kvvvvvvvvvvvvvvvvvvk", "kkkkkkkkkkkkkkkkkkkk"],
};

/** `lit` makes it glow, because its code works. */
export default function Device({ kind, lit, className = "" }: { kind: DeviceKind; lit?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 15" className={`device ${lit ? "device-lit" : ""} ${className}`} shapeRendering="crispEdges" aria-hidden="true">
      {ART[kind].flatMap((line, y) => [...line].map((c, x) => (c === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={INK[c]} />)))}
    </svg>
  );
}
