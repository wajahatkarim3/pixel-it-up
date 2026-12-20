import type { Entry } from "./icons";

export type SvgKind = "mono" | "color" | "face" | "animated";

/** Static SVG files copied into public/svg by `pnpm gen`. Brand logos only have mono and color. */
export const svgUrl = (e: Pick<Entry, "name" | "kind">, kind: SvgKind) =>
  e.kind === "brand"
    ? kind === "mono" ? `/svg/brands/${e.name}.svg` : `/svg/brands/color/${e.name}.svg`
    : kind === "mono" ? `/svg/${e.name}.svg` : `/svg/${kind}/${e.name}.svg`;
