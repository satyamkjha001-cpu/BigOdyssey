// Draws the treasure map: `node scripts/draw-map.mjs <folder>` writes map-wide.svg and map-tall.svg there,
// and the places and trails to src/game/world/map.json. The game shows the drawings as public/art/map-*.webp.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const LANDS = ["array-kingdom", "search-desert", "sorting-volcano", "string-woods", "linked-list-riverlands", "stack-fortress", "queue-city", "hash-harbour", "recursion-mountains", "tree-kingdom", "trie-grove", "graph-empire", "dynamic-programming-kingdom", "greedy-kingdom", "bit-lighthouse", "complexity-citadel"];
const WIDE = [[210, 965], [465, 1000], [715, 965], [985, 990], [1040, 765], [780, 745], [510, 775], [225, 740], [205, 510], [450, 540], [700, 510], [975, 545], [1020, 320], [745, 300], [480, 320], [225, 300]];
const TALL = Array.from({ length: 16 }, (_, i) => { const r = i >> 1, left = r % 2 === i % 2; return [left ? 205 : 545, 430 + r * 345 + (i % 2) * 55]; });
const CHARTS = {
  wide: { w: 1400, h: 1180, spots: WIDE, land: [58, 178, 1200, 1128], river: [[330, 420], [345, 610], [600, 650], [880, 640], [1210, 655]], keep: [116, 88] },
  tall: { w: 750, h: 3130, spots: TALL, land: [34, 250, 716, 3080], river: [[380, 1250], [360, 1390], [200, 1440], [20, 1420]], keep: [140, 108] },
};

const INK = "#3f2a17";
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const between = (a, b) => a + (b - a) * rnd();
const f = (n) => Math.round(n * 10) / 10;
const path = (d, fill = "none", w = 1.6, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const poly = (pts, close = true) => pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("") + (close ? "z" : "");

/** A smooth curve through points, as one cubic for each leg. */
function legs(p) {
  return p.slice(1).map((b, i) => {
    const a = p[i], z = p[i - 1] ?? a, c = p[i + 2] ?? b, k = 0.2;
    return { a, b, c1: [a[0] + (b[0] - z[0]) * k, a[1] + (b[1] - z[1]) * k], c2: [b[0] - (c[0] - a[0]) * k, b[1] - (c[1] - a[1]) * k] };
  });
}
const legPath = ({ a, b, c1, c2 }) => `M${a.map(f)}C${c1.map(f)} ${c2.map(f)} ${b.map(f)}`;
const along = ({ a, b, c1, c2 }, t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * c1[i] + 3 * (1 - t) * t * t * c2[i] + t ** 3 * b[i]);

function coast([x0, y0, x1, y1]) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2, n = Math.round((rx + ry) / 2.6);
  const waves = Array.from({ length: 9 }, (_, i) => [3 + i * 4 + Math.floor(between(0, 3)), between(0, 6.28), 27 / (1 + i * 0.6)]);
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 0.36;
    const wobble = waves.reduce((sum, [k, ph, a]) => sum + Math.sin(t * k + ph) * a, 0) * 0.62 + between(-2.5, 2.5) + 4;
    return [cx + Math.sign(c) * Math.abs(c) ** e * rx + c * wobble, cy + Math.sign(s) * Math.abs(s) ** e * ry + s * wobble];
  });
}
const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) r = !r; } return r; };

