/** Static SVG files copied into public/svg by `pnpm gen`. */
export const svgUrl = (name: string, kind: "mono" | "color" | "face" | "animated") =>
  kind === "mono" ? `/svg/${name}.svg` : `/svg/${kind}/${name}.svg`;
