import type { ReactNode } from "react";

const block = (x: number, y: number, w: number, h: number, lit: string, dark: string) => (
  <g key={`${x}-${y}`}><path d={`M${x} ${y}h${w}v${h}h${-w}z`} fill={lit} /><path d={`M${x + w * 0.65} ${y}h${w * 0.35}v${h}h${-w * 0.35}z`} fill={dark} /></g>
);
const peak = (x: number, base: number, s: number, lit: string, dark: string) => (
  <g key={`${x}-${s}`}><path d={`M${x - s} ${base} ${x} ${base - s * 1.3} ${x + s * 0.3} ${base}z`} fill={lit} /><path d={`M${x + s * 0.3} ${base} ${x} ${base - s * 1.3} ${x + s} ${base}z`} fill={dark} /></g>
);
const line = (d: string, color: string, width = 4) => <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

/** One small scene per world, drawn on a 200 by 150 island whose ground is near y = 100. */
const ART: Record<string, ReactNode> = {
  // Equal houses in one row: every slot has the same size.
  "array-kingdom": [28, 58, 88, 118, 148].map((x, i) => (
    <g key={x}>{block(x, 74, 25, 28, "#fff1cf", "#dcc293")}<path d={`M${x - 3} 75 ${x + 12.5} 56 ${x + 28} 75z`} fill={i % 2 ? "#0b6a75" : "#c92f1b"} /><path d={`M${x + 8} 88h9v14h-9z`} fill="#5a3015" /></g>
  )),
  "search-desert": <>{peak(74, 102, 46, "#ffdf95", "#d99a45")}{peak(128, 104, 30, "#ffd77f", "#cc8b38")}<path d="M66 102V84h16v18z" fill="#5a2a12" />{line("M160 104V74m0 12h-9v-8m9 14h9V80", "#3f7f4a", 6)}</>,
  // Lava runs down past columns sorted by height.
  "sorting-volcano": <><path d="M52 104C72 90 78 58 86 44h30c8 14 14 46 34 60z" fill="#a4473a" /><path d="M116 44c8 14 14 46 34 60h-36c4-20 0-44-8-60z" fill="#742c2b" /><path d="M86 44h30l-6 8 3 20-9-8-6 26-5-32-7-6z" fill="#ff7a2a" /><circle cx="92" cy="28" r="9" fill="#e9ddd3" /><circle cx="106" cy="18" r="12" fill="#f7efe6" />{[8, 14, 20, 26].map((h, i) => block(152 + i * 9, 106 - h, 7, h, "#ffb347", "#d97a1e"))}</>,
  // Stones joined one to the next.
  "linked-list-riverlands": <><path d="M20 98c36-22 60 16 92-4s46-10 70 2l-8 16c-26-10-42 0-64 8-32 10-56-20-84-8z" fill="#3fa9c4" />{line("M40 84C56 66 66 66 82 80M96 82c14-18 26-18 40-2", "#7a4a26", 5)}{[32, 88, 144].map((x) => <g key={x}><ellipse cx={x} cy="88" rx="15" ry="9" fill="#efe3c8" /><path d={`M${x + 4} 80c14 2 14 14 0 17z`} fill="#c4b18a" /></g>)}</>,
  "stack-fortress": <>{[0, 1, 2, 3].map((i) => block(62 + i * 5, 84 - i * 20, 76 - i * 10, 20, i % 2 ? "#e8dcc2" : "#d3c3a1", i % 2 ? "#b8a57e" : "#a5916a"))}<path d="M77 24V14h8v6h6v-6h8v6h6v-6h8v10z" fill="#e8dcc2" /><path d="M92 104V92c0-10 16-10 16 0v12z" fill="#4a3320" />{line("M100 14V0", "#5a3015", 3)}<path d="M101 0l18 6-18 6z" fill="#c92f1b" /></>,
  // A line of carts waiting at one gate.
  "queue-city": <>{block(126, 50, 48, 54, "#f7e3b8", "#cda66c")}<path d="M122 50h56l-10-14h-36z" fill="#0b6a75" /><path d="M140 104V82c0-13 20-13 20 0v22z" fill="#4a2b16" />{[24, 56, 88].map((x, i) => <g key={x}>{block(x, 84, 24, 14, ["#c92f1b", "#e9a02d", "#128a8f"][i], ["#8f1d10", "#b87513", "#0c6469"][i])}<circle cx={x + 6} cy="101" r="5" fill="#3a160a" /><circle cx={x + 18} cy="101" r="5" fill="#3a160a" /></g>)}</>,
  // Each mountain holds a smaller copy of itself.
  "recursion-mountains": <>{peak(100, 106, 68, "#8fa9b8", "#64808f")}{peak(98, 106, 42, "#b3c9d3", "#839eab")}{peak(97, 106, 23, "#d9e8ed", "#a5bec8")}{peak(96, 106, 10, "#fff", "#c9dbe1")}<path d="M100 17.6 86 36l8-2 5 6 6-7 9 4z" fill="#fff" /></>,
  // One root, two children, four grandchildren.
  "tree-kingdom": <>{line("M100 106V66M100 74 66 52M100 74l34-22M66 52 48 34M66 52l14-20M134 52l-14-20M134 52l18-18", "#6b4327", 7)}{([[48, 32, 15], [80, 28, 15], [120, 28, 15], [152, 32, 15], [66, 50, 12], [134, 50, 12]] as const).map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#8ed06a" /><path d={`M${x + r * 0.2} ${y - r * 0.97}a${r} ${r} 0 0 1 0 ${r * 1.94}c${r * 0.5}-${r * 0.6} ${r * 0.5}-${r * 1.3} 0-${r * 1.94}z`} fill="#4c9145" /></g>)}</>,
  // Towns joined by roads.
  "graph-empire": <>{line("M42 92 78 52l46 40 34-46M78 52l80-6M42 92h82", "#fff1cf", 5)}{([[42, 92], [78, 52], [124, 92], [158, 46]] as const).map(([x, y]) => <g key={x}>{block(x - 11, y - 12, 22, 18, "#f9dcc0", "#cf9468")}<path d={`M${x - 14} ${y - 12} ${x} ${y - 27} ${x + 14} ${y - 12}z`} fill="#c92f1b" /></g>)}</>,
  // A palace built on a table of solved squares.
  "dynamic-programming-kingdom": <>{[0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4].map((c) => <path key={`${r}${c}`} d={`M${55 + c * 18} ${52 + r * 18}h16v16h-16z`} fill={r + c < 4 ? "#ffd35c" : "#fff4f7"} />))}<path d="M50 50h100l-12-14H62z" fill="#8a3b57" /><path d="M84 36c0-22 32-22 32 0z" fill="#b8577a" />{line("M100 20V8", "#8a3b57", 4)}</>,
  "greedy-kingdom": <>{([[52, 98], [76, 100], [100, 100], [124, 100], [148, 98], [64, 86], [88, 86], [112, 86], [136, 86], [76, 72], [100, 72], [124, 72], [100, 58]] as const).map(([x, y]) => <g key={`${x}${y}`}><ellipse cx={x} cy={y + 4} rx="14" ry="7" fill="#b87513" /><ellipse cx={x} cy={y} rx="14" ry="7" fill="#ffd94f" /></g>)}<path d="M80 50 76 24l13 11 11-17 11 17 13-11-4 26z" fill="#ffe27a" /><path d="M80 44h40v7H80z" fill="#c92f1b" /></>,
  // Towers grow like n, n log n and n squared.
  "complexity-citadel": <>{([[46, 22], [70, 34], [94, 54], [118, 84]] as const).map(([x, h]) => <g key={x}>{block(x, 106 - h, 22, h, "#d9cdf0", "#8f7fb3")}<path d={`M${x - 3} ${106 - h} ${x + 11} ${90 - h} ${x + 25} ${106 - h}z`} fill="#c92f1b" /></g>)}{line("M40 78C78 70 104 50 146 2", "#ffe27a", 4)}</>,
  // Letters hang between the trees, the same read either way.
  "string-woods": <>{[34, 76, 124, 166].map((x) => <g key={x}><path d={`M${x} 104V62`} stroke="#6b4327" strokeWidth="6" /><path d={`M${x - 19} 74 ${x} 22 ${x + 19} 74z`} fill="#6fa055" /><path d={`M${x} 22 ${x + 19} 74h-15z`} fill="#46713a" /></g>)}{line("M34 72q66 22 132 0", "#5a3015", 2)}{(["N", "O", "O", "N"] as const).map((c, i) => <g key={i}>{block(46 + i * 29, 78 + (i % 3 ? 4 : 0), 20, 21, "#fff1cf", "#ecd6a2")}<text x={56 + i * 29} y={94 + (i % 3 ? 4 : 0)} textAnchor="middle" fontSize="16" fontWeight="700" fill="#5a3015">{c}</text></g>)}</>,
  // Each warehouse has a number, and an arrow leads straight to one of them.
  "hash-harbour": <>{[0, 1, 2, 3].map((i) => <g key={i}>{block(22 + i * 28, 68, 25, 35, "#f0dcae", "#cda66c")}<path d={`M${19 + i * 28} 69l15.500-14 15.500 14z`} fill={i === 2 ? "#ffd94f" : "#ad4b33"} /><text x={34.5 + i * 28} y="92" textAnchor="middle" fontSize="16" fontWeight="700" fill="#5a3015">{i}</text></g>)}<path d="M128 104c18-10 48-10 66 0l-8 10h-50z" fill="#56a3ad" /><path d="M138 92h46c-3 11-9 14-14 14h-20c-6 0-10-6-12-14z" fill="#8a5a30" />{line("M160 92V46", "#5a3015", 4)}<path d="M160 48c20 8 20 28 0 38z" fill="#fff1cf" /><path d="M156 52c-14 8-14 24 0 32z" fill="#ecd6a2" />{line("M90 24v20m-7-8 7 9 7-9", "#a62c1a", 5)}</>,
  // Words that begin alike share a trunk: CAR, CAT and COW.
  "trie-grove": <>{line("M100 106V84M100 78 66 56M100 78l36-22M66 52 46 28M66 52l24-24M136 52l14-24", "#6b4327", 6)}{([[100, 80, "C"], [66, 54, "A"], [136, 54, "O"], [44, 26, "R"], [90, 26, "T"], [152, 26, "W"]] as const).map(([x, y, c]) => <g key={c}><circle cx={x} cy={y} r="14" fill="#a9c46a" /><path d={`M${x + 3} ${y - 13.6}a14 14 0 0 1 0 27.200c7-8 7-19 0-27.200z`} fill="#6f8f42" /><text x={x} y={y + 6} textAnchor="middle" fontSize="16" fontWeight="700" fill="#33200f">{c}</text></g>)}</>,
  // Lanterns lit and dark: 1 0 1 1.
  "bit-lighthouse": <><path d="M34 104c8-18 26-24 44-22s28 10 34 22z" fill="#a08d74" /><path d="M60 86l6-58h18l6 58z" fill="#fff4dc" /><path d="M64.500 44l-1.800 16h24.600L85.500 44zM61.500 72 60 86h30l-1.500-14z" fill="#c0412b" />{block(64, 16, 22, 13, "#ffe27a", "#ecc24e")}<path d="M61 17 75 5l14 12z" fill="#5a3015" /><path d="M88 18 150-2v32z" fill="#ffe27a" opacity=".55" />{[1, 0, 1, 1].map((on, i) => <g key={i}>{line(`M${116 + i * 19} 104V82`, "#5a3015", 4)}<circle cx={116 + i * 19} cy="74" r="8" fill={on ? "#ffe27a" : "#5b5348"} /></g>)}</>,
};