// ---- things that stand on the land. Each is drawn from its foot upwards. ----
const mountain = (snow, body = "#c9ab7d", shade = "#8d6f4d") => (x, y, s = between(30, 54)) => {
  const h = s * between(1.15, 1.5), top = [x + between(-4, 4), y - h], L = [x - s, y], R = [x + s * 0.95, y];
  const j = (a, b, t, d) => [a[0] + (b[0] - a[0]) * t + d, a[1] + (b[1] - a[1]) * t + d * 0.6];
  const left = [L, j(L, top, 0.3, -3), j(L, top, 0.55, 3), j(L, top, 0.8, -2), top], right = [top, j(top, R, 0.22, 3), j(top, R, 0.45, -3), j(top, R, 0.7, 3), R];
  const ridge = [top, [x + s * 0.12, y - h * 0.66], [x - s * 0.03, y - h * 0.4], [x + s * 0.2, y]];
  let o = path(poly([...left, ...right.slice(1)]), body, 1.8) + `<path d="${poly([...right, ...ridge.slice().reverse()])}" fill="${shade}" opacity=".75"/>`;
  if (snow) o += `<path d="${poly([j(L, top, 0.7, 0), top, j(top, R, 0.3, 0), [x + s * 0.12, y - h * 0.74], [x + s * 0.02, y - h * 0.6], [x - s * 0.12, y - h * 0.76]])}" fill="#fbf6ea"/>`;
  for (let i = 1; i < 6; i++) { const a = j(top, R, i / 6.4, 0); o += path(`M${f(a[0])} ${f(a[1])}l${f(-s * 0.13)} ${f(h * 0.17)}`, "none", 0.9); }
  return o + path(poly(ridge, false), "none", 1.1) + path(poly([...left, ...right.slice(1)], false), "none", 1.8);
};
const pine = (tone = "#6f8f4e", dark = "#4c6b39") => (x, y, s = between(9, 14)) => path(`M${f(x)} ${f(y)}v${f(-s * 0.5)}`, "none", 2) + path(`M${f(x - s * 0.62)} ${f(y - s * 0.4)}L${f(x - s * 0.2)} ${f(y - s * 1.2)}h${f(-s * 0.2)}L${f(x)} ${f(y - s * 2.3)}L${f(x + s * 0.4)} ${f(y - s * 1.2)}h${f(-s * 0.2)}L${f(x + s * 0.62)} ${f(y - s * 0.4)}z`, tone, 1.2) + `<path d="M${f(x)} ${f(y - s * 2.2)}L${f(x + s * 0.55)} ${f(y - s * 0.45)}H${f(x + s * 0.08)}z" fill="${dark}" opacity=".7"/>`;
const oak = (tone = "#86a557", dark = "#587a3b") => (x, y, s = between(10, 16)) => path(`M${f(x)} ${f(y)}v${f(-s)}`, "none", 2.6) + path(`M${f(x - s * 0.9)} ${f(y - s * 0.9)}c${f(-s * 0.5)} ${f(-s * 0.7)} ${f(s * 0.1)} ${f(-s * 1.1)} ${f(s * 0.4)} ${f(-s * 0.9)}c${f(s * 0.2)} ${f(-s * 0.7)} ${f(s * 1.1)} ${f(-s * 0.6)} ${f(s * 1.1)} 0c${f(s * 0.7)} 0 ${f(s * 0.7)} ${f(s * 0.9)} ${f(s * 0.2)} ${f(s * 0.95)}c${f(-s * 0.5)} ${f(s * 0.3)} ${f(-s * 1.3)} ${f(s * 0.3)} ${f(-s * 1.7)} ${f(-s * 0.05)}z`, tone, 1.3) + `<path d="M${f(x + s * 0.3)} ${f(y - s * 2)}c${f(s * 0.9)} ${f(s * 0.1)} ${f(s * 0.8)} ${f(s * 1.2)} ${f(-s * 0.2)} ${f(s * 1.2)}c${f(s * 0.5)} ${f(-s * 0.3)} ${f(s * 0.5)} ${f(-s * 0.9)} ${f(s * 0.2)} ${f(-s * 1.2)}z" fill="${dark}" opacity=".75"/>`;
const hill = (tone) => (x, y, s = between(18, 34)) => path(`M${f(x - s)} ${f(y)}c${f(s * 0.4)} ${f(-s * 0.75)} ${f(s * 1.4)} ${f(-s * 0.85)} ${f(s * 2)} 0`, tone, 1.4) + path(`M${f(x + s * 0.35)} ${f(y - s * 0.45)}l${f(s * 0.12)} ${f(s * 0.22)}m${f(s * 0.12)} ${f(-s * 0.1)}l${f(s * 0.1)} ${f(s * 0.16)}`, "none", 0.9);
const dune = (x, y, s = between(22, 42)) => path(`M${f(x - s)} ${f(y)}c${f(s * 0.5)} ${f(-s * 0.1)} ${f(s * 0.8)} ${f(-s * 0.55)} ${f(s * 1.1)} ${f(-s * 0.5)}c${f(s * 0.1)} ${f(s * 0.3)} ${f(s * 0.5)} ${f(s * 0.45)} ${f(s * 0.9)} ${f(s * 0.5)}`, "#edcd86", 1.4) + path(`M${f(x + s * 0.1)} ${f(y - s * 0.48)}c0 ${f(s * 0.2)} ${f(-s * 0.1)} ${f(s * 0.3)} ${f(-s * 0.3)} ${f(s * 0.46)}`, "none", 0.9);
const palm = (x, y, s = between(16, 22)) => path(`M${f(x)} ${f(y)}q${f(s * 0.2)} ${f(-s * 0.7)} ${f(-s * 0.05)} ${f(-s * 1.4)}`, "none", 2.6) + [-1, -0.4, 0.4, 1].map((k) => path(`M${f(x - s * 0.05)} ${f(y - s * 1.4)}q${f(k * s * 0.4)} ${f(-s * 0.45)} ${f(k * s * 0.8)} ${f(s * 0.1)}q${f(-k * s * 0.4)} ${f(-s * 0.12)} ${f(-k * s * 0.8)} ${f(-s * 0.1)}`, "#6f8f4e", 1)).join("");
const house = (x, y, s = between(9, 13)) => path(`M${f(x - s)} ${f(y)}v${f(-s)}h${f(s * 2)}v${f(s)}z`, "#f0dcae", 1.3) + path(`M${f(x - s * 1.25)} ${f(y - s)}L${f(x - s * 0.6)} ${f(y - s * 1.9)}H${f(x + s * 0.7)}L${f(x + s * 1.25)} ${f(y - s)}z`, "#ad4b33", 1.3) + path(`M${f(x - s * 0.2)} ${f(y)}v${f(-s * 0.55)}h${f(s * 0.4)}v${f(s * 0.55)}`, "#5a3a1f", 0.8);
const rock = (x, y, s = between(7, 13)) => path(`M${f(x - s)} ${f(y)}l${f(s * 0.3)} ${f(-s * 0.8)}l${f(s * 0.7)} ${f(-s * 0.35)}l${f(s * 0.7)} ${f(s * 0.5)}l${f(s * 0.3)} ${f(s * 0.65)}z`, "#b9ab92", 1.3) + path(`M${f(x)} ${f(y - s * 1.1)}l${f(s * 0.15)} ${f(s * 0.7)}`, "none", 0.9);
const reeds = (x, y, s = between(8, 12)) => [-0.5, 0, 0.5].map((k) => path(`M${f(x + k * s)} ${f(y)}q${f(k * 3)} ${f(-s * 0.8)} ${f(k * s * 0.8)} ${f(-s * 1.5)}`, "none", 1.4)).join("");
const column = (x, y, s = between(12, 20)) => path(`M${f(x - s * 0.25)} ${f(y)}v${f(-s * 1.4)}l${f(s * 0.2)} ${f(s * 0.15)}l${f(s * 0.3)} ${f(-s * 0.2)}V${f(y)}z`, "#e2d6bb", 1.3) + path(`M${f(x)} ${f(y - s * 1.1)}V${f(y)}`, "none", 0.8);

