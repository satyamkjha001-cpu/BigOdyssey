// How each land and each level wants to be shown. Data only: the rules are in game/presentation.
import type { Stage } from "@/content/curriculum";
import type { Mode, Scene } from "@/game/presentation/presentation";

/** What the screen is mainly for in each stage of a level. */
export const STAGE_MODES: Record<Stage, Mode> = { story: "cinematic", explore: "exploration", learn: "contextual-overlay", interact: "visualization", fill: "contextual-overlay", code: "integrated-coding", boss: "boss-battle" };

/** The thing in each land that holds the editor, and where it opens. */
export const LAND_SCENES: Record<string, Scene> = {
  "array-kingdom": { device: { kind: "table", name: "The surveyor's table", open: "Unroll the plans", line: "Mara clears her table. Orders written here are carried out along the whole row." }, editorPosition: "side", size: 55 },
  "search-desert": { device: { kind: "book", name: "The sphinx's codex", open: "Open the codex", line: "Nefru lays a heavy codex in the sand. What is written in it, the desert obeys." }, editorPosition: "overlay", size: 58 },
  "sorting-volcano": { device: { kind: "workstation", name: "The forge controls", open: "Take the controls", line: "Brakka wipes the soot off the controls. The machines wait for clear instructions." }, editorPosition: "side", size: 55 },
  "string-woods": { device: { kind: "book", name: "Olla's book of letters", open: "Open the book", line: "Olla drops an old book at your feet. Its letters rearrange themselves when you write." }, editorPosition: "overlay", size: 58 },
  "linked-list-riverlands": { device: { kind: "table", name: "The ferryman's chart", open: "Spread out the chart", line: "Tam spreads out his river chart. Draw a rule on it, and the water follows." }, editorPosition: "bottom", size: 58 },
  "stack-fortress": { device: { kind: "table", name: "The war table", open: "Step up to the war table", line: "Captain Hild steps aside. From this table, orders reach every tower of the fortress." }, editorPosition: "side", size: 55 },
  "queue-city": { device: { kind: "terminal", name: "The station terminal", open: "Log in to the terminal", line: "Ivo unlocks the station terminal. It runs the gates, and it takes only code." }, editorPosition: "bottom", size: 58 },
  "hash-harbour": { device: { kind: "terminal", name: "The harbour terminal", open: "Log in to the terminal", line: "The harbour master hands you the keys to the terminal. Every crane listens to it." }, editorPosition: "side", size: 55 },
  "recursion-mountains": { device: { kind: "computer", name: "The echo stone", open: "Wake the echo stone", line: "Yuki brushes snow off a carved stone. It repeats whatever it is told, again and again." }, editorPosition: "floating", size: 55 },
  "tree-kingdom": { device: { kind: "book", name: "The gardener's herbal", open: "Open the herbal", line: "The gardener opens her herbal. Trees have grown by its rules for centuries." }, editorPosition: "overlay", size: 58 },
  "trie-grove": { device: { kind: "book", name: "The book of names", open: "Open the book of names", line: "Fern opens the book of names. The grove grows a branch for every line in it." }, editorPosition: "side", size: 55 },
  "graph-empire": { device: { kind: "computer", name: "The bridge stone", open: "Wake the bridge stone", line: "The courier leads you to an ancient control stone. It once raised every bridge of the empire." }, editorPosition: "floating", size: 55 },
  "dynamic-programming-kingdom": { device: { kind: "table", name: "The archivist's desk", open: "Sit down at the desk", line: "The archivist offers you a chair. Whatever is worked out at this desk is never worked out twice." }, editorPosition: "side", size: 55 },
  "greedy-kingdom": { device: { kind: "terminal", name: "The counting machine", open: "Start the machine", line: "Dorin pulls a cloth off his counting machine. It does exactly what you tell it, and quickly." }, editorPosition: "bottom", size: 58 },
  "bit-lighthouse": { device: { kind: "workstation", name: "The lamp controls", open: "Take the controls", line: "Sela shows you the lamp controls. On or off, that is all they understand." }, editorPosition: "side", size: 55 },
  "complexity-citadel": { device: { kind: "computer", name: "The oldest computer", open: "Switch it on", line: "The last clerk pulls a lever, and a computer older than the Citadel starts to hum." }, editorPosition: "fullscreen", size: 55 },
};

/** Levels that need something else than their land. */
export const LEVEL_SCENES: Record<string, Partial<Scene>> = {
  "matching-gates": { editorPosition: "bottom", size: 58, device: { kind: "table", name: "The gatekeeper's plan", open: "Study the plan", line: "The plan of all gates hangs beside the lever that moves them. Your code decides if the lever may be pulled." } },
  "widest-banner": { editorPosition: "bottom", size: 58 },
  "next-watchtower": { editorPosition: "bottom", size: 58 },
  "cheapest-route": { editorPosition: "side", size: 55 },
  "ice-maze": { editorPosition: "side", size: 50 },
  "faded-letters": { editorPosition: "overlay", size: 58 },
  "moving-window": { editorPosition: "bottom", size: 58 },
  "scroll-of-halves": { editorPosition: "side", size: 55 },
};

export const sceneFor = (land: string, level: string): Scene => ({ ...LAND_SCENES[land], ...LEVEL_SCENES[level] });