/** A land's landmark, outlined in ink like the rest of the map. */
export default function Landmark({ slug, className = "w-full" }: { slug: string; className?: string }) {
  return (
    <svg viewBox="6 -14 194 128" className={className} aria-hidden="true">
      <InkFilter id={`ink-${slug}`} />
      <ellipse cx="102" cy="105" rx="88" ry="7" fill="#5b3a1c" opacity=".22" />
      <g filter={`url(#ink-${slug})`}>{ART[slug]}</g>
    </svg>
  );
}

const InkFilter = ({ id }: { id: string }) => (
  <filter id={id} x="-5%" y="-5%" width="110%" height="110%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="fat" />
    <feFlood floodColor="#3f2a17" /><feComposite in2="fat" operator="in" /><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
);

type Mood = { sky: [string, string]; light: string; dark?: boolean; mote: string; /** How the air moves. */ dx: number; dy: number };
const MOODS: Record<string, Mood> = {
  "array-kingdom": { sky: ["#8fc3c2", "#f3e4b4"], light: "#fff3bd", mote: "#fff6d5", dx: 70, dy: -24 },
  "search-desert": { sky: ["#e39a5c", "#f8dfa2"], light: "#fff0b0", mote: "#f6d38a", dx: 170, dy: 10 },
  "sorting-volcano": { sky: ["#3c2229", "#d9683c"], light: "#ff9a4a", dark: true, mote: "#ffb060", dx: 24, dy: -130 },
  "string-woods": { sky: ["#4f7f78", "#cfe0ac"], light: "#f2f3c4", mote: "#dcea9a", dx: 36, dy: 70 },
  "linked-list-riverlands": { sky: ["#7fb9cf", "#e6f0cf"], light: "#ffffff", mote: "#ffffff", dx: 90, dy: 14 },
  "stack-fortress": { sky: ["#7c8a99", "#e6d9b8"], light: "#f6ecd0", mote: "#efe6cf", dx: 110, dy: 20 },
  "queue-city": { sky: ["#c98a6a", "#f7e1ae"], light: "#ffe9b0", mote: "#ffe3a0", dx: 40, dy: -30 },
  "hash-harbour": { sky: ["#5f9fb0", "#f0e2ba"], light: "#fff3c9", mote: "#ffffff", dx: -100, dy: -8 },
  "recursion-mountains": { sky: ["#6f8fa8", "#e5edf0"], light: "#ffffff", mote: "#ffffff", dx: -40, dy: 120 },
  "tree-kingdom": { sky: ["#7fae86", "#f0eaae"], light: "#fff6b8", mote: "#a9c65a", dx: 60, dy: 90 },
  "trie-grove": { sky: ["#3f5b4c", "#b9cf8c"], light: "#eef0a8", dark: true, mote: "#eaf07a", dx: 26, dy: -40 },
  "graph-empire": { sky: ["#b9785a", "#f6dcb0"], light: "#ffe2a8", mote: "#f9e3bf", dx: 120, dy: -10 },
  "dynamic-programming-kingdom": { sky: ["#6d4a6e", "#f0c4ac"], light: "#ffe0c0", mote: "#f7c6cf", dx: 50, dy: 80 },
  "greedy-kingdom": { sky: ["#c99a3a", "#fbeaa8"], light: "#fff6c0", mote: "#ffe27a", dx: 20, dy: 100 },
  "bit-lighthouse": { sky: ["#16263f", "#4f7385"], light: "#f4f0d8", dark: true, mote: "#f6efc4", dx: 0, dy: -14 },
  "complexity-citadel": { sky: ["#38305c", "#d79a9a"], light: "#ffe9c4", dark: true, mote: "#ffeec2", dx: 16, dy: -60 },
};

