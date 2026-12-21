// Adds a hover motion to icons that have none, using only shifted copies of the base frame (no new drawing).
// Usage: node scripts/drafts/motion.mjs <out-dir> [names...]   writes changed icons to <out-dir> for preview
//        node scripts/drafts/motion.mjs --write [names...]       writes them into icons/
// Icons that already have a hover animation are left alone. Idle (the blink) is kept.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const write = args[0] === "--write";
const out = write ? join(ROOT, "icons") : args[0];
const only = new Set(args.slice(1));
if (!out) throw new Error("usage: motion.mjs <out-dir>|--write [names...]");

// ---------- margins: free rows/columns around the sprite ----------
function margins(base) {
  const H = base.length;
  const W = base[0].length;
  const filled = (x, y) => base[y][x] !== ".";
  const rows = [...Array(H).keys()].filter((y) => [...Array(W).keys()].some((x) => filled(x, y)));
  const cols = [...Array(W).keys()].filter((x) => [...Array(H).keys()].some((y) => filled(x, y)));
  return { top: rows[0], bottom: H - 1 - rows.at(-1), left: cols[0], right: W - 1 - cols.at(-1) };
}

// ---------- recipes: return { frames, seq } or null when the sprite has no room ----------
const sh = (dx, dy) => ({ shift: [dx, dy] });

