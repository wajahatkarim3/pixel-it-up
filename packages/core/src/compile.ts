import { buildCss } from "./css";
import { frameGrid } from "./grid";
import { mergeRects, rectsToPath } from "./rects";
import {
  ANIM_STATES,
  DEFAULT_COLORS,
  ROLES,
  type CompiledAnimation,
  type CompiledIcon,
  type CompiledMode,
  type Grid,
  type Layer,
  type Mode,
  type Role,
} from "./types";
import { parseIcon } from "./validate";

/** Mono: ink + accent print as currentColor, shade at half opacity, highlight is dropped. */
const MONO_KEY: Record<Role, string | null> = { x: "ink", a: "ink", s: "soft", h: null };
const MONO_ORDER = ["ink", "soft"];

function keyed(g: Grid, mode: Mode): (string | null)[] {
  return mode === "mono" ? g.map((c) => (c ? MONO_KEY[c] : null)) : g.slice();
}

function layers(cells: (string | null)[], n: number, mode: Mode, colors: Record<Role, string>): Layer[] {
  const groups = mergeRects(cells, n);
  const order: string[] = mode === "mono" ? MONO_ORDER : [...ROLES];
  return order
    .filter((k) => groups.has(k))
    .map((key) => {
      const d = rectsToPath(groups.get(key)!);
      if (mode === "color") return { key, fill: colors[key as Role], d };
      return key === "soft" ? { key, fill: "currentColor", opacity: 0.5, d } : { key, fill: "currentColor", d };
    });
}

/** Validates an icon and compiles it into ready-to-emit layers for both modes. */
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
  const grids = new Map(frameIds.map((id) => [id, frameGrid(src, id)]));

  const compileMode = (mode: Mode): CompiledMode => {
    const keyedFrames = new Map([...grids].map(([id, g]) => [id, keyed(g, mode)]));
    const base = keyedFrames.get("base")!;
    const out: CompiledMode = { static: layers(base, n, mode, colors), shared: [], frames: {} };
    if (!animated) return out;
    const all = [...keyedFrames.values()];
    const shared = base.map((c, i) => (c != null && all.every((f) => f[i] === c) ? c : null));
    out.shared = layers(shared, n, mode, colors);
    for (const [id, cells] of keyedFrames) out.frames[id] = layers(cells.map((c, i) => (shared[i] == null ? c : null)), n, mode, colors);
    return out;
  };

  return {
    name: src.name,
    title: src.title ?? src.name.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" "),
    tags: src.tags,
    category: src.category,
    size: n,
    colors,
    animated,
    frameIds: animated ? frameIds : ["base"],
    animations,
    mono: compileMode("mono"),
    color: compileMode("color"),
    css: animated ? buildCss(src.name, frameIds, animations) : "",
  };
}
