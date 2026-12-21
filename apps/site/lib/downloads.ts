import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadCatalog, type Entry } from "./icons";
import { SITE_URL } from "./site";
import { zipName } from "./svg";
import { zip } from "./zip";

const ROOT = join(process.cwd(), "../..");

/** The files in one tab's ZIP, read from svg/ (written by `pnpm gen`). */
function filesFor(entries: Entry[], label: string, dir: string) {
  const files: { path: string; data: Buffer }[] = [];
  const add = (path: string, from: string) => {
    const abs = join(ROOT, "svg", from);
    if (existsSync(abs)) files.push({ path, data: readFileSync(abs) });
  };
  for (const e of entries) {
    if (e.kind === "brand") {
      add(`logos/mono/${e.name}.svg`, `brands/${e.name}.svg`);
      add(`logos/color/${e.name}.svg`, `brands/color/${e.name}.svg`);
      continue;
    }
    add(`mono/${e.name}.svg`, `${e.name}.svg`);
    add(`color/${e.name}.svg`, `color/${e.name}.svg`);
    if (e.face) add(`face/${e.name}.svg`, `face/${e.name}.svg`);
    if (e.states.length) {
      add(`animated/${e.name}.svg`, `animated/${e.name}.svg`);
      for (const s of e.states) add(`animated/${e.name}-${s}.svg`, `animated/${e.name}-${s}.svg`);
    }
  }
  const icons = entries.filter((e) => e.kind === "icon").length;
  const logos = entries.length - icons;
  const readme = [
    `Pixel It Up: ${label}`,
    `${[icons && `${icons} icons`, logos && `${logos} brand logos`].filter(Boolean).join(" and ")}, 16x16 pixel art as SVG.`,
    "",
    "Folders",
    icons ? "  mono/       one colour, follows the text colour (currentColor)" : "",
    icons ? "  color/      the icon's own colours" : "",
    icons ? "  face/       colour, with eyes and blush (icons that have a face)" : "",
    icons ? "  animated/   plays its idle loop anywhere, even as an <img>. Hover and press need the SVG inline. name-idle/-hover/-active.svg loop one state." : "",
    logos ? "  logos/      brand logos: mono/ and color/" : "",
    "",
    "React components, docs and every icon: " + SITE_URL,
    "",
    "Icons: MIT licence (see LICENSE).",
    logos
      ? "Logos: every logo is a trademark of its owner. Pixel It Up is not affiliated with or endorsed by any of them. Use a logo only to refer to that company, product or language, and follow the owner's brand guidelines."
      : "",
    "",
  ]
    .filter((l, i, a) => l !== "" || a[i - 1] !== "")
    .join("\n");
  files.unshift({ path: "README.txt", data: Buffer.from(readme) }, { path: "LICENSE", data: readFileSync(join(ROOT, "LICENSE")) });
  // Everything inside one folder named after the ZIP, so unzipping never spills files.
  return files.map((f) => ({ ...f, path: `${dir}/${f.path}` }));
}

/** One ZIP per catalog tab, keyed by file name. */
export function bundles() {
  const { entries, tabs } = loadCatalog();
  return tabs.map((t) => ({
    tab: t.id,
    file: zipName(t.id),
    build: () =>
      zip(filesFor(t.id === "all" ? entries : entries.filter((e) => e.tab === t.id), t.id === "all" ? "everything" : t.label, zipName(t.id).replace(/\.zip$/, ""))),
  }));
}
