/**
 * The one generator. Reads icons/*.json and brands/*.json and writes every platform output.
 *   pnpm gen
 * Brand logos come from brands/*.json and go to svg/brands and packages/brands.
 * Never edit generated files by hand: change the icon JSON and run this again.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  ANIM_STATES,
  compileIcon,
  IconError,
  pascal,
  toSvg,
  type CompiledIcon,
  type CompiledMode,
  type Layer,
} from "../packages/core/src/index";

const root = join(import.meta.dirname, "..");
const banner = (from: string) => `// GENERATED from ${from} by scripts/gen.ts. Do not edit.\n`;
const write = (rel: string, text: string) => {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
};

// ---------- load + validate everything, report all problems at once ----------
const problems: string[] = [];
/** Compiles every icon in a folder. `id` turns the file name into the compiled name (brands get a -logo suffix). */
function loadDir(dir: string, id = (name: string) => name): CompiledIcon[] {
  if (!existsSync(join(root, dir))) return [];
  const out: CompiledIcon[] = [];
  for (const f of readdirSync(join(root, dir)).filter((f) => f.endsWith(".json")).sort()) {
    try {
      const raw = JSON.parse(readFileSync(join(root, dir, f), "utf8"));
      if (raw.name + ".json" !== f) problems.push(`${dir}/${f}: name "${raw.name}" must match the file name`);
      out.push(compileIcon({ ...raw, name: id(raw.name) }));
    } catch (e) {
      problems.push(e instanceof IconError ? `${dir}/${e.message}` : `${dir}/${f}: ${(e as Error).message}`);
    }
  }
  return out;
}
const icons = loadDir("icons");
// Brand logos: brands/<name>.json -> "<name>-logo", so the apple fruit and the Apple logo never share a class or component name.
const brands = loadDir("brands", (name) => `${name}-logo`);
const brandFile = (icon: CompiledIcon) => icon.name.replace(/-logo$/, "");
if (problems.length) {
  console.error(`\n${problems.length} icon file(s) have problems:\n\n${problems.join("\n\n")}\n`);
  process.exit(1);
}

// ---------- svg/ ----------
rmSync(join(root, "svg"), { recursive: true, force: true });
for (const icon of icons) {
  write(`svg/${icon.name}.svg`, toSvg(icon, { play: "none" }) + "\n");
  write(`svg/color/${icon.name}.svg`, toSvg(icon, { mode: "color", play: "none" }) + "\n");
  if (icon.hasFace) write(`svg/face/${icon.name}.svg`, toSvg(icon, { mode: "color", play: "none", face: true }) + "\n");
  if (!icon.animated) continue;
  write(`svg/animated/${icon.name}.svg`, toSvg(icon) + "\n");
  for (const state of ANIM_STATES)
    if (icon.animations[state]) write(`svg/animated/${icon.name}-${state}.svg`, toSvg(icon, { play: state }) + "\n");
}

// Brand logos are static and have no face: mono and color only.
for (const icon of brands) {
  write(`svg/brands/${brandFile(icon)}.svg`, toSvg(icon, { play: "none" }) + "\n");
  write(`svg/brands/color/${brandFile(icon)}.svg`, toSvg(icon, { mode: "color", play: "none" }) + "\n");
}

// The site serves these as static files (fetched on demand, not embedded in the page).
rmSync(join(root, "apps/site/public/svg"), { recursive: true, force: true });
cpSync(join(root, "svg"), join(root, "apps/site/public/svg"), { recursive: true });

// ---------- packages/react ----------
const RG = "packages/react/src/generated";
rmSync(join(root, RG), { recursive: true, force: true });
const tuple = (l: Layer) => (l.opacity != null ? [l.key, l.fill, l.d, l.opacity] : [l.key, l.fill, l.d]);
const set = (m: CompiledMode["face"], icon: CompiledIcon, p = "") =>
  icon.animated
    ? // No static copy for animated icons: shared + the base frame is the same drawing.
      { [`${p}sh`]: m.shared.map(tuple), [`${p}f`]: icon.drawnFrames.map((id) => (m.frames[id] ?? []).map(tuple)) }
    : { [`${p}s`]: m.static.map(tuple) };
const modeData = (m: CompiledMode, icon: CompiledIcon) => ({ ...set(m, icon), ...(icon.hasFace ? set(m.face, icon, "f") : {}) });