const hills = (y: number, amp: number, wave: number, shift: number) => `M0 420V${y}${Array.from({ length: 25 }, (_, i) => `L${i * 50} ${Math.round(y + Math.sin((i * 50) / wave + shift) * amp + Math.sin((i * 50) / wave / 2.3) * amp * 0.6)}`).join("")}V420z`;

/** The view that greets a traveller: each land has its own sky, air and ground. */
export function Vista({ slug, land: [lit, shade], className = "" }: { slug: string; land: [string, string]; className?: string }) {
  const mood = MOODS[slug];
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className={`block h-full w-full ${className}`} aria-hidden="true">
      <defs><linearGradient id={`sky-${slug}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={mood.sky[0]} /><stop offset=".8" stopColor={mood.sky[1]} /></linearGradient><InkFilter id={`ink-vista-${slug}`} /></defs>
      <path d="M0 0h1200v420H0z" fill={`url(#sky-${slug})`} />
      <circle cx="430" cy="112" r="62" fill={mood.light} opacity=".28" /><circle cx="430" cy="112" r="40" fill={mood.light} />
      {mood.dark && <path d="M446 78a40 40 0 1 0 0 68 40 34 0 0 1 0-68z" fill={mood.sky[0]} opacity=".35" />}
      <path d={hills(268, 26, 150, 1)} fill={shade} opacity=".35" />
      <path d={hills(306, 16, 110, 3)} fill={shade} opacity=".6" />
      <path d={hills(344, 7, 170, 0)} fill={lit} stroke="#3f2a17" strokeWidth="2" />
      <path d={hills(388, 6, 130, 2)} fill={shade} opacity=".55" />
      <svg x="520" y="84" width="420" height="278" viewBox="6 -14 194 128"><ellipse cx="102" cy="105" rx="92" ry="8" fill="#33200f" opacity=".25" /><g filter={`url(#ink-vista-${slug})`}>{ART[slug]}</g></svg>
      <image href="/art/explorer.svg" x="352" y="228" width="140" height="150" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} className="mote" cx={300 + ((i * 137) % 640)} cy={60 + ((i * 89) % 270)} r={2 + (i % 3)} fill={mood.mote} opacity=".8" style={{ "--dx": `${mood.dx}px`, "--dy": `${mood.dy}px`, "--time": `${5 + (i % 5)}s`, "--wait": `${-(i % 7)}s` } as React.CSSProperties} />)}
    </svg>
  );
}
