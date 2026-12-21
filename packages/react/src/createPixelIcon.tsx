import type { ReactElement, SVGProps } from "react";

/** o outline, b body, h highlight, s shade, a accent, w white, k detail, e eye, p blush. */
export type PixelRole = "o" | "b" | "h" | "s" | "a" | "w" | "k" | "e" | "p";
export type PixelAnimState = "idle" | "hover" | "active";

/** One <path>: [fill group, default fill, path data, opacity?]. Fill group is a role in color mode. */
export type PixelLayer = [key: string, fill: string, d: string, opacity?: number];

export interface PixelModeData {
  /** Static base frame. Animated icons leave it out: shared + the base frame draw it. */
  s?: PixelLayer[];
  /** Animated only: pixels shared by every frame. */
  sh?: PixelLayer[];
  /** Animated only: per-frame layers, in frame order. */
  f?: PixelLayer[][];
  /** Face overlay (eyes, blush), same shape as s / sh / f. Only for icons with a face. */
  fs?: PixelLayer[];
  fsh?: PixelLayer[];
  ff?: PixelLayer[][];
}

/** What the generator emits for each icon. */
export interface PixelIconData {
  name: string;
  title: string;
  /** Grid size (16). */
  grid: number;
  /** Drawn frame ids, "base" first. Animated icons only. */
  frames?: string[];
  /** 1 when some frames are the drawing moved whole: the drawing goes in a <g class="pxu-m"> that CSS translates. */
  m?: 1;
  /** Which animation states exist. */
  states?: PixelAnimState[];
  css?: string;
  mono: PixelModeData;
  color: PixelModeData;
}

export interface PixelIconProps extends Omit<SVGProps<SVGSVGElement>, "color" | "ref"> {
  /** Width and height (number = px, or any CSS length). Default 24. Multiples of 16 are pixel-perfect everywhere; 24 is pixel-perfect on 2x screens. */
  size?: number | string;
  /** Icon color in mono mode (any CSS color). Default: currentColor. */
  color?: string;
  /** Use the icon's own colors. Pass an object to override roles, e.g. { b: "#FF3B5C" } (o outline, b body, h highlight, s shade, a accent, w white, k detail, e eye, p blush). */
  palette?: boolean | Partial<Record<PixelRole, string>>;
  /**
   * "auto" (default): idle loops, hover plays on hover, active plays while pressed.
   * "idle" | "hover" | "active": loop that animation all the time.
   * false or "none": static.
   * Hover/press anywhere inside an element with class `pxu-group` also triggers "auto" icons.
   */
  animate?: "auto" | "none" | PixelAnimState | boolean;
  /** Show the icon's face (eyes and blush, like the heysole buddies). Icons without a face ignore it. */
  face?: boolean;
  /** Accessible name. Without it (or aria-label) the icon is decorative (aria-hidden). */
  title?: string;
}

const layers = (list: PixelLayer[] | undefined, over: Partial<Record<string, string>> | null) =>
  (list ?? []).map(([key, fill, d, opacity], i) => (
    <path key={i} fill={over?.[key] ?? fill} fillOpacity={opacity} d={d} />
  ));

/**
 * Builds an icon component from generated data. No hooks, no effects: animation is CSS,
 * so icons render in React Server Components without "use client".
 * `displayName` defaults to "<Name>Icon"; @pixelitup/brands passes "<Name>Logo".
 */
export function createPixelIcon(data: PixelIconData, displayName?: string) {
  const wrap = (drawing: ReactElement) => (data.m ? <g className="pxu-m">{drawing}</g> : drawing);
  function Icon({
    size = 24,
    width,
    height,
    color,
    palette,
    animate = "auto",
    face = false,
    title,
    className,
    style,
    ...rest
  }: PixelIconProps): ReactElement {
    const mode = palette ? data.color : data.mono;
    const over = typeof palette === "object" ? palette : null;
    const play = animate === true ? "auto" : animate === false ? "none" : animate;
    const animated =
      !!data.frames && play !== "none" && (play === "auto" || (data.states ?? []).includes(play as PixelAnimState));
    const label = title ?? (rest["aria-label"] as string | undefined);

    const cls = ["pxu", `pxu-${data.name}`];
    if (animated) cls.push(play === "auto" ? "pxu-auto" : `pxu-play-${play}`);
    if (className) cls.push(className);

    const svg = (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width ?? size}
        height={height ?? size}
        viewBox={`0 0 ${data.grid} ${data.grid}`}
        fill="none"
        shapeRendering="crispEdges"
        className={cls.join(" ")}
        style={color ? { color, ...style } : style}
        role={label ? "img" : undefined}
        aria-hidden={label ? undefined : true}
        {...rest}
      >
        {title ? <title>{title}</title> : null}
        {animated ? (
          wrap(
            <>
              {layers(mode.sh, over)}
              {face && layers(mode.fsh, over)}
              {data.frames!.map((f, i) => (
                <g key={f} className={`pxu-f pxu-${data.name}-${f}`}>
                  {layers(mode.f?.[i], over)}
                  {face && layers(mode.ff?.[i], over)}
                </g>
              ))}
            </>,
          )
        ) : (
          <>
            {layers(mode.s ?? [...(mode.sh ?? []), ...(mode.f?.[0] ?? [])], over)}
            {face && layers(mode.fs ?? [...(mode.fsh ?? []), ...(mode.ff?.[0] ?? [])], over)}
          </>
        )}
      </svg>
    );
    if (!animated) return svg;
    // React 19 hoists this <style> into <head> once per icon type (keyed by href), however many copies render.
    // React 18 renders it in place next to the svg, which also works.
    return (
      <>
        <style href={`pxu-${data.name}`} precedence="pxu">
          {data.css}
        </style>
        {svg}
      </>
    );
  }
  Icon.displayName = displayName ?? `${data.name.split("-").map((w) => w[0]!.toUpperCase() + w.slice(1)).join("")}Icon`;
  return Icon;
}
