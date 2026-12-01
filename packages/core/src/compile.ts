import { buildCss } from "./css";
import { frameGrid, withoutFace } from "./grid";
import { mergeRects, rectsToPath } from "./rects";
import {
  ANIM_STATES,
  DEFAULT_COLORS,
  FACE_ROLES,
  MONO_TONES,
  ROLES,
  type CompiledAnimation,
  type CompiledIcon,
  type CompiledMode,
  type Grid,
  type Layer,
  type LayerSet,
  type Mode,
  type Role,
} from "./types";
import { parseIcon } from "./validate";

type Cells = (string | null)[];

const MONO_KEY = new Map<Role, string>(MONO_TONES.flatMap((t) => t.roles.map((r) => [r, t.key] as [Role, string])));
const MONO_OPACITY = new Map(MONO_TONES.map((t) => [t.key, t.opacity]));
const isFace = (r: Role) => FACE_ROLES.includes(r);

/** Body pixels (run on a grid already passed through withoutFace). Mono maps roles to tones; highlight/white are dropped. */
export function bodyKey(r: Role | null, mode: Mode): string | null {
  if (r == null) return null;
  return mode === "color" ? r : (MONO_KEY.get(r) ?? null);
}

/** Face overlay pixels: eyes always; blush only in color mode. */
export function faceKey(r: Role | null, mode: Mode): string | null {
  if (r == null || !isFace(r)) return null;
  if (mode === "color") return r;
  return r === "e" ? "ink" : null;
}

function layers(cells: Cells, n: number, mode: Mode, colors: Record<Role, string>): Layer[] {
  const groups = mergeRects(cells, n);
  const order: string[] = mode === "mono" ? MONO_TONES.map((t) => t.key) : [...ROLES];
  return order
    .filter((k) => groups.has(k))
    .map((key) => {
      const d = rectsToPath(groups.get(key)!);
      if (mode === "color") return { key, fill: colors[key as Role], d };
      const opacity = MONO_OPACITY.get(key)!;
      return opacity < 1 ? { key, fill: "currentColor", opacity, d } : { key, fill: "currentColor", d };
    });
}

/** Static layers, plus (if animated) the pixels shared by every frame and each frame's remainder. */
function layerSet(frames: Map<string, Cells>, animated: boolean, n: number, mode: Mode, colors: Record<Role, string>): LayerSet {
  const base = frames.get("base")!;
  const out: LayerSet = { static: layers(base, n, mode, colors), shared: [], frames: {} };
  if (!animated) return out;
  const all = [...frames.values()];
  const shared = base.map((c, i) => (c != null && all.every((f) => f[i] === c) ? c : null));
  out.shared = layers(shared, n, mode, colors);
  for (const [id, cells] of frames) out.frames[id] = layers(cells.map((c, i) => (shared[i] == null ? c : null)), n, mode, colors);
  return out;
}

/** Validates an icon and compiles it into ready-to-emit layers for mono and color, with and without face. */
export function compileIcon(input: unknown): CompiledIcon {
  const src = parseIcon(input);
  const n = src.size;
  const colors = { ...DEFAULT_COLORS, ...src.colors } as Record<Role, string>;

  const animations: Partial<Record<(typeof ANIM_STATES)[number], CompiledAnimation>> = {};
  const frameIds = ["base"];
  for (const state of ANIM_STATES) {
    const a = src.animations?.[state];
    if (!a) continue;
    animations[state] = {
      seq: a.seq.map(([f, ms]) => [f, ms] as [string, number]),
      loop: a.loop ?? state !== "active",
      total: a.seq.reduce((t, [, ms]) => t + ms, 0),
    };
    for (const [f] of a.seq) if (!frameIds.includes(f)) frameIds.push(f);
  }
  const animated = Object.keys(animations).length > 0;
  const grids = new Map<string, Grid>(frameIds.map((id) => [id, frameGrid(src, id)]));
  const hasFace = [...grids.values()].some((g) => g.some((c) => c != null && isFace(c)));

  const compileMode = (mode: Mode): CompiledMode => {
    const body = new Map([...grids].map(([id, g]) => [id, withoutFace(g, n).map((c) => bodyKey(c, mode))]));
    const face = new Map([...grids].map(([id, g]) => [id, g.map((c) => faceKey(c, mode))]));
    return {
      ...layerSet(body, animated, n, mode, colors),
      face: hasFace ? layerSet(face, animated, n, mode, colors) : { static: [], shared: [], frames: {} },
    };
  };

  return {
    name: src.name,
    title: src.title ?? src.name.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" "),
    tags: src.tags,
    category: src.category,
    size: n,
    colors,
    animated,
    hasFace,
    frameIds: animated ? frameIds : ["base"],
    animations,
    mono: compileMode("mono"),
    color: compileMode("color"),
    css: animated ? buildCss(src.name, frameIds, animations) : "",
  };
}