const P = pine(), O = oak(), G = hill("#c5cb85"), S = mountain(true), B = mountain(false);
const BIOME = {
  "array-kingdom": ["#b9c96f", [house, G, O, G], 31], "search-desert": ["#eccb7c", [dune, dune, palm, dune], 34],
  "sorting-volcano": ["#c58a63", [mountain(false, "#a8705a", "#6d3f36"), rock, mountain(false, "#a8705a", "#6d3f36")], 34], "string-woods": ["#93ad62", [P, P, P, O], 16],
  "linked-list-riverlands": ["#b5cf96", [reeds, O, G, reeds], 27], "stack-fortress": ["#d2c096", [rock, column, G, B], 33],
  "queue-city": ["#e0c98f", [house, house, O], 27], "hash-harbour": ["#d8c58f", [house, rock, G], 31],
  "recursion-mountains": ["#cfcdb6", [S, S, P, S], 33], "tree-kingdom": ["#8fae5c", [O, O, O, P], 19],
  "trie-grove": ["#9fb469", [oak("#a3b35c", "#71813a"), O], 20], "graph-empire": ["#e2bd90", [house, G, B, G], 33],
  "dynamic-programming-kingdom": ["#d9b6a6", [column, oak("#c98f8f", "#955c62"), G], 30], "greedy-kingdom": ["#e6cd76", [hill("#e3c765"), hill("#e3c765"), O], 30],
  "bit-lighthouse": ["#bccdb0", [rock, P, G], 30], "complexity-citadel": ["#c3b7c4", [mountain(true, "#b7a6b6", "#76647f"), mountain(true, "#b7a6b6", "#76647f"), rock], 33],
};

