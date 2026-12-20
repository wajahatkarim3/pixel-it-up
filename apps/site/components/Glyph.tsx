"use client";

import { BrandLogo, type BrandName } from "@pixelitup/brands";
import { PixelIcon, type IconName, type PixelIconProps } from "@pixelitup/react";
import { inkOf, useLook } from "./Look";

type Props = Omit<PixelIconProps, "palette" | "color" | "face" | "name"> & {
  entry: { name: string; kind: "icon" | "brand" };
  /** Override the dock's look for this one glyph. */
  palette?: boolean;
  face?: boolean;
};

/** Any icon or logo, drawn the way the dock says (colour or one colour, face on or off). */
export function Glyph({ entry, palette, face, ...props }: Props) {
  const { look } = useLook();
  const pal = palette ?? look.palette;
  const common = { ...props, palette: pal, color: pal ? undefined : inkOf(look) };
  return entry.kind === "brand" ? (
    <BrandLogo {...common} name={entry.name as BrandName} />
  ) : (
    <PixelIcon {...common} name={entry.name as IconName} face={face ?? look.face} />
  );
}
