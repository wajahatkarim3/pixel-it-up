import type { Grid, IconSource, Role } from "./types";

const toGrid = (rows: string[], n: number): Grid =>
  rows.flatMap((row) => [...row].map((c) => (c === "." ? null : (c as Role)))).slice(0, n * n);

/** Resolves a frame id ("base" or a key of `frames`) to a full grid. Assumes the icon is valid. */
export function frameGrid(src: IconSource, id: string): Grid {
  const n = src.size;
  if (id === "base") return toGrid(src.base, n);
  const f = src.frames?.[id];
  if (!f) throw new Error(`${src.name}: unknown frame "${id}"`);
  if (f.grid) return toGrid(f.grid, n);

  let g = frameGrid(src, f.from ?? "base");
  if (f.shift) {
    const [dx, dy] = f.shift;
    const out: Grid = new Array(n * n).fill(null);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const X = x + dx;
        const Y = y + dy;
        if (X >= 0 && Y >= 0 && X < n && Y < n) out[Y * n + X] = g[y * n + x] ?? null;
      }
    g = out;
  } else g = g.slice();
  if (f.rows)
    for (const [r, row] of Object.entries(f.rows)) {
      const y = Number(r);
      [...row].forEach((c, x) => (g[y * n + x] = c === "." ? null : (c as Role)));
    }
  return g;
}

/** Turns a grid back into row strings (handy for tests and the editor). */
export function gridRows(g: Grid, n: number): string[] {
  const rows: string[] = [];
  for (let y = 0; y < n; y++) rows.push(g.slice(y * n, y * n + n).map((c) => c ?? ".").join(""));
  return rows;
}
