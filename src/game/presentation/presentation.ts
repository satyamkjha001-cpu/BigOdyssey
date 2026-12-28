// Decides what the screen shows: the world, the editor, the picture of the algorithm or a dialogue. Rules only, no drawing.

export type Mode = "cinematic" | "exploration" | "integrated-coding" | "visualization" | "boss-battle" | "contextual-overlay";
export type EditorPosition = "side" | "overlay" | "bottom" | "floating" | "fullscreen";
/** Where the camera is: over the whole land, near the place of the level, or right in front of it. */
export type Shot = "wide" | "near" | "close";
/** The thing in the story that holds the code editor. */
export type DeviceKind = "book" | "table" | "terminal" | "workstation" | "computer";

export interface PresentationConfig {
  mode: Mode;
  editorVisible: boolean;
  visualizerVisible: boolean;
  dialogueVisible: boolean;
  environmentVisible: boolean;
  editorPosition: EditorPosition;
  /** How much of the screen the editor takes, in percent. */
  size: number;
  shot: Shot;
}

/** What a level asks for. Lands give the defaults, and a level may change any of them. */
export type Scene = {
  device: { kind: DeviceKind; name: string; /** On the button that opens it. */ open: string; /** Said before it opens. */ line: string };
  editorPosition: EditorPosition;
  size: number;
};

/** What is going on: looking at the world, writing, watching the code run, reading why it failed, or enjoying the win. */
export type Phase = "world" | "working" | "running" | "trouble" | "won";
export type GameEvent = "open" | "close" | "run" | "fail" | "pass" | "watch";

/** Things that make no sense right now change nothing. */
export function after(phase: Phase, event: GameEvent): Phase {
  if (event === "run" || event === "watch") return "running";
  if (event === "open") return phase === "running" ? phase : "working";
  if (event === "close") return phase === "running" ? phase : "world";
  return event === "fail" ? "trouble" : "won";
}

export type Room = "phone" | "tablet" | "desktop";
/** A phone held sideways is wide, but far too low for two things at once. */
export const roomFor = (w: number, h: number): Room => (w < 700 || h < 500 ? "phone" : w < 1000 ? "tablet" : "desktop");
export const POSITIONS: Record<Room, EditorPosition[]> = { phone: ["fullscreen"], tablet: ["bottom", "fullscreen"], desktop: ["side", "bottom", "floating", "overlay", "fullscreen"] };
export const POSITION_NAMES: Record<EditorPosition, string> = { side: "Beside the world", bottom: "Along the bottom", floating: "Floating window", overlay: "Open book", fullscreen: "Whole screen" };
/** In front of a boss the editor may never lie over the fighters. */
export const BESIDE_BOSS: EditorPosition[] = ["side", "bottom"];
export function placesFor(room: Room, only?: EditorPosition[]): EditorPosition[] {
  const some = only ? POSITIONS[room].filter((p) => only.includes(p)) : [];
  return some.length ? some : POSITIONS[room];
}
/** The wish if there is room for it, and otherwise the first arrangement that fits. */
export function fitPosition(wish: EditorPosition, room: Room, only?: EditorPosition[]): EditorPosition { const all = placesFor(room, only); return all.includes(wish) ? wish : all[0]; }

export const SMALLEST = 35, LARGEST = 75;
export const fitSize = (size: number) => Math.round(Math.min(LARGEST, Math.max(SMALLEST, Number.isFinite(size) ? size : 55)));

/** The whole picture for one moment of a coding scene. */
export function present({ scene, phase, room, wish, size, boss, only }: { scene: Scene; phase: Phase; room: Room; /** The arrangement the player chose last. */ wish?: EditorPosition | null; size?: number | null; boss?: boolean; /** The arrangements that make sense here. */ only?: EditorPosition[] }): PresentationConfig {
  const editorPosition = fitPosition(wish ?? scene.editorPosition, room, only), writing = phase === "working" || phase === "trouble";
  return {
    mode: phase === "running" ? "visualization" : boss ? "boss-battle" : writing ? "integrated-coding" : "cinematic",
    editorVisible: writing, visualizerVisible: phase === "running", dialogueVisible: phase === "world" || phase === "trouble",
    environmentVisible: !writing || editorPosition !== "fullscreen",
    editorPosition, size: fitSize(size ?? scene.size), shot: phase === "world" ? "near" : "close",
  };
}
