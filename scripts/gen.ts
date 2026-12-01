/**
 * The one generator. Reads icons/*.json and writes every platform output.
 *   pnpm gen
 * Never edit generated files by hand: change the icon JSON and run this again.
 */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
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
const files = readdirSync(join(root, "icons"))
  .filter((f) => f.endsWith(".json"))
  .sort();
const problems: string[] = [];
const icons: CompiledIcon[] = [];
for (const f of files) {
  try {
    const raw = JSON.parse(readFileSync(join(root, "icons", f), "utf8"));
    if (raw.name + ".json" !== f) problems.push(`${f}: name "${raw.name}" must match the file name`);
    icons.push(compileIcon(raw));
  } catch (e) {
    problems.push(e instanceof IconError ? e.message : `${f}: ${(e as Error).message}`);
  }
}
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

// The site serves these as static files (fetched on demand, not embedded in the page).
rmSync(join(root, "apps/site/public/svg"), { recursive: true, force: true });
cpSync(join(root, "svg"), join(root, "apps/site/public/svg"), { recursive: true });

// ---------- packages/react ----------
const RG = "packages/react/src/generated";
rmSync(join(root, RG), { recursive: true, force: true });
const tuple = (l: Layer) => (l.opacity != null ? [l.key, l.fill, l.d, l.opacity] : [l.key, l.fill, l.d]);
const set = (m: CompiledMode["face"], icon: CompiledIcon, p = "") =>
  icon.animated
    ? { [`${p}s`]: m.static.map(tuple), [`${p}sh`]: m.shared.map(tuple), [`${p}f`]: icon.frameIds.map((id) => (m.frames[id] ?? []).map(tuple)) }
    : { [`${p}s`]: m.static.map(tuple) };
const modeData = (m: CompiledMode, icon: CompiledIcon) => ({ ...set(m, icon), ...(icon.hasFace ? set(m.face, icon, "f") : {}) });

for (const icon of icons) {
  const data = {
    name: icon.name,
    title: icon.title,
    grid: icon.size,
    ...(icon.animated
      ? { frames: icon.frameIds, states: ANIM_STATES.filter((s) => icon.animations[s]), css: icon.css }
      : {}),
    mono: modeData(icon.mono, icon),
    color: modeData(icon.color, icon),
  };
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

const animated = icons.filter((i) => i.animated).length;
console.log(`gen: ${icons.length} icons (${animated} animated) -> svg/, packages/react`);
