/**
 * Palette roles (same keys as the heysole.app sprites). Every pixel is one of these, or `.` for empty.
 * `e` (eye) and `p` (blush) are the face: drawn as body `b` unless the face is turned on.
 */
export const ROLES = ["o", "b", "h", "s", "a", "w", "k", "e", "p"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAMES: Record<Role, string> = {
  o: "outline",
  b: "body",
  h: "highlight",
  s: "shade",
  a: "accent",
  w: "white",
  k: "detail",
  e: "eye",
  p: "blush",
};

/** Face roles: only shown with the face variant. */
export const FACE_ROLES: readonly Role[] = ["e", "p"];

/** Default colors for color mode when an icon doesn't set its own. */
export const DEFAULT_COLORS: Record<Role, string> = {
  o: "#2A2438",
  b: "#C9C6D6",
  h: "#FFFFFF",
  s: "#9A96AE",
  a: "#FF4D6D",
  w: "#FFFFFF",
  k: "#2A2438",
  e: "#1F1A2E",
  p: "#FF9FB5",
};

/**
 * Mono mode: one color (currentColor) at different strengths, like a duotone.
 * null = not drawn. Order = paint order.
 */
export const MONO_TONES: { key: string; opacity: number; roles: Role[] }[] = [
  { key: "body", opacity: 0.22, roles: ["b", "h", "w"] },
  { key: "shade", opacity: 0.45, roles: ["s"] },
  { key: "accent", opacity: 0.75, roles: ["a"] },
  { key: "ink", opacity: 1, roles: ["o", "k"] },
];

export const ANIM_STATES = ["idle", "hover", "active"] as const;
export type AnimState = (typeof ANIM_STATES)[number];

export const SIZES = [16] as const;

/** A frame derived from another frame: start from `from`, move by `shift`, then replace `rows`. Or a full `grid`. */
export interface FrameDef {
  from?: string;
  shift?: [number, number];
  rows?: Record<string, string>;
  grid?: string[];
}

/** A sequence of [frameId, milliseconds]. `loop` defaults to true for idle/hover, false for active. */
export interface AnimationDef {
  seq: [string, number][];
  loop?: boolean;
}

/** One icon as written in icons/<name>.json. */
export interface IconSource {
  $schema?: string;
  name: string;
  title?: string;
  tags: string[];
  category: string;
  size: number;
  colors?: Partial<Record<Role, string>>;
  base: string[];
  frames?: Record<string, FrameDef>;
  animations?: Partial<Record<AnimState, AnimationDef>>;
}

/** mono: one color via currentColor. color: each role has its own color. */
export type Mode = "mono" | "color";
export const MODES: readonly Mode[] = ["mono", "color"];

/** Row-major cells, length size*size. */
export type Grid = (Role | null)[];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One `<path>`: all pixels sharing a fill. */
export interface Layer {
  /** Fill group: "ink" | "soft" in mono mode, a role in color mode. */
  key: string;
  fill: string;
  opacity?: number;
  d: string;
}

/** Layers for one look. Animated icons split pixels into `shared` (same in every frame) plus a diff per frame. */
export interface LayerSet {
  /** The base frame, complete. Used for static output and reduced motion. */
  static: Layer[];
  /** Animated icons only: pixels identical in every frame. */
  shared: Layer[];
  /** Animated icons only: each drawn frame minus `shared` (moved frames reuse their source). Always includes "base". */
  frames: Record<string, Layer[]>;
}

export interface CompiledMode extends LayerSet {
  /** Face overlay (eyes, blush), painted on top of the body when the face variant is on. Empty if the icon has no face. */
  face: LayerSet;
}

/** A frame drawn as another frame moved by (dx, dy) grid cells: CSS moves the drawing instead of storing a copy. */
export interface FrameMove {
  from: string;
  dx: number;
  dy: number;
}

export interface CompiledAnimation {
  seq: [string, number][];
  loop: boolean;
  total: number;
}

export interface CompiledIcon {
  name: string;
  title: string;
  tags: string[];
  category: string;
  size: number;
  colors: Record<Role, string>;
  animated: boolean;
  /** Has eye/blush pixels, so the face variant does something. */
  hasFace: boolean;
  /** "base" first, then every frame an animation uses, in first-use order. */
  frameIds: string[];
  /** Frames that are another frame moved whole (hops, wiggles, fly-throughs). They have no layers of their own. */
  moves: Record<string, FrameMove>;
  /** Frames with their own layers: frameIds without the moves. */
  drawnFrames: string[];
  animations: Partial<Record<AnimState, CompiledAnimation>>;
  mono: CompiledMode;
  color: CompiledMode;
  /** Animation CSS, scoped to `.pxu-<name>`. Empty for static icons. */
  css: string;
}
