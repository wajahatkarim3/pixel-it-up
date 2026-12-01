/** Palette roles. Every pixel in an icon grid is one of these, or `.` for empty. */
export const ROLES = ["x", "a", "s", "h"] as const;
export type Role = (typeof ROLES)[number];

/** x = ink (main shape), a = accent, s = secondary/shade, h = highlight. */
export const ROLE_NAMES: Record<Role, string> = { x: "ink", a: "accent", s: "shade", h: "highlight" };

/** Default colors for color mode when an icon doesn't set its own. */
export const DEFAULT_COLORS: Record<Role, string> = {
  x: "#1F1A2E",
  a: "#FF4D6D",
  s: "#9AA0B4",
  h: "#FFFFFF",
};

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

export interface CompiledMode {
  /** The base frame, complete. Used for static output and reduced motion. */
  static: Layer[];
  /** Animated icons only: pixels identical in every frame. */
  shared: Layer[];
  /** Animated icons only: each frame minus `shared`. Always includes "base". */
  frames: Record<string, Layer[]>;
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
  /** "base" first, then every frame an animation uses, in first-use order. */
  frameIds: string[];
  animations: Partial<Record<AnimState, CompiledAnimation>>;
  mono: CompiledMode;
  color: CompiledMode;
  /** Animation CSS, scoped to `.pxu-<name>`. Empty for static icons. */
  css: string;
}
