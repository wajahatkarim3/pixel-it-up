/**
 * Renders icons to a PNG contact sheet for checking art while drawing.
 *   pnpm preview              all icons
 *   pnpm preview heart bell   just these
 *   ICONS_DIR=path pnpm preview   read icons from another folder
 * Each row: every frame at 8x (color, face on), then real sizes 1x/2x/3x: color, color + face,
 * and mono on light and dark. Writes .preview/sheet.png (gitignored).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { frameGrid, MONO_TONES, parseIcon, withoutFace, compileIcon, type Grid, type Role } from "../packages/core/src/index";
import { Canvas, hexRgb } from "./png";

type RGB = [number, number, number];
const root = join(import.meta.dirname, "..");
const dir = process.env.ICONS_DIR ?? join(root, "icons");
const want = process.argv.slice(2);
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".json"))
  .filter((f) => !want.length || want.includes(f.replace(/\.json$/, "")))
  .sort();

const Z = 8;
const N = 16;
const GAP = 12;
const tile = N * Z;
const icons = files.map((f) => {
  const src = parseIcon(JSON.parse(readFileSync(join(dir, f), "utf8")), f);
  return { src, icon: compileIcon(src) };
});
const maxFrames = Math.max(...icons.map((i) => i.icon.frameIds.length));
const strip = N * 6 + GAP * 2; // 1x + 2x + 3x side by side
const W = GAP + maxFrames * (tile + GAP) + 4 * (strip + GAP) + GAP;
const H = GAP + icons.length * (tile + GAP);
const c = new Canvas(W, H, [244, 244, 241, 255]);
const monoAlpha = new Map<Role, number>(MONO_TONES.flatMap((t) => t.roles.map((r) => [r, Math.round(t.opacity * 255)] as [Role, number])));

function draw(g: Grid, x0: number, y0: number, s: number, color: (r: Role) => [RGB, number] | null) {
  g.forEach((cell, i) => {
    if (!cell) return;
    const v = color(cell);
    if (v) c.rect(x0 + (i % N) * s, y0 + Math.floor(i / N) * s, s, s, v[0], v[1]);
  });
}

icons.forEach(({ src, icon }, row) => {
  const y0 = GAP + row * (tile + GAP);
  const col = (r: Role): [RGB, number] => [hexRgb(icon.colors[r]), 255];
  icon.frameIds.forEach((id, k) => {
    const x0 = GAP + k * (tile + GAP);
    c.rect(x0, y0, tile, tile, [255, 255, 255]);
    for (let i = 0; i <= N; i++) {
      c.rect(x0 + i * Z, y0, 1, tile, [232, 232, 236]);
      c.rect(x0, y0 + i * Z, tile, 1, [232, 232, 236]);
    }
    draw(frameGrid(src, id), x0, y0, Z, col);
  });
  const base = frameGrid(src, "base");
  const plain = withoutFace(base, N);
  const looks: { bg: RGB; grid: Grid; color: (r: Role) => [RGB, number] | null }[] = [
    { bg: [255, 255, 255], grid: plain, color: col },
    { bg: [255, 255, 255], grid: base, color: col },
    { bg: [255, 255, 255], grid: plain, color: (r) => (monoAlpha.has(r) ? [[18, 18, 18], monoAlpha.get(r)!] : null) },
    { bg: [11, 11, 10], grid: plain, color: (r) => (monoAlpha.has(r) ? [[244, 244, 241], monoAlpha.get(r)!] : null) },
  ];
  let x = GAP + maxFrames * (tile + GAP);
  for (const look of looks) {
    c.rect(x - 4, y0, strip + 8, tile, look.bg);
    let xx = x;
    for (const s of [1, 2, 3]) {
      draw(look.grid, xx, y0 + 10, s, look.color);
      xx += N * s + GAP;
    }
    x += strip + GAP;
  }
});

mkdirSync(join(root, ".preview"), { recursive: true });
writeFileSync(join(root, ".preview/sheet.png"), c.png());
console.log(`wrote .preview/sheet.png (${icons.length} icons)`);
