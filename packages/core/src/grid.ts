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

/** The grid moved by dx, dy; cells moved past the edge are lost. */
export function translateGrid(g: Grid, n: number, dx: number, dy: number): Grid {
  const out: Grid = new Array(n * n).fill(null);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const X = x + dx;
      const Y = y + dy;
      if (X >= 0 && Y >= 0 && X < n && Y < n) out[Y * n + X] = g[y * n + x] ?? null;
    }
  return out;
}

/**
 * If `g` is exactly `from` moved by some (dx, dy) (edges cropped), returns that offset.
 * Candidates come from the first filled cell of `g`, so this stays cheap.
 */
export function findShift(from: Grid, g: Grid, n: number): [number, number] | null {
  const first = g.findIndex((c) => c != null);
  if (first < 0) return null;
  const same = (a: Grid, b: Grid) => a.every((c, i) => (c ?? null) === (b[i] ?? null));
  for (let i = 0; i < from.length; i++) {
    if (from[i] !== g[first]) continue;
    const dx = (first % n) - (i % n);
    const dy = Math.floor(first / n) - Math.floor(i / n);
    if (same(translateGrid(from, n, dx, dy), g)) return [dx, dy];
  }
  return null;
}

/** Turns a grid back into row strings (handy for tests and the editor). */
export function gridRows(g: Grid, n: number): string[] {
  const rows: string[] = [];
  for (let y = 0; y < n; y++) rows.push(g.slice(y * n, y * n + n).map((c) => c ?? ".").join(""));
  return rows;
}

/**
 * The grid with the face removed: each eye/blush pixel takes the role of the nearest non-face pixel
 * in its row (left first, then right), or body if none. So a face can sit on any color and vanish cleanly.
 */
export function withoutFace(g: Grid, n: number): Grid {
  const face = (c: Role | null) => c === "e" || c === "p";
  return g.map((c, i) => {
    if (!face(c)) return c;
    const y = Math.floor(i / n);
    const x = i % n;
    for (let d = 1; d < n; d++) {
      for (const xx of [x - d, x + d]) {
        if (xx < 0 || xx >= n) continue;
        const v = g[y * n + xx] ?? null;
        if (v != null && !face(v)) return v;
      }
    }
    return "b";
  });
}
