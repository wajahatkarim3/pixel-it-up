import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ANIM_STATES, compileIcon, pascal } from "@pixelitup/core";

export interface IconEntry {
  name: string;
  title: string;
  component: string;
  tags: string[];
  category: string;
  /** Animation states this icon has, e.g. ["hover"]. Empty = static. */
  states: string[];
  /** Has a face (the face prop does something). */
  face: boolean;
}


const ICONS = join(process.cwd(), "../../icons");

/** Read and compile every icon at build time. Runs once per build, never per visitor. */
export function loadIcons(): IconEntry[] {
  return readdirSync(ICONS)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => {
      const icon = compileIcon(JSON.parse(readFileSync(join(ICONS, f), "utf8")));
      return {
        name: icon.name,
        title: icon.title,
        component: `${pascal(icon.name)}Icon`,
        tags: icon.tags,
        category: icon.category,
        states: ANIM_STATES.filter((s) => icon.animations[s]),
        face: icon.hasFace,
      };
    });
}
