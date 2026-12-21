import { playClass } from "./css";
import type { AnimState, CompiledIcon, Layer, Mode } from "./types";

export interface SvgOptions {
  /** "mono" (currentColor, default) or "color" (the icon's palette). */
  mode?: Mode;
  /** "auto" (default): idle loops, hover on hover, active on press. "none": static. A state: loop it forever. */
  play?: "auto" | "none" | AnimState;
  /** width/height attributes in px. Default 24. */
  size?: number;
  /** Draw the face (eyes, blush) if the icon has one. */
  face?: boolean;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export const layerToSvg = (l: Layer) =>
  `<path fill="${l.fill}"${l.opacity != null ? ` fill-opacity="${l.opacity}"` : ""} d="${l.d}"/>`;

/** A standalone SVG document for an icon. Static icons (or play "none") have no <style>. */
export function toSvg(icon: CompiledIcon, opts: SvgOptions = {}): string {
  const mode = opts.mode ?? "mono";
  const size = opts.size ?? 24;
  const m = icon[mode];
  const f = opts.face && icon.hasFace ? m.face : null;
  const play = opts.play ?? "auto";
  const animate = icon.animated && play !== "none" && (play === "auto" || icon.animations[play] != null);

  const head =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${icon.size} ${icon.size}"` +
    ` fill="none" shape-rendering="crispEdges"`;
  if (!animate) return `${head} class="pxu pxu-${icon.name}"><title>${esc(icon.title)}</title>${[...m.static, ...(f?.static ?? [])].map(layerToSvg).join("")}</svg>`;

  const groups = icon.drawnFrames
    .map((id) => `<g class="pxu-f pxu-${icon.name}-${id}">${[...(m.frames[id] ?? []), ...(f?.frames[id] ?? [])].map(layerToSvg).join("")}</g>`)
    .join("");
  const drawing = `${[...m.shared, ...(f?.shared ?? [])].map(layerToSvg).join("")}${groups}`;
  // Icons with moved frames wrap the drawing in one group that CSS translates.
  const body = Object.keys(icon.moves).length ? `<g class="pxu-m">${drawing}</g>` : drawing;
  return (
    `${head} class="pxu pxu-${icon.name} ${playClass(play as "auto" | AnimState)}">` +
    `<title>${esc(icon.title)}</title><style>${icon.css}</style>${body}</svg>`
  );
}