// ---- the sea and the frame ----
const compass = (x, y, r) => {
  const star = (R, q, turn, a, b) => [0, 1, 2, 3].map((i) => { const t = turn + (i * Math.PI) / 2, p = (d, u) => [x + Math.sin(u) * d, y - Math.cos(u) * d]; return path(poly([[x, y], p(q, t - Math.PI / 4), p(R, t)]), a, 1.1) + path(poly([[x, y], p(q, t + Math.PI / 4), p(R, t)]), b, 1.1); }).join("");
  return `<circle cx="${x}" cy="${y}" r="${r * 0.72}" fill="#ecd7a4" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="none" stroke="${INK}"/>${star(r * 0.8, r * 0.2, Math.PI / 4, "#d9b569", "#8a6330")}${star(r, r * 0.24, 0, "#f3e2b5", "#6b4522")}<circle cx="${x}" cy="${y}" r="${r * 0.1}" fill="#a62c1a" stroke="${INK}"/><text x="${x}" y="${y - r - 6}" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="${r * 0.3}" fill="${INK}">N</text>`;
};
const ship = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-34 0h70c-4 16-14 22-22 22h-32c-9 0-14-8-16-22z", "#8a5a30")}${path("M-12 0v-52M14 0v-60", "none", 2.4)}${path("M-12-50c18 4 18 24 0 34c-12-10-12-24 0-34zM14-58c20 5 20 28 0 40c-13-12-13-28 0-40z", "#f7ecd0")}${path("M14-60l14 5l-14 5z", "#a62c1a")}${path("M-46 24q8-6 16 0t16 0t16 0t16 0t16 0", "none", 1.2)}</g>`;
const serpent = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-52 8c0-22 22-22 22 0M-22 8c0-30 28-30 28 0M14 8c0-40 6-56 22-58c14 0 20 10 12 16l-16-2c-6 8-2 24-2 44", "#6d9a86", 2)}${path("M34-50l-4-9 9 6 3-9 4 10", "#a62c1a", 1.2)}<circle cx="41" cy="-43" r="2" fill="${INK}"/>${path("M-62 12q8-6 16 0t16 0t16 0t16 0t16 0t16 0t16 0", "none", 1.2)}</g>`;
const kraken = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${path("M-20 0c-26 6-34-10-24-22M20 0c26 6 34-10 24-22M-10 4c-10 22-30 20-32 6M10 4c10 22 30 20 32 6", "none", 7)}<g stroke="#a8757a">${["M-20 0c-26 6-34-10-24-22M20 0c26 6 34-10 24-22M-10 4c-10 22-30 20-32 6M10 4c10 22 30 20 32 6"].map((d) => `<path d="${d}" fill="none" stroke-width="4" stroke-linecap="round"/>`).join("")}</g>${path("M-22 6c-6-46 4-58 22-58s28 12 22 58c-14 8-30 8-44 0z", "#a8757a", 1.8)}<circle cx="-8" cy="-14" r="5" fill="#f7ecd0" stroke="${INK}"/><circle cx="8" cy="-14" r="5" fill="#f7ecd0" stroke="${INK}"/><circle cx="-8" cy="-13" r="2" fill="${INK}"/><circle cx="8" cy="-13" r="2" fill="${INK}"/></g>`;
const isle = (x, y, s) => `<ellipse cx="${x}" cy="${y}" rx="${s * 1.7}" ry="${s * 0.62}" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/>` + path(`M${x - s * 1.4} ${y}q${s * 0.4} ${-s * 0.6} ${s * 1.3} ${-s * 0.5}t${s * 1.5} ${s * 0.5}q${-s * 1.2} ${s * 0.6} ${-s * 2.8} 0z`, "#c5cb85", 1.6) + S(x - s * 0.2, y - s * 0.1, s * 0.6) + P(x + s * 0.8, y, s * 0.24);
const ribbon = (x, y, w, h) => path(`M${x - w / 2 - 70} ${y + 26}l28 ${h / 2}l-28 ${h / 2}h96v${-h}z`, "#c69c5b", 2) + path(`M${x + w / 2 + 70} ${y + 26}l-28 ${h / 2}l28 ${h / 2}h-96v${-h}z`, "#c69c5b", 2) + path(`M${x - w / 2} ${y + h}l26 26v-26zM${x + w / 2} ${y + h}l-26 26v-26z`, "#7c572c", 2) + path(`M${x - w / 2} ${y}q${w / 2} -18 ${w} 0v${h}q${-w / 2} -18 ${-w} 0z`, "#f2dfae", 2.4) + path(`M${x - w / 2 + 9} ${y + 9}q${w / 2 - 9} -17 ${w - 18} 0M${x - w / 2 + 9} ${y + h - 10}q${w / 2 - 9} -17 ${w - 18} 0`, "none", 1);

function draw(name) {
  seed = name === "wide" ? 11 : 23;
  const c = CHARTS[name], { w, h, spots } = c, shore = coast(c.land), d = poly(shore), trail = legs(spots), river = legs(c.river);
  const marks = trail.flatMap((l) => Array.from({ length: 24 }, (_, i) => along(l, i / 23))), wet = river.flatMap((l) => Array.from({ length: 24 }, (_, i) => along(l, i / 23)));
  const free = (x, y, r) => spots.every(([a, b]) => ((x - a) / c.keep[0]) ** 2 + ((y - b - 8) / (c.keep[1])) ** 2 > 1) && marks.every(([a, b]) => Math.hypot(x - a, y - b + 6) > 12 + r * 0.3) && wet.every(([a, b]) => Math.hypot(x - a, y - b) > 12 + r * 0.3);
  const things = [], put = [];
  for (let i = 0; i < 26000; i++) {
    const x = between(c.land[0], c.land[2]), y = between(c.land[1], c.land[3]);
    let k = 0; spots.forEach(([a, b], n) => { if (Math.hypot(a - x, (b - y) * 1.1) < Math.hypot(spots[k][0] - x, (spots[k][1] - y) * 1.1)) k = n; });
    const [, kinds, gap] = BIOME[LANDS[k]];
    if (!free(x, y, gap) || [[-gap * 0.7, 0], [gap * 0.7, 0], [0, -gap], [0, 8]].some(([a, b]) => !inside(shore, x + a, y + b)) || put.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.35) < (q.gap + gap) / 2)) continue;
    put.push({ x, y, gap }); things.push([y, kinds[Math.floor(rnd() * kinds.length)](x, y)]);
  }
  const waves = Array.from({ length: name === "wide" ? 150 : 90 }, () => [between(30, w - 40), between(30, h - 30)]).filter(([x, y]) => !inside(shore, x, y) && !inside(shore, x + 26, y) && !inside(shore, x - 30, y) && !inside(shore, x, y + 24) && !inside(shore, x, y - 24)).map(([x, y]) => path(`M${f(x)} ${f(y)}q5-5 10 0t10 0`, "none", 1.1, 'opacity=".45"')).join("");
  const patches = spots.map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${name === "wide" ? 185 : 235}" ry="${name === "wide" ? 165 : 215}" fill="${BIOME[LANDS[i]][0]}"/>`).join("");
  const corner = `M0 74V14Q0 0 14 0H74M12 60c0-26 6-44 48-48M20 52c10-2 16-8 14-16s-12-6-12 0 8 8 14 2`;
  const extras = name === "wide" ? compass(1290, 190, 62) + ship(1288, 420, 1.15) + kraken(1290, 640, 1) + isle(1268, 800, 34) + isle(1335, 850, 22) + serpent(120, 130, 0.95) + ribbon(630, 46, 620, 108) : ribbon(375, 62, 470, 124) + compass(660, 246, 34);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="34"/></filter>