/** Jump: high single hop with 2+ free rows above, double hop with 1, a dip down with none. */
function hop(m) {
  if (m.top >= 2) return { frames: { mv1: sh(0, -1), mv2: sh(0, -2) }, seq: [["mv1", 70], ["mv2", 150], ["mv1", 70], ["base", 90], ["mv1", 60], ["base", 700]] };
  if (m.top >= 1) return { frames: { mv1: sh(0, -1) }, seq: [["mv1", 110], ["base", 80], ["mv1", 110], ["base", 700]] };
  if (m.bottom >= 1) return { frames: { mv1: sh(0, 1) }, seq: [["mv1", 110], ["base", 80], ["mv1", 110], ["base", 700]] };
  return wiggle(m);
}
/** Quick left-right shake, like the bell. One-sided when only one side has room. */
function wiggle(m) {
  if (m.left >= 1 && m.right >= 1) return { frames: { mv1: sh(-1, 0), mv2: sh(1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] };
  if (m.left >= 1 || m.right >= 1) {
    const d = m.left >= 1 ? -1 : 1;
    return { frames: { mv1: sh(d, 0) }, seq: [["mv1", 90], ["base", 90], ["mv1", 90], ["base", 680]] };
  }
  return null;
}
/** Slow side to side (plants, boats). */
function sway(m) {
  if (m.left >= 1 && m.right >= 1) return { frames: { mv1: sh(-1, 0), mv2: sh(1, 0) }, seq: [["mv1", 280], ["base", 220], ["mv2", 280], ["base", 220]] };
  return wiggle(m);
}
/** Slow up and down (balloons, flying things). */
function float(m) {
  if (m.top >= 1) return { frames: { mv1: sh(0, -1) }, seq: [["mv1", 320], ["base", 320]] };
  if (m.bottom >= 1) return { frames: { mv1: sh(0, 1) }, seq: [["mv1", 320], ["base", 320]] };
  return sway(m);
}
/** Leaves through one edge and comes back in through the other, like send. */
function through([dx, dy]) {
  const at = (k) => sh(dx * k, dy * k);
  return {
    frames: { mv1: at(2), mv2: at(6), mv3: at(12), mv4: at(-9), mv5: at(-3) },
    seq: [["mv1", 70], ["mv2", 70], ["mv3", 60], ["mv4", 70], ["mv5", 70], ["base", 680]],
  };
}
/** A small push in one direction and back (needs room on that side). */
function nudge([dx, dy], m) {
  const room = Math.min(dx > 0 ? m.right : dx < 0 ? m.left : 9, dy > 0 ? m.bottom : dy < 0 ? m.top : 9);
  if (room >= 2) return { frames: { mv1: sh(dx, dy), mv2: sh(2 * dx, 2 * dy) }, seq: [["mv1", 80], ["mv2", 160], ["mv1", 80], ["base", 560]] };
  if (room >= 1) return { frames: { mv1: sh(dx, dy) }, seq: [["mv1", 120], ["base", 100], ["mv1", 120], ["base", 560]] };
  return null;
}

const DIRS = { "up-right": [1, -1], "up-left": [-1, -1], "down-right": [1, 1], "down-left": [-1, 1], right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const dirOf = (name) => Object.entries(DIRS).find(([k]) => name.endsWith(`-${k}`) || name.includes(`-${k}-`))?.[1];

/** Which motion each icon gets: per-icon picks first, then by category. */
const PICK = {
  // arrows
  "external-link": (m) => nudge([1, -1], m),
  forward: (m) => nudge([1, 0], m),
  reply: (m) => nudge([-1, 0], m),
  login: (m) => nudge([1, 0], m),
  logout: (m) => nudge([1, 0], m),
  redo: (m) => nudge([1, 0], m),
  undo: (m) => nudge([-1, 0], m),
  // vehicles
  // train and submarine face left (chimney and cowcatcher, propeller on the right)
  train: () => through([-1, 0]),
  submarine: () => through([-1, 0]),
  rocket: () => through([0, -1]),
  plane: () => through([0, -1]),
  helicopter: float,
  "hot-air-balloon": float,
  ufo: float,
  sailboat: sway,
  ship: sway,
  // animals
  bird: float,
  bee: float,
  butterfly: float,
  duck: sway,
  fish: (m) => nudge([1, 0], m) ?? sway(m),
  whale: sway,
  turtle: (m) => nudge([1, 0], m) ?? sway(m),
  snail: (m) => nudge([1, 0], m) ?? sway(m),
  ghost: float,
  // celebrations, sports, nature
  balloon: float,
  lantern: float,
  kite: float,
  cloud: sway,
  leaf: sway,
  tree: sway,
  feather: float,
  plant: sway,
  snowflake: float,
  moon: float,
};
const BY_CATEGORY = {
  arrows: (m, name) => {
    const d = dirOf(name);
    if (!d) return hop(m);
    return name.startsWith("arrow-") && !name.endsWith("-circle") ? through(d) : nudge(d, m);
  },
  vehicles: () => through([1, 0]),
  characters: hop,
  animals: hop,
  emoji: hop,
  people: hop,
  food: wiggle,
  celebrations: hop,
  sports: hop,
  objects: wiggle,
  home: hop,
  health: wiggle,
  science: wiggle,
  nature: null, // only the PICK ones above; rain, storm, bolt and the rest get drawn frames later
};

/** Same layout as the hand-written files: [frame, ms] pairs and [dx, dy] shifts on one line. */
const format = (icon) =>
  JSON.stringify(icon, null, 2)
    .replace(/\[\n\s+"([a-z0-9-]+)",\n\s+(\d+)\n\s+\]/g, '["$1", $2]')
    .replace(/\[\n\s+(-?\d+),\n\s+(-?\d+)\n\s+\]/g, "[$1, $2]") + "\n";

let changed = 0;
const skipped = [];
mkdirSync(out, { recursive: true });
for (const file of readdirSync(join(ROOT, "icons")).filter((f) => f.endsWith(".json")).sort()) {
  const icon = JSON.parse(readFileSync(join(ROOT, "icons", file), "utf8"));
  if (only.size && !only.has(icon.name)) continue;
  if (icon.animations?.hover) continue;
  const recipe = PICK[icon.name] ?? BY_CATEGORY[icon.category];
  if (!recipe) continue;
  const m = margins(icon.base);
  // A recipe that has no room falls back to a hop or wiggle, whichever fits.
  const motion = recipe(m, icon.name) ?? hop(m);
  if (!motion) {
    skipped.push(icon.name);
    continue;
  }
  const taken = Object.keys(icon.frames ?? {}).filter((k) => k in motion.frames);
  if (taken.length) throw new Error(`${icon.name}: frame names already used: ${taken}`);
  icon.frames = { ...(icon.frames ?? {}), ...motion.frames };
  icon.animations = { ...(icon.animations ?? {}), hover: { seq: motion.seq } };
  writeFileSync(join(out, file), format(icon));
  changed++;
}
console.log(`motion: ${changed} icons written to ${out}${skipped.length ? `; no room for: ${skipped.join(", ")}` : ""}`);
