/**
 * Renders icons to a PNG contact sheet for eyeballing while drawing.
 *   pnpm preview              all icons
 *   pnpm preview heart bell   just these
 * Each row: every frame at 8x on a grid (color mode), then mono at 1x, 2x and 3x on light and dark.
 * Writes .preview/sheet.png (gitignored).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { compileIcon, frameGrid, parseIcon, type Role } from "../packages/core/src/index";
import { Canvas, hexRgb } from "./png";

const root = join(import.meta.dirname, "..");
const want = process.argv.slice(2);
const files = readdirSync(join(root, "icons"))
  .filter((f) => f.endsWith(".json"))
  .filter((f) => !want.length || want.includes(f.replace(/\.json$/, "")))
  .sort();

const Z = 8; // zoom for frame tiles
const N = 16;
const GAP = 12;
const tile = N * Z;
const icons = files.map((f) => {
  const src = parseIcon(JSON.parse(readFileSync(join(root, "icons", f), "utf8")), f);
  return { src, icon: compileIcon(src) };
});
const maxFrames = Math.max(...icons.map((i) => i.icon.frameIds.length));
const smallW = (N * 1 + N * 2 + N * 3 + GAP * 3) * 2;
const W = GAP + maxFrames * (tile + GAP) + smallW + GAP;
const H = GAP + icons.length * (tile + GAP);
const c = new Canvas(W, H, [236, 236, 240, 255]);
const ink: [number, number, number] = [31, 26, 46];

icons.forEach(({ src, icon }, row) => {
  const y0 = GAP + row * (tile + GAP);
  icon.frameIds.forEach((id, k) => {
    const x0 = GAP + k * (tile + GAP);
    c.rect(x0, y0, tile, tile, [255, 255, 255]);
    for (let i = 0; i <= N; i++) {
      c.rect(x0 + i * Z, y0, 1, tile, [225, 225, 232]);
      c.rect(x0, y0 + i * Z, tile, 1, [225, 225, 232]);
    }
    frameGrid(src, id).forEach((cell, i) => {
      if (cell) c.rect(x0 + (i % N) * Z, y0 + Math.floor(i / N) * Z, Z, Z, hexRgb(icon.colors[cell as Role]));
    });
  });
  // mono at true sizes, light then dark
  let x = GAP + maxFrames * (tile + GAP);
  for (const [bg, fg] of [
    [[255, 255, 255], ink],
    [[24, 22, 32], [240, 240, 245]],
  ] as [[number, number, number], [number, number, number]][]) {
    c.rect(x - 4, y0, N * 6 + GAP * 3 + 8, tile, bg);
    for (const s of [1, 2, 3]) {
      frameGrid(src, "base").forEach((cell, i) => {
        if (!cell || cell === "h") return;
        c.rect(x + (i % N) * s, y0 + 8 + Math.floor(i / N) * s, s, s, fg, cell === "s" ? 128 : 255);
      });
      x += N * s + GAP;
    }
    x += GAP;
  }
});

mkdirSync(join(root, ".preview"), { recursive: true });
writeFileSync(join(root, ".preview/sheet.png"), c.png());
console.log(`wrote .preview/sheet.png (${icons.length} icons)`);