const iconData = (icon: CompiledIcon) => ({
  name: icon.name,
  title: icon.title,
  grid: icon.size,
  ...(icon.animated
    ? {
        frames: icon.drawnFrames,
        ...(Object.keys(icon.moves).length ? { m: 1 } : {}),
        states: ANIM_STATES.filter((s) => icon.animations[s]),
        css: icon.css,
      }
    : {}),
  mono: modeData(icon.mono, icon),
  color: modeData(icon.color, icon),
});
for (const icon of icons) {
  const data = iconData(icon);
  write(
    `${RG}/icons/${icon.name}.ts`,
    banner(`icons/${icon.name}.json`) +
      `import { createPixelIcon } from "../../createPixelIcon";\n\n` +
      `/** ${icon.title}${icon.animated ? ` (animated: ${ANIM_STATES.filter((s) => icon.animations[s]).join(", ")})` : ""}. Tags: ${icon.tags.join(", ")}. */\n` +
      `export const ${pascal(icon.name)}Icon = /*#__PURE__*/ createPixelIcon(${JSON.stringify(data)});\n`,
  );
}
write(
  `${RG}/index.ts`,
  banner("icons/*.json") +
    icons.map((i) => `export { ${pascal(i.name)}Icon } from "./icons/${i.name}";`).join("\n") +
    `\nexport { PixelIcon } from "./dynamic";\n` +
    `\nexport const iconNames = ${JSON.stringify(icons.map((i) => i.name))} as const;\n` +
    `export type IconName = (typeof iconNames)[number];\n`,
);
write(
  `${RG}/dynamic.tsx`,
  banner("icons/*.json") +
    `import type { PixelIconProps } from "../createPixelIcon";\n` +
    icons.map((i) => `import { ${pascal(i.name)}Icon } from "./icons/${i.name}";`).join("\n") +
    `\n\nconst icons = {\n${icons.map((i) => `  ${JSON.stringify(i.name)}: ${pascal(i.name)}Icon,`).join("\n")}\n};\n\n` +
    `/** Any icon by name. Imports every icon: prefer named imports (e.g. <HeartIcon />) when you know the icon. */\n` +
    `export function PixelIcon({ name, ...props }: PixelIconProps & { name: keyof typeof icons }) {\n` +
    `  const Icon = icons[name];\n  return <Icon {...props} />;\n}\n`,
);

// ---------- packages/brands ----------
const BG = "packages/brands/src/generated";
rmSync(join(root, BG), { recursive: true, force: true });
for (const icon of brands) {
  const file = brandFile(icon);
  write(
    `${BG}/logos/${file}.ts`,
    banner(`brands/${file}.json`) +
      `import { createPixelIcon } from "@pixelitup/react";\n\n` +
      `/** ${icon.title} logo. Trademark of its owner: for referring to ${icon.title} only. Tags: ${icon.tags.join(", ")}. */\n` +
      `export const ${pascal(icon.name)} = /*#__PURE__*/ createPixelIcon(${JSON.stringify(iconData(icon))}, ${JSON.stringify(pascal(icon.name))});\n`,
  );
}
write(
  `${BG}/index.ts`,
  banner("brands/*.json") +
    brands.map((i) => `export { ${pascal(i.name)} } from "./logos/${brandFile(i)}";`).join("\n") +
    `\nexport { BrandLogo } from "./dynamic";\n` +
    `\nexport const brandNames = ${JSON.stringify(brands.map(brandFile))} as const;\n` +
    `export type BrandName = (typeof brandNames)[number];\n`,
);
write(
  `${BG}/dynamic.tsx`,
  banner("brands/*.json") +
    `import type { PixelIconProps } from "@pixelitup/react";\n` +
    brands.map((i) => `import { ${pascal(i.name)} } from "./logos/${brandFile(i)}";`).join("\n") +
    `\n\nconst logos = {\n${brands.map((i) => `  ${JSON.stringify(brandFile(i))}: ${pascal(i.name)},`).join("\n")}\n};\n\n` +
    `/** Any brand logo by name. Imports every logo: prefer named imports (e.g. <GithubLogo />) when you know the brand. */\n` +
    `export function BrandLogo({ name, ...props }: PixelIconProps & { name: keyof typeof logos }) {\n` +
    `  const Logo = logos[name];\n  return <Logo {...props} />;\n}\n`,
);

const animated = icons.filter((i) => i.animated).length;
console.log(`gen: ${icons.length} icons (${animated} animated) + ${brands.length} brand logos -> svg/, packages/react, packages/brands`);
