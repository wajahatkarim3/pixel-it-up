import type { AnimState, CompiledAnimation } from "./types";

/**
 * How an icon decides what to play. Set as a class on the <svg>:
 *   pxu-auto          idle loops, hover plays on hover, active plays while pressed (default)
 *   pxu-play-<state>  that animation loops forever (hero grids, <img> files)
 *   (neither)         static base frame
 * Any ancestor with class `pxu-group` also triggers hover/active for pxu-auto icons inside it.
 */
export const playClass = (play: "auto" | AnimState) => (play === "auto" ? "pxu-auto" : `pxu-play-${play}`);

const pct = (v: number) => `${+v.toFixed(3)}%`;

/** Keyframes that show `frame` only during its slots in `seq` (values hold until the next keyframe). */
function keyframes(name: string, frame: string, a: CompiledAnimation): string {
  const stops: [number, 0 | 1][] = [];
  let t = 0;
  for (const [f, ms] of a.seq) {
    const v = f === frame ? 1 : 0;
    if (stops.at(-1)?.[1] !== v) stops.push([(t / a.total) * 100, v]);
    t += ms;
  }
  const last = stops.at(-1)![1];
  return `@keyframes ${name}{${stops.map(([p, v]) => `${pct(p)}{opacity:${v}}`).join("")}100%{opacity:${last}}}`;
}

/**
 * CSS for an animated icon. Every frame is a <g class="pxu-f pxu-<icon>-<frame>">, hidden by default
 * except base. Each state swaps frames with step-end keyframes. Prefers-reduced-motion shows base only.
 */
export function buildCss(icon: string, frameIds: string[], anims: Partial<Record<AnimState, CompiledAnimation>>): string {
  const p = `pxu-${icon}`;
  const cls = (f: string) => `${p}-${f}`;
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
    const used = new Set(a.seq.map(([f]) => f));
    for (const f of used) out.push(keyframes(`${p}-${state}-${f}`, f, a));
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
    });
  }
  out.push(
    `@media (prefers-reduced-motion:reduce){.${p} .pxu-f{animation:none!important;opacity:0!important}.${p} .${cls("base")}{opacity:1!important}}`,
  );
  return out.join("");
}
