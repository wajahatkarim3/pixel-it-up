import type { AnimState, CompiledAnimation, FrameMove } from "./types";

/**
 * How an icon decides what to play. Set as a class on the <svg>:
 *   pxu-auto          idle loops, hover plays on hover, active plays while pressed (default)
 *   pxu-play-<state>  that animation loops forever (hero grids, <img> files)
 *   (neither)         static base frame
 * Any ancestor with class `pxu-group` also triggers hover/active for pxu-auto icons inside it.
 */
export const playClass = (play: "auto" | AnimState) => (play === "auto" ? "pxu-auto" : `pxu-play-${play}`);

const pct = (v: number) => `${+v.toFixed(3)}%`;

/** Step keyframes for one property: `values[i]` holds for `ms[i]` (a stop only where the value changes). */
function keyframes(name: string, prop: string, values: string[], ms: number[], total: number): string {
  const stops: [number, string][] = [];
  let t = 0;
  values.forEach((v, i) => {
    if (stops.at(-1)?.[1] !== v) stops.push([(t / total) * 100, v]);
    t += ms[i]!;
  });
  const last = stops.at(-1)![1];
  return `@keyframes ${name}{${stops.map(([p, v]) => `${pct(p)}{${prop}:${v}}`).join("")}100%{${prop}:${last}}}`;
}

/**
 * CSS for an animated icon. Every drawn frame is a <g class="pxu-f pxu-<icon>-<frame>">, hidden by default
 * except base. Each state swaps frames with step-end keyframes. A moved frame (see `moves`) shows its source
 * frame while the <g class="pxu-m"> wrapper around the drawing is translated. Prefers-reduced-motion shows base only.
 */
export function buildCss(
  icon: string,
  frameIds: string[],
  anims: Partial<Record<AnimState, CompiledAnimation>>,
  moves: Record<string, FrameMove> = {},
): string {
  const p = `pxu-${icon}`;
  const cls = (f: string) => `${p}-${f}`;
  const hasMoves = Object.keys(moves).length > 0;
  const out: string[] = [`.${p} .pxu-f{opacity:0}.${p} .${cls("base")}{opacity:1}`];

  const triggers: Record<AnimState, (forced: boolean) => string[]> = {
    idle: (forced) => (forced ? [`.${p}.pxu-play-idle`] : [`.${p}.pxu-auto`]),
    hover: (forced) =>
      forced ? [`.${p}.pxu-play-hover`] : [`.${p}.pxu-auto:hover`, `.pxu-group:hover .${p}.pxu-auto`],
    active: (forced) =>
      forced ? [`.${p}.pxu-play-active`] : [`.${p}.pxu-auto:active`, `.pxu-group:active .${p}.pxu-auto`],
  };

  for (const state of ["idle", "hover", "active"] as const) {
    const a = anims[state];
    if (!a) continue;
    // Each slot shows one drawn frame, moved by (dx, dy) when the seq names a moved frame.
    const slots = a.seq.map(([f, ms]) => {
      const m = moves[f];
      return { shown: m ? m.from : f, dx: m ? m.dx : 0, dy: m ? m.dy : 0, ms };
    });
    const ms = slots.map((s) => s.ms);
    const used = new Set(slots.map((s) => s.shown));
    for (const f of used) out.push(keyframes(`${p}-${state}-${f}`, "opacity", slots.map((s) => (s.shown === f ? "1" : "0")), ms, a.total));
    const moving = slots.some((s) => s.dx || s.dy);
    if (moving)
      out.push(keyframes(`${p}-${state}-m`, "transform", slots.map((s) => (s.dx || s.dy ? `translate(${s.dx}px,${s.dy}px)` : "none")), ms, a.total));
    // Looping: auto and forced triggers play the same thing, so share one rule. Once-only: auto plays 1, forced loops.
    const passes = a.loop ? [[...triggers[state](false), ...triggers[state](true)]] : [triggers[state](false), triggers[state](true)];
    passes.forEach((selectors, i) => {
      const iter = a.loop || i === 1 ? "infinite" : "1";
      for (const f of frameIds) {
        const sel = selectors.map((s) => `${s} .${cls(f)}`).join(",");
        out.push(
          used.has(f)
            ? `${sel}{animation:${p}-${state}-${f} ${a.total}ms step-end ${iter} forwards}`
            : `${sel}{animation:none;opacity:0}`, // `none` stops an idle loop still running on this frame
        );
      }
      if (hasMoves) {
        const sel = selectors.map((s) => `${s} .pxu-m`).join(",");
        out.push(moving ? `${sel}{animation:${p}-${state}-m ${a.total}ms step-end ${iter} forwards}` : `${sel}{animation:none;transform:none}`);
      }
    });
  }
  out.push(
    `@media (prefers-reduced-motion:reduce){.${p} .pxu-f{animation:none!important;opacity:0!important}.${p} .${cls("base")}{opacity:1!important}` +
      (hasMoves ? `.${p} .pxu-m{animation:none!important;transform:none!important}` : "") +
      `}`,
  );
  return out.join("");
}