<filter id="wash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="4" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .28  0 0 0 0 .12  1.5 0 0 0 -.62"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .05  0 .5 0 0 -.17"/></filter>
<filter id="pool" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .007" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .24  0 0 0 0 .5  0 0 0 0 .53  0 1.6 0 0 -.55"/></filter>
<filter id="hand" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3.4"/></filter>
<clipPath id="land"><path d="${d}"/></clipPath>
<radialGradient id="edge" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#6b431c" stop-opacity="0"/><stop offset="1" stop-color="#5a3412" stop-opacity=".55"/></radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="#dfd2a8"/><rect width="${w}" height="${h}" fill="#a9c9bf" opacity=".62"/><rect width="${w}" height="${h}" filter="url(#pool)"/>${waves}
<g filter="url(#hand)" fill="none" stroke-linejoin="round">${[[58, "#7fb0ac", 0.35], [44, "#7fb0ac", 0.5], [30, INK, 0.28], [28.4, "#8fbbb4", 1], [18, INK, 0.4], [16.4, "#9cc3b9", 1], [8, INK, 0.6], [6, "#b9d3c2", 1]].map(([s, col, o]) => `<path d="${d}" stroke="${col}" stroke-width="${s}" opacity="${o}"/>`).join("")}<path d="${d}" fill="#e6d49c" stroke="${INK}" stroke-width="3"/></g>
<g clip-path="url(#land)"><g filter="url(#soft)" opacity=".72">${patches}</g></g>
<g clip-path="url(#land)"><g filter="url(#hand)" fill="none" stroke-linecap="round">${river.map((l) => `<path d="${legPath(l)}" stroke="${INK}" stroke-width="13"/>`).join("")}${river.map((l) => `<path d="${legPath(l)}" stroke="#8fbbb4" stroke-width="9.5"/>`).join("")}</g></g>
<g filter="url(#hand)">${things.sort((a, b) => a[0] - b[0]).map((t) => t[1]).join("")}${extras}</g>
<rect width="${w}" height="${h}" filter="url(#wash)" opacity=".5"/><rect width="${w}" height="${h}" filter="url(#grain)" opacity=".5"/><rect width="${w}" height="${h}" fill="url(#edge)"/>
<g fill="none" stroke="#5b3a1c"><rect x="12" y="12" width="${w - 24}" height="${h - 24}" stroke-width="7"/><rect x="22" y="22" width="${w - 44}" height="${h - 44}" stroke-width="1.6"/>${[[16, 16, 1, 1], [w - 16, 16, -1, 1], [16, h - 16, 1, -1], [w - 16, h - 16, -1, -1]].map(([x, y, a, b]) => `<path d="${corner}" transform="translate(${x} ${y}) scale(${a} ${b})" stroke-width="5" stroke-linecap="round"/>`).join("")}</g>
</svg>`;
  return { svg, data: { w, h, spots: Object.fromEntries(LANDS.map((s, i) => [s, spots[i]])), legs: trail.map(legPath) } };
}

const out = Object.fromEntries(Object.keys(CHARTS).map((n) => [n, draw(n)]));
for (const [n, { svg }] of Object.entries(out)) writeFileSync(join(process.argv[2], `map-${n}.svg`), svg);
writeFileSync(new URL("../src/game/world/map.json", import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(out).map(([n, { data }]) => [n, data])), null, 1) + "\n");
